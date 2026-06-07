import { expect, test } from "@playwright/test";

test("home page shows the new MoodBox story, value module, demo images, and login entry", async ({
  page,
}) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: /AI情绪盲盒/ })).toBeVisible();
  await expect(page.getByText(/AI Native 知识库产品，从你的 AI 知识库管理你的心理状态/)).toBeVisible();
  await expect(page.getByRole("heading", { name: /AI 不只应该理解工作\s*也应该理解人本身/ })).toBeVisible();
  await expect(page.getByText(/让 AI 成为人与人重新连接的入口，帮助人被理解、被看见、被连接/)).toBeVisible();
  await expect(page.getByRole("heading", { name: /从你的AI知识库中，理解真实的你/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "AI知识库", exact: true })).toBeVisible();
  await expect(page.getByText(/从markdown中读取笔记/)).toBeVisible();
  await expect(page.getByRole("heading", { name: /微信聊天记录/ })).toBeVisible();
  await expect(page.getByText(/用微信Cli读取聊天记录/)).toBeVisible();
  await expect(page.getByRole("heading", { name: /自媒体账号/ })).toBeVisible();
  await expect(page.getByText(/抖音公众号多平台覆盖/)).toBeVisible();
  await expect(page.getByRole("heading", { name: /飞书妙记/ })).toBeVisible();
  await expect(page.getByText(/会议与语音记录/)).toBeVisible();
  await expect(page.getByRole("heading", { name: /AI对话记录/ })).toBeVisible();
  await expect(page.getByText(/和AI对话思考的轨迹/)).toBeVisible();

  await expect(page.getByRole("button", { name: /现在立刻加入你的 Agent/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /微信登录/ })).toHaveAttribute("href", "/start");

  await expect(page.getByRole("heading", { name: /理解你的情绪/ })).toBeVisible();
  await expect(page.getByText(/识别此刻的情绪天气、压力云层与能量水平/)).toBeVisible();
  await expect(page.getByRole("heading", { name: /看见真实的自己/ })).toBeVisible();
  await expect(page.getByText(/整理成一张人格卡/)).toBeVisible();
  await expect(page.getByRole("heading", { name: /周期心理管理/ })).toBeVisible();
  await expect(page.getByText(/提前看见情绪波动和恢复节奏/)).toBeVisible();
  await expect(page.getByRole("heading", { name: /连接对的人/ })).toBeVisible();
  await expect(page.getByText(/匹配此刻更适合靠近的人/)).toBeVisible();
  await expect(page.getByRole("heading", { name: /智能心理复盘/ })).toBeVisible();
  await expect(page.getByText(/心理疗愈/)).toBeVisible();
  await expect(page.getByText(/给出心理调整方案/)).toBeVisible();
  await expect(page.getByText(/agent定时沟通/)).toBeVisible();
  await expect(page.getByText(/基于智能体通知能力给出指导/)).toBeVisible();

  await expect(page.getByAltText("心理人格报告产品演示图")).toBeVisible();
  await expect(page.getByAltText("情绪盲盒匹配产品演示图")).toBeVisible();
  await expect(page.getByAltText("智能心理复盘产品演示图")).toBeVisible();
  await expect(page.getByAltText("活动社交模式产品演示图")).toBeVisible();
});

test("identity page explains the WeChat identity flow before login", async ({ page }) => {
  await page.goto("/identity");

  await expect(page.getByRole("heading", { name: /等待微信身份创建/ })).toBeVisible();
  await expect(page.getByText(/openid \/ unionid \/ 昵称 \/ 头像/)).toBeVisible();
  await expect(page.getByRole("link", { name: /微信扫码创建身份/ })).toHaveAttribute("href", "/start");
});

test("start route sends unauthenticated users to WeChat setup flow", async ({ page }) => {
  await page.goto("/start");

  await expect(page).toHaveURL(/\/identity\?status=setup_error/);
  await expect(page.getByText(/WECHAT_OPEN_APP_ID 未配置|微信登录未配置/)).toBeVisible();
});
