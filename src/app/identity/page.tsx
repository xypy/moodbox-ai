import { cookies } from "next/headers";
import Link from "next/link";
import { ArrowLeft, LogOut, QrCode, Sparkles } from "lucide-react";
import { IdentityDashboard } from "@/components/IdentityDashboard";
import { buildAgentCommand, type Gender, type Identity } from "@/lib/moodbox";
import { identitySessionCookie, uploadTokenCookie } from "@/lib/server/auth-cookies";
import { buildDemoReportBundle, getLatestReportByIdentityId } from "@/lib/server/report-service";
import { getIdentityBySessionId } from "@/lib/server/wechat-auth";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function IdentityPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(identitySessionCookie)?.value;
  const uploadToken = cookieStore.get(uploadTokenCookie)?.value;
  const status = readParam(params.status);
  const message = readParam(params.message);
  const row = sessionId ? await getIdentityBySessionId(sessionId) : null;
  const latestReport = row ? await getLatestReportByIdentityId(row.id) : null;
  const reportBundle = latestReport || (row ? buildDemoReportBundle() : null);
  const command =
    row && uploadToken
      ? buildAgentCommand(toIdentity(row, uploadToken), { uploadUrl: getAgentUploadUrl() })
      : "";

  return (
    <main className="paper-grid min-h-screen bg-[var(--background)] px-6 py-8 text-[var(--foreground)]">
      <div className="mx-auto max-w-6xl">
        <nav className="flex flex-wrap items-center justify-between gap-3">
          <Link className="btn-secondary" href="/">
            <ArrowLeft className="h-4 w-4" />
            返回首页
          </Link>
          <a className="btn-secondary" href="/api/auth/logout">
            <LogOut className="h-4 w-4" />
            退出登录
          </a>
        </nav>

        {row && reportBundle ? (
          <IdentityDashboard
            command={command}
            hasUploadedReport={Boolean(latestReport?.reportId)}
            personaImageUrl={reportBundle.personaImageUrl}
            report={reportBundle.report}
            roleProfile={reportBundle.roleProfile}
            user={{
              anonymousId: row.anonymous_id,
              avatarUrl: row.avatar_url || "",
              createdAt: row.created_at,
              gender: normalizeGender(row.gender),
              nickname: row.nickname,
              sessionId: row.session_id,
              unionId: row.wechat_unionid || undefined,
            }}
          />
        ) : (
          <section className="mt-10 grid gap-8 lg:grid-cols-[0.82fr_1.18fr]">
            <div className="panel p-7">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[var(--rose)]/30 bg-[var(--rose-soft)] px-4 py-2 text-sm font-semibold text-[var(--rose)]">
              <QrCode className="h-4 w-4" />
              微信创建身份
            </div>

            <h1 className="font-display text-5xl font-bold leading-tight text-[var(--ink)]">等待微信身份创建</h1>

            <p className="mt-5 leading-8 text-[var(--muted)]">
              用户扫码确认后，系统会把微信 openid / unionid / 昵称 / 头像写入 MoodBox 身份表，并生成匿名 ID、session_id 和上传 token。
            </p>

            {status === "error" || status === "setup_error" ? (
              <div className="mt-6 rounded-lg border border-[var(--rose)]/30 bg-[var(--rose-soft)]/35 p-4 text-sm leading-7 text-[var(--rose)]">
                {message || "微信登录失败，请检查开放平台配置后重试。"}
              </div>
            ) : null}

            {!row && status !== "error" && status !== "setup_error" ? (
              <div className="mt-6 rounded-lg border border-[var(--border)] bg-white/70 p-4 text-sm leading-7 text-[var(--muted)]">
                当前还没有读取到登录身份。请从首页点击按钮，使用微信扫码创建身份。
              </div>
            ) : null}

            <a className="btn-primary mt-7" href="/start">
              <Sparkles className="h-4 w-4" />
              微信扫码创建身份
            </a>
          </div>

          <div className="panel p-7">
            <div className="grid min-h-96 place-items-center text-center text-[var(--muted)]">
              <div>
                <QrCode className="mx-auto mb-5 h-16 w-16 text-[var(--rose)]" />
                <p>扫码完成后，这里会显示你的头像、昵称和专属 Agent 命令。</p>
              </div>
            </div>
          </div>
        </section>
        )}
      </div>
    </main>
  );
}

function toIdentity(
  row: {
    anonymous_id: string;
    nickname: string;
    avatar_url: string | null;
    gender: string;
    session_id: string;
    created_at: string;
  },
  uploadToken: string
): Identity {
  return {
    anonymousId: row.anonymous_id,
    nickname: row.nickname,
    avatarUrl: row.avatar_url || "",
    gender: normalizeGender(row.gender),
    sessionId: row.session_id,
    uploadToken,
    createdAt: row.created_at,
  };
}

function normalizeGender(value: string): Gender {
  if (value === "female" || value === "male" || value === "nonbinary") return value;
  return "unknown";
}

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function getAgentUploadUrl() {
  if (process.env.NEXT_PUBLIC_MOODBOX_AGENT_UPLOAD_URL) {
    return process.env.NEXT_PUBLIC_MOODBOX_AGENT_UPLOAD_URL;
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "");
  return baseUrl ? `${baseUrl}/api/agent/upload` : undefined;
}
