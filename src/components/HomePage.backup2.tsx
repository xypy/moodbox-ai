"use client";

import Image from "next/image";
import { useState } from "react";
import {
  Sparkles,
  Heart,
  Zap,
  TrendingUp,
  Users,
  ArrowRight,
  QrCode,
  Brain,
  Compass,
  Calendar,
  Radar,
  MessageSquare,
  FileText,
  Mic,
  BookOpen,
  Code
} from "lucide-react";

export function HomePage() {
  const [showQR, setShowQR] = useState(false);

  return (
    <div className="min-h-screen">
      {/* 第一屏：微信扫码创建身份 */}
      <section className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-[var(--background)] via-[var(--paper-strong)] to-[var(--background)]">
        {/* 背景装饰 */}
        <div className="absolute inset-0 paper-grid opacity-20" />

        {/* 动态光晕效果 */}
        <div className="absolute left-1/4 top-1/4 h-[500px] w-[500px] animate-pulse-glow rounded-full bg-gradient-to-br from-[var(--rose)]/20 via-[var(--gold)]/10 to-transparent blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 h-[500px] w-[500px] animate-pulse-glow rounded-full bg-gradient-to-br from-[var(--gold)]/20 via-[var(--rose)]/10 to-transparent blur-3xl" style={{ animationDelay: '1s' }} />
        <div className="absolute left-1/2 top-1/2 h-[400px] w-[400px] -translate-x-1/2 -translate-y-1/2 animate-pulse-glow rounded-full bg-gradient-to-br from-[var(--sage)]/15 to-transparent blur-3xl" style={{ animationDelay: '2s' }} />

        {/* 装饰性元素 */}
        <div className="absolute left-10 top-20 h-2 w-2 rounded-full bg-[var(--rose)]/40 animate-float" />
        <div className="absolute right-20 top-40 h-3 w-3 rounded-full bg-[var(--gold)]/40 animate-float" style={{ animationDelay: '0.5s' }} />
        <div className="absolute left-1/4 bottom-32 h-2 w-2 rounded-full bg-[var(--sage)]/40 animate-float" style={{ animationDelay: '1s' }} />
        <div className="absolute right-1/4 bottom-20 h-3 w-3 rounded-full bg-[var(--rose)]/40 animate-float" style={{ animationDelay: '1.5s' }} />

        <div className="relative z-10 mx-auto max-w-5xl px-6 text-center">
          {/* Logo 和标题 */}
          <div className="mb-8 inline-flex items-center gap-3 rounded-full border border-[var(--rose)]/30 bg-white/90 px-6 py-3 shadow-lg backdrop-blur-md">
            <Sparkles className="h-5 w-5 animate-pulse text-[var(--rose)]" />
            <span className="font-display text-lg font-semibold text-[var(--ink)]">MoodBox AI</span>
          </div>

          <h1 className="font-display text-6xl font-bold leading-tight text-[var(--ink)] md:text-7xl lg:text-8xl">
            AI情绪盲盒
          </h1>

          {/* 主标语 */}
          <p className="mx-auto mt-10 max-w-3xl text-xl leading-relaxed text-[var(--ink)] md:text-2xl font-medium">
            让 AI 接住你的情绪，开出一个此刻最懂你的人
          </p>

          {/* 副标语 */}
          <p className="mt-6 text-base text-[var(--muted)]">
            AI Native 知识库产品，从你的 AI 知识库管理你的心理状态
          </p>

          {/* CTA 按钮 */}
          <div className="mt-12 mb-24 flex flex-col items-center gap-4">
            <button
              onClick={() => setShowQR(true)}
              className="group relative overflow-hidden rounded-full bg-gradient-to-r from-[var(--rose)] to-[var(--gold)] px-8 py-4 text-base font-semibold text-white shadow-xl transition-all hover:scale-105 hover:shadow-[0_20px_50px_rgba(198,74,116,0.3)]"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-[var(--gold)] to-[var(--rose)] opacity-0 transition-opacity group-hover:opacity-100" />
              <span className="relative flex items-center gap-2">
                <Sparkles className="h-5 w-5 transition-transform group-hover:scale-110" />
                现在立刻加入你的 Agent
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </span>
            </button>

            <div className="text-center">
              <p className="text-xs text-[var(--muted)] mb-2">支持 Agent</p>
              <div className="flex flex-wrap items-center justify-center gap-3 text-sm text-[var(--muted)]">
                <span className="rounded-full border border-[var(--border)] bg-white/60 px-3 py-1">Codex</span>
                <span className="rounded-full border border-[var(--border)] bg-white/60 px-3 py-1">Claude Code</span>
                <span className="rounded-full border border-[var(--border)] bg-white/60 px-3 py-1">OpenClaw</span>
                <span className="rounded-full border border-[var(--border)] bg-white/60 px-3 py-1">Hermes</span>
                <span className="rounded-full border border-[var(--border)] bg-white/60 px-3 py-1">Workbuddy</span>
              </div>
            </div>
          </div>
        </div>

        {/* 滚动提示 */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="flex flex-col items-center gap-2 text-[var(--muted)]">
            <span className="text-sm">向下滚动探索</span>
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </div>
        </div>

        {/* 二维码弹窗 */}
        {showQR && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
            onClick={() => setShowQR(false)}
          >
            <div
              className="panel relative mx-4 max-w-md p-8"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setShowQR(false)}
                className="absolute right-4 top-4 text-[var(--muted)] hover:text-[var(--ink)]"
              >
                ✕
              </button>
              <h3 className="mb-6 text-center font-display text-2xl font-bold">扫码创建身份</h3>
              <div className="aspect-square w-full rounded-lg bg-[var(--paper-strong)] p-4">
                {/* 这里放置实际的二维码 */}
                <div className="flex h-full items-center justify-center text-[var(--muted)]">
                  <QrCode className="h-32 w-32" />
                </div>
              </div>
              <p className="mt-4 text-center text-sm text-[var(--muted)]">
                使用微信扫描二维码完成身份创建
              </p>
            </div>
          </div>
        )}
      </section>

      {/* 第二屏：产品核心定位 */}
      <section className="relative overflow-hidden py-32">
        <div className="section-band absolute inset-0" />

        <div className="relative z-10 mx-auto max-w-6xl px-6">
          <div className="text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[var(--rose)]/30 bg-[var(--rose-soft)] px-4 py-2">
              <Brain className="h-4 w-4 text-[var(--rose)]" />
              <span className="text-sm font-semibold text-[var(--rose)]">AI 时代的情绪连接</span>
            </div>

            <h2 className="font-display text-5xl font-bold text-[var(--ink)] md:text-6xl">
              AI 不只应该理解工作<br />
              也应该理解人本身
            </h2>

            <p className="mx-auto mt-8 max-w-3xl text-xl leading-relaxed text-[var(--muted)]">
              让 AI 成为人与人重新连接的入口，帮助人被理解、被看见、被连接
            </p>
          </div>

          {/* 核心价值点 */}
          <div className="mt-20 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <ValueCard
              icon={<Brain className="h-8 w-8" />}
              title="理解你的情绪"
              description="从你的创作、笔记和表达痕迹里，识别此刻的情绪天气、压力云层与能量水平"
            />
            <ValueCard
              icon={<Compass className="h-8 w-8" />}
              title="看见真实的自己"
              description="把复杂的自我状态整理成一张人格卡，让你知道自己真正需要什么、适合什么"
            />
            <ValueCard
              icon={<Calendar className="h-8 w-8" />}
              title="周期心理管理"
              description="持续复盘今天、最近 7 天和 30 天的能量变化，提前看见情绪波动和恢复节奏"
            />
            <ValueCard
              icon={<Users className="h-8 w-8" />}
              title="连接对的人"
              description="基于人格符号、社交电量和关系需求，匹配此刻更适合靠近的人"
            />
          </div>

          {/* 数据来源和流程 */}
          <div className="mt-32">
            <h3 className="mb-12 text-center font-display text-3xl font-bold text-[var(--ink)]">
              从你的数字足迹中，理解真实的你
            </h3>

            <div className="grid gap-6 md:grid-cols-3 lg:grid-cols-5">
              <DataSourceCard
                icon={<BookOpen className="h-7 w-7" />}
                title="知识库"
                description="笔记、文档"
              />
              <DataSourceCard
                icon={<MessageSquare className="h-7 w-7" />}
                title="微信记录"
                description="聊天表达习惯"
              />
              <DataSourceCard
                icon={<FileText className="h-7 w-7" />}
                title="创作内容"
                description="自媒体文章"
              />
              <DataSourceCard
                icon={<Mic className="h-7 w-7" />}
                title="飞书妙记"
                description="语音转文字"
              />
              <DataSourceCard
                icon={<Code className="h-7 w-7" />}
                title="AI 对话"
                description="思考轨迹"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 场景1：个人情绪人格报告 */}
      <SceneSection
        number="01"
        title="情绪人格报告"
        subtitle="AI 从你的表达里，看见真实的你"
        icon={<Sparkles className="h-12 w-12" />}
        features={[
          { icon: <Brain />, label: "MBTI 人格分析", desc: "深度解析你的性格倾向" },
          { icon: <Zap />, label: "近期能量状态", desc: "可视化你的心理能量变化" },
          { icon: <Heart />, label: "社交电量", desc: "了解你的社交需求和边界" },
          { icon: <TrendingUp />, label: "行动能量", desc: "识别你当下的行动力水平" }
        ]}
        image="/demo-report.png"
      />

      {/* 场景2：情绪盲盒匹配 */}
      <SceneSection
        number="02"
        title="情绪盲盒匹配"
        subtitle="找到此刻最适合你的那个人"
        icon={<Heart className="h-12 w-12" />}
        features={[
          { icon: <Heart />, label: "心动盲盒", desc: "寻找恋爱对象" },
          { icon: <Sparkles />, label: "治愈盲盒", desc: "情绪陪伴对象" },
          { icon: <Users />, label: "搭子盲盒", desc: "生活伙伴" },
          { icon: <Zap />, label: "创业盲盒", desc: "创业合作伙伴" }
        ]}
        image="/demo-match.png"
        reverse
      />

      {/* 场景3：周期情绪复盘 */}
      <SceneSection
        number="03"
        title="周期情绪复盘"
        subtitle="追踪你的情绪变化轨迹"
        icon={<Calendar className="h-12 w-12" />}
        features={[
          { icon: <TrendingUp />, label: "情绪趋势", desc: "可视化情绪波动曲线" },
          { icon: <Zap />, label: "能量变化", desc: "追踪心理能量起伏" },
          { icon: <Brain />, label: "高频情绪", desc: "识别主导情绪关键词" },
          { icon: <Compass />, label: "行动建议", desc: "基于状态的个性化建议" }
        ]}
        image="/demo-cycle.png"
      />

      {/* 场景4：活动互动模式 */}
      <SceneSection
        number="04"
        title="活动互动模式"
        subtitle="让情绪连接成为社交新玩法"
        icon={<Radar className="h-12 w-12" />}
        features={[
          { icon: <Users />, label: "实时匹配墙", desc: "大屏展示匹配动态" },
          { icon: <Heart />, label: "匿名互动", desc: "保护隐私的情绪表达" },
          { icon: <Sparkles />, label: "氛围可视化", desc: "全场情绪热力图" },
          { icon: <TrendingUp />, label: "现场投票", desc: "观众参与互动投票" }
        ]}
        image="/demo-event.png"
        reverse
      />

      {/* CTA Footer */}
      <section className="relative overflow-hidden py-32">
        <div className="absolute inset-0 bg-gradient-to-b from-[var(--background)] to-[var(--paper-strong)]" />

        <div className="relative z-10 mx-auto max-w-4xl px-6 text-center">
          <h2 className="font-display text-5xl font-bold text-[var(--ink)] md:text-6xl">
            开始你的情绪探索
          </h2>

          <p className="mx-auto mt-6 max-w-2xl text-xl text-[var(--muted)]">
            让 AI 成为理解你、连接你的入口
          </p>

          <button
            onClick={() => setShowQR(true)}
            className="btn-primary mt-12 text-lg"
          >
            <QrCode className="h-5 w-5" />
            立即开始
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </section>
    </div>
  );
}

// 价值卡片组件
function ValueCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="panel group p-8 transition-all hover:-translate-y-2 hover:shadow-xl">
      <div className="mb-4 inline-flex items-center justify-center rounded-2xl bg-gradient-to-br from-[var(--rose)]/10 to-[var(--gold)]/10 p-4 text-[var(--rose)] transition-transform group-hover:scale-110">
        {icon}
      </div>
      <h3 className="mb-3 font-display text-2xl font-bold text-[var(--ink)]">{title}</h3>
      <p className="leading-relaxed text-[var(--muted)]">{description}</p>
    </div>
  );
}

// 数据来源卡片
function DataSourceCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="panel-soft group p-6 text-center transition-all hover:-translate-y-1 hover:shadow-lg">
      <div className="mb-3 flex justify-center text-[var(--rose)] transition-transform group-hover:scale-110">
        {icon}
      </div>
      <h4 className="mb-1 font-semibold text-[var(--ink)]">{title}</h4>
      <p className="text-xs text-[var(--muted)]">{description}</p>
    </div>
  );
}

// 场景展示组件
function SceneSection({
  number,
  title,
  subtitle,
  icon,
  features,
  image,
  reverse = false
}: {
  number: string;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  features: Array<{ icon: React.ReactNode; label: string; desc: string }>;
  image: string;
  reverse?: boolean;
}) {
  return (
    <section className="relative overflow-hidden py-32">
      {!reverse && <div className="section-band absolute inset-0" />}

      <div className="relative z-10 mx-auto max-w-7xl px-6">
        <div className={`grid items-center gap-16 lg:grid-cols-2 ${reverse ? "lg:flex-row-reverse" : ""}`}>
          {/* 左侧内容 */}
          <div className={reverse ? "lg:order-2" : ""}>
            <div className="mb-4 inline-flex items-center gap-3 text-[var(--muted)]">
              <span className="font-display text-4xl font-bold">{number}</span>
              <div className="h-px w-12 bg-[var(--border)]" />
            </div>

            <div className="mb-6 inline-flex items-center justify-center rounded-2xl bg-gradient-to-br from-[var(--rose)]/10 to-[var(--gold)]/10 p-4 text-[var(--rose)]">
              {icon}
            </div>

            <h2 className="font-display text-4xl font-bold text-[var(--ink)] md:text-5xl">
              {title}
            </h2>

            <p className="mt-4 text-xl text-[var(--muted)]">
              {subtitle}
            </p>

            {/* 特性列表 */}
            <div className="mt-12 grid gap-6 sm:grid-cols-2">
              {features.map((feature, index) => (
                <div key={index} className="flex gap-4">
                  <div className="flex-shrink-0 text-[var(--rose)]">
                    {feature.icon}
                  </div>
                  <div>
                    <h4 className="font-semibold text-[var(--ink)]">{feature.label}</h4>
                    <p className="mt-1 text-sm text-[var(--muted)]">{feature.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 右侧图片/演示 */}
          <div className={reverse ? "lg:order-1" : ""}>
            <div className="panel group overflow-hidden p-2 transition-all hover:-translate-y-1 hover:shadow-xl">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded">
                <Image
                  src={image}
                  alt={`${title}产品演示图`}
                  fill
                  loading="eager"
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="object-cover transition duration-500 group-hover:scale-[1.03]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[var(--ink)]/10 via-transparent to-white/10" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
