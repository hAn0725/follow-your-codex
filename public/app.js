"use strict";

// Refreshes may reconnect within the desktop launcher's shutdown grace period.
let pageLifetime;
function connectPageLifetime() {
  if (!pageLifetime || pageLifetime.readyState === EventSource.CLOSED) {
    pageLifetime = new EventSource("/api/page-lifetime");
  }
}
connectPageLifetime();
window.addEventListener("pagehide", () => pageLifetime?.close());
window.addEventListener("pageshow", connectPageLifetime);

const rangeValues = ["1", "7", "30", "all"];
const translations = {
  zh: {
    brandSubtitle:"本地 Token 追踪器", mainNav:"主导航", navOverview:"控制中心", navTrends:"趋势分析", navData:"数据与导出", localRead:"本地只读", localReadSub:"数据不会离开这台电脑", privacyNote:"仅解析 Codex 用量元数据，不读取提示词、回复或代码正文。", pageTitle:"Codex 使用中心", viewPreferences:"界面偏好", themeDark:"深色", themeLight:"浅色", rangeLabel:"统计范围", range1:"1 天", range7:"7 天", range30:"30 天", rangeAll:"全部", sync:"同步数据", overviewTitle:"每一次思考，都有迹可循。", overviewSub:"用量、花费与额度，在这里一目了然。", localUsage:"● 本机用量",
    loading:"正在读取本地记录…", justNow:"刚刚", minutesAgo:"{n} 分钟前", hoursAgo:"{n} 小时前", daysAgo:"{n} 天前", today:"今天", tomorrow:"明天", resetUnknown:"重置时间未知", reset:"重置", shortWindow:"短周期额度", longWindow:"长周期额度", hourWindow:"{n} 小时窗口", dayWindow:"{n} 天窗口", minuteWindow:"{n} 分钟窗口", remaining:"剩余", used:"已用", updated:"更新", waiting:"等待数据", context:"最近上下文占用", noContext:"最近记录中没有上下文窗口数据", noLimits:"最近的 Codex 记录中没有额度窗口。完成一次 Codex 对话后再同步。",
    recent:"最近 {n} 天", allHistory:"全部历史", unpriced:"待计价", gptPriced:"GPT 已计价 {n} Token · 输入、缓存与输出分项估算", noGpt:"当前范围内暂无 GPT / Codex 用量", input:"输入", output:"输出", cached:"缓存", todayUse:"今日消耗", dailyAverage:"日均消耗", cacheHit:"缓存命中", activeDays:"活跃天数", localTimezone:"本地时区", apiValue:"API 等值", noToday:"今日暂无记录", noComparison:"上个周期暂无数据", compared:"较上个周期 {n}", streak:"连续活跃 {n} 天", peakDay:"高峰日期", busyHour:"活跃时段", recentAverage:"近 7 日日均", projection:"30 日趋势预测", noRecords:"暂无记录", localTime:"按本地时间统计", mostActive:"{n}最活跃", rolling:"滚动窗口", projectByRecent:"按近 7 日日均推算",
    providerTitle:"模型供应商计费", providerSub:"各家费用、币种与 GPT 用量彼此独立，不跨币种合计。", separateBilling:"独立费用", token:"Token", modelUsage:"尚未检测到已计价模型", trendTitle:"Token 使用趋势", dailyTotal:"每日总量", hoverDetail:"悬停查看明细", tokenMix:"Token 构成", total:"总计", uncachedInput:"非缓存输入", cachedInput:"缓存输入", reasoningOutput:"其中：推理输出", trendsTitle:"趋势分析", trendsSub:"找出最常使用 Codex 的星期与时段", heatTitle:"活跃热力图", heatHint:"颜色越深，Token 消耗越高", projectPie:"项目消耗占比", projectPieSub:"前十名分别展示，其余合并为“其他”", cacheTrend:"每日缓存命中率", cacheHint:"缓存输入 ÷ 全部输入 · 无输入的日期留空", ioTitle:"输入与输出构成", ioSub:"所选周期 · 缓存计入输入，推理计入输出", cumulative:"累计用量", cumulativeHint:"所选周期内逐日累积 · 悬停查看数值", weekly:"每周用量分布", localAggregate:"按本地时间汇总", efficiency:"模型缓存效率", efficiencySub:"每个模型的缓存命中率、缓存量与独立费用估算", daily:"每日明细", dailySub:"输入、缓存、输出与用量事件", dataTitle:"数据与导出", dataSub:"可验证、可带走、不上传", pricingTitle:"金额是怎样计算的？", exportTitle:"导出当前范围", exportSub:"CSV 适合表格分析，Markdown 适合归档，JSON 保留完整结构。", sourceTitle:"本机 Codex 会话元数据", sourceEmpty:"等待扫描", localEstimate:"本地估算", other:"其他", noUsage:"所选范围内暂无用量", noRank:"所选范围内暂无排行数据", noProject:"所选范围内暂无项目用量", noInput:"所选周期暂无输入用量", noModel:"暂无模型用量", recentActive:"最近 {n} 个活跃日", noDaily:"所选范围内没有每日用量记录", activeDay:"活跃日", dailyUsage:"日均用量", cacheReuse:"缓存复用", noOutput:"暂无输出", inputOutput:"输入 / 输出 {n} : 1", everyOutput:"每 1 个输出 Token 对应 {n} 个输入 Token", priceUnavailable:"无公开 API 单价", localFile:"{time} 刷新 · {count} 个本地会话文件", refreshFailed:"读取失败：{message}", noFiles:"尚未在 {path} 找到 Codex 会话记录。也可以用 --codex-home 指定其他位置。", autoRefresh:"上次同步 {time} · {seconds} 秒后自动刷新", recentReference:"最近 7 天参考 · ", tooltipTotal:"总量", events:"{n} 个事件", cacheRate:"缓存命中率", all:"全部", weekday:["周一","周二","周三","周四","周五","周六","周日"]
  },
  en: {
    brandSubtitle:"Local token tracker", mainNav:"Main navigation", navOverview:"Overview", navTrends:"Trends", navData:"Data & export", localRead:"Local read-only", localReadSub:"Your data stays on this computer", privacyNote:"Only Codex usage metadata is read. Prompts, responses, and source code are never accessed.", pageTitle:"Codex usage", viewPreferences:"View preferences", themeDark:"Dark", themeLight:"Light", rangeLabel:"Time range", range1:"1 day", range7:"7 days", range30:"30 days", rangeAll:"All", sync:"Sync", overviewTitle:"A clear record of every thought.", overviewSub:"Usage, estimated cost, and capacity in one place.", localUsage:"● Local usage",
    loading:"Reading local records…", justNow:"Just now", minutesAgo:"{n}m ago", hoursAgo:"{n}h ago", daysAgo:"{n}d ago", today:"Today", tomorrow:"Tomorrow", resetUnknown:"Reset unknown", reset:"reset", shortWindow:"Short window", longWindow:"Long window", hourWindow:"{n}-hour window", dayWindow:"{n}-day window", minuteWindow:"{n}-minute window", remaining:"remaining", used:"used", updated:"updated", waiting:"Waiting", context:"Latest context", noContext:"No context window was found in recent records", noLimits:"No capacity window was found in recent Codex records. Complete a Codex conversation and sync again.",
    recent:"Last {n} days", allHistory:"All history", unpriced:"Unpriced", gptPriced:"GPT priced {n} Token · input, cache, and output estimated separately", noGpt:"No GPT / Codex usage in this range", input:"Input", output:"Output", cached:"Cache", todayUse:"Today", dailyAverage:"Daily average", cacheHit:"Cache hit", activeDays:"Active days", localTimezone:"Local time", apiValue:"API equivalent", noToday:"No activity today", noComparison:"No prior period data", compared:"vs. prior period {n}", streak:"{n}-day active streak", peakDay:"Peak day", busyHour:"Busiest hour", recentAverage:"7-day average", projection:"30-day projection", noRecords:"No records", localTime:"Local time", mostActive:"{n} is busiest", rolling:"Rolling window", projectByRecent:"Based on the recent 7-day average",
    providerTitle:"Provider billing", providerSub:"Costs, currencies, and GPT usage stay separate. Currencies are never combined.", separateBilling:"Separate cost", token:"Token", modelUsage:"No priced models detected", trendTitle:"Token trend", dailyTotal:"Daily total", hoverDetail:"Hover for detail", tokenMix:"Token mix", total:"Total", uncachedInput:"Uncached input", cachedInput:"Cached input", reasoningOutput:"of which: reasoning output", trendsTitle:"Trend analysis", trendsSub:"Find your most-used days and hours", heatTitle:"Activity heatmap", heatHint:"Darker cells mean more Token usage", projectPie:"Project share", projectPieSub:"Top ten shown separately; the rest are grouped", cacheTrend:"Daily cache hit rate", cacheHint:"Cached input ÷ all input · days without input are blank", ioTitle:"Input and output", ioSub:"Selected range · cache is part of input, reasoning is part of output", cumulative:"Cumulative usage", cumulativeHint:"Cumulative by day in this range · hover for values", weekly:"Weekly usage", localAggregate:"Aggregated in local time", efficiency:"Model cache efficiency", efficiencySub:"Cache hit rate, cached volume, and separately estimated cost per model", daily:"Daily detail", dailySub:"Input, cache, output, and usage events", dataTitle:"Data & export", dataSub:"Verifiable, portable, never uploaded", pricingTitle:"How is the estimated cost calculated?", exportTitle:"Export this range", exportSub:"CSV for analysis, Markdown for archives, JSON for the full structure.", sourceTitle:"Local Codex session metadata", sourceEmpty:"Waiting to scan", localEstimate:"Local estimate", other:"Other", noUsage:"No usage in this range", noRank:"No ranking data in this range", noProject:"No project usage in this range", noInput:"No input usage in this range", noModel:"No model usage", recentActive:"Latest {n} active days", noDaily:"No daily usage records in this range", activeDay:"Active days", dailyUsage:"Daily average", cacheReuse:"Cache reuse", noOutput:"No output", inputOutput:"Input / output {n} : 1", everyOutput:"Every output Token corresponds to {n} input Token", priceUnavailable:"No public API price", localFile:"Refreshed {time} · {count} local session files", refreshFailed:"Read failed: {message}", noFiles:"No Codex session records found in {path}. You can also use --codex-home to choose another directory.", autoRefresh:"Last sync {time} · refreshes in {seconds}s", recentReference:"Recent 7-day reference · ", tooltipTotal:"Total", events:"{n} events", cacheRate:"Cache hit rate", all:"All", weekday:["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]
  }
};
const state = { range:"30", data:null, contextData:null, timer:null, resizeTimer:null, requestId:0, nextRefresh:0, scanTime:"", locale:document.documentElement.lang === "en" ? "en" : "zh", theme:document.documentElement.dataset.theme || "light", motion:false, trendMetric:"tokens" };
Object.assign(translations.zh, { capacityTitle:"Codex 额度状态", tokenUsage:"Codex Token 用量", date:"日期", eventCount:"事件", costNote:"计价说明", overview:"概览", privacyCompact:"仅本地读取", overviewTitle:"使用概览", overviewSub:"用量、费用与额度。", trendsSub:"活跃时间与项目占比。", dataSub:"本地读取，可导出。", pricingTitle:"金额如何估算？", pricingScope:"输入、缓存与输出分别计价。", pricingUnknown:"有模型名但缺少单价的记录仅计入用量。自动审查采用 GPT-5.3-Codex 代理估算。", unknownModel:"未配置单价的模型", unknownModelInfo:"仅计入用量，未计价", proxyEstimate:"代理估算" });
Object.assign(translations.en, { capacityTitle:"Codex capacity", tokenUsage:"Codex Token usage", date:"Date", eventCount:"Events", costNote:"Pricing notes", overview:"Overview", privacyCompact:"Local only", overviewTitle:"Usage at a glance", overviewSub:"Usage, cost, capacity.", trendsSub:"Activity times and project share.", dataSub:"Local, exportable, private.", pricingTitle:"How is cost estimated?", pricingScope:"Input, cached input, and output are priced separately.", pricingUnknown:"Named models without a configured rate show usage only. Auto review uses a GPT-5.3-Codex proxy estimate.", unknownModel:"Models without a configured rate", unknownModelInfo:"Usage only, not priced", proxyEstimate:"Proxy estimate" });
Object.assign(translations.zh, { brandSubtitle:"本地用量工作台", pageTitle:"用量工作台", tokenUsage:"Token 用量", overviewTitle:"使用概览", overviewSub:"了解每一份用量的去向。", capacityTitle:"Codex 额度", localUsage:"本地记录", gptPriced:"已估算 {n} Token", apiValue:"API 等值费用", sync:"同步", classicVersion:"经典版", exportShort:"导出", exportSpreadsheet:"表格", exportDocument:"文档", exportData:"数据", syncSuccess:"用量已更新", exportStarted:"正在准备导出", themeChanged:"已切换为{theme}模式", localeChanged:"已切换为中文", projection:"30 日用量预估", noComparison:"无上一周期数据", pricingTitle:"计价说明" });
Object.assign(translations.en, { brandSubtitle:"Local usage workspace", pageTitle:"Usage workspace", tokenUsage:"Token usage", overviewTitle:"Overview", overviewSub:"A clear view of where your usage goes.", capacityTitle:"Codex capacity", localUsage:"Local records", gptPriced:"{n} tokens estimated", apiValue:"API equivalent", sync:"Sync", classicVersion:"Classic view", exportShort:"Export", exportSpreadsheet:"Spreadsheet", exportDocument:"Document", exportData:"Data", syncSuccess:"Usage updated", exportStarted:"Preparing export", themeChanged:"Switched to {theme} mode", localeChanged:"Switched to English", projection:"30-day projection", noComparison:"No prior period data", pricingTitle:"Pricing notes" });

const $ = (selector) => document.querySelector(selector);
Object.assign(translations.zh, { cacheFraction:"缓存输入 / 输入" });
Object.assign(translations.en, { brandSubtitle:"Local analytics", cacheFraction:"Cached input / input" });
Object.assign(translations.zh, { hourlyTitle:"24 小时用量分布", hourlyHint:"所选周期 · 按本地小时汇总", hourlyPeak:"高峰 {hour} · {share}%", hourlyShare:"占用量 {share}%" });
Object.assign(translations.en, { hourlyTitle:"Usage by hour", hourlyHint:"Selected range · local hours", hourlyPeak:"Peak {hour} · {share}%", hourlyShare:"{share}% of usage" });
Object.assign(translations.zh, { scanIncomplete:"{n} 个历史文件读取失败，统计可能不完整。", zstdUnavailable:"{n} 个压缩历史文件尚未读取，请使用 Node.js 24+。" });
Object.assign(translations.en, { scanIncomplete:"{n} history files could not be read; totals may be incomplete.", zstdUnavailable:"{n} compressed history files need Node.js 24+ to be read." });
const $$ = (selector) => [...document.querySelectorAll(selector)];
Object.assign(translations.zh, {
  rangeShort1:"1 天", rangeShort7:"7 天", rangeShort30:"30 天",
  usageReceipt:"用量小票", usageTrend:"用量趋势", trendMetric:"趋势指标", trendCost:"费用", costTrend:"API 等值费用趋势",
  costUnit:"API 等值 · USD", costPartial:"未定价用量不计入费用", noPricedUsage:"此范围内没有可估算费用的用量",
  estimatedUsd:"估算 USD", dailyExpandHint:"展开日期，查看各模型的用量与费用。",
  dailyModel:"模型", dailyTotalTokens:"总 Token", paceAhead:"比匀速多用 {n} 个百分点", paceBehind:"比匀速少用 {n} 个百分点",
  paceEven:"接近匀速", windowElapsed:"采样时窗口已过 {n}%",
});
Object.assign(translations.en, {
  rangeShort1:"1d", rangeShort7:"7d", rangeShort30:"30d", navData:"Data", costNote:"Pricing",
  usageReceipt:"Receipt", usageTrend:"Usage trend", trendMetric:"Trend metric", trendCost:"Cost", costTrend:"API-equivalent cost trend",
  costUnit:"API equivalent · USD", costPartial:"Unpriced usage excluded from cost", noPricedUsage:"No usage with a configured price in this range",
  estimatedUsd:"Est. USD", dailyExpandHint:"Expand a date to see usage and estimated cost by model.",
  dailyModel:"Model", dailyTotalTokens:"Total tokens", paceAhead:"{n} pp above even pace", paceBehind:"{n} pp below even pace",
  paceEven:"Near even pace", windowElapsed:"{n}% of window elapsed at sample",
});
translations.zh.allClients = "汇总";
translations.en.allClients = "Total";
const t = (key, values = {}) => String(translations[state.locale]?.[key] ?? translations.zh[key] ?? key).replace(/\{(\w+)\}/g, (_, name) => values[name] ?? "");
const weekdays = () => translations[state.locale].weekday;

const iconPaths = {
  data: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/>',
  refresh: '<path d="M20 7a9 9 0 0 0-15-1L3 9m0-5v5h5m-4 8a9 9 0 0 0 15 1l2-3m0 5v-5h-5"/>',
  theme: '<path d="M12 3a9 9 0 1 0 0 18z"/><circle cx="12" cy="12" r="9"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
};
function icon(name) { return `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">${iconPaths[name]}</svg>`; }
$("#refresh > span").innerHTML = icon("refresh");
$("#themeToggle > span").innerHTML = icon("theme");
$(".source-icon").innerHTML = icon("data");

const staticCopy = {
  ".quota-hero .section-heading h2":"capacityTitle", ".metrics-grid article:nth-child(1)>span":"todayUse", ".metrics-grid article:nth-child(2)>span":"dailyAverage", ".metrics-grid article:nth-child(3)>span":"cacheHit", ".metrics-grid article:nth-child(4)>span":"activeDays", ".trend-panel h2":"usageTrend", ".mix-panel h2":"tokenMix", "#donut span":"total",
  "#trends-title":"trendsTitle", "#trends .section-title-row > p":"trendsSub", ".heat-panel h3":"heatTitle", "#heatHint":"heatHint", ".project-pie-panel h3":"projectPie", ".project-pie-panel p":"projectPieSub", ".extra-analysis > article:nth-child(1) h3":"cacheTrend", ".extra-analysis > article:nth-child(1) p":"cacheHint", ".extra-analysis > article:nth-child(2) h3":"ioTitle", ".extra-analysis > article:nth-child(2) p":"ioSub", ".cumulative-panel h3":"cumulative", ".weekly-pattern-heading span":"weekly", ".weekly-pattern-heading small":"localAggregate", ".extra-analysis > article:nth-child(4) h3":"efficiency", ".extra-analysis > article:nth-child(4) p":"efficiencySub", ".daily-panel h3":"daily", "#data-title":"dataTitle", ".pricing-note h3":"pricingTitle", ".pricing-note p:nth-of-type(1)":"pricingScope", ".pricing-note p:nth-of-type(2)":"pricingUnknown", ".export-card h3":"exportTitle", ".export-card p":"exportSub", ".source-card h3":"sourceTitle", "#footerStatus":"sourceEmpty"
};
function setStaticCopy() {
  Object.entries(staticCopy).forEach(([selector, key]) => {
    if (!key) return;
    const node = $(selector); if (!node) return;
    node.textContent = t(key);
  });
  const dataSub = $("#data-source .section-title-row>p"); if (dataSub) dataSub.textContent = t("dataSub");
}
function updateRangeUI(value = Number($("#rangeSlider").value)) {
  const slider = $("#rangeSwitch");
  slider.style.setProperty("--range-step", value);
  $("#rangeSlider").setAttribute("aria-valuetext", t(["range1", "range7", "range30", "rangeAll"][value]));
  $$("[data-range-value]").forEach((item) => item.classList.toggle("active", Number(item.dataset.rangeValue) === value));
}
function applyPreferences({ rerender = false } = {}) {
  const root = document.documentElement;
  root.lang = state.locale === "en" ? "en" : "zh-CN";
  root.dataset.theme = state.theme;
  $("meta[name='color-scheme']").content = state.theme === "dark" ? "dark light" : "light dark";
  $$('[data-i18n]').forEach((node) => { node.textContent = t(node.dataset.i18n); });
  $$('[data-i18n-aria]').forEach((node) => { node.setAttribute("aria-label", t(node.dataset.i18nAria)); });
  $("#rangeSlider").setAttribute("aria-label", t("rangeLabel"));
  $("#themeToggle").setAttribute("aria-pressed", String(state.theme === "dark"));
  $("#themeToggle b").textContent = t(state.theme === "dark" ? "themeDark" : "themeLight");
  $("#localeToggle").textContent = state.locale === "zh" ? "EN" : "中文";
  $("#localeToggle").setAttribute("aria-pressed", String(state.locale === "en"));
  setStaticCopy();
  updateRangeUI();
  if (!state.data) {
    $("#headerStatus").textContent = t("loading");
    $("#costCoverage").textContent = t("loading");
    $("#rangeLabel").textContent = state.range === "all" ? t("allHistory") : t("recent", { n:state.range });
    $("#limitAge").textContent = t("waiting");
    $("#todayFoot").textContent = t("localTimezone");
    $("#comparison").textContent = t("waiting");
    $("#streak").textContent = t("streak", { n:"—" });
    $("#peakDayValue").textContent = t("noRecords");
    $("#busyWeekday").textContent = t("localTime");
    $("#hourlyHint").textContent = t("hourlyHint");
    $("#cumulativeHint").textContent = t("cumulativeHint");
    $("#heatPeak").textContent = t("localTime");
  }
  if (rerender && state.data) render(state.data);
}
Object.assign(translations.zh, { privacyCompact:"仅本地处理", pageTitle:"Codex 用量", navOverview:"概览", openaiPricing:"OpenAI 定价", heatHint:"按星期与小时查看 Token 用量" });
Object.assign(translations.en, { pageTitle:"Codex usage", openaiPricing:"OpenAI pricing", heatHint:"Token usage by weekday and hour" });
Object.assign(translations.zh, { cumulativeValue:"累计", retryHint:"请检查本地服务后点击同步重试。", chartKeyboard:"方向键查看，Tab 离开图表" });
Object.assign(translations.en, { cumulativeValue:"Cumulative", retryHint:"Check the local service and sync to retry.", chartKeyboard:"Arrow keys to explore, Tab to leave chart" });
applyPreferences();

Object.assign(translations.zh, { last24Hours:"最近 24 小时", hourlyTotal:"每小时用量", rollingChart:"最近 24 小时 Token 用量曲线" });
Object.assign(translations.en, { last24Hours:"Last 24 hours", hourlyTotal:"Hourly usage", rollingChart:"Token usage over the last 24 hours" });

function formatNumber(value) {
  const number = Number(value) || 0;
  if (number >= 1e9) return `${(number / 1e9).toFixed(number >= 1e10 ? 1 : 2)}B`;
  if (number >= 1e6) return `${(number / 1e6).toFixed(number >= 1e7 ? 1 : 2)}M`;
  if (number >= 1e3) return `${(number / 1e3).toFixed(number >= 1e4 ? 1 : 2)}K`;
  return Math.round(number).toLocaleString(state.locale === "en" ? "en-US" : "zh-CN");
}

function formatFull(value) { return Math.round(Number(value) || 0).toLocaleString(state.locale === "en" ? "en-US" : "zh-CN"); }
function formatMoney(value, currency = "USD") {
  return new Intl.NumberFormat(state.locale === "en" ? "en-US" : "zh-CN", { style: "currency", currency, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(value) || 0);
}
function formatDate(value) { return new Intl.DateTimeFormat(state.locale === "en" ? "en-US" : "zh-CN", { month: "short", day: "numeric" }).format(new Date(`${value}T00:00:00`)); }
function formatHour(timestamp, withDate = false) {
  return new Intl.DateTimeFormat(state.locale === "en" ? "en-GB" : "zh-CN", {
    ...(withDate ? { month:"short", day:"numeric" } : {}),
    hour:"2-digit", minute:"2-digit", hour12:false,
  }).format(new Date(timestamp));
}
function escapeHtml(value) {
  return String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#039;");
}

function relativeTime(timestamp) {
  const seconds = Math.max(0, (Date.now() - Number(timestamp)) / 1000);
  if (seconds < 60) return t("justNow");
  if (seconds < 3600) return t("minutesAgo", { n: Math.floor(seconds / 60) });
  if (seconds < 86400) return t("hoursAgo", { n: Math.floor(seconds / 3600) });
  return t("daysAgo", { n: Math.floor(seconds / 86400) });
}

function resetTimeLabel(timestamp, type) {
  if (!timestamp) return t("resetUnknown");
  const reset = new Date(timestamp);
  if (Number.isNaN(reset.getTime())) return t("resetUnknown");
  if (type === "short") {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const prefix = reset.toDateString() === today.toDateString()
      ? t("today")
      : reset.toDateString() === tomorrow.toDateString() ? t("tomorrow") : state.locale === "en" ? `${reset.getMonth() + 1}/${reset.getDate()}` : `${reset.getMonth() + 1}月${reset.getDate()}日`;
    return `${prefix} ${reset.toLocaleTimeString(state.locale === "en" ? "en-US" : "zh-CN", { hour: "2-digit", minute: "2-digit", hour12: false })}`;
  }
  return state.locale === "en" ? `${reset.getMonth() + 1}/${reset.getDate()}` : `${reset.getMonth() + 1}月${reset.getDate()}日`;
}

function windowLabel(window, fallback) {
  if (!window || !window.windowMinutes) return fallback;
  if (window.windowMinutes >= 1440 && window.windowMinutes % 1440 === 0) return t("dayWindow", { n: window.windowMinutes / 1440 });
  if (window.windowMinutes >= 60 && window.windowMinutes % 60 === 0) return t("hourWindow", { n: window.windowMinutes / 60 });
  return t("minuteWindow", { n: window.windowMinutes });
}

function showTooltip(event, html) {
  const tooltip = $("#tooltip");
  const rect = event.currentTarget && event.currentTarget.getBoundingClientRect
    ? event.currentTarget.getBoundingClientRect()
    : { right: 0, top: 0 };
  const clientX = Number.isFinite(event.clientX) ? event.clientX : rect.right;
  const clientY = Number.isFinite(event.clientY) ? event.clientY : rect.top;
  tooltip.innerHTML = html;
  tooltip.classList.remove("hidden");
  const { width, height } = tooltip.getBoundingClientRect();
  const viewportWidth = document.documentElement.clientWidth;
  const left = clientX + 14 + width > viewportWidth - 8 ? clientX - width - 12 : clientX + 14;
  const top = clientY + height + 12 > window.innerHeight - 8 ? clientY - height - 12 : clientY + 12;
  tooltip.style.left = `${Math.max(8, Math.min(viewportWidth - width - 8, left))}px`;
  tooltip.style.top = `${Math.max(8, Math.min(window.innerHeight - height - 8, top))}px`;
}
function hideTooltip() { $("#tooltip").classList.add("hidden"); }
// One Tab stop per chart, with arrow navigation instead of hundreds of cells.
function enableChartNavigation(container, selector, columns = 1) {
  const targets = [...container.querySelectorAll(selector)];
  container.title = t("chartKeyboard");
  targets.forEach((target, index) => {
    target.setAttribute("tabindex", index === 0 ? "0" : "-1");
    target.addEventListener("keydown", (event) => {
      const delta = { ArrowRight:1, ArrowLeft:-1, ArrowDown:columns, ArrowUp:-columns }[event.key];
      if (delta === undefined && event.key !== "Home" && event.key !== "End") return;
      event.preventDefault();
      const next = event.key === "Home" ? 0 : event.key === "End" ? targets.length - 1 : Math.max(0, Math.min(targets.length - 1, index + delta));
      target.setAttribute("tabindex", "-1");
      targets[next].setAttribute("tabindex", "0");
      targets[next].focus({ preventScroll:true });
    });
    target.addEventListener("pointerdown", () => {
      targets.forEach((item) => item.setAttribute("tabindex", item === target ? "0" : "-1"));
      target.focus({ preventScroll:true });
    });
  });
}
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

function setCount(selector, value, formatter = formatNumber) {
  const node = $(selector);
  const text = formatter(Number(value) || 0);
  if (text !== node.textContent) node.textContent = text;
}

function refreshInk(node) {
  if (!reducedMotion.matches) {
    node.animate([{ opacity: .6 }, { opacity: 1 }], { duration: 100, easing: "steps(2)" });
  }
}

let toastTimer;
function showToast(message) {
  const toast = $("#toast");
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add("is-visible");
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2600);
}

// Interleaved 2 of 5. Each pair of local timestamp digits specifies five bars
// and the corresponding spaces, with a quiet zone at each end.
function renderStamp(scannedAt) {
  const date = new Date(scannedAt);
  const parts = [date.getFullYear(), date.getMonth() + 1, date.getDate(),
    date.getHours(), date.getMinutes(), date.getSeconds()].map(n => String(n).padStart(2, "0"));
  const time = $("#receiptTime");
  time.dateTime = date.toISOString();
  const clock = parts.slice(3).join(":");
  time.textContent = parts.slice(0, 3).join("-") + " " + clock;
  const digits = parts.join("");
  const widths = ["11331", "31113", "13113", "33111", "11313", "31311", "13311", "11133", "31131", "13131"];
  const runs = [1, 1, 1, 1];
  for (let pair = 0; pair < digits.length; pair += 2) {
    for (let i = 0; i < 5; i++) {
      runs.push(Number(widths[digits[pair]][i]), Number(widths[digits[pair + 1]][i]));
    }
  }
  runs.push(3, 1, 1);
  let x = 10;
  let path = "";
  runs.forEach((width, index) => {
    if (index % 2 === 0) path += `M${x} 0h${width}v32h-${width}Z`;
    x += width;
  });
  const barcode = $("#barcode");
  barcode.setAttribute("viewBox", `0 0 ${x + 10} 32`);
  barcode.innerHTML = `<path fill="currentColor" d="${path}"/>`;
  return clock;
}

const clients = { total:"All clients", codex:"Codex", antigravity:"Antigravity", harness:"DeepSeek Harness" };
state.source = "total";
function selectClient(source) {
  state.source = source;
  $$(".clients button").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.client === source)));
}
const planSelect = $("#odPlan"), weekReset = $("#weekReset");
try {
  planSelect.value = localStorage.getItem("codex-meter:odPlan") || "go";
  weekReset.value = localStorage.getItem("codex-meter:weekReset") || "";
} catch { /* Optional browser preferences */ }
$("#planOptions").addEventListener("submit", event => {
  event.preventDefault();
  savePreference("odPlan",planSelect.value);
  savePreference("weekReset",weekReset.value);
  refresh({ animate:true, notify:true });
});

function quotaRow(row, rolling = false) {
  const en = state.locale === "en";
  const title = row.hours === 5 ? t("hourWindow",{n:5}) : t("dayWindow",{n:7});
  const remain = row.remaining;
  const value = remain === null ? (en ? "No cap" : "不限额") : remain.toFixed(1) + "%";
  const amount = row.total == null ? (100-remain).toFixed(1)+"% "+t("used")
    : formatNumber(row.total)+" Token · "+formatMoney(row.amount);
  const reset = !row.resetsAt ? (rolling ? "" : t("resetUnknown")) :
    row.resetsAt <= Date.now() ? t("waiting") :
    (rolling ? (en ? "Next release " : "下次释放 ") : (en ? "Resets " : "重置 ")) +
    new Date(row.resetsAt).toLocaleString(en?"en-GB":"zh-CN",{month:"short",day:"numeric",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
  return '<div class="quota-card"><div class="quota-head"><span>'+title+'</span><strong data-remaining="'+
    (remain === null ? "" : t("remaining"))+'">'+value+'</strong></div><div class="quota-meta"><span>'+amount+'</span><span>'+reset+
    '</span></div>'+(remain === null ? "" : '<div class="progress battery" role="progressbar" aria-label="'+title+'" aria-valuenow="'+remain.toFixed(1)+'"><span style="margin-left:'+(100-remain)+'%;width:'+remain+'%"></span></div>')+'</div>';
}
let agStatus, quotaPending;
function renderCapacity(data) {
  const en = state.locale === "en", ag = data.source === "antigravity";
  $("#clientQuota").hidden = data.source === "codex";
  if (data.source === "codex") return;
  $("#planOptions").hidden = ag;
  $("#capacityName").textContent = (ag ? "Antigravity" : "OpenDesign") + (en ? " quota" : " 额度");
  const body = $("#capacityBody"), note = $("#capacityNote"), status = $("#capacityStatus");
  if (ag) {
    status.textContent = agStatus?.timestamp ? relativeTime(agStatus.timestamp) : "";
    note.textContent = en ? "Official CLI · shared limits per group · local reset times" : "官方 CLI · 同组模型共享额度 · 本地重置时间";
    const errors = {
      missing: en ? "agy CLI not found" : "未找到 agy 命令",
      login: en ? "Sign in to agy" : "请登录 agy",
      format: en ? "Unexpected quota format" : "额度返回格式异常",
      timeout: en ? "Quota request timed out" : "额度查询超时",
      failed: en ? "Quota request failed" : "额度查询失败"
    };
    const message = (errors[agStatus?.reason] || errors.failed) + (en ? " · Retrying automatically" : " · 将自动重试");
    if (agStatus?.stale) note.textContent = (en ? "Last reading · " : "上次读数 · ") + message;
    body.innerHTML = agStatus?.groups?.length ? agStatus.groups.map(group =>
      '<section><h3>'+escapeHtml(group.name)+'</h3>'+group.windows.map(row=>quotaRow(row)).join("")+'</section>').join("")
      : '<p>'+(agStatus ? message : t("loading"))+'</p>';
    return;
  }
  const od = data.openDesign;
  if (od.plugin) {
    $("#planOptions").hidden = true;
    const label = od.stale ? (en ? "Last reading" : "上次读数") : (en ? "Synced" : "已同步");
    status.textContent = [od.plan.toUpperCase(), label, relativeTime(od.timestamp)].filter(Boolean).join(" · ");
    body.innerHTML = od.windows.map(row=>quotaRow(row)).join("");
    note.textContent = (en ? "dsh-od-quota · Shared workspace quota. Charts show local Flash usage only." :
      "dsh-od-quota · 额度为工作区共享，图表仅统计本机 Flash。") +
      (od.stale ? (en ? " Open DSH to update." : " 读数已过期，请打开 DSH 更新。") : "");
    return;
  }

  status.textContent = od.plan.toUpperCase() + (en ? " · Local estimate" : " · 本机估算");
  body.innerHTML = od.windows.map(row=>quotaRow(row,row.hours===5 || !od.anchored)).join("");
  note.textContent = (en ? "Only OpenDesign Flash / Eco here. Other workspace usage excluded. " : "仅计本机 OpenDesign Flash / Eco，不含其他工作区成员或工具。") +
    (od.anchored ? (en ? "Weekly reset aligned." : "已按设置的周重置时间校准。") : (en ? "Rolling 7 days until calibrated." : "未校准时按最近 7 天滚动估算。"));
  $("#planName").textContent = en ? "Plan" : "套餐";
  $("#resetName").textContent = en ? "Weekly reset · optional" : "控制台周重置时间（可选）";
  $("#planSave").textContent = en ? "Apply" : "应用";
}
function loadAgQuota() {
  if (quotaPending) return;
  quotaPending = fetch("/api/antigravity-quota",{cache:"no-store"})
    .then(response=>response.json()).catch(()=>({groups:[]}))
    .then(result=>{
      agStatus = !result.groups?.length && agStatus?.groups?.length && Date.now()-agStatus.timestamp < 600000 &&
        agStatus.groups.every(g=>g.windows.every(w=>!w.resetsAt || w.resetsAt>Date.now()))
        ? {...agStatus, stale:true, reason:result.reason} : result;
      if (state.data?.source === "antigravity") renderCapacity(state.data);
    }).finally(()=>{ quotaPending = null; });
}

function clientUrl(path, range = state.range) {
  const params = new URLSearchParams({ range, source:state.source });
  if (state.source === "harness") {
    params.set("plan",planSelect.value);
    if (weekReset.value) params.set("anchor",String(weekReset.valueAsNumber ? new Date(weekReset.value).getTime() : 0));
  }
  return "/api/" + path + "?" + params;
}
$$(".clients button").forEach(button => button.addEventListener("click", () => {
  if (state.source === button.dataset.client) return;
  window.scrollTo(0,0);
  selectClient(button.dataset.client);
  refresh({ animate:true });
}));

function renderClient(data) {
  const ag = data.source === "antigravity", external = data.source !== "codex";
  const label = (zh,en) => state.locale === "en" ? en : zh;
  const total = data.source === "total";
  const title = total ? label("总用量","All clients") : clients[data.source];
  $(".section-title-row > p").textContent = ag ? label("活跃时间与客户端占比", "Activity and client share") : t("trendsSub");
  document.body.dataset.client = data.source;
  $("#overview-title").textContent = external ? title : t("pageTitle");
  if (total) $("#clientQuota").hidden = true; else renderCapacity(data);
  $(".quota-hero").hidden = external;
  $("#modelLedger").hidden = !external;
  $(".source-card h3").textContent = external ? title + label(" · 本机记录"," · Local records") : t("sourceTitle");
  $(".project-pie-panel h3").textContent = ag ? label("客户端占比","Client share") : t("projectPie");
  $(".project-pie-panel p").textContent = ag ? label("桌面端与 CLI 的 Token 用量","Desktop and CLI tokens") : t("projectPieSub");
  const link = $(".pricing-links a");
  link.href = data.cost.source || "https://developers.openai.com/api/docs/pricing";
   $("#claudePrices").hidden = !ag;
  link.textContent = ag ? "Gemini" : external ? label("DeepSeek 定价","DeepSeek pricing") : t("openaiPricing");
   $("#pricing-note p:nth-of-type(2)").textContent = ag ? label("按 Gemini 与 Claude 标准 API 单价估算，非订阅账单。Flash-N 参考 Flash，未定价模型仅计用量。","Standard API estimate, not a subscription bill. Flash-N uses Flash rates. Unpriced usage excluded.") : external
    ? label("Flash 各版本统一按当前 API 峰谷价折算。按记录时间计算，未扣除中国法定节假日，不代表历史实付。","All Flash versions use current peak/off-peak API rates at the recorded time. Chinese holiday exceptions and historical discounts are not applied.")
    : t("pricingUnknown");
  $(".pricing-links").hidden = total;
  if (total) {
    $(".section-title-row > p").textContent = label("活跃时间与客户端占比","Activity and client share");
    $(".project-pie-panel h3").textContent = label("客户端占比","Client share");
    $(".project-pie-panel p").textContent = label("按 Token 用量统计","By token usage");
    $("#pricing-note p:nth-of-type(2)").textContent = label("按各客户端 API 参考价分别估算后合计，未定价用量不计入费用。","Sum of client API estimates. Unpriced usage excluded.");
    $("#costCoverage").textContent = label("已估算 ","Priced ") + formatNumber(data.cost.pricedTokens) + " Token";
  }
  if (!external) return;
  if (!total) $("#costCoverage").textContent = ag ? label("已估算 ","Priced ") + formatNumber(data.cost.pricedTokens) + " Token · " + t("events",{n:formatFull(data.eventCount)})
    : label("仅 Flash 系列 · 峰谷价估算","Flash only · time-of-day pricing");
  $("#modelLedger h2").textContent = total ? label("客户端用量","Client usage") : label("模型用量","Model usage");
  $("#modelCount").textContent = t("events", { n:formatFull(data.eventCount) });
  const rows = total ? ["codex","antigravity","harness"].map((key,i)=>{
    const name = clients[key], cost = data.cost.clients[i];
    const usage = data.projects.find(p=>p.name===name)?.usage || {total:0,input:0,output:0};
    return { name, usage, estimatedCost:cost.pricedTokens ? cost.amount : null };
  }) : data.models;
  $("#modelRows").innerHTML = rows.map(({name,usage,estimatedCost}) => {
    const share = usage.total / (data.totals.total || 1) * 100;
    return '<div class="ledger-entry"><div class="mix-row"><span>' + escapeHtml(name) + '</span><b title="' + formatFull(usage.total) + '">' + formatNumber(usage.total) + '</b></div><div class="rank-bar"><span style="width:' + share + '%"></span></div><small>' + share.toFixed(1) + '% · ' + t("input") + ' ' + formatNumber(usage.input) + ' · ' + t("output") + ' ' + formatNumber(usage.output) + (estimatedCost == null ? '' : ' · ≈ ' + formatMoney(estimatedCost)) + '</small></div>';
  }).join("") || '<div class="empty">' + t("noRecords") + '</div>';
}

function renderSummary(data) {
  const clientCost = data.cost.providers?.openai || data.cost.providers?.harness || data.cost;
  const money = (cost) => cost.pricedTokens ? formatMoney(cost.amount ?? cost.usd, cost.currency || "USD") : t("unpriced");
  $("#estimatedCost").textContent = data.totals.total ? (clientCost.pricedTokens ? "≈ " : "") + money(clientCost) : "—";
  $("#rangeLabel").textContent = data.range === "1" ? t("last24Hours") : data.range === "all" ? t("allHistory") : t("recent", { n:data.range });
  $("#costCoverage").textContent = clientCost.pricedTokens ? t("gptPriced", { n:formatNumber(clientCost.pricedTokens) }) : t("noGpt");
  $("#costParts").textContent = `${clients[data.source]}: ${t("input")} $${(clientCost.input ?? data.cost.inputUsd).toFixed(2)} · ${t("cached")} $${(clientCost.cached ?? data.cost.cachedUsd).toFixed(2)} · ${t("output")} $${(clientCost.output ?? data.cost.outputUsd).toFixed(2)}` + (data.cost.unknownModels.length ? ` · ${t("unknownModel")}：${t("unknownModelInfo")}` : "");
  setCount("#totalTokens", data.totals.total);
  setCount("#todayTokens", data.today.total);
  setCount("#averageTokens", data.insights.averagePerDay);
  setCount("#cacheRate", data.totals.input ? data.totals.cached / data.totals.input * 100 : 0, (value) => data.totals.input ? `${value.toFixed(1)}%` : "—");
  setCount("#activeDays", data.insights.activeDays, formatFull);
  $("#streak").textContent = t("streak", { n:data.insights.streak });
  setCount("#receiptInput", Math.max(0, data.totals.input - data.totals.cached), formatFull);
  setCount("#receiptCached", data.totals.cached, formatFull);
  setCount("#receiptOutput", data.totals.output, formatFull);
  $("#totalTokens").title = formatFull(data.totals.total);
  $("#todayFoot").textContent = data.today.total ? `≈ ${money(data.todayCost)} · ${t("apiValue")}` : t("noToday");
  const comparison = data.insights.comparison;
  if (!comparison || comparison.percent === null) $("#comparison").textContent = t("noComparison");
  else {
    const sign = comparison.percent > 0 ? "+" : "";
    $("#comparison").textContent = t("compared", { n:`${sign}${comparison.percent.toFixed(1)}%` });
  }

  const peakDay = data.insights.peakDay;
  $("#peakDay").textContent = peakDay ? formatDate(peakDay.date) : "—";
  $("#peakDayValue").textContent = peakDay ? `${formatNumber(peakDay.usage.total)} Token` : t("noRecords");
  const busy = data.insights.busiestHour;
  $("#busyHour").textContent = busy && busy.total ? `${String(busy.hour).padStart(2, "0")}:00–${String((busy.hour + 1) % 24).padStart(2, "0")}:00` : "—";
  const busyDay = data.insights.busiestWeekday;
  $("#busyWeekday").textContent = busyDay && busyDay.total ? t("mostActive", { n:weekdays()[busyDay.weekday] }) : t("localTime");
  $("#recentAverage").textContent = formatNumber(data.insights.recentAverage);
  $("#projection").textContent = formatNumber(data.insights.projected30Days);
}

function renderLimits(data) {
  const latest = data.latestLimits;
  const rows = latest ? [
    { label: windowLabel(latest.primary, t("shortWindow")), value: latest.primary, type: "short", pace: data.quotaPace?.primary },
    { label: windowLabel(latest.secondary, t("longWindow")), value: latest.secondary, type: "long", pace: data.quotaPace?.secondary },
  ].filter((item) => item.value) : [];
  $("#limits").innerHTML = rows.length ? rows.map(({ label, value, type, pace }) => {
    const severity = value.usedPercent >= 90 ? "danger" : value.usedPercent >= 70 ? "warn" : "";
    const remaining = Math.max(0, 100 - value.usedPercent);
    const resetLabel = resetTimeLabel(value.resetsAt, type);
    const paceStatus = pace ? t(pace.delta > 1 ? "paceAhead" : pace.delta < -1 ? "paceBehind" : "paceEven", { n:Math.abs(pace.delta).toFixed(1) }) : "";
    const paceLine = pace ? `<div class="quota-pace"><span>${t("windowElapsed", { n:pace.elapsedPercent.toFixed(1) })}</span><strong>${paceStatus}</strong></div>` : "";
    return `<div class="quota-card"><div class="quota-head"><span>${escapeHtml(label)}</span><strong data-remaining="${t("remaining")}">${remaining.toFixed(1)}%</strong></div><div class="quota-meta"><span>${value.usedPercent.toFixed(1)}% ${t("used")}</span><span>${escapeHtml(resetLabel)} ${t("reset")}</span></div><div class="progress battery ${severity}" role="progressbar" aria-label="${escapeHtml(label)} ${t("remaining")}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${remaining.toFixed(1)}"><span style="margin-left:${value.usedPercent}%;width:${remaining}%"></span></div>${paceLine}</div>`;
  }).join("") : `<div class="quota-empty">${t("noLimits")}</div>`;
  $("#limitAge").textContent = latest ? `${relativeTime(latest.timestamp)} ${t("updated")}${latest.planType ? ` · ${latest.planType}` : ""}` : t("waiting");
  const context = data.latestContext;
  $("#context").innerHTML = context
    ? `${t("context")} <strong>${formatNumber(context.used)} / ${formatNumber(context.limit)}</strong> · ${context.percent.toFixed(1)}%`
    : t("noContext");
}

function chartPoints(values, width, height, pad, max) {
  const usableWidth = width - pad.left - pad.right;
  const usableHeight = height - pad.top - pad.bottom;
  return values.map((value, index) => ({
    x: pad.left + (values.length === 1 ? usableWidth / 2 : (index / (values.length - 1)) * usableWidth),
    y: pad.top + usableHeight - (value / max) * usableHeight,
  }));
}
function pathFromPoints(items) {
  if (!items.length) return "";
  let path = `M${items[0].x},${items[0].y}`;
  // Horizontal tangents keep every segment within its endpoints, without overshoot.
  for (let i = 1; i < items.length; i++) {
    const a = items[i - 1], b = items[i], mid = (a.x + b.x) / 2;
    path += ` C${mid},${a.y} ${mid},${b.y} ${b.x},${b.y}`;
  }
  return path;
}

function renderTrend(data) {
  const container = $("#trendChart");
  const width = container.clientWidth || 780;
  const height = container.clientHeight || 245;
  const costMode = state.trendMetric === "cost";
  const pad = { top: 12, right: 6, bottom: 28, left: costMode ? 64 : 54 };
  const isHourly = data.timeline?.granularity === "hour";
  const daily = isHourly ? data.timeline.buckets : data.daily;
  const rowLabel = (item) => isHourly ? `${formatHour(item.startAt, true)} – ${formatHour(item.endAt, true)}` : item.date;
  $("#trendWindow").textContent = isHourly
    ? `${formatHour(data.timeline.startAt, true)} — ${formatHour(data.timeline.endAt, true)}`
    : daily.length ? `${formatDate(daily[0].date)} — ${formatDate(daily.at(-1).date)}` : t("noRecords");
  $("#trendMode").disabled = false;
  $("#trendHint").textContent = [
    t(isHourly ? "hourlyTotal" : "dailyTotal"),
    ...(costMode ? [t("costUnit")] : []),
    ...(costMode && data.cost.unpricedTokens ? [t("costPartial")] : []),
  ].join(" · ");
  const chartLabel = t(costMode ? "costTrend" : isHourly ? "rollingChart" : "trendTitle");
  container.setAttribute("aria-label", chartLabel);
  const totals = daily.map((item) => costMode
    ? (item.unpricedTokens && !item.pricedTokens ? null : item.estimatedUsd ?? 0)
    : item.usage.total);
  const hasData = costMode ? daily.some((item) => item.pricedTokens > 0) : totals.some(Boolean);
  if (!hasData) {
    container.innerHTML = `<div class="empty">${t(costMode && data.totals.total ? "noPricedUsage" : "noUsage")}</div>`;
    return;
  }
  let max = totals.reduce((highest, value) => Math.max(highest, value ?? 0), costMode ? .04 : 1) * 1.12;
  if (costMode) {
    const rawStep = max / 4;
    const scale = 10 ** Math.floor(Math.log10(rawStep));
    max = [1, 2, 2.5, 5, 10].find((step) => step * scale >= rawStep) * scale * 4;
  }
  const axisLabel = (value) => costMode
    ? `$${value < 1000 ? Number(value.toFixed(3)) : formatNumber(value)}`
    : formatNumber(value);
  const points = chartPoints(totals, width, height, pad, max);
  if (isHourly) points.forEach((point, index) => {
    point.x = pad.left + (index + .5) / daily.length * (width - pad.left - pad.right);
  });
  const bottom = height - pad.bottom;
  const segments = [];
  points.forEach((point, index) => {
    if (totals[index] === null) return;
    if (index === 0 || totals[index - 1] === null) segments.push([]);
    segments.at(-1).push(point);
  });
  const tickCount = Math.min(daily.length, Math.max(2, Math.floor((width - pad.left) / 95) + 1));
  const labelIndices = Array.from({ length: tickCount }, (_, tick) => Math.round(tick * (daily.length - 1) / Math.max(1, tickCount - 1)));
  const hours = width < 360 ? [0, 12, 24] : [0, 6, 12, 18, 24];
  const labels = isHourly ? hours.map((hour) => {
    const x = pad.left + hour / 24 * (width - pad.left - pad.right);
    return `<text x="${x}" y="${height - 7}" text-anchor="${hour === 0 ? "start" : hour === 24 ? "end" : "middle"}">${formatHour(data.timeline.startAt + hour * 3_600_000)}</text>`;
  }).join("") : labelIndices.map((index) =>
    `<text x="${points[index].x}" y="${height - 7}" text-anchor="${index === 0 ? "start" : index === daily.length - 1 ? "end" : "middle"}">${formatDate(daily[index].date)}</text>`
  ).join("");
  container.innerHTML = `<svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" role="group" aria-label="${chartLabel}">
    ${[0, .25, .5, .75, 1].map((tick) => { const y = pad.top + (1 - tick) * (height - pad.top - pad.bottom); return `<line class="grid-line" x1="${pad.left}" y1="${y}" x2="${width - pad.right}" y2="${y}"/><text x="${pad.left - 9}" y="${y + 4}" text-anchor="end">${axisLabel(max * tick)}</text>`; }).join("")}
    <defs><pattern id="curveFill" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="1.4" height="1.4" fill="var(--ink)" opacity=".62"/></pattern></defs>
    <g class="plot-data">${segments.map((segment) => {
      const first = segment[0], last = segment.at(-1);
      if (segment.length === 1) return `<circle class="trend-sample" r="3" cx="${first.x}" cy="${first.y}"/>`;
      const line = pathFromPoints(segment);
      return `<path fill="url(#curveFill)" d="${line} L${last.x},${bottom} L${first.x},${bottom} Z"/><path class="trend-line" d="${line}"/>`;
    }).join("")}</g>
    ${labels}
    <g id="hoverMarker" class="hidden"><line class="hover-guide" y1="${pad.top}" y2="${bottom}"/><circle class="hover-point" r="4"/></g>
    ${daily.map((item, index) => { const left = index === 0 ? pad.left : (points[index - 1].x + points[index].x) / 2; const right = index === daily.length - 1 ? width - pad.right : (points[index].x + points[index + 1].x) / 2; return `<rect class="hover-target" data-index="${index}" x="${left}" y="${pad.top}" width="${Math.max(2, right - left)}" height="${bottom - pad.top}"/>`; }).join("")}
  </svg>`;
  const marker = container.querySelector("#hoverMarker");
  container.querySelectorAll(".hover-target").forEach((target) => {
    const index = Number(target.dataset.index);
    const item = daily[index], point = points[index];
    const valueLabel = costMode ? (totals[index] === null ? t("unpriced") : formatMoney(totals[index])) : `${formatFull(item.usage.total)} Token`;
    target.setAttribute("tabindex", "0");
    target.setAttribute("aria-label", `${rowLabel(item)} · ${valueLabel}`);
    const reveal = (event) => {
      marker.classList.remove("hidden"); marker.querySelector("line").setAttribute("x1", point.x); marker.querySelector("line").setAttribute("x2", point.x); marker.querySelector("circle").setAttribute("cx", point.x); marker.querySelector("circle").setAttribute("cy", point.y);
      marker.querySelector("circle").classList.toggle("hidden", totals[index] === null);
      const estimate = costMode ? `${t("estimatedUsd")} ${valueLabel}${item.unpricedTokens && item.pricedTokens ? ` · ${t("costPartial")}` : ""}<br>` : "";
      showTooltip(event, `<b>${escapeHtml(rowLabel(item))}</b><span>${estimate}${t("tooltipTotal")} ${formatFull(item.usage.total)}<br>${t("input")} ${formatFull(item.usage.input)} · ${t("cached")} ${formatFull(item.usage.cached)}<br>${t("output")} ${formatFull(item.usage.output)} · ${t("events", { n:item.events })}</span>`);
    };
    target.addEventListener("mousemove", reveal);
    target.addEventListener("focus", reveal);
    target.addEventListener("mouseleave", () => { marker.classList.add("hidden"); hideTooltip(); });
    target.addEventListener("blur", () => { marker.classList.add("hidden"); hideTooltip(); });
  });
  enableChartNavigation(container, ".hover-target");
}

function renderMix(data) {
  const parts = [
    { label: t("uncachedInput"), value: Math.max(0, data.totals.input - data.totals.cached), color: "var(--chart-a)" },
    { label: t("cachedInput"), value: data.totals.cached, color: "var(--chart-b)" },
    { label: t("output"), value: data.totals.output, color: "var(--chart-c)" },
  ];
  const denominator = parts.reduce((sum, part) => sum + part.value, 0);
  const donut = $("#donut");
  let cursor = 0;
  const arcs = parts.filter((part) => part.value > 0).map((part) => {
    const start = cursor;
    const share = part.value / denominator * 100;
    cursor += share;
    return `<circle cx="50" cy="50" r="43" stroke="${part.color}" pathLength="100" stroke-dasharray="${share} 100" stroke-dashoffset="${-start}"/>`;
  });
  donut.querySelector(".mix-ring")?.remove();
  donut.insertAdjacentHTML("afterbegin", `<svg class="mix-ring" viewBox="0 0 100 100" fill="none" stroke-width="12" aria-hidden="true">
    <g transform="rotate(-90 50 50)">${arcs.join("") || '<circle cx="50" cy="50" r="43" stroke="var(--chart-d)"/>'}</g>
  </svg>`);
  donut.setAttribute("aria-label", `${t("tokenMix")} · ${formatFull(data.totals.total)} Token`);
  setCount("#donutTotal", data.totals.total);
  $("#mixLegend").innerHTML = parts.map((part) => `<div class="mix-row"><i style="background:${part.color}"></i><span>${part.label}</span><b>${formatNumber(part.value)}</b></div>`).join("")
    + `<div class="mix-row reasoning-note"><i style="background:var(--chart-d)"></i><span>${t("reasoningOutput")}</span><b>${formatNumber(data.totals.reasoning)}</b></div>`;
}

function renderHeatmap(data) {
  const max = Math.max(...data.heatmap.map((item) => item.total), 1);
  const byKey = new Map(data.heatmap.map((item) => [`${item.weekday}-${item.hour}`, item]));
  let html = `<div class="heatmap"><span></span>${Array.from({ length: 24 }, (_, hour) => `<span class="hour-label">${hour % 3 === 0 ? hour : ""}</span>`).join("")}`;
  for (let day = 0; day < 7; day += 1) {
    html += `<span class="heat-label">${weekdays()[day]}</span>`;
    for (let hour = 0; hour < 24; hour += 1) {
      const item = byKey.get(`${day}-${hour}`) || { total: 0, events: 0 };
      const ratio = item.total / max;
      const level = !item.total ? 0 : ratio <= .12 ? 1 : ratio <= .35 ? 2 : ratio <= .65 ? 3 : 4;
      html += `<i class="heat-cell" data-level="${level}" data-day="${day}" data-hour="${hour}" data-total="${item.total}" data-events="${item.events}" tabindex="0" aria-label="${weekdays()[day]} ${hour}:00, ${formatFull(item.total)} Token"></i>`;
    }
  }
  $("#heatmap").innerHTML = `${html}</div><div class="heat-scale"><span>${t("localTime")} · 0–23</span><div><span>${state.locale === "en" ? "Less" : "少"}</span>${[0,1,2,3,4].map((level) => `<i class="heat-cell" data-level="${level}"></i>`).join("")}<span>${state.locale === "en" ? "More" : "多"}</span></div></div>`;
  const busy = data.insights.busiestHour;
  $("#heatPeak").textContent = busy && busy.total ? `${state.locale === "en" ? "Peak" : "峰值"} ${String(busy.hour).padStart(2, "0")}:00` : t("localTime");
  $$(".heat-cell[data-hour]").forEach((cell) => {
    const reveal = (event) => showTooltip(event, `<b>${weekdays()[cell.dataset.day]} ${String(cell.dataset.hour).padStart(2, "0")}:00</b><span>${formatFull(cell.dataset.total)} Token · ${t("events", { n:cell.dataset.events })}</span>`);
    cell.addEventListener("mousemove", reveal); cell.addEventListener("focus", reveal); cell.addEventListener("mouseleave", hideTooltip); cell.addEventListener("blur", hideTooltip);
  });
  enableChartNavigation($("#heatmap"), ".heat-cell[data-hour]", 24);
}

function renderHourly(data, contextTimeline = false) {
  const rows = data.hourly;
  const total = rows.reduce((sum, row) => sum + row.total, 0);
  const peak = rows.reduce((best, row) => row.total > best.total ? row : best, { hour:0, total:0 });
  $("#hourlyHint").textContent = contextTimeline ? t("recentReference") + t("localTime") : t("hourlyHint");
  $("#hourlyPeak").textContent = total ? t("hourlyPeak", { hour:`${String(peak.hour).padStart(2,"0")}:00`, share:(peak.total / total * 100).toFixed(1) }) : "";
  $("#hourlyChart").innerHTML = total ? `<div class="hourly-columns" role="list" aria-label="${t("hourlyTitle")}">${rows.map((row) => {
    const hour = String(row.hour).padStart(2,"0");
    const label = `${hour}:00–${String(row.hour + 1).padStart(2,"0")}:00`;
    const share = (row.total / total * 100).toFixed(1);
    return `<div class="hourly-column${row.hour === peak.hour ? " is-peak" : ""}" role="listitem" tabindex="0" data-hour="${row.hour}" aria-label="${label}, ${formatFull(row.total)} Token, ${t("hourlyShare", { share })}"><span class="hourly-fill" style="height:${row.total / peak.total * 100}%"></span></div>`;
  }).join("")}</div>` : `<div class="empty">${t("noUsage")}</div>`;
  $$(".hourly-column").forEach((column) => {
    const row = rows.find((item) => item.hour === Number(column.dataset.hour));
    const label = `${String(row.hour).padStart(2,"0")}:00–${String(row.hour + 1).padStart(2,"0")}:00`;
    const reveal = (event) => showTooltip(event, `<b>${label}</b><span>${formatFull(row.total)} Token · ${t("hourlyShare", { share:(row.total / total * 100).toFixed(1) })}<br>${t("events", { n:row.events })}</span>`);
    column.addEventListener("mousemove", reveal); column.addEventListener("focus", reveal);
    column.addEventListener("mouseleave", hideTooltip); column.addEventListener("blur", hideTooltip);
  });
  enableChartNavigation($("#hourlyChart"), ".hourly-column");
}

function renderProjectPie(data) {
  const sorted = [...data.projects].filter((row) => row.usage.total > 0).sort((a,b) => b.usage.total-a.usage.total);
  const rows = sorted.slice(0,10).map((row) => ({name:row.name,value:row.usage.total}));
  const other = sorted.slice(10).reduce((sum,row) => sum+row.usage.total,0);
  if (other > 0) rows.push({name:t("other"),value:other});
  const total = rows.reduce((sum,row) => sum+row.value,0);
  if (!total) {
    $("#projectPie").innerHTML = `<div class="empty">${t("noProject")}</div>`;
    $("#projectPieLegend").innerHTML = "";
    return;
  }
  const colors = rows.map((_, i) => {
    const ink = 100 - 80 * i / Math.max(1, rows.length - 1);
    return `color-mix(in srgb, var(--ink) ${ink}%, var(--panel))`;
  });
  let angle = -Math.PI/2;
  const slices = rows.map((row,i) => {
    const end = angle+row.value/total*Math.PI*2;
    const x1 = 120+100*Math.cos(angle), y1 = 120+100*Math.sin(angle);
    const x2 = 120+100*Math.cos(end), y2 = 120+100*Math.sin(end);
    const shape = rows.length === 1
      ? '<circle cx="120" cy="120" r="100"/>'
      : `<path d="M120 120 L${x1} ${y1} A100 100 0 ${end-angle>Math.PI?1:0} 1 ${x2} ${y2} Z"/>`;
    angle = end;
    return `<g class="pie-slice" fill="${colors[i]}" tabindex="0" role="img" aria-label="${escapeHtml(row.name)}，${(row.value/total*100).toFixed(1)}%"><title>${escapeHtml(row.name)} · ${formatFull(row.value)} Token · ${(row.value/total*100).toFixed(1)}%</title>${shape}</g>`;
  }).join("");
  const chart = $("#projectPie");
  chart.innerHTML = `<svg viewBox="0 0 240 240" role="group" aria-label="${t("projectPie")}">${slices}</svg>`;
  $("#projectPieLegend").innerHTML = rows.map((row,i) => `<div class="pie-legend-row"><i style="background:${colors[i]}"></i><span title="${escapeHtml(row.name)}">${escapeHtml(row.name)}</span><b>${(row.value/total*100).toFixed(1)}%</b></div>`).join("");
  const plot = chart.querySelector("svg");
  const legend = $$("#projectPieLegend .pie-legend-row");
  const chartSlices = [...chart.querySelectorAll(".pie-slice")];
  let emphasized = -1;
  function setEmphasis(index) {
    if (index === emphasized) return;
    chartSlices[emphasized]?.classList.remove("is-emphasized");
    legend[emphasized]?.classList.remove("is-emphasized");
    chartSlices[index]?.classList.add("is-emphasized");
    legend[index]?.classList.add("is-emphasized");
    plot.classList.toggle("is-inspecting", index !== -1);
    emphasized = index;
  }
  chartSlices.forEach((slice, index) => {
    const row = rows[index];
    const reveal = (event) => {
      setEmphasis(index);
      showTooltip(event,`<b>${escapeHtml(row.name)}</b><span>${formatFull(row.value)} Token · ${(row.value/total*100).toFixed(1)}%</span>`);
    };
    const clear = () => {
      if (emphasized !== index) return;
      setEmphasis(-1);
      hideTooltip();
    };
    slice.addEventListener("mousemove", reveal);
    slice.addEventListener("focus", reveal);
    slice.addEventListener("mouseleave", clear);
    slice.addEventListener("blur", clear);
    legend[index].addEventListener("mouseenter", reveal);
    legend[index].addEventListener("mouseleave", clear);
  });
  enableChartNavigation(chart, ".pie-slice");
}

function renderDaily(data) {
  const container = $("#dailyRows");
  const openDates = new Set([...container.querySelectorAll(".daily-toggle[aria-expanded='true']")].map((button) => button.dataset.date));
  const focusedDate = document.activeElement?.closest(".daily-toggle")?.dataset.date;
  const rows = data.daily.filter((item) => item.usage.total > 0).slice(-14).reverse();
  $("#dailyCount").textContent = rows.length ? t("recentActive", { n:rows.length }) : t("noRecords");
  container.innerHTML = rows.length ? rows.map((item) => {
    const date = escapeHtml(item.date);
    const open = openDates.has(item.date);
    const metrics = [["input", item.usage.input], ["cached", item.usage.cached], ["output", item.usage.output], ["eventCount", item.events]];
    const price = item.pricedTokens ? formatMoney(item.estimatedUsd) : t("unpriced");
    const models = (item.models || []).map((model) => `<tr><th scope="row">${escapeHtml(model.name)}</th><td class="numeric">${formatFull(model.usage.total)}</td><td class="numeric">${model.estimatedUsd === null ? t("unpriced") : formatMoney(model.estimatedUsd)}</td></tr>`).join("");
    return `<tr class="daily-summary">
      <th scope="row"><button class="daily-toggle" type="button" data-date="${date}" aria-expanded="${open}" aria-controls="day-${date}">${icon("chevron")}<time datetime="${date}">${date}</time></button></th>
      <td class="numeric"><b>${formatFull(item.usage.total)}</b></td><td class="numeric">${price}</td>
      ${metrics.map(([, value]) => `<td class="numeric daily-wide">${formatFull(value)}</td>`).join("")}
    </tr><tr class="daily-detail" id="day-${date}"${open ? "" : " hidden"}><td colspan="7">
      <dl class="daily-breakdown">${metrics.map(([label, value]) => `<div><dt>${t(label)}</dt><dd>${formatFull(value)}</dd></div>`).join("")}</dl>
      <table class="daily-models" aria-label="${t("dailyModel")} · ${date}"><thead><tr><th scope="col">${t("dailyModel")}</th><th scope="col" class="numeric">Token</th><th scope="col" class="numeric">${t("estimatedUsd")}</th></tr></thead><tbody>${models}</tbody></table>
    </td></tr>`;
  }).join("") : `<tr><td colspan="7"><div class="empty">${t("noDaily")}</div></td></tr>`;
  if (focusedDate) {
    [...container.querySelectorAll(".daily-toggle")].find((button) => button.dataset.date === focusedDate)?.focus({ preventScroll:true });
  }
}

$("#dailyRows").addEventListener("click", (event) => {
  const toggle = event.target.closest(".daily-toggle");
  if (!toggle) return;
  const detail = document.getElementById(toggle.getAttribute("aria-controls"));
  detail.hidden = !detail.hidden;
  toggle.setAttribute("aria-expanded", String(!detail.hidden));
});

$("#trendMode").addEventListener("change", (event) => {
  state.trendMetric = event.target.value;
  hideTooltip();
  renderTrend(state.data);
  refreshInk($("#trendChart"));
});

function updateExports() {
  $$("[data-export]").forEach((link) => { link.href = clientUrl("export") + "&format=" + link.dataset.export; });
  const base = clientUrl("export");
  $("#exportCsv").href = `${base}&format=csv`;
  $("#exportMd").href = `${base}&format=md`;
  $("#exportJson").href = `${base}&format=json`;
}
function updateExportAvailability() {
  const disabled = !state.data || $("#refresh").disabled;
  $$("[data-export], .export-actions a").forEach((link) => link.setAttribute("aria-disabled", String(disabled)));
}

function renderEfficiencyCharts(data) {
  const rows = data.daily;
  const width = Math.max(240, $("#cacheTrend").clientWidth || 600);
  const left = 44, right = width - 12, bottom = 186;
  const slot = (right - left) / Math.max(1, rows.length);
  const barWidth = Math.min(48, slot * .68);
  const bars = rows.map(({ date, usage }, index) => {
    if (!usage.input) return "";
    const rate = Math.min(100, usage.cached / usage.input * 100);
    const height = Math.max(1, rate * 1.6);
    const x = left + (index + .5) * slot - barWidth / 2;
    const label = `${date} · ${rate.toFixed(1)}% · ${t("cached")} ${formatFull(usage.cached)} / ${t("input")} ${formatFull(usage.input)}`;
    return `<rect x="${x}" y="${bottom-height}" width="${barWidth}" height="${height}" fill="var(--chart-a)" tabindex="0" aria-label="${label}"><title>${label}</title></rect>`;
  }).join("");
  $("#cacheTrend").innerHTML = !bars ? `<div class="empty">${t("noInput")}</div>` : `<svg viewBox="0 0 ${width} 220" role="group" aria-label="${t("cacheRate")} · 0–100%">
    ${[0,50,100].map((n) => `<line class="grid-line" x1="${left}" x2="${right}" y1="${bottom-n*1.6}" y2="${bottom-n*1.6}"/><text x="${left-8}" y="${bottom-n*1.6+4}" text-anchor="end">${n}%</text>`).join("")}
    <g class="cache-bars">${bars}</g>
    ${rows.length === 1 ? `<text x="${(left+right)/2}" y="213" text-anchor="middle">${formatDate(rows[0].date)}</text>`
      : `<text x="${left}" y="213">${formatDate(rows[0].date)}</text><text x="${right}" y="213" text-anchor="end">${formatDate(rows.at(-1).date)}</text>`}
  </svg>`;
  const total = data.totals.input + data.totals.output;
  const parts = [{label:t("input"),value:data.totals.input,color:"var(--chart-a)"},{label:t("output"),value:data.totals.output,color:"var(--chart-b)"}];
  $("#ioBreakdown").innerHTML = total ? `<div class="io-stacked" role="img" aria-label="${t("input")} ${formatFull(data.totals.input)} Token, ${t("output")} ${formatFull(data.totals.output)} Token">${parts.map((p) => `<span style="width:${p.value/total*100}%;background:${p.color}"></span>`).join("")}</div>${parts.map((p) => `<div class="io-row"><span>${p.label}</span><strong>${formatNumber(p.value)}</strong><small>${(p.value/total*100).toFixed(1)}%</small></div>`).join("")}<p class="context-strip">${t("everyOutput", { n:data.totals.output ? (data.totals.input/data.totals.output).toFixed(1) : "—" })}</p>` : `<div class="empty">${t("noUsage")}</div>`;
}

function renderExtraAnalysis(data, timelineData = data) {
  renderEfficiencyCharts(timelineData);
  let sum = 0;
  const values = timelineData.daily.map((row) => (sum += row.usage.total));
  const width = Math.max(240, $("#cumulativeChart").clientWidth || 640);
  const height = 220, pad = { left: 60, right: 12, top: 15, bottom: 30 };
  const pts = chartPoints(values, width, height, pad, Math.max(1, sum) * 1.1);
  $("#cumulativeTotal").textContent = formatNumber(sum) + " Token";
  $("#cumulativeChart").innerHTML = !sum ? `<div class="empty">${t("noUsage")}</div>` : `<svg viewBox="0 0 ${width} ${height}" role="group" aria-label="${t("cumulative")} ${formatFull(sum)} Token">
    ${[0,.5,1].map((r) => { const y = pad.top + (1-r)*(height-pad.top-pad.bottom); return `<line class="grid-line" x1="${pad.left}" x2="${width-pad.right}" y1="${y}" y2="${y}"/><text x="${pad.left-8}" y="${y+4}" text-anchor="end">${formatNumber(sum*1.1*r)}</text>`; }).join("")}
    <path class="trend-line" d="${pathFromPoints(pts)}"/>
    <rect x="${pts.at(-1).x-3}" y="${pts.at(-1).y-3}" width="6" height="6" fill="var(--ink)"/>
    ${pts.map((p,i) => `<circle cx="${p.x}" cy="${p.y}" r="7" fill="transparent" tabindex="0" aria-label="${timelineData.daily[i].date} · ${t("cumulativeValue")} ${formatFull(values[i])} Token"><title>${timelineData.daily[i].date} · ${t("cumulativeValue")} ${formatFull(values[i])} Token</title></circle>`).join("")}
    ${pts.length === 1 ? `<text x="${pts[0].x}" y="213" text-anchor="middle">${formatDate(timelineData.daily[0].date)}</text>`
      : `<text x="${pad.left}" y="213">${formatDate(timelineData.daily[0].date)}</text><text x="${width-pad.right}" y="213" text-anchor="end">${formatDate(timelineData.daily.at(-1).date)}</text>`}
  </svg>`;
  const activeRows = timelineData.daily.filter((row) => row.usage.total > 0);
  const peak = activeRows.reduce((best, row) => !best || row.usage.total > best.usage.total ? row : best, null);
  const inputOutput = timelineData.totals.output ? timelineData.totals.input / timelineData.totals.output : null;
  const cacheRate = timelineData.totals.input ? timelineData.totals.cached / timelineData.totals.input * 100 : null;
  $("#cumulativeStats").innerHTML = `<div><span>${t("activeDay")}</span><strong>${activeRows.length} / ${timelineData.daily.length}</strong></div><div><span>${t("dailyUsage")}</span><strong>${formatNumber(timelineData.totals.total / Math.max(1, timelineData.daily.length))}</strong></div><div><span>${t("peakDay")}</span><strong>${peak ? formatDate(peak.date) : "—"}</strong><small>${peak ? formatNumber(peak.usage.total) + " Token" : t("noRecords")}</small></div><div><span>${t("cacheReuse")}</span><strong>${cacheRate === null ? "—" : cacheRate.toFixed(1) + "%"}</strong><small>${inputOutput === null ? t("noOutput") : t("inputOutput", { n:inputOutput.toFixed(1) })}</small></div>`;
  const weekdayTotals = Array.from({ length: 7 }, () => 0);
  for (const row of timelineData.daily) weekdayTotals[(new Date(`${row.date}T00:00:00`).getDay() + 6) % 7] += row.usage.total;
  const weekdayMax = Math.max(...weekdayTotals, 1);
  const weeklyWidth = Math.max(240, $("#weeklyPattern").clientWidth || 760);
  const weeklyHeight = 210, weeklyPad = { top: 28, right: 12, bottom: 34, left: 60 };
  const weeklyBottom = weeklyHeight - weeklyPad.bottom;
  const weeklyChartWidth = weeklyWidth - weeklyPad.left - weeklyPad.right;
  const weeklySlot = weeklyChartWidth / 7;
  const weeklyBarWidth = Math.min(48, weeklySlot * .56);
  $("#weeklyPattern").innerHTML = `<svg viewBox="0 0 ${weeklyWidth} ${weeklyHeight}" preserveAspectRatio="none" role="group" aria-label="${t("weekly")} Token">
    ${[0,.25,.5,.75,1].map((ratio) => { const y = weeklyPad.top + (1 - ratio) * (weeklyBottom - weeklyPad.top); return `<line class="grid-line" x1="${weeklyPad.left}" x2="${weeklyWidth - weeklyPad.right}" y1="${y}" y2="${y}"/><text x="${weeklyPad.left - 8}" y="${y + 4}" text-anchor="end">${formatNumber(weekdayMax * ratio)}</text>`; }).join("")}
    ${weekdayTotals.map((value, index) => {
      const height = value ? Math.max(2, value / weekdayMax * (weeklyBottom - weeklyPad.top)) : 0;
      const center = weeklyPad.left + (index + .5) * weeklySlot;
      const y = weeklyBottom - height;
      const day = weekdays()[index];
      const caption = weeklySlot >= 32 ? day : state.locale === "en" ? day.slice(0, 2) : day.slice(-1);
      return `<g class="weekday-bar" tabindex="0" aria-label="${day}, ${formatFull(value)} Token">
        <title>${day} · ${formatFull(value)} Token</title>
        <rect x="${center-weeklyBarWidth/2}" y="${y}" width="${weeklyBarWidth}" height="${height}"/>
        <text class="weekday-value" x="${center}" y="${y-7}" text-anchor="middle">${value && weeklySlot >= 56 ? formatNumber(value) : ""}</text>
        <text x="${center}" y="${weeklyHeight-10}" text-anchor="middle">${caption}</text>
      </g>`;
    }).join("")}
  </svg>`;
  enableChartNavigation($("#cumulativeChart"), "circle[tabindex]");
  enableChartNavigation($("#cacheTrend"), "rect[tabindex]");
  enableChartNavigation($("#weeklyPattern"), ".weekday-bar");
  $("#modelShare").innerHTML = data.models.length ? data.models.map((row) => {
    const { cacheRate, usage } = row;
    const unknown = row.pricingStatus === "unpriced";
    const proxy = row.pricingStatus === "proxy";
    const cost = unknown ? "—" : `${proxy ? "≈ " : ""}${formatMoney(row.estimatedCost, row.currency)}`;
    const provider = unknown ? t("unknownModelInfo")
      : [row.provider, proxy && t("proxyEstimate"), row.pricingReference].filter(Boolean).join(" · ");
    const rateLabel = cacheRate == null ? "—" : `${cacheRate.toFixed(1)}%`;
    return `<div class="model-efficiency-row">
      <div class="model-efficiency-head">
        <div><span>${escapeHtml(row.name)}</span><small>${escapeHtml(provider)}</small></div>
        <b title="${t("cacheRate")}">${rateLabel}</b>
      </div>
      <div class="rank-bar cache-rate" aria-hidden="true"><span style="width:${cacheRate || 0}%"></span></div>
      <div class="model-efficiency-meta">
        <span title="${t("cached")} ${formatFull(usage.cached)} / ${t("input")} ${formatFull(usage.input)}">${t("cached")} ${formatNumber(usage.cached)} / ${t("input")} ${formatNumber(usage.input)}</span>
        <span title="${formatFull(usage.total)} Token">${formatNumber(usage.total)} Token</span>
        <strong>${cost}</strong>
      </div>
    </div>`;
  }).join("") : `<div class="empty">${t("noModel")}</div>`;
  $("#efficiencySummary").textContent = `${t("cacheRate")} = ${t("cached")} ÷ ${t("input")} · ${state.locale === "en" ? "Average per event" : "平均每个用量事件"} ${formatNumber(data.eventCount ? data.totals.total/data.eventCount : 0)} Token`;
}

document.fonts.ready.then(scheduleScrollUpdate);
// Use the sticky header's real lower edge as the reading line.
let scrollFrame = 0;
function updateScrollState() {
  scrollFrame = 0;
  const header = $(".topbar");
  header.classList.toggle("has-scrolled", window.scrollY > 5);
  const edge = Math.max(0, header.getBoundingClientRect().bottom) + 18;
  const offset = `${Math.ceil(edge)}px`;
  if (document.documentElement.style.getPropertyValue("--anchor-offset") !== offset) document.documentElement.style.setProperty("--anchor-offset", offset);

}
function scheduleScrollUpdate() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScrollState);
}
window.addEventListener("scroll", scheduleScrollUpdate, { passive: true });
window.addEventListener("wheel", hideTooltip, { passive:true });
window.addEventListener("touchmove", hideTooltip, { passive:true });
new ResizeObserver(scheduleScrollUpdate).observe($(".topbar"));

function render(data) {
  document.body.classList.remove("is-loading");
  document.body.setAttribute("aria-busy", "false");
  $("#appVersion").textContent = `v${data.app.version}`;
  if (data !== state.data) {
    state.scanTime = renderStamp(data.scannedAt);
    state.nextRefresh = Date.now() + 30_000;
  }
  state.data = data;
  const useContextTimeline = data.range === "1" && state.contextData?.daily?.length > 1;
  const timelineData = useContextTimeline ? state.contextData : data;
  $("#heatHint").textContent = useContextTimeline ? t("recentReference") + t("heatHint") : t("heatHint");
  $("#cacheHint").textContent = useContextTimeline ? t("recentReference") + `${t("cachedInput")} ÷ ${t("input")}` : t("cacheHint");
  $("#cumulativeHint").textContent = useContextTimeline ? t("recentReference") + t("cumulativeHint").split(" · ")[0] : t("cumulativeHint");
  renderSummary(data);
  renderClient(data);
  if (data.source === "codex") renderLimits(data);
  renderTrend(data); renderMix(data); renderHeatmap(timelineData); renderHourly(timelineData, useContextTimeline); renderProjectPie(data); renderDaily(data); renderExtraAnalysis(data, timelineData); updateExports(); scheduleScrollUpdate();
  updateClock();
  $("#footerStatus").textContent = t("localFile", { time:state.scanTime, count:data.fileCount });
  $("#sourcePath").textContent = (data.sourceDirs || [data.sessionsDir]).join(" · ");
  $("#sourcePath").title = $("#sourcePath").textContent;
  const notice = $("#notice");
  if (data.scanWarnings?.length) {
    notice.textContent = data.scanWarnings.map((warning) => t(warning.code === "zstd-unavailable" ? "zstdUnavailable" : "scanIncomplete", { n:warning.count })).join(" ");
    notice.classList.remove("hidden");
  }
  else if (!data.fileCount) { notice.textContent = data.source !== "codex" ? data.app.name + " · " + t("noRecords") : t("noFiles", { path:data.sessionsDir }); notice.classList.remove("hidden"); }
  else notice.classList.add("hidden");
  if (state.motion) refreshInk($(".feature"));
}

async function refresh({ animate = false, notify = false } = {}) {
  const requestId = ++state.requestId;
  document.body.classList.toggle("changing-client", state.source !== (state.data?.source || "total"));
  if (state.controller) state.controller.abort();
  state.controller = new AbortController();
  const button = $("#refresh"); button.classList.toggle("loading", animate); button.disabled = true;
  document.body.classList.toggle("is-updating", animate);
  document.body.setAttribute("aria-busy", "true");
  updateExportAvailability();
  try {
    if (state.source === "antigravity") loadAgQuota();
    const usageRequest = fetch(clientUrl("usage") + (notify ? "&sync=1" : ""), { cache: "no-store", signal: state.controller.signal });
    const contextRequest = state.range === "1"
      ? fetch(clientUrl("usage","7"), { cache: "no-store", signal: state.controller.signal })
      : Promise.resolve(null);
    const [response, contextResponse] = await Promise.all([usageRequest, contextRequest]);
    const data = await response.json(); if (!response.ok) throw new Error(data.error || "无法读取用量数据");
    const contextData = contextResponse?.ok ? await contextResponse.json() : null;
    if (requestId === state.requestId) { state.contextData = contextData; state.motion = animate; document.body.classList.remove("changing-client"); hideTooltip(); render(data); state.motion = false; if (notify) showToast(t("syncSuccess")); }
  } catch (error) {
    if (error.name === "AbortError" || requestId !== state.requestId) return;
    document.body.classList.remove("is-loading");
    document.body.setAttribute("aria-busy", "false");
    const notice = $("#notice"); notice.textContent = `${t("refreshFailed", { message:error.message })} ${t("retryHint")}`; notice.classList.remove("hidden");
    if (!state.data) {
      $("#headerStatus").textContent = t("retryHint");
      $("#costCoverage").textContent = t("waiting");
    } else if (state.source !== state.data.source || state.range !== state.data.range) {
      selectClient(state.data.source);
      // Retain the last verified view, including its selected/exported range.
      state.range = state.data.range;
      $("#rangeSlider").value = String(rangeValues.indexOf(state.range));
      updateRangeUI();
      updateExports();
    }
    if (notify) showToast(t("refreshFailed", { message:error.message }));
  } finally {
    if (requestId === state.requestId) {
      document.body.classList.remove("is-updating","changing-client");
      document.body.setAttribute("aria-busy", "false");
      button.classList.remove("loading"); button.disabled = false;
      updateExportAvailability();
      state.nextRefresh = Date.now() + 30_000;
      clearTimeout(state.timer);
      state.timer = setTimeout(refresh, 30_000);
    }
  }
}

const rangeInput = $("#rangeSlider");
function commitRange() {
  const range = rangeValues[Number(rangeInput.value)];
  if (range !== state.range) { state.range = range; refresh({ animate:true }); }
}
let rangePointer = null;
function rangeAtPointer(event) {
  const bounds = rangeInput.getBoundingClientRect();
  // Match the four visible segments, rather than the native slider's endpoint spacing.
  rangeInput.value = String(Math.max(0, Math.min(3, Math.floor((event.clientX - bounds.left) / bounds.width * 4))));
  updateRangeUI(Number(rangeInput.value));
}
rangeInput.addEventListener("pointerdown", (event) => {
  if (event.button !== 0 || !event.isPrimary) return;
  event.preventDefault();
  rangePointer = event.pointerId;
  rangeInput.setPointerCapture(event.pointerId);
  rangeInput.focus({ preventScroll:true });
  rangeAtPointer(event);
});
rangeInput.addEventListener("pointermove", (event) => { if (event.pointerId === rangePointer) rangeAtPointer(event); });
rangeInput.addEventListener("pointerup", (event) => {
  if (event.pointerId !== rangePointer) return;
  rangeAtPointer(event);
  rangePointer = null;
  rangeInput.releasePointerCapture(event.pointerId);
  commitRange();
});
rangeInput.addEventListener("pointercancel", () => { rangePointer = null; rangeInput.value = String(rangeValues.indexOf(state.range)); updateRangeUI(); });
rangeInput.addEventListener("input", () => updateRangeUI(Number(rangeInput.value)));
rangeInput.addEventListener("change", commitRange);

$("#refresh").addEventListener("click", () => refresh({ animate:true, notify:true }));
function savePreference(key, value) {
  try { localStorage.setItem(`codex-meter:${key}`, value); } catch { /* Preferences still work when storage is unavailable. */ }
}
$("#themeToggle").addEventListener("click", () => { state.theme = state.theme === "dark" ? "light" : "dark"; savePreference("theme", state.theme); hideTooltip(); applyPreferences({ rerender:true }); showToast(t("themeChanged", { theme:t(state.theme === "dark" ? "themeDark" : "themeLight") })); });
$("#localeToggle").addEventListener("click", () => { state.locale = state.locale === "zh" ? "en" : "zh"; savePreference("locale", state.locale); hideTooltip(); applyPreferences({ rerender:true }); showToast(t("localeChanged")); });
window.addEventListener("resize", () => { scheduleScrollUpdate(); clearTimeout(state.resizeTimer); state.resizeTimer = setTimeout(() => { scheduleScrollUpdate(); if (state.data) { const timelineData = state.data.range === "1" && state.contextData?.daily?.length > 1 ? state.contextData : state.data; renderTrend(state.data); renderExtraAnalysis(state.data, timelineData); } }, 160); });

function updateClock() {
  if (!state.data) return;
  $("#headerStatus").textContent = t("autoRefresh", { time:state.scanTime, seconds:Math.max(0, Math.ceil((state.nextRefresh-Date.now())/1000)) });
}

document.body.setAttribute("aria-busy", "true");
document.addEventListener("click", (event) => {
  if (!event.target.closest(".heat-cell[data-hour], .hover-target, .hourly-column, .pie-slice")) hideTooltip();
  const menu = $("#headerExport");
  if (menu.open && !menu.contains(event.target)) menu.open = false;
});
document.addEventListener("keydown", (event) => { if (event.key === "Escape") { $("#headerExport").open = false; hideTooltip(); } });
$$("[data-export], .export-actions a").forEach((link) => link.addEventListener("click", (event) => {
  if (link.getAttribute("aria-disabled") === "true") { event.preventDefault(); showToast(t("loading")); return; }
  $("#headerExport").open = false; showToast(t("exportStarted"));
}));
refresh({ animate:true });
setInterval(updateClock, 1000);
