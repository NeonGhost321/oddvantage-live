CAPABILITY MATRIX — ODD-Vantage MotionSites Reconstruction

| # | Skill / Plugin | Provider | Availability | Status | Relevant Functionality | Project Responsibility | Dependencies | Install Required |
|---|---|---|---|---|---|---|---|---|
| 1 | design-md-inspector | Antigem | Built-in | ✅ Active | Extract design tokens from live URLs, generate DESIGN.md/SKILL.md | Design intelligence — token system for entire rebuild | None (built-in) | No |
| 2 | React + TanStack Start | Antigem | Pre-installed | ✅ Active | File-based routing, server rendering, preview integration | Frontend engineering — page structure & component architecture | @tanstack/react-start, @tanstack/react-router, react, react-dom | No (pre-installed) |
| 3 | Tailwind v4 | Antigem | Pre-installed | ✅ Active | Utility-first CSS, responsive design, design token integration | Responsive engineering — desktop, tablet, mobile optimization | tailwindcss, @tailwindcss/vite | No (pre-installed) |
| 4 | design-ui skill | Antigem | MCP registered | ⚠️ Available | UI/UX reconstruction from reference, component specs | UI/UX — visual reconstruction from MotionSites reference | design-md-inspector output | No |
| 5 | building-games skill | Antigem | MCP registered | ⚠️ Available | Motion / canvas / 3D effects where needed | Motion engineering — scroll animations, transitions | None directly | No |
| 6 | controls skill | Antigem | MCP registered | ⚠️ Available | A/D inversion check for any vehicle/flight movement | Motion engineering — steers/roll sign validation | design-ui | No |
| 7 | ai-gateway skill | Antigem | MCP registered | ⚠️ Available | AI model calls if needed for content generation | Creative production — image/video generation | None for this project | No |
| 8 | book-to-skill skill | Antigem | MCP registered | ⚠️ Available | Document frameworks & mental models from reference docs | Documentation & questionnaire | None | No |
| 9 | vercel-flags skill | Vercel | External | ❌ Conditional | Feature flags for gradual rollout | Deployment | None for GitHub Pages deploy | Maybe |
|10| browser-qa skill | Antigem | Browser MCP | ❌ Unavailable on this platform | Browser automation, accessibility auditing, visual regression | QA — browser inspection, a11y, performance | design-md-inspector, agent-browser | Yes (but not usable on this Android platform) |
|11| agent-reach skill | Antigem | MCP registered | ⚠️ Available | Search/platform content for reference links | Reference discovery | None | No |
|12| reach-discover/reach-validate skills | Antigem | MCP | ⚠️ Available | Project acquisition/validation across CLIs | Project handoff & integrity checks | None | No |

PRIORITY CAPABILITY stack (active):
- Critical: design-md-inspector (token extraction) ✅
- Critical: React + TanStack Start (framework) ✅
- Critical: Tailwind v4 (styling) ✅
- Critical: design-ui (UI/UX reconstruction) ⚠️ — use design tokens from #1
- Critical: Responsive design (Tailwind responsive) ✅
- Critical: Motion (CSS transitions, scroll-linked) ⚠️ — from DESIGN.md motion tokens
- High: Design systems (reusable components, typography tokens) ✅
- High: Testing (unit tests, typecheck) ✅
- High: Performance (image optimization, lazy loading) ✅
- Conditional: Deployment (GitHub Pages workflow) ✅

NOTES:
- design-md-inspector already extracted tokens from motionsites.ai/preview/smoothie-bowls → DESIGN.md, SKILL.md
- Existing oddvantage-live project: TanStack Start + React 19 + Tailwind v4 — reuse, don't replace
- Existing app MUST remain untouched — new public pages added as separate routes
- GitHub Pages deploy already working for oddvantage-live (/) and oddvantage-redesign (/redesign)
- Playwright/agent-browser not available on this Android platform — QA done via build + HTTP + visual inspection