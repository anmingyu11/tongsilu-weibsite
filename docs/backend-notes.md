# 后端实现与验证记录（backend-notes）

> 关联文件：[`api-contract.md`](./api-contract.md)（唯一权威）、[`../backend/README.md`](../backend/README.md)、[`../backend/scripts/smoke.mjs`](../backend/scripts/smoke.mjs)
> 记录时间：2026-12-14 19:25（Asia/Shanghai）；更新：19:35（补充 partner-page 最终 UI 联调 `UZ3C` / `HG67` 与 400 回归复核）
> 结论：契约内全部接口已实现并在 **3002** 运行；`typecheck` / `build` 通过；自动化冒烟 **199 passed / 0 failed**；关键场景已用 curl 手工复核；无阻塞遗留问题。

## 1. 环境与版本

| 项 | 值 |
| --- | --- |
| 工作目录 | `/Users/anmingyu/ai/1通丝路/tongsilu-deepssek` |
| Node / npm | v26.1.0 / 11.13.0 |
| NestJS | `@nestjs/core` / `@nestjs/common` 11.2.12、`@nestjs/config` 4.0.4、`@nestjs/cli` 11.0.24 |
| Prisma | `prisma` / `@prisma/client` 6.19.3（`package.json` 声明 `^6.16.2`，`package-lock.json` 锁定） |
| TypeScript | 5.9.3；`ts-node` 10.9.2；`class-validator` 0.14.4；`class-transformer` 0.5.1；Express 5.2.1 |
| PostgreSQL | 本机 `localhost:5432`，用户 `anmingyu` 免密，库 `tongsilu_deepssek` |
| 前端 | Next.js 3300（记录时 PID 86011，**本人未重启/未修改**） |
| 后端 | 监听 `0.0.0.0:3002`，Base `http://localhost:3002/api/v1` |

写权限范围：`backend/**`、`docs/backend-notes.md`。未修改前端文件、未重启 3300 dev、未改动 `../tongsilu`。

## 2. 最终进程状态

| 项 | 值 |
| --- | --- |
| 启动方式 | `nohup node dist/main > /tmp/tongsilu-backend-3002.log 2>&1 < /dev/null &`（在 `backend/` 下） |
| PID | `90195`（`/tmp/tongsilu-backend-3002.pid`） |
| 监听 | `node 90195 ... TCP *:3002 (LISTEN)` |
| 日志 | `/tmp/tongsilu-backend-3002.log` |
| 健康检查 | `200`，见 §6.1 |
| 启动日志要点 | `Mapped {/api/v1/health, GET}`、`{/api/v1/meta/categories, GET}`、`{/api/v1/applications, POST}`、`{/api/v1/applications, GET}`、`{/api/v1/applications/:id, GET}`、`{/api/v1/applications/:id, PATCH}`；`CORS 允许来源: http://localhost:3300, http://127.0.0.1:3300` |

重启命令见 [`backend/README.md`](../backend/README.md) §1.1。

## 3. 种子数据核对（xlsx ↔ categories.json ↔ DB）

- 源文件：`../通丝路双站品类与内容规划表.xlsx`，sheet「双站品类规划」，表头 10 列，数据 10 行。
- 使用 openpyxl 逐行比对 JSON 与 xlsx：**10 行 × 10 个文本字段全部一致，0 处差异**：
  - 站点（国内站→`cn` / 海外站→`en`）、`nameZh`、`nameEn`、`audience`、`businessModel`、`highlights`、`geoContent`、`compliance`、`aiCapabilities`、`priority`。
- `categories.json` 额外含 `slug`、`sortOrder`（xlsx 无这两列）：slug 与契约站点品类清单一致，`sortOrder` 为站内 1..N：
  - cn：`herbs`(1)、`fine-wine`(2)、`pets`(3)、`glassware`(4)
  - en：`herbal-ingredients`(1)、`pet-supplies`(2)、`hardware-building-materials`(3)、`glassware`(4)、`safety-ppe`(5)、`machine-tools`(6)
- 种子脚本：`backend/prisma/seed.ts`（`prisma db seed`，按 `site + slug` upsert，含字段/重复校验）。
- 实测幂等：

```text
$ npm run db:seed   # 第 1 次
[seed] categories.json: 10 条；本次新建 10，更新 0；库内现有 cn=4, en=6

$ npm run db:seed   # 第 2 次
[seed] categories.json: 10 条；本次新建 0，更新 10；库内现有 cn=4, en=6
```

## 4. 初始化与构建

```text
$ npm install --cache /tmp/npmcache-tongsilu
added 371 packages in 4m

$ XDG_CACHE_HOME=/tmp/prisma-cache-tongsilu npm run prisma:generate
✔ Generated Prisma Client (v6.19.3) to ./node_modules/@prisma/client

$ XDG_CACHE_HOME=/tmp/prisma-cache-tongsilu npx prisma migrate dev --name init
Applying migration `20261214112006_init`
Your database is now in sync with your schema.

$ npm run typecheck
> tsc --noEmit -p tsconfig.json          # 通过

$ npm run build
> nest build                            # 通过；dist/main.js 等
```

- 迁移文件：`backend/prisma/migrations/20261214112006_init/migration.sql`（`categories`、`applications` 表与索引、唯一约束）。
- 已验证脚本：`npm run prisma:db:push` → `The database is already in sync with the Prisma schema.`；`npm run prisma:deploy` → `No pending migrations to apply.`。
- **环境问题（非代码问题）**：本会话文件沙箱禁止修改 `~/.cache/prisma` 下引擎文件的 mtime，直接运行 Prisma 命令会报 `EPERM ... utime .../libquery-engine`。通过 `XDG_CACHE_HOME=/tmp/prisma-cache-tongsilu`（复制已有引擎缓存）解决；`~/.npm` 缓存权限问题通过 `--cache /tmp/npmcache-tongsilu` 解决。排查方法已写入 README §6.1。运行中的服务不依赖该缓存目录（引擎已生成到 `node_modules/.prisma/client`）。

## 5. 实现要点（对照契约）

- Base：`app.setGlobalPrefix('api/v1')`；全局 `ValidationPipe({ whitelist: true, transform: true, exceptionFactory })`；全局异常过滤器统一 JSON 错误。
- 公开接口：`GET /health`、`GET /meta/categories?site=`、`POST /applications`；管理接口：`GET /applications`、`GET /applications/:id`、`PATCH /applications/:id`，`AdminTokenGuard` 只挂管理 controller，常量时间比较 token。
- 校验：class-validator DTO（必填、长度、枚举、邮箱、手机号格式、categories 1–8、consent 严格 `true`、locale、sourcePath、website 蜜罐），字符串统一 trim，未知字段 whitelist 忽略；categories 站点归属查 `categories` 表；错误体 `{statusCode:400,message:"Validation failed",errors:[{field,message}]}`。
- 蜜罐：`website` trim 后非空 → 400 + `errors[website]`；不落库、不占限流额度。
- 限流：`RateLimitService` 内存滑动窗口，10 次 / 10 分钟 / IP；在字段校验与蜜罐之后调用；超限 429 + `Retry-After`；`X-Forwarded-For` 第一跳优先，否则 `req.ip`。测试用 IP 与 `127.0.0.1` 额度隔离。
- reference：`TS-YYYYMMDD-XXXX`（Asia/Shanghai 业务日 + 4 位 `A-Z0-9`）；DB 唯一约束 + 冲突重试（最多 8 次）。
- 入库 `ip`、`userAgent`（截断 512）；公开响应/列表不返回；详情返回。
- 列表：site/intent/status 过滤、`q` 对 5 个字段 `contains + mode: insensitive`、`createdAt desc` 排序、分页（默认 1/20，pageSize>100 按 100）、返回 `{items,total,page,pageSize}`。
- PATCH：`status` 枚举、`adminNote` ≤2000；至少一项；`null` 非法；空 body/仅未知字段 → 400 `errors[body]`；不存在 → 404；返回列表项结构。
- CORS：白名单源；方法 `GET,POST,PATCH,OPTIONS`；允许 `Content-Type, Accept, Authorization, x-admin-token`；暴露 `Retry-After`；`credentials: true`。
- 额外健壮性：统一异常过滤器处理非法 JSON / 未知路由 / 未预期 500（不泄露堆栈）；健康检查 DB 不可用时 503。

## 6. curl 验证记录（2026-12-14 19:24–19:25 本地时间）

以下为最终构建（smoke 199/199 之后、清库并重启后的同一进程）上的真实输出；请求均打到 `http://localhost:3002/api/v1`。为便于阅读，部分 JSON 做了换行排版，内容未改。完整 curl 命令见 README §2。

### 6.1 GET /health → 200

```bash
curl -sS -i http://localhost:3002/api/v1/health
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"status":"ok","service":"tongsilu-backend","version":"0.1.0","database":"up","timestamp":"2026-12-14T11:24:53.945Z"}
```

### 6.2 GET /meta/categories

```bash
curl -sS "http://localhost:3002/api/v1/meta/categories?site=cn"
```

- `200`；`site=cn`；`items` 4 条，顺序 `herbs, fine-wine, pets, glassware`；每项字段恰为 `slug,nameZh,nameEn,audience,businessModel,highlights,compliance,priority,sortOrder`。
- 首项输出（截取）：`{"slug":"herbs","nameZh":"道地中药材","nameEn":"Herbal (Domestic)","audience":"国内消费者、养生人群、国内渠道商","businessModel":"B2C 为主 + 国内 B 端招商",...,"priority":"主推","sortOrder":1}`。
- `site=en`：`200`；6 条，顺序 `herbal-ingredients, pet-supplies, hardware-building-materials, glassware, safety-ppe, machine-tools`。
- `?site=xx` 与缺失 `site`：均 `400`：

```json
{"statusCode":400,"message":"Validation failed","errors":[{"field":"site","message":"Site must be one of: cn, en"}]}
```

### 6.3 POST /applications 合法提交

请求体与命令见 README §2.1；输出：

```json
{"id":"c3e144aa-2750-4140-a72b-064d12c26069","reference":"TS-20261214-C6O9","status":"new","intent":"partner","site":"cn","createdAt":"2026-12-14T11:24:54.048Z"}
```
`HTTP 201`（CN partner，未传 intent 默认 partner，locale 推断 zh）

```json
{"id":"d890089f-d8d0-4958-b04b-88a7195da25c","reference":"TS-20261214-UF18","status":"new","intent":"quote","site":"en","createdAt":"2026-12-14T11:24:54.064Z"}
```
`HTTP 201`（EN quote，locale 推断 en）

- 响应字段恰为 `id, reference, status, intent, site, createdAt`；reference 符合 `TS-20261214-XXXX`；不包含 `ip` / `userAgent`。
- 另验证（smoke）：传 `website: ""` 正常；未知字段 `status/adminNote/ip/userAgent` 注入被忽略；字段首尾空格被 trim；重复 categories 去重且保序；最小必填提交时 `volume/sourcePath/adminNote=""`、`locale` 按站点推断。

### 6.4 POST /applications 校验失败（400 + errors）

`HTTP X-Forwarded-For` 使用 `203.0.113.77/.78`（校验失败不占限流额度）。每条输出均为 `HTTP 400`：

| 场景 | 响应（errors） |
| --- | --- |
| 仅传 `site`（缺其余必填） | `errors` 含 `company, contactName, email, phone, location, businessType, categories, message, consent` 共 9 项（示例见下） |
| 非法邮箱 `not-an-email` | `[{"field":"email","message":"Invalid email"}]` |
| 非法 site `global` | `[{"field":"site","message":"Site must be one of: cn, en"}]` |
| 非法 intent `rfq` | `[{"field":"intent","message":"Intent must be one of: partner, quote, sample"}]` |
| 非法 businessType `unknown` | `[{"field":"businessType","message":"Business type must be one of: distributor, agent, wholesaler, retailer, manufacturer, gift_group, ecommerce, other"}]` |
| cn 提交 en 品类 `herbal-ingredients` | `[{"field":"categories","message":"Unknown categories for site cn: herbal-ingredients"}]` |
| message 过短 `太短` | `[{"field":"message","message":"Message must be 10-2000 characters"}]` |
| consent=false | `[{"field":"consent","message":"Consent must be true"}]` |
| 蜜罐 `website=https://spam.example` | `[{"field":"website","message":"Honeypot field must be empty"}]` |

缺字段示例（原输出）：

```json
{"statusCode":400,"message":"Validation failed","errors":[
  {"field":"company","message":"Company must be 2-120 characters"},
  {"field":"contactName","message":"Contact name must be 2-80 characters"},
  {"field":"email","message":"Invalid email"},
  {"field":"phone","message":"Phone must be 5-40 characters and may only contain digits, spaces, + - ( ) ."},
  {"field":"location","message":"Location must be 2-120 characters"},
  {"field":"businessType","message":"Business type must be one of: distributor, agent, wholesaler, retailer, manufacturer, gift_group, ecommerce, other"},
  {"field":"categories","message":"Categories must contain 1-8 category slugs"},
  {"field":"message","message":"Message must be 10-2000 characters"},
  {"field":"consent","message":"Consent must be true"}
]}
```

- 以上每个场景的目标字段均出现在 `errors` 中；smoke 还覆盖：en 提交 cn slug、categories 为空、>8 个、含非字符串、message>2000、consent 为字符串 `"true"`、phone 非法字符/过短、company 仅空白、volume>120、sourcePath>200。
- 蜜罐请求确认未入库（`q=honeypot <RUN_ID>` 检索 total=0）。
- 非法 JSON 请求体（`{ "site": `）→ `HTTP 400`，JSON 错误体含 `statusCode` 与 `message`（非校验类错误，可无 `errors`）。

### 6.5 管理接口鉴权（x-admin-token）

```bash
curl -sS http://localhost:3002/api/v1/applications
# HTTP 401
{"statusCode":401,"message":"Unauthorized: missing x-admin-token header"}

curl -sS http://localhost:3002/api/v1/applications -H 'x-admin-token: wrong-token'
# HTTP 401
{"statusCode":401,"message":"Unauthorized: invalid x-admin-token"}
```

- 无 token / 错误 token 的 `GET /applications`、`GET /applications/:id`、`PATCH /applications/:id` 均 401。

### 6.6 GET /applications（正确 token，清库后 2 条演示时的历史快照）

```bash
curl -sS "http://localhost:3002/api/v1/applications?pageSize=20" -H 'x-admin-token: tongsilu-admin-dev'
```

```json
{
  "items": [
    {
      "id": "d890089f-d8d0-4958-b04b-88a7195da25c",
      "reference": "TS-20261214-UF18",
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
      "status": "new",
      "adminNote": "",
      "locale": "en",
      "sourcePath": "/en/partner?intent=quote",
      "createdAt": "2026-12-14T11:24:54.064Z",
      "updatedAt": "2026-12-14T11:24:54.064Z"
    },
    {
      "id": "c3e144aa-2750-4140-a72b-064d12c26069",
      "reference": "TS-20261214-C6O9",
      "site": "cn",
      "intent": "partner",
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
      "status": "new",
      "adminNote": "",
      "locale": "zh",
      "sourcePath": "/partner",
      "createdAt": "2026-12-14T11:24:54.048Z",
      "updatedAt": "2026-12-14T11:24:54.048Z"
    }
  ],
  "total": 2,
  "page": 1,
  "pageSize": 20
}
```

`HTTP 200`。列表项字段与契约一致（20 个），**不含 `ip` / `userAgent`**；按 `createdAt` 倒序。

过滤/搜索/分页（smoke 与手工验证）：

| 用例 | 结果 |
| --- | --- |
| `?site=en&intent=quote` | 命中 EN quote 1 条；不含 CN partner |
| `?status=new` | 全部为 new |
| `?status=closed&q=<CN reference>`（PATCH 后） | 命中 1 条（见 §6.8） |
| `q=<EN reference>` | total=1，命中 EN |
| `q=Global Sourcing LLC`（大小写不敏感） | 命中 EN |
| `q=smoke-<RUN_ID>-min@example.com` | 命中最小字段记录 |
| `q=138 0000`（phone） | 命中 CN |
| `q=李四`（contactName） | 命中最小字段记录 |
| 无匹配 `q` | total=0、items=[] |
| `?site=xx` / `?intent=rfq` / `?status=pending` | 400 + `errors[site/intent/status]` |
| `?page=0` / `?page=abc` / `?pageSize=0` | 400 + `errors[page/pageSize]` |
| `?page=1&pageSize=2` 与 `page=2&pageSize=2` | 无重复、total 一致 |
| `?pageSize=500` | 响应 `pageSize=100`（按上限处理） |
| `?page=9999` | 200，`items=[]`，`total` 正确 |

### 6.7 GET /applications/:id 详情（含 ip / userAgent）

```bash
curl -sS "http://localhost:3002/api/v1/applications/c3e144aa-2750-4140-a72b-064d12c26069" -H 'x-admin-token: tongsilu-admin-dev'
```

`HTTP 200`（PATCH 前记录；PATCH 后 status=contacted）：

```json
{
  "id": "c3e144aa-2750-4140-a72b-064d12c26069",
  "reference": "TS-20261214-C6O9",
  "site": "cn",
  "intent": "partner",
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
  "status": "new",
  "adminNote": "",
  "locale": "zh",
  "sourcePath": "/partner",
  "createdAt": "2026-12-14T11:24:54.048Z",
  "updatedAt": "2026-12-14T11:24:54.048Z",
  "ip": "198.51.100.77",
  "userAgent": "tongsilu-demo-curl/1.0"
}
```

- 详情字段 = 列表 20 字段 + `ip` + `userAgent`。
- 不存在：`GET /applications/00000000-0000-4000-8000-000000000000` → `404` `{"statusCode":404,"message":"Application not found"}`；非法 id 格式（`not-a-uuid`）同样按不存在 → 404。
- 未知路由/方法不匹配：`404` JSON（如 `{"statusCode":404,"message":"Cannot GET /api/v1/nope"}`）。

### 6.8 PATCH /applications/:id

```bash
curl -sS -X PATCH "http://localhost:3002/api/v1/applications/c3e144aa-2750-4140-a72b-064d12c26069" \
  -H 'x-admin-token: tongsilu-admin-dev' -H 'Content-Type: application/json' \
  --data-binary '{"status":"contacted","adminNote":"已电话沟通，待寄样"}'
```

`HTTP 200`（返回列表项结构，不含 ip/userAgent）：

```json
{
  "id": "c3e144aa-2750-4140-a72b-064d12c26069",
  "reference": "TS-20261214-C6O9",
  "site": "cn",
  "intent": "partner",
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
  "status": "contacted",
  "adminNote": "已电话沟通，待寄样",
  "locale": "zh",
  "sourcePath": "/partner",
  "createdAt": "2026-12-14T11:24:54.048Z",
  "updatedAt": "2026-12-14T11:25:07.670Z"
}
```

- 详情复核：`status=contacted`、`adminNote` 已保存、`updatedAt ≥ createdAt`。
- 非法 status：`PATCH {"status":"pending"}` → `400` `{"statusCode":400,"message":"Validation failed","errors":[{"field":"status","message":"Status must be one of: new, contacted, qualified, closed"}]}`。
- 不存在：`PATCH /applications/00000000-0000-4000-8000-000000000000`（合法 body）→ `404` `{"statusCode":404,"message":"Application not found"}`。
- 其他已验证：`status=qualified`、`status=closed` 流转成功；仅传 status 保留 adminNote；仅传 adminNote 保留 status；`adminNote:""` 清空；空 body → 400 `errors[body]`；仅未知字段 → 400 `errors[body]`；`adminNote` 2001 字 → 400 `errors[adminNote]`；`status:null` → 400 `errors[status]`；`adminNote:123` → 400 `errors[adminNote]`；`PATCH []` → 400 `errors[body]`。

### 6.9 限流（同一 IP 第 11 次 → 429）

```bash
# 前 10 次合法提交：均 HTTP 201（X-Forwarded-For: 198.18.250.250）
TS-20261214-KVGJ  TS-20261214-7E4P  TS-20261214-BAQ4  TS-20261214-BKDH  TS-20261214-SJDN
TS-20261214-Y8ID  TS-20261214-3SHJ  TS-20261214-YOIP  TS-20261214-TMKC  TS-20261214-YDJ2

# 第 11 次（含响应头，节选）
curl -sS -i -X POST http://localhost:3002/api/v1/applications \
  -H 'Content-Type: application/json' -H 'X-Forwarded-For: 198.18.250.250' --data-binary '...'

HTTP/1.1 429 Too Many Requests
Access-Control-Expose-Headers: Retry-After
Retry-After: 600

{"statusCode":429,"message":"Too many requests. Please try again later."}
```

- 第 11 次未入库（检索 `[demo] 限流测试 11` / `限流超限不应入库` total=0）。
- 换 IP（`198.18.250.251`）后同一时刻提交 → `HTTP 201`（reference `TS-20261214-WT4T`），限流按 IP 隔离。
- 校验失败不占额度：限流 IP 先发 1 条非法邮箱请求 → `400`，随后仍可成功 10 次（smoke §8 验证；本组演示未先发失败请求）。
- 演示写入的 10 条 `[demo] 限流*` 记录（及隔离测试 1 条）验证后已清理，避免污染管理列表；`198.18.250.250` 的内存计数在 10 分钟窗口结束后自然失效。
- 本次演示全部使用 XFF 测试 IP，未消耗 `127.0.0.1` / `::1` 额度。前端联调（§6.12）截至 19:35 已从 `127.0.0.1` 成功提交 **3 次**：`2JFL`（19:25:34）、`UZ3C`（19:32:43）、`HG67`（19:32:47）；窗口为滚动 10 分钟（`2JFL` 约 19:35:34 滑出）。若后续联调遇 429，重启后端可清零（不动数据，需先协调）。

### 6.10 CORS

```bash
curl -sS -i -X OPTIONS http://localhost:3002/api/v1/applications \
  -H 'Origin: http://localhost:3300' \
  -H 'Access-Control-Request-Method: POST' \
  -H 'Access-Control-Request-Headers: content-type,x-admin-token'
```

```http
HTTP/1.1 204 No Content
Access-Control-Allow-Origin: http://localhost:3300
Access-Control-Allow-Credentials: true
Access-Control-Allow-Methods: GET,POST,PATCH,OPTIONS
Access-Control-Allow-Headers: Content-Type,Accept,Authorization,x-admin-token
Access-Control-Max-Age: 600
Access-Control-Expose-Headers: Retry-After
```

- `Origin: http://127.0.0.1:3300` 的实际 GET → 返回对应 ACAO；`Origin: http://evil.example` → **不返回** ACAO。
- 另起 3998 实例设置 `CORS_ORIGINS=http://allowed.test`：`Origin: http://allowed.test` → ACAO；`Origin: http://localhost:3300` → 无 ACAO（覆盖生效）。

### 6.11 数据库不可用 / 启动与环境变量覆盖

**DB 不可用**（3999 实例，`DATABASE_URL` 指向不存在的库；主 3002 未受影响）：

```http
GET /api/v1/health
HTTP/1.1 503 Service Unavailable
{"status":"degraded","service":"tongsilu-backend","version":"0.1.0","database":"down","timestamp":"2026-12-14T11:23:40.296Z"}

POST /api/v1/applications
HTTP/1.1 500 Internal Server Error
{"statusCode":500,"message":"Internal server error"}
```

Prisma 错误堆栈仅写入 3999 日志（`/tmp/tongsilu-backend-3999.log`），响应不泄露。

**`npm run start:prod` + 无 XFF 的 IP 记录**（3998 实例，`PORT=3998`）：

```json
POST /applications → 201 {"reference":"TS-20261214-4ACN",...}
详情：{"ip":"127.0.0.1","userAgent":"curl/8.16.0","reference":"TS-20261214-4ACN","locale":"zh"}
```

**环境变量覆盖**（3998 实例，`ADMIN_TOKEN=another-secret`、`CORS_ORIGINS=http://allowed.test`）：

| 请求 | 结果 |
| --- | --- |
| 旧 token `tongsilu-admin-dev` → `GET /applications` | 401 |
| 新 token `another-secret` → `GET /applications` | 200 |
| `Origin: http://allowed.test` → `GET /health` | 返回 ACAO |
| `Origin: http://localhost:3300` → `GET /health` | 不返回 ACAO |

### 6.12 边界与前端联调观察

- `POST` 空 body / `{}` / `[]`：400 + `Validation failed` + 缺失字段 errors；无 Content-Type / `text/plain`：同样按缺字段 400。
- `POST` 非法 JSON：400 JSON；`PATCH` 非法 JSON：400 JSON。
- `POST` 中 `Content-Type: application/json` 的 `null` / 字符串（非对象/数组顶层）被 body-parser 拒绝 → 400 JSON（Nest/Express 解析器消息，非校验类错误）。
- **前端真实 UI 联调（partner-page 操作；本人通过管理接口复核）**：
  - `TS-20261214-2JFL`（id `0a223218-8384-46c4-876f-eec11b4d3386`）：19:25:34 提交，`site=en`、`intent=quote`、`company=QA Demo Buyer GmbH`、`contactName=Alex Morgan`、`email=partner-en-qa@tongsilu.com`、`sourcePath=/en/partner`、`ip=127.0.0.1`（HeadlessChrome）。随后由管理端 `PATCH` 为 `status=contacted`、`adminNote="QA 自动化：已通过后台保存状态与备注。"`（`updatedAt=2026-12-14T11:31:14.447Z`）。
  - `TS-20261214-UZ3C`（id `097f2a73-b5ed-4090-a85a-7e966164cc3e`）：19:32:43 提交，`site=cn`、`intent=partner`、`company=通丝路申请页联调（CN）`、`contactName=合作测试员`、`email=partner-cn-final@tongsilu.com`、`location=上海市`、`businessType=distributor`、`categories=[herbs, glassware]`、`volume=年采购约 200 万元（联调演示）`、`locale=zh`、`sourcePath=/partner`、`status=new`、`adminNote=""`、`ip=127.0.0.1`。
  - `TS-20261214-HG67`（id `950a370b-92a7-4114-ac63-a3b1d9526b96`）：19:32:47 提交，`site=en`、`intent=quote`、`company=QA Final Buyer GmbH`、`contactName=Alex Morgan`、`email=partner-en-final@tongsilu.com`、`location=Germany`、`businessType=wholesaler`、`categories=[glassware, hardware-building-materials]`、`volume=1 x 40HQ container (QA demo)`、`locale=en`、`sourcePath=/en/partner`、`status=new`、`adminNote=""`、`ip=127.0.0.1`。
  - 管理接口复核（19:35）：`GET /applications?q=TS-20261214-UZ3C`、`q=TS-20261214-HG67` 均 `total=1` 且字段与提交一致；`GET /applications?pageSize=100` → `total=5`。证明浏览器 CORS 预检 + `POST` + 管理 `GET` / `PATCH` 全链路可用。
  - **400 字段映射回归**（partner-page 报告，本人以 `X-Forwarded-For: 203.0.113.90` 复现）：CN `email="a@b..com"` → `400` `errors=[{"field":"email","message":"Invalid email"}]`（前端正则放行、后端 `IsEmail` 拒绝；UI 映射到 email 字段并聚焦）；填充蜜罐 `website` → `400` `errors=[{"field":"website","message":"Honeypot field must be empty"}]`（UI 顶部 banner + 聚焦）。两次失败后 `GET /applications` `total` 仍为 5，`q=非法邮箱回归测试` / `q=蜜罐回归测试` 均 `total=0`，确认未入库、不占限流额度。
- 本人未修改前端、未重启 3300；未操作 `../tongsilu`。

## 7. 自动化冒烟结果（最终构建）

```text
$ cd backend && node scripts/smoke.mjs
=== 1. GET /health 与 GET /meta/categories ===              22 PASS
=== 2. POST /applications 成功用例（cn partner / en quote / 最小必填） === 16 PASS
=== 3. POST /applications 校验错误（均为 400 + errors，且不消耗限流额度） === 23 PASS
=== 4. 管理接口鉴权（x-admin-token） ===             6 PASS
=== 5. GET /applications 列表 / 过滤 / 搜索 / 分页 === 48 PASS
=== 6. GET /applications/:id 详情 ===                      40 PASS
=== 7. PATCH /applications/:id（状态流转 + adminNote） === 29 PASS
=== 8. 限流：每 IP 每 10 分钟最多 10 次成功提交，超限 429 === 9 PASS
=== 9. CORS ===                                              6 PASS
=== 结果：199 passed, 0 failed ===
```

- 运行于最终构建 + 最终进程（PID 90195）；脚本通过系统 curl 发请求，Node 断言。
- 说明：smoke 会写入测试记录（`[smoke]` 前缀）并在每次运行时新增 10 条限流记录；本记录在 smoke 之后做过一次清库（删除 47 条开发/调试/前几轮 smoke 记录），再执行 §6 的手工演示（新增 13 条），随后清理 11 条限流演示记录；当前保留 2 条演示记录 + 3 条前端真实 UI 联调记录（`2JFL`、`UZ3C`、`HG67`），共 5 条。**清库时误删了 partner-page 的一条早期 CN 联调记录 `TS-20261214-LNER`**（19:24 左右，属同批测试数据），已向对方说明并致歉；对方随后重新提交了 CN `TS-20261214-UZ3C` 与 EN `TS-20261214-HG67`。此后不再清库/重置。
- 复跑：`cd backend && npm run smoke`；限流测试使用随机 `198.18.x.x` IP，不会占用 3002 主进程的 `127.0.0.1` 额度。

## 8. 最终数据库状态（2026-12-14 19:35 记录）

- `categories`：10 条（cn 4 / en 6），与种子一致。
- `applications`：**5 条**（`GET /applications?pageSize=100` 实测 `total=5`）：

| reference（id） | site | intent | status | company | adminNote | 来源 |
| --- | --- | --- | --- | --- | --- | --- |
| `TS-20261214-C6O9`（`c3e144aa-2750-4140-a72b-064d12c26069`） | cn | partner | contacted | 杭州通丝路贸易有限公司 | 已电话沟通，待寄样 | 本文档演示（PATCH 后） |
| `TS-20261214-UF18`（`d890089f-d8d0-4958-b04b-88a7195da25c`） | en | quote | new | Global Sourcing LLC | （空） | 本文档演示 |
| `TS-20261214-2JFL`（`0a223218-8384-46c4-876f-eec11b4d3386`） | en | quote | contacted | QA Demo Buyer GmbH | QA 自动化：已通过后台保存状态与备注。 | 前端 `/en/partner`（partner-page；后经管理端 PATCH） |
| `TS-20261214-UZ3C`（`097f2a73-b5ed-4090-a85a-7e966164cc3e`） | cn | partner | new | 通丝路申请页联调（CN） | （空） | 前端 `/partner`（partner-page 最终联调） |
| `TS-20261214-HG67`（`950a370b-92a7-4114-ac63-a3b1d9526b96`） | en | quote | new | QA Final Buyer GmbH | （空） | 前端 `/en/partner`（partner-page 最终联调） |

> 前端联调可能继续新增记录，数量以实时 `GET /applications` 为准。

## 9. 设计口径与已知限制

- **限流计数口径**：仅统计通过校验且非蜜罐、进入入库的提交；校验失败与蜜罐不占额度（保证用户修正表单不触发 429，也让校验测试不与限流测试互相干扰）。第 11 次成功提交返回 429。如要求“所有 POST 均计数”，可将 `RateLimitService.consume` 前移到 guard，并同步修改 README/冒烟脚本。
- **限流内存实现**：单实例有效；重启清零；多实例部署需共享存储（Redis 等），当前契约/本机场景为单实例。
- **`X-Forwarded-For` 优先**：便于本机多 IP 验证与反代部署；直连公网存在伪造风险，生产应置于可信代理后或只信任 `req.ip`。
- **PATCH 返回结构**：采用与列表项一致的 20 字段（不含 `ip` / `userAgent`）；`ip` / `userAgent` 仅在 `GET /applications/:id` 返回（契约允许详情可选返回）。
- **`pageSize>100`**：按 100 处理（响应回显实际 100），不报错；`q` 额外限制 ≤200 字符。
- **reference 日期时区**：按 Asia/Shanghai 业务日生成（契约未指定时区，选取国内业务日；跨零点以北京时间为准）。
- **种子 upsert**：不删除 JSON 中已移除的旧品类；如需严格镜像可手工清理。
- **Prisma 6.19 提示**：`package.json#prisma` 配置在 Prisma 7 将移除；当前 6.x 功能正常（仅启动警告）。
- **环境相关**：Prisma 引擎缓存 EPERM（沙箱）与 npm 缓存权限问题已按 README §6.1 规避；不是项目代码缺陷。
- **未实现（契约未要求）**：管理 UI、删除接口、导出、邮件/Webhook 通知、Swagger、Redis、附件上传、账号体系。

## 10. 遗留问题

- 无阻塞项。
- 需 Lead 知悉：
  1. 限流是内存实现且校验失败不计数（见 §9）；截至 19:35 前端已从 `127.0.0.1` 成功提交 3 次（`2JFL`/`UZ3C`/`HG67`，共 10 次/10 分钟，滚动窗口约 19:35:34 起逐步释放）。如需继续高频联调可重启后端清零（不动数据；先协调），或临时调大 `RATE_LIMIT_MAX`。
  2. PATCH 响应不含 `ip/userAgent`，详情含；若管理端需要 PATCH 直接返回 ip/userAgent 可调整（契约未强制）。
  3. `~/.cache/prisma` 的 EPERM 是当前会话沙箱权限问题；若 Lead 在普通终端重跑 Prisma 命令通常不会遇到。
  4. **数据清理说明**：19:24 左右为清理开发/冒烟测试数据执行过一次 `applications` 全表删除（47 条），其中包含 partner-page 的一条早期 CN 联调记录 `TS-20261214-LNER`；已沟通并致歉，对方随后重新提交了 CN `TS-20261214-UZ3C` 与 EN `TS-20261214-HG67`。此后不再清理/重置；当前保留 2 条演示 + 3 条前端联调（`2JFL`/`UZ3C`/`HG67`），共 5 条。请 Lead 以实时 `GET /applications` 为准。
