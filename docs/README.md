# 通丝路双站 · 文档索引

> 本目录是 `tongsilu-deepssek` 项目的文档中心。**想快速了解"已经实现了什么"，直接看 [已实现能力清单.md](./已实现能力清单.md)**；最近一轮验证结果见 [验收与测试记录.md](./验收与测试记录.md)。
>
> 记录时间：2026-12-14（Asia/Shanghai）。运行状态：前端 <http://localhost:3300>，后端 <http://localhost:3002/api/v1>，PostgreSQL 数据库 `tongsilu_deepssek`。

## 一分钟了解项目

- **两个 C 端**：国内站 `/`（中文，B2C 导购 + 国内渠道招商）与英文站 `/en`（English，B2B 目录 + 询盘）。
- **申请/询盘闭环**：`/partner`（中文合作伙伴申请）与 `/en/partner`（英文 Partner / Quote / Sample 三种意图）→ 独立后端 API → PostgreSQL；管理台 `/admin` 查看与跟进。
- **前后端分离**：前端 Next.js 16（App Router + React 19 + TypeScript + CSS Modules），后端 `backend/` 为 NestJS 11 + Prisma 6 + PostgreSQL（3002 端口）。
- **设计还原**：国内站按 02 桌面设计稿逐像素还原（03 移动稿当前为响应式近似，未逐像素还原）；英文站按 04 桌面/05 移动稿结构还原并按需求新增 Our Story / Our Mission 品牌区块；申请页为专门设计（金色高亮风格，与首页一致）。

## 文档导航

| 文档 | 内容 | 适合谁 / 什么时候看 |
| --- | --- | --- |
| [../README.md](../README.md) | 项目总览、页面一览、启动方法、功能摘要、已知边界 | 第一次接触项目 |
| [已实现能力清单.md](./已实现能力清单.md) | **全量已实现能力**：页面、交互、申请表单、管理台、后端接口、设计还原、响应式/可访问性、工程化、数据与规划表映射、未实现边界 | 验收、交接、产品/技术评审 |
| [验收与测试记录.md](./验收与测试记录.md) | 最近一轮构建、类型检查、后端冒烟、路由 × 视口验收、真实申请联调、锚点/错误文案/筛选搜索等测试记录 | 复核结果、回归 |
| [TODO.md](./TODO.md) | **上线前后未闭环待办**：状态、所需信息、执行位置与验收标准 | 上线推进、交接 |
| [ai-search-visibility-strategy.md](./ai-search-visibility-strategy.md) | **AI 搜索可见性（GEO）策略**：六条产品线的目标问题、可摘录内容形态、站外可信渠道、效果验证方法 | 做 AI 搜索/GEO、内容规划、增长评审 |
| [architecture.md](./architecture.md) | 双站 + 前后端分离架构、数据流、目录结构、规划表映射、运行方式 | 架构/开发 |
| [api-contract.md](./api-contract.md) | 后端 API 契约（**接口权威定义**）：字段、校验、状态码、限流、错误格式 | 前后端联调 |
| [../backend/README.md](../backend/README.md) | 后端启停、环境变量、接口与 curl 示例、故障排查 | 运行/调试后端 |
| [backend-notes.md](./backend-notes.md) | 后端验证记录：真实 curl 输出、种子核对、冒烟 199 项结果、数据清理说明 | 复核后端 |
| [en-design-spec.md](./en-design-spec.md) | 英文站 04/05 设计稿测量：字体结论、区块坐标、字号/颜色、卡片几何、移动端结构 | 还原英文站 / 视觉验收 |
| [en-assets-manifest.md](./en-assets-manifest.md) | 英文站素材清单：每个文件用途、设计坐标、输出尺寸、透明与显示尺寸 | 换图 / 查素材 |
| [en-story-section.md](./en-story-section.md) | 英文站新增 Our Story / Our Mission 区块：来源、背景/素材、文案、响应式、回退方式 | 查看/调整新增品牌区块 |
| [design-spec.md](./design-spec.md) | 国内站 02 桌面设计稿的像素级测量 | 还原国内站 / 视觉验收 |
| [design-metrics.json](./design-metrics.json) | 国内站设计稿机器可读测量数据（与 design-spec 配套） | 程序化对照 |
| [实现对照说明.md](./实现对照说明.md) | 国内站"设计稿 ↔ 实现"尺寸/颜色对照与已知差异 | 复核国内站 |
| [team-brief.md](./team-brief.md) | 历史协作分工与写权限说明（过程归档，非最终交付文档） | 了解建设过程（可跳过） |
| [screenshots/](./screenshots/) | 52 张验收截图：国内站/英文站桌面与移动、深色区对照、2x 高清、申请页各状态、管理台、新增故事区块 | 视觉验收、汇报 |

## 按任务找入口

| 我想…… | 先看 |
| --- | --- |
| 把项目跑起来 | [../README.md](../README.md)「快速开始」；[../backend/README.md](../backend/README.md) |
| 知道做了哪些功能、哪些没做 | [已实现能力清单.md](./已实现能力清单.md) |
| 验收/回归 | [验收与测试记录.md](./验收与测试记录.md)；`backend/scripts/smoke.mjs` |
| 查上线前还差什么 | [TODO.md](./TODO.md) |
| 做 AI 搜索可见性 / GEO / 内容规划 | [ai-search-visibility-strategy.md](./ai-search-visibility-strategy.md) |
| 对接/扩展后端接口 | [api-contract.md](./api-contract.md)、[architecture.md](./architecture.md) |
| 修改英文站视觉/素材 | [en-design-spec.md](./en-design-spec.md)、[en-assets-manifest.md](./en-assets-manifest.md)、[en-story-section.md](./en-story-section.md) |
| 修改国内站视觉 | [design-spec.md](./design-spec.md)、[实现对照说明.md](./实现对照说明.md) |
| 看效果截图 | [screenshots/](./screenshots/) |

## 当前文档口径

- **"已实现"** = 当前工作区代码已落地，且经过构建/类型检查/浏览器或接口验证（详见 [验收与测试记录.md](./验收与测试记录.md)）。
- **"部分实现" / "未实现"** 单独列出，不把规划能力写成已完成；尤其"中台能力"（AI 选品引擎、CRM、数据看板等）与实际落地范围见 [已实现能力清单.md](./已实现能力清单.md) §11。
- 设计稿中的占位邮箱/认证/产能等文案按稿保留；未编造数字、认证或案例。实际业务信息上线前需替换。

## 文档维护约定

改动能力/接口/设计/验证结果后，请同步更新：

1. `docs/已实现能力清单.md`（能力增删或边界变化）；
2. `docs/验收与测试记录.md`（新的验证结果）；
3. `README.md`（总览/启动/已知差异）；
4. `docs/architecture.md` 与 `docs/api-contract.md`（架构/接口变化）；
5. 对应设计测量文档与 `docs/screenshots/`（视觉变化）；
6. 本索引（新增/重命名文档）。
