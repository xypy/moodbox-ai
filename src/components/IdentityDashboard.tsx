"use client";
/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Activity,
  BarChart3,
  Boxes,
  Check,
  CloudSun,
  Copy,
  HeartHandshake,
  Loader2,
  MonitorUp,
  ShieldCheck,
  Sparkles,
  Wand2,
} from "lucide-react";
import { AgentCommandCard } from "@/components/AgentCommandCard";
import type { Gender, Identity, MatchMode, MatchResult, MoodReport, RoleProfile } from "@/lib/moodbox";

type DashboardIdentity = {
  anonymousId: string;
  nickname: string;
  avatarUrl: string;
  gender: Gender;
  sessionId: string;
  unionId?: string;
  createdAt: string;
};

type DashboardTab = "report" | "match" | "review" | "social";

const tabs: Array<{ id: DashboardTab; label: string; icon: React.ReactNode }> = [
  { id: "report", label: "心理人格报告", icon: <CloudSun className="h-4 w-4" /> },
  { id: "match", label: "情绪盲盒匹配", icon: <Boxes className="h-4 w-4" /> },
  { id: "review", label: "智能心理复盘", icon: <BarChart3 className="h-4 w-4" /> },
  { id: "social", label: "活动社交模式", icon: <MonitorUp className="h-4 w-4" /> },
];

const modes: Array<{ id: MatchMode; label: string; desc: string }> = [
  { id: "heart", label: "心动盲盒", desc: "看火花，也看边界" },
  { id: "healing", label: "治愈盲盒", desc: "先安全，再靠近" },
  { id: "buddy", label: "搭子盲盒", desc: "轻量陪跑，不上强度" },
  { id: "startup", label: "创业盲盒", desc: "一起做一个小交付" },
];

export function IdentityDashboard({
  user,
  command,
  report,
  roleProfile,
  personaImageUrl,
  hasUploadedReport,
}: {
  user: DashboardIdentity;
  command: string;
  report: MoodReport;
  roleProfile: RoleProfile;
  personaImageUrl: string | null;
  hasUploadedReport: boolean;
}) {
  const [activeTab, setActiveTab] = useState<DashboardTab>("report");
  const [mode, setMode] = useState<MatchMode>("heart");
  const [acceptSameGender, setAcceptSameGender] = useState(true);
  const [acceptOppositeGender, setAcceptOppositeGender] = useState(true);
  const [beautify, setBeautify] = useState(true);
  const [match, setMatch] = useState<MatchResult | null>(null);
  const [matchError, setMatchError] = useState("");
  const [matching, setMatching] = useState(false);
  const [publicMode, setPublicMode] = useState(false);

  const identityForMatch = useMemo<Identity>(
    () => ({
      anonymousId: user.anonymousId,
      nickname: user.nickname,
      avatarUrl: user.avatarUrl,
      gender: user.gender,
      sessionId: user.sessionId,
      uploadToken: "",
      createdAt: user.createdAt,
    }),
    [user]
  );

  async function createMatch() {
    setMatching(true);
    setMatchError("");

    try {
      const response = await fetch("/api/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identity: identityForMatch,
          report,
          mode,
          boundaries: { acceptSameGender, acceptOppositeGender },
          beautify,
        }),
      });
      const payload = (await response.json()) as { match?: MatchResult; error?: string };
      if (!response.ok || !payload.match) {
        throw new Error(payload.error || "匹配失败");
      }
      setMatch(payload.match);
    } catch (error) {
      setMatchError(error instanceof Error ? error.message : "匹配失败");
    } finally {
      setMatching(false);
    }
  }

  return (
    <section className="mt-10 grid gap-6 lg:grid-cols-[0.34fr_0.66fr]">
      <aside className="space-y-5">
        <div className="panel p-5">
          <div className="flex items-center gap-4">
            <div className="h-20 w-20 overflow-hidden rounded-full border border-[var(--border)] bg-[var(--paper-strong)]">
              {user.avatarUrl ? (
                <img className="h-full w-full object-cover" src={user.avatarUrl} alt={`${user.nickname} 的头像`} />
              ) : null}
            </div>
            <div className="min-w-0">
              <p className="text-sm text-[var(--muted)]">欢迎回来</p>
              <h1 className="mt-1 truncate font-display text-4xl font-bold text-[var(--ink)]">{user.nickname}</h1>
              <p className="mt-1 text-sm text-[var(--muted)]">{user.anonymousId}</p>
            </div>
          </div>
          <div className="mt-5 rounded-lg border border-[var(--border)] bg-white/72 p-4 text-sm leading-7 text-[var(--muted)]">
            {hasUploadedReport
              ? "Agent 已经完成知识库上传，下面展示的是你的真实心理人格报告。"
              : "还没有收到 Agent 上传。当前报告、复盘和活动数据为 Demo 预览，复制命令后即可生成你的真实版本。"}
          </div>
        </div>

        <nav className="panel p-2">
          {tabs.map((tab) => (
            <button
              className={`flex w-full items-center gap-2 rounded-lg px-4 py-3 text-left text-sm font-semibold transition ${
                activeTab === tab.id ? "bg-[var(--ink)] text-white" : "text-[var(--muted)] hover:bg-white"
              }`}
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              type="button"
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="panel p-5">
          <div className="mb-2 flex items-center gap-2 font-semibold">
            <ShieldCheck className="h-4 w-4 text-[var(--sage)]" />
            登录态已保存
          </div>
          <p className="text-sm leading-7 text-[var(--muted)]">
            Cookie 未失效时，首页所有“立即开始”入口都会回到这个专属界面。
          </p>
        </div>
      </aside>

      <div className="space-y-6">
        <AgentCommandCard command={command} />

        <div className="panel overflow-hidden">
          {activeTab === "report" ? (
            <ReportPanel
              hasUploadedReport={hasUploadedReport}
              personaImageUrl={personaImageUrl}
              report={report}
              roleProfile={roleProfile}
            />
          ) : null}
          {activeTab === "match" ? (
            <MatchPanel
              acceptOppositeGender={acceptOppositeGender}
              acceptSameGender={acceptSameGender}
              beautify={beautify}
              match={match}
              matchError={matchError}
              matching={matching}
              mode={mode}
              onCreateMatch={createMatch}
              onModeChange={setMode}
              onOppositeGenderChange={setAcceptOppositeGender}
              onSameGenderChange={setAcceptSameGender}
              onBeautifyChange={setBeautify}
            />
          ) : null}
          {activeTab === "review" ? <ReviewPanel report={report} roleProfile={roleProfile} /> : null}
          {activeTab === "social" ? (
            <SocialPanel
              match={match}
              publicMode={publicMode}
              report={report}
              roleProfile={roleProfile}
              setPublicMode={setPublicMode}
              user={user}
            />
          ) : null}
        </div>
      </div>
    </section>
  );
}

function ReportPanel({
  report,
  roleProfile,
  personaImageUrl,
  hasUploadedReport,
}: {
  report: MoodReport;
  roleProfile: RoleProfile;
  personaImageUrl: string | null;
  hasUploadedReport: boolean;
}) {
  return (
    <div className="grid gap-6 p-5 lg:grid-cols-[0.95fr_1.05fr]">
      <div>
        <div className="mb-4 flex items-center gap-2">
          <span className="tag">{hasUploadedReport ? "真实报告" : "Demo 预览"}</span>
          <span className="tag">MBTI {report.mbti}</span>
        </div>
        <h2 className="font-display text-5xl font-bold text-[var(--ink)]">{report.personalitySymbol}</h2>
        <p className="mt-3 text-lg text-[var(--rose)]">{report.moodWeather} · {roleProfile.connectionRole}</p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <Metric label="当前能量值" value={report.energyValue} />
          <Metric label="社交电量" value={report.socialBattery} />
          <Metric label="被理解需求" value={report.understoodNeed} />
          <Metric label="压力云层" value={report.pressureCloud} />
        </div>
        <div className="mt-5 rounded-lg border border-[var(--border)] bg-[var(--paper-strong)] p-4">
          <h3 className="mb-2 font-semibold">情绪美颜卡</h3>
          <p className="leading-8 text-[var(--muted)]">{report.emotionBeautyCard}</p>
        </div>
      </div>
      <div className="space-y-4">
        <div className="overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--paper-strong)]">
          <img
            className="aspect-[4/3] w-full object-cover"
            src={personaImageUrl || "/demo-report.png"}
            alt="心理人格报告图"
          />
        </div>
        <TextBlock icon={<Wand2 className="h-4 w-4" />} title="Agent 指导语" text={roleProfile.agentInstruction} />
        <TextBlock icon={<Sparkles className="h-4 w-4" />} title="关系需求" text={report.relationshipNeeds} />
      </div>
    </div>
  );
}

function MatchPanel({
  mode,
  match,
  matching,
  matchError,
  acceptSameGender,
  acceptOppositeGender,
  beautify,
  onModeChange,
  onCreateMatch,
  onSameGenderChange,
  onOppositeGenderChange,
  onBeautifyChange,
}: {
  mode: MatchMode;
  match: MatchResult | null;
  matching: boolean;
  matchError: string;
  acceptSameGender: boolean;
  acceptOppositeGender: boolean;
  beautify: boolean;
  onModeChange: (mode: MatchMode) => void;
  onCreateMatch: () => void;
  onSameGenderChange: (value: boolean) => void;
  onOppositeGenderChange: (value: boolean) => void;
  onBeautifyChange: (value: boolean) => void;
}) {
  return (
    <div className="p-5">
      <div className="grid gap-3 md:grid-cols-4">
        {modes.map((item) => (
          <button
            className={`rounded-lg border p-4 text-left transition ${
              mode === item.id
                ? "border-[var(--rose)] bg-[var(--rose-soft)]/45"
                : "border-[var(--border)] bg-white/70 hover:border-[var(--rose)]/50"
            }`}
            key={item.id}
            onClick={() => onModeChange(item.id)}
            type="button"
          >
            <p className="font-semibold text-[var(--ink)]">{item.label}</p>
            <p className="mt-2 text-xs text-[var(--muted)]">{item.desc}</p>
          </button>
        ))}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[0.4fr_0.6fr]">
        <div className="rounded-lg border border-[var(--border)] bg-[var(--paper-strong)] p-4">
          <h3 className="font-semibold">匹配边界</h3>
          <div className="mt-4 space-y-3">
            <Toggle checked={acceptOppositeGender} label="接受异性匹配" onChange={onOppositeGenderChange} />
            <Toggle checked={acceptSameGender} label="接受同性匹配" onChange={onSameGenderChange} />
            <Toggle checked={beautify} label="开启情绪美颜" onChange={onBeautifyChange} />
          </div>
          {matchError ? <p className="mt-4 text-sm text-[var(--rose)]">{matchError}</p> : null}
          <button className="btn-primary mt-5 w-full" disabled={matching} onClick={onCreateMatch} type="button">
            {matching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Boxes className="h-4 w-4" />}
            {matching ? "正在抽取" : "抽取盲盒"}
          </button>
        </div>
        <div className="relative overflow-hidden rounded-lg border border-[var(--border)] bg-white/78 p-5">
          <div className="absolute right-6 top-6 h-20 w-20 rounded-full border border-[var(--rose)]/30 bg-[var(--rose-soft)]/40 blur-2xl" />
          {match ? (
            <div className="rise-in relative">
              <p className="tag mb-3"><HeartHandshake className="h-4 w-4" /> 匹配成功</p>
              <h3 className="font-display text-4xl font-bold">{match.partner.anonymousId}</h3>
              <p className="mt-2 text-[var(--muted)]">{match.partner.persona}</p>
              <div className="mt-5 grid gap-3 sm:grid-cols-5">
                <Score label="心动" value={match.indices.heart} />
                <Score label="治愈" value={match.indices.healing} />
                <Score label="搭子" value={match.indices.buddy} />
                <Score label="创业" value={match.indices.startup} />
                <Score label="危险" value={match.indices.danger} />
              </div>
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <TextBlock icon={<Activity className="h-4 w-4" />} title="匹配规则" text={match.matchRule} />
                <TextBlock icon={<Copy className="h-4 w-4" />} title="第一条消息建议" text={match.firstMessage} />
              </div>
              <div className="mt-4 rounded-lg border border-[var(--border)] bg-[var(--paper-strong)] p-4">
                <h4 className="font-semibold">双人关系报告</h4>
                <p className="mt-2 leading-8 text-[var(--muted)]">{match.duoReport}</p>
                <ul className="mt-3 space-y-2 text-sm text-[var(--muted)]">
                  {match.reasons.map((reason) => (
                    <li className="flex gap-2" key={reason}>
                      <Check className="mt-1 h-4 w-4 shrink-0 text-[var(--sage)]" />
                      {reason}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="grid min-h-80 place-items-center text-center text-[var(--muted)]">
              <div>
                <Boxes className="mx-auto mb-4 h-14 w-14 text-[var(--rose)]" />
                <p>选择盲盒类型后，抽取一个此刻更适合连接的人。</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ReviewPanel({ report, roleProfile }: { report: MoodReport; roleProfile: RoleProfile }) {
  return (
    <div className="grid gap-5 p-5 lg:grid-cols-[0.58fr_0.42fr]">
      <div>
        <h2 className="font-display text-4xl font-bold">智能心理复盘</h2>
        <p className="mt-3 leading-8 text-[var(--muted)]">基于当前报告模拟最近 30 天心理节奏，用于展示周期管理能力。</p>
        <div className="mt-6 space-y-4">
          {report.trend.map((point) => (
            <div key={point.label}>
              <div className="mb-2 flex justify-between text-sm">
                <span className="font-semibold">{point.label}</span>
                <span className="text-[var(--muted)]">能量 {point.energy} · 压力 {point.pressure}</span>
              </div>
              <div className="meter"><span style={{ width: `${point.energy}%` }} /></div>
            </div>
          ))}
        </div>
      </div>
      <div className="grid gap-4">
        <TextBlock icon={<CloudSun className="h-4 w-4" />} title="心理疗愈" text="给出心理调整方案：先降低压力云层，再恢复行动能量。" />
        <TextBlock icon={<Sparkles className="h-4 w-4" />} title="agent定时沟通" text={roleProfile.agentInstruction} />
        <TextBlock icon={<ShieldCheck className="h-4 w-4" />} title="今日不建议" text={report.notToday.join(" / ")} />
      </div>
    </div>
  );
}

function SocialPanel({
  user,
  report,
  roleProfile,
  match,
  publicMode,
  setPublicMode,
}: {
  user: DashboardIdentity;
  report: MoodReport;
  roleProfile: RoleProfile;
  match: MatchResult | null;
  publicMode: boolean;
  setPublicMode: (value: boolean) => void;
}) {
  return (
    <div className="grid gap-5 p-5 lg:grid-cols-[0.48fr_0.52fr]">
      <div>
        <h2 className="font-display text-4xl font-bold">活动社交模式</h2>
        <p className="mt-3 leading-8 text-[var(--muted)]">
          大屏默认只展示匿名聚合数据。你主动公开后，也只展示匿名 ID、人格式标签和匹配指数。
        </p>
        <div className="mt-5 rounded-lg border border-[var(--border)] bg-[var(--paper-strong)] p-4">
          <p className="text-sm text-[var(--muted)]">公开预览</p>
          <h3 className="mt-2 text-2xl font-semibold">{user.anonymousId}</h3>
          <p className="mt-2 text-[var(--muted)]">{roleProfile.personaName} · {report.moodWeather}</p>
          <p className="mt-2 text-sm text-[var(--muted)]">{match?.publicSummary || "生成匹配后可展示组合结果"}</p>
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <button className="btn-primary" onClick={() => setPublicMode(true)} type="button">
            <MonitorUp className="h-4 w-4" />
            公开参与活动
          </button>
          <button className="btn-secondary" onClick={() => setPublicMode(false)} type="button">
            <ShieldCheck className="h-4 w-4" />
            全程匿名
          </button>
          <Link className="btn-secondary" href="/screen">查看活动大屏</Link>
        </div>
      </div>
      <div className="grid gap-4">
        <StatCard label="当前参与人数" value="36" />
        <StatCard label="全场情绪天气" value="多云转晴" />
        <StatCard label="全场最佳创业搭子" value="结构感 × 行动能量" />
        <div className="rounded-lg border border-[var(--border)] bg-white/72 p-4">
          <p className="font-semibold">公开状态</p>
          <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
            {publicMode ? "已选择公开参与活动，大屏只会展示安全字段。" : "当前保持匿名，不展示头像、昵称和敏感分析。"}
          </p>
        </div>
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-[var(--border)] bg-white/72 p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-[var(--muted)]">{label}</p>
        <p className="font-display text-3xl font-semibold">{value}</p>
      </div>
      <div className="meter mt-3"><span style={{ width: `${value}%` }} /></div>
    </div>
  );
}

function Score({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-[var(--border)] bg-[var(--paper-strong)] p-3 text-center">
      <p className="text-xs text-[var(--muted)]">{label}</p>
      <p className="mt-1 font-display text-2xl font-semibold">{value}</p>
    </div>
  );
}

function TextBlock({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <div className="rounded-lg border border-[var(--border)] bg-white/72 p-4">
      <div className="mb-2 flex items-center gap-2 font-semibold">
        <span className="text-[var(--rose)]">{icon}</span>
        {title}
      </div>
      <p className="leading-8 text-[var(--muted)]">{text}</p>
    </div>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <label className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border)] bg-white px-4 py-3 text-sm">
      {label}
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
    </label>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-[var(--border)] bg-white/72 p-4">
      <p className="text-sm text-[var(--muted)]">{label}</p>
      <p className="mt-2 font-display text-3xl font-semibold">{value}</p>
    </div>
  );
}
