# Development Log

## 2026-06-07

- Created the MoodBox AI Next.js application from the hackathon development document.
- Implemented the full demo loop: identity creation, Agent command, Markdown scan/upload, AI-style emotional persona report, blind-box matching, public/anonymous choice, and event screen.
- Added deterministic demo-mode core logic so the site works without external secrets, plus API routes and Supabase schema for production wiring.
- Added Vitest unit coverage and Playwright E2E coverage for the main user journey.
- Added WeChat Open Platform website-login skeleton: QR login redirect, OAuth callback, state validation, Supabase identity upsert, httpOnly identity cookies, and an identity result page.
- Extended the Supabase identity schema with WeChat openid / unionid / profile fields and updated environment templates for WeChat login configuration.
- Added the logged-in user command dashboard: cached users return to `/identity`, see their avatar/nickname, copy their dedicated Agent command, and can log out from the top-right menu.
- Added `/start`, `/api/auth/session`, and `/api/auth/logout` so all "start" buttons route through cached login state before falling back to WeChat login.
- Added the local `moodbox-agent` package and `moodbox-knowledge-reader` skill for scanning the authorized `AI内容获客资产库` folder, previewing Markdown files, requesting consent, and uploading to MoodBox cloud.
- Reworked `/api/agent/upload` into the cloud report pipeline: upload-token verification, Markdown persistence, AI-compatible report generation, persona image generation, role-profile creation, and Supabase report/identity updates with demo fallback.
- Reworked `/api/match` into an AI-assisted blind-box matching pipeline with match rules, reasons, first-message suggestions, persistence fallback, and model/env configuration for `gpt-5.4`.
- Replaced the logged-in identity page with a four-module user dashboard: psychological persona report, blind-box matching, smart psychological review charts, and activity social mode demo.
- Added tests for the cloud upload fallback and local Agent dry-run directory scan.
