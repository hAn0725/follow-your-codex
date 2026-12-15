"use strict";
const { execFile } = require("node:child_process");
const { promisify } = require("node:util");
const path = require("node:path");
const os = require("node:os");
const fs = require("node:fs");
const run = promisify(execFile);
const HOUR = 3600000;
const WEEK = 168 * HOUR;

function parseQuota(payload, now = Date.now()) {
  const groups = [];
  for (const group of payload.command?.data?.groups || []) {
    const windows = [];
    for (const bucket of group.buckets || []) {
      const fraction = bucket.remaining_fraction;
      if (!["weekly","5h"].includes(bucket.window) || !Number.isFinite(fraction) || fraction < 0 || fraction > 1) continue;
      const reset = Date.parse(bucket.reset_time);
      windows.push({ hours:bucket.window === "5h" ? 5 : 168, remaining:fraction * 100,
        resetsAt:reset > 0 ? reset : null });
    }
    if (windows.length) groups.push({ name:group.name, windows:windows.sort((a,b) => a.hours-b.hours) });
  }
  if (!groups.length) throw Error("Missing quota");
  return { groups, timestamp:now };
}

function createQuotaReader(execute = run, clock = Date.now) {
  let pending, cached, retryAt = 0, legacy = false;
  const home = os.homedir();
  const exe = process.platform === "win32"
    ? path.join(home,"AppData","Local","agy","bin","agy.exe")
    : path.join(home,".local","bin","agy");
  async function read() {
    const query = args => execute(fs.existsSync(exe) ? exe : "agy", args, {
      cwd:home, timeout:30000, windowsHide:true, maxBuffer:1024*1024
    });
    try {
      let result;
      if (!legacy) {
        try { result = await query(["usage","--json"]); }
        catch (err) {
          if (!/unknown (command|flag)|unrecognized (command|option)/i.test(err.stderr)) throw err;
          legacy = true;
        }
      }
      if (legacy) result = await query(["-p","/usage","--output-format","json"]);
      cached = parseQuota(JSON.parse(result.stdout.trim()), clock());
      retryAt = Math.min(clock()+60000, ...cached.groups.flatMap(g => g.windows.map(w =>
        w.resetsAt > clock() ? w.resetsAt : Infinity)));
      return cached;
    } catch (err) {
      const reason = err.killed ? "timeout" : err.code === "ENOENT" ? "missing" :
        /unauthenticated|not logged in|please log in/i.test(err.stderr) ? "login" :
        err instanceof SyntaxError || err.message === "Missing quota" ? "format" : "failed";
      const valid = cached?.groups.length && clock()-cached.timestamp < 600000 &&
        cached.groups.every(g => g.windows.every(w => !w.resetsAt || w.resetsAt > clock()));
      cached = valid ? {...cached, stale:true, reason} : {groups:[], unavailable:true, reason};
      retryAt = clock()+5000;
      return cached;
    }
  }
  return async function() {
    if (pending) return pending;
    if (clock() < retryAt) return cached;
    pending = read().finally(() => { pending = null; });
    return pending;
  };
}
const antigravityQuota = createQuotaReader();

// OpenDesign publishes model-specific USD allowances. Add fractions of the
// shared budget, not dollars from different tiers. No subscription data leaves the host.
const PLANS = { go:[[10,18],[30,55]], plus:[null,[40,74]], pro:[null,[90,90]], max:[null,[150,150]] };
function openDesignQuota(events, plan, anchor, now=Date.now()) {
  if (!Object.hasOwn(PLANS, plan)) plan = "go";
  const anchored = Number.isFinite(anchor) && anchor > 0;
  const weekStart = anchored ? anchor + Math.floor((now-anchor)/WEEK)*WEEK : now-WEEK;
  const windows = [5,168].map((hours,i) => {
    const caps = PLANS[plan][i];
    const start = i ? weekStart : now - 5*HOUR;
    let total=0, amount=0, used=0, first=Infinity;
    for (const e of events) {
      if (!e.openDesign || e.timestamp > now || (i && anchored ? e.timestamp < start : e.timestamp <= start)) continue;
      const {input,cached,output,total:tokens} = e.usage;
      const usd = ((input-cached)*.3 + cached*.006 + output*1.2)/1e6;
      total += tokens;
      amount += usd;
      first = Math.min(first,e.timestamp);
      if (caps) used += usd / caps[e.model.includes("-eco") ? 1 : 0];
    }
    return { hours,total,amount,remaining:caps ? Math.max(0,100-used*100) : null,
      resetsAt:!caps ? null : i && anchored ? weekStart+WEEK : Number.isFinite(first) ? first+hours*HOUR : null };
  });
  return { plan, anchored, windows };
}
// Read only the quota snapshot published by dsh-od-quota. Never return raw config.
async function pluginQuota(home = os.homedir(), now = Date.now()) {
  const file = path.join(home, ".dsh", "profiles", "desktop", "cordis.patch.yml");
  try {
    const text = await fs.promises.readFile(file, "utf8");
    const block = text.split(/(?=^- id:)/m).find(part => /^- id: od-quota\s*$/m.test(part));
    const value = block?.match(/^[ \t]+quotaJson:[ \t]*(.+)$/m)?.[1].trim();
    if (!value) return null;
    const raw = value.startsWith("'") ? value.slice(1,-1).replaceAll("''","'") :
      value.startsWith('"') ? JSON.parse(value) : value;
    const snapshot = JSON.parse(raw);
    const timestamp = Date.parse(snapshot.asOf);
    if (snapshot.status !== "ok" || !Number.isFinite(timestamp) || timestamp > now + 60000) return null;
    const windows = [];
    for (const hours of [5,168]) {
      const row = snapshot.windows.find(item => Number(item.durationSeconds) === hours*3600);
      if (!row) continue;
      const limit = Number(row.limitCredits), left = Number(row.remainingCredits);
      const resetsAt = Date.parse(row.resetsAt);
      if (!Number.isFinite(limit) || limit <= 0 || !Number.isFinite(left) ||
          !String(row.remainingCredits ?? "").trim() || !Number.isFinite(resetsAt) || resetsAt <= now) return null;
      windows.push({hours, remaining:Math.max(0, Math.min(100, left/limit*100)), resetsAt});
    }
    if (!windows.length) return null;
    const plan = String(snapshot.tier || "").toLowerCase();
    return { plugin:true, timestamp, stale:now-timestamp > 180000,
      plan:Object.hasOwn(PLANS,plan) ? plan : "", windows };
  } catch {
    return null;
  }
}
module.exports = { createQuotaReader, pluginQuota, antigravityQuota, parseQuota, openDesignQuota };
