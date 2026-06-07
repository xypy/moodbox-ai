# MoodBox AI Requirements Checklist

## P0

- 官网介绍页：`src/components/HomePage.tsx`
- 微信扫码身份创建：`/api/auth/wechat/login` + `/api/auth/wechat/callback` + `/identity`
- 微信用户数据入库：`moodbox_identities` stores openid / unionid / nickname / avatar fields
- 用户专属界面：`/identity` shows nickname, avatar, anonymous ID, and Agent command
- 登录缓存入口：`/start` sends cached users to `/identity` and new users to WeChat login
- 退出登录：`/api/auth/logout` clears identity cookies
- 用户匿名 ID 生成：`createIdentity`
- 专属 Agent 命令生成：`buildAgentCommand`
- 专属 Agent 命令一键复制：`src/components/AgentCommandCard.tsx`
- GitHub 脚本链接：Agent command includes `--repo https://github.com/xypy/moodbox-agent`
- 指定目录 Markdown 扫描：`agent/moodbox-agent/bin/moodbox-agent.mjs` fuzzy-matches `AI内容获客资产库`
- 文件列表预览：local Agent prints the matched Markdown list before upload
- 用户授权确认：local Agent requires explicit `yes` unless `--yes` is passed
- Markdown 内容上传：`POST /api/agent/upload` receives filtered files and returns report data
- AI 单人情绪人格分析：`processAgentUpload` uses AI-compatible report generation with `analyzeMoodFromMarkdown` fallback
- ID / 角色信息入库：`role_profile`, `persona_symbol`, `latest_report_id`, `persona_image_url`, `agent_installed_at`
- 人格海报 / 生图：`createPersonaImage` uses `AI_XC_IMAGE_API_URL` with demo fallback
- 情绪美颜卡：report payload and dashboard report module
- 进入匹配池：blind-box mode buttons
- AI 盲盒匹配：`/api/match` uses `createMoodboxMatch` with `gpt-5.4` env model and deterministic fallback
- 匹配规则与理由：`MatchResult.matchRule` and `MatchResult.reasons`
- 双人匹配报告：identity dashboard match panel
- 用户确认是否公开：activity social mode public / anonymous buttons
- 大屏匿名展示：`/screen`

## P1

- 周期情绪趋势：identity dashboard smart review chart
- 今日 vs 昨日 / 最近 3 天 / 最近 7 天 / 最近 30 天：trend buckets
- 情绪急救包：report support block
- 人格海报生成：AI image endpoint plus `/demo-report.png` fallback
- 重新匹配：mode buttons can be selected again after a report
- 匿名问候语生成：first message suggestion
- 活动全场情绪地图：event weather distribution on `/screen` and dashboard social-mode demo

## P2

- 微信聊天记录、飞书妙记、自媒体账号、AI 对话记录、Cursor / Codex 历史记录：shown as advanced data sources, not marked as real integrations.
- 每日自动情绪提醒、长期个人情绪档案：not claimed as completed in the demo UI.

## Verification

- Unit tests: `src/lib/moodbox.test.ts` including Agent dry-run scan and upload fallback
- E2E tests: `tests/e2e/moodbox.spec.ts`
- Production build: `pnpm build`

## External setup required

- WeChat website app must approve the production callback domain.
- Runtime env vars required for production: `WECHAT_OPEN_APP_ID`, `WECHAT_OPEN_APP_SECRET`, `WECHAT_LOGIN_REDIRECT_URI`, `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `AI_XC_API_KEY`, `AI_XC_BASE_URL`, `AI_XC_MODEL`, `AI_XC_IMAGE_API_URL`.
