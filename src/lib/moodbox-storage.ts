"use client";

import {
  analyzeMoodFromMarkdown,
  buildEventDashboard,
  type EventDashboard,
  type EventParticipant,
  type Identity,
  type MatchResult,
  type MoodReport,
} from "./moodbox";

const STORAGE_KEY = "moodbox-event-participants";

const seedReportA = analyzeMoodFromMarkdown(
  "今天状态很清晰，想把项目快速跑通。适合找一个能一起复盘、一起推进的人。"
);
const seedReportB = analyzeMoodFromMarkdown(
  "最近压力有一点高，但表达欲也很强。希望有人先理解我的感受，再一起拆任务。"
);

export const seedParticipants: EventParticipant[] = [
  {
    anonymousId: "MBX-DEMO01",
    nickname: "匿名体验者",
    report: seedReportA,
    public: true,
  },
  {
    anonymousId: "MBX-DEMO02",
    nickname: "匿名体验者",
    report: seedReportB,
    public: false,
  },
];

export function loadParticipants(): EventParticipant[] {
  if (typeof window === "undefined") return seedParticipants;

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return seedParticipants;

  try {
    const parsed = JSON.parse(raw) as EventParticipant[];
    return parsed.length ? parsed : seedParticipants;
  } catch {
    return seedParticipants;
  }
}

export function saveParticipant(input: {
  identity: Identity;
  report: MoodReport;
  match?: MatchResult;
  public: boolean;
}) {
  if (typeof window === "undefined") return;

  const participants = loadParticipants().filter(
    (participant) => participant.anonymousId !== input.identity.anonymousId
  );
  participants.unshift({
    anonymousId: input.identity.anonymousId,
    nickname: input.identity.nickname,
    report: input.report,
    match: input.match,
    public: input.public,
  });
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(participants.slice(0, 30)));
}

export function loadDashboard(): EventDashboard {
  return buildEventDashboard(loadParticipants());
}
