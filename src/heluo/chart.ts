import { calculateChart } from "../bazi/calendar";
import type { BirthInput } from "../bazi/types";
import { Solar } from "lunar-javascript";
import {
  BRANCH_HETU_NUMS,
  BRANCH_YUANQI,
  DIGIT_TO_TRIGRAM,
  getLineLabel,
  getSanYuan,
  JIYUE_ANTI_HUAGONG,
  lookupHexagramByBits,
  lookupHexagramByTrigrams,
  NO_SWAP_SPECIAL_HEXAGRAMS,
  OPPOSITE_TRIGRAM,
  resolveFiveJigong,
  SEASON_EARTH_BRANCHES,
  STEM_NAJIA_NUM,
  STEM_YUANQI,
  YANG_HOURS,
  YANG_STEMS,
  YIN_HOURS,
} from "./tables";
import {
  HELUO_ENGINE_VERSION,
  type HeluoChart,
  type HeluoDecade,
  type HeluoHexagram,
  type HeluoHoutianTrace,
  type HeluoQiAnalysis,
  type HeluoTrigramName,
  type HeluoYuantangTrace,
} from "./types";

const WINTER_TO_SPRING = new Set(["冬至", "小寒", "大寒", "立春", "雨水", "惊蛰"]);
const SPRING_TO_SUMMER = new Set(["春分", "清明", "谷雨", "立夏", "小满", "芒种"]);
const SUMMER_TO_AUTUMN = new Set(["夏至", "小暑", "大暑", "立秋", "处暑", "白露"]);
const AUTUMN_TO_WINTER = new Set(["秋分", "寒露", "霜降", "立冬", "小雪", "大雪"]);
const JIYUE_PRE_QI = new Set(["清明", "小暑", "寒露", "小寒"]);

function reduceSum(sum: number, cap: 25 | 30): { remainder: number; digit: number } {
  let rem = sum;
  while (rem > cap) rem -= cap;
  const digit = rem % 10 === 0 ? Math.floor(rem / 10) : rem % 10;
  return { remainder: rem, digit };
}

function parseBeijingStamp(stamp: string): any {
  const [d, t = "12:00:00"] = stamp.split(" ");
  const [y, m, day] = d.split("-").map(Number);
  const [hh, mm, ss] = t.split(":").map(Number);
  return Solar.fromYmdHms(y, m, day, hh || 0, mm || 0, ss || 0);
}

/** 根据四柱与时辰飞支定元堂爻（覆盖 1/2/3/4/5/6 同性爻及乾坤纯卦冬夏至特例） */
export function resolveYuantang(
  lines: readonly (0 | 1)[],
  hourBranch: string,
  sex: "male" | "female",
  isYinHalfYear: boolean,
): { line: 1 | 2 | 3 | 4 | 5 | 6; trace: HeluoYuantangTrace } {
  const isYangHour = (YANG_HOURS as readonly string[]).includes(hourBranch);
  const hourList: string[] = isYangHour ? [...YANG_HOURS] : [...YIN_HOURS];
  const hourIdx = hourList.indexOf(hourBranch);
  if (hourIdx < 0) throw Error(`无效出生时支：${hourBranch}`);

  const targetBit: 0 | 1 = isYangHour ? 1 : 0;
  const sameLines: number[] = [];
  const otherLines: number[] = [];
  for (let i = 0; i < 6; i++) {
    if (lines[i] === targetBit) sameLines.push(i + 1);
    else otherLines.push(i + 1);
  }

  let seq: number[] = [];
  let ruleName = "";

  if (sameLines.length === 3) {
    // 三同性爻：重飞两轮不寄
    seq = [...sameLines, ...sameLines];
    ruleName = "三同性爻重飞两轮不寄";
  } else if (sameLines.length === 1) {
    // 一同性爻：重飞一遍（占2时），余4时自下而上寄异性爻
    seq = [sameLines[0], sameLines[0], ...otherLines.slice(0, 4)];
    ruleName = "一同性爻重飞后再自下而上寄异性爻";
  } else if (sameLines.length === 2) {
    // 二同性爻：重飞两轮（占4时），余2时自下而上寄异性爻
    seq = [sameLines[0], sameLines[1], sameLines[0], sameLines[1], ...otherLines.slice(0, 2)];
    ruleName = "二同性爻重飞两轮后再寄异性爻";
  } else if (sameLines.length === 4) {
    // 四同性爻：单飞一遍（占4时），余2时自下而上寄异性爻
    seq = [...sameLines, ...otherLines.slice(0, 2)];
    ruleName = "四同性爻单飞一遍后再寄异性爻";
  } else if (sameLines.length === 5) {
    // 五同性爻：单飞一遍（占5时），余1时寄唯一异性爻
    seq = [...sameLines, otherLines[0]];
    ruleName = "五同性爻单飞一遍后再寄异性爻";
  } else if (sameLines.length === 6) {
    // 六纯阳遇阳时（乾）或六纯阴遇阴时（坤）：冬至后/夏至后与男女顺逆
    const isQian = lines[0] === 1;
    if (isQian) {
      // 乾卦阳时：男顺（初至上）；女冬至后逆（上至初）、夏至后顺（初至上）
      const reverse = sex === "female" && !isYinHalfYear;
      seq = reverse ? [6, 5, 4, 3, 2, 1] : [1, 2, 3, 4, 5, 6];
      ruleName = reverse ? "乾卦纯阳女命冬至后自上而下" : "乾卦纯阳自初至上顺飞";
    } else {
      // 坤卦阴时：女顺（初至上）；男夏至后逆（上至初）、冬至后顺（初至上）
      const reverse = sex === "male" && isYinHalfYear;
      seq = reverse ? [6, 5, 4, 3, 2, 1] : [1, 2, 3, 4, 5, 6];
      ruleName = reverse ? "坤卦纯阴男命夏至后自上而下" : "坤卦纯阴自初至上顺飞";
    }
  } else {
    // sameLines.length === 0（六纯阳遇阴时 或 六纯阴遇阳时）
    const isQian = lines[0] === 1;
    const reverse = isQian ? !isYinHalfYear : isYinHalfYear;
    seq = reverse ? [6, 5, 4, 3, 2, 1] : [1, 2, 3, 4, 5, 6];
    ruleName = isQian
      ? reverse
        ? "乾卦纯阳遇阴时（冬至后）自上而下"
        : "乾卦纯阳遇阴时（夏至后）自初至上"
      : reverse
        ? "坤卦纯阴遇阳时（夏至后）自上而下"
        : "坤卦纯阴遇阳时（冬至后）自初至上";
  }

  const targetLine = seq[hourIdx] as 1 | 2 | 3 | 4 | 5 | 6;
  return {
    line: targetLine,
    trace: {
      hourBranch,
      hourPolarity: isYangHour ? "阳时" : "阴时",
      samePolarityLines: sameLines,
      otherPolarityLines: otherLines,
      ruleName,
      sequence: hourList.map((branch, idx) => ({
        branch,
        line: seq[idx],
        isTarget: idx === hourIdx,
      })),
    },
  };
}

/** 变爻荡卦定后天命卦（含坎/屯/蹇五爻阴月只变不互换特例） */
export function deriveHoutianHexagram(
  xiantian: HeluoHexagram,
  isYinHalfYear: boolean,
): { houtian: HeluoHexagram; trace: HeluoHoutianTrace } {
  const flipped = [...xiantian.lines] as [0 | 1, 0 | 1, 0 | 1, 0 | 1, 0 | 1, 0 | 1];
  const ytIdx = xiantian.yuantangLine - 1;
  flipped[ytIdx] = flipped[ytIdx] === 1 ? 0 : 1;

  const isSpecialNoSwap =
    NO_SWAP_SPECIAL_HEXAGRAMS.has(xiantian.name) &&
    xiantian.yuantangLine === 5 &&
    isYinHalfYear;

  let finalLines: [0 | 1, 0 | 1, 0 | 1, 0 | 1, 0 | 1, 0 | 1];
  let newYtLine: 1 | 2 | 3 | 4 | 5 | 6;

  if (isSpecialNoSwap) {
    finalLines = flipped;
    newYtLine = 5;
  } else {
    finalLines = [
      flipped[3],
      flipped[4],
      flipped[5],
      flipped[0],
      flipped[1],
      flipped[2],
    ];
    newYtLine = (
      xiantian.yuantangLine <= 3
        ? xiantian.yuantangLine + 3
        : xiantian.yuantangLine - 3
    ) as 1 | 2 | 3 | 4 | 5 | 6;
  }

  const entry = lookupHexagramByBits(finalLines);
  const ytMeta = entry.lines[newYtLine];
  const houtian: HeluoHexagram = {
    id: entry.id,
    name: entry.name,
    shortName: entry.shortName,
    upperTrigram: entry.upperTrigram,
    lowerTrigram: entry.lowerTrigram,
    lines: finalLines,
    yuantangLine: newYtLine,
    yuantangLabel: getLineLabel(newYtLine, finalLines[newYtLine - 1]),
    guaText: entry.guaText,
    guaImage: entry.guaImage,
    yuantangText: ytMeta?.text,
    yuantangImage: ytMeta?.image,
  };

  return {
    houtian,
    trace: {
      isSpecialNoSwap,
      specialReason: isSpecialNoSwap
        ? `先天「${xiantian.name}」元堂居九五且生于夏至后阴月，依《河洛理数》特例只变五爻不互换上下卦，化为「${houtian.name}」。`
        : undefined,
      flippedBits: flipped,
    },
  };
}

/** 计算月令化工与年柱元气 */
function analyzeQi(
  yearStem: string,
  yearBranch: string,
  monthBranch: string,
  prevJieQiName: string,
  xiantian: HeluoHexagram,
  houtian: HeluoHexagram,
): HeluoQiAnalysis {
  const tianYuanQi = STEM_YUANQI[yearStem];
  const diYuanQi = BRANCH_YUANQI[yearBranch];
  const yuanQiSet = new Set<HeluoTrigramName>([tianYuanQi, diYuanQi]);
  const antiSet = new Set<HeluoTrigramName>([
    OPPOSITE_TRIGRAM[tianYuanQi],
    OPPOSITE_TRIGRAM[diYuanQi],
  ]);
  const antiYuanQi = [...antiSet];

  const xtTrigrams: HeluoTrigramName[] = [xiantian.upperTrigram, xiantian.lowerTrigram];
  const htTrigrams: HeluoTrigramName[] = [houtian.upperTrigram, houtian.lowerTrigram];

  const xiantianHasYuanQi = xtTrigrams.some((t) => yuanQiSet.has(t));
  const xiantianHasAntiYuanQi = xtTrigrams.some((t) => antiSet.has(t));
  const houtianHasYuanQi = htTrigrams.some((t) => yuanQiSet.has(t));
  const houtianHasAntiYuanQi = htTrigrams.some((t) => antiSet.has(t));

  let huaGong: HeluoTrigramName;
  let antiHuaGong: HeluoTrigramName;
  let seasonNote = "";

  if (SEASON_EARTH_BRANCHES.has(monthBranch)) {
    const isPreQi = JIYUE_PRE_QI.has(prevJieQiName);
    huaGong = isPreQi ? "坤" : "艮";
    antiHuaGong = JIYUE_ANTI_HUAGONG[huaGong];
    seasonNote = `${monthBranch}月（季月，${prevJieQiName}后）${isPreQi ? "中气前取坤" : "中气后取艮"}`;
  } else if (WINTER_TO_SPRING.has(prevJieQiName)) {
    huaGong = "坎";
    antiHuaGong = "离";
    seasonNote = `冬至后春分前（${prevJieQiName}后）取坎`;
  } else if (SPRING_TO_SUMMER.has(prevJieQiName)) {
    huaGong = "震";
    antiHuaGong = "巽";
    seasonNote = `春分后夏至前（${prevJieQiName}后）取震`;
  } else if (SUMMER_TO_AUTUMN.has(prevJieQiName)) {
    huaGong = "离";
    antiHuaGong = "坎";
    seasonNote = `夏至后秋分前（${prevJieQiName}后）取离`;
  } else {
    huaGong = "兑";
    antiHuaGong = "艮";
    seasonNote = `秋分后冬至前（${prevJieQiName}后）取兑`;
  }

  const xiantianHasHuaGong = xtTrigrams.includes(huaGong);
  const houtianHasHuaGong = htTrigrams.includes(huaGong);
  const xiantianHasAntiHuaGong = xtTrigrams.includes(antiHuaGong);
  const houtianHasAntiHuaGong = htTrigrams.includes(antiHuaGong);

  const yuanQiDesc =
    tianYuanQi === diYuanQi
      ? `年柱双${tianYuanQi}元气（反元气${antiYuanQi.join("/")}）`
      : `年干${tianYuanQi}元气、年支${diYuanQi}元气（反元气${antiYuanQi.join("/")}）`;

  const parts: string[] = [yuanQiDesc];
  if (xiantianHasYuanQi) parts.push("先天命卦得元气");
  if (xiantianHasAntiYuanQi) parts.push("先天见反元气");
  parts.push(`月令化工为${huaGong}（反化工${antiHuaGong}）`);
  if (xiantianHasHuaGong && houtianHasHuaGong) parts.push("先后天皆得化工");
  else if (xiantianHasHuaGong) parts.push("先天得化工");
  else if (houtianHasHuaGong) parts.push("后天正得化工");
  else parts.push("先后天未直逢化工");

  return {
    tianYuanQi,
    diYuanQi,
    antiYuanQi,
    xiantianHasYuanQi,
    xiantianHasAntiYuanQi,
    houtianHasYuanQi,
    houtianHasAntiYuanQi,
    huaGong,
    antiHuaGong,
    xiantianHasHuaGong,
    houtianHasHuaGong,
    xiantianHasAntiHuaGong,
    houtianHasAntiHuaGong,
    seasonNote,
    summary: parts.join("；") + "。",
  };
}

/** 构造先后天 12 步大运（阳爻 9 年，阴爻 6 年） */
function buildDecades(
  xiantian: HeluoHexagram,
  houtian: HeluoHexagram,
  birthYear: number,
): { decades: HeluoDecade[]; transitionAge: number; transitionYear: number } {
  const decades: HeluoDecade[] = [];
  let cursorAge = 1;
  let cursorYear = birthYear;

  const xtEntry = lookupHexagramByBits(xiantian.lines);
  for (let step = 1; step <= 6; step++) {
    const line = (((xiantian.yuantangLine - 1 + (step - 1)) % 6) + 1) as
      | 1
      | 2
      | 3
      | 4
      | 5
      | 6;
    const isYang = xiantian.lines[line - 1] === 1;
    const duration: 9 | 6 = isYang ? 9 : 6;
    const startAge = cursorAge;
    const endAge = cursorAge + duration - 1;
    const startYear = cursorYear;
    const endYear = cursorYear + duration - 1;
    const yao = xtEntry.lines[line];
    decades.push({
      phase: "xiantian",
      step,
      line,
      lineLabel: getLineLabel(line, xiantian.lines[line - 1]),
      isYang,
      duration,
      startAge,
      endAge,
      startYear,
      endYear,
      hexagramName: xiantian.name,
      yaoText: yao?.text,
      yaoImage: yao?.image,
    });
    cursorAge = endAge + 1;
    cursorYear = endYear + 1;
  }

  const transitionAge = cursorAge;
  const transitionYear = cursorYear;

  const htEntry = lookupHexagramByBits(houtian.lines);
  for (let step = 1; step <= 6; step++) {
    const line = (((houtian.yuantangLine - 1 + (step - 1)) % 6) + 1) as
      | 1
      | 2
      | 3
      | 4
      | 5
      | 6;
    const isYang = houtian.lines[line - 1] === 1;
    const duration: 9 | 6 = isYang ? 9 : 6;
    const startAge = cursorAge;
    const endAge = cursorAge + duration - 1;
    const startYear = cursorYear;
    const endYear = cursorYear + duration - 1;
    const yao = htEntry.lines[line];
    decades.push({
      phase: "houtian",
      step,
      line,
      lineLabel: getLineLabel(line, houtian.lines[line - 1]),
      isYang,
      duration,
      startAge,
      endAge,
      startYear,
      endYear,
      hexagramName: houtian.name,
      yaoText: yao?.text,
      yaoImage: yao?.image,
    });
    cursorAge = endAge + 1;
    cursorYear = endYear + 1;
  }

  return { decades, transitionAge, transitionYear };
}

/** 100% 确定性河洛理数排盘主入口 */
export function calculateHeluoChart(input: BirthInput): HeluoChart {
  const baziChart = calculateChart(input);
  const pillars = baziChart.pillars;
  const baziPillars = pillars.map((p) => p.ganzhi);

  const yearStem = pillars[0].stem;
  const yearBranch = pillars[0].branch;
  const monthBranch = pillars[1].branch;
  const hourBranch = pillars[3].branch;

  const isYangYear = YANG_STEMS.has(yearStem);
  const sexLabel: HeluoChart["sexLabel"] =
    input.sex === "male"
      ? isYangYear
        ? "阳男"
        : "阴男"
      : isYangYear
        ? "阳女"
        : "阴女";

  // 精确北京时间物理时刻，用于节气（化工、冬夏至）与立春定年
  const physicalSolar = parseBeijingStamp(baziChart.birthRange[0]);
  const physicalLunar = physicalSolar.getLunar();
  const prevJieQi = physicalLunar.getPrevJieQi(true);
  const prevJieQiName: string = prevJieQi ? prevJieQi.getName() : "立春";
  const isYinHalfYear =
    SUMMER_TO_AUTUMN.has(prevJieQiName) || AUTUMN_TO_WINTER.has(prevJieQiName);

  // 立春分年（与年柱一致）
  const solarYear: number = physicalSolar.getYear();
  const liChunOfSolarYear = Solar.fromYmd(solarYear, 2, 10)
    .getLunar()
    .getJieQiTable()["立春"];
  const birthYear =
    liChunOfSolarYear && physicalSolar.toYmdHms() < liChunOfSolarYear.toYmdHms()
      ? solarYear - 1
      : solarYear;

  const sanyuan = getSanYuan(birthYear);

  // 1. 四柱天干纳甲数 + 地支河图双数，按奇偶分列
  const oddItems: { char: string; value: number }[] = [];
  const evenItems: { char: string; value: number }[] = [];

  for (const p of pillars) {
    const sVal = STEM_NAJIA_NUM[p.stem];
    if (sVal % 2 === 1) oddItems.push({ char: p.stem, value: sVal });
    else evenItems.push({ char: p.stem, value: sVal });

    const [b1, b2] = BRANCH_HETU_NUMS[p.branch];
    if (b1 % 2 === 1) oddItems.push({ char: p.branch, value: b1 });
    else evenItems.push({ char: p.branch, value: b1 });
    if (b2 % 2 === 1) oddItems.push({ char: p.branch, value: b2 });
    else evenItems.push({ char: p.branch, value: b2 });
  }

  const tianSum = oddItems.reduce((acc, x) => acc + x.value, 0);
  const diSum = evenItems.reduce((acc, x) => acc + x.value, 0);

  const tianRed = reduceSum(tianSum, 25);
  const diRed = reduceSum(diSum, 30);

  let tianTrigram: HeluoTrigramName;
  let tianJigong: string | undefined;
  if (tianRed.digit === 5) {
    const jg = resolveFiveJigong(sanyuan, sexLabel);
    tianTrigram = jg.trigram;
    tianJigong = jg.reason;
  } else {
    tianTrigram = DIGIT_TO_TRIGRAM[tianRed.digit];
  }

  let diTrigram: HeluoTrigramName;
  let diJigong: string | undefined;
  if (diRed.digit === 5) {
    const jg = resolveFiveJigong(sanyuan, sexLabel);
    diTrigram = jg.trigram;
    diJigong = jg.reason;
  } else {
    diTrigram = DIGIT_TO_TRIGRAM[diRed.digit];
  }

  // 2. 阳男阴女天数在上、地数在下；阴男阳女地数在上、天数在下
  const tianOnTop = sexLabel === "阳男" || sexLabel === "阴女";
  const xtUpper = tianOnTop ? tianTrigram : diTrigram;
  const xtLower = tianOnTop ? diTrigram : tianTrigram;
  const xtEntry = lookupHexagramByTrigrams(xtUpper, xtLower);
  const xtLines = [...xtEntry.bits].map((c) => (c === "1" ? 1 : 0)) as [
    0 | 1,
    0 | 1,
    0 | 1,
    0 | 1,
    0 | 1,
    0 | 1,
  ];

  // 3. 定元堂爻
  const ytResolved = resolveYuantang(xtLines, hourBranch, input.sex, isYinHalfYear);
  const xtYtMeta = xtEntry.lines[ytResolved.line];
  const xiantian: HeluoHexagram = {
    id: xtEntry.id,
    name: xtEntry.name,
    shortName: xtEntry.shortName,
    upperTrigram: xtEntry.upperTrigram,
    lowerTrigram: xtEntry.lowerTrigram,
    lines: xtLines,
    yuantangLine: ytResolved.line,
    yuantangLabel: getLineLabel(ytResolved.line, xtLines[ytResolved.line - 1]),
    guaText: xtEntry.guaText,
    guaImage: xtEntry.guaImage,
    yuantangText: xtYtMeta?.text,
    yuantangImage: xtYtMeta?.image,
  };

  // 4. 变爻荡卦定后天命卦
  const { houtian, trace: houtianTrace } = deriveHoutianHexagram(
    xiantian,
    isYinHalfYear,
  );

  // 5. 元气与化工
  const qi = analyzeQi(
    yearStem,
    yearBranch,
    monthBranch,
    prevJieQiName,
    xiantian,
    houtian,
  );

  // 6. 先后天 12 步大运
  const { decades, transitionAge, transitionYear } = buildDecades(
    xiantian,
    houtian,
    birthYear,
  );

  return {
    input,
    solarDate: baziChart.solarDate,
    lunarDate: baziChart.lunarDate,
    birthYear,
    baziPillars,
    sexLabel,
    sanyuan,
    numbers: {
      oddItems,
      evenItems,
      tianSum,
      diSum,
      tianRemainder: tianRed.remainder,
      diRemainder: diRed.remainder,
      tianDigit: tianRed.digit,
      diDigit: diRed.digit,
      ...(tianJigong ? { tianJigong } : {}),
      ...(diJigong ? { diJigong } : {}),
      tianTrigram,
      diTrigram,
    },
    xiantian,
    houtian,
    transitionAge,
    transitionYear,
    qi,
    decades,
    yuantangTrace: ytResolved.trace,
    houtianTrace,
    warnings: baziChart.warnings.length ? baziChart.warnings : undefined,
    audit: {
      engineVersion: HELUO_ENGINE_VERSION,
      aiUsed: false,
    },
  };
}
