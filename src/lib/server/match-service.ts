import {
  findBestMatch,
  sampleCandidates,
  type Identity,
  type MatchMode,
  type MatchResult,
  type MoodReport,
} from "@/lib/moodbox";
import { getSupabaseAdmin } from "./supabase-admin";
import { createChatJson } from "./llm-client";
import { buildDemoReportBundle, getLatestReportByIdentityId, type StoredIdentityRow } from "./report-service";

const modes: MatchMode[] = ["heart", "healing", "buddy", "startup"];

type AiMatchShape = Partial<
  Pick<MatchResult, "matchRule" | "reasons" | "duoReport" | "firstMessage" | "publicSummary">
>;

export async function createMoodboxMatch(input: {
  identity?: Identity;
  report?: MoodReport;
  mode?: MatchMode;
  boundaries?: { acceptSameGender?: boolean; acceptOppositeGender?: boolean };
  beautify?: boolean;
  sessionId?: string;
}) {
  if (!input.mode || !modes.includes(input.mode)) {
    throw new Error("请选择有效的盲盒模式。");
  }

  const identityRow = input.sessionId ? await getIdentityBySessionId(input.sessionId) : null;
  const identity = input.identity || identityRowToIdentity(identityRow);
  const report =
    input.report ||
    (identityRow ? (await getLatestReportByIdentityId(identityRow.id))?.report : null) ||
    buildDemoReportBundle().report;

  if (!identity) {
    throw new Error("缺少可用于匹配的身份。");
  }

  const fallbackMatch = findBestMatch({
    identity,
    report,
    mode: input.mode,
    boundaries: {
      acceptSameGender: input.boundaries?.acceptSameGender ?? true,
      acceptOppositeGender: input.boundaries?.acceptOppositeGender ?? true,
    },
    candidates: sampleCandidates,
    beautify: input.beautify ?? true,
  });
  const aiMatch = await createAiMatch({
    identity,
    report,
    mode: input.mode,
    fallbackMatch,
  }).catch(() => null);
  const match = mergeMatch(fallbackMatch, aiMatch);

  if (identityRow) {
    await persistMatch({
      identityId: identityRow.id,
      match,
      mode: input.mode,
    }).catch(() => null);
  }

  return match;
}

async function getIdentityBySessionId(sessionId: string) {
  const supabase = getSupabaseAdmin();
  if (!supabase) return null;

  const { data } = await supabase
    .from("moodbox_identities")
    .select("id, anonymous_id, nickname, avatar_url, gender, session_id, created_at")
    .eq("session_id", sessionId)
    .maybeSingle<StoredIdentityRow>();

  return data || null;
}

async function createAiMatch(input: {
  identity: Identity;
  report: MoodReport;
  mode: MatchMode;
  fallbackMatch: MatchResult;
}) {
  return createChatJson<AiMatchShape>({
    model: process.env.AI_XC_MATCH_MODEL || process.env.AI_XC_MODEL || "gpt-5.4",
    temperature: 0.7,
    messages: [
      {
        role: "system",
        content:
          "你是 MoodBox AI 的情绪盲盒匹配分析师。只输出 JSON，不要 Markdown。不要暴露原始知识库内容。",
      },
      {
        role: "user",
        content: `请基于用户心理人格报告和候选对象，解释这次盲盒匹配。JSON 字段包括 matchRule, reasons, duoReport, firstMessage, publicSummary。\n用户匿名 ID: ${input.identity.anonymousId}\n模式: ${input.mode}\n报告: ${JSON.stringify(input.report)}\n候选结果: ${JSON.stringify(input.fallbackMatch)}`,
      },
    ],
  });
}

async function persistMatch(input: { identityId: string; match: MatchResult; mode: MatchMode }) {
  const supabase = getSupabaseAdmin();
  if (!supabase) return;

  await supabase.from("moodbox_matches").insert({
    identity_id: input.identityId,
    mode: input.mode,
    partner_anonymous_id: input.match.partner.anonymousId,
    result: input.match,
    is_public: false,
  });
}

function mergeMatch(fallback: MatchResult, aiMatch: AiMatchShape | null) {
  if (!aiMatch) return fallback;

  return {
    ...fallback,
    matchRule: safeString(aiMatch.matchRule, fallback.matchRule),
    reasons: safeStringArray(aiMatch.reasons, fallback.reasons),
    duoReport: safeString(aiMatch.duoReport, fallback.duoReport),
    firstMessage: safeString(aiMatch.firstMessage, fallback.firstMessage),
    publicSummary: safeString(aiMatch.publicSummary, fallback.publicSummary),
  };
}

function identityRowToIdentity(row: StoredIdentityRow | null): Identity | null {
  if (!row) return null;

  return {
    anonymousId: row.anonymous_id,
    nickname: row.nickname,
    avatarUrl: row.avatar_url || "",
    gender: row.gender,
    sessionId: row.session_id,
    uploadToken: "",
    createdAt: row.created_at,
  };
}

function safeString(value: unknown, fallback: string) {
  return typeof value === "string" && value.trim() ? value.trim().slice(0, 360) : fallback;
}

function safeStringArray(value: unknown, fallback: string[]) {
  if (!Array.isArray(value)) return fallback;
  const clean = value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 6);
  return clean.length ? clean : fallback;
}
