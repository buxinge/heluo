# 河洛理数排盘库 · Heluo Chart Engine

全确定性排盘：四柱干支化天地数（天干纳甲数、地支河图双数），奇偶分列成先后天命卦，定位元堂爻，排出阳九阴六大运与流年变卦，直联《周易》卦爻辞。

Deterministic Heluo Lishu chart engine: Four Pillars converted to Heaven/Earth numbers, prior/posterior heaven hexagrams, Yuantang line, and luck cycles. Pure rules, no AI guessing.

## 用法 Usage

```ts
import { calculateHeluoChart } from "@buxinge/heluo";
const chart = calculateHeluoChart({
  calendar: "solar", year: 1990, month: 6, day: 15,
  sex: "male", time: "10:30", timeMode: "beijing", dayBoundary: "zi23",
});
```

## 深度解盘 Deep reading

本库只排盘。AI 易理解读与大运流年详解：**[AI卜心阁 buxinge.com/heluo](https://buxinge.com/heluo)**（微信内介绍页 ai.xiding.org/heluo）。

This library only computes the chart. For AI interpretation grounded in the classics, visit [buxinge.com/heluo](https://buxinge.com/heluo).

## 免责声明 Disclaimer

传统文化研习工具，不承诺预测结果，不构成任何决策建议。MIT License。
