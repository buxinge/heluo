import test from "node:test";
import assert from "node:assert";
import { calculateHeluoChart } from "../dist/index.js";
const input = { calendar:"solar", year:1990, month:6, day:15, sex:"female", time:"08:00", timeMode:"beijing", dayBoundary:"zi23" };
test("先后天命卦与元堂爻", () => {
  const c = calculateHeluoChart(input);
  assert.ok(c.xiantian && c.houtian);
  assert.ok(JSON.stringify(c.xiantian).length>10);
});
test("确定性", () => assert.deepEqual(calculateHeluoChart(input), calculateHeluoChart(input)));
