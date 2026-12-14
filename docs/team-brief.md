> **归档说明**：本文是建设期的协作分工/写权限说明（过程文档），不是最终交付说明。当前已实现能力见 [已实现能力清单.md](./已实现能力清单.md)，验收结果见 [验收与测试记录.md](./验收与测试记录.md)，总览见 [README.md](../README.md)。

# 双站 + 申请页 + 后端 · 协作说明（Agent Team）

## 目标（用户需求）

- 按 `../通丝路双站品类与内容规划表.xlsx` 与 `../04-海外B站-桌面端设计稿-v2.png`、`../05-海外B站-移动端设计稿-v2.png`，把**英文站**做出来；
- 国内站（已在本仓库 `/` 高保真实现）+ 英文站（`/en`）= 两个 C 端；
- **前后端分离**：新增 `backend/`（NestJS + Prisma + PostgreSQL，端口 3002）；前端（Next.js，端口 3300）通过 HTTP API 调用；
- 补全「申请成为合作伙伴」页面（国内 `/partner` + 海外 `/en/partner`）与后端（申请/询盘入库、管理员查询/更新）；
- 申请页设计风格与首页一致：深藏蓝 + 香槟金 + 金色高亮（`.btn--gold` 等现有设计语言）。

## 已定方案 / 关键约定

- 仓库：`/Users/anmingyu/ai/1通丝路/tongsilu-deepssek`（当前 Next.js 项目）。同级 `../tongsilu`（Tailwind 旧版 + NestJS 后端 3001）仅作参考，不要修改它。
- 路由分组已建好：
  - `app/(cn)/layout.tsx`（html lang=zh-CN）+ `app/(cn)/page.tsx`（国内首页）
  - `app/(en)/layout.tsx`（html lang=en，已 import `./en.css`）+ `app/(en)/en.css`（EN 全局样式占位，由 en-site 维护）
  - 英文站页面：`app/(en)/en/page.tsx`；英文申请页：`app/(en)/en/partner/page.tsx`
  - 中文申请页：`app/(cn)/partner/page.tsx`
- 共享数据：`lib/catalog.ts`（两站品类 slug/名称、businessType、intent 等）；后端种子 `backend/prisma/categories.json`（由 xlsx 生成）。
- **API 契约（唯一权威）**：`docs/api-contract.md`。后端必须严格按它实现；前端按它调用。
  - Base：`NEXT_PUBLIC_API_BASE`，默认 `http://localhost:3002/api/v1`。
  - 公开：`GET /health`、`GET /meta/categories?site=cn|en`、`POST /applications`
  - 管理：`GET /applications`、`GET /applications/:id`、`PATCH /applications/:id`（header `x-admin-token`）
- 设计语言（CN 首页）：字体 Noto Sans SC（正文/中文标题）+ Montserrat（英文小标）；主色深藏蓝 `#0A1B3F` / `#081427`，金 `#c8a96a`、`#e5cba3`、按钮渐变 `#fdf1dd → #d2a468`（见 `app/globals.css`、`components/*.module.css`）。中文申请页复用 `SiteNav`（传 `linksBase="/"`）与 `SiteFooter`（传 `linksBase="/"`）。
- EN 设计参考：桌面 `../04-海外B站-桌面端设计稿-v2.png`（1413×3336）；移动 `../05-海外B站-移动端设计稿-v2.png`（1080×3838，按 3x → 360 CSS 宽）。EN 设计稿完整文案/图标/照片以设计稿为准；品类与业务定位以 xlsx 为准。
- EN 站交互约定（给 en-site / partner-page）：
  - EN 导航：Products→`/en#products`，About Us→`/en#about`，Quality→`/en#quality`，Process→`/en#process`，Contact→`/en/partner`，Get a Quote→`/en/partner?intent=quote`
  - Hero/CTA：Request a Quote→`/en/partner?intent=quote`；Request a Sample→`/en/partner?intent=sample`；Browse Products→`#products`；品类卡片→`/en/partner?intent=quote&category=<slug>`；Get a Quote 同 quote。
  - EN 站“Sourcing Assistant”：搜索 + Match Products 需可用（如：按关键词过滤/高亮品类并滚动到 #products，或带 query 去 `/en/partner?intent=quote`）；实现可自定，但不要做成死按钮。
- 申请页意图：`intent=partner | quote | sample`；CN `/partner` 默认且主推“合作伙伴申请”；EN `/en/partner` 支持三种 intent（query 参数 + 页内切换），标题/文案随之变化。
- 管理端：只要求 API（契约内）；管理界面非必需（Lead 视时间补充 `/admin`）。
- 运行：Lead 负责 3300 的 Next dev 与最终构建；backend 负责人负责 3002 并保持运行供联调；其他人不要启动/重启根目录 dev，不要跑 `next build`（会与 dev 冲突）；可用 `npx tsc --noEmit`、curl、puppeteer 连接 3300 做验证。puppeteer-core 在 `/private/tmp/pptr/node_modules/puppeteer-core`，Chrome 在 `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`；参考 `/tmp/qa/qa3.js`、`/tmp/qa/wide.js`。截图存 `/tmp/<你的名字>/`，需要留档的复制到 `docs/screenshots/`。
- 不要修改别人 scope 的文件；如需接口/导出调整，先告知 Lead。所有文件读写限当前仓库（后端在 `backend/`）。
- 不编造数据/认证/数值；设计稿里的文案即唯一内容来源（EN 站）；邮箱/电话等按设计稿（zr757354552@qq.com 等）。
- 不安装全局依赖；后端可在 `backend/` 内 `npm install`。

## 分工与写权限

| 成员 | Scope（可写） | 交付 |
| --- | --- | --- |
| backend-api | `backend/**`、`docs/backend-*.md` | 按 `docs/api-contract.md` 完成 NestJS+Prisma+PG 服务；建表+种子；启动在 3002 并 curl 验证；README |
| en-assets | `public/images/en/**`、`public/images/brand/en-*`、`public/fonts/en/**`、`docs/en-design-spec.md`、`docs/en-assets-manifest.md` | 从 EN 设计稿提取/生成全部素材 + 精确测量（各区块 y/尺寸/字体/颜色/卡片坐标）+ 字体；manifest |
| en-site | `app/(en)/en/**`、`components/en/**`、`lib/en-content.ts`、`app/(en)/en.css` | 英文站 `/en`（桌面 04 + 移动 05），导航/页脚组件可复用；响应式；功能可用 |
| partner-page | `app/(cn)/partner/**`、`app/(en)/en/partner/**`、`components/apply/**`、`lib/apply-options.ts`（如需）、`lib/api.ts`（如需） | 中英申请页（金色高亮风格）+ 表单校验 + 调用后端；成功/错误态 |
| lead | 其余（路由、cn 首页微调、docs、README、管理页、集成、QA、构建） | 集成验收、README/架构文档、最终构建与截图 |

## 验收清单（Lead）

- `npm run dev`（3300）: `/`、`/en`、`/partner`、`/en/partner` 200；console 0 error；无横向溢出；无 404 素材。
- backend 3002：契约内所有接口；提交→DB→管理员查询→PATCH；错误/限流。
- EN 站 1413 与 390 截图对照设计稿 04/05；CN 首页回归（之前像素/大屏/导航未破坏）。
- `npm run build`（根目录）与 `backend` 构建通过；README 写清启动方法。
