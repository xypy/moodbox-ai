import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  analyzeMoodFromMarkdown,
  buildAgentCommand,
  buildEventDashboard,
  createIdentity,
  filterMarkdownFiles,
  findBestMatch,
  sampleCandidates,
  sampleMarkdownFiles,
} from "./moodbox";
import { processAgentUpload } from "./server/report-service";
import { buildWeChatLoginUrl, createOAuthState } from "./server/wechat-auth";

const expressiveMarkdown = `
# AI 内容获客复盘

最近我有一点焦虑，但不是崩溃。更多是一种想把事情做好的压力。
我在反复整理选题、复盘用户反馈，也在思考怎样把复杂的内容讲得更真诚。

今天最想要的是被理解，不想被催。适合先做一个小任务，把一个方向跑通。
`;

describe("MoodBox core flow", () => {
  it("creates a privacy-gated identity with anonymous ids and upload token", () => {
    const identity = createIdentity(
      {
        nickname: "黑客松用户",
        avatarUrl: "",
        gender: "female",
        privacyAccepted: true,
      },
      {
        now: new Date("2026-06-07T01:30:00+08:00"),
        random: () => 0.42,
      }
    );

    expect(identity.anonymousId).toMatch(/^MBX-[A-Z0-9]{6}$/);
    expect(identity.sessionId).toContain("sess_");
    expect(identity.uploadToken).toContain("up_");
    expect(identity.nickname).toBe("黑客松用户");
  });

  it("rejects identity creation until the privacy explanation is accepted", () => {
    expect(() =>
      createIdentity({
        nickname: "未授权用户",
        gender: "unknown",
        privacyAccepted: false,
      })
    ).toThrow(/隐私/);
  });

  it("builds an agent command without exposing the raw target directory rule", () => {
    const identity = createIdentity(
      {
        nickname: "命令测试",
        gender: "male",
        privacyAccepted: true,
      },
      { random: () => 0.12 }
    );

    const command = buildAgentCommand(identity);

    expect(command).toContain(identity.sessionId);
    expect(command).toContain(identity.uploadToken);
    expect(command).toContain("github.com");
    expect(command).toContain("--target-rule");
    expect(command).not.toContain("AI内容获客资产库");
  });

  it("filters only markdown files inside the fuzzy hackathon asset directory", () => {
    const files = filterMarkdownFiles(
      [
        { path: "/Users/me/AI内容获客资产库/day1.md", content: "第一天" },
        { path: "/Users/me/AI内容获客资产库/sub/voice.mdx", content: "语音稿" },
        { path: "/Users/me/AI内容获客资产库/poster.png", content: "binary" },
        { path: "/Users/me/Downloads/random.md", content: "无关" },
      ],
      "AI内容获客资产库"
    );

    expect(files).toHaveLength(2);
    expect(files.map((file) => file.path)).toEqual([
      "/Users/me/AI内容获客资产库/day1.md",
      "/Users/me/AI内容获客资产库/sub/voice.mdx",
    ]);
  });

  it("generates a complete emotional persona report from markdown", () => {
    const report = analyzeMoodFromMarkdown(expressiveMarkdown);

    expect(report.moodWeather).toMatch(/云|晴|雨|雾|风/);
    expect(report.mbti).toMatch(/^[EI][NS][FT][JP]$/);
    expect(report.energyValue).toBeGreaterThanOrEqual(0);
    expect(report.energyValue).toBeLessThanOrEqual(100);
    expect(report.socialBattery).toBeGreaterThanOrEqual(0);
    expect(report.understoodNeed).toBeGreaterThan(50);
    expect(report.emotionBeautyCard).toContain("你");
    expect(report.todayAdvice.length).toBeGreaterThan(0);
    expect(report.notToday.length).toBeGreaterThan(0);
    expect(report.sourceHighlights.length).toBeGreaterThan(0);
  });

  it("matches by blind-box mode and respects user matching boundaries", () => {
    const identity = createIdentity({
      nickname: "创业搭子",
      gender: "female",
      privacyAccepted: true,
    });
    const report = analyzeMoodFromMarkdown(expressiveMarkdown);
    const match = findBestMatch({
      identity,
      report,
      mode: "startup",
      boundaries: { acceptSameGender: false, acceptOppositeGender: true },
      candidates: sampleCandidates,
    });

    expect(match.mode).toBe("startup");
    expect(match.partner.gender).toBe("male");
    expect(match.indices.startup).toBeGreaterThanOrEqual(match.indices.heart - 20);
    expect(match.duoReport).toContain("适合");
    expect(match.firstMessage).toContain("可以");
  });

  it("builds an event dashboard without exposing harmful sensitive rankings", () => {
    const report = analyzeMoodFromMarkdown(expressiveMarkdown);
    const dashboard = buildEventDashboard([
      { anonymousId: "MBX-AAAAAA", nickname: "A", report, public: true },
      { anonymousId: "MBX-BBBBBB", nickname: "B", report, public: false },
    ]);

    expect(dashboard.participantCount).toBe(2);
    expect(dashboard.emotionWeatherDistribution.length).toBeGreaterThan(0);
    expect(dashboard.safeSpotlights.join(" ")).not.toMatch(/最焦虑|最低能量|最孤独|最需要被理解/);
  });

  it("builds a WeChat website QR login URL with protected state", () => {
    const originalAppId = process.env.WECHAT_OPEN_APP_ID;
    const originalRedirectUri = process.env.WECHAT_LOGIN_REDIRECT_URI;
    process.env.WECHAT_OPEN_APP_ID = "wx_test_app";
    process.env.WECHAT_LOGIN_REDIRECT_URI = "https://example.com/api/auth/wechat/callback";

    const state = createOAuthState();
    const loginUrl = buildWeChatLoginUrl({
      state,
      request: new Request("https://moodbox.test/api/auth/wechat/login"),
    });

    const url = new URL(loginUrl.replace("#wechat_redirect", ""));
    expect(url.origin).toBe("https://open.weixin.qq.com");
    expect(url.searchParams.get("appid")).toBe("wx_test_app");
    expect(url.searchParams.get("scope")).toBe("snsapi_login");
    expect(url.searchParams.get("response_type")).toBe("code");
    expect(url.searchParams.get("redirect_uri")).toBe("https://example.com/api/auth/wechat/callback");
    expect(url.searchParams.get("state")).toBe(state);

    restoreEnv("WECHAT_OPEN_APP_ID", originalAppId);
    restoreEnv("WECHAT_LOGIN_REDIRECT_URI", originalRedirectUri);
  });

  it("processes an agent upload with report and role profile fallback when cloud config is absent", async () => {
    const result = await processAgentUpload({
      sessionId: "sess_test",
      uploadToken: "up_test",
      files: sampleMarkdownFiles,
    });

    expect(result.fileCount).toBe(2);
    expect(result.report.personalitySymbol).toBeTruthy();
    expect(result.roleProfile.connectionRole).toContain("适合");
    expect(result.reportId).toBeNull();
  });

  it("runs the local agent in dry-run mode and lists authorized markdown files", () => {
    const root = mkdtempSync(join(tmpdir(), "moodbox-agent-"));
    const target = join(root, "AI内容获客资产库");
    mkdirSync(target, { recursive: true });
    writeFileSync(join(target, "day1.md"), "# Day 1\n今天想做一个温柔但清晰的产品。");
    writeFileSync(join(root, "random.md"), "# Ignore me");

    try {
      const identity = createIdentity({ nickname: "Agent", gender: "unknown", privacyAccepted: true });
      const command = buildAgentCommand(identity);
      const targetRule = command.match(/--target-rule\s+(\S+)/)?.[1];
      expect(targetRule).toBeTruthy();

      const output = execFileSync(
        "node",
        [
          join(process.cwd(), "agent/moodbox-agent/bin/moodbox-agent.mjs"),
          "--session-id",
          identity.sessionId,
          "--upload-token",
          identity.uploadToken,
          "--target-rule",
          targetRule!,
          "--upload-url",
          "http://127.0.0.1:9/api/agent/upload",
          "--root",
          root,
          "--dry-run",
          "--yes",
        ],
        { encoding: "utf8" }
      );

      expect(output).toContain("day1.md");
      expect(output).not.toContain("random.md");
      expect(output).toContain("dry-run");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});

function restoreEnv(name: string, value: string | undefined) {
  if (value === undefined) {
    delete process.env[name];
    return;
  }

  process.env[name] = value;
}
