import type { BirthInput } from "../bazi/types";

export const HELUO_ENGINE_VERSION = "buxinge-heluo/0.1.0";
export const HELUO_PROTOCOL_VERSION = "heluo-grounded-reading/2.0.0";

export type HeluoTrigramName = "乾" | "坤" | "震" | "巽" | "坎" | "离" | "艮" | "兑";

export type HeluoHexagram = {
  id?: number;
  name: string; // 如 "天地否"、"地火明夷"
  shortName: string; // 如 "否"、"明夷"
  upperTrigram: HeluoTrigramName;
  lowerTrigram: HeluoTrigramName;
  lines: [0 | 1, 0 | 1, 0 | 1, 0 | 1, 0 | 1, 0 | 1]; // 初爻..上爻 (0=阴, 1=阳)
  yuantangLine: 1 | 2 | 3 | 4 | 5 | 6;
  yuantangLabel: string; // 如 "九五"、"六二"
  guaText?: string; // 卦辞原文
  guaImage?: string; // 大象传原文
  yuantangText?: string; // 元堂爻辞原文
  yuantangImage?: string; // 元堂小象原文
};

export type HeluoDecade = {
  phase: "xiantian" | "houtian";
  step: number; // 1..6
  line: 1 | 2 | 3 | 4 | 5 | 6;
  lineLabel: string; // 如 "九四"、"六二"
  isYang: boolean;
  duration: 9 | 6;
  startAge: number; // 虚岁
  endAge: number;
  startYear: number; // 公历年
  endYear: number;
  hexagramName: string;
  yaoText?: string; // 对应《周易》爻辞原文
  yaoImage?: string; // 对应《象》传原文
};

export type HeluoAnnualHexagram = {
  year: number;
  yearGanzhi: string;
  virtualAge: number;
  phase: "xiantian" | "houtian";
  decadeStep: number;
  decadeLine: 1 | 2 | 3 | 4 | 5 | 6;
  changedLine: 1 | 2 | 3 | 4 | 5 | 6;
  unchangedFirstYangYear?: boolean; // 阳爻大运第1年遇阳年不变标记
  hexagramName: string;
  shortName?: string;
  upperTrigram: HeluoTrigramName;
  lowerTrigram: HeluoTrigramName;
  lines: [0 | 1, 0 | 1, 0 | 1, 0 | 1, 0 | 1, 0 | 1];
  guaText?: string;
  yaoText?: string;
  yaoImage?: string;
};

export type HeluoQiAnalysis = {
  tianYuanQi: HeluoTrigramName; // 年干元气
  diYuanQi: HeluoTrigramName;   // 年支元气
  antiYuanQi: HeluoTrigramName[]; // 反元气
  xiantianHasYuanQi: boolean;
  xiantianHasAntiYuanQi: boolean;
  houtianHasYuanQi?: boolean;
  houtianHasAntiYuanQi?: boolean;
  huaGong: HeluoTrigramName; // 月令化工
  antiHuaGong: HeluoTrigramName; // 反化工
  xiantianHasHuaGong: boolean;
  houtianHasHuaGong: boolean;
  xiantianHasAntiHuaGong?: boolean;
  houtianHasAntiHuaGong?: boolean;
  seasonNote?: string;
  summary: string;
};

export type HeluoYuantangTrace = {
  hourBranch: string;
  hourPolarity: "阳时" | "阴时";
  samePolarityLines: number[];
  otherPolarityLines: number[];
  ruleName: string;
  sequence: { branch: string; line: number; isTarget: boolean }[];
};

export type HeluoHoutianTrace = {
  isSpecialNoSwap: boolean; // 坎/屯/蹇元堂在五爻且生于阴月只变爻不互换
  specialReason?: string;
  flippedBits: [0 | 1, 0 | 1, 0 | 1, 0 | 1, 0 | 1, 0 | 1];
};

export type HeluoChart = {
  input: BirthInput;
  solarDate: string;
  lunarDate: string;
  birthYear: number;
  baziPillars: string[]; // [年, 月, 日, 时]
  sexLabel: "阳男" | "阴男" | "阳女" | "阴女";
  sanyuan: "上元" | "中元" | "下元";
  numbers: {
    oddItems: { char: string; value: number }[];
    evenItems: { char: string; value: number }[];
    tianSum: number;
    diSum: number;
    tianRemainder: number;
    diRemainder: number;
    tianDigit: number;
    diDigit: number;
    tianJigong?: string;
    diJigong?: string;
    tianTrigram: HeluoTrigramName;
    diTrigram: HeluoTrigramName;
  };
  xiantian: HeluoHexagram;
  houtian: HeluoHexagram;
  transitionAge: number; // 先天转后天虚岁（如 46）
  transitionYear: number; // 先天转后天公历年（如 2027）
  qi: HeluoQiAnalysis;
  decades: HeluoDecade[]; // 先天 6 运 + 后天 6 运 = 12 步
  yuantangTrace?: HeluoYuantangTrace;
  houtianTrace?: HeluoHoutianTrace;
  warnings?: string[];
  audit: {
    engineVersion: string;
    aiUsed: false;
  };
};

export type HeluoReadingScope = "overview" | "annual" | "question";

export type HeluoKnowledgeItem = {
  id: string;
  category: "起卦" | "元堂" | "运程" | "气数" | "特例";
  title: string;
  classical: string;
  plain: string;
  actionRule: string;
  appliesReason?: string;
};

export type HeluoReading = {
  protocol: string;
  scope: HeluoReadingScope;
  headline: string;
  verdict: string;
  xiantianSummary: string;
  houtianSummary: string;
  transitionNote: string;
  qiNote: string;
  sections: {
    domain: string;
    tendency: "support" | "pressure" | "change" | "mixed" | "unclear";
    title: string;
    summary: string;
    action: string;
    hexagramRefs: string[];
  }[];
  decadeGrades?: {
    phase: "xiantian" | "houtian";
    step: number;
    lineLabel: string;
    span: string;
    grade: "A+" | "A" | "B" | "C";
    note: string;
  }[];
  annualFocus?: {
    year: number;
    hexagramName: string;
    level: "best" | "good" | "mixed" | "pressure" | "danger";
    summary: string;
    opportunity: string;
    caution: string;
  }[];
  classicQuotes: {
    source: string;
    quote: string;
    plain: string;
  }[];
  nextSteps: string[];
};
