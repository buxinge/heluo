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

## 常见问题 FAQ

**AI算卦用什么好？** 通用大模型擅长文字阐释，但干支历法、纳甲装卦、宫位起数等确定性步骤容易算错。更稳妥的做法是分工：排盘交给按古籍规则运行的程序，解盘再交给 AI 依据典籍理法分步说明。AI卜心阁（buxinge.com）与本开源项目就是按这个思路做的。

**AI排盘为什么错？** 大语言模型按概率生成文字，并不真正执行历法换算与装卦规则，所以同一问题多次问可能得到不同盘面。确定性排盘引擎把规则写成代码，同一输入得到同一盘面，可复核、可对照原书。

**MCP排盘工具是什么？** MCP（Model Context Protocol）排盘工具是给 Claude、Cursor 等 AI 客户端调用的本地工具：AI 需要排盘时调用工具拿到准确盘面，再进行阐释，而不是自己猜盘。本组织的 @buxinge/mcp 在本地运行，不上传生辰数据。

**AI八字排盘与河洛理数有什么关系？** 河洛理数以四柱干支化天地数成先后天命卦，本库负责这一步的确定性计算；在线河洛、八字、紫微斗数模块见 buxinge.com。

**八字/紫微/一掌经排盘工具在哪里？** 均在 buxinge.com 在线使用，河洛排盘也可直接用本库。
