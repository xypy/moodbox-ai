"use client";

import { useEffect, useState } from "react";
import { LogOut, QrCode, UserRound } from "lucide-react";

type SessionUser = {
  anonymousId: string;
  nickname: string;
  avatarUrl?: string | null;
};

export function UserAuthMenu() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;

    fetch("/api/auth/session", { cache: "no-store" })
      .then((response) => response.json() as Promise<{ user: SessionUser | null }>)
      .then((data) => {
        if (active) setUser(data.user);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setReady(true);
      });

    return () => {
      active = false;
    };
  }, []);

  if (!ready) {
    return (
      <div className="fixed right-5 top-5 z-30 rounded-full border border-[var(--border)] bg-white/72 px-4 py-2 text-sm text-[var(--muted)] shadow-lg backdrop-blur-md">
        检查登录中
      </div>
    );
  }

  if (!user) {
    return (
      <a
        className="fixed right-5 top-5 z-30 inline-flex items-center gap-2 rounded-full border border-[var(--rose)]/30 bg-white/82 px-4 py-2 text-sm font-semibold text-[var(--rose)] shadow-lg backdrop-blur-md transition hover:-translate-y-0.5"
        href="/start"
      >
        <QrCode className="h-4 w-4" />
        微信登录
      </a>
    );
  }

  return (
    <div className="fixed right-5 top-5 z-30 flex items-center gap-2 rounded-full border border-[var(--border)] bg-white/86 px-2 py-2 shadow-lg backdrop-blur-md">
      <a className="flex min-w-0 items-center gap-2 pl-1 pr-2" href="/identity">
        <span
          aria-hidden="true"
          className="grid h-8 w-8 flex-shrink-0 place-items-center rounded-full bg-[var(--paper-strong)] bg-cover bg-center text-[var(--rose)]"
          style={user.avatarUrl ? { backgroundImage: `url(${user.avatarUrl})` } : undefined}
        >
          {!user.avatarUrl ? <UserRound className="h-4 w-4" /> : null}
        </span>
        <span className="hidden max-w-28 truncate text-sm font-semibold text-[var(--ink)] sm:block">
          {user.nickname}
        </span>
      </a>
      <a
        aria-label="退出登录"
        className="grid h-8 w-8 place-items-center rounded-full text-[var(--muted)] transition hover:bg-[var(--paper-strong)] hover:text-[var(--rose)]"
        href="/api/auth/logout"
      >
        <LogOut className="h-4 w-4" />
      </a>
    </div>
  );
}
