"use client";

import { useState } from "react";
import { Check, Clipboard } from "lucide-react";

export function AgentCommandCard({ command }: { command: string }) {
  const [copied, setCopied] = useState(false);

  async function copyCommand() {
    await navigator.clipboard.writeText(command);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div className="rounded-lg border border-[var(--border)] bg-white/84 shadow-[0_18px_60px_rgba(82,52,31,0.1)]">
      <div className="flex flex-col gap-3 border-b border-[var(--border)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 font-semibold text-[var(--ink)]">
          <Clipboard className="h-4 w-4 text-[var(--rose)]" />
          专属 Agent 安装命令
        </div>
        <button className="btn-primary px-4 py-2 text-sm" onClick={copyCommand} type="button">
          {copied ? <Check className="h-4 w-4" /> : <Clipboard className="h-4 w-4" />}
          {copied ? "已复制" : "一键复制"}
        </button>
      </div>
      <pre className="max-h-80 overflow-x-auto whitespace-pre-wrap break-words p-5 text-sm leading-7 text-[var(--indigo)]">
        {command}
      </pre>
    </div>
  );
}
