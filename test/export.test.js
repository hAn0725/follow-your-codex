"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { buildCsv, buildMarkdown } = require("../server");
const { estimateCost } = require("../src/pricing");

test("pricing separates cached input, includes reasoning only once, and exposes unknown prices", () => {
  const usage = { input: 1000000, cached: 400000, output: 100000, reasoning: 50000, total: 1100000 };
  const cost = estimateCost([{ model: "gpt-5.5", usage }, { model: "gpt-unpriced-preview", usage }]);
  assert.ok(Math.abs(cost.usd - 6.2) < 1e-9);
  assert.equal(cost.unpricedTokens, 1100000);
  assert.deepEqual(cost.unknownModels, ["gpt-unpriced-preview"]);
});

test("pricing skips excluded providers, Stealth Union Alpha, and missing model names", () => {
  const usage = { input: 1000000, cached: 500000, output: 1000000, reasoning: 0, total: 2000000 };
  const cost = estimateCost([
    { model: "gpt-5.5", usage },
    { model: "deepseek-cloud/deepseek-v4.1-flash", usage },
    { model: "mimo-v2", usage },
    { model: "qwen-cloud/qwen3.8-flash", usage },
    { model: "glm-cloud/glm-4.7", usage },
    { model: "openrouter/stealth-union-alpha", usage },
    { model: "Unknown model", usage },
    { model: "unknown", usage },
    { model: "", usage },
  ]);
  assert.equal(cost.providers.openai.currency, "USD");
  assert.ok(Math.abs(cost.providers.openai.amount - 32.75) < 1e-9);
  assert.deepEqual(Object.keys(cost.providers), ["openai"]);
  assert.deepEqual(cost.models.map((model) => model.model), ["gpt-5.5"]);
  assert.equal(cost.unpricedTokens, 0);
  assert.equal(cost.usd, cost.providers.openai.amount);
});

test("pricing recognizes all current GPT-6 Codex model ids", () => {
  const usage = { input: 1000000, cached: 500000, output: 1000000, reasoning: 0, total: 2000000 };
  const cost = estimateCost([
    { model: "gpt-6.1-sol", usage },
    { model: "gpt-6.1-terra", usage },
    { model: "gpt-6-sol", usage },
    { model: "gpt-6-luna", usage },
    { model: "gpt-6-astra", usage },
    { model: "gpt-6.2-sol", usage },
    { model: "openai/gpt-6.2-astra-2026-11-17", usage },
    { model: "gpt-6.3-astra", usage },
  ]);
  const models = Object.fromEntries(cost.models.map((model) => [model.model, model.amount]));
  assert.deepEqual(models, {
    "gpt-6.1-sol": 11.05,
    "gpt-6.1-terra": 5.525,
    "gpt-6-sol": 11.1,
    "gpt-6-luna": 0.555,
    "gpt-6-astra": 55.5,
    "gpt-6.2-sol": 11.05,
    "openai/gpt-6.2-astra-2026-11-17": 44.2,
    "gpt-6.3-astra": 44.2,
  });
  assert.equal(cost.unpricedTokens, 0);
});

test("codex auto review uses a labelled GPT-5.3-Codex proxy estimate", () => {
  const usage = { input: 1000, cached: 800, output: 100, reasoning: 0, total: 1100 };
  const cost = estimateCost([{ model: "codex-auto-review", usage }]);
  assert.equal(cost.unpricedTokens, 0);
  assert.equal(cost.models[0].billing, "proxy");
  assert.equal(cost.models[0].referenceModel, "gpt-5.3-codex");
  assert.equal(cost.models[0].pricedTokens, 1100);
  assert.equal(cost.models[0].currency, "USD");
  assert.ok(Math.abs(cost.models[0].amount - 0.00189) < 1e-12);
});

const view = {
  range: "7",
  totals: { total: 120 },
  today: { total: 120 },
  insights: { activeDays: 1 },
  sessionCount: 1,
  daily: [{
    date: "2026-09-08",
    usage: { total: 120, input: 100, cached: 25, output: 20, reasoning: 5 },
    events: 1,
  }],
  projects: [{ name: "alpha, beta", usage: { total: 120, input: 100, cached: 25, output: 20 } }],
};

test("CSV export is UTF-8 BOM encoded and safely quotes project names", () => {
  const csv = buildCsv(view);
  assert.ok(csv.startsWith("\uFEFF日期,总 Token"));
  assert.match(csv, /"alpha, beta",120/);
});

test("Markdown export includes daily and project sections", () => {
  const markdown = buildMarkdown(view);
  assert.match(markdown, /# Codex Meter 用量报告/);
  assert.match(markdown, /\| 2026-09-08 \| 120 \|/);
  assert.match(markdown, /\| alpha, beta \| 120 \|/);
});
