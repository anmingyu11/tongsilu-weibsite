# 通丝路双站 · 国内站 + 英文站 + 申请/询盘后端

按 `../通丝路双站品类与内容规划表.xlsx` 与设计稿实现的**双 C 端 + 前后端分离**项目：国内站桌面按 02 稿**高保真**还原（03 移动稿当前为**响应式近似**，未逐像素还原）；英文站桌面按 04 稿、移动端按 05 稿结构 + 可读字号方案还原；申请页为专门设计。

- **国内站** `/`（B2C 导购 + 国内渠道招商；桌面高保真还原 `02` 设计稿，移动端响应式近似）
- **英文站** `/en`（海外 B2B 目录 + 询盘，按 `04/05` 设计稿；桌面 1413×3336 / 移动 05 稿）
- **申请成为合作伙伴**：`/partner`（中文）与 `/en/partner`（英文，支持 partner / quote / sample 三种意图）
- **管理台** `/admin`（查看/筛选/跟进申请，联调后端管理 API）
- **独立后端** `backend/`：NestJS 11 + Prisma 6 + PostgreSQL（端口 3002），前端通过 HTTP JSON 调用（前后端分离）

前后端架构与规划表映射见 [`docs/architecture.md`](docs/architecture.md)；接口契约见 [`docs/api-contract.md`](docs/api-contract.md)；后端实现记录见 [`docs/backend-notes.md`](docs/backend-notes.md)。

## 页面一览

| 路由 | 端 | 说明 |
| --- | --- | --- |
| `/` | 国内站（zh-CN） | 首页：导航 / 深色 hero + AI 智选卡 / 品类 / 工具 / 指南 / 深色渠道合作区 / 页脚 |
| `/en` | 英文站（en） | 首页：导航 / 深色 hero + Sourcing Assistant / 6 品类 / trust strip / Quality / Why Partner / **Our Story · Our Mission（新增）** / How We Work / stats strip / CTA / footer；移动端按 05 稿结构 |
| `/partner` | 国内站 | 申请成为合作伙伴（金色高亮风格）：hero + 4 项合作赋能 + 申请表单 + 合作流程 + 页脚 |
| `/en/partner` | 英文站 | Become a Partner / Request a Quote / Request a Sample（`?intent=` 切换；`?category=` 预选品类） |
| `/admin` | 管理台 | 输入管理员 Token（默认 `tongsilu-admin-dev`）后查看/筛选/搜索申请，更新状态与跟进备注 |

### 访问入口分流（`/` → 中文站或 `/en`）

`/` 是双站唯一入口，由 [`proxy.ts`](proxy.ts)（Next 16 的 proxy 约定，即旧 middleware）与 [`lib/locale.ts`](lib/locale.ts) 按以下顺序判定：

| 顺序 | 依据 | 行为 |
| --- | --- | --- |
| 1 | `?lang=zh` / `?lang=en` | 用户显式选择：写 Cookie 后跳转，其余查询参数保留 |
| 2 | `tsl_locale` Cookie | 记住显式选择与英文站跳转结果（30 天），不再重复探测 |
| 3 | `Accept-Language` | 取 q 值最高的 `zh*` / `en*` |
| 4 | IP 归属地 | `x-vercel-ip-country` / `cf-ipcountry` / `cloudfront-viewer-country` / `x-country-code` / `x-geo-country` 等；CN/HK/MO/TW → 中文站，其它有效国家码 → 英文站 |
| 5 | 兜底 | 无任何信号 → 中文站 `/`，且不写 Cookie（等下次有头再判） |

- **只挂根路径**：`/en`、`/partner`、`/admin`、静态资源与 404 均不参与判定，因此不存在 `/` ↔ `/en` 互相跳转的死循环。
- **优雅降级**：取不到 IP 归属地、语言头缺失或是 `ja` 这类不支持的语言、国家码为 `XX`/`T1`（匿名网络）时逐级回落；`proxy` 内部异常一律放行原请求，不会白屏或 500。
- **不影响缓存**：自动判定为中文时直接渲染 `/`、不写 Cookie，首页仍是可缓存的静态页（`s-maxage`），只有显式选择与英文站跳转才落 Cookie。
- **手动切站**（也用于纠正误判）：`/?lang=zh`、`/?lang=en`。

## 快速开始

### 1）后端（先启动）

前置：本机 PostgreSQL 已运行，库 `tongsilu_deepssek` 已存在（已在本机创建并初始化；新环境见 `backend/README.md` §1.2）。

```bash
cd backend
npm install                      # 首次
npm run prisma:generate
npm run prisma:deploy            # 应用迁移建表；或 npm run prisma:db:push
npm run db:seed                  # 写入规划表 10 个品类（幂等）
npm run build
npm run start:prod               # → http://localhost:3002/api/v1
# 或开发：npm run start:dev
```

健康检查：`curl -s http://localhost:3002/api/v1/health`
管理 Token：`x-admin-token: tongsilu-admin-dev`（见 `backend/.env`；生产必须替换）。

> 当前联调环境里后端已用 `nohup node dist/main` 运行在 3002（PID 记录 `/tmp/tongsilu-backend-3002.pid`，日志 `/tmp/tongsilu-backend-3002.log`）。

### 2）前端

```bash
npm run dev        # 开发模式 → http://localhost:3300
npm run build      # 生产构建
npm run start      # 生产预览 → http://localhost:3300
npm run typecheck  # TypeScript 校验
```

前端通过 `NEXT_PUBLIC_API_BASE`（默认 `http://localhost:3002/api/v1`）访问后端；无需在同源代理。
页面：<http://localhost:3300/>、<http://localhost:3300/en>、<http://localhost:3300/partner>、<http://localhost:3300/en/partner>、<http://localhost:3300/admin>。

> 依赖已就位（Next 16.5.1 / React 19.3.1）；端口固定 3300，避免与本机其他 Next 项目冲突。

## 技术栈与结构

- **前端**：Next.js 16 App Router + React 19 + TypeScript；纯 CSS Modules + 设计 tokens（无 Tailwind/UI 库）；自托管字体（CN：Noto Sans SC + Montserrat；EN：Plus Jakarta Sans + Manrope）。
- **后端**：NestJS 11 + Prisma 6 + PostgreSQL + class-validator；独立进程/端口；无需 Redis。
- **路由分组**：`app/(cn)`（`<html lang="zh-CN">`）与 `app/(en)`（`<html lang="en">`），各自根布局与 metadata；共享 `app/globals.css`。
- **数据来源**：xlsx「双站品类规划」10 行 → `backend/prisma/categories.json`（种子）+ `lib/catalog.ts`（前端选项）；品类/业务类型/意图两端一致。

```
proxy.ts                           双站入口分流（仅 "/"）：语言头 / IP 归属地 → / 或 /en
app/
  (cn)/layout.tsx, page.tsx        国内站首页（/）
  (cn)/partner/page.tsx            申请页（/partner）
  (cn)/admin/page.tsx              管理台（/admin）
  (en)/layout.tsx, en.css          英文站根布局 / token / @font-face
  (en)/en/page.tsx                 英文站首页（/en）
  (en)/en/partner/page.tsx         英文申请页（/en/partner）
components/
  site-nav.tsx, site-footer.tsx, hero.tsx, ...   国内站组件（支持 linksBase）
  en/                              EnSiteNav / EnSiteFooter / hero / assistant / sections / ...
  apply/                           中英文申请表单（共享客户端组件）
  admin/AdminConsole.tsx           管理台（client）
lib/
  locale.ts                        入口分流判定（语言头 / 国家码 → zh|en，纯函数）
  content.ts, en-content.ts        两端文案
  catalog.ts                       品类/业务类型/意图（与后端种子一致）
  api.ts, apply-options.ts         申请页 API 与选项
backend/                           NestJS 服务（见 backend/README.md）
  prisma/schema.prisma, seed.ts, categories.json, migrations/
  src/{health,meta,applications,admin,common,...}
public/images/{cn,en,icons,brand,deco}/、public/fonts/
docs/                              API 契约、架构、设计规格、实现对照、截图
```

## 功能实现

### 国内站 `/`（已高保真还原，回归通过）

- 吸顶导航（滚动毛玻璃 + 金色下划线；`/partner`、`/admin` 等跨页场景通过 `linksBase` 让锚点回到首页；`/partner` 下不误高亮"首页"，折叠的移动菜单在关闭时不可聚焦）
- 首屏：背景来自设计稿提取、AI 卡片完全 DOM（打字机循环/输入发送/悬停暂停）、CTA 玻璃金色；≥1413 大屏按比例舞台缩放 + 4× 背景
- 浅色区：4 品类 / 3 工具 / 4 指南，滚动进场 + 卡片 hover
- 深色合作区：渠道卡与金色 CTA 全 CSS 重建；页脚真实文本；"申请成为合作伙伴"与"合作咨询" → `/partner`；页脚"渠道合作" → `/partner`
- 响应式 ≤960 汉堡菜单；移动端无横向溢出

### 英文站 `/en`（对照 04 桌面 / 05 移动）

- 白色吸顶导航（EN logo、Products/About Us/Quality/Process/Contact、Get a Quote 描边金色胶囊；移动端汉堡+搜索/菜单）
- 深色 hero：文案 + 金色 Request a Quote + Browse Products；白色 **Sourcing Assistant** 卡（搜索、Match Products、Herbal Ingredients / Safety & PPE 快捷行、View more）——**可用**：关键词匹配高亮/滚动品类，未命中带需求去 `/en/partner?intent=quote`；快捷行滚动并高亮
- 6 品类卡（图标/标题/说明，点击进入对应品类的报价申请并预选）
- trust strip（3 项金色图标 + 地图底纹）；Quality You Can Trace（4 枚金色徽章 + 连接线）；Why Partner With Us（4 卡）；**Our Story · Our Mission**（新增，`id=about`，位于 Why 与 How 之间）：沿用首页深蓝星空 + 金色光带背景与四列金色图标展示；文案突出“扎根中国、经验丰富、严格品质把控”与“与海外 B2B 建立长远而广泛的贸易”，并用玻璃使命卡强调宗旨「以诚通途 · 利他致远」+「Integrity Opens Doors · Shared Success Soars」；How We Work（5 圆图 + 箭头）；深色 stats strip（港口背景 + 4 白色图标）；Ready to Source CTA（麦穗/纸箱背景 + 两按钮 + 邮箱）；页脚（logo 组合、中文 slogan、公司名、链接）
- 移动端（≤720）：按 05 稿结构（极简导航、hero 卡片叠放、2 列品类、移动 trust 4 项、品牌带 + 社交、Global Sourcing Built on Trust 船图横幅、How We Work 竖版 + 手写体、stats 2×2、CTA、移动页脚）；按 **2x→540 基准**取尺寸、真实手机用可读字号（B 方案），不把 540 等比缩到 360
- 所有图片/底图来自设计稿提取（hero、品质徽章、how 圆图、stats/CTA/footer、移动素材等）；线稿图标用原项目图标库生成高分辨率透明 PNG；新增故事区块背景复用国内站同源原始底图（`public/images/deco/aurora.jpg`，无文字/无卡片），使命书法取自 EN 页脚 lockup，图标由原图标库重栅格化（详见 [docs/en-story-section.md](docs/en-story-section.md)）

### 申请页 `/partner`、`/en/partner`

- 视觉：深藏蓝 hero（金色光晕/星点/光带）+ 白色申请卡 + 金色主按钮 + 合作流程 + 页脚；与首页同一设计语言
- 表单：公司/联系人/邮箱/电话/地区/业务类型/意向品类（多选）/规模/需求说明/同意条款；EN 另支持意图切换（Partner / Quote / Sample）与 `?category=` 预选
- 校验：客户端字段级校验（必填、邮箱、手机格式、message 10–2000、至少 1 个品类、consent），服务端 400 `errors` 映射回字段；中文页把后端英文校验文案本地化（如 `Invalid email` → 「邮箱格式不正确，请检查后重试」）；蜜罐 `website`；防重复提交；loading；失败保留输入
- 提交：`POST {NEXT_PUBLIC_API_BASE}/applications`；成功展示 `reference`（TS-YYYYMMDD-XXXX），可再提交；429/5xx/网络错误有中文/英文可读提示
- 真实联调：浏览器真实提交已入库，管理 API/`/admin` 可查；管理员可更新状态与备注（new/contacted/qualified/closed）

### 后端 `backend/`

- 接口：`GET /health`、`GET /meta/categories?site=cn|en`、`POST /applications`、管理 `GET /applications`（筛选/搜索/分页）、`GET /applications/:id`、`PATCH /applications/:id`
- 安全/健壮性：字段校验 + 长度限制 + 枚举白名单 + 未知字段剔除；蜜罐；管理 Token Guard；CORS 白名单；每 IP 滑动窗口限流（成功提交 10 次/10 分钟，429 + Retry-After）；统一错误格式
- 数据：PostgreSQL `tongsilu_deepssek`；`Application`（site/intent/status/reference/业务字段/adminNote/ip/UA/时间）+ `Category`（10 条，xlsx 逐字段核对一致）
- 测试：`backend/scripts/smoke.mjs` 199 项断言通过（`npm run smoke`）；`typecheck`/`build` 通过

## 质量校验

- 根 `npm run build` 通过；`npx tsc --noEmit` 通过
- 路由：`/`、`/en`、`/partner`、`/en/partner`、`/admin` 全部 200；EN/申请页 console 0 error、素材 0 个 404、无横向溢出
- EN 桌面 1413 整页高 **4078px**（04 稿 3336 + 新增 Our Story 区块 733px；原 8 个区块相对顺序与位置保持，原区块自身误差 ≤2px）；移动 390 整页 **4226px**（05 稿结构 + 按 B 方案可读字号 + 新增 Our Story 1189px）
- 截图存于 `docs/screenshots/`：`en-desktop-1413.png`、`en-mobile-390.png`、`en-story-1413.png`、`en-story-390.png`、`en-story-1024.png`、`en-*.png` 分区块图、`apply-*.png`（15 张）、`admin-gate/list/detail/saved*.png`、CN 原有对照截图
- 设计稿对照：`docs/en-design-spec.md`（测量）、`docs/实现对照说明.md`（国内站像素对照）；EN 差异见下文

## 已知差异 / 边界

1. **英文站新增 Our Story / Our Mission 区块**：按用户需求在 04/05 稿之外新增（位于 Why 与 How 之间，导航 About Us 指向它），整页高度因此由 3345 → 4078（桌面）/ 3037 → 4226（移动）；原设计稿区块全部保留，仅 Why 的 id 改为 `why`、`about` 让给新块。新增区块沿用国内站深色品牌带的星空 + 金色光带与四列金色图标展示（原始底图 `deco/aurora.jpg`），未复制参考图中的中文文案；文案不编造数字/认证/案例。详见 [docs/en-story-section.md](docs/en-story-section.md)。
2. **英文站移动端**：05 稿为 1080px 位图（按 2x→540 解读）。真实手机（360–430）使用可读字号与尺寸（B 方案），因此不再与 05 稿在 390 下逐像素等比（现页高 4226，含新增区块）；结构、区块顺序、层级与 05 一致（极简 header、hero+卡片、2 列品类、trust 4 项、品牌带+社交、船图横幅、Quality/Why 2×2、How 竖版、stats 2×2、CTA、移动 footer）+ 新增故事区块。桌面按 04 稿还原（1413 内容宽；原稿区块误差 ≤2px；新增区块 733px）；H1 采用 Plus Jakarta Sans 58/64（比测量建议 62 更贴稿面行宽）；trust/stats 项用均分近似（个别 x 差 10–30px）；Why 第 3 卡标题按浏览器连字符断行为 “Responsive, Well-” / “documented”。社交图标按稿呈现但无外链（稿面未给 URL）。
3. **英文站素材来源**：hero/背景/徽章/圆图等由 en-assets 从 04/05 稿提取或 2–6× 放大；新增故事区块背景为国内站同源原始底图（无文字），使命书法裁自 EN 页脚 lockup，4 个图标由原图标库重栅格化；hero 卡片区为镜像/拉普拉斯合成的干净底（DOM 卡片按 819–1297×212–766 完全覆盖）；`m-how-art.png` 顶部有副标题残影，移动端用 `clip-path` 裁掉顶部 15%；如需无残影版可重导素材。英文站未加 hreflang 互链（CN 侧保持原样）；两站之间未加语言切换入口（4 份设计稿均未包含，当前通过 `/` 与 `/en` 独立访问，可后续在导航/页脚加切换）。
4. **图片素材**：英文站大部分图像从 1x 设计稿提取/放大（hero 等背景用 Laplacian/mirror 补底以去除文字与卡片，再叠加 DOM）；局部纹理会比原始摄影/矢量素材略软。正式上线建议替换原图。
5. **线稿图标**：`trust-*`/`why-*`/`stats-*`/`m-trust-*` 15 个线稿图标由原项目图标库重新栅格化为高分辨率透明 PNG（轮廓风格与设计稿同族，细节略有差异）；如有原矢量可直接替换同名文件。
6. **申请页**无设计稿，按"首页金色高亮风格"专门设计（深蓝 + 香槟金 + 白卡）；字段与文案按业务需要可扩展，未包含验证码/邮件通知/CRM 推送。
7. **后端**：管理 Token 仅本地演示级；限流为单实例内存滑动窗口；未接 Redis、邮件、Webhook、Swagger。生产需替换强随机 Token、接网关/RBAC/邮件通知。
8. **数据**：管理台/演示数据含 QA 记录；正式上线前清空 `applications` 表。规划表内"邮箱/认证/产能"等占位信息按设计稿保留（未编造新数字/认证）。
9. **国内站移动端**：03 移动稿当前**未**做逐像素还原——移动端为响应式实现（汉堡菜单、堆叠布局、深色区 CSS 合成背景），未实现 03 稿中的骆驼元素；390 整页约 5101px（与 03 稿按 360/540 基准的高度不一致）。桌面 02 稿仍为高保真还原。
10. 国内站原有已知差异（深色区/图标/1x 素材柔化等）保持原样，见 `docs/实现对照说明.md`。

## 文档导航

| 文档 | 内容 |
| --- | --- |
| [docs/README.md](docs/README.md) | **文档索引**（按任务找入口 / 维护约定） |
| [docs/已实现能力清单.md](docs/已实现能力清单.md) | **全量已实现能力**：页面/交互/申请/管理台/后端/设计还原/响应式与可访问性/工程化/数据映射/未实现边界 |
| [docs/验收与测试记录.md](docs/验收与测试记录.md) | 最新一轮构建、类型检查、路由 × 视口、真实联调与已知文案差异记录 |
| [docs/architecture.md](docs/architecture.md) | 双站 + 前后端分离架构、数据流、目录结构 |
| [docs/api-contract.md](docs/api-contract.md) | API 契约（接口权威定义） |
| [backend/README.md](backend/README.md)、[docs/backend-notes.md](docs/backend-notes.md) | 后端启停/排障与真实验证记录 |
| [docs/en-design-spec.md](docs/en-design-spec.md)、[docs/en-assets-manifest.md](docs/en-assets-manifest.md) | 英文站设计测量、素材清单 |
| [docs/en-story-section.md](docs/en-story-section.md) | 新增 Our Story / Our Mission 区块说明 |
| [docs/design-spec.md](docs/design-spec.md)、[docs/实现对照说明.md](docs/实现对照说明.md) | 国内站设计测量与实现对照 |
| [docs/screenshots/](docs/screenshots/) | 52 张验收截图 |

已知文案差异（详见 [docs/验收与测试记录.md](docs/验收与测试记录.md) §7）：英文站使命卡与移动品牌带当前使用中文宗旨的英文意译 **"Integrity Opens Doors. Shared Success Soars."**；05 稿移动品牌带图上的英文为 **"Connecting Markets. Delivering Value."**。如需严格按稿，改 `EN_BRAND_BAND.tagline` 与 `EN_STORY.missionTaglineLines` 并重新构建即可（当前截图/文档按当前实现）。

## 质量校验命令

```bash
cd backend && npm run typecheck && npm run build && npm run smoke
cd .. && npx tsc --noEmit && npm run build
```
