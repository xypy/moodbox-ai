export type Gender = "female" | "male" | "nonbinary" | "unknown";

export type MatchMode = "heart" | "healing" | "buddy" | "startup";

export type SourceFile = {
  path: string;
  content: string;
};

export type IdentityInput = {
  nickname: string;
  avatarUrl?: string;
  gender: Gender;
  privacyAccepted: boolean;
};

export type Identity = {
  nickname: string;
  avatarUrl: string;
  gender: Gender;
  anonymousId: string;
  sessionId: string;
  uploadToken: string;
  createdAt: string;
};

export type MoodReport = {
  moodWeather: string;
  mbti: string;
  energyValue: number;
  socialBattery: number;
  understoodNeed: number;
  pressureCloud: number;
  actionEnergy: number;
  personalitySymbol: string;
  emotionBeautyCard: string;
  todayAdvice: string[];
  notToday: string[];
  relationshipNeeds: string;
  tags: string[];
  sourceHighlights: string[];
  trend: Array<{ label: string; energy: number; pressure: number; social: number }>;
  createdAt: string;
};

export type RoleProfile = {
  anonymousId: string;
  personaName: string;
  personaSymbol: string;
  connectionRole: string;
  socialMode: string;
  agentInstruction: string;
  keywords: string[];
  strengths: string[];
  supportNeeds: string[];
};

export type Candidate = {
  id: string;
  anonymousId: string;
  nickname: string;
  gender: Gender;
  persona: string;
  tags: string[];
  moodWeather: string;
  energyValue: number;
  socialBattery: number;
  understoodNeed: number;
  pressureCloud: number;
  actionEnergy: number;
  careCapacity: number;
  spark: number;
  structurePower: number;
};

export type MatchResult = {
  mode: MatchMode;
  partner: Candidate;
  indices: {
    heart: number;
    healing: number;
    buddy: number;
    startup: number;
    danger: number;
  };
  matchRule: string;
  reasons: string[];
  duoReport: string;
  firstMessage: string;
  publicSummary: string;
};

export type EventParticipant = {
  anonymousId: string;
  nickname: string;
  report: MoodReport;
  public: boolean;
  match?: MatchResult;
};

export type EventDashboard = {
  participantCount: number;
  publicParticipantCount: number;
  emotionWeatherDistribution: Array<{ weather: string; count: number }>;
  safeSpotlights: string[];
  publicMatches: Array<{ anonymousId: string; partnerId: string; mode: MatchMode; summary: string }>;
};

const DEFAULT_AVATAR =
  "https://images.unsplash.com/photo-1527980965255-d3b416303d12?q=80&w=256&auto=format&fit=crop";

export const TARGET_DIRECTORY_RULE = "AI内容获客资产库";

const pressureWords = ["焦虑", "压力", "崩溃", "急", "累", "不安", "迷茫", "困惑", "催"];
const positiveWords = ["期待", "真诚", "清晰", "热爱", "开心", "稳定", "温柔", "顺滑", "相信"];
const actionWords = ["执行", "推进", "复盘", "计划", "任务", "跑通", "整理", "完成", "开发"];
const connectionWords = ["被理解", "陪伴", "连接", "关系", "沟通", "朋友", "搭子", "心动"];
const abstractWords = ["方向", "价值", "系统", "复杂", "思考", "框架", "意义", "产品"];
const feelingWords = ["情绪", "感受", "真诚", "喜欢", "需要", "温柔", "理解", "心动"];

export const sampleMarkdownFiles: SourceFile[] = [
  {
    path: "/Users/demo/AI内容获客资产库/01-选题复盘.md",
    content: `# 选题复盘

今天我一直在整理用户反馈，压力有一点高，但也更清楚自己想做什么。
我希望内容不要只是技巧，而是真的能让人感觉被理解。
适合先跑通一个小任务，再判断方向是不是值得继续推进。`,
  },
  {
    path: "/Users/demo/AI内容获客资产库/02-口播脚本.md",
    content: `# 口播脚本

我最近更想表达真实的经验，也想把复杂的东西讲得更温柔。
如果有人能一起复盘、一起做项目，我的行动能量会更稳定。`,
  },
  {
    path: "/Users/demo/AI内容获客资产库/poster.png",
    content: "ignored",
  },
];

export const sampleCandidates: Candidate[] = [
  {
    id: "c-aurora",
    anonymousId: "MBX-AURORA",
    nickname: "晨光整理者",
    gender: "male",
    persona: "高能执行型创业搭子",
    tags: ["执行", "复盘", "结构化"],
    moodWeather: "晴间多云",
    energyValue: 82,
    socialBattery: 70,
    understoodNeed: 52,
    pressureCloud: 34,
    actionEnergy: 88,
    careCapacity: 68,
    spark: 74,
    structurePower: 92,
  },
  {
    id: "c-luna",
    anonymousId: "MBX-LUNA",
    nickname: "月光倾听者",
    gender: "female",
    persona: "温柔稳定型情绪陪伴",
    tags: ["倾听", "治愈", "稳定"],
    moodWeather: "小雨转晴",
    energyValue: 61,
    socialBattery: 86,
    understoodNeed: 44,
    pressureCloud: 28,
    actionEnergy: 55,
    careCapacity: 94,
    spark: 65,
    structurePower: 58,
  },
  {
    id: "c-spark",
    anonymousId: "MBX-SPARK",
    nickname: "火花冒险家",
    gender: "male",
    persona: "高心动高创意型连接对象",
    tags: ["脑洞", "表达", "心动"],
    moodWeather: "晴朗有风",
    energyValue: 78,
    socialBattery: 83,
    understoodNeed: 49,
    pressureCloud: 42,
    actionEnergy: 72,
    careCapacity: 64,
    spark: 94,
    structurePower: 61,
  },
  {
    id: "c-river",
    anonymousId: "MBX-RIVER",
    nickname: "河岸合伙人",
    gender: "nonbinary",
    persona: "低压陪跑型生活搭子",
    tags: ["陪跑", "生活", "边界"],
    moodWeather: "微风",
    energyValue: 66,
    socialBattery: 76,
    understoodNeed: 57,
    pressureCloud: 24,
    actionEnergy: 63,
    careCapacity: 82,
    spark: 59,
    structurePower: 74,
  },
];

export function createIdentity(
  input: IdentityInput,
  options: { now?: Date; random?: () => number } = {}
): Identity {
  if (!input.privacyAccepted) {
    throw new Error("需要先阅读并同意隐私说明，才能创建 MoodBox 身份。");
  }

  const now = options.now ?? new Date();
  const random = options.random ?? Math.random;
  const nickname = input.nickname.trim() || "MoodBox 用户";
  const code = tokenFromRandom(random, 6).toUpperCase();
  const sessionToken = tokenFromRandom(random, 12).toLowerCase();
  const uploadToken = tokenFromRandom(random, 18).toLowerCase();

  return {
    nickname,
    avatarUrl: input.avatarUrl?.trim() || DEFAULT_AVATAR,
    gender: input.gender,
    anonymousId: `MBX-${code}`,
    sessionId: `sess_${now.getTime().toString(36)}_${sessionToken}`,
    uploadToken: `up_${uploadToken}`,
    createdAt: now.toISOString(),
  };
}

export function buildAgentCommand(
  identity: Identity,
  options: {
    packageName?: string;
    repoUrl?: string;
    uploadUrl?: string;
  } = {}
) {
  const encodedRule = encodeRule(TARGET_DIRECTORY_RULE);
  const packageName = options.packageName || "github:xypy/moodbox-agent";
  const repoUrl = options.repoUrl || "https://github.com/xypy/moodbox-agent";
  const uploadUrl =
    options.uploadUrl ||
    process.env.NEXT_PUBLIC_MOODBOX_AGENT_UPLOAD_URL ||
    "https://moodbox-ai.vercel.app/api/agent/upload";
  const params = [
    "npx --yes",
    packageName,
    `--repo ${repoUrl}`,
    `--session-id ${identity.sessionId}`,
    `--upload-token ${identity.uploadToken}`,
    `--target-rule ${encodedRule}`,
    `--upload-url ${uploadUrl}`,
  ];

  return params.join(" ");
}

export function filterMarkdownFiles(files: SourceFile[], targetDirectory = TARGET_DIRECTORY_RULE) {
  const normalizedTarget = normalizePathPart(targetDirectory);

  return files
    .filter((file) => /\.(md|mdx)$/i.test(file.path))
    .filter((file) => normalizePathPart(file.path).includes(normalizedTarget))
    .sort((a, b) => a.path.localeCompare(b.path));
}

export function analyzeMoodFromMarkdown(markdown: string): MoodReport {
  const text = cleanupMarkdown(markdown);
  const pressure = countHits(text, pressureWords);
  const positive = countHits(text, positiveWords);
  const action = countHits(text, actionWords);
  const connection = countHits(text, connectionWords);
  const abstract = countHits(text, abstractWords);
  const feeling = countHits(text, feelingWords);
  const lengthSignal = Math.min(10, Math.floor(text.length / 90));

  const pressureCloud = clamp(34 + pressure * 8 + questionCount(text) * 2 - positive * 2);
  const energyValue = clamp(58 + positive * 5 + action * 4 + lengthSignal - pressure * 3);
  const socialBattery = clamp(56 + connection * 5 + positive * 2 - pressure * 4);
  const understoodNeed = clamp(46 + connection * 9 + pressure * 5 + (text.includes("被理解") ? 12 : 0));
  const actionEnergy = clamp(50 + action * 8 + positive * 2 - pressure * 2);
  const mbti = [
    socialBattery >= 68 ? "E" : "I",
    abstract >= 2 ? "N" : "S",
    feeling >= 2 || understoodNeed > 68 ? "F" : "T",
    actionEnergy >= 62 ? "J" : "P",
  ].join("");

  const moodWeather = chooseWeather({ pressureCloud, energyValue, positive });
  const personalitySymbol = choosePersonalitySymbol({ actionEnergy, understoodNeed, socialBattery });
  const sourceHighlights = pickHighlights(text);

  return {
    moodWeather,
    mbti,
    energyValue,
    socialBattery,
    understoodNeed,
    pressureCloud,
    actionEnergy,
    personalitySymbol,
    emotionBeautyCard: buildBeautyCard({ actionEnergy, understoodNeed, pressureCloud }),
    todayAdvice: buildAdvice({ actionEnergy, pressureCloud, understoodNeed }),
    notToday: buildNotToday({ pressureCloud, socialBattery }),
    relationshipNeeds:
      understoodNeed > 70
        ? "需要一个先接住情绪、再一起拆任务的人。"
        : "适合轻量连接，从一个明确的小任务或共同兴趣开始。",
    tags: buildTags({ pressureCloud, actionEnergy, socialBattery, understoodNeed }),
    sourceHighlights,
    trend: buildTrend({ energyValue, pressureCloud, socialBattery }),
    createdAt: new Date().toISOString(),
  };
}

export function findBestMatch(input: {
  identity: Identity;
  report: MoodReport;
  mode: MatchMode;
  boundaries: { acceptSameGender: boolean; acceptOppositeGender: boolean };
  candidates?: Candidate[];
  beautify?: boolean;
}): MatchResult {
  const candidates = (input.candidates ?? sampleCandidates).filter((candidate) =>
    acceptsCandidate(input.identity.gender, candidate.gender, input.boundaries)
  );

  if (candidates.length === 0) {
    throw new Error("当前匹配边界下没有可匹配对象，请至少打开一种匹配边界。");
  }

  const ranked = candidates
    .map((candidate) => ({
      candidate,
      indices: scoreCandidate(input.report, candidate),
    }))
    .sort((a, b) => b.indices[input.mode] - a.indices[input.mode]);

  const best = ranked[0];
  const modeLabel = matchModeLabel(input.mode);
  const matchRule = buildMatchRule(input.mode);
  const reasons = buildMatchReasons(input.report, best.candidate, input.mode);
  const duoReport = input.beautify
    ? `你们的 ${modeLabel} 像一张被调亮的合照：一个负责把感受说清楚，一个负责把事情往前推。适合先一起完成一个小任务，再决定要不要靠近更多。`
    : `你们的 ${modeLabel} 有明确互补：${best.candidate.persona} 能补上你当前最需要的节奏。适合先一起做一个小任务，不适合一上来聊长期规划。`;

  return {
    mode: input.mode,
    partner: best.candidate,
    indices: best.indices,
    matchRule,
    reasons,
    duoReport,
    firstMessage: `可以从一个很小的问题开始：我今天想推进一件事，你愿意陪我一起拆 15 分钟吗？`,
    publicSummary: `${input.identity.anonymousId} × ${best.candidate.anonymousId}：${modeLabel}指数 ${best.indices[input.mode]}`,
  };
}

export function buildRoleProfile(input: { identity: Identity; report: MoodReport }): RoleProfile {
  const { identity, report } = input;
  const highPressure = report.pressureCloud > 66;
  const highAction = report.actionEnergy > 68;
  const highConnection = report.understoodNeed > 68;
  const personaName = `${report.personalitySymbol} · ${report.mbti}`;

  return {
    anonymousId: identity.anonymousId,
    personaName,
    personaSymbol: report.personalitySymbol,
    connectionRole: highAction
      ? "适合做把想法推成行动的人"
      : highConnection
        ? "适合做把感受说清楚的人"
        : "适合做稳定陪跑和温和复盘的人",
    socialMode: report.socialBattery > 66 ? "可进入轻量社交与项目协作" : "适合低压一对一连接",
    agentInstruction: `当用户状态接近「${report.moodWeather}」时，先回应情绪，再把建议拆成一个 15 分钟内能完成的小动作。`,
    keywords: report.tags.slice(0, 5),
    strengths: [
      highAction ? "能把混乱整理成行动路线" : "能在慢节奏里保持细腻观察",
      highConnection ? "对关系里的真实感受很敏锐" : "有清晰的边界感和节奏感",
      report.energyValue > 70 ? "当能量被点亮时，推进速度很快" : "适合用稳定节奏恢复能量",
    ],
    supportNeeds: [
      highPressure ? "需要先降低压力云层，再做重要决定" : "适合保持当前压力管理节奏",
      highConnection ? "需要被认真听懂，而不是立刻被建议" : "需要明确、轻量、可执行的协作方式",
    ],
  };
}

export function buildEventDashboard(participants: EventParticipant[]): EventDashboard {
  const distributionMap = participants.reduce<Map<string, number>>((map, participant) => {
    map.set(participant.report.moodWeather, (map.get(participant.report.moodWeather) ?? 0) + 1);
    return map;
  }, new Map());

  const sortedByEnergy = [...participants].sort(
    (a, b) => b.report.energyValue - a.report.energyValue
  );
  const publicMatches = participants
    .filter((participant) => participant.public && participant.match)
    .map((participant) => ({
      anonymousId: participant.anonymousId,
      partnerId: participant.match!.partner.anonymousId,
      mode: participant.match!.mode,
      summary: participant.match!.publicSummary,
    }));

  return {
    participantCount: participants.length,
    publicParticipantCount: participants.filter((participant) => participant.public).length,
    emotionWeatherDistribution: [...distributionMap.entries()].map(([weather, count]) => ({
      weather,
      count,
    })),
    safeSpotlights: [
      `全场最高能量人格：${sortedByEnergy[0]?.report.personalitySymbol ?? "等待点亮"}`,
      "全场最佳创业搭子：结构感 × 行动能量组合",
      "全场最治愈组合：稳定陪伴 × 清晰表达组合",
      "全场最危险心动组合：高火花 × 高边界感组合",
      "最适合一起做项目的组合：脑洞发起者 × 落地推进者",
    ],
    publicMatches,
  };
}

function scoreCandidate(report: MoodReport, candidate: Candidate) {
  const healing = clamp(
    70 + candidate.careCapacity * 0.28 - Math.abs(report.understoodNeed - candidate.careCapacity) * 0.18
  );
  const startup = clamp(
    62 +
      candidate.structurePower * 0.25 +
      candidate.actionEnergy * 0.18 -
      Math.abs(report.actionEnergy - candidate.actionEnergy) * 0.12
  );
  const buddy = clamp(
    66 +
      candidate.socialBattery * 0.18 +
      candidate.careCapacity * 0.12 -
      Math.abs(report.socialBattery - candidate.socialBattery) * 0.16
  );
  const heart = clamp(
    58 +
      candidate.spark * 0.24 +
      Math.min(report.understoodNeed, candidate.socialBattery) * 0.08 -
      Math.abs(report.pressureCloud - candidate.pressureCloud) * 0.12
  );
  const danger = clamp(Math.round((heart + candidate.spark + report.pressureCloud) / 3));

  return {
    heart: Math.round(heart),
    healing: Math.round(healing),
    buddy: Math.round(buddy),
    startup: Math.round(startup),
    danger,
  };
}

function buildMatchRule(mode: MatchMode) {
  const rules: Record<MatchMode, string> = {
    heart: "优先计算火花感、被理解需求和压力差，避免只靠标签相似。",
    healing: "优先计算照顾能力、稳定度和压力承接能力，让连接先变得安全。",
    buddy: "优先计算社交电量、陪跑能力和边界感，适合轻量长期协作。",
    startup: "优先计算结构力、行动能量和互补推进能力，适合一起做一个小项目。",
  };
  return rules[mode];
}

function buildMatchReasons(report: MoodReport, candidate: Candidate, mode: MatchMode) {
  const modeReason: Record<MatchMode, string> = {
    heart: `${candidate.nickname} 的火花指数高，能回应你当前的 ${report.moodWeather} 状态。`,
    healing: `${candidate.nickname} 的照顾能力更强，适合承接你的压力云层。`,
    buddy: `${candidate.nickname} 的社交电量稳定，适合用低压节奏陪跑。`,
    startup: `${candidate.nickname} 的结构力和行动能量更高，适合把想法变成小交付。`,
  };

  return [
    modeReason[mode],
    `你的被理解需求为 ${report.understoodNeed}，对方的关系标签是「${candidate.tags.join(" / ")}」。`,
    "建议从一个 15 分钟小任务开始，先验证协作体感，再决定是否靠近更多。",
  ];
}

function acceptsCandidate(
  userGender: Gender,
  candidateGender: Gender,
  boundaries: { acceptSameGender: boolean; acceptOppositeGender: boolean }
) {
  if (!boundaries.acceptSameGender && !boundaries.acceptOppositeGender) {
    return false;
  }

  if (userGender === "unknown" || candidateGender === "unknown" || candidateGender === "nonbinary") {
    return boundaries.acceptSameGender || boundaries.acceptOppositeGender;
  }

  const sameGender = userGender === candidateGender;
  return sameGender ? boundaries.acceptSameGender : boundaries.acceptOppositeGender;
}

function buildBeautyCard(input: {
  actionEnergy: number;
  understoodNeed: number;
  pressureCloud: number;
}) {
  if (input.pressureCloud > 70) {
    return "你不是脆弱，是感知系统太灵敏。今天适合把世界调低一点，把自己放回中心。";
  }

  if (input.actionEnergy > 72) {
    return "你身上有一种把混乱整理成路线图的能力，靠近你的人会更容易开始行动。";
  }

  if (input.understoodNeed > 70) {
    return "你不是需要很多人围着你，你只是需要有人认真听懂你真正想说的那一句。";
  }

  return "你正在把自己调成更稳定的频率，不用急着证明，先让节奏慢慢成形。";
}

function buildAdvice(input: { actionEnergy: number; pressureCloud: number; understoodNeed: number }) {
  if (input.pressureCloud > 70) {
    return ["只选一个最小任务", "把解释欲暂停 30 分钟", "找一个可信的人复述当前卡点"];
  }

  if (input.actionEnergy > 70) {
    return ["先完成一个能被看见的小交付", "约一个适合复盘的人", "把灵感写成三条可执行动作"];
  }

  if (input.understoodNeed > 70) {
    return ["先说感受，再说需求", "允许自己不立刻给答案", "选择低压但真诚的连接"];
  }

  return ["整理今天最清楚的一句话", "做一个 15 分钟的小推进", "保留一点社交余量"];
}

function buildNotToday(input: { pressureCloud: number; socialBattery: number }) {
  const items = ["不建议一上来聊长期规划"];

  if (input.pressureCloud > 65) {
    items.push("不建议在高压时做关系结论");
  }

  if (input.socialBattery < 45) {
    items.push("不建议参加高密度社交局");
  } else {
    items.push("不建议为了热闹忽略自己的边界");
  }

  return items;
}

function buildTags(input: {
  pressureCloud: number;
  actionEnergy: number;
  socialBattery: number;
  understoodNeed: number;
}) {
  const tags = [];
  tags.push(input.actionEnergy > 68 ? "行动型人格" : "慢热整理型");
  tags.push(input.understoodNeed > 68 ? "高被理解需求" : "轻连接需求");
  tags.push(input.socialBattery > 65 ? "社交电量可用" : "社交电量保留");
  tags.push(input.pressureCloud > 65 ? "压力云层偏厚" : "压力云层可控");
  return tags;
}

function buildTrend(input: { energyValue: number; pressureCloud: number; socialBattery: number }) {
  const labels = ["今天", "昨天", "最近3天", "最近7天", "最近30天"];
  return labels.map((label, index) => ({
    label,
    energy: clamp(input.energyValue - index * 3 + (index % 2 === 0 ? 2 : -1)),
    pressure: clamp(input.pressureCloud + index * 2 - (index === 0 ? 0 : 3)),
    social: clamp(input.socialBattery - index * 2 + 1),
  }));
}

function pickHighlights(text: string) {
  const sentences = text
    .split(/[。！？\n]/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 8);
  const weighted = sentences.filter((sentence) =>
    [...pressureWords, ...positiveWords, ...actionWords, ...connectionWords].some((word) =>
      sentence.includes(word)
    )
  );
  return (weighted.length ? weighted : sentences).slice(0, 3);
}

function chooseWeather(input: { pressureCloud: number; energyValue: number; positive: number }) {
  if (input.pressureCloud > 75) return "厚云小雨";
  if (input.energyValue > 75 && input.positive > 1) return "晴间有风";
  if (input.pressureCloud > 58) return "多云转晴";
  if (input.energyValue < 42) return "薄雾";
  return "微风晴";
}

function choosePersonalitySymbol(input: {
  actionEnergy: number;
  understoodNeed: number;
  socialBattery: number;
}) {
  if (input.actionEnergy > 72) return "清晨推进器";
  if (input.understoodNeed > 72) return "月光表达者";
  if (input.socialBattery > 72) return "人群里的暖灯";
  return "安静整理师";
}

function matchModeLabel(mode: MatchMode) {
  const labels: Record<MatchMode, string> = {
    heart: "心动盲盒",
    healing: "治愈盲盒",
    buddy: "搭子盲盒",
    startup: "创业盲盒",
  };
  return labels[mode];
}

function cleanupMarkdown(markdown: string) {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#>*_\-[\]()`]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function countHits(text: string, words: string[]) {
  return words.reduce((total, word) => total + (text.match(new RegExp(word, "g"))?.length ?? 0), 0);
}

function questionCount(text: string) {
  return (text.match(/[?？]/g) ?? []).length;
}

function clamp(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function normalizePathPart(value: string) {
  return value.replace(/\s+/g, "").toLowerCase();
}

function tokenFromRandom(random: () => number, length: number) {
  const alphabet = "0123456789abcdefghijklmnopqrstuvwxyz";
  let token = "";

  for (let index = 0; index < length; index += 1) {
    token += alphabet[Math.floor(random() * alphabet.length) % alphabet.length];
  }

  return token;
}

function encodeRule(rule: string) {
  const encoded = encodeURIComponent(rule).replace(/%([0-9A-F]{2})/g, (_, hex) =>
    String.fromCharCode(Number.parseInt(hex, 16))
  );
  return globalThis.btoa(encoded);
}
