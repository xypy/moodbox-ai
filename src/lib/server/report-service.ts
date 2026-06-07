import { createHash } from "crypto";
import {
  analyzeMoodFromMarkdown,
  buildRoleProfile,
  filterMarkdownFiles,
  sampleMarkdownFiles,
  type Identity,
  type MoodReport,
  type RoleProfile,
  type SourceFile,
} from "@/lib/moodbox";
import { getSupabaseAdmin } from "./supabase-admin";
import { createChatJson, createPersonaImage } from "./llm-client";
import { verifyUploadToken } from "./tokens";

const maxFiles = 60;
const maxFileCharacters = 220_000;
const maxTotalCharacters = 1_600_000;

export type StoredIdentityRow = {
  id: string;
  anonymous_id: string;
  nickname: string;
  avatar_url: string | null;
  gender: Identity["gender"];
  session_id: string;
  upload_token_hash?: string;
  wechat_unionid?: string | null;
  created_at: string;
};

export type StoredReportBundle = {
  report: MoodReport;
  roleProfile: RoleProfile;
  personaImageUrl: string | null;
  reportId: string | null;
  fileCount: number;
};

type AiReportShape = Partial<
  Pick<
    MoodReport,
    | "moodWeather"
    | "mbti"
    | "energyValue"
    | "socialBattery"
    | "understoodNeed"
    | "pressureCloud"
    | "actionEnergy"
    | "personalitySymbol"
    | "emotionBeautyCard"
    | "todayAdvice"
    | "notToday"
    | "relationshipNeeds"
    | "tags"
    | "sourceHighlights"
  >
>;

type ReportRecord = {
  id: string;
  report: MoodReport & {
    roleProfile?: RoleProfile;
    personaImageUrl?: string | null;
  };
  created_at: string;
};

export async function processAgentUpload(input: {
  sessionId: string;
  uploadToken: string;
  files: SourceFile[];
}) {
  const files = validateAndFilterFiles(input.files);
  const markdown = files.map((file) => `# ${file.path}\n${file.content}`).join("\n\n---\n\n");
  const identityRow = await getIdentityByUploadToken({
    sessionId: input.sessionId,
    uploadToken: input.uploadToken,
  });
  const fallbackIdentity = identityRowToIdentity(identityRow, input.uploadToken) || {
    anonymousId: "MBX-DEMO",
    nickname: "MoodBox Demo 用户",
    avatarUrl: "",
    gender: "unknown" as const,
    sessionId: input.sessionId,
    uploadToken: input.uploadToken,
    createdAt: new Date().toISOString(),
  };

  const localReport = analyzeMoodFromMarkdown(markdown);
  const aiReport = await createAiReport(markdown).catch(() => null);
  const report = mergeReport(localReport, aiReport);
  const roleProfile = buildRoleProfile({ identity: fallbackIdentity, report });
  const personaImageUrl = await createPersonaImage({
    prompt: buildImagePrompt({ report, roleProfile }),
  }).catch(() => null);
  const reportId = identityRow
    ? await persistReport({
        identity: identityRow,
        files,
        report,
        roleProfile,
        personaImageUrl,
      })
    : null;

  return {
    report,
    roleProfile,
    personaImageUrl,
    reportId,
    fileCount: files.length,
  } satisfies StoredReportBundle;
}

export async function getLatestReportByIdentityId(identityId: string) {
  const supabase = getSupabaseAdmin();
  if (!supabase) return buildDemoReportBundle();

  const { data } = await supabase
    .from("moodbox_reports")
    .select("id, report, created_at")
    .eq("identity_id", identityId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle<ReportRecord>();

  if (!data?.report) return null;

  return {
    report: data.report,
    roleProfile: data.report.roleProfile || buildRoleProfileFromReport(data.report),
    personaImageUrl: data.report.personaImageUrl || null,
    reportId: data.id,
    fileCount: 0,
  } satisfies StoredReportBundle;
}

export async function getIdentityByUploadToken(input: { sessionId: string; uploadToken: string }) {
  const supabase = getSupabaseAdmin();
  if (!supabase) return null;

  const { data } = await supabase
    .from("moodbox_identities")
    .select(
      "id, anonymous_id, nickname, avatar_url, gender, session_id, upload_token_hash, wechat_unionid, created_at"
    )
    .eq("session_id", input.sessionId)
    .maybeSingle<StoredIdentityRow>();

  if (!data?.upload_token_hash) return null;
  return verifyUploadToken({ token: input.uploadToken, hash: data.upload_token_hash }) ? data : null;
}

export function buildDemoReportBundle() {
  const markdown = sampleMarkdownFiles
    .filter((file) => /\.(md|mdx)$/i.test(file.path))
    .map((file) => `# ${file.path}\n${file.content}`)
    .join("\n\n");
  const identity: Identity = {
    anonymousId: "MBX-DEMO",
    nickname: "MoodBox Demo 用户",
    avatarUrl: "",
    gender: "unknown",
    sessionId: "sess_demo",
    uploadToken: "up_demo",
    createdAt: new Date().toISOString(),
  };
  const report = analyzeMoodFromMarkdown(markdown);
  const roleProfile = buildRoleProfile({ identity, report });

  return {
    report,
    roleProfile,
    personaImageUrl: "/demo-report.png",
    reportId: null,
    fileCount: 2,
  } satisfies StoredReportBundle;
}

function validateAndFilterFiles(files: SourceFile[]) {
  if (!Array.isArray(files)) {
    throw new Error("files must be an array");
  }

  const cleanFiles = files
    .slice(0, maxFiles)
    .map((file) => ({
      path: String(file.path || "").slice(0, 800),
      content: String(file.content || "").slice(0, maxFileCharacters),
    }))
    .filter((file) => file.path && file.content.trim());
  const filtered = filterMarkdownFiles(cleanFiles);
  const totalCharacters = filtered.reduce((total, file) => total + file.content.length, 0);

  if (!filtered.length) {
    throw new Error("No markdown files matched target directory");
  }

  if (totalCharacters > maxTotalCharacters) {
    throw new Error("Markdown payload too large");
  }

  return filtered;
}

async function createAiReport(markdown: string) {
  return createChatJson<AiReportShape>({
    model: process.env.AI_XC_REPORT_MODEL || process.env.AI_XC_MODEL || "gpt-5.4",
    temperature: 0.55,
    messages: [
      {
        role: "system",
        content:
          "你是 MoodBox AI 的心理人格报告生成器。只输出 JSON，不要输出 Markdown。数值字段必须是 0-100 的整数。",
      },
      {
        role: "user",
        content: `根据以下 Markdown 知识库内容，生成情绪人格报告。JSON 字段包括 moodWeather, mbti, energyValue, socialBattery, understoodNeed, pressureCloud, actionEnergy, personalitySymbol, emotionBeautyCard, todayAdvice, notToday, relationshipNeeds, tags, sourceHighlights。\n\n${markdown.slice(0, 28_000)}`,
      },
    ],
  });
}

async function persistReport(input: {
  identity: StoredIdentityRow;
  files: SourceFile[];
  report: MoodReport;
  roleProfile: RoleProfile;
  personaImageUrl: string | null;
}) {
  const supabase = getSupabaseAdmin();
  if (!supabase) return null;

  const uploadRows = input.files.map((file) => ({
    identity_id: input.identity.id,
    source_path: file.path,
    content: file.content,
    checksum: checksum(file.content),
  }));
  const { data: uploads, error: uploadError } = await supabase
    .from("moodbox_uploads")
    .insert(uploadRows)
    .select("id, source_path, content");

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  const sectionRows =
    uploads?.map((upload) => ({
      upload_id: upload.id,
      heading: upload.source_path,
      content: upload.content.slice(0, maxFileCharacters),
      token_count: Math.ceil(upload.content.length / 2),
    })) || [];

  if (sectionRows.length) {
    const { error: sectionError } = await supabase.from("moodbox_upload_sections").insert(sectionRows);
    if (sectionError) {
      throw new Error(sectionError.message);
    }
  }

  const reportPayload = {
    ...input.report,
    roleProfile: input.roleProfile,
    personaImageUrl: input.personaImageUrl,
  };
  const { data: reportRow, error: reportError } = await supabase
    .from("moodbox_reports")
    .insert({
      identity_id: input.identity.id,
      report: reportPayload,
    })
    .select("id")
    .single<{ id: string }>();

  if (reportError || !reportRow) {
    throw new Error(reportError?.message || "报告入库失败");
  }

  await supabase
    .from("moodbox_identities")
    .update({
      persona_symbol: input.report.personalitySymbol,
      role_profile: input.roleProfile,
      persona_image_url: input.personaImageUrl,
      latest_report_id: reportRow.id,
      agent_installed_at: new Date().toISOString(),
    })
    .eq("id", input.identity.id);

  return reportRow.id;
}

function mergeReport(localReport: MoodReport, aiReport: AiReportShape | null) {
  if (!aiReport) return localReport;

  return {
    ...localReport,
    moodWeather: safeString(aiReport.moodWeather, localReport.moodWeather),
    mbti: safeMbti(aiReport.mbti, localReport.mbti),
    energyValue: safeScore(aiReport.energyValue, localReport.energyValue),
    socialBattery: safeScore(aiReport.socialBattery, localReport.socialBattery),
    understoodNeed: safeScore(aiReport.understoodNeed, localReport.understoodNeed),
    pressureCloud: safeScore(aiReport.pressureCloud, localReport.pressureCloud),
    actionEnergy: safeScore(aiReport.actionEnergy, localReport.actionEnergy),
    personalitySymbol: safeString(aiReport.personalitySymbol, localReport.personalitySymbol),
    emotionBeautyCard: safeString(aiReport.emotionBeautyCard, localReport.emotionBeautyCard),
    todayAdvice: safeStringArray(aiReport.todayAdvice, localReport.todayAdvice),
    notToday: safeStringArray(aiReport.notToday, localReport.notToday),
    relationshipNeeds: safeString(aiReport.relationshipNeeds, localReport.relationshipNeeds),
    tags: safeStringArray(aiReport.tags, localReport.tags),
    sourceHighlights: safeStringArray(aiReport.sourceHighlights, localReport.sourceHighlights),
    createdAt: new Date().toISOString(),
  };
}

function identityRowToIdentity(row: StoredIdentityRow | null, uploadToken: string): Identity | null {
  if (!row) return null;

  return {
    anonymousId: row.anonymous_id,
    nickname: row.nickname,
    avatarUrl: row.avatar_url || "",
    gender: row.gender,
    sessionId: row.session_id,
    uploadToken,
    createdAt: row.created_at,
  };
}

function buildRoleProfileFromReport(report: MoodReport) {
  return buildRoleProfile({
    identity: {
      anonymousId: "MBX-USER",
      nickname: "MoodBox 用户",
      avatarUrl: "",
      gender: "unknown",
      sessionId: "sess_report",
      uploadToken: "up_report",
      createdAt: report.createdAt,
    },
    report,
  });
}

function buildImagePrompt(input: { report: MoodReport; roleProfile: RoleProfile }) {
  return [
    "生成一张 MoodBox AI 心理人格卡片，竖版海报，精致温柔但有科技感。",
    `人格符号：${input.report.personalitySymbol}`,
    `情绪天气：${input.report.moodWeather}`,
    `角色定位：${input.roleProfile.connectionRole}`,
    "画面包含柔和纸张质感、粉金色与深墨色文字区域、抽象能量曲线，不要出现真实人脸。",
  ].join("\n");
}

function safeString(value: unknown, fallback: string) {
  return typeof value === "string" && value.trim() ? value.trim().slice(0, 220) : fallback;
}

function safeMbti(value: unknown, fallback: string) {
  return typeof value === "string" && /^[EI][NS][FT][JP]$/.test(value) ? value : fallback;
}

function safeScore(value: unknown, fallback: number) {
  if (typeof value !== "number" || Number.isNaN(value)) return fallback;
  return Math.max(0, Math.min(100, Math.round(value)));
}

function safeStringArray(value: unknown, fallback: string[]) {
  if (!Array.isArray(value)) return fallback;
  const clean = value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 8);
  return clean.length ? clean : fallback;
}

function checksum(content: string) {
  return createHash("sha256").update(content).digest("hex");
}
