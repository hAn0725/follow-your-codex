---
name: Codex Meter
description: A local usage report set like a thermal receipt.
colors:
  paper: "#F1F2EE"
  ink: "#111111"
  surface: "#FAFBF8"
  secondary-surface: "#E7E8E3"
  toner: "#555752"
  rule: "rgba(17,17,17,0.35)"
  night: "#111111"
  night-text: "#FAFBF8"
typography:
  display:
    fontFamily: "JetBrains Mono, Noto Sans SC, Microsoft YaHei, monospace"
    fontSize: "clamp(2.5rem, 4.5vw, 3.75rem)"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "0.025em"
  body:
    fontFamily: "JetBrains Mono, Noto Sans SC, Microsoft YaHei, monospace"
    fontSize: "14px"
    fontWeight: 450
    lineHeight: 1.65
rounded:
  control: "0px"
  panel: "0px"
spacing:
  gutter: "clamp(16px, 3.5vw, 56px)"
  grid-gap: "clamp(16px, 2vw, 26px)"
  panel-inset: "clamp(18px, 2vw, 27px)"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.surface}"
    rounded: "{rounded.control}"
    padding: "0px 12px"
    height: "38px"
  report:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "{spacing.panel-inset}"
---

## Thermal Receipt

This dashboard adapts [Yunn Design's Thermal Receipt system](https://github.com/Yunshiro/yunn-design/blob/main/systems/thermal-receipt/DESIGN.md) to local Codex usage. Keep the report legible in both languages and themes. Use solid ink for primary figures, faded toner for context and inverted ink for active controls. Separate printed slips with dashed perforations. Use square corners throughout. Keep gradients, blur, shadows and chromatic accents out of the interface.

## Composition

Cap the content at 1240px. Align navigation and report edges. The opening spread gives 1.3 parts to the trend and 0.9 to the receipt. Below 768px, place the slip before the curve and stack analysis panels. Touch controls are at least 44px high. When the daily ledger narrows, keep the date, total tokens and estimate visible. Move the remaining fields into the expandable row. Fit all 24 heatmap columns on screen.

## Type and data

Use the local variable fonts in public/fonts. JetBrains Mono sets quantities, dates, prices and Latin text. Noto Sans SC covers the Chinese interface. Verify glyph coverage when copy changes. Fall back to system fonts for user-defined names. Right-align tabular figures, put dotted leaders between item labels and amounts, and draw a double rule above the total.

The receipt shows uncached input, cached input and output exactly once. Reasoning tokens belong to output. Its barcode encodes the local scan timestamp in Interleaved 2 of 5. Keep project names, prompts and account information out of the code. The curve represents the same selected window, with one point per hour for the preceding 24 hours. Leave gaps when cost is unavailable for a bucket with usage. Preserve the quota comparison only for complete, unexpired samples.

## Feedback

Use a 100ms stepped response for range changes, chart refreshes and menus. The live timestamp gets a 1s block cursor. Honor reduced motion, enable keyboard exploration, and preserve visible focus. Pair project slices with their legend rows. Use inverted banners for errors and stepped blocks while loading.
