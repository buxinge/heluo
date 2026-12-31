import { Solar } from "lunar-javascript";
import { lookupHexagramByBits, YANG_STEMS } from "./tables";
import type { HeluoAnnualHexagram, HeluoChart, HeluoDecade } from "./types";

/** 当前北京时间年份（用于默认流年定位） */
export function currentHeluoYear(): number {
  const bj = new Date(Date.now() + 8 * 3600_000);
  return bj.getUTCFullYear();
}



/** 公历年对应干支（以该年年中取干支，等价立春后该流年干支） */
export function yearGanzhi(year: number): string {
  return Solar.fromYmd(year, 6, 1).getLunar().getYearInGanZhiExact();
}

function flipBit(
  lines: readonly (0 | 1)[],
  line: 1 | 2 | 3 | 4 | 5 | 6,
): [0 | 1, 0 | 1, 0 | 1, 0 | 1, 0 | 1, 0 | 1] {
  const next = [...lines] as [0 | 1, 0 | 1, 0 | 1, 0 | 1, 0 | 1, 0 | 1];
  next[line - 1] = next[line - 1] === 1 ? 0 : 1;
  return next;
}

function responseLine(line: 1 | 2 | 3 | 4 | 5 | 6): 1 | 2 | 3 | 4 | 5 | 6 {
  return (line <= 3 ? line + 3 : line - 3) as 1 | 2 | 3 | 4 | 5 | 6;
}

/** 定位某公历年所属大运（若超出第 12 运则循环回后天运延续，防止长寿溢出） */
export function findDecadeForYear(
  chart: HeluoChart,
  year: number,
): { decade: HeluoDecade; offsetInDecade: number; virtualAge: number } {
  const virtualAge = year - chart.birthYear + 1;
  if (virtualAge < 1) {
    throw Error(`${year} 年早于出生年份（${chart.birthYear} 年），无流年卦。`);
  }
  const direct = chart.decades.find(
    (d) => year >= d.startYear && year <= d.endYear,
  );
  if (direct) {
    return { decade: direct, offsetInDecade: year - direct.startYear, virtualAge };
  }
  // 超过 12 步大运时，按后天六运循环续排
  const htDecades = chart.decades.filter((d) => d.phase === "houtian");
  const lastEnd = chart.decades[chart.decades.length - 1].endYear;
  const htSpan = htDecades.reduce((acc, d) => acc + d.duration, 0);
  let rem = (year - lastEnd - 1) % htSpan;
  for (const d of htDecades) {
    if (rem < d.duration) {
      return { decade: d, offsetInDecade: rem, virtualAge };
    }
    rem -= d.duration;
  }
  return { decade: htDecades[0], offsetInDecade: 0, virtualAge };
}

/**
 * 计算单年河洛流年变卦（100% 确定性）：
 * - 阳爻大运（9 年）：
 *   第 1 年：遇阳年不变，遇阴年变大运爻；
 *   第 2 年：以第 1 年卦为基，变大运爻之应爻；
 *   第 3 年：以第 2 年卦为基，再变大运爻；
 *   第 4–9 年：以第 3 年卦为基，自初爻(1)至上爻(6)逐年变一爻（非累计）。
 * - 阴爻大运（6 年）：
 *   自大运爻起，逐年向上变一爻（基于大运本卦，非累计），共 6 年。
 */
export function calculateAnnualHexagram(
  chart: HeluoChart,
  year: number,
): HeluoAnnualHexagram {
  const { decade, offsetInDecade, virtualAge } = findDecadeForYear(chart, year);
  const baseHex = decade.phase === "xiantian" ? chart.xiantian : chart.houtian;
  const baseLines = baseHex.lines;
  const gz = yearGanzhi(year);

  let resultLines: [0 | 1, 0 | 1, 0 | 1, 0 | 1, 0 | 1, 0 | 1];
  let changedLine: 1 | 2 | 3 | 4 | 5 | 6;
  let unchangedFirstYangYear = false;

  if (decade.isYang) {
    // 阳爻大运 9 年：先算出第 1、2、3 年卦
    const firstYearGz = yearGanzhi(decade.startYear);
    const firstYearIsYang = YANG_STEMS.has(firstYearGz[0]);
    const y1Lines = firstYearIsYang
      ? ([...baseLines] as [0 | 1, 0 | 1, 0 | 1, 0 | 1, 0 | 1, 0 | 1])
      : flipBit(baseLines, decade.line);
    const resp = responseLine(decade.line);
    const y2Lines = flipBit(y1Lines, resp);
    const y3Lines = flipBit(y2Lines, decade.line);

    if (offsetInDecade === 0) {
      resultLines = y1Lines;
      changedLine = decade.line;
      unchangedFirstYangYear = firstYearIsYang;
    } else if (offsetInDecade === 1) {
      resultLines = y2Lines;
      changedLine = resp;
    } else if (offsetInDecade === 2) {
      resultLines = y3Lines;
      changedLine = decade.line;
    } else {
      // offsetInDecade = 3..8 → 分别变初爻(1)..上爻(6)
      const lineToFlip = (offsetInDecade - 2) as 1 | 2 | 3 | 4 | 5 | 6;
      resultLines = flipBit(y3Lines, lineToFlip);
      changedLine = lineToFlip;
    }
  } else {
    // 阴爻大运 6 年：自大运爻起逐年向上变一爻（基于大运本卦）
    changedLine = (((decade.line - 1 + offsetInDecade) % 6) + 1) as
      | 1
      | 2
      | 3
      | 4
      | 5
      | 6;
    resultLines = flipBit(baseLines, changedLine);
  }

  const entry = lookupHexagramByBits(resultLines);
  const yao = entry.lines[changedLine];

  return {
    year,
    yearGanzhi: gz,
    virtualAge,
    phase: decade.phase,
    decadeStep: decade.step,
    decadeLine: decade.line,
    changedLine,
    ...(unchangedFirstYangYear ? { unchangedFirstYangYear: true } : {}),
    hexagramName: entry.name,
    shortName: entry.shortName,
    upperTrigram: entry.upperTrigram,
    lowerTrigram: entry.lowerTrigram,
    lines: resultLines,
    guaText: entry.guaText,
    yaoText: yao?.text,
    yaoImage: yao?.image,
  };
}

/** 批量计算多年流年卦（自动裁剪早于出生年的年份） */
export function calculateAnnualRange(
  chart: HeluoChart,
  fromYear: number,
  toYear: number,
): HeluoAnnualHexagram[] {
  const start = Math.max(chart.birthYear, fromYear);
  const out: HeluoAnnualHexagram[] = [];
  for (let y = start; y <= toYear; y++) {
    out.push(calculateAnnualHexagram(chart, y));
  }
  return out;
}
