"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");
const { zstdCompressSync } = require("node:zlib");
const { scanLocal, flashName } = require("../src/local-sources");
const { buildView } = require("../src/codex-scanner");
const { estimateCost } = require("../src/pricing");
const { buildCsv, buildMarkdown } = require("../server");

function fixture(t) {
  const dir = fs.mkdtempSync(path.join(require("node:os").tmpdir(), "meter-test-"));
  t.after(() => fs.rmSync(dir, { recursive:true, force:true }));
  return dir;
}

test("Flash allowlist accepts dated and qualified versions only", () => {
  for (const name of ["deepseek-flash", "deepseek-v4-flash-0731", "provider/DeepSeek-V4.1-Flash 1017",
    "deepseek-v4.1-flash-1214", "deepseek-v4.1-flash-eco", "deepseek-flash:1214"]) assert.ok(flashName(name), name);
  for (const name of ["deepseek-pro","glm-5.3-flash","flash","mimo-flash","deepseek-flash-pro",null]) assert.equal(flashName(name), null);
});

test("compressed Harness messages deduplicate, keep cache and exclude non-Flash", t => {
  const home = fixture(t);
  const dir = path.join(home, ".dsh", "sessions", "project", "id");
  fs.mkdirSync(dir, {recursive:true});
  const time = Date.UTC(2026,11,15,2);
  const msg = model => JSON.stringify({ type:"assistant/message", time, data:{
    message:{id:model,source:{model},content:"private text"}, usage:{inputTokens:100,cacheReadTokens:900,outputTokens:10}
  }});
  const flash = msg("deepseek-flash");
  fs.writeFileSync(path.join(dir,"session.v4.jsonl.zstd"), zstdCompressSync(Buffer.from([flash,flash,msg("deepseek-pro")].join("\n"))));
  const snapshot = scanLocal("harness",home);
  assert.equal(snapshot.events.length,1);
  const view = buildView(snapshot,"1",new Date(time+1000));
  assert.equal(view.totals.total,1010);
  assert.equal(view.timeline.buckets.at(-1).usage.total,1010);
  assert.equal(view.models[0].cacheRate,90);
  assert.ok(Math.abs(view.cost.usd - .0000474)<1e-10);
  assert.equal(estimateCost([{...snapshot.events[0],timestamp:time+36000000}]).usd,view.cost.usd/2);
  assert.ok(!JSON.stringify(view).includes("private text"));
  assert.ok(buildCsv(view).includes("deepseek-flash"));
  assert.equal(scanLocal("antigravity",home).events.length,0);
});

test("Antigravity counts a shared desktop/CLI request once and keeps reasoning inside output", t => {
  const home = fixture(t);
  const bytes = (tag, value) => [tag*8+2,value.length,...value];
  const model = bytes(1,[24,42,154,1,6,...Buffer.from("gemini")]);
  const step = [...bytes(1,[8,128,226,207,170,6]),...bytes(9,[8,42,16,12,24,8,40,100,58,1,65,72,5])];
  for(const client of ["antigravity","antigravity-cli"]) {
    const dir = path.join(home,".gemini",client,"conversations");
    fs.mkdirSync(dir,{recursive:true});
    const db = new DatabaseSync(path.join(dir,"sample.db"));
    db.exec("CREATE TABLE steps(metadata BLOB); CREATE TABLE gen_metadata(data BLOB)");
    db.prepare("INSERT INTO gen_metadata VALUES (?)").run(Buffer.from(model));
    db.prepare("INSERT INTO steps VALUES (?)").run(Buffer.from(step));
    db.close();
  }
  const view = buildView(scanLocal("antigravity",home),"all",new Date("2026-12-15"));
  assert.equal(view.eventCount,1);
  assert.equal(view.models[0].name,"gemini");
  assert.deepEqual(view.totals,{input:112,cached:100,output:8,reasoning:5,total:120});
  assert.equal(view.cost.unpricedTokens,120);
  assert.ok(!buildMarkdown(view).includes("USD"));
});

const { parseQuota, openDesignQuota } = require("../src/client-quotas");

test("AG quota decodes shared buckets and ignores the inactive epoch reset", () => {
  const result = parseQuota({ command:{data:{groups:[{name:"Gemini",buckets:[
    {window:"weekly",remaining_fraction:.75,reset_time:"2026-12-18T08:00:00Z"},
    {window:"5h",remaining_fraction:1,reset_time:"1970-01-01T00:00:00Z"}
  ]}]}}});
  assert.equal(result.groups[0].windows[0].resetsAt,null);
  assert.equal(result.groups[0].windows[1].remaining,75);
  assert.throws(()=>parseQuota({}));
});

test("Antigravity estimates cached, uncached and generated tokens once", () => {
  const usage = {input:2e6,cached:1e6,output:1e6,total:3e6,reasoning:100};
  const cost = estimateCost(["gemini-4-hydrogen","claude-sonnet-4-6","unmapped"].map(model=>({model,usage})), "antigravity");
  assert.ok(Math.abs(cost.usd-27.375)<1e-9);
  assert.equal(cost.pricedTokens,6e6);
  assert.equal(cost.unpricedTokens,3e6);
  assert.equal(cost.providers.openai,undefined);
});

test("OpenDesign separates providers, combines Flash and Eco shares and respects subscription resets", () => {
  const hour=3600000, now=Date.UTC(2026,11,15,10);
  const standard={timestamp:now-hour,model:"deepseek-v4.1-flash",openDesign:true,usage:{input:1e6,cached:0,total:1e6,output:0}};
  const rows=[standard,{...standard,openDesign:false},{...standard,model:"deepseek-v4.1-flash-eco"},{...standard,timestamp:now-6*hour}];
  const quota=openDesignQuota(rows,"go",null,now);
  assert.equal(quota.windows[0].total,2e6);
  assert.equal(quota.windows[1].total,3e6);
  assert.ok(Math.abs(quota.windows[0].remaining-(97-30/18))<1e-8);
  assert.equal(quota.windows[0].resetsAt,now+4*hour);
  const plus=openDesignQuota(rows,"plus",now-2*hour,now);
  assert.equal(plus.windows[0].remaining,null);
  assert.equal(plus.windows[1].total,2e6);
  assert.equal(plus.windows[1].resetsAt,now+166*hour);
});

test("OpenDesign prefers plugin credit ratios, flags old data and drops reset windows", async t => {
  const { pluginQuota } = require("../src/client-quotas");
  const home = fixture(t);
  const dir = path.join(home, ".dsh", "profiles", "desktop");
  fs.mkdirSync(dir, { recursive:true });
  const file = path.join(dir, "cordis.patch.yml");
  const now = Date.now();
  const snapshot = { status:"ok", asOf:new Date(now), tier:"go", workspace:"private",
    windows:[{ durationSeconds:18000, limitCredits:"50000", remainingCredits:"40699",
      percentRemaining:81, resetsAt:new Date(now+600000) }] };
  fs.writeFileSync(file, "- id: od-quota\n  config:\n    quotaJson: '"+JSON.stringify(snapshot)+"'\n");
  const result = await pluginQuota(home,now);
  assert.equal(result.windows[0].remaining.toFixed(1),"81.4");
  assert.equal(result.stale,false);
  assert.equal(result.workspace,undefined);
  assert.equal((await pluginQuota(home,now+200000)).stale,true);
  assert.equal(await pluginQuota(home,now+600000),null);
  fs.writeFileSync(file,"- id: od-quota\n    quotaJson: '{'");
  assert.equal(await pluginQuota(home,now),null);
});

test("AG retries after timeout and never carries old readings across reset", async () => {
  const {createQuotaReader} = require("../src/client-quotas");
  let now=100000, calls=0;
  const read=createQuotaReader(async (_,args)=>{
    assert.deepEqual(args,["usage","--json"]);
    if (++calls>1) throw Object.assign(Error(),{killed:true});
    return {stdout:JSON.stringify({command:{data:{groups:[{name:"Gemini",buckets:[
      {window:"5h",remaining_fraction:.75,reset_time:new Date(180000)}
    ]}]}}})};
  },()=>now);
  await Promise.all([read(),read()]);
  assert.equal(calls,1);
  now+=61000;
  assert.equal((await read()).stale,true);
  assert.equal((await read()).reason,"timeout");
  now+=20000;
  assert.equal((await read()).unavailable,true);
});

test("combined view keeps client-specific prices and session identities", () => {
  const {combineSnapshots} = require("../src/codex-scanner");
  const now = new Date("2026-12-15T04:00:00Z");
  const snapshots = ["codex","antigravity","harness"].map((source,i)=>({
    source, sessions:[{id:"shared"}],events:[{model:["gpt-5.5","gemini-4-hydrogen","deepseek-flash"][i],
    sessionId:"shared",timestamp:+now-1000,usage:{input:1000,cached:50,output:20,total:1020,reasoning:0}}]
  }));
  const view = buildView(combineSnapshots(snapshots),"1",now);
  assert.equal(view.totals.total,3060);
  assert.equal(view.sessionCount,3);
  assert.equal(view.projects.length,3);
  assert.equal(view.cost.usd,snapshots.reduce((sum,s)=>sum+estimateCost(s.events,s.source).usd,0));
  assert.equal(view.todayCost.usd,view.cost.usd);
});
