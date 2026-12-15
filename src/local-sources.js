"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { zstdDecompressSync } = require("node:zlib");
const { DatabaseSync } = require("node:sqlite");

function flashName(raw) {
  const name = String(raw || "").replace(/:(?=\d{4,8}$)/, "-").split(/[/:]/).pop().toLowerCase().trim().replace(/[\s_]+/g, "-");
  return /^deepseek-(?:v\d+(?:\.\d+)*-)?flash(?:[-@.](?:\d{4,8}|eco|vision-exp|latest))*$/.test(name) ? name : null;
}

function harness(file) {
  const buffer = fs.readFileSync(file);
  const text = (file.endsWith(".zstd") ? zstdDecompressSync(buffer) : buffer).toString();
  const events = [];
  let project = "—", fallback;
  for (const line of text.split("\n")) {
    if (!line.includes('"assistant/message"') && !line.includes('"request/header"') && !line.includes('"cwd"')) continue;
    const row = JSON.parse(line);
    if (row.cwd) project = path.win32.basename(row.cwd) || "—";
    if (row.type === "request/header") fallback = row.data?.header?.config;
    if (row.type !== "assistant/message") continue;
    const { message, usage: u } = row.data || {};
    const model = flashName(message?.source?.model || message?.model || fallback?.model);
    if (!model || !u) continue;
    const cached = u.cacheReadTokens || 0;
    const input = (u.inputTokens || 0) + cached + (u.cacheWriteTokens || 0);
    const output = u.outputTokens || 0;
    events.push({ model, project, openDesign:(message?.source?.provider || fallback?.provider) === "opendesign", timestamp: row.time, key: message?.id,
      usage: { input, cached, output, reasoning: u.reasoningTokens || 0, total: input + output } });
  }
  return events;
}

// Decode only selected protobuf metadata. Skip length-delimited payloads without decoding text.
function fields(bytes) {
  const out = {};
  let i = 0;
  function varint() {
    let value = 0, scale = 1;
    for (let n = 0; n < 10 && i < bytes.length; n++) {
      const byte = bytes[i++];
      value += (byte & 127) * scale;
      if (byte < 128) return value;
      scale *= 128;
    }
    throw Error("Invalid varint");
  }
  while (i < bytes?.length) {
    const tag = varint(), key = tag >>> 3, wire = tag & 7;
    if (!key) throw Error("Invalid tag");
    if (wire === 0) { out[key] = varint(); continue; }
    const size = wire === 2 ? varint() : wire === 1 ? 8 : wire === 5 ? 4 : -1;
    if (size < 0 || size > bytes.length - i) throw Error("Invalid field");
    out[key] = bytes.subarray(i, i + size);
    i += size;
  }
  return out;
}

function antigravity(file) {
  const uri = pathToFileURL(file).href;
  const wal = fs.existsSync(file + "-wal") && fs.statSync(file + "-wal").size > 0;
  const db = new DatabaseSync(uri + (wal ? "?mode=ro" : "?immutable=1"), { readOnly: true });
  const events = [], names = new Map(), requests = new Map();
  try {
    db.exec("BEGIN");
    for (const { data } of db.prepare("SELECT data FROM gen_metadata").iterate()) {
      const meta = fields(fields(data)[1]);
      const name = Buffer.from(meta[19] || []).toString();
      if (!/^[a-z0-9][a-z0-9._:/ -]{0,119}$/i.test(name)) continue;
      names.set(meta[3], name);
      const id = fields(meta[4])[7];
      if (id) requests.set(Buffer.from(id).toString("hex"), name);
    }
    for (const { metadata } of db.prepare("SELECT metadata FROM steps").iterate()) {
      const step = fields(metadata);
      if (!step[9]) continue;
      const u = fields(step[9]), time = fields(step[1]);
      const key = u[7] && Buffer.from(u[7]).toString("hex");
      const modelId = u[1] || step[11];
      const model = requests.get(key) || names.get(modelId) || "Model " + (modelId || "?");
      // Antigravity records cache reads separately. Output already includes thoughts.
      const cached = u[5] || 0, input = (u[2] || 0) + cached, output = u[3] || 0;
      events.push({ model, modelId, key, timestamp: time[1] * 1000 + Math.floor((time[2] || 0) / 1e6),
        usage: { input, cached, output, reasoning: u[9] || 0, total: input + output } });
    }
    return events;
  } finally { db.close(); }
}

const cache = new Map();
const loaded = new Set();
function restore(file) {
  if (!file || loaded.has(file)) return;
  loaded.add(file);
  try {
    const entries = JSON.parse(fs.readFileSync(file,"utf8"));
    for (const [key, item] of entries) {
      if (Array.isArray(item?.rows) && item.rows.every(row => typeof row?.model === "string" && row.usage)) cache.set(key,item);
    }
  } catch { /* Rebuild absent or damaged cache from source files. */ }
}
function persist(file, current) {
  const temp = file + "." + require("node:crypto").randomUUID() + ".tmp";
  try {
    fs.mkdirSync(path.dirname(file),{recursive:true});
    const entries = [...current].filter(key=>cache.has(key)).map(key=>[key,cache.get(key)]);
    fs.writeFileSync(temp,JSON.stringify(entries),{mode:0o600});
    fs.renameSync(temp,file);
  } catch {
    try { fs.unlinkSync(temp); } catch { /* optional cache */ }
  }
}
function scanLocal(source, home = require("node:os").homedir(), cacheDir) {
  const fileCache = cacheDir && path.join(cacheDir,source+"-usage-v1.json");
  restore(fileCache);
  let dirty = false;
  const flash = source === "harness";
  const dirs = flash ? [path.join(home, ".dsh", "sessions")] :
    ["antigravity", "antigravity-cli"].map(dir => path.join(home, ".gemini", dir, "conversations"));
  const events = [], sessions = [], seen = new Set(), current = new Set(), models = new Map();
  let failures = 0;
  for (const dir of dirs) {
    if (!fs.existsSync(dir)) continue;
    for (const relative of fs.readdirSync(dir, { recursive: flash })) {
      if (!(flash ? /^session(?:\.v\d+)?\.jsonl(?:\.zstd)?$/i : /\.db$/i).test(path.basename(relative))) continue;
      const file = path.join(dir, relative);
      current.add(file);
      try {
        const stat = fs.statSync(file);
        const wal = !flash && fs.statSync(file + "-wal", { throwIfNoEntry: false });
        const stamp = [stat.size, stat.mtimeMs, stat.ctimeMs, wal?.ctimeMs, wal?.size, wal?.mtimeMs].join("/");
        if (cache.get(file)?.stamp !== stamp) {
          dirty = true;
          cache.set(file, { stamp, rows: flash ? harness(file) : antigravity(file) });
        }
        const id = flash ? path.basename(path.dirname(file)) : path.basename(file, ".db");
        const project = flash ? (cache.get(file).rows[0]?.project || "DeepSeek Harness") : dir.includes("antigravity-cli") ? "CLI" : "Desktop";
        sessions.push({ id, project });
        for (const { key, ...event } of cache.get(file).rows) {
          if (!Number.isFinite(event.timestamp) || !event.usage.total || !Object.values(event.usage).every(n => Number.isSafeInteger(n) && n >= 0)) continue;
          const identity = key || JSON.stringify([id, event.timestamp, event.model, event.usage]);
          if (seen.has(identity)) continue;
          seen.add(identity);
          if (event.modelId && !event.model.startsWith("Model ")) models.set(event.modelId, event.model);
          events.push({ source, sessionId:id, project, ...event });
        }
      } catch { failures++; dirty = true; cache.delete(file); }
    }
  }
  for (const file of cache.keys()) if (!current.has(file) && dirs.some(dir => file.startsWith(dir + path.sep))) { cache.delete(file); dirty = true; }
  if (dirty && fileCache) persist(fileCache,current);
  for (const event of events) if (event.model.startsWith("Model ") && models.has(event.modelId)) event.model = models.get(event.modelId);
  events.sort((a,b) => a.timestamp - b.timestamp);
  return { source, events, sessions, sourceDirs:dirs, sessionsDir:dirs[0], scannedAt:Date.now(),
    fileCount:current.size - failures, scanWarnings:failures ? [{ code:"read", count:failures }] : [] };
}
module.exports = { scanLocal, flashName, fields, harness, antigravity };
