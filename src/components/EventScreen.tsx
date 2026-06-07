"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, CloudSun, HeartHandshake, MonitorUp, RotateCcw, Users } from "lucide-react";
import { buildEventDashboard, type EventDashboard } from "@/lib/moodbox";
import { loadParticipants, seedParticipants } from "@/lib/moodbox-storage";

export function EventScreen() {
  const [dashboard, setDashboard] = useState<EventDashboard>(() => buildEventDashboard(seedParticipants));
  const [participants, setParticipants] = useState(seedParticipants);

  function refresh() {
    const nextParticipants = loadParticipants();
    setParticipants(nextParticipants);
    setDashboard(buildEventDashboard(nextParticipants));
  }

  useEffect(() => {
    const frame = window.requestAnimationFrame(refresh);
    return () => window.cancelAnimationFrame(frame);
  }, []);

  return (
    <main className="paper-grid min-h-screen bg-[var(--background)] px-4 py-8 text-[var(--foreground)] sm:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-col gap-4 border-b border-[var(--border)] pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="tag mb-4"><MonitorUp className="size-4" /> MoodBox AI 活动社交模式</p>
            <h1 className="font-display text-5xl font-semibold">大屏匿名展示</h1>
            <p className="mt-3 max-w-2xl leading-8 text-[var(--muted)]">
              只展示匿名聚合数据、用户主动公开的匹配结果，以及偏娱乐化的非伤害性称号。
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button className="btn-secondary" onClick={refresh}>
              <RotateCcw className="size-4" /> 刷新
            </button>
            <Link className="btn-primary" href="/">
              <ArrowLeft className="size-4" /> 返回网站
            </Link>
          </div>
        </header>

        <section className="grid gap-4 md:grid-cols-3">
          <BigNumber icon={<Users className="size-6" />} label="当前参与人数" value={dashboard.participantCount} />
          <BigNumber icon={<MonitorUp className="size-6" />} label="主动公开人数" value={dashboard.publicParticipantCount} />
          <BigNumber icon={<HeartHandshake className="size-6" />} label="公开匹配结果" value={dashboard.publicMatches.length} />
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="panel p-5">
            <h2 className="mb-5 flex items-center gap-2 text-2xl font-semibold">
              <CloudSun className="size-6 text-[var(--rose)]" /> 全场情绪天气分布
            </h2>
            <div className="space-y-4">
              {dashboard.emotionWeatherDistribution.map((item) => (
                <div key={item.weather}>
                  <div className="mb-2 flex justify-between text-sm">
                    <span>{item.weather}</span>
                    <span>{item.count} 人</span>
                  </div>
                  <div className="meter">
                    <span style={{ width: `${Math.min(100, item.count * 24)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="panel p-5">
            <h2 className="mb-5 text-2xl font-semibold">全场安全称号</h2>
            <div className="grid gap-3">
              {dashboard.safeSpotlights.map((spotlight) => (
                <div className="panel-soft p-4 text-lg" key={spotlight}>{spotlight}</div>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="panel p-5">
            <h2 className="mb-5 text-2xl font-semibold">主动公开的匹配</h2>
            <div className="space-y-3">
              {dashboard.publicMatches.length ? (
                dashboard.publicMatches.map((match) => (
                  <div className="panel-soft p-4" key={`${match.anonymousId}-${match.partnerId}`}>
                    <p className="font-semibold">{match.anonymousId} × {match.partnerId}</p>
                    <p className="mt-2 text-sm text-[var(--muted)]">{match.summary}</p>
                  </div>
                ))
              ) : (
                <p className="text-[var(--muted)]">等待用户主动公开匹配结果。</p>
              )}
            </div>
          </div>

          <div className="panel p-5">
            <h2 className="mb-5 text-2xl font-semibold">匿名人格流</h2>
            <div className="grid gap-3">
              {participants.slice(0, 8).map((participant) => (
                <div className="panel-soft flex items-center justify-between gap-3 p-4" key={participant.anonymousId}>
                  <div>
                    <p className="font-semibold">{participant.anonymousId}</p>
                    <p className="mt-1 text-sm text-[var(--muted)]">{participant.report.personalitySymbol} · {participant.report.moodWeather}</p>
                  </div>
                  <span className="tag">{participant.public ? "已公开" : "匿名"}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function BigNumber({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className="panel p-5">
      <div className="mb-4 text-[var(--rose)]">{icon}</div>
      <p className="text-sm text-[var(--muted)]">{label}</p>
      <p className="mt-2 font-display text-6xl font-semibold">{value}</p>
    </div>
  );
}
