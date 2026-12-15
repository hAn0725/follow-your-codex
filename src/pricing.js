"use strict";

// OpenAI standard, short-context reference prices per million tokens.
// These are API-equivalent estimates, never ChatGPT/Codex subscription bills.
// Verified 2026-10-03. Source: OpenAI pricing.
const PROVIDERS = {
  openai: { label: "GPT / Codex", currency: "USD", source: "https://developers.openai.com/api/docs/pricing" },
};

// [uncached input, cached input, output]
const RULES = [
  // OpenAI standard, short-context reference prices per 1M tokens.
  // A Codex/ChatGPT plan is not billed as an API invoice, so these values are
  // intentionally displayed as an API-equivalent estimate only.
  // GPT-6.3 Astra standard API rates verified 2026-12-12:
  // https://openai.com/index/introducing-gpt-6-3-astra/#pricing-and-availability
  { provider: "openai", models: ["gpt-6.3-astra"], rates: [8, .4, 40] },
  // GPT-6.2 rates verified 2026-11-26 against the official model pages.
  { provider: "openai", models: ["gpt-6.2-astra"], rates: [8, .4, 40] },
  { provider: "openai", models: ["gpt-6.2-sol"], rates: [2, .1, 10] },
  { provider: "openai", models: ["gpt-6-astra"], rates: [10, 1, 50] },
  { provider: "openai", models: ["gpt-6.1-sol"], rates: [2, .1, 10] },
  // GPT-6.1 Terra standard short-context pricing, verified 2026-10-27:
  // https://developers.openai.com/api/docs/models/gpt-6.1-terra
  { provider: "openai", models: ["gpt-6.1-terra"], rates: [1, .05, 5] },
  { provider: "openai", models: ["gpt-6-sol"], rates: [2, .2, 10] },
  { provider: "openai", models: ["gpt-6-luna"], rates: [.1, .01, .5] },
  { provider: "openai", models: ["gpt-5.6-sol"], rates: [4, .4, 20] },
  { provider: "openai", models: ["gpt-5.6-terra"], rates: [2, .2, 12] },
  { provider: "openai", models: ["gpt-5.6-luna"], rates: [.2, .02, 1.2] },
  { provider: "openai", models: ["gpt-5.5"], rates: [5, .5, 30] },
  { provider: "openai", models: ["gpt-5.4"], rates: [2.5, .25, 15] },
  // Codex auto review has no published route-specific rate. This clearly
  // labelled proxy uses GPT-5.3-Codex standard API reference pricing.
  { provider: "openai", models: ["codex-auto-review"], rates: [1.75, .175, 14], billing: "proxy", referenceModel: "gpt-5.3-codex" },
];

const EXCLUDED_EXTERNAL_MODEL = /(?:deepseek|mimo|glm|qwen)/i;
const EXCLUDED_MODEL_IDS = new Set(["", "unknown", "unknown model", "stealth-union-alpha"]);

function normalizedModel(model) {
  const raw = String(model || "").trim().toLowerCase();
  const bare = raw.split("/").at(-1);
  return bare.replace(/-\d{4}-\d{2}-\d{2}$/, "");
}

function isExcludedModel(model) {
  return EXCLUDED_EXTERNAL_MODEL.test(String(model || "")) || EXCLUDED_MODEL_IDS.has(normalizedModel(model));
}

function resolvePrice(model) {
  const key = normalizedModel(model);
  const rule = RULES.find((candidate) => candidate.models.includes(key));
  return rule ? { ...rule, ...PROVIDERS[rule.provider], key } : null;
}

function emptyBucket(provider) {
  const meta = PROVIDERS[provider];
  return { provider, label: meta.label, currency: meta.currency, amount: 0, input: 0, cached: 0, output: 0, pricedTokens: 0, models: [] };
}

function applyCost(bucket, usage, rates) {
  const cached = Math.min(Number(usage.input) || 0, Number(usage.cached) || 0);
  const input = Math.max(0, (Number(usage.input) || 0) - cached) * rates[0] / 1e6;
  const cachedCost = cached * rates[1] / 1e6;
  const output = (Number(usage.output) || 0) * rates[2] / 1e6;
  bucket.input += input;
  bucket.cached += cachedCost;
  bucket.output += output;
  bucket.amount += input + cachedCost + output;
  bucket.pricedTokens += Number(usage.total) || 0;
}

// Current Flash API equivalents, including historical aliases. Peak hours are UTC.
function flashRates(timestamp) {
  const date = new Date(timestamp);
  const hour = date.getUTCHours();
  const peak = date.getUTCDay() % 6 !== 0 && ((hour >= 1 && hour < 4) || (hour >= 6 && hour < 10));
  return peak ? [.3, .006, 1.2] : [.15, .003, .6];
}

// USD / million tokens: noncached input, cache read, output. Global standard rates.
const agRates = new Map(Object.entries({
  "gemini-4-neon":[3,.15,15], "gemini-4-hydrogen":[1.5,.075,7.5],
  "gemini-4-carbon":[4,.2,20], "gemini-4-argon":[4,.2,20],
  "gemini-3.8-flash":[.75,.075,3.75], "gemini-3.8-flash-n":[.75,.075,3.75],
  "claude-sonnet-4-6":[3,.30,15], "claude-opus-4-6":[5,.50,25],
  "claude-sonnet-5-5":[2,.10,10], "claude-opus-5-5":[4,.20,20],
}));
function antigravityPrice(model, meta) {
  const key = model.toLowerCase().replace(/-thinking$/, "").replace(/(claude-\w+-\d+)\.(\d+)$/, "$1-$2");
  const rates = agRates.get(key);
  if (!rates) return null;
  const proxy = key === "gemini-3.8-flash-n";
  return { ...meta, rates, billing:proxy ? "proxy" : "metered", referenceModel:proxy ? "gemini-3.8-flash" : null };
}

function estimateCost(events, source = events[0]?.combined ? "total" : events[0]?.source || "codex") {
  if (source === "total") {
    const parts = ["codex","antigravity","harness"].map(client =>
      estimateCost(events.filter(e=>e.source === client),client));
    const result = { currency:"USD", basis:"all-clients", providers:{},
      models:parts.flatMap(p=>p.models), unknownModels:parts.flatMap(p=>p.unknownModels),
      clients:parts.map(p=>Object.values(p.providers)[0]) };
    for (const field of ["usd","inputUsd","cachedUsd","outputUsd","pricedTokens","unpricedTokens"])
      result[field] = parts.reduce((sum,p)=>sum+p[field],0);
    return result;
  }
  const external = source !== "codex";
  const flash = source === "harness";
  const meta = { label: flash ? "DeepSeek Flash" : "Antigravity", currency:"USD", provider:source };
  const bucket = () => ({ ...meta, amount:0, input:0, cached:0, output:0, pricedTokens:0, models:[] });
  const providers = external ? { [source]:bucket() } : Object.fromEntries(Object.keys(PROVIDERS).map((provider) => [provider, emptyBucket(provider)]));
  const modelBuckets = new Map();
  const unknown = new Set();
  let pricedTokens = 0;
  let unpricedTokens = 0;

  for (const { model, usage, timestamp } of events) {
    if (!external && isExcludedModel(model)) continue;
    const price = flash ? { ...meta, rates:flashRates(timestamp) } : external ? antigravityPrice(model, meta) : resolvePrice(model);
    if (!price) {
      unpricedTokens += Number(usage.total) || 0;
      unknown.add(model);
      continue;
    }
    if (!modelBuckets.has(model)) modelBuckets.set(model, {
      ...(external ? bucket() : emptyBucket(price.provider)), model, billing: price.billing || "metered", referenceModel: price.referenceModel || null,
    });
    if (price.rates) {
      applyCost(providers[price.provider], usage, price.rates);
      applyCost(modelBuckets.get(model), usage, price.rates);
      pricedTokens += Number(usage.total) || 0;
    } else {
      modelBuckets.get(model).pricedTokens += Number(usage.total) || 0;
    }
  }

  for (const bucket of Object.values(providers)) {
    bucket.models = [...new Set([...modelBuckets.values()].filter((row) => row.provider === bucket.provider).map((row) => row.model))];
  }
  const subtotal = providers.openai || providers[source];
  return {
    // One client per view.
    usd: subtotal.amount,
    inputUsd: subtotal.input,
    cachedUsd: subtotal.cached,
    outputUsd: subtotal.output,
    pricedTokens,
    unpricedTokens,
    unknownModels: [...unknown],
    currency: "USD",
    basis: external ? (flash ? "flash-reference-utc" : "antigravity-api-equivalent") : "openai-standard-short-context",
    verifiedAt: external ? "2026-12-15" : "2026-10-03",
    source: external ? (flash ? "https://api-docs.deepseek.com/quick_start/pricing/" : "https://cloud.google.com/model-garden/pricing") : PROVIDERS.openai.source,
    providers,
    models: [...modelBuckets.values()].sort((a, b) => b.pricedTokens - a.pricedTokens),
  };
}

module.exports = { estimateCost, isExcludedModel, resolvePrice, normalizedModel, PROVIDERS };
