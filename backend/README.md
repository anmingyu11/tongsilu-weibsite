# 通丝路双站后端（NestJS 11 + Prisma 6 + PostgreSQL）

申请 / 询盘 API + 管理接口，严格实现 [`docs/api-contract.md`](../docs/api-contract.md)（唯一权威）。
前端 Next.js（3300）通过 `NEXT_PUBLIC_API_BASE`（默认 `http://localhost:3002/api/v1`）调用本服务。

- 技术栈：NestJS 11.2 + Prisma 6.19 + PostgreSQL + class-validator / class-transformer + TypeScript 5.9
- 端口：`3002`；Base URL：`http://localhost:3002/api/v1`
- 无 Redis、无 Swagger、无邮件转发；申请入库成功后按类型推送到飞书群机器人（询盘 / 加入我们），webhook 未配置时自动跳过
- 当前状态（2026-12-14 19:35 Asia/Shanghai）：**已在 3002 运行**（PID `90195`，见下），数据库 `tongsilu_deepssek` 已建表并完成种子（10 条品类）；库内现有 **5 条**申请 = 2 条演示 + 3 条前端真实 UI 联调（`TS-20261214-2JFL`、`TS-20261214-UZ3C`、`TS-20261214-HG67`，见「当前数据库」）。
- 完整验证记录与 curl 原始输出：[`docs/backend-notes.md`](../docs/backend-notes.md)

---

## 1. 快速开始

### 1.1 当前机器（已初始化，直接联调）

服务当前由 `nohup node dist/main` 启动并保持运行：

| 项 | 值 |
| --- | --- |
| 进程 PID | `90195`（记录于 `/tmp/tongsilu-backend-3002.pid`） |
| 监听 | `0.0.0.0:3002` |
| 日志 | `/tmp/tongsilu-backend-3002.log` |
| 健康检查 | `curl -sS http://localhost:3002/api/v1/health` |
| Base URL | `http://localhost:3002/api/v1` |
| 管理 token | `tongsilu-admin-dev`（`.env` 中 `ADMIN_TOKEN`，请求头 `x-admin-token`） |

```bash
cd /Users/anmingyu/ai/1通丝路/tongsilu-deepssek/backend

# 查看日志 / 健康状态
tail -f /tmp/tongsilu-backend-3002.log
curl -sS http://localhost:3002/api/v1/health

# 停止
kill "$(cat /tmp/tongsilu-backend-3002.pid)"

# 修改代码后：类型检查 → 构建 → 重启（先确认 3002 无残留进程）
npm run typecheck && npm run build
nohup node dist/main > /tmp/tongsilu-backend-3002.log 2>&1 < /dev/null &
echo $! > /tmp/tongsilu-backend-3002.pid
```

> 请勿在已有进程占用 3002 时重复启动；不要重启根目录 3300 的 Next dev。

### 1.2 新环境 / 从零初始化

前置：Node.js ≥ 20（本机 26.1.0）、npm、PostgreSQL 已运行且数据库已创建（本机库名 `tongsilu_deepssek`）。

```bash
cd backend
npm install
cp .env.example .env          # 已存在 .env 可跳过；按需修改 DATABASE_URL / ADMIN_TOKEN
npm run prisma:generate       # 生成 Prisma Client
npm run prisma:deploy         # 应用 prisma/migrations（首次/新库）；或用 npm run prisma:db:push 按 schema 建表
npm run db:seed               # 写入 categories.json（幂等 upsert）
npm run build
npm run start:prod            # 或开发模式：npm run start:dev
```

- `prisma:deploy` 与 `prisma:db:push` 二选一即可；当前数据库通过初始迁移 `prisma/migrations/20261214112006_init` 建表。
- `start` / `start:dev` 会先编译再启动（`nest start`）；`start:prod` 直接运行 `dist/main`，需先 `npm run build`。
- 服务读取 `backend/.env` 使用绝对路径（`src/config/env.ts`），不依赖启动时 cwd；`npm` 脚本建议在 `backend/` 下执行。
- 种子可重复执行：按 `site + slug` upsert，不会产生重复行（见验证记录）。

### 1.3 环境变量（`backend/.env` / `.env.example`）

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `PORT` | `3002` | HTTP 监听端口 |
| `DATABASE_URL` | 必填 | `postgresql://anmingyu@localhost:5432/tongsilu_deepssek?sslmode=disable&schema=public` |
| `ADMIN_TOKEN` | `tongsilu-admin-dev` | 管理接口 `x-admin-token` 校验值；为空时回退默认值；生产务必替换为强随机值 |
| `CORS_ORIGINS` | `http://localhost:3300,http://127.0.0.1:3300` | 允许的前端 Origin，逗号分隔 |
| `RATE_LIMIT_MAX` | `10` | 每个 IP 每窗口最多**成功提交**次数（契约值 10） |
| `RATE_LIMIT_WINDOW_MS` | `600000` | 限流窗口（10 分钟，滑动窗口） |
| `FEISHU_INQUIRY_HOOK` | 空 | 「询盘」群机器人 webhook（quote / sample 提交）；留空则跳过通知 |
| `FEISHU_JOIN_HOOK` | 空 | 「加入我们」群机器人 webhook（partner 提交）；留空则跳过通知 |
| `FEISHU_INQUIRY_SIGN_KEY` / `FEISHU_JOIN_SIGN_KEY` | 空 | 群机器人开启「签名校验」时的密钥；未开启可留空 |

`.env` 已在本机生成（被 `backend/.gitignore` 忽略，不入库）；`.env.example` 可复制的模板。

---

## 2. 接口一览

Base：`http://localhost:3002/api/v1`；请求/响应均为 `application/json; charset=utf-8`。

| 方法 | 路径 | 鉴权 | 说明 |
| --- | --- | --- | --- |
| GET | `/health` | 无 | 健康检查；DB 不可用 → `503` + `degraded` / `down` |
| GET | `/meta/categories?site=cn\|en` | 无 | 该站点品类（来自种子）；`site` 非法/缺失 → 400 |
| POST | `/applications` | 无 | 公开提交申请/询盘；限流；蜜罐；成功 `201` 含 `reference` |
| GET | `/applications` | `x-admin-token` | 管理列表：过滤 + 搜索 + 分页；缺失/错误 token → 401 |
| GET | `/applications/:id` | `x-admin-token` | 管理详情（含 `ip` / `userAgent`）；不存在 → 404 |
| PATCH | `/applications/:id` | `x-admin-token` | 更新 `status` / `adminNote`（至少一项）；不存在 → 404 |

### 2.1 公开接口

```bash
BASE=http://localhost:3002/api/v1

curl -sS "$BASE/health"
# {"status":"ok","service":"tongsilu-backend","version":"0.1.0","database":"up","timestamp":"2026-12-14T11:24:53.945Z"}

curl -sS "$BASE/meta/categories?site=cn"
curl -sS "$BASE/meta/categories?site=en"
# {"site":"cn","items":[{"slug":"herbs","nameZh":"道地中药材","nameEn":"Herbal (Domestic)","audience":"...","businessModel":"...","highlights":"...","compliance":"...","priority":"主推","sortOrder":1}, ...]}
```

`POST /applications`（国内站合作伙伴申请）：

```bash
curl -sS -X POST "$BASE/applications" \
  -H 'Content-Type: application/json' \
  --data-binary '{
    "site": "cn",
    "company": "杭州通丝路贸易有限公司",
    "contactName": "张三",
    "email": "zhang@example.com",
    "phone": "+86 138 0000 0000",
    "location": "浙江省杭州市",
    "businessType": "distributor",
    "categories": ["herbs", "fine-wine"],
    "volume": "年采购约 500 万元",
    "message": "希望了解道地中药材与精品红酒的渠道合作政策、供货价格与区域保护，请尽快联系。",
    "consent": true,
    "sourcePath": "/partner"
  }'
# HTTP 201
# {"id":"c3e144aa-2750-4140-a72b-064d12c26069","reference":"TS-20261214-C6O9","status":"new","intent":"partner","site":"cn","createdAt":"2026-12-14T11:24:54.048Z"}
```

海外站报价意图（`intent=quote`，`locale` 按 site 推断为 `en`）：

```bash
curl -sS -X POST "$BASE/applications" \
  -H 'Content-Type: application/json' \
  --data-binary '{
    "site": "en",
    "intent": "quote",
    "company": "Global Sourcing LLC",
    "contactName": "Jane Doe",
    "email": "jane@example.com",
    "phone": "+1 (555) 123-4567",
    "location": "United States / California",
    "businessType": "wholesaler",
    "categories": ["herbal-ingredients", "safety-ppe"],
    "volume": "20ft container per quarter",
    "message": "Please send FOB pricing, MOQ and lead time for herbal ingredients and safety PPE.",
    "consent": true,
    "sourcePath": "/en/partner?intent=quote"
  }'
# HTTP 201
# {"id":"d890089f-d8d0-4958-b04b-88a7195da25c","reference":"TS-20261214-UF18","status":"new","intent":"quote","site":"en","createdAt":"2026-12-14T11:24:54.064Z"}
```

校验失败示例（详细规则见 §3）：

```bash
# 非法邮箱 → 400
curl -sS -X POST "$BASE/applications" -H 'Content-Type: application/json' \
  --data-binary '{"site":"cn","company":"杭州通丝路贸易有限公司","contactName":"张三","email":"not-an-email","phone":"+86 138 0000 0000","location":"浙江省杭州市","businessType":"distributor","categories":["herbs"],"message":"希望了解道地中药材与精品红酒的渠道合作政策，请尽快联系。","consent":true}'
# {"statusCode":400,"message":"Validation failed","errors":[{"field":"email","message":"Invalid email"}]}

# 非本站在售品类 → 400
# {"statusCode":400,"message":"Validation failed","errors":[{"field":"categories","message":"Unknown categories for site cn: herbal-ingredients"}]}

# 蜜罐 website 非空 → 400（不落库、不占限流额度）
# {"statusCode":400,"message":"Validation failed","errors":[{"field":"website","message":"Honeypot field must be empty"}]}
```

- `website` 为蜜罐字段：正常用户留空/不传；非空返回 400，不写库、不消耗限流额度。
- 未知字段会被 `whitelist` 忽略（例如在 POST 中注入 `status`、`adminNote`、`ip` 无效）。
- 成功响应仅含 `id / reference / status / intent / site / createdAt`，不返回 `ip` / `userAgent`。

### 2.2 管理接口

```bash
TOKEN=tongsilu-admin-dev

# 无 token / 错误 token → 401
curl -sS "$BASE/applications"
# {"statusCode":401,"message":"Unauthorized: missing x-admin-token header"}

# 列表：site / intent / status / q / page / pageSize
curl -sS "$BASE/applications?site=en&intent=quote&page=1&pageSize=20" -H "x-admin-token: $TOKEN"
curl -sS -G "$BASE/applications" -H "x-admin-token: $TOKEN" --data-urlencode 'q=Global Sourcing'
# {"items":[{...}],"total":1,"page":1,"pageSize":20}

# 详情（含 ip / userAgent，供风控排查）
curl -sS "$BASE/applications/c3e144aa-2750-4140-a72b-064d12c26069" -H "x-admin-token: $TOKEN"
# {..., "ip":"198.51.100.77","userAgent":"tongsilu-demo-curl/1.0"}

# 更新状态与备注
curl -sS -X PATCH "$BASE/applications/c3e144aa-2750-4140-a72b-064d12c26069" \
  -H "x-admin-token: $TOKEN" -H 'Content-Type: application/json' \
  --data-binary '{"status":"contacted","adminNote":"已电话沟通，待寄样"}'
# 200；返回更新后的应用对象（与列表项结构一致，不含 ip / userAgent）

# 不存在的 id → 404
curl -sS "$BASE/applications/00000000-0000-4000-8000-000000000000" -H "x-admin-token: $TOKEN"
# {"statusCode":404,"message":"Application not found"}
```

- 列表按 `createdAt` 倒序；`q` 模糊搜索 `company / contactName / email / phone / reference`（不区分大小写）。
- `page` 默认 1；`pageSize` 默认 20，**大于 100 时按 100 处理**（响应中 `pageSize` 为实际值）。
- 列表不返回 `ip` / `userAgent`；详情返回；PATCH 返回与列表项一致的结构。
- PATCH 请求体至少包含 `status` 或 `adminNote` 之一；只传 `adminNote` 不改变 status，反之亦然；`adminNote: ""` 可清空备注；显式 `null` 视为非法（400）。

### 2.3 错误格式

```json
{ "statusCode": 400, "message": "Validation failed", "errors": [{ "field": "email", "message": "Invalid email" }] }
```

- 校验类错误统一 `400` + `message: "Validation failed"` + 字段级 `errors`；
- 401 / 404 / 429 / 500 等非校验类错误为 `{ statusCode, message }`（按契约可省略 `errors`）；
- `POST` 校验顺序：DTO 校验（trim + 类型/长度/枚举/格式）→ 蜜罐检查 → 品类归属校验（在 service 中查库）→ 限流 → 入库；
- 与站点相关的 `categories` 校验错误字段仍为 `categories`；categories 会 trim、去重（保持原顺序），数量上限按提交数组长度校验（1–8）。

### 2.4 CORS

- 默认允许 `http://localhost:3300`、`http://127.0.0.1:3300`，可用 `CORS_ORIGINS` 覆盖。
- 允许方法 `GET, POST, PATCH, OPTIONS`；允许头 `Content-Type, Accept, Authorization, x-admin-token`；暴露 `Retry-After`；`credentials: true`（Origin 为白名单枚举，非 `*`）。
- 未授权 Origin 不返回 `Access-Control-Allow-Origin`。验证输出见 `docs/backend-notes.md`。

### 2.5 限流（POST /applications）

- 默认 **每 IP 每 10 分钟最多 10 次成功提交**，滑动窗口；第 11 次返回 `429`，并带 `Retry-After`（秒）与 `Access-Control-Expose-Headers: Retry-After`：

  ```json
  { "statusCode": 429, "message": "Too many requests. Please try again later." }
  ```

- **计数口径**：只统计通过字段校验、非蜜罐并进入入库流程的提交；`400` 校验失败与蜜罐请求不占额度（方便用户修正表单，不被误伤）。
- **IP 取值**：优先 `X-Forwarded-For` 第一个地址，否则 Express 的 `req.ip` / socket 地址（去掉 `::ffff:` 前缀）。本地联调可用 `-H 'X-Forwarded-For: 198.18.x.x'` 模拟多个 IP；`scripts/smoke.mjs` 即如此验证。
- **内存实现**：计数保存在进程内存（单实例）；重启后端即清零；多实例/多机部署需改用 Redis 等共享存储（当前契约/本机单实例场景不涉及）。
- **已消耗的测试额度**：本文档演示只使用 `198.51.100.77/.78`、`203.0.113.x`、`198.18.x.x` 等测试 IP；截至 2026-12-14 19:35，前端真实 UI 联调已从 `127.0.0.1` 成功提交 **3 次**（`TS-20261214-2JFL` 19:25:34、`TS-20261214-UZ3C` 19:32:43、`TS-20261214-HG67` 19:32:47）；窗口为滚动 10 分钟（`2JFL` 约 19:35:34 起滑出）。若后续联调遇 429：重启后端可清零（**不动数据**；请先与 partner-page / Lead 协调重启时机），或临时调大 `RATE_LIMIT_MAX`（改 `.env` 后重启）。
- 生产安全提示：直连公网时可伪造 `X-Forwarded-For`；请部署在可信反向代理之后，或改为只信任 `req.ip`。

---

## 3. 校验规则（与服务端实现一致）

所有字符串先 `trim` 再校验/入库；`.length` 按 JavaScript 字符串长度（Unicode 码元）计算。

| 字段 | 必填 | 规则 | 失败示例信息 |
| --- | --- | --- | --- |
| `site` | 是 | `cn` \| `en` | `Site must be one of: cn, en` |
| `intent` | 否 | `partner` \| `quote` \| `sample`，默认 `partner` | `Intent must be one of: partner, quote, sample` |
| `company` | 是 | 2–120 字符 | `Company must be 2-120 characters` |
| `contactName` | 是 | 2–80 字符 | `Contact name must be 2-80 characters` |
| `email` | 是 | 合法邮箱，≤160 字符 | `Invalid email` |
| `phone` | 是 | 5–40 字符；仅允许数字、空格、`+ - ( ) .` | `Phone must be 5-40 characters and may only contain digits, spaces, + - ( ) .` |
| `location` | 是 | 2–120 字符 | `Location must be 2-120 characters` |
| `businessType` | 是 | `distributor` / `agent` / `wholesaler` / `retailer` / `manufacturer` / `gift_group` / `ecommerce` / `other`（两站并集） | `Business type must be one of: ...` |
| `categories` | 是 | 1–8 个字符串；非空；须为该站点已存在的 slug（查 `categories` 表）；入库去重 | `Categories must contain 1-8 category slugs` / `Unknown categories for site cn: xxx` |
| `volume` | 否 | ≤120 字符 | `Volume must be at most 120 characters` |
| `message` | 是 | 10–2000 字符 | `Message must be 10-2000 characters` |
| `consent` | 是 | 必须为布尔 `true`（字符串 `"true"` 不接受） | `Consent must be true` |
| `locale` | 否 | `zh` \| `en`；默认按 site 推断（cn→`zh`，en→`en`） | `Locale must be one of: zh, en` |
| `sourcePath` | 否 | ≤200 字符 | `Source path must be at most 200 characters` |
| `website` | 否 | 蜜罐，必须为空；非空 400 | `Honeypot field must be empty` |

- 站点品类（种子）：`cn`：`herbs`, `fine-wine`, `pets`, `glassware`；`en`：`herbal-ingredients`, `pet-supplies`, `hardware-building-materials`, `glassware`, `safety-ppe`, `machine-tools`。
- `businessType` 两站并集均可接受（各站表单提供子集由前端决定）。
- 选填字段传 `null` 视为未传（PATCH 的 `status` / `adminNote` 例外：`null` → 400）。
- 列表查询参数：`site` / `intent` / `status` 非法 → 400；`page` / `pageSize` 必须为正整数；`q` 最长 200 字符（超出 400，防御性限制）。

---

## 4. 数据与种子

### 4.1 数据表（`prisma/schema.prisma`，表名 `categories` / `applications`）

- `Category`：`site` + `slug` 唯一；字段含 `nameZh/nameEn/audience/businessModel/highlights/geoContent/compliance/aiCapabilities/priority/sortOrder`。
- `Application`：`id`（UUID）、`reference`（唯一）、`site`、`intent`、`company`、`contactName`、`email`、`phone`、`location`、`businessType`、`categories`（text[]）、`volume`、`message`、`consent`、`status`（默认 `new`）、`adminNote`、`locale`、`sourcePath`、`ip`、`userAgent`、`createdAt`、`updatedAt`。
- 索引：`createdAt`、`(site, createdAt)`、`intent`、`status`、`email`；`reference` 唯一。
- `site/intent/status/locale/businessType` 以文本存储、由应用层校验，值与契约的小写枚举一致。

### 4.2 reference

- 格式 `TS-YYYYMMDD-XXXX`，`YYYYMMDD` 按 **Asia/Shanghai** 业务日；`XXXX` 为 4 位大写字母/数字（`A–Z0–9`）。
- 唯一性：`reference` 唯一约束 + 冲突重试（最多 8 次，极小概率碰撞）；实测连续提交的 reference 互不重复。

### 4.3 种子数据

- 源：`../通丝路双站品类与内容规划表.xlsx`（sheet「双站品类规划」）→ `prisma/categories.json`，共 10 条（cn 4 + en 6）。
- **已核对**：xlsx 10 行 × 10 个文本字段（站点/中文名/英文名/受众/商业模式/核心卖点/GEO 内容/合规/AI 能力/优先级）与 `categories.json` **逐字段完全一致（0 处差异）**；`slug` 与 `sortOrder` 为 JSON 补充字段，slug 与契约站点品类列表一致，`sortOrder` 为站点内 1..N。
- `npm run db:seed`：按 `site + slug` upsert，幂等。实测第 1 次 `新建 10，更新 0`，第 2 次 `新建 0，更新 10`，库内 `cn=4, en=6`。

### 4.4 当前数据库

- `tongsilu_deepssek`：`categories` 10 条；`applications` 现有 **5 条 = 2 条演示申请 + 3 条前端真实 UI 联调记录**（冒烟/限流测试记录已清理，避免污染管理列表）：

| reference | site | intent | status | company | adminNote | 来源 |
| --- | --- | --- | --- | --- | --- | --- |
| `TS-20261214-C6O9` | cn | partner | contacted | 杭州通丝路贸易有限公司 | 已电话沟通，待寄样 | 本文档演示（PATCH 后） |
| `TS-20261214-UF18` | en | quote | new | Global Sourcing LLC | （空） | 本文档演示 |
| `TS-20261214-2JFL` | en | quote | contacted | QA Demo Buyer GmbH | QA 自动化：已通过后台保存状态与备注。 | `/en/partner` 浏览器联调（partner-page；后经管理端 PATCH） |
| `TS-20261214-UZ3C` | cn | partner | new | 通丝路申请页联调（CN） | （空） | `/partner` 浏览器联调（partner-page 最终联调） |
| `TS-20261214-HG67` | en | quote | new | QA Final Buyer GmbH | （空） | `/en/partner` 浏览器联调（partner-page 最终联调） |

> 前端联调可能继续新增记录，数量以实时 `GET /applications` 为准。
> 说明：19:24 左右收尾时清理过一次开发/冒烟测试数据（含 partner-page 一条早期 CN 联调记录 `TS-20261214-LNER`，已说明并致歉；对方随后重新提交了 `UZ3C` / `HG67`）；此后不再清库/重置。详见 `docs/backend-notes.md` §7、§10。

---

## 5. 测试与验证

### 5.1 自动化冒烟（curl + Node 断言）

```bash
# 后端在 3002 运行时
cd backend
npm run smoke               # 等价：node scripts/smoke.mjs
# 可覆盖：BASE_URL=... ADMIN_TOKEN=... npm run smoke
```

- 脚本通过**系统 curl** 发请求并逐项断言，覆盖：health、meta（cn/en/非法）、POST 成功（cn partner / en quote / 最小必填）、20+ 校验错误、蜜罐、401（缺失/错误 token）、列表（字段/排序/过滤/5 类搜索/分页/越界/pageSize 上限）、详情（含 ip/userAgent/trim/去重/注入忽略）、PATCH（状态流转、adminNote、清空、非法值、空 body、未知字段、null、404）、限流（10×201 + 第 11 次 429 + `Retry-After` + 其他 IP 不受影响）、CORS 预检与 Origin 白名单。
- 最终版本结果：**199 passed, 0 failed**（2026-12-14，最终构建后）。
- 注意：脚本会写入测试申请（公司名带 `[smoke]` 前缀）并做 10 次限流提交；每次运行使用随机限流 IP，可重复运行但会累积测试记录。
- 脚本不消耗 3002 主进程的 `127.0.0.1` / `::1` 额度。

### 5.2 其他已执行的验证

- `npm run typecheck`、`npm run build` 通过；`npm run prisma:db:push`（已同步）、`npm run prisma:deploy`（无待应用迁移）通过。
- **DB 不可用**：以坏库连接另起 3999 实例：`GET /health` → **503** `{"status":"degraded",...,"database":"down"}`；`POST /applications` → **500** `{"statusCode":500,"message":"Internal server error"}`（详细堆栈只进日志）。
- **无 XFF 的 IP 记录**：另起 3998 实例并 `npm run start:prod` 验证，直接 curl（无 XFF）入库 `ip=127.0.0.1`、`userAgent=curl/8.16.0`。
- **环境变量覆盖**：3998 实例设置 `ADMIN_TOKEN=another-secret`、`CORS_ORIGINS=http://allowed.test` 后，旧 token → 401、新 token → 200；`Origin: http://allowed.test` 返回 ACAO，`Origin: http://localhost:3300` 不返回。
- **边界**：空 body / `{}` → 400 且列出缺失字段；非法 JSON → 400 JSON；未知路由 → 404 JSON；HTTP 方法与路由不匹配 → 404 JSON；`PATCH` 空对象/仅未知字段 → 400 `errors[body]`。
- **前端真实 UI 联调**（partner-page，管理 API 复核）：`/partner` → `TS-20261214-UZ3C`（CN partner）、`/en/partner?intent=quote` → `TS-20261214-HG67`（EN quote）、更早 `/en/partner` → `TS-20261214-2JFL`（管理端 PATCH 为 contacted）均已入库；`GET /applications?q=<reference>` 命中，`total=5`。另复核 400 映射：`email=a@b..com` → `errors[email]="Invalid email"`；蜜罐非空 → `errors[website]="Honeypot field must be empty"`；两次失败后 `total` 仍为 5（未入库、不占额度）。详见 [`docs/backend-notes.md`](../docs/backend-notes.md) §6.12。
- CORS 预检 `OPTIONS` → 204；详细输出见 [`docs/backend-notes.md`](../docs/backend-notes.md)。

---

## 6. 故障排查

### 6.1 Prisma `EPERM ... utime ... libquery-engine`

本会话的沙箱禁止修改 `~/.cache/prisma` 中引擎文件的 mtime，`prisma generate / migrate / db push / db seed` 可能报：

```text
Error: EPERM: operation not permitted, utime '/Users/.../.cache/prisma/.../libquery-engine'
```

这是**环境权限**问题，不是项目代码问题。通过把缓存目录指向可写位置完成（本机已执行）：

```bash
# 已有引擎缓存时直接复制；否则让 Prisma 自动下载到 /tmp
mkdir -p /tmp/prisma-cache-tongsilu
cp -R ~/.cache/prisma /tmp/prisma-cache-tongsilu/prisma 2>/dev/null || true

XDG_CACHE_HOME=/tmp/prisma-cache-tongsilu npm run prisma:generate
XDG_CACHE_HOME=/tmp/prisma-cache-tongsilu npm run prisma:deploy
XDG_CACHE_HOME=/tmp/prisma-cache-tongsilu npm run db:seed
```

若 `npm install` 因 `~/.npm` 缓存权限报 `EPERM`，可加 `--cache /tmp/npmcache`（本机已安装完成，通常无需重装）。

### 6.2 常见联调问题

- **401**：确认请求头是 `x-admin-token`，值与 `backend/.env` 的 `ADMIN_TOKEN` 一致（默认 `tongsilu-admin-dev`）。
- **CORS 失败**：确认前端 Origin 是 `http://localhost:3300` 或 `http://127.0.0.1:3300`（或加入 `CORS_ORIGINS`），改 `.env` 后需重启后端。
- **429**：同一 IP 成功提交超过 10 次；等待窗口过期、换 IP（本地可用 XFF）、或重启后端清零内存计数。
- **`categories` 400**：检查是否用了另一站的 slug；品类合法性以 `categories` 表为准（先确认 `npm run db:seed` 已执行）。
- **端口占用**：`lsof -nP -iTCP:3002 -sTCP:LISTEN`。

---

## 7. 设计与维护说明 / 已知限制

- **架构**：`src/applications` 含公开与管理员两个 controller；`AdminTokenGuard` 只挂在管理 controller；`RateLimitService` 内存滑动窗口；`AllExceptionsFilter` 统一错误 JSON；`ValidationPipe` + 自定义 `exceptionFactory` 输出契约 errors；DTO 字符串统一 `@Trim()`。
- **Nest 装饰器元数据注意**：用于 `@Body()` / `@Query()` 的 DTO 必须用**值导入**（`import { XxxDto }`），不能用 `import type`；否则 `emitDecoratorMetadata` 会退化为 `Function`，`ValidationPipe` 失效（开发中已踩过并修复）。仅用于返回类型的类型可用 `import type`。
- **限流口径**：只统计成功进入入库流程的提交（校验失败/蜜罐不占额度）；本仓库测试与前端联调均按此口径；如业务要求“所有 POST 都计数”，可把 `RateLimitService.consume` 移到 ValidationPipe 之前（guard）并同步更新 README/测试。
- **内存限流**：单进程有效，重启清零；多实例需共享存储（契约未要求）。
- **`X-Forwarded-For`**：优先用于识别客户端（本地 curl 模拟多 IP、反代场景）；直连公网需防伪造。
- **列表 `pageSize`**：>100 按 100 处理（不报错）；`q` 额外限制 ≤200 字符。
- **PATCH 返回**：与列表项一致（不含 `ip` / `userAgent`）；详情才返回 `ip` / `userAgent`（契约允许）。
- **未实现（契约未要求）**：管理 UI、删除申请、导出、邮件/Webhook 通知、Swagger、Redis、文件上传、账号体系。
- **种子 upsert** 不删除 JSON 中已移除的旧品类；如需严格同步可手动清理。
- **Prisma 6.19 弃用提示**：`package.json#prisma` 配置在 Prisma 7 将移除；当前锁定 Prisma 6.x，功能正常（`warn` 不影响运行）。
- 未修改前端文件、未重启 3300 dev、未改动 `../tongsilu`。
