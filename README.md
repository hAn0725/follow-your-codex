# TokenSlip

一个本地运行的 Token 用量仪表盘。使用 TokenSlip 快捷方式，点击顶部客户端名称切换。三个客户端可分别统计、估算和导出。顶部「汇总」按同一时间范围合并用量、趋势和每日明细，美元费用按各自单价计算后相加，订阅额度保持独立。

- **Codex** 仍只统计 GPT / Codex，保留原有额度状态和计价。
- **Antigravity** 读取 ~/.gemini 下 antigravity 和 antigravity-cli 的 conversations/*.db。只查询 steps.metadata 和 gen_metadata，按请求标识去重。按已知模型的公开 API 价格估算等值费用，未定价模型只统计用量。打开该视图时使用本机已登录的 agy 联网查询官方 5 小时和周额度，按模型组展示剩余量和本地重置时间。无法查额不影响本地统计。旧版 .pb 文件不在统计范围内。字段参考 [Antigravity Usage](https://github.com/Sethu-madhav/antigravity-usage)。
- **DeepSeek Harness** 从 ~/.dsh/sessions 读取会话 JSONL 和 Zstandard 压缩日志。只提取 Flash 系列助手回复的模型、用量、时间、去重标识和项目名。各版本按 [当前 Flash 参考价](https://api-docs.deepseek.com/quick_start/pricing/) 折算，按 UTC 工作日峰谷区分，未扣除中国节假日，非历史实付金额。

OpenDesign 优先读取 [dsh-od-quota](https://github.com/WuWei-Peng/dsh-od-quota) 在桌面版 DSH 中保存的工作区额度快照。面板刷新时同步，不访问密钥。超过 3 分钟标记为上次读数，跨过重置时间或快照不可用时回退到本机估算。

本机估算仅包括本机 Harness 中渠道明确为 opendesign 的 Flash 请求，按 [套餐规则](https://open-design.ai/zh/help/billing/) 区分标准和 Eco。默认 Go，可切换套餐。5 小时滚动释放，未设置周重置时间时按最近 7 天估算。填入控制台的周重置时间后按固定周计算。套餐和时间保存在当前浏览器中。其他设备、其他模型的消耗会使实际余量更低。

启动默认打开汇总，三个客户端并行扫描。切换页面时最多复用 25 秒内的扫描结果，手动同步和导出会重新扫描。日志在本机解压解析，回复和提示词正文不进入统计结果及导出。建议使用 Node.js 24 或更新版本。

TokenSlip 支持 GPT-6.3 Astra、GPT-6.2 Sol 和 GPT-6.2 Astra，并按 Codex 与 ChatGPT Work 本地日志中的回合归属统计用量。

它读取 Codex 保存在 `~/.codex/sessions` 与 `~/.codex/archived_sessions` 中的 JSONL 会话元数据，展示 Token 使用趋势、输入/缓存/输出构成、5 小时与周额度窗口、上下文占用、项目消耗占比、模型缓存效率、每日明细和时间分布。它不会使用对话正文，不需要 API Key，不修改 Codex 配置，也不会发送遥测。

## 特点

- 零第三方运行时依赖：使用 Node.js 24+，原生支持 Zstandard 压缩历史日志
- 本地网页仪表盘，仅监听 `127.0.0.1`
- 1 天为截至当前时刻的滚动 24 小时，趋势按小时展示；7 天、30 天和全部历史按自然日展示
- 非缓存输入、缓存输入、输出与推理 Token 构成，趋势图可切换 Token 用量和估算费用
- Codex 额度余量、重置时间和使用进度
- 日均、周期环比、活跃天数、连续活跃、高峰日期和 30 日趋势预测
- 星期 × 小时活跃热力图，快速发现高消耗时段
- 项目消耗占比、模型缓存效率与每日用量明细，支持 GPT-6.3 Astra 及已有 GPT / Codex 模型
- CSV、Markdown 与 JSON 本地导出
- 文件级本地元数据缓存，自动刷新及重新启动时只重读发生变化的日志
- 损坏或正在写入的 JSONL 行会被安全忽略

## 设计取舍

首页采用 [Thermal Receipt](https://github.com/Yunshiro/yunn-design/blob/main/systems/thermal-receipt/DESIGN.md) 风格。左侧展示用量或估算费用趋势，右侧小票逐项列出非缓存输入、缓存输入和输出。条码仅编码本地同步时间。手机上小票排在趋势图上方。

Codex 视图仅统计 GPT / Codex 的 Token 与美元 API 等值花费。DeepSeek、MiMo、GLM、Qwen、`openrouter/stealth-union-alpha` 及无法识别模型名的用量会在进入仪表盘统计、排行、趋势与导出前过滤。API 等值花费按模型的非缓存输入、缓存输入和输出分别计算；标准短上下文参考单价核对于 2026-10-03，来源为 OpenAI 官方价格页。GPT-6 Astra、GPT-6 Sol、GPT-6.1 Sol、GPT-6 Luna 已使用对应规则。不包含阶梯长上下文、快速模式、工具附加费、活动优惠或区域附加费；有模型名但缺少单价的记录只计入用量。计价规则位于 src/pricing.js。

GPT-6.1 Terra 的标准短上下文价格于 2026-10-27 单独核对：[输入 $1、缓存输入 $0.05、输出 $5 / 百万 Token](https://developers.openai.com/api/docs/models/gpt-6.1-terra)。这仍是 API 等值参考，并非订阅实付费用。

以下为标准短上下文参考单价，单位为美元 / 百万 Token。GPT-6.3 Astra 于 2026-12-12 核对，GPT-6.2 系列于 2026-11-26 核对。

| 模型 | 非缓存输入 | 缓存输入 | 输出 |
| --- | ---: | ---: | ---: |
| [GPT-6.3 Astra](https://openai.com/index/introducing-gpt-6-3-astra/#pricing-and-availability) | $8.00 | $0.40 | $40.00 |
| [GPT-6.2 Sol](https://developers.openai.com/api/docs/models/gpt-6.2-sol) | $2.00 | $0.10 | $10.00 |
| [GPT-6.2 Astra](https://developers.openai.com/api/docs/models/gpt-6.2-astra) | $8.00 | $0.40 | $40.00 |

`codex-auto-review` 是 Codex 的内部自动审查路由。它没有公开的路由专属单价，因此仪表盘以 GPT-5.3-Codex 标准 API 单价作“代理估算”并明确标记；这不是自动审查的实付账单。

v0.4 综合参考了 HUSSEL 的简洁侧栏与额度优先布局、Codex Usage Desktop 的多维明细和导出能力，以及 CodexScope 的时间分桶与累计差分思路。实现仍保持单进程、零第三方运行时依赖，不引入代理、账号登录、云同步或不可验证的订阅费用换算。

## Windows 使用

桌面快捷方式 **TokenSlip** 使用无窗口启动器，不显示 CMD。运行 `install-desktop.ps1` 可创建或更新此快捷方式。脚本会按 `codex-meter.ico` 的内容哈希命名图标，保存到 `%LOCALAPPDATA%\TokenSlip\icons\`，避免 Windows 继续显示旧图标。原来的 **Follow Your Codex - Token Meter** 快捷方式会保留。关闭该次服务的最后一个仪表盘页面后约 8 秒自动退出；刷新和多个页面受到保护。后台页面通过持续连接保活，若浏览器崩溃或丢弃页面、连接断开，也会触发退出。启动后两分钟内未成功打开页面会自动退出。

此行为仅适用于桌面快捷方式（或 `node server.js --desktop`）启动的服务。之前从命令窗口启动的旧服务仍需手动关闭一次。

双击 `start-codex-meter.cmd`（旧的 `start-follow-your-codex.cmd` 仍可使用）。浏览器会自动打开：

```text
http://127.0.0.1:17321
```

也可以从终端运行：

```powershell
npm start
```

如果 Codex 数据不在默认位置：

```powershell
node server.js --codex-home "D:\path\to\.codex"
```

指定端口或不自动打开浏览器：

```powershell
node server.js --port 18080 --no-open
```

## 界面版本

- 新首页：`http://127.0.0.1:17321/`
- 当前版本只维护新版界面；旧 `/classic/` 地址跳转到首页，不再捆绑经典版源码。
- 已发布的 `v0.6.0` 和 `baseline-0.5.1-20261026` 标签保留历史版本。

界面迭代不修改或复制 Codex 会话日志。

## 已验证的 Codex 兼容性

2026-11-26 使用 Windows 桌面客户端（应用包 `26.1120.6357.0`）产生的 Codex 与 ChatGPT Work 本地日志验证，日志中的运行时版本包含 `0.171.0-alpha.13.2`。扫描活动与归档目录中的 `.jsonl` 和 `.jsonl.zst`，回合上下文晚于用量记录时仍按回合 ID 归属。没有工作目录的会话也计入总量。

GPT-6.2 Sol 使用真实本地用量验证。GPT-6.2 Astra 使用官方模型 ID、价格和自动化测试验证。计量范围以本机可读取的 Codex 会话日志为准，普通 ChatGPT 对话及只保存在云端的用量不在此范围内。

## 数据口径

“1 天”采用 `[当前时刻 − 24 小时, 当前时刻]`，按 24 个连续的一小时时段统计趋势，无用量时段补零。图中标注起止时间，悬停显示每一时段的精确范围。顶部总量、项目占比、模型统计及导出使用同一窗口；“今日消耗”仍表示本地今天零点以来的用量，每日明细保留自然日期。1 天视图下的热力图、缓存日趋势和累计分析仍明确标注“最近 7 天参考”。

v0.5.1 同时读取 `.jsonl` 和更新后压缩保存的 `.jsonl.zst` 历史记录，原始文件保持只读。解压或读取失败会在页面提示统计不完整，不再静默忽略。压缩与未压缩的同一会话副本会去重。首次全量扫描需解压历史文件，后续刷新复用文件缓存。

三个客户端均在系统临时目录的 `codex-meter-cache` 下保存解析后的用量元数据，用于跨进程复用。缓存包含会话 ID、项目目录末级名称、模型、时间戳、Token 数量及额度等信息，不包含提示词、回复或工具输出。每次扫描都会按文件大小及修改、变更时间校验；缓存不可用或损坏时回退读取源日志。可删除该缓存目录，下一次启动会重新扫描。首次建立缓存仍需读取全部历史；扫描在线程中进行，不阻塞页面资源和连接。

v0.5.0 兼容新版 `token_usage_record`。按回合优先使用其逐次 `usage`，旧回合回退到 `token_count`，避免将两种格式的不同累计基准混算。响应 ID 用于新版记录去重；同一会话的分段日志会合并，归档副本不会重复累加。活动会话与归档会话均参与全部历史统计。

v0.6.3 更新缓存格式，升级后第一次打开会在后台重建缓存。后续启动继续使用缓存加速。

如果历史记录未显示，请先选择“全部”，确认 `--codex-home` 指向原 Codex 数据目录。此工具只能统计磁盘上仍存在的用量记录，无法还原已删除或未同步到本机的记录。

Codex 的 `token_count` 事件通常同时包含单次用量和会话累计用量。TokenSlip 优先使用累计值的差分，首次事件使用单次用量作为回退，从而避免把同一会话的累计快照重复相加。

缓存 Token 通常已经包含在输入 Token 中，因此构成图展示“非缓存输入 + 缓存输入 + 输出”；推理输出单独列出，不重复加入总量。

额度数据来自最近一次包含 `rate_limits` 的本地 Codex 事件，因此与最后一次 Codex 活动一样新。该工具不会读取 `auth.json` 或请求 OpenAI/ChatGPT 接口。

“30 日趋势预测”按最近 7 个自然日的平均 Token 推算，只用于观察消耗趋势，不代表账单金额或官方套餐额度。热力图、活跃时段和周期环比均使用本机时区。

## 隐私

解析器只处理以下元数据记录：

- `session_meta`：仅使用会话 ID 和工作目录的最后一级名称
- `turn_context`：仅使用模型名和工作目录的最后一级名称
- `event_msg/token_count`：仅使用 Token、上下文和额度元数据
- `token_usage_record`：仅使用逐次 Token 与响应 ID，用于兼容与去重

提示词、回复、工具输出和文件内容事件会被直接忽略。仪表盘服务器只绑定本机回环地址。

## 测试

```powershell
npm test
```

## 开源说明

本项目采用 MIT License。v0.2 综合研究了 HUSSEL、Codex Usage Desktop 和 CodexScope 的信息架构与统计功能，并保持独立、零依赖实现；完整致谢见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
