# 通丝路双站 · 架构与实现说明

> 对应需求：按《通丝路双站品类与内容规划表.xlsx》与两份海外站设计稿，完成「国内站 + 英文站」两个 C 端、**前后端分离**，并补齐「申请成为合作伙伴」页面与后端。
> 参考架构：`../01-双站架构示意图.png`（一中台两前台：中文站 / 英文站 + 统一中台能力）。

## 1. 总览

```
                         ┌──────────────────────────────────────────┐
                         │       通丝路统一中台（本仓库 backend/）      │
                         │  NestJS + Prisma + PostgreSQL (3002)     │
                         │  · 品类主数据（规划表 10 条：4 CN + 6 EN）   │
                         │  · 申请 / 询盘（partner / quote / sample）  │
                         │  · 管理查询、状态流转、备注                  │
                         │  · 限流、校验、CORS、管理 Token             │
                         └───────────────┬──────────────────────────┘
                              REST/JSON  │  x-admin-token（管理）
               ┌─────────────────────────┴──────────────────────────┐
               │                                                    │
   ┌───────────▼────────────┐                         ┌─────────────▼──────────────┐
   │ 国内站 · C 端（B2C + 招商）│                         │ 英文站 · C 端（B2B 询盘）     │
   │ Next.js  `/`（高保真）    │                         │ Next.js `/en`（桌面 04 / 移动 05）│
   │ + `/partner` 申请页      │                         │ + `/en/partner` 申请页       │
   └────────────────────────┘                         └────────────────────────────┘
          同一个 Next.js 应用（路由组 (cn)/(en)，分别输出 zh-CN / en 的 <html lang>）
```

- **前端**：本仓库根目录（Next.js 16 App Router、React 19、TypeScript、纯 CSS Modules，无 Tailwind/UI 库）。
- **后端**：`./backend`（NestJS 11 + Prisma 6 + PostgreSQL），独立进程、独立端口 3002。前端只通过 HTTP JSON 调用，不做 Prisma/DB 直连，满足前后端分离。
- **数据来源**：`../通丝路双站品类与内容规划表.xlsx`（`双站品类规划` / `中台技术能力复用` / `双站定位对比`）。品类主数据已导出为 `backend/prisma/categories.json`（10 条）并用于种子；前端 `lib/catalog.ts` 与之一致。
- **文案/设计**：国内站来自 `../02/03` 设计稿（已高保真落地）；英文站来自 `../04/05` 设计稿，并按需求新增 **Our Story / Our Mission** 品牌区块（沿用国内站深色品牌带的星空 + 金色光带背景与四列金色图标展示，突出中国经验/严控品质/长期广泛 B2B 贸易与宗旨，见 [en-story-section.md](./en-story-section.md)）；申请页按“首页金色高亮风格”专门设计（无设计稿）。

## 2. 目录结构（关键）

```
tongsilu-deepssek/
├── app/
│   ├── (cn)/layout.tsx          # zh-CN 根布局 + CN 元数据
│   ├── (cn)/page.tsx            # 国内站首页  /
│   ├── (cn)/partner/page.tsx    # 国内站申请页 /partner
│   ├── (cn)/admin/page.tsx      # 管理台 /admin（后端管理接口的可视化）
│   ├── (en)/layout.tsx          # en 根布局 + EN 元数据（import en.css）
│   ├── (en)/en.css              # 英文站字体/token
│   ├── (en)/en/page.tsx         # 英文站首页 /en
│   ├── (en)/en/partner/page.tsx # 英文站申请页 /en/partner
│   └── globals.css              # 共享 token / 字体 / 按钮（金色高亮）
├── components/                  # CN 首页组件（site-nav/site-footer/...）
│   ├── en/                      # EN 站组件（EnSiteNav / EnSiteFooter / sections）
│   ├── apply/                   # 申请表单共用客户端组件
│   └── ...
├── lib/
│   ├── content.ts               # CN 首页内容
│   ├── en-content.ts            # EN 站内容
│   ├── catalog.ts               # 两站品类/业务类型/意图（与后端种子一致）
│   └── api.ts / apply-options.ts
├── public/images/{cn,en,icons,brand,deco}/
├── public/fonts/                # 自托管字体（CN: Noto Sans SC/Montserrat；EN: en/）
├── docs/                        # 设计规格、API 契约、实现对照、截图
└── backend/                     # 独立后端（NestJS + Prisma + PG）
    ├── prisma/schema.prisma, categories.json, seed.ts
    ├── src/{applications,meta,health,prisma,...}
    └── README.md
```

## 3. 前后端接口（摘要）

完整契约见 `docs/api-contract.md`。

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| GET | `/api/v1/health` | 健康检查 |
| GET | `/api/v1/meta/categories?site=cn\|en` | 品类（规划表种子） |
| POST | `/api/v1/applications` | 公开提交申请/询盘（partner / quote / sample） |
| GET | `/api/v1/applications` | 管理：列表（筛选、搜索、分页） |
| GET | `/api/v1/applications/:id` | 管理：详情 |
| PATCH | `/api/v1/applications/:id` | 管理：状态（new/contacted/qualified/closed）+ 备注 |

- 前端 Base：`NEXT_PUBLIC_API_BASE`，默认 `http://localhost:3002/api/v1`。
- 管理接口：`x-admin-token`（本地默认 `tongsilu-admin-dev`，仅为本地演示；生产必须改为强随机值并走网关/权限）。
- 提交链路：表单 → 客户端校验 → `POST /applications` → 后端校验/限流/蜜罐 → PostgreSQL → 返回 `reference`；管理员在 `/admin` 或 API 中查看与流转。
- 设计说明：`POST` 的 `site` + `intent` 区分来源与意图；`businessType`、`categories` 作为结构化标签，供后续 CRM / 中台匹配（对应架构图中的“客户与订单 CRM”“AI 选品匹配”“数据看板”的落库基础）。

## 4. 两个 C 端的差异（按规划表）

| 维度 | 国内站 `/`（中文） | 英文站 `/en`（English） |
| --- | --- | --- |
| 定位 | B2C 导购 + 国内渠道招商 | 海外 B2B：产品目录 + 询盘合作 |
| 品类 | 道地中药材 / 精品红酒 / 宠物生活 / 臻品酒具 | Herbal Ingredients / Pet Supplies / Hardware & Building Materials / Glassware / Safety & PPE / Machine Tools |
| 转化动作 | AI 智选 → 品类/工具/指南 → 申请成为合作伙伴 | Sourcing Assistant → 品类 → Request a Quote / Sample / 合作申请 |
| 设计 | 02/03 设计稿（深蓝+金，白色卡片浮于深色 hero/合作区） | 04/05 设计稿（桌面 1413 / 移动 360 基准；金色高亮）+ 新增 Our Story / Our Mission 深色品牌带（复用同源金色光带底图与四列金色图标展示） |
| 申请页 | `/partner`（中文；渠道合作申请） | `/en/partner`（英文；partner/quote/sample 三意图） |

## 5. 本地运行

```bash
# 1) 后端（先）
cd backend
cp .env.example .env          # DATABASE_URL / ADMIN_TOKEN / CORS_ORIGINS（本地已配好）
npm install
npm run prisma:generate
npm run prisma:db:push        # 建表（或 prisma migrate deploy）
npm run db:seed               # 导入 10 个品类
npm run start:dev             # http://localhost:3002/api/v1  （或 npm run build && npm run start:prod）

# 2) 前端
cd ..
npm run dev                   # http://localhost:3300  （国内 /、英文 /en）
```

可用页面：`/`、`/en`、`/partner`、`/en/partner`、`/admin`；接口文档见 `docs/api-contract.md` 与 `backend/README.md`（未启用 Swagger）。

## 6. 已知边界 / 后续可扩展

- 本仓库是**展示与申请/询盘闭环**：未包含支付、会员、订单、完整 CRM、后台权限系统；申请状态流转已落库，可对接后续 CRM。
- 英文站照片/图标来自 1x 设计稿（已做高倍锐化/4x 处理），与 CN 相同存在源分辨率限制；正式上线建议替换为摄影/矢量原件。
- 申请页为新建设计（设计稿未提供），风格沿用首页设计语言；字段可按业务方真实要求扩展。
- 管理端 Token 仅为本地演示级别；生产应接 SSO/RBAC 或独立后台。
- 英文站为英文单语；规划表提到的多语扩展可通过 i18n 路由（如 `/en` 之外新增语言前缀）扩展。
