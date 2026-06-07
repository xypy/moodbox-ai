"use client";
/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { ChangeEvent, FormEvent, useMemo, useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Boxes,
  Check,
  Clipboard,
  CloudSun,
  FileText,
  HeartHandshake,
  MonitorUp,
  QrCode,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Upload,
  Wand2,
} from "lucide-react";
import {
  analyzeMoodFromMarkdown,
  buildAgentCommand,
  createIdentity,
  filterMarkdownFiles,
  findBestMatch,
  sampleCandidates,
  sampleMarkdownFiles,
  type Gender,
  type Identity,
  type MatchMode,
  type MatchResult,
  type MoodReport,
  type SourceFile,
} from "@/lib/moodbox";
import { saveParticipant } from "@/lib/moodbox-storage";

const advancedSources = ["微信聊天记录", "飞书妙记", "自媒体账号", "AI 对话记录", "Cursor / Codex 历史记录"];
const progressSteps = ["正在读取你的表达习惯", "正在识别你的情绪天气", "正在提取你的关系需求", "正在生成你的数字人格", "正在寻找适合你的情绪连接"];

export function MoodBoxApp() {
  const [identityOpen, setIdentityOpen] = useState(false);
  const [nickname, setNickname] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [gender, setGender] = useState<Gender>("female");
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [identity, setIdentity] = useState<Identity | null>(null);
  const [identityError, setIdentityError] = useState("");
  const [copied, setCopied] = useState(false);
  const [scanned, setScanned] = useState(false);
  const [files, setFiles] = useState<SourceFile[]>([]);
  const [agentConsent, setAgentConsent] = useState(false);
  const [report, setReport] = useState<MoodReport | null>(null);
  const [analysisDone, setAnalysisDone] = useState(false);
  const [mode, setMode] = useState<MatchMode>("heart");
  const [acceptOppositeGender, setAcceptOppositeGender] = useState(true);
  const [acceptSameGender, setAcceptSameGender] = useState(true);
  const [beautify, setBeautify] = useState(true);
  const [match, setMatch] = useState<MatchResult | null>(null);
  const [matchError, setMatchError] = useState("");
  const [published, setPublished] = useState(false);

  const agentCommand = useMemo(() => (identity ? buildAgentCommand(identity) : ""), [identity]);

  function revealIdentity() {
    setIdentityOpen(true);
    window.setTimeout(() => document.getElementById("identity")?.scrollIntoView({ behavior: "smooth" }), 50);
  }

  function submitIdentity(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIdentityError("");

    try {
      const nextIdentity = createIdentity({
        nickname,
        avatarUrl,
        gender,
        privacyAccepted,
      });
      setIdentity(nextIdentity);
      window.setTimeout(() => document.getElementById("agent")?.scrollIntoView({ behavior: "smooth" }), 80);
    } catch (error) {
      setIdentityError(error instanceof Error ? error.message : "身份创建失败");
    }
  }

  async function copyCommand() {
    if (!agentCommand) return;
    await navigator.clipboard?.writeText(agentCommand);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  }

  function scanDemoDirectory() {
    setScanned(true);
    setFiles(filterMarkdownFiles(sampleMarkdownFiles));
    window.setTimeout(() => document.getElementById("upload")?.scrollIntoView({ behavior: "smooth" }), 50);
  }

  async function handleFileInput(event: ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files ?? []);
    const loaded = await Promise.all(
      selected.map(async (file) => ({
        path: `/Users/local/AI内容获客资产库/${file.name}`,
        content: await file.text(),
      }))
    );
    setScanned(true);
    setFiles(filterMarkdownFiles(loaded));
  }

  function analyzeUpload() {
    const markdown = files.map((file) => `# ${file.path}\n${file.content}`).join("\n\n---\n\n");
    const nextReport = analyzeMoodFromMarkdown(markdown);
    setReport(nextReport);
    setAnalysisDone(true);
    setMatch(null);
    setPublished(false);
    if (identity) {
      saveParticipant({ identity, report: nextReport, public: false });
    }
    window.setTimeout(() => document.getElementById("report")?.scrollIntoView({ behavior: "smooth" }), 80);
  }

  function enterMode(nextMode: MatchMode) {
    setMode(nextMode);
    setMatch(null);
    setMatchError("");
    window.setTimeout(() => document.getElementById("match")?.scrollIntoView({ behavior: "smooth" }), 50);
  }

  function createMatch() {
    if (!identity || !report) return;
    setMatchError("");

    try {
      const nextMatch = findBestMatch({
        identity,
        report,
        mode,
        boundaries: { acceptSameGender, acceptOppositeGender },
        candidates: sampleCandidates,
        beautify,
      });
      setMatch(nextMatch);
      saveParticipant({ identity, report, match: nextMatch, public: false });
    } catch (error) {
      setMatchError(error instanceof Error ? error.message : "匹配失败");
    }
  }

  function publishMatch(publicMode: boolean) {
    if (!identity || !report) return;
    saveParticipant({ identity, report, match: match ?? undefined, public: publicMode });
    setPublished(publicMode);
  }

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <Hero onCreate={revealIdentity} />

      <section id="identity" className="section-band px-4 py-14 sm:px-6 lg:px-10">
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.95fr_1.05fr]">
          <div>
            <p className="tag mb-4"><QrCode className="size-4" /> 创建身份</p>
            <h2 className="font-display text-4xl font-semibold text-[var(--ink)]">微信扫码 / 手动身份创建</h2>
            <p className="mt-4 max-w-xl leading-8 text-[var(--muted)]">
              Demo 中用手动身份模拟公众号扫码结果，生成微信昵称、头像、匿名 ID、session_id 和上传 token。
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <InfoLine icon={<ShieldCheck className="size-5" />} title="隐私先行" text="勾选说明后才能注册" />
              <InfoLine icon={<BadgeCheck className="size-5" />} title="匿名展示" text="对外优先展示匿名 ID" />
            </div>
          </div>

          <div className="panel p-5 sm:p-6">
            {!identityOpen ? (
              <div className="flex min-h-72 flex-col items-center justify-center text-center">
                <div className="mb-5 grid size-32 place-items-center border border-[var(--border)] bg-[var(--paper-strong)]">
                  <QrCode className="size-16 text-[var(--rose)]" />
                </div>
                <button className="btn-primary" onClick={() => setIdentityOpen(true)}>
                  <QrCode className="size-4" /> 开始创建身份
                </button>
              </div>
            ) : (
              <form className="space-y-5" onSubmit={submitIdentity}>
                <div>
                  <label className="mb-2 block text-sm font-semibold" htmlFor="nickname">
                    微信昵称
                  </label>
                  <input
                    id="nickname"
                    value={nickname}
                    onChange={(event) => setNickname(event.target.value)}
                    className="w-full rounded-lg border border-[var(--border)] bg-white px-4 py-3"
                    placeholder="黑客松用户"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold" htmlFor="avatar">
                    微信头像 URL
                  </label>
                  <input
                    id="avatar"
                    value={avatarUrl}
                    onChange={(event) => setAvatarUrl(event.target.value)}
                    className="w-full rounded-lg border border-[var(--border)] bg-white px-4 py-3"
                    placeholder="可留空，系统使用默认头像"
                  />
                </div>
                <fieldset>
                  <legend className="mb-2 text-sm font-semibold">匹配身份边界</legend>
                  <div className="flex flex-wrap gap-3">
                    <Radio label="女性" value="female" current={gender} onChange={setGender} />
                    <Radio label="男性" value="male" current={gender} onChange={setGender} />
                    <Radio label="不透露" value="unknown" current={gender} onChange={setGender} />
                  </div>
                </fieldset>
                <label className="flex items-start gap-3 rounded-lg border border-[var(--border)] bg-[var(--paper-strong)] p-4 text-sm leading-7">
                  <input
                    type="checkbox"
                    checked={privacyAccepted}
                    onChange={(event) => setPrivacyAccepted(event.target.checked)}
                    className="mt-1 size-4"
                  />
                  <span>我已阅读并同意隐私说明：原始内容只用于本次情绪人格分析，不公开展示，不用于其他商业用途，可随时删除。</span>
                </label>
                {identityError ? <p className="text-sm text-[var(--rose)]">{identityError}</p> : null}
                <button className="btn-primary w-full" type="submit">
                  <Sparkles className="size-4" /> 生成专属身份
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      <section id="agent" className="px-4 py-14 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="tag mb-4"><Clipboard className="size-4" /> Agent 命令</p>
              <h2 className="font-display text-4xl font-semibold">复制下面这条命令</h2>
              <p className="mt-3 max-w-2xl leading-8 text-[var(--muted)]">
                发给 Codex、Claude Code、OpenClaw、Cursor 或其他本地 Agent。命令中包含 session_id、上传 token 和加密后的目录规则。
              </p>
            </div>
            <button className="btn-secondary" disabled={!identity} onClick={copyCommand}>
              {copied ? <Check className="size-4" /> : <Clipboard className="size-4" />}
              {copied ? "已复制" : "复制命令"}
            </button>
          </div>

          <div className="panel overflow-hidden">
            <div className="border-b border-[var(--border)] bg-[var(--paper-strong)] px-5 py-3 text-sm text-[var(--muted)]">
              {identity ? `${identity.anonymousId} · ${identity.sessionId}` : "请先创建身份"}
            </div>
            <pre className="overflow-x-auto whitespace-pre-wrap p-5 text-sm leading-7 text-[var(--indigo)]">
              {identity ? agentCommand : "身份创建后将生成专属 Agent 命令"}
            </pre>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            <DataSource name="黑客松作业目录" status="真实接入" active />
            {advancedSources.map((source) => (
              <DataSource key={source} name={source} status="高级数据源" />
            ))}
          </div>
        </div>
      </section>

      <section id="upload" className="section-band px-4 py-14 sm:px-6 lg:px-10">
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="tag mb-4"><ScanLine className="size-4" /> Markdown 扫描</p>
            <h2 className="font-display text-4xl font-semibold">只扫描指定黑客松作业目录</h2>
            <p className="mt-4 leading-8 text-[var(--muted)]">
              默认模糊匹配「AI内容获客资产库」，只读取 Markdown 文件。图片、视频、压缩包和系统文件会被忽略。
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button className="btn-primary" disabled={!identity} onClick={scanDemoDirectory}>
                <ScanLine className="size-4" /> 扫描指定作业目录
              </button>
              <label className="btn-secondary">
                <Upload className="size-4" /> 选择 Markdown
                <input className="sr-only" type="file" accept=".md,.mdx" multiple onChange={handleFileInput} />
              </label>
            </div>
          </div>

          <div className="panel p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h3 className="text-xl font-semibold">待读取文件列表</h3>
              <span className="tag">{files.length} 个 Markdown</span>
            </div>
            {scanned ? (
              <p className="mb-4 rounded-lg border border-[var(--border)] bg-white px-4 py-3 text-sm text-[var(--muted)]">
                已匹配目录：AI内容获客资产库
              </p>
            ) : null}
            <div className="space-y-3">
              {scanned && files.length === 0 ? (
                <p className="rounded-lg border border-[var(--border)] p-4 text-sm text-[var(--muted)]">
                  没有找到可读取的 Markdown 文件。
                </p>
              ) : null}
              {files.map((file) => (
                <div className="panel-soft flex items-start gap-3 p-3" key={file.path}>
                  <FileText className="mt-1 size-5 text-[var(--rose)]" />
                  <div className="min-w-0">
                    <p className="break-words text-sm font-semibold">{file.path}</p>
                    <p className="mt-1 text-xs text-[var(--muted)]">{file.content.length} 字符</p>
                  </div>
                </div>
              ))}
            </div>
            <label className="mt-5 flex items-start gap-3 rounded-lg border border-[var(--border)] bg-[var(--paper-strong)] p-4 text-sm leading-7">
              <input
                type="checkbox"
                checked={agentConsent}
                onChange={(event) => setAgentConsent(event.target.checked)}
                className="mt-1 size-4"
              />
              <span>我同意读取指定目录下的 Markdown 文档，用于生成本次情绪人格分析报告。</span>
            </label>
            <button className="btn-primary mt-5 w-full" disabled={!identity || !agentConsent || files.length === 0} onClick={analyzeUpload}>
              <Wand2 className="size-4" /> 确认读取并上传
            </button>
          </div>
        </div>
      </section>

      {report ? (
        <ReportSection report={report} analysisDone={analysisDone} onEnterMode={enterMode} />
      ) : null}

      <section id="match" className="section-band px-4 py-14 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8">
            <p className="tag mb-4"><Boxes className="size-4" /> 情绪盲盒匹配</p>
            <h2 className="font-display text-4xl font-semibold">选择此刻想打开的连接</h2>
          </div>

          <div className="grid gap-4 md:grid-cols-4">
            <ModeButton active={mode === "heart"} onClick={() => enterMode("heart")} label="进入心动盲盒" />
            <ModeButton active={mode === "healing"} onClick={() => enterMode("healing")} label="进入治愈盲盒" />
            <ModeButton active={mode === "buddy"} onClick={() => enterMode("buddy")} label="进入搭子盲盒" />
            <ModeButton active={mode === "startup"} onClick={() => enterMode("startup")} label="进入创业盲盒" />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
            <div className="panel p-5">
              <h3 className="mb-4 text-xl font-semibold">匹配边界</h3>
              <div className="space-y-3">
                <Checkbox label="接受异性匹配" checked={acceptOppositeGender} onChange={setAcceptOppositeGender} />
                <Checkbox label="接受同性匹配" checked={acceptSameGender} onChange={setAcceptSameGender} />
                <Checkbox label="开启情绪美颜" checked={beautify} onChange={setBeautify} />
              </div>
              {matchError ? <p className="mt-4 text-sm text-[var(--rose)]">{matchError}</p> : null}
              <button className="btn-primary mt-6 w-full" disabled={!identity || !report} onClick={createMatch}>
                <HeartHandshake className="size-4" /> 生成匹配结果
              </button>
            </div>

            <div className="panel p-5">
              {match ? (
                <div className="rise-in">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="text-sm text-[var(--muted)]">对方匿名 ID</p>
                      <h3 className="mt-1 font-display text-3xl font-semibold">{match.partner.anonymousId}</h3>
                      <p className="mt-2 text-[var(--muted)]">{match.partner.persona}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {match.partner.tags.map((tag) => (
                        <span className="tag" key={tag}>{tag}</span>
                      ))}
                    </div>
                  </div>
                  <div className="mt-6 grid gap-3 sm:grid-cols-5">
                    <Score label="心动指数" value={match.indices.heart} />
                    <Score label="治愈指数" value={match.indices.healing} />
                    <Score label="搭子指数" value={match.indices.buddy} />
                    <Score label="创业指数" value={match.indices.startup} />
                    <Score label="危险指数" value={match.indices.danger} />
                  </div>
                  <div className="mt-6 grid gap-4 md:grid-cols-2">
                    <TextBlock title="双人关系报告" text={match.duoReport} />
                    <TextBlock title="第一条消息建议" text={match.firstMessage} />
                  </div>
                  <div className="mt-5 rounded-lg border border-[var(--border)] bg-[var(--paper-strong)] p-4">
                    <p className="text-sm font-semibold">给对方 AI 发消息</p>
                    <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
                      请以我的语气，向 {match.partner.anonymousId} 发起一个低压但真诚的开场，主题是一起完成一个 15 分钟的小任务。
                    </p>
                  </div>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <button className="btn-primary" onClick={() => publishMatch(true)}>
                      <MonitorUp className="size-4" /> 公开参与活动
                    </button>
                    <button className="btn-secondary" onClick={() => publishMatch(false)}>
                      <ShieldCheck className="size-4" /> 全程匿名
                    </button>
                  </div>
                  {published ? (
                    <div className="mt-5 flex flex-col gap-3 rounded-lg border border-[var(--border)] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
                      <p className="font-semibold">大屏匿名展示已更新</p>
                      <Link className="btn-secondary" href="/screen">
                        查看活动大屏 <ArrowRight className="size-4" />
                      </Link>
                    </div>
                  ) : null}
                </div>
              ) : (
                <div className="grid min-h-72 place-items-center text-center text-[var(--muted)]">
                  <div>
                    <Boxes className="mx-auto mb-4 size-12 text-[var(--rose)]" />
                    <p>生成报告后，选择一种盲盒模式开始匹配。</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function Hero({ onCreate }: { onCreate: () => void }) {
  return (
    <header className="relative min-h-[92vh] overflow-hidden text-white">
      <img
        className="absolute inset-0 size-full object-cover"
        src="https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=1800&auto=format&fit=crop"
        alt="一只打开的礼物盒，象征 MoodBox 情绪盲盒"
      />
      <div className="hero-mask absolute inset-0" />
      <nav className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-10">
        <div className="font-display text-2xl font-semibold tracking-wide">MoodBox AI</div>
        <Link className="rounded-full border border-white/40 px-4 py-2 text-sm backdrop-blur" href="/screen">
          活动大屏
        </Link>
      </nav>
      <div className="relative z-10 mx-auto flex max-w-7xl flex-col justify-center px-4 pb-24 pt-20 sm:px-6 lg:px-10">
        <p className="mb-5 inline-flex w-fit items-center gap-2 rounded-full border border-white/35 bg-white/10 px-4 py-2 text-sm backdrop-blur">
          <Sparkles className="size-4" /> AI Native 情绪连接产品
        </p>
        <h1 className="max-w-3xl font-display text-6xl font-semibold leading-none sm:text-7xl lg:text-8xl">
          AI情绪盲盒
        </h1>
        <p className="mt-6 max-w-2xl text-xl leading-9 text-white/88">
          让 AI 接住你的情绪，开出一个此刻最懂你的人。
        </p>
        <p className="mt-4 max-w-2xl leading-8 text-white/76">
          复制一条命令给你的 AI Agent，它会在你的授权范围内读取指定知识库，帮你建立数字分身。
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button className="btn-primary bg-white text-[var(--ink)] hover:bg-[var(--paper-strong)]" onClick={onCreate}>
            <QrCode className="size-4" /> 微信扫码创建身份
          </button>
          <a className="btn-secondary border-white/45 bg-white/10 text-white hover:bg-white/20" href="#agent">
            查看 Demo 闭环 <ArrowRight className="size-4" />
          </a>
        </div>
      </div>
    </header>
  );
}

function ReportSection({
  report,
  analysisDone,
  onEnterMode,
}: {
  report: MoodReport;
  analysisDone: boolean;
  onEnterMode: (mode: MatchMode) => void;
}) {
  return (
    <section id="report" className="px-4 py-14 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <p className="tag mb-4"><CloudSun className="size-4" /> AI 情绪人格分析</p>
          <h2 className="font-display text-4xl font-semibold">今日情绪天气</h2>
        </div>

        <div className="mb-6 grid gap-3 md:grid-cols-5">
          {progressSteps.map((step) => (
            <div className="panel-soft flex items-center gap-2 p-3 text-sm" key={step}>
              <Check className={`size-4 ${analysisDone ? "text-[var(--sage)]" : "text-[var(--muted)]"}`} />
              {step}
            </div>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="panel p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-sm text-[var(--muted)]">人格符号</p>
                <h3 className="mt-1 font-display text-5xl font-semibold">{report.personalitySymbol}</h3>
                <p className="mt-3 text-lg text-[var(--rose)]">{report.moodWeather} · MBTI {report.mbti}</p>
              </div>
              <div className="rounded-lg border border-[var(--border)] bg-[var(--paper-strong)] px-4 py-3 text-center">
                <p className="text-xs text-[var(--muted)]">当前能量值</p>
                <p className="font-display text-4xl font-semibold">{report.energyValue}</p>
              </div>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <Metric label="社交电量" value={report.socialBattery} />
              <Metric label="被理解需求" value={report.understoodNeed} />
              <Metric label="压力云层" value={report.pressureCloud} />
              <Metric label="行动能量" value={report.actionEnergy} />
            </div>
            <div className="mt-6 rounded-lg border border-[var(--border)] bg-[var(--paper-strong)] p-4">
              <h4 className="mb-2 font-semibold">情绪美颜卡</h4>
              <p className="leading-8 text-[var(--muted)]">{report.emotionBeautyCard}</p>
            </div>
          </div>

          <div className="grid gap-4">
            <div className="panel p-5">
              <h3 className="mb-3 text-xl font-semibold">agent定时沟通</h3>
              <ul className="space-y-2">
                {report.todayAdvice.map((item) => (
                  <li className="flex gap-2 leading-7" key={item}><Check className="mt-1 size-4 text-[var(--sage)]" /> {item}</li>
                ))}
              </ul>
            </div>
            <div className="panel p-5">
              <h3 className="mb-3 text-xl font-semibold">今日不建议事项</h3>
              <ul className="space-y-2">
                {report.notToday.map((item) => (
                  <li className="flex gap-2 leading-7" key={item}><ShieldCheck className="mt-1 size-4 text-[var(--rose)]" /> {item}</li>
                ))}
              </ul>
            </div>
            <div className="panel p-5">
              <h3 className="mb-3 text-xl font-semibold">智能心理复盘</h3>
              <div className="space-y-3">
                {report.trend.map((point) => (
                  <div key={point.label}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span>{point.label}</span>
                      <span className="text-[var(--muted)]">能量 {point.energy} / 压力 {point.pressure}</span>
                    </div>
                    <div className="meter"><span style={{ width: `${point.energy}%` }} /></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          <TextBlock title="高频情绪关键词" text={report.tags.join(" · ")} />
          <TextBlock title="关系需求" text={report.relationshipNeeds} />
          <TextBlock title="情绪急救包" text="把任务缩小，把解释延后，把感受先放到一个可信的容器里。" />
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <button className="btn-primary" onClick={() => onEnterMode("heart")}>进入心动盲盒</button>
          <button className="btn-secondary" onClick={() => onEnterMode("healing")}>进入治愈盲盒</button>
          <button className="btn-secondary" onClick={() => onEnterMode("buddy")}>进入搭子盲盒</button>
          <button className="btn-secondary" onClick={() => onEnterMode("startup")}>进入创业盲盒</button>
        </div>
      </div>
    </section>
  );
}

function InfoLine({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <div className="panel-soft flex gap-3 p-4">
      <div className="text-[var(--rose)]">{icon}</div>
      <div>
        <p className="font-semibold">{title}</p>
        <p className="mt-1 text-sm text-[var(--muted)]">{text}</p>
      </div>
    </div>
  );
}

function Radio({
  label,
  value,
  current,
  onChange,
}: {
  label: string;
  value: Gender;
  current: Gender;
  onChange: (value: Gender) => void;
}) {
  return (
    <label className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-white px-4 py-2 text-sm">
      <input type="radio" checked={current === value} onChange={() => onChange(value)} />
      {label}
    </label>
  );
}

function Checkbox({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-3 rounded-lg border border-[var(--border)] bg-white px-4 py-3">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      {label}
    </label>
  );
}

function DataSource({ name, status, active = false }: { name: string; status: string; active?: boolean }) {
  return (
    <div className={`panel-soft p-4 ${active ? "border-[var(--rose)] bg-[var(--paper-strong)]" : ""}`}>
      <p className="font-semibold">{name}</p>
      <p className="mt-2 text-sm text-[var(--muted)]">{status}</p>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="mb-2 flex justify-between text-sm">
        <span>{label}</span>
        <span className="font-semibold">{value}</span>
      </div>
      <div className="meter"><span style={{ width: `${value}%` }} /></div>
    </div>
  );
}

function Score({ label, value }: { label: string; value: number }) {
  return (
    <div className="panel-soft p-3 text-center">
      <p className="text-xs text-[var(--muted)]">{label}</p>
      <p className="mt-1 font-display text-3xl font-semibold">{value}</p>
    </div>
  );
}

function TextBlock({ title, text }: { title: string; text: string }) {
  return (
    <div className="panel p-5">
      <h3 className="mb-2 text-lg font-semibold">{title}</h3>
      <p className="leading-8 text-[var(--muted)]">{text}</p>
    </div>
  );
}

function ModeButton({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      className={`rounded-lg border px-4 py-5 text-left font-semibold transition ${
        active ? "border-[var(--rose)] bg-[var(--paper-strong)] text-[var(--rose)]" : "border-[var(--border)] bg-white text-[var(--ink)]"
      }`}
      onClick={onClick}
    >
      <span className="flex items-center justify-between gap-3">
        {label}
        <ArrowRight className="size-4" />
      </span>
    </button>
  );
}
