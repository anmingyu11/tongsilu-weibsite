# 通丝路双站 · 申请/询盘后端 API 契约（v1）

> 前后端分离：Next.js 前端（本仓库根目录） ↔ NestJS 后端（`./backend`，Prisma + PostgreSQL）。
> 前端通过 `NEXT_PUBLIC_API_BASE` 访问后端；默认 `http://localhost:3002/api/v1`。

## 基本信息

- Base URL：`http://localhost:3002/api/v1`（本地开发；端口可用 `PORT` 覆盖）
- 数据格式：`application/json; charset=utf-8`
- CORS：默认允许 `http://localhost:3300`、`http://127.0.0.1:3300`（可用 `CORS_ORIGINS` 覆盖，逗号分隔）
- 管理接口鉴权：请求头 `x-admin-token: <ADMIN_TOKEN>`；`ADMIN_TOKEN` 来自环境变量（本地默认 `tongsilu-admin-dev`）
- 数据库：PostgreSQL，库名 `tongsilu_deepssek`（本地 URL 例：`postgresql://anmingyu@localhost:5432/tongsilu_deepssek?sslmode=disable&schema=public`）
- 字符集/编码：UTF-8；所有字符串入库前 trim，长度上限按字段说明校验。
- 错误格式（4xx/5xx）：
  ```json
  { "statusCode": 400, "message": "Validation failed", "errors": [{ "field": "email", "message": "Invalid email" }] }
  ```
  非校验类错误可以没有 `errors` 字段。

## 数据字典

- `site`: `"cn"` | `"en"`（国内站 / 海外站）
- `intent`: `"partner"` | `"quote"` | `"sample"`（渠道合作 / 报价 / 样品；默认 `partner`）
- `status`: `"new"` | `"contacted"` | `"qualified"` | `"closed"`（默认 `new`）
- `businessType` 允许值（两站并集）：
  `distributor` / `agent` / `wholesaler` / `retailer` / `manufacturer` / `gift_group` / `ecommerce` / `other`
  - 国内站表单提供：`distributor, agent, gift_group, ecommerce, other`
  - 海外站表单提供：`distributor, wholesaler, retailer, manufacturer, ecommerce, other`
- `categories`：品类 slug 数组（至少 1 个，最多 8 个），须为该站点已存在的 slug：
  - `cn`: `herbs`, `fine-wine`, `pets`, `glassware`
  - `en`: `herbal-ingredients`, `pet-supplies`, `hardware-building-materials`, `glassware`, `safety-ppe`, `machine-tools`

## 接口

### 1. `GET /health`

无需鉴权。返回：

```json
{ "status": "ok", "service": "tongsilu-backend", "version": "0.1.0", "database": "up", "timestamp": "2026-12-14T12:00:00.000Z" }
```

数据库不可用时返回 `503`，`status: "degraded"` / `database: "down"`。

### 2. `GET /meta/categories?site=cn|en`

无需鉴权。返回该站点品类（来自规划表，种子数据）：

```json
{ "site": "en", "items": [
  { "slug": "herbal-ingredients", "nameZh": "中药材原料", "nameEn": "Herbal Ingredients",
    "audience": "...", "businessModel": "...", "highlights": "...", "compliance": "...", "priority": "重点", "sortOrder": 1 }
] }
```

`site` 非法时 400。

### 3. `POST /applications`

无需鉴权（公开表单提交）。限流：每 IP 每 10 分钟最多 10 次，超限返回 `429`。

请求字段：

| 字段 | 类型 | 必填 | 约束 / 说明 |
| --- | --- | --- | --- |
| `site` | `"cn" \| "en"` | 是 | 站点 |
| `intent` | `"partner" \| "quote" \| "sample"` | 否 | 默认 `partner` |
| `company` | string | 是 | 2–120 字 |
| `contactName` | string | 是 | 2–80 字 |
| `email` | string | 是 | 合法邮箱，≤160 字符 |
| `phone` | string | 是 | 5–40 字符（允许数字、空格、`+ - ( ) .`） |
| `location` | string | 是 | 2–120 字（国内：省/市；海外：Country / Region） |
| `businessType` | string | 是 | 见数据字典 |
| `categories` | string[] | 是 | 1–8 个，须属于该站点 |
| `volume` | string | 否 | ≤120 字（国内：渠道/年采购规模；海外：annual volume / target quantity） |
| `message` | string | 是 | 10–2000 字 |
| `consent` | boolean | 是 | 必须为 `true` |
| `locale` | string | 否 | `zh` 或 `en`，默认按 site 推断 |
| `sourcePath` | string | 否 | ≤200 字（页面路径） |
| `website` | string | 否 | 蜜罐字段，必须为空；非空则 400 |

成功 `201`：

```json
{ "id": "uuid", "reference": "TS-20261214-7KQ2", "status": "new", "intent": "quote", "site": "en", "createdAt": "..." }
```

- `reference`：`TS-YYYYMMDD-XXXX`（4 位大写字母/数字），唯一。
- 校验失败 `400`，`errors` 数组给出字段级信息。
- 额外记录 `ip`、`userAgent`（用于风控，不在公开响应中返回）。

### 4. `GET /applications`（管理）

Header：`x-admin-token: <ADMIN_TOKEN>`；缺失/错误返回 `401`。

Query（全部可选）：
- `site=cn|en`
- `intent=partner|quote|sample`
- `status=new|contacted|qualified|closed`
- `q`：模糊搜索 `company / contactName / email / phone / reference`
- `page`（默认 1）、`pageSize`（默认 20，最大 100）

返回：

```json
{ "items": [
  { "id": "...", "reference": "...", "site": "cn", "intent": "partner", "company": "...", "contactName": "...",
    "email": "...", "phone": "...", "location": "...", "businessType": "distributor", "categories": ["herbs"],
    "volume": "", "message": "...", "consent": true, "status": "new", "adminNote": "",
    "locale": "zh", "sourcePath": "/partner", "createdAt": "...", "updatedAt": "..." }
], "total": 1, "page": 1, "pageSize": 20 }
```

按 `createdAt` 倒序。不返回 `ip` / `userAgent`（`GET /applications/:id` 可选返回，供风控排查）。

### 5. `GET /applications/:id`（管理）

返回单条（含 `ip` / `userAgent` 可选）；不存在 404。

### 6. `PATCH /applications/:id`（管理）

请求体（至少一个字段）：

```json
{ "status": "contacted", "adminNote": "已电话沟通，待寄样" }
```

- `status`：见数据字典；非法值 400。
- `adminNote`：≤2000 字。
- 返回更新后的应用对象；不存在 404。

## 环境变量（backend/.env）

```
PORT=3002
DATABASE_URL="postgresql://anmingyu@localhost:5432/tongsilu_deepssek?sslmode=disable&schema=public"
ADMIN_TOKEN=tongsilu-admin-dev
CORS_ORIGINS="http://localhost:3300,http://127.0.0.1:3300"
```

## 种子数据

- 源：项目上级目录 `通丝路双站品类与内容规划表.xlsx`（sheet「双站品类规划」），已导出到 `backend/prisma/categories.json`（10 条：国内 4 + 海外 6）。
- `npm run db:seed` 幂等 upsert（按 `site + slug`）。
- `npm run prisma:deploy` / `prisma db push` 建表（见 backend/README）。

## 前端调用约定

- Base：`process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:3002/api/v1"`。
- 提交：`POST ${base}/applications`，`Content-Type: application/json`。
- 表单字段与上表一致；前端做字段级校验 + 提交时展示后端返回的 `errors`。
- 成功后展示 `reference`；失败（网络/4xx/429/5xx）给出可操作的错误提示并保留用户输入。
