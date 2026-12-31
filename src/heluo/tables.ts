import hexagramsRaw from "../zhouyi/hexagrams.json";
import canonicalRaw from "../zhouyi/canonical.json";
import type { HeluoTrigramName } from "./types";

/** 天干后天纳甲数（《河洛理数》通本） */
export const STEM_NAJIA_NUM: Record<string, number> = {
  甲: 6,
  乙: 2,
  丙: 8,
  丁: 7,
  戊: 1,
  己: 9,
  庚: 3,
  辛: 4,
  壬: 6,
  癸: 2,
};

/** 地支河图双数（每支一奇一偶） */
export const BRANCH_HETU_NUMS: Record<string, [number, number]> = {
  亥: [1, 6],
  子: [1, 6],
  寅: [3, 8],
  卯: [3, 8],
  巳: [2, 7],
  午: [2, 7],
  申: [4, 9],
  酉: [4, 9],
  辰: [5, 10],
  戌: [5, 10],
  丑: [5, 10],
  未: [5, 10],
};

export const YANG_STEMS = new Set(["甲", "丙", "戊", "庚", "壬"]);
export const YANG_HOURS = ["子", "丑", "寅", "卯", "辰", "巳"] as const;
export const YIN_HOURS = ["午", "未", "申", "酉", "戌", "亥"] as const;
export const SEASON_EARTH_BRANCHES = new Set(["辰", "未", "戌", "丑"]);

/** 后天八卦数 → 卦名（1坎 2坤 3震 4巽 6乾 7兑 8艮 9离） */
export const DIGIT_TO_TRIGRAM: Record<number, HeluoTrigramName> = {
  1: "坎",
  2: "坤",
  3: "震",
  4: "巽",
  6: "乾",
  7: "兑",
  8: "艮",
  9: "离",
};

/** 八卦三爻编码（自初爻至上爻：0=阴，1=阳） */
export const TRIGRAM_BITS: Record<HeluoTrigramName, [0 | 1, 0 | 1, 0 | 1]> = {
  乾: [1, 1, 1],
  坤: [0, 0, 0],
  震: [1, 0, 0],
  巽: [0, 1, 1],
  坎: [0, 1, 0],
  离: [1, 0, 1],
  艮: [0, 0, 1],
  兑: [1, 1, 0],
};

export const BITS_TO_TRIGRAM: Record<string, HeluoTrigramName> = Object.fromEntries(
  (Object.entries(TRIGRAM_BITS) as [HeluoTrigramName, [0 | 1, 0 | 1, 0 | 1]][]).map(
    ([name, bits]) => [bits.join(""), name],
  ),
) as Record<string, HeluoTrigramName>;

export type TrigramMeta = {
  name: HeluoTrigramName;
  nature: string;
  element: string;
  direction: string;
  archetype: string;
  career: string;
};

export const TRIGRAM_META: Record<HeluoTrigramName, TrigramMeta> = {
  乾: { name: "乾", nature: "天", element: "金", direction: "西北", archetype: "刚健主导、格局高远、重原则与担当", career: "管理统筹、金融资本、战略决策、公职核心" },
  坤: { name: "坤", nature: "地", element: "土", direction: "西南", archetype: "厚德承载、稳健包容、重落地与长期积累", career: "运营支撑、地产基建、医疗民生、资源整合" },
  震: { name: "震", nature: "雷", element: "木", direction: "正东", archetype: "雷厉风行、破局开新、行动力与爆发力强", career: "创业开拓、前沿科技、市场攻坚、媒体传播" },
  巽: { name: "巽", nature: "风", element: "木", direction: "东南", archetype: "顺势渗透、灵动善变、重沟通与信息整合", career: "咨询策划、贸易流通、内容营销、跨界协作" },
  坎: { name: "坎", nature: "水", element: "水", direction: "正北", archetype: "深谋远虑、抗压耐寒、擅长在险局中找生路", career: "研究分析、风控审计、航运物流、深度技术" },
  离: { name: "离", nature: "火", element: "火", direction: "正南", archetype: "明察秋毫、重视名声、审美与表达俱佳", career: "文化创意、教育培训、品牌公关、光电能源" },
  艮: { name: "艮", nature: "山", element: "土", direction: "东北", archetype: "笃实沉稳、知止善守、重边界与专注深耕", career: "专业匠人、法务合规、资产沉淀、独立顾问" },
  兑: { name: "兑", nature: "泽", element: "金", direction: "正西", archetype: "喜悦通达、长于言辞、人脉与变现能力突出", career: "商务谈判、销售变现、艺术演艺、消费服务" },
};

/** 年干天元气（与后天纳甲数同源） */
export const STEM_YUANQI: Record<string, HeluoTrigramName> = {
  甲: "乾",
  乙: "坤",
  丙: "艮",
  丁: "兑",
  戊: "坎",
  己: "离",
  庚: "震",
  辛: "巽",
  壬: "乾",
  癸: "坤",
};

/** 年支地元气（后天八卦十二支方位） */
export const BRANCH_YUANQI: Record<string, HeluoTrigramName> = {
  子: "坎",
  丑: "艮",
  寅: "艮",
  卯: "震",
  辰: "巽",
  巳: "巽",
  午: "离",
  未: "坤",
  申: "坤",
  酉: "兑",
  戌: "乾",
  亥: "乾",
};

/** 错卦对冲表（用于反元气与反化工） */
export const OPPOSITE_TRIGRAM: Record<HeluoTrigramName, HeluoTrigramName> = {
  乾: "坤",
  坤: "乾",
  坎: "离",
  离: "坎",
  震: "巽",
  巽: "震",
  艮: "兑",
  兑: "艮",
};

/** 季月（辰未戌丑）反化工：气前坤反乾，气后艮反兑 */
export const JIYUE_ANTI_HUAGONG: Record<"坤" | "艮", HeluoTrigramName> = {
  坤: "乾",
  艮: "兑",
};

/** 三元判定（60 年一元，180 年三元循环：1864-1923 上元，1924-1983 中元，1984-2043 下元，2044-2103 上元） */
export function getSanYuan(baziYear: number): "上元" | "中元" | "下元" {
  const offset = (((baziYear - 1864) % 180) + 180) % 180;
  if (offset < 60) return "上元";
  if (offset < 120) return "中元";
  return "下元";
}

/** 五数寄宫表 */
export function resolveFiveJigong(
  sanyuan: "上元" | "中元" | "下元",
  sexLabel: "阳男" | "阴男" | "阳女" | "阴女",
): { trigram: HeluoTrigramName; reason: string } {
  const isMale = sexLabel === "阳男" || sexLabel === "阴男";
  if (sanyuan === "上元") {
    const trigram: HeluoTrigramName = isMale ? "艮" : "坤";
    return { trigram, reason: `上元逢五寄宫：${isMale ? "男寄艮(8)" : "女寄坤(2)"}` };
  }
  if (sanyuan === "中元") {
    const trigram: HeluoTrigramName =
      sexLabel === "阳男" || sexLabel === "阴女" ? "艮" : "坤";
    return { trigram, reason: `中元逢五寄宫：${sexLabel}寄${trigram}` };
  }
  const trigram: HeluoTrigramName = isMale ? "离" : "兑";
  return { trigram, reason: `下元逢五寄宫：${isMale ? "男寄离(9)" : "女寄兑(7)"}` };
}

/** 爻名（初九/初六 .. 上九/上六） */
export function getLineLabel(line: 1 | 2 | 3 | 4 | 5 | 6, bit: 0 | 1): string {
  const num = bit === 1 ? "九" : "六";
  if (line === 1) return `初${num}`;
  if (line === 6) return `上${num}`;
  const pos = ["", "初", "二", "三", "四", "五", "上"][line];
  return `${num}${pos}`;
}

export type ZhouyiHexagramEntry = {
  id: number;
  name: string;
  shortName: string;
  bits: string;
  upperTrigram: HeluoTrigramName;
  lowerTrigram: HeluoTrigramName;
  guaText: string;
  guaImage: string;
  lines: Record<number, { label: string; text: string; image: string }>;
};

type RawHex = { id: number; name: string; bits: string };
type RawCanonical = {
  id: string;
  hexagramId: number;
  line: number;
  label: string;
  kind: string;
  text: string;
  image: string;
};

const canonicalByHex = new Map<number, RawCanonical[]>();
for (const entry of canonicalRaw as RawCanonical[]) {
  const list = canonicalByHex.get(entry.hexagramId) ?? [];
  list.push(entry);
  canonicalByHex.set(entry.hexagramId, list);
}

function extractShortName(fullName: string, guaText: string): string {
  const colonIdx = guaText.indexOf("：");
  if (colonIdx > 0 && colonIdx <= 3) return guaText.slice(0, colonIdx);
  if (fullName.includes("为")) return fullName[0];
  return fullName.slice(2) || fullName;
}

export const HEXAGRAMS_BY_BITS = new Map<string, ZhouyiHexagramEntry>();
export const HEXAGRAMS_BY_NAME = new Map<string, ZhouyiHexagramEntry>();

for (const raw of hexagramsRaw as RawHex[]) {
  const canon = canonicalByHex.get(raw.id) ?? [];
  const gua = canon.find((c) => c.line === 0);
  const guaText = gua?.text ?? "";
  const guaImage = gua?.image ?? "";
  const linesMap: Record<number, { label: string; text: string; image: string }> = {};
  for (const c of canon) {
    if (c.line >= 1 && c.line <= 6) {
      linesMap[c.line] = { label: c.label, text: c.text, image: c.image };
    }
  }
  const lowerBits = raw.bits.slice(0, 3);
  const upperBits = raw.bits.slice(3, 6);
  const entry: ZhouyiHexagramEntry = {
    id: raw.id,
    name: raw.name,
    shortName: extractShortName(raw.name, guaText),
    bits: raw.bits,
    lowerTrigram: BITS_TO_TRIGRAM[lowerBits],
    upperTrigram: BITS_TO_TRIGRAM[upperBits],
    guaText,
    guaImage,
    lines: linesMap,
  };
  HEXAGRAMS_BY_BITS.set(raw.bits, entry);
  HEXAGRAMS_BY_NAME.set(raw.name, entry);
}

export function lookupHexagramByBits(
  lines: readonly (0 | 1)[],
): ZhouyiHexagramEntry {
  const key = lines.join("");
  const found = HEXAGRAMS_BY_BITS.get(key);
  if (!found) throw Error(`未找到对应六十四卦：${key}`);
  return found;
}

export function lookupHexagramByTrigrams(
  upper: HeluoTrigramName,
  lower: HeluoTrigramName,
): ZhouyiHexagramEntry {
  const bits = [...TRIGRAM_BITS[lower], ...TRIGRAM_BITS[upper]];
  return lookupHexagramByBits(bits);
}

/** 坎/屯/蹇三卦：元堂在五爻且生于阴月时，只变爻不互换上下卦 */
export const NO_SWAP_SPECIAL_HEXAGRAMS = new Set(["坎为水", "水雷屯", "水山蹇"]);
