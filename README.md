# TokenSlip

**把 Codex、Antigravity 和 DeepSeek Harness 的用量，汇成一张本地小票。**

打开首页即可查看三个客户端一共用了多少 Token、按 API 参考价折合多少钱。切到单个客户端，还能查看模型用量、缓存命中率和额度重置时间。

[快速启动](#快速启动) · [统计范围](#统计范围) · [用量与费用](#用量与费用) · [常见问题](#常见问题) · [更新记录](CHANGELOG.md)

![TokenSlip 浅色汇总页，左侧为 30 天用量趋势，右侧为分类用量和 API 等值费用小票](docs/overview.png)

> 两张截图均由真实界面加载模拟数据生成。金额为 API 等值估算，实际扣费以服务商账单为准。

## 快速启动

准备 [Node.js 24 或更高版本](https://nodejs.org/)。TokenSlip 没有第三方运行时依赖，克隆后无需执行 `npm install`。

```sh
git clone https://github.com/hAn0725/follow-your-codex.git
cd follow-your-codex
npm start
```

浏览器会自动打开汇总页。默认地址为 `http://127.0.0.1:17321`，端口被占用时请查看终端打印的地址。按 `Ctrl+C` 停止服务。

**Windows 桌面快捷方式**　也可以[下载 ZIP](https://github.com/hAn0725/follow-your-codex/archive/refs/heads/main.zip)，解压到固定位置，在项目目录打开 PowerShell 并运行：

```powershell
.\install-desktop.ps1
```

双击桌面上的 **TokenSlip** 即可无窗口启动。关闭最后一个仪表盘标签页约 8 秒后，服务自动退出。这个行为仅适用于桌面启动模式。

## 统计范围

| 视图 | 计入的用量 | 5 小时与 7 天额度 |
| --- | --- | --- |
| **汇总** | 同一时间范围内三端的 Token、费用与客户端占比 | 各端订阅分开显示，不合并百分比 |
| **Codex** | GPT / Codex 活动及归档会话，包括没有工作目录的记录 | 取最近一次含 `rate_limits` 的本地记录 |
| **Antigravity** | 桌面端和 CLI 的数据库记录，按请求标识去重 | 通过已登录的 `agy` 联网查询，按模型组显示 |
| **DeepSeek Harness** | 仅 DeepSeek Flash 系列，包括版本号、日期后缀和 Eco 变体 | 优先读取 [dsh-od-quota](https://github.com/WuWei-Peng/dsh-od-quota) 的工作区快照，缺失时显示本机估算 |

<details>
<summary>OpenDesign 额度为什么和 Flash 用量对不上？</summary>

插件显示整个工作区的共享额度，图表只统计本机 Harness 的 Flash 用量。其他成员、设备或工具也可能消耗工作区额度。

快照超过 3 分钟会标记为上次读数。跨过重置时间或快照不可用时，面板仅用明确标为 `opendesign` 的 Flash 请求估算，按[套餐规则](https://open-design.ai/zh/help/billing/)区分标准和 Eco。默认套餐为 Go，可在面板切换。未设置周重置时间时按最近 7 天滚动估算，填入控制台的重置时间后按固定周计算。

</details>

## 用量与费用

- **找出用量高峰**　选择「1 天」查看截至当前的滚动 24 小时。7 天、30 天和全部历史按本地自然日统计。趋势图可在 Token 和费用之间切换。
- **比较客户端**　下图中 Codex 占总用量的 52%，三个客户端合计在 21 点用量最高。切到某一端，可进一步查看模型和每日明细。
- **保存记录**　按当前客户端和时间范围导出 CSV、Markdown 或 JSON。界面支持中英文和深浅主题。

![TokenSlip 深色趋势分析，显示星期与小时热力图、24 小时用量分布及三个客户端的消耗占比](docs/activity.png)

### 如何读懂小票

总量由 **非缓存输入 + 缓存输入 + 输出** 构成。推理 Token 已包含在输出中，不重复相加。费用按各自模型的三类单价分别计算，再汇总美元金额。未定价的用量不计入金额。

| 客户端 | 估算依据 |
| --- | --- |
| Codex | 已匹配模型的 API 参考价。`codex-auto-review` 使用 GPT-5.3-Codex 作为代理估算 |
| Antigravity | 已配置的 Gemini 和 Claude 单价。Flash-N 参考 Flash |
| DeepSeek Harness | Flash 各版本统一按[参考价](https://api-docs.deepseek.com/quick_start/pricing/)及记录时间折算，按 UTC 工作日区分峰谷，未扣除中国法定节假日 |

具体模型映射和单价见 [src/pricing.js](src/pricing.js)。30 日预测使用最近 7 个自然日的日均用量乘以 30。

## 常见问题

**历史记录少了，先查哪里？**

先选择「全部」，再确认对应目录仍保留本机记录。已删除、未同步或未记录的用量无法从本机恢复。

| 客户端 | 默认读取位置 |
| --- | --- |
| Codex | `~/.codex/sessions`、`~/.codex/archived_sessions` |
| Antigravity | `~/.gemini/antigravity/conversations`、`~/.gemini/antigravity-cli/conversations` 下的 `.db` 文件，暂不支持旧版 `.pb` |
| DeepSeek Harness | `~/.dsh/sessions` 下的 JSONL 和 Zstandard 压缩日志 |

Codex 数据放在其他位置时，可运行 `node server.js --codex-home "D:\path\to\.codex"`。扫描器优先采用逐次 `token_usage_record`，旧回合回退到 `token_count` 累计差分，避免两套记录重复计入。

**为什么第一次打开较慢？**

首次运行需要解析已有历史。之后启动时并行扫描三个客户端，只重新解析变化的文件。切换页面最多复用 25 秒内的扫描结果；点击「同步」或导出会重新扫描。

**Antigravity 有用量却没有额度？**

本机历史统计和在线查额独立运行。可在终端执行 `agy usage --json` 检查登录和网络。客户端未返回有效的重置时间时，面板会显示未知。

## 隐私与本地存储

服务仅监听 `127.0.0.1`。统计本地用量无需 API Key。打开 Antigravity 视图时会调用本机 CLI 查询在线额度。OpenDesign 插件读数来自桌面版 DSH 保存的快照。

系统临时目录的 `codex-meter-cache` 保存解析后的统计元数据。缓存及报告不包含提示词、回复正文或工具输出。**公开分享导出文件前，请检查项目名、会话标识和本机路径。**

## 开发与许可

运行 `npm test` 执行测试。项目采用 [MIT 许可证](LICENSE)。Antigravity 数据字段参考 [Antigravity Usage](https://github.com/Sethu-madhav/antigravity-usage)，更多致谢见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
