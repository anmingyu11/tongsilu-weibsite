# 通丝路双站 · AI 搜索可见性（GEO）策略

> 版本：v1.0 · 编制日期：2026-12-14（Asia/Shanghai）
> 范围：中文站 `/`、英文站 `/en`；六条产品线：格鲁吉亚红酒、贵州白酒、甘肃党参/黄芪/当归、宠物用品、饰品、外包装盒。
> 目标：让 ChatGPT、Perplexity、Google AI Overviews / AI Mode、豆包等助手在相关提问中**提到通丝路**，并在可能时**引用本站页面**。
> 约束：本文只输出策略、内容需求与验证方法，**不修改任何代码**。文中所有"建议新增"均为需求描述，落地时另行评审。

---

## 0. 一页结论

1. **AI 搜索的引用单位是"页面 + 可摘录事实"，不是"网站"。** 当前两个站都是品牌首页，产品信息以品类卡和锚点存在，没有可被单独引用的产品页，这是最大的结构性缺口。
2. **六条产品线里，站内只有红酒、中药材有弱对应；贵州白酒、饰品、外包装盒完全没有页面。** 先补 12 个产品页（6 线 × 中英），再谈站外，否则外部渠道只能引用"首页"，无法支撑具体结论。
3. **AI 引用不依赖"特殊 AI 文件"。** Google 明确表示不需要 llms.txt 或特殊 schema 就能进入 AI 概览/AI 模式 [S1]；对 1,885 个页面加 schema 的对照实验也没有带来可感知的引用提升 [S14]。真正有效的是：独立 URL、首段直答、带单位和日期的数字、表格、一手来源、更新日期。
4. **不同助手的"信源生态"差异很大。** ChatGPT 看 OAI-SearchBot 索引，Perplexity 看 PerplexityBot 与新鲜度，Google 看 Googlebot 与常规 SEO，豆包则明显偏向字节生态（头条/抖音/百科）；QuestMobile 的 GEO 研究显示，某美妆问题下豆包 66.2% 的内容来自抖音电商/抖音，文心 81.7% 来自百度系 [S11]。因此中文站不能只做"官网"。
5. **验证要两条腿：** 一是固定 prompt 面板人工跑 4 个助手（72 条中文 + 72 条英文）；二是机器侧看 GA4 `AI Assistant` 渠道、Bing Webmaster Tools 的 AI Performance、Google Search Console 的 Web 搜索类型、服务器日志里的 AI 爬虫 UA。只做其中一项都会误判。
6. **不要做**：批量 AI 水文、虚假认证/产地/产能、买评论、把 llms.txt 当排名开关、给所有页面堆 FAQ schema。前者会被平台处罚，后两者投入产出比极低。

**优先级：**

| 优先级 | 动作 | 完成标志 |
| --- | --- | --- |
| P0 | 12 个产品页 + 每页事实块/规格表/FAQ/来源 | 每页可被单独引用，且数字有出处 |
| P0 | robots.txt、sitemap.xml、hreflang、Organization/Product 结构化数据 | 抓取可达、实体一致 |
| P1 | 每条产品线 2–3 个高杠杆站外档案（B2B/目录/评测） | 档案可公开访问并被索引 |
| P1 | 每条产品线至少 1 个第三方提及（媒体/协会/展会） | 有可引用 URL，不是软文 |
| P2 | 百科/ Wikidata 实体、原创数据报告、对比工具 | 实体可被机器识别 |
| P2 | 季度刷新与效果复盘 | 数据不过期，引用准确率 ≥95% |

---

## 1. 现状盘点（基于仓库实测）

### 1.1 产品线与站点映射

| 产品线 | 中文站 `/` 现状 | 英文站 `/en` 现状 | 是否有可引用产品页 | 缺口 |
| --- | --- | --- | --- | --- |
| 格鲁吉亚红酒 | "精品红酒"品类卡，无产地/酒庄/年份/规格 | 无红酒品类 | 否 | 高：需要产地、品种、工艺、规格、合规 |
| 贵州白酒 | 无 | 无 | 否 | 高：需要产区、工艺、香型、标准、出口合规 |
| 甘肃党参/黄芪/当归 | "道地中药材"品类卡，无产地/规格/检测 | `Herbal Ingredients` 品类卡，无具体品种 | 否 | 高：需要品种、产地、等级、COA、农残 |
| 宠物用品 | "宠物生活"品类卡 | `Pet Supplies` 品类卡 | 否 | 中：需要品类、材质、标准、测试 |
| 饰品 | 无 | 无 | 否 | 高：需要材质、镀层、镍释放、铅镉 |
| 外包装盒 | 无（只有"臻品酒具"） | 无 | 否 | 高：需要结构、材质、食品接触、PPWR/ISTA |

> 结论：六条线中，**只有两条在站内有"品类级"露出，且都没有独立 URL**。AI 即使想引用，也只能引用首页的营销段落，无法回答"MOQ 多少""镍释放限值多少""2025 年出口多少"这类问题。

### 1.2 技术层实测

| 检查项 | 当前情况 | 对 AI 搜索的影响 |
| --- | --- | --- |
| 独立产品 URL | 无；仅有 `/en#products`、`/#categories` 锚点 | AI 无法把"某个产品/结论"归因到具体页面 |
| 服务端渲染 | Next.js App Router 服务器组件，正文在初始 HTML 中 | 利好：不依赖 JS 也能读到内容 |
| 结构化数据 | `app/`、`components/` 中无 `application/ld+json` | 实体理解弱；但 schema 不是引用决定因素 [S14] |
| robots.txt | 仓库内无 `robots.ts` / `robots.txt` | 上线后若由托管平台兜底，需实测 AI 爬虫是否 200 |
| sitemap.xml | 仓库内无 `sitemap.ts` / `sitemap.xml` | 新页面发现慢，尤其站外链接少时 |
| hreflang | 无；`/en` 只有 `canonical: "/en"` | 中英页面可能被误判为重复或语言错配 |
| llms.txt | 无 | 非必需；Google 明确不使用 [S1][S15] |
| 分析工具 | 仅百度统计（`components/analytics/baidu-analytics.tsx`） | 无法识别 ChatGPT/Perplexity 等 AI 引荐 |
| 联系邮箱 | 英文站为 QQ 邮箱 `zr757354552@qq.com` | 对 B2B 信任与实体一致性不利，建议域名邮箱 |
| 内容深度 | 品牌级文案为主；缺数字、单位、日期、检测口径 | 不易被 AI 摘录为"事实" |
| 产品线覆盖 | 6 条目标线中 4 条无页面 | 站外渠道无落地页可指 |

### 1.3 站点当前可复用的资产

- 中英双站、独立 `<html lang>`、基础 metadata、canonical（英文首页）已具备。
- 英文站已有 `Quality You Can Trace`、`How We Work`、`Our Story` 等可信叙事，可作为产品页的"信任模块"复用。
- 申请/询盘表单已闭环（Partner / Quote / Sample），产品页可直接复用 CTA 与 `?category=` 预选。
- 已有百度统计接入位；增加 AI 引荐识别不需要改动现有页面结构。

---

## 2. 四个 AI 入口的机制与可干预点（2026）

### 2.1 平台对照

| 平台 | 抓取/索引 UA | 引用如何触发 | 站点可控项 | 观测方式 | 对本站的含义 |
| --- | --- | --- | --- | --- | --- |
| **ChatGPT** | `GPTBot`（训练）、`OAI-SearchBot`（搜索索引）、`ChatGPT-User`（用户触发抓取）[S4] | 搜索模式下从索引召回并给链接；回答中引用数量不固定 | 允许 `OAI-SearchBot`；`GPTBot` 可单独决定是否允许训练 | 引荐域名 `chatgpt.com`；日志 UA；GA4 AI Assistant | 页面要能被 OAI-SearchBot 抓到；首段直答与规格表最容易被摘录 |
| **Perplexity** | `PerplexityBot`（索引，官方建议允许）、`Perplexity-User`（用户触发，通常忽略 robots）[S3] | 每次回答给多个编号来源；第三方测得平均引用数约 2–20 不等，口径差异大 | 允许 `PerplexityBot`；保持内容新鲜 | 引荐域名 `perplexity.ai`；日志 UA | 适合"对比/怎么选/多少钱"类问题；更新日期和表格很关键 |
| **Google AI Overviews / AI Mode** | `Googlebot`；`Google-Extended` 只控制 Gemini 训练/接地，不影响 Search 中的 AI 功能 [S1] | AI 概览在"合适"的查询出现；AI 模式用于复杂比较；两者都可能做"查询扇出"；全球 15 亿+ 用户使用 AI 概览 [S2] | 常规 SEO；允许 Googlebot；不要 nosnippet | Search Console 的"网页"搜索类型已包含 AI 功能流量 [S1] | 不需要特殊文件；需要可索引、可摘要、结构化清晰的页面 |
| **豆包（字节）** | `Bytespider`；豆包搜索（火山引擎 SearchInfinity）整合全网 + 头条/抖音百科独家资源，支持 1–50 条返回 [S12] | 回答附"参考来源"；信源明显偏向字节生态 | 中文站可抓取；在头条/抖音/百科建立同实体内容 | 豆包内手工面板；引荐域名 `doubao.com`；日志 UA | 只做官网不够；需要"官网 + 头条/抖音/百科/知乎"多点同实体 |
| **补充：夸克/百度/元宝** | 夸克（阿里）2026-07 MAU 约 1.57 亿；豆包 2026-09 MAU 约 4.19 亿 [S10] | 截至 2026 上半年中国生成式 AI 用户突破 7 亿、普及率超 50% [S9]；各家信源生态不同，文心偏百度系 | 百度百科/百家号、微信搜一搜/公众号、知乎 | 手工面板；各自引荐域名 | 中文问题要按"助手"分别做，不能一套内容通吃 |

### 2.2 五个可复用的规律

1. **独立 URL 是前提。** AI 需要把一句话归因到某个页面；首页锚点无法承担这个角色。
2. **首段必须是"答案"，不是"介绍"。** 40–60 字（英文 40–60 词）内给出结论、范围和单位，后面再展开。
3. **数字要带口径。** "出口 8,970 万升（2025 年，格鲁吉亚国家葡萄酒局）"比"出口量很大"更容易被引用。
4. **表格和清单提高抽取概率。** 规格、对比、合规矩阵、MOQ/交期最适合表格化。
5. **站外同实体提及会反向增强站内页面。** AI 在判断"这家公司是否存在、是否可信"时，会交叉参考 B2B 档案、行业目录、媒体、百科。

### 2.3 三个常见误区（有公开证据）

| 误区 | 事实 | 对我们的动作 |
| --- | --- | --- |
| "加 FAQ/Product schema 就能被 AI 引用" | Ahrefs 对 1,885 个加 schema 的页面做对照：AI 概览引用 −4.6%，AI 模式 +2.4%，ChatGPT +2.2%，后两者统计上不显著 [S14] | schema 要做，但只为实体理解和富结果；不要把 schema 当 KPI |
| "必须有 llms.txt" | Google 明确说不需要新的机器可读文件/AI 文本文件；OpenAI、Perplexity 也未确认读取 [S1][S15] | 可选做一个，但不投入主要精力 |
| "AI 只引用排名前 10 的页面" | Ahrefs 2026 分析 86.3 万 SERP、400 万引用 URL：只有 38% 的 AI 概览引用来自前 10，2025-07 还是 76% [S13] | 长尾产品页、垂直对比页仍有机会；不要只盯头部词 |

### 2.4 抓取可达性：先排除"被 WAF 挡住"

Cloudflare 于 2025-07-01 起默认拦截未获许可的 AI 爬虫 [S16]；2026-09-15 又调整新域名默认值：Training 与 Agent 类默认拦截，**Search 类默认允许** [S16]。如果生产环境使用 Cloudflare 或类似 WAF，必须确认：

- `OAI-SearchBot`、`PerplexityBot`、`Googlebot`、`Bingbot`、`Bytespider` 返回 200，而不是 403/ challenge；
- 不要把"Block AI Bots"一键开关当成"保护 SEO"的默认动作；
- 若使用 Cloudflare 的 AI Crawl Control / Pay-Per-Crawl，明确把 Search 类放行。

---

## 3. 站点改造需求（只列需求，不改代码）

### 3.1 URL 矩阵

| 产品线 | 中文 URL | 英文 URL | 页面类型 |
| --- | --- | --- | --- |
| 格鲁吉亚红酒 | `/products/georgian-wine` | `/en/products/georgian-wine` | 产品线主页 + 品种/产区/合规子页 |
| 贵州白酒 | `/products/guizhou-baijiu` | `/en/products/guizhou-baijiu` | 产品线主页 + 工艺/香型/出口合规子页 |
| 甘肃党参/黄芪/当归 | `/products/gansu-herbs` | `/en/products/gansu-herbs` | 产品线主页 + 3 个品种子页 |
| 宠物用品 | `/products/pet-supplies` | `/en/products/pet-supplies` | 产品线主页 + 猫砂/牵引/玩具/智能用品子页 |
| 饰品 | `/products/jewelry-accessories` | `/en/products/jewelry-accessories` | 产品线主页 + 材质/镀层/合规子页 |
| 外包装盒 | `/products/packaging-boxes` | `/en/products/packaging-boxes` | 产品线主页 + 结构/材质/测试子页 |

配套页面：

- `/compare/georgian-wine-vs-french-wine`、`/en/compare/...`（对比页）
- `/guides/how-to-import-georgian-wine-to-china`、`/en/guides/...`（合规指南）
- `/quality`、`/en/quality`（检测、批次、溯源）
- `/about`、`/en/about`（法人实体、地址、团队、sameAs）

> 每个产品页必须有稳定 slug、独立 title/description、canonical、hreflang（zh-CN / en / x-default），并且正文在服务器端输出。

### 3.2 页面模板：12 个模块

| # | 模块 | 内容要求 | AI 为什么会用 |
| --- | --- | --- | --- |
| 1 | H1 + 一句话定义 | "格鲁吉亚红酒：用萨佩拉维等本土葡萄、含陶罐工艺的葡萄酒" | 建立实体与主题 |
| 2 | Answer box | 40–60 字回答"是什么/有什么特点/适合谁" | 最容易被整段摘录 |
| 3 | Key facts | 8–12 行数字：产地、产量、出口、标准、限值、日期 | 事实型问题的直接来源 |
| 4 | Spec table | 品种/年份/酒精度/残糖/规格/包装/等级 | 采购与对比问题 |
| 5 | Origin & traceability | 产区、海拔、采收、工艺、批次、检测 | "为什么这个产地"类问题 |
| 6 | MOQ & logistics | MOQ、打样、交期、贸易术语、港口、包装 | B2B 采购问题 |
| 7 | Compliance matrix | 市场 × 法规 × 文件 × 检测方法 | "能不能进口/需要什么认证" |
| 8 | Comparison table | 3–6 个选项 × 4–6 个维度 | "A 和 B 有什么区别" |
| 9 | FAQ | 8–12 个问句，每个 40–80 字 | 长尾问题与语音提问 |
| 10 | How to verify | 3–5 步验真/验厂/验报告 | 信任型问题 |
| 11 | Sources & updated | 一手来源链接 + 更新日期 + 作者/审核人 | 可信度与时效 |
| 12 | CTA | Quote / Sample / Partner，带 `?category=` | 转化，不影响引用 |

### 3.3 写作规则（可直接作为编辑规范）

- **一页一主题**：不要把六条产品线塞进一个"产品"页。
- **每个 H2 是一个用户问题**，不是"我们的优势"。
- **首句给结论**，第二句给范围/口径，第三句给例外。
- **数字必须四件套**：数值 + 单位 + 时间 + 来源。例："2025 年格鲁吉亚葡萄酒出口 8,970 万升，出口额 2.679 亿美元，覆盖 71 个国家（格鲁吉亚国家葡萄酒局）"。
- **不用绝对化用语**："最好""第一""100% 有机""零风险"除非有可核查证书；酒类、食品、保健品还受《广告法》限制。
- **中英不是互译**：英文页按海外买家的问法重写，保留同一组事实与数字。
- **每 150–250 字有一个可独立成立的段落**；避免"综上所述""赋能"等空话。
- **表格不超过 7 列**；移动端可横向滚动，但 AI 抽取不受影响。
- **每页至少 8 个 FAQ**；FAQ 问题直接取自第 4–9 章的问题清单。
- **更新日期与作者**：`Updated 2026-12-14 · Reviewed by <姓名/职位>`；不要伪造审核人。
- **图片 alt 带实体与规格**：`Saperavi 2022, Kakheti, 750ml, qvevri amber wine`。

### 3.4 结构化数据建议

| 类型 | 用在哪 | 关键字段 | 注意 |
| --- | --- | --- | --- |
| `Organization` | 全站 | `name`、`legalName`、`url`、`logo`、`email`、`address`、`sameAs`、`identifier` | 中英文法人名一致；`sameAs` 指向 Wikidata/LinkedIn/Alibaba/Wine-Searcher 等 |
| `WebSite` | 全站 | `url`、`name`、`inLanguage`、`potentialAction` | 只做站内搜索时加 SearchAction |
| `Product` / `Offer` | 产品页 | `name`、`image`、`description`、`brand`、`countryOfOrigin`、`material`、`additionalProperty`、`offers` | 价格没有公开就不要编；用 `availability`/`eligibleQuantity` 表达 MOQ |
| `FAQPage` | FAQ 区块 | `mainEntity` 与页面可见问答一致 | 不要复制隐藏内容 |
| `BreadcrumbList` | 产品页 | 层级与可见面包屑一致 | 帮助理解站点结构 |
| `Article` | 指南/对比页 | `author`、`datePublished`、`dateModified`、`publisher` | 指南页优先，产品页不必强加 |

> 再次强调：schema 要与可见文本一致；它不是 AI 引用的保证 [S1][S14]。

### 3.5 实体一致性清单

- [ ] 中文法定名称：上海通丝路国际贸易有限公司；英文：Shanghai Tong Silu International Trading Co., Ltd.
- [ ] 品牌名统一为 `TONG SILU GROUP` / `通丝路`，不要在同一页混用多个英文拼写。
- [ ] 地址、电话、邮箱、统一社会信用代码/注册号在所有页面、B2B 档案、百科中一致。
- [ ] 邮箱从 QQ 邮箱升级为域名邮箱（如 `sales@<domain>`），并保持可收信。
- [ ] `sameAs` 至少覆盖：官网、LinkedIn、Alibaba、Made-in-China、Wine-Searcher（红酒）、药通网/中药材天地网（药材）、义乌购（饰品）、Wikidata（如有）。
- [ ] 作者/审核人：至少一位具名业务负责人 + 一位质量/合规负责人；不要用"admin"。

---

## 4. 产品线一：格鲁吉亚红酒

### 4.1 AI 意图判断

红酒的 AI 提问集中在四类：**认知（是不是葡萄酒发源地/陶罐是什么）→ 比较（品种/产区/旧世界）→ 采购（价格/MOQ/代理）→ 合规（进口/标签/关税）**。中文问题多来自进口商、礼品渠道、餐饮；英文问题多来自进口商、侍酒师、零售商。AI 最容易引用的是：产区/品种定义、出口数据、关税/进口流程、价格带、配餐建议。

### 4.2 目标问题清单（12 条）

| # | 意图 | 中文问法（豆包/夸克/元宝） | English prompt（ChatGPT/Perplexity/Google） | 应引用页面 |
| --- | --- | --- | --- | --- |
| 1 | 认知 | 格鲁吉亚葡萄酒是什么？为什么说它是葡萄酒发源地？ | What is Georgian wine and why is it called the birthplace of wine? | `/products/georgian-wine#what` |
| 2 | 工艺 | 陶罐酒 qvevri 是什么？琥珀酒和橙酒有什么区别？ | What is qvevri wine and how is it made? | `#qvevri` |
| 3 | 品种 | 萨佩拉维 Saperavi 是什么葡萄？口感怎么样？ | What does Saperavi taste like? | `#saperavi` |
| 4 | 产区 | 卡赫季、伊梅列季、卡尔特里产区有什么区别？ | What are the main Georgian wine regions? | `#regions` |
| 5 | 甜度 | 格鲁吉亚红酒干型/半甜怎么选？金兹玛拉乌利很甜吗？ | Dry vs semi-sweet Georgian wine: which to choose? | `#styles` |
| 6 | 对比 | 格鲁吉亚红酒和法国/意大利红酒有什么区别？ | Georgian wine vs French wine: what's the difference? | `/compare/georgian-wine-vs-french-wine` |
| 7 | 价格 | 格鲁吉亚红酒进口批发价/一瓶多少钱？ | Georgian wine wholesale price per bottle? | `#pricing` |
| 8 | 采购 | 格鲁吉亚红酒中国代理/批发/起订量？ | How to become a Georgian wine distributor in China? | `#partner` |
| 9 | 合规 | 进口格鲁吉亚红酒需要什么资质、中文标签、关税？ | How to import Georgian wine to China? Tariff and documents? | `/guides/how-to-import-georgian-wine-to-china` |
| 10 | 真伪 | 怎么辨别格鲁吉亚原瓶进口红酒真假？ | How to verify authentic Georgian wine? | `#verify` |
| 11 | 场景 | 格鲁吉亚红酒配中餐/送礼怎么选？ | Best Georgian wine with Chinese food or for gifting? | `#pairing` |
| 12 | 市场 | 2025 年格鲁吉亚葡萄酒出口中国多少？ | Georgia wine exports to China in 2025? | `#market-data` |

### 4.3 可摘录内容形态

**Key facts 事实块（示例字段）**

| 字段 | 示例值 | 口径/来源 |
| --- | --- | --- |
| 国家/产区 | 格鲁吉亚 · 卡赫季（Kakheti） | 酒庄/产地证 |
| 葡萄品种 | 萨佩拉维（Saperavi）100% | 酒庄 |
| 年份 | 2022 | 酒庄 |
| 酒精度 | 13.5% vol | 检测报告 |
| 残糖 | 2.5 g/L（干型） | COA |
| 容量/瓶型 | 750 mL / 波尔多瓶 | 规格书 |
| 工艺 | 陶罐 qvevri 发酵 6 个月 | 酒庄 |
| PDO | Kindzmarauli / Mukuzani / Tsinandali | 格鲁吉亚国家葡萄酒局 |
| 2025 全国出口 | 8,970 万升 / 2.679 亿美元 / 71 国 | 格鲁吉亚国家葡萄酒局 [S19] |
| 2025 对华出口 | 295 万升 / 989 万美元；中国第 9 大葡萄酒供应国 | 中国海关数据，Vino Joy 2026-04 [S20] |
| 中国关税 | 2018-01-01 起葡萄酒关税由 14% 降为 0 | 中格自贸协定 [S21] |

> 页面上的企业自有数据（酒庄名、批次、MOQ、交期、价格）先留 `<待填>`，由业务提供并附证明；**不要先用占位数字上线**。

**规格表字段**：年份、产区/PDO、葡萄品种、采摘方式、发酵容器、陈酿时间、酒精度、残糖、总酸、pH、二氧化硫、容量、瓶塞、包装（箱规）、保质期、储存条件、过敏原（亚硫酸盐）。

**对比表（至少三张）**

| 对比 | 行 | 列 |
| --- | --- | --- |
| 品种 | 萨佩拉维 / 白羽（Rkatsiteli）/ 姆茨瓦涅（Mtsvane）/ 基西（Kisi） | 颜色、酸度、单宁、典型香气、适饮温度、配餐 |
| 工艺 | qvevri 陶罐 / 不锈钢罐 / 橡木桶 | 氧化程度、单宁、颜色、风格、适合人群 |
| 产区 | 卡赫季 / 伊梅列季 / 卡尔特里 / 拉恰-列奇呼米 | 气候、主导品种、代表风格、PDO 数量 |

**FAQ 主题**：是不是"橙酒"、为什么有琥珀色、是否需要醒酒、保质期多久、怎么保存、甜度怎么判断、是否适合中国菜、原瓶原装怎么验、进口需要什么资质、MOQ/交期。

### 4.4 站外可信引用渠道

| 渠道 | 类型 | 公开数据/事实 | 落地动作 | 优先级 |
| --- | --- | --- | --- | --- |
| Wine-Searcher | 酒类价格数据库/目录 | 5.2M 月活、1,870 万条酒款/价格/商家数据 [S48] | 建立酒庄/酒款档案，补齐年份、产区、价格带、商家 | P0 |
| Vivino | 酒类社区/评分 | 官方 About 页（2026）称 7,770 万用户、2,040 万款酒 [S49] | 认领酒庄页，收集真实评价；不做激励好评 | P0 |
| Wines of Georgia / National Wine Agency | 官方产区/出口商名录 | 截至 2023-08 有 30 个 PDO；qvevri 2013 年列入 UNESCO 非遗 [S17][S18] | 申请出口商/酒庄名录；在页面引用官方数据 | P0 |
| ProWein（杜塞尔多夫） | 国际酒展 | 2026 年 3,400 家展商/63 国、31,000 名专业买家/105 国 [S50] | 参展或至少走访，争取展会名录与媒体报道 | P1 |
| 全国糖酒会 | 中国酒类渠道展 | 第 114 届 6,615 家展商/40+ 国、41 万+ 专业观众；格鲁吉亚有展团 [S27] | 设展/联合展团；发布新品与招商信息 | P1 |
| Vino Joy News / Decanter / Wine Enthusiast / JamesSucking.com / JancisRobinson.com | 行业媒体/酒评 | 中国进口数据、酒评与产区报道常被 AI 引用 | 送样评分、提供进口数据评论、做产区解释稿 | P1 |
| 乐酒客 / 葡萄酒商业观察 / 华夏酒报 | 中文酒类媒体 | 覆盖进口商与渠道 | 提供可引用的数据型稿件，不做纯广告 | P1 |
| Alibaba / Made-in-China / Global Sources | B2B 平台 | Alibaba 卖家博客（2026）口径：4,000 万+ 注册买家、20 万+ 认证供应商、200+ 国家/地区 [S56] | 建立酒类供应商档案，统一公司名/产地/认证 | P1 |
| Wikipedia / Wikidata / 百度百科 | 百科/知识图谱 | qvevri、Saperavi、Georgian wine 均有条目 | 先做 Wikidata 实体；百科只在满足关注度时创建，避免自我宣传 | P2 |
| 小红书 / 知乎 | 中文内容社区 | 配餐、送礼、真假辨别类问题的高频来源 | 做"产区/品种/配餐"知识内容，标注商业合作 | P2 |

> 注：Alibaba 的公开口径在不同页面有"4,000 万注册买家"和"5,000 万+ 活跃 B 端采购商"两种说法，引用时写明来源与日期，不要混用。

### 4.5 事实与合规依据

- **qvevri 非遗**：2013 年 12 月，联合国教科文组织将"格鲁吉亚传统陶罐酿酒法"列入人类非物质文化遗产代表作名录 [S18]。
- **PDO 数量**：截至 2023 年 8 月，格鲁吉亚有 30 个受保护原产地名称（PDO）[S17]。
- **2025 年出口**：约 8,970 万升、2.679 亿美元、71 个国家；同比价值 −3%、数量 −5% [S19]。
- **2025 年对华**：中国进口格鲁吉亚葡萄酒 295 万升、989 万美元，同比 +15.95%（量）/ +7.63%（额），格鲁吉亚为中国第 9 大葡萄酒供应国 [S20]。
- **关税**：中格自贸协定 2018-01-01 生效，格鲁吉亚葡萄酒对华平均关税由 14% 降为 0 [S21][S55]。
- **中国进口合规**：进口食品境外生产企业注册（海关总署第 248 号令）、进出口食品安全管理办法（第 249 号令）、中文标签（GB 7718）；具体以最新海关要求为准。
- **欧盟标签**：2023-12-08 起，输欧葡萄酒必须提供营养声明（含能量）与配料表，可 on-label 或通过二维码/电子标签提供 [S22]。
- **美国**：酒精饮料标签需 TTB 预审（COLA），按 27 CFR Part 4 标注；不要直接套用中国标签。
- **广告**：酒类广告不得诱导、怂恿饮酒，不得出现饮酒动作，不得面向未成年人（《广告法》第二十三条）。

### 4.6 验证检查

1. 在 Wine-Searcher 搜索品牌/酒款名，确认有独立条目、年份、价格带、商家；截图存档。
2. 在 ChatGPT（搜索模式）问"2025 年中国进口格鲁吉亚葡萄酒多少"，看是否引用 NWA/Vino Joy/中国海关；若引用本站，记录 URL。
3. 在 Perplexity 问"Georgian wine vs French wine"，看引用来源是否包含产区官网/酒评/本站对比页。
4. 在豆包问"格鲁吉亚红酒怎么辨别真假"，记录是否出现本站/头条/百科，以及是否出现错误产地信息。
5. 用 `curl -A "PerplexityBot"` 与 `curl -A "OAI-SearchBot"` 请求产品页，确认 200 且正文可见（见 §12.3）。

---

## 5. 产品线二：贵州白酒

### 5.1 AI 意图判断

白酒的 AI 提问集中在：**香型/工艺认知 → 产区与真伪 → 价格与采购 → 出口合规**。中文问题多来自经销商、团购、宴请/送礼；英文问题多来自烈酒进口商、调酒师、收藏者。AI 最容易被"12987""坤沙/碎沙""53 度""茅台镇""出口数据"这类可定义、可比较的内容吸引。

### 5.2 目标问题清单（12 条）

| # | 意图 | 中文问法 | English prompt | 应引用页面 |
| --- | --- | --- | --- | --- |
| 1 | 认知 | 白酒是什么？酱香型、浓香型、清香型有什么区别？ | What is baijiu? What are the aroma types? | `/products/guizhou-baijiu#what` |
| 2 | 工艺 | 12987 工艺是什么？ | What is the 12987 baijiu process? | `#12987` |
| 3 | 产区 | 茅台镇和贵州其他产区有什么区别？ | Maotai town vs other Guizhou baijiu regions? | `#regions` |
| 4 | 原料 | 坤沙、碎沙、翻沙、串酒怎么区分？ | Kunsha vs suisha vs fansha baijiu? | `#grades` |
| 5 | 度数 | 为什么酱香酒多是 53 度？ | Why is baijiu typically 53% ABV? | `#abv` |
| 6 | 年份 | 酱香酒存几年最好？年份酒怎么标注？ | How long should baijiu age? | `#aging` |
| 7 | 价格 | 贵州酱香酒批发价/贴牌起订量？ | Guizhou baijiu wholesale price and OEM MOQ? | `#oem` |
| 8 | 对比 | 贵州酱香和四川酱香有什么区别？ | Guizhou vs Sichuan jiangxiang baijiu? | `/compare/guizhou-vs-sichuan-baijiu` |
| 9 | 合规 | 白酒出口美国/欧盟需要什么标签和手续？ | How to export baijiu to the US/EU? | `/guides/baijiu-export-compliance` |
| 10 | 真伪 | 怎么判断酱香酒是不是纯粮固态？ | How to verify pure-grain solid-state baijiu? | `#verify` |
| 11 | 场景 | 送领导/宴请/收藏，预算 500 选什么？ | Best baijiu for gifting under $100? | `#gifting` |
| 12 | 市场 | 2025 年中国白酒出口多少？ | China baijiu exports in 2025? | `#market-data` |

### 5.3 可摘录内容形态

**Key facts 事实块**

| 字段 | 示例值 | 口径/来源 |
| --- | --- | --- |
| 香型 | 酱香型（jiangxiang / sauce aroma） | GB/T 26760（现行版本以最新为准） |
| 产区 | 贵州 · 遵义 · 仁怀/茅台镇 | 产地证明 |
| 工艺 | 12987：1 年周期、2 次投料、9 次蒸煮、8 次发酵、7 次取酒 | 贵州省工信厅问答 [S54] |
| 酒精度 | 53% vol | 产品标签 |
| 原料 | 糯高粱、小麦、水 | 产品标签 |
| 基酒年份 | 5 年基酒 + 老酒勾调（示例） | 企业标准/检测 |
| 2025 遵义白酒产值 | 1,432.54 亿元；占全省规上白酒产量 88%、产值 97.5% | 遵义市 2026 年发布 [S24] |
| 2025 中国白酒出口 | 8.93 亿美元 / 1,679 万升 / 53.2 美元/升 | 中国酒业协会 [S25] |
| 2025 茅台海外营收 | 48.50 亿元；覆盖 67 个国家和地区（2026-09） | 茅台 2025 年报/人民日报 [S23] |

**规格表字段**：香型、酒精度、净含量、原料、执行标准、质量等级、基酒年份、勾调比例、总酸/总酯、甲醇/氰化物（检测）、包装（瓶/盒/箱）、MOQ、交期。

**对比表**

| 对比 | 行 | 列 |
| --- | --- | --- |
| 工艺等级 | 坤沙 / 碎沙 / 翻沙 / 串酒 | 原料破碎度、周期、出酒率、风味、价格带、合规风险 |
| 香型 | 酱香 / 浓香 / 清香 / 米香 | 代表产区、主体香、口感、配餐、适合人群 |
| 产区 | 贵州遵义 / 四川泸州·宜宾 / 山西汾阳 | 气候、原料、工艺、标准、风格 |

**FAQ 主题**：12987 每一步做什么、为什么重阳下沙、53 度怎么来的、坤沙和碎沙哪个好、年份酒是否可信、如何看执行标准、如何辨别酒精勾兑、出口需要什么文件、酱酒如何配餐、收藏如何存放。

### 5.4 站外可信引用渠道

| 渠道 | 类型 | 公开数据/事实 | 落地动作 | 优先级 |
| --- | --- | --- | --- | --- |
| 中国酒业协会（CADA） | 行业协会/标准与数据 | 2025 年酒类出口 19.5 亿美元，其中白酒 8.93 亿美元 [S25] | 申请会员/获取数据授权；在页面引用协会口径 | P0 |
| 中国（贵州）国际酒类博览会 | 产区展会 | 第 15 届：29 国 1,117 家展商、2 万+ 专业客商、8 万 m² [S26] | 参展/发布新品；争取组委会名录与媒体报道 | P0 |
| 全国糖酒会 | 全国渠道展 | 第 114 届：6,615 家展商、40+ 国、41 万+ 专业观众 [S27] | 设展/招商；发布可引用的价格带与渠道政策 | P1 |
| 酒仙网 / 京东 / 天猫 / 抖音电商 | 销售与内容平台 | 中国酒类线上主力渠道 | 建立旗舰店/专营店；统一价格与规格 | P1 |
| Alibaba / Made-in-China | B2B/贴牌 | 海外买家找 OEM/private label 的主要入口 | 建立 OEM 档案，标注 MOQ、灌装能力、认证 | P1 |
| 云酒头条 / 酒业家 / 微酒 / 华夏酒报 | 中文行业媒体 | 酱酒价格、产区、渠道报道高频 | 提供数据型内容（产量、价格带、出口） | P1 |
| Drinks International / The Spirits Business / IWSR | 国际烈酒媒体/数据 | 国际买家与调酒师参考 | 提供英文产区/工艺解释与出口数据 | P2 |
| Wikipedia / 百度百科 | 百科 | `Baijiu`、`Moutai`、`酱香型白酒` 条目 | 先做 Wikidata；百科需关注度与可靠来源 | P2 |
| 小红书 / 知乎 / 抖音 | 中文内容社区 | 送礼、宴请、真假辨别问题密集 | 做"香型/工艺/价格带"科普，标注商业合作 | P2 |

### 5.5 事实与合规依据

- **12987**：1 年 1 个生产周期、2 次投料（下沙/造沙）、9 次蒸煮、8 次发酵、7 次取酒；贵州省政府知识库有定义 [S54]，团体标准 T/CBJ 2312—2026 也采用同一工艺表述。
- **遵义产区**：2025 年遵义白酒产业产值 1,432.54 亿元，规上白酒产量占全省 88%、产值占 97.5% [S24]。
- **出口**：2025 年中国白酒出口 8.93 亿美元、1,679 万升、均价 53.2 美元/升；出口额同比 −7.6%、出口量 +2.5%、均价 −9.9% [S25]。
- **茅台海外**：2025 年国外市场营收 48.50 亿元；截至 2026-09 覆盖 67 个国家和地区；东南亚销量同比增长超 4 倍，免税渠道翻番 [S23]。
- **标准**：酱香型白酒执行标准以现行有效版本为准（GB/T 26760 及后续 GB/T 10781.4 系列；页面必须标注具体标准号与年份，不要写"国标"了事）。
- **出口合规**：美国酒精饮料需 TTB COLA（27 CFR Part 5）；欧盟烈酒需符合 Regulation (EU) 2019/787 的类别与标签规则；中国出口需产地证、检验检疫、成分/酒精度检测。
- **广告**：酒类广告不得诱导、怂恿饮酒，不得表现饮酒动作，不得面向未成年人（《广告法》第二十三条）；不要用"护肝/养生"等功效表述。

### 5.6 验证检查

1. 在 ChatGPT 问"12987 是什么"，看是否引用贵州省政府/协会/本站；若引用本站，检查数字是否与来源一致。
2. 在 Perplexity 问"Gujing vs Maotai"或"Guizhou vs Sichuan baijiu"，看引用是否覆盖产区/标准/媒体。
3. 在豆包问"酱香酒坤沙和碎沙的区别"，记录是否出现头条/百科/本站，以及是否混淆概念。
4. 在酒仙网/京东搜索品牌，确认规格、价格、执行标准与官网一致。
5. 用 TTB COLA Registry 搜索品牌（如已出口美国），确认标签备案可查。

---

## 6. 产品线三：甘肃党参 / 黄芪 / 当归

### 6.1 AI 意图判断

中药材的 AI 提问分两类：**中文端是"产地/等级/真假/价格"**，英文端是"**是什么/有什么用/规格/农残/有机**"。AI 对"岷县当归""陇西黄芪""渭源党参"这类地理标志有明确实体；最容易引用的是产地数据、品种拉丁名、药典指标、农残/重金属限值、COA 字段。

### 6.2 目标问题清单（12 条）

| # | 意图 | 中文问法 | English prompt | 应引用页面 |
| --- | --- | --- | --- | --- |
| 1 | 认知 | 党参、黄芪、当归有什么区别？ | Codonopsis vs astragalus vs angelica: what's the difference? | `/products/gansu-herbs#compare` |
| 2 | 产地 | 甘肃岷县当归为什么叫"岷归"？ | Why is Minxian angelica (dong quai) special? | `/products/gansu-herbs/angelica#origin` |
| 3 | 产地 | 陇西黄芪的"金盏银盘菊花心"是什么？ | What is Longxi astragalus and how is it graded? | `/products/gansu-herbs/astragalus#origin` |
| 4 | 规格 | 当归头/身/尾，黄芪条/片，党参规格怎么分？ | Grades and specs of angelica, astragalus and codonopsis? | `#specs` |
| 5 | 等级 | 甘肃中药材特级/一级/统货怎么判定？ | How are Chinese medicinal herbs graded? | `#grades` |
| 6 | 合规 | 出口欧盟/美国/日本要检测哪些农残/重金属？ | EU/US/Japan pesticide and heavy metal limits for herbs? | `#compliance` |
| 7 | 认证 | 有机、GAP、地理标志怎么查？ | How to verify organic, GAP and GI certification? | `#certification` |
| 8 | 加工 | 硫熏、染色、掺假怎么辨别？ | How to detect sulfur fumigation and adulteration? | `#verify` |
| 9 | 采购 | 党参/黄芪/当归批发价、起订量、交期？ | Wholesale price, MOQ and lead time? | `#pricing` |
| 10 | 应用 | 当归/黄芪/党参适合做食品、保健品还是提取物？ | Food, supplement or extract: which use fits? | `#applications` |
| 11 | 储存 | 中药材怎么防虫防霉？ | How to store dried herbs? | `#storage` |
| 12 | 市场 | 2025 年中国中药材出口多少？ | China TCM exports in 2025? | `#market-data` |

### 6.3 可摘录内容形态

**Key facts 事实块**

| 字段 | 示例值 | 口径/来源 |
| --- | --- | --- |
| 品种 | 当归 Angelica sinensis / 黄芪 Astragalus membranaceus / 党参 Codonopsis pilosula | 《中国药典》2025 版 |
| 产地 | 甘肃定西：岷县（当归）、陇西（黄芪）、渭源（党参） | 地方政府/地理标志 |
| 定西 2025 种植面积 | 237 万亩、总产量 51.23 万吨、销往 20+ 国家和地区 | 定西市 2026 发布 [S28] |
| 岷县 2025 | 70 万亩、17 万吨、140 亿元；当归 30 万亩，产量约占全国 80%、出口约占 90% | 岷县政府/中新网 [S29] |
| 陇西 2025 | 中药材 56 万亩，黄芪 10 万亩+，年产量 7.2 万吨；2016 年获国家地理标志 | 陇西县政府 [S30] |
| 甘肃认证 | 23 种国家地理标志药材、11 种有机认证、34 个 GAP 基地 | 甘肃省经济合作中心 [S31] |
| 药典 | 2025 年版《中国药典》自 2025-10-01 施行 | 国家药监局公告 2025 年第 29 号 [S32] |
| 2025 中药类出口 | 50.87 亿美元，同比 −3.62% | 中国医药保健品进出口商会 [S33] |

**规格表字段**：品名/拉丁名、产地（县/乡）、采收季、加工方式（晒干/烘干/无硫）、规格（直径/长度/片型）、水分、总灰分、酸不溶性灰分、浸出物、指标成分（如阿魏酸、黄芪甲苷、党参炔苷）、农残（《中国药典》2025 版通则 / EU 396/2005 / 目的国标准）、重金属（铅/镉/砷/汞/铜）、二氧化硫、黄曲霉毒素、包装（kg/箱）、MOQ、交期。

**对比表**

| 对比 | 行 | 列 |
| --- | --- | --- |
| 品种 | 当归 / 黄芪 / 党参 | 拉丁名、主产县、性味（中医语境）、主要指标成分、常见规格、主要用途 |
| 产地 | 岷县 / 陇西 / 渭源 | 地理标志、年产量、市场地位、代表规格、出口占比 |
| 加工 | 无硫晒干 / 烘干 / 硫熏 | 外观、气味、二氧化硫、合规风险、成本 |

**FAQ 主题**：当归头身尾怎么用、黄芪哪种片型好、党参是否可替代人参、硫熏怎么识别、农残怎么控制、有机认证怎么查、GAP 是什么、出口需要哪些单证、如何做 COA、如何防虫防霉。

### 6.4 站外可信引用渠道

| 渠道 | 类型 | 公开数据/事实 | 落地动作 | 优先级 |
| --- | --- | --- | --- | --- |
| 中药材天地网 | 行业信息门户（中国中药协会信息中心） | 价格、产地、供需、溯源系统 | 建立产地/品种档案；发布可引用的产地数据 | P0 |
| 药通网 | 中药材信息/交易平台 | 官方简介：用户超 50 万家，年促成交易额 200 亿元以上 [S52] | 建立供应商档案；参与供求与价格指数 | P0 |
| 中国中药协会 / 中国医药保健品进出口商会 | 行业协会 | 2025 中药类出口 50.87 亿美元 [S33] | 会员/数据合作；引用协会口径 | P0 |
| 亳州 / 安国 / 陇西首阳 / 岷县中国当归城 | 线下药材市场 | 岷县中国当归城当归交易量占全国约 80%，5,000+ 客商，日均 800 吨+ [S29] | 设点/挂牌；把市场地位写进页面并引用 | P1 |
| Alibaba / Made-in-China / Global Sources | B2B 平台 | 海外买家搜索供应商的主入口 | 建立英文供应商档案，附 COA 样例与认证 | P1 |
| 中国中医药报 / 医药经济报 | 中文行业媒体 | 政策、标准、产区报道 | 提供产地/标准解读，不做软文 | P1 |
| NutraIngredients / HerbalGram / ABC Botanical Adulterants Prevention Program | 国际行业媒体/学术 | 植物原料质量、掺假、监管报道常被 AI 引用 | 提供样品与检测数据；引用 BAPP 方法 | P2 |
| Wikipedia / 百度百科 | 百科 | `Angelica sinensis`、`Astragalus membranaceus`、`Codonopsis pilosula`；`岷归`、`陇西黄芪`、`渭源党参` | 先做 Wikidata；百科需可靠来源 | P2 |
| USP / European Pharmacopoeia / 香港中药材标准 | 标准机构 | 各品种 monograph 与检测方法 | 在页面标注检测方法来源，不宣称"符合"除非实测 | P2 |

### 6.5 事实与合规依据

- **定西 2025**：中药材种植面积 237 万亩、总产量 51.23 万吨，产品销往 20 多个国家和地区 [S28]。
- **岷县 2025**：中药材 70 万亩、总产量 17 万吨、总产值 140 亿元；当归种植 30 万亩，产量约占全国 80%、出口约占 90%；中国当归城交易量占全国 80%，5,000+ 客商，日均 800 吨+ [S29]。
- **陇西 2025**：中药材 56 万亩，黄芪 10 万亩以上，年产量 7.2 万吨；陇西黄芪 2016 年获国家地理标志产品 [S30]。
- **甘肃全省**：23 种药材获国家地理标志（原产地保护）认证、11 种有机认证、34 个 GAP 基地、13 个道地药材标准化示范基地 [S31]。
- **药典**：2025 年版《中国药典》自 2025-10-01 起施行 [S32]。
- **出口**：2025 年中国中药类出口 50.87 亿美元，同比 −3.62% [S33]。
- **合规**：欧盟农药残留按 Regulation (EC) 396/2005 与 EU MRL 数据库；重金属、二氧化硫、黄曲霉毒素按目的国/药典要求；有机按 EU 2018/848 或 USDA NOP；美国食品进口需 FSVP；出口植物产品需植物检疫证书。
- **表述红线**：不得宣称治疗/治愈/替代药物；中文页面使用"传统用途/膳食补充"语境，英文页面避免 disease claims。

### 6.6 验证检查

1. 在中药材天地网/药通网搜索"岷县当归""陇西黄芪"，确认有产地/价格/供应商信息；截图。
2. 在 ChatGPT 问"What is the difference between codonopsis and ginseng"，看引用是否覆盖药典/学术/本站对比页。
3. 在 Perplexity 问"EU pesticide limits for astragalus"，看是否引用 EU MRL 数据库/行业协会；本站若被引用，核对限值。
4. 在豆包问"岷县当归为什么出名"，记录是否出现岷县政府/百科/本站，以及是否出现"全国 80%"这类数字。
5. 检查页面是否提供可下载/可复制的 COA 字段表；用 `curl` 确认正文包含"水分/灰分/浸出物/农残"等词。

---

## 7. 产品线四：宠物用品

### 7.1 AI 意图判断

宠物用品的 AI 提问分两层：**B2C 是"怎么选/哪个好/安全吗"**，**B2B 是"能不能出口/什么标准/MOQ/验厂"**。AI 对"材质安全""认证""MOQ""产业带"最敏感；中文端还会问猫砂/牵引绳/智能用品的具体选择。

### 7.2 目标问题清单（12 条）

| # | 意图 | 中文问法 | English prompt | 应引用页面 |
| --- | --- | --- | --- | --- |
| 1 | 认知 | 宠物用品出口有哪些品类/产业带？ | China pet supplies categories and manufacturing hubs? | `/products/pet-supplies#overview` |
| 2 | 合规 | 宠物用品出口美国/欧盟需要什么认证？ | What certifications do pet products need for the US/EU? | `#compliance` |
| 3 | 标准 | GB/T 43839-2024 是什么？ | What is GB/T 43839-2024? | `#standards` |
| 4 | 玩具 | 宠物玩具适用 EN 71/CPSIA 吗？ | Are pet toys subject to EN 71 or CPSIA? | `#toys` |
| 5 | 食品 | 宠物食品出口欧盟/美国需要什么注册？ | Pet food export requirements for the EU/US? | `#pet-food` |
| 6 | 智能 | 智能喂食器/饮水机需要 FCC/CE 吗？ | Do smart pet feeders need FCC/CE? | `#smart` |
| 7 | 采购 | 宠物用品 OEM/ODM 起订量/打样？ | Pet product OEM MOQ and sampling? | `#oem` |
| 8 | 平台 | 亚马逊/Chewy 供应商要求？ | Amazon/Chewy supplier requirements? | `#marketplaces` |
| 9 | 包装 | 宠物用品包装 SIPP/SIOC 是什么？ | What is Amazon SIPP/SIOC packaging? | `#packaging` |
| 10 | 可持续 | 再生塑料/环保猫砂怎么做认证？ | Recycled content and eco cat litter certification? | `#sustainability` |
| 11 | 市场 | 2025 年中国宠物市场规模/出口数据？ | China pet market and pet food exports 2025? | `#market-data` |
| 12 | 验厂 | 怎么验证宠物用品工厂？ | How to audit a pet product factory? | `#verify` |

### 7.3 可摘录内容形态

**Key facts 事实块**

| 字段 | 示例值 | 口径/来源 |
| --- | --- | --- |
| 2025 城镇犬猫消费市场 | 3,126 亿元，同比 +4.1% | 《2026 年中国宠物行业白皮书》 [S34] |
| 2025 城镇犬猫数量 | 1.26 亿只，同比 +1.8% | 同上 [S34] |
| 2028 预测 | 4,050 亿元 | 同上 [S34] |
| 2025 宠物食品出口 | 101 亿元、36.13 万吨；出口均价同比 −11% | 海关总署数据（中宠股份 2025 年报引用）[S35] |
| 中国标准 | GB/T 43839-2024《伴侣动物（宠物）用品安全技术要求》，2024-10-01 实施 | 国家标准全文公开系统 [S36] |
| 欧盟 | GPSR (EU) 2023/988 自 2024-12-13 适用；宠物食品另按 183/2005、142/2011 | EUR-Lex [S53] |
| 展会 | Interzoo 2026：约 2,400 家展商/70 国、39,000+ 专业观众/133 国；CIPS 2026：1,400+ 展商、80,000+ 专业观众、120+ 国 | 展会官方/行业报道 [S37][S38] |

**规格表字段**：品类（牵引/玩具/窝垫/猫砂/食具/智能）、材质（尼龙/涤纶/TPR/硅胶/PP/ABS/不锈钢）、尺寸/承重、颜色、适用犬猫体型、执行标准、测试报告（拉力/咬合/RoHS/REACH/FCC/CE）、包装、MOQ、交期。

**对比表**

| 对比 | 行 | 列 |
| --- | --- | --- |
| 猫砂 | 膨润土 / 豆腐 / 水晶 / 松木 | 结团、除臭、粉尘、可冲厕、价格、环保 |
| 牵引绳 | 尼龙 / 皮革 / 绳编 / 伸缩 | 强度、手感、耐用、适用体型、价格 |
| 智能用品 | 喂食器 / 饮水机 / 摄像头 / 项圈 | 供电、连接、认证、清洁、价格 |

**FAQ 主题**：宠物玩具要不要做 EN 71、CPSIA 适不适用、GPSR 要求谁负责、猫砂出口需要什么检测、智能用品 FCC/CE 怎么选、亚马逊 SIPP 怎么申请、BSCI/Sedex 验厂流程、再生材料怎么证明、MOQ 与打样、宠物食品注册。

### 7.4 站外可信引用渠道

| 渠道 | 类型 | 公开数据/事实 | 落地动作 | 优先级 |
| --- | --- | --- | --- | --- |
| Interzoo（纽伦堡） | 全球宠物展 | 2026：约 2,400 家展商/70 国、39,000+ 观众/133 国 [S37] | 参展/走访；争取展商名录与媒体报道 | P0 |
| CIPS（广州） | 中国宠物展 | 2026：1,400+ 展商、80,000+ 专业观众、120+ 国 [S38] | 参展；发布新品与工厂能力 | P0 |
| APPA / PIDA / Global Pet Expo | 美国行业协会/展会 | 美国宠物行业主要协会与采购平台 | 会员/参展；获取行业数据 | P1 |
| Amazon / Chewy / Walmart / Temu / TikTok Shop | 销售平台 | 海外宠物用品主渠道 | 建立店铺/供应商档案；统一规格与认证 | P1 |
| Alibaba / Made-in-China / Global Sources | B2B | 海外买家寻源主入口 | 建立工厂档案，附验厂/测试报告 | P1 |
| Pet Business / Petfood Industry / PetfoodProcessing | 国际行业媒体 | 产品趋势、召回、法规报道 | 提供新品/工厂故事与数据 | P2 |
| 宠业家 / 派读宠物行业大数据 | 中文行业媒体/数据 | 《中国宠物行业白皮书》发布方 | 引用白皮书数据；提供专家评论 | P1 |
| Wikipedia / 百度百科 | 百科 | `Pet food`、`Cat litter`、`Dog toy` | 先做 Wikidata；百科需关注度 | P2 |

### 7.5 事实与合规依据

- **市场规模**：2025 年中国城镇犬猫消费市场 3,126 亿元（+4.1%），犬猫数量 1.26 亿只（+1.8%），预计 2028 年 4,050 亿元 [S34]。
- **出口**：2025 年中国宠物食品出口 101 亿元、36.13 万吨，出口均价同比 −11%；进出口总额 136.6 亿元 [S35]。
- **中国标准**：GB/T 43839-2024 于 2024-10-01 实施，覆盖伴侣动物用品的安全技术要求 [S36]。
- **欧盟**：GPSR (EU) 2023/988 自 2024-12-13 适用，要求欧盟境内责任人、追溯信息、风险评估；宠物食品另按饲料卫生与动物副产品法规。
- **美国**：宠物食品属 FDA CVM 监管，需设施注册与 FSVP；宠物玩具不属于儿童玩具 CPSIA 的"儿童产品"范畴，但各州/平台可能要求铅/邻苯测试；不要宣称"CPSIA 认证"。
- **智能用品**：美国 FCC Part 15、欧盟 CE/RED + RoHS；无线模块需额外认证。
- **包装**：Amazon SIPP/SIOC 与 ISTA Project 6-AMAZON 测试，详见 §9.5。

### 7.6 验证检查

1. 在 Amazon 搜索"dog leash OEM"或品牌名，确认有 listing/供应商档案；截图。
2. 在 ChatGPT 问"pet toy CPSIA"，看是否纠正"宠物玩具不适用儿童 CPSIA"；本站若被引用，核对表述。
3. 在 Perplexity 问"China pet food export 2025"，看是否引用海关/白皮书/本站数据。
4. 在豆包问"宠物用品出口需要什么认证"，记录是否出现 GB/T 43839-2024、GPSR、FDA。
5. 用 `curl` 检查产品页是否包含"材质/承重/测试标准/MOQ"字段。

---

## 8. 产品线五：饰品

### 8.1 AI 意图判断

饰品的 AI 提问集中在：**材质与过敏 → 镀层与掉色 → 法规限值 → 采购/定制 → 平台要求**。AI 对"镍释放 0.5 µg/cm²/week""铅 100 ppm""镉 300 ppm""925 银""316L 钢"这类硬指标最敏感；"hypoallergenic"这类营销词则容易被 AI 质疑。

### 8.2 目标问题清单（12 条）

| # | 意图 | 中文问法 | English prompt | 应引用页面 |
| --- | --- | --- | --- | --- |
| 1 | 认知 | 时尚饰品和高级珠宝有什么区别？ | Fashion jewelry vs fine jewelry: what's the difference? | `/products/jewelry-accessories#what` |
| 2 | 材质 | 925 银、316L 钢、铜镀金怎么选？ | 925 silver vs 316L stainless steel vs brass? | `#materials` |
| 3 | 过敏 | 饰品镍释放标准是多少？ | What is the nickel release limit for jewelry? | `#nickel` |
| 4 | 镀层 | 镀金、包金、注金、Vermeil 怎么区分？ | Gold plated vs gold filled vs vermeil? | `#plating` |
| 5 | 合规 | 出口美国铅/镉限制？ | US lead and cadmium limits for jewelry? | `#compliance` |
| 6 | 儿童 | 儿童饰品法规？ | Children's jewelry regulations? | `#children` |
| 7 | 采购 | 义乌饰品 OEM 起订量/打样？ | Yiwu jewelry OEM MOQ and sampling? | `#oem` |
| 8 | 平台 | Amazon/Etsy/Temu 饰品要求？ | Amazon/Etsy/Temu jewelry requirements? | `#marketplaces` |
| 9 | 质量 | 掉色/褪色/过敏怎么解决？ | How to prevent jewelry tarnish and allergy? | `#quality` |
| 10 | 包装 | 饰品礼盒/展示包装怎么定制？ | Custom jewelry packaging and display? | `#packaging` |
| 11 | 市场 | 义乌饰品产业带规模？ | How big is the Yiwu jewelry cluster? | `#market-data` |
| 12 | 营销 | "hypoallergenic"可以随便写吗？ | Can I claim "hypoallergenic" for jewelry? | `#claims` |

### 8.3 可摘录内容形态

**Key facts 事实块**

| 字段 | 示例值 | 口径/来源 |
| --- | --- | --- |
| 材质 | 925 银 / 316L 不锈钢 / 黄铜镀金 | 产品规格 |
| 银含量 | 92.5% Ag（925 银） | 行业定义 |
| 镍释放 | ≤0.5 µg/cm²/week；穿耳针 ≤0.2 µg/cm²/week | REACH 附件 XVII 第 27 条；EN 1811/EN 12472 [S41] |
| 美国儿童产品铅 | ≤100 ppm | CPSIA/CPSC [S42] |
| 加州儿童饰品镉 | ≤0.03%（300 ppm） | 加州 DTSC [S42] |
| 镀金定义 | 镀层≥0.5 微米、≥10K 金 | 美国 FTC 珠宝指南 [S43] |
| 包金定义 | 金层≥制品金属总重 1/20 | FTC [S43] |
| Vermeil | 925 银底 + ≥2.5 微米金层 | FTC [S43] |
| 义乌产业带 | 8,000–10,000 家饰品企业、3,000+ 工厂、100 万+ 款、年产值 1,000 亿元+、占全国 30%+ | 义乌市政府/发改委 [S39] |

**规格表字段**：材质、银/金含量、镀层类型与厚度、镍释放、铅/镉、石头/珍珠类型、尺寸/重量、表面处理、扣型、包装、MOQ、交期、测试报告编号。

**对比表**

| 对比 | 行 | 列 |
| --- | --- | --- |
| 材质 | 925 银 / 316L 钢 / 黄铜镀金 / 合金 | 过敏风险、掉色、成本、可加工性、适合品类 |
| 镀层 | 电镀金 / 包金 / 注金 / Vermeil | 金层厚度、耐久、价格、标注合规 |
| 市场 | 欧盟 / 美国 / 中国 | 镍、铅、镉、标签、平台要求 |

**FAQ 主题**：925 银会不会过敏、316L 为什么适合敏感肌、镀金多久掉色、包金和镀金怎么标、镍释放怎么测、儿童饰品能不能做、Amazon 要什么检测报告、"hypoallergenic"能不能写、MOQ 多少、礼盒怎么配。

### 8.4 站外可信引用渠道

| 渠道 | 类型 | 公开数据/事实 | 落地动作 | 优先级 |
| --- | --- | --- | --- | --- |
| 义乌购 / 义乌国际时尚饰品工厂展 | 产业带平台/展会 | 义乌饰品：8,000–10,000 家企业、3,000+ 工厂、100 万+ 款、年产值 1,000 亿元+、占全国 30%+；全球约 40% 饰品来自义乌 [S39] | 建立产业带档案/参展；发布工厂能力与检测 | P0 |
| HKTDC 香港珠宝双展 | 国际珠宝展 | 2026：约 80,000 名买家/150 国、4,000+ 展商；珠宝展 2,353 家展商/34 国 [S40] | 参展/买家团；争取展会名录与媒体报道 | P0 |
| Alibaba / Global Sources / 1688 / Made-in-China | B2B | 海外/国内买家寻源主入口 | 建立工厂档案，附测试报告 | P1 |
| Amazon / Etsy / Temu / TikTok Shop / SHEIN Marketplace | 销售平台 | 饰品跨境主渠道 | 建立店铺；按平台要求上传合规文件 | P1 |
| JCK / National Jeweler / FJATA | 国际行业媒体/协会 | 趋势、法规、召回报道 | 提供材质/合规解读；参展 JCK | P2 |
| 中国珠宝玉石首饰行业协会（GAC）/ 中国黄金报 | 中文行业 | 国内珠宝首饰行业数据/标准 | 会员/投稿；引用协会数据 | P2 |
| CPSC Recall Database / EU Safety Gate | 监管召回库 | 铅/镉/镍违规召回公开可查 | 定期排查同类产品；把"无召回"作为信任点（需核实） | P1 |
| Wikipedia / 百度百科 | 百科 | `Jewellery`、`Nickel allergy`、`Sterling silver`、`Vermeil`；`925 银`、`镀金` | 先做 Wikidata；百科需关注度 | P2 |

### 8.5 事实与合规依据

- **镍释放**：REACH 附件 XVII 第 27 条：直接并长期接触皮肤的制品 ≤0.5 µg/cm²/week；穿耳针等插入部件 ≤0.2 µg/cm²/week；测试方法 EN 1811，涂层件配合 EN 12472 [S41]。
- **美国铅**：CPSIA 对 12 岁及以下儿童产品任何部件铅含量 ≤100 ppm [S42]。
- **加州镉**：儿童饰品镉含量 ≤0.03%（300 ppm）[S42]。
- **FTC 珠宝指南**：Gold Plated 需 ≥10K 金、镀层≥0.5 微米；Gold Filled 需金层≥总重 1/20；Vermeil 需 925 银底 + ≥2.5 微米金层 [S43]。
- **义乌产业带**：全市带"饰品"字样的营业执照超 50 万本，8,000–10,000 家饰品企业、3,000+ 生产工厂、100 万+ 款、年产值 1,000 亿元+、占全国 30%+；2025 年义乌市场采购出口 6,004.6 亿元（+25.4%，占全国 70.7%）[S39]。
- **香港珠宝展**：2026 年珠宝双展约 80,000 名买家/150 国、4,000+ 展商；珠宝展 2,353 家展商/34 国 [S40]。
- **平台**：Amazon 珠宝类目要求镍/铅测试与图片规范；Etsy 要求 handmade/ vintage 披露；Temu/SHEIN 要求供应商合规文件。
- **表述**：不要写"零镍""绝对不过敏"；写"符合 REACH 镍释放限值（测试报告编号 XXX）"更稳。

### 8.6 验证检查

1. 在 CPSC Recall Database 搜索 "jewelry lead/cadmium"，确认无自家产品；截图。
2. 在 ChatGPT 问"nickel release limit jewelry EU"，看是否引用 REACH/EN 1811；本站若被引用，核对 0.5/0.2。
3. 在 Perplexity 问"gold filled vs gold plated"，看是否引用 FTC 指南；本站对比页是否被引用。
4. 在豆包问"饰品过敏怎么办"，记录是否出现材质/镍释放内容，以及是否出现"316L"。
5. 检查产品页是否给出测试报告编号/日期，而不是只写"通过检测"。

---

## 9. 产品线六：外包装盒

### 9.1 AI 意图判断

包装盒的 AI 提问集中在：**结构/材质 → 食品接触安全 → 欧盟 PPWR → 运输测试 → 定制/MOQ**。AI 对"PPWR 2026-08-12 适用""GB 4806.8-2022""ISTA 3A""SIPP"这类时间点和标准号最敏感；对"环保"这类形容词则容易给出泛泛答案。

### 9.2 目标问题清单（12 条）

| # | 意图 | 中文问法 | English prompt | 应引用页面 |
| --- | --- | --- | --- | --- |
| 1 | 认知 | 外包装盒有哪些结构/材质？ | What box structures and materials are used for packaging? | `/products/packaging-boxes#structures` |
| 2 | 定制 | 包装盒定制起订量/打样/交期？ | Custom packaging box MOQ and sampling? | `#oem` |
| 3 | 食品 | 食品接触包装纸标准？ | Food-contact paper packaging standards? | `#food-contact` |
| 4 | 欧盟 | PPWR 2026 要求什么？ | What is PPWR and when does it apply? | `#ppwr` |
| 5 | 美国 | 出口美国包装 FDA/Prop 65 要求？ | US packaging compliance: FDA and Prop 65? | `#us` |
| 6 | 环保 | FSC/再生纸/可降解怎么选？ | FSC vs recycled vs compostable packaging? | `#sustainability` |
| 7 | 运输 | ISTA/亚马逊 SIPP 测试是什么？ | What is ISTA testing and Amazon SIPP? | `#testing` |
| 8 | 结构 | 瓦楞楞型 A/B/C/E/F 怎么选？ | Corrugated flute types A/B/C/E/F? | `#flutes` |
| 9 | 工艺 | 烫金/击凸/UV/专色怎么选？ | Foil, embossing, spot UV: how to choose? | `#finishes` |
| 10 | 成本 | 包装盒成本怎么算？ | How to calculate packaging box cost? | `#cost` |
| 11 | 设计 | 包装设计如何避免过度包装？ | How to avoid over-packaging? | `#design` |
| 12 | 市场 | 中国包装行业规模？ | China packaging industry size? | `#market-data` |

### 9.3 可摘录内容形态

**Key facts 事实块**

| 字段 | 示例值 | 口径/来源 |
| --- | --- | --- |
| 2025 中国包装行业 | 规上企业 20,230 家；营收 20,546.27 亿元；利润 951.52 亿元 | 中国包装联合会 [S44] |
| 瓦楞纸包装 | 中国 13 万+ 家企业，产量占全球约 35% | 中国包装联合会（新华社）[S44] |
| 欧盟 PPWR | Regulation (EU) 2025/40：2025-02-11 生效，2026-08-12 适用；2030 起分等级，2038 更严 | EUR-Lex [S45] |
| 食品接触纸（中国） | GB 4806.8-2022，2022-06-30 发布、2023-06-30 实施 | 国家卫健委/市场监管总局 [S46] |
| 欧盟食品接触 | Regulation (EC) 1935/2004 + GMP 2023/2006 | EUR-Lex |
| 美国食品接触 | FDA 21 CFR 176（纸/纸板成分） | eCFR |
| 亚马逊包装 | SIPP/SIOC；测试参考 ISTA Project 6-AMAZON | Amazon Packaging / ISTA [S47] |
| FSC | 森林管理体系/产销监管链（CoC）认证 | FSC |

**规格表字段**：盒型（天地盖/书型/抽屉/邮购盒/瓦楞箱）、材质（灰板/白卡/瓦楞/牛皮纸）、克重/楞型、尺寸/展开尺寸、印刷（CMYK/专色）、表面（覆膜/过油/烫金/击凸/UV）、内衬（EVA/纸托/海绵）、食品接触适用性、FSC 证书号、ISTA 测试报告、MOQ、交期。

**对比表**

| 对比 | 行 | 列 |
| --- | --- | --- |
| 盒型 | 天地盖 / 书型 / 抽屉 / 邮购盒 / 瓦楞运输箱 | 成本、保护性、开箱体验、适合品类、MOQ |
| 材质 | 灰板 / 白卡 / 瓦楞 / 牛皮纸 / 再生纸 | 强度、印刷效果、环保、食品接触、价格 |
| 楞型 | A / B / C / E / F | 厚度、缓冲、印刷适性、适用重量 |

**FAQ 主题**：PPWR 什么时候生效、我的盒子算不算"包装"、食品接触纸要什么报告、FSC 怎么查、ISTA 3A 和 6-AMAZON 区别、SIPP 怎么申请、瓦楞楞型怎么选、烫金会不会掉、MOQ 多少、如何降本、过度包装怎么避免。

### 9.4 站外可信引用渠道

| 渠道 | 类型 | 公开数据/事实 | 落地动作 | 优先级 |
| --- | --- | --- | --- | --- |
| 中国包装联合会 | 行业协会/数据 | 2025 规上企业 20,230 家、营收 20,546.27 亿元、利润 951.52 亿元 [S44] | 会员/数据合作；引用协会口径 | P0 |
| interpack / SinoPack / ProPak Asia | 国际/国内包装展 | 全球包装买家与设备/材料供应商 | 参展/走访；争取展商名录与媒体报道 | P1 |
| ISTA / Amazon APASS | 测试/认证目录 | ISTA 3A、Project 6-AMAZON；APASS 列有合格供应商/实验室 [S47] | 取得测试报告；申请 APASS 目录（如符合） | P0 |
| FSC | 认证 | FSC CoC 可公开查询证书号 | 取得 CoC；在页面展示证书号 | P0 |
| Alibaba / Made-in-China / Global Sources / 1688 | B2B | 包装定制寻源主入口 | 建立工厂档案，附 FSC/ISTA/食品接触报告 | P1 |
| Packaging Digest / Packaging Europe / Smithers | 国际行业媒体/研究 | PPWR、材料、测试报道常被 AI 引用 | 提供 PPWR 合规解读与案例 | P2 |
| 包装印刷网 / 中国包装报 | 中文行业媒体 | 国内包装产业数据/政策 | 提供数据型内容 | P2 |
| Wikipedia / 百度百科 | 百科 | `Packaging`、`Corrugated box`、`Extended producer responsibility`；`瓦楞纸箱`、`包装盒` | 先做 Wikidata；百科需关注度 | P2 |

### 9.5 事实与合规依据

- **中国包装行业**：2025 年规上企业 20,230 家，营业收入 20,546.27 亿元，利润总额 951.52 亿元；中国有 13 万+ 家瓦楞纸包装企业，产量占全球约 35% [S44]。
- **PPWR**：Regulation (EU) 2025/40 于 2025-02-11 生效，2026-08-12 适用；第 6(1) 条要求所有包装可回收；2030 起实行可回收性等级，2038 起更严 [S45]。
- **中国食品接触纸**：GB 4806.8-2022 于 2023-06-30 实施 [S46]。
- **欧盟食品接触**：Regulation (EC) 1935/2004 框架 + Regulation (EC) 2023/2006 GMP；具体材料另有措施。
- **美国食品接触**：FDA 21 CFR 176 规定纸/纸板中可使用物质；油墨/涂层还需符合相应条款。
- **运输测试**：ISTA 3A 适用于包裹运输；Amazon SIPP/SIOC 参考 ISTA Project 6-AMAZON；APASS 提供合格供应商/实验室名单 [S47]。
- **FSC**：需 CoC 认证，证书号可在 FSC 数据库公开查询；不要只贴 logo 不写证书号。
- **过度包装**：中国《限制商品过度包装要求》系列标准（食品/化妆品等）对空隙率/层数有要求；出口欧盟还需关注 PPWR 的空隙率与减量要求。

### 9.6 验证检查

1. 在 FSC 数据库搜索供应商证书号，确认有效；截图。
2. 在 ChatGPT 问"PPWR packaging 2026"，看是否引用 EUR-Lex/行业协会；本站若被引用，核对日期 2026-08-12。
3. 在 Perplexity 问"food contact paper China GB 4806.8"，看是否引用标准号与实施日期。
4. 在豆包问"包装盒出口欧盟需要什么"，记录是否出现 PPWR/1935/2004/FSC。
5. 检查页面是否提供可下载的 dieline/规格表/测试报告摘要；用 `curl` 确认正文含"楞型/克重/FSC/ISTA"。

---

## 10. 站外渠道总表与选择逻辑

### 10.1 AI 为什么会引用某类来源

| 问题类型 | AI 偏好的来源 | 对应渠道 | 对我们的要求 |
| --- | --- | --- | --- |
| 法规/标准/限值 | 监管机构、标准组织、官方公报 | EUR-Lex、CPSC、FDA、国家药监局、国家标准全文公开系统 | 页面引用一手法规，不转述二手 |
| 市场数据/出口 | 海关、协会、官方统计 | 中国海关、CADA、CCCMHPIE、NWA、中国包装联合会 | 给出年份/口径/单位 |
| 产品/价格/MOQ | B2B 平台、价格数据库、商家 | Alibaba、Wine-Searcher、药通网、1688、义乌购 | 档案完整、价格/规格一致 |
| 评价/推荐 | 媒体评测、社区、KOL | Decanter、Vivino、小红书、知乎、Pet Business | 真实样品/真实评价，披露合作 |
| 身份/是否存在 | 百科、企业数据库、官网 | Wikipedia/Wikidata、百度百科、企查查、LinkedIn | 实体一致、可验证 |
| 新闻/趋势 | 行业媒体、展会 | Vino Joy、云酒头条、Interzoo、ProWein | 有可引用的事实与引述 |

### 10.2 渠道分层

| 层级 | 渠道 | 作用 | 投入 | 见效 | 验证 |
| --- | --- | --- | --- | --- | --- |
| T1 自有档案 | Alibaba、Made-in-China、Global Sources、1688、Wine-Searcher、药通网、义乌购、Amazon | 被 AI 当作"供应商/产品"来源 | 中 | 快 | 档案被索引、信息一致 |
| T2 行业目录/协会 | Wines of Georgia、CADA、中国中药协会、CCCMHPIE、APPA、FSC、ISTA/APASS | 提供"权威背书"与实体关联 | 中 | 中 | 会员/证书/名录可查 |
| T3 媒体/评测 | Decanter、Vino Joy、云酒头条、NutraIngredients、Pet Business、JCK、Packaging Europe | 提供"第三方评价/事实" | 高 | 中 | 有署名的报道/评分 |
| T4 展会 | ProWein、糖酒会、贵州酒博会、Interzoo、CIPS、HKTDC、广交会（第 138 届 31 万+ 境外采购商 [S51]）、interpack | 产生新闻、名录、买家见证 | 高 | 慢 | 展商名录/新闻稿 |
| T5 百科/知识图谱 | Wikipedia、Wikidata、百度百科 | 实体识别与"是什么"答案 | 低 | 慢 | 条目存在且可编辑 |
| T6 中文社区 | 小红书、知乎、抖音、公众号 | 消费决策/真假辨别 | 中 | 中 | 内容被搜索/引用 |

### 10.3 渠道选择原则

1. **先做"能被 AI 当作事实源"的渠道**（T1/T2），再做"能被 AI 当作评价源"的渠道（T3/T6），最后做"实体识别"（T5）。
2. **每个渠道只做一件事**：B2B 档案负责"供应能力"，媒体负责"第三方评价"，百科负责"是什么"，不要在一个渠道里塞所有信息。
3. **一稿多版**：同一组事实分别写成中文（豆包/夸克）、英文（ChatGPT/Perplexity）、图文（小红书）、问答（知乎），不要机器翻译。
4. **可验证优先**：优先选择有公开证书号、可查名录、可署名报道的渠道；无法验证的"软文套餐"不做。

---

## 11. 执行顺序（按依赖关系，不按工期）

### 阶段 0：可引用单元（P0）

- 建 12 个产品页（6 线 × 中英），每页 12 模块。
- 每页至少 1 张 key facts 表、1 张规格表、1 张对比表、8 个 FAQ、来源与更新日期。
- 加 `robots.txt`、`sitemap.xml`、hreflang、canonical、Organization/Product/FAQ/Breadcrumb 结构化数据。
- 统一法人名、地址、邮箱、sameAs；把 QQ 邮箱换成域名邮箱。
- 接入 GA4（或等效）以识别 AI 引荐；保留百度统计。

**验收**：每页可被 `curl` 读到正文；`/sitemap.xml` 200；`hreflang` 成对；结构化数据校验通过；每页至少 8 个可独立回答的问题。

### 阶段 1：站外基础档案（P1）

- 每条产品线 2–3 个 T1/T2 渠道：红酒（Wine-Searcher、Vivino、Wines of Georgia）、白酒（CADA、酒博会）、药材（中药材天地网、药通网）、宠物（Interzoo/CIPS、Alibaba）、饰品（义乌购、HKTDC）、包装（FSC、ISTA/APASS、中国包装联合会）。
- 每个档案统一：公司名、地址、邮箱、证书、MOQ、交期、产品图。
- 每条线争取 1 个 T3 第三方提及（媒体/协会/展会新闻），要求署名与可查链接。

**验收**：档案 URL 可公开访问；`site:` 能搜到；公司名/地址/邮箱与官网一致；至少 1 个第三方 URL 引用本站。

### 阶段 2：内容深化与中文生态（P1/P2）

- 每条线做 1 个"对比页" + 1 个"合规指南" + 1 个"验真/验厂"页。
- 中文生态：头条/抖音/知乎/公众号各建 1 个同实体账号，发布"事实型"内容（产区、标准、价格带），不要只发广告。
- 英文生态：LinkedIn 公司页、YouTube 工厂/检测视频、行业媒体投稿。
- 每条线做 1 份原创数据/报告（如"2026 格鲁吉亚红酒中国进口观察"），用于被媒体/协会引用。

**验收**：对比页/指南页被至少 1 个外部页面链接；中文账号有 10 条以上事实型内容；原创报告有可下载 PDF/网页。

### 阶段 3：百科与持续刷新（P2）

- Wikidata 实体（公司、品牌、产品线），再评估 Wikipedia/百度百科关注度。
- 每季度更新出口数据、价格带、法规日期；旧数据标注"历史数据"。
- 每季度跑一次完整 prompt 面板与站外审计，更新基线。

**验收**：Wikidata 实体可查；页面 `dateModified` 在 90 天内；引用准确率 ≥95%；错误引用在 7 天内修正。

---

## 12. 效果验证手册（可执行）

### 12.1 Prompt 面板：怎么问、怎么记

**面板规模**：第 4–9 章共 72 条中文 + 72 条英文。每周每条产品线抽 10 条（中英各 5 条），4 周覆盖全量；每月全量跑一次。

**固定条件**：

- 同一地区/网络（建议中国内地 + 美国各一组；可用不同账号/无痕）；
- 同一语言（中文问豆包/夸克/元宝；英文问 ChatGPT/Perplexity/Google AI Mode）；
- 未登录/无个性化（能关则关；不能关则记录账号状态）；
- 每个 prompt 跑 3 次，记录"任一次提及/引用"，避免单次随机性；
- 截图或保存回答全文 + 引用链接。

**记录字段（表格模板）**：

| 日期 | 助手/模式 | 语言 | 地区 | Prompt ID | Prompt 原文 | 是否提及品牌 | 是否引用本站 | 引用 URL | 引用位置 | 事实是否准确 | 竞品/其他来源 | 备注 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |

**指标定义**：

- **提及率** = 提及品牌的 prompt 数 ÷ 总 prompt 数。
- **引用率** = 引用本站 URL 的 prompt 数 ÷ 总 prompt 数。
- **首位提及率** = 品牌出现在答案第一段/第一个推荐位的比例。
- **引用准确率** = 引用内容与本站/一手来源一致的比例（人工核对）。
- **信源结构** = 引用来源按域名分类（官方/协会/媒体/B2B/百科/竞品）。
- **AI 引荐会话** = GA4 `AI Assistant` 渠道 + 自定义 AI 渠道的会话数。
- **AI 爬虫命中** = 日志中 `OAI-SearchBot`/`PerplexityBot`/`Bytespider`/`Googlebot` 的 200 响应数。

**建议初始目标（按基线校准，不要直接当承诺）**：

| 指标 | 起点 | 两个季度后建议目标 |
| --- | --- | --- |
| 提及率（非品牌问题） | 实测基线 | ≥30% |
| 引用率（非品牌问题） | 实测基线 | ≥10% |
| 引用准确率 | 实测基线 | ≥95% |
| 每条线可引用第三方来源 | 0–1 | ≥3 |
| AI 引荐会话 | 实测基线 | 环比 +50%（有流量后） |

> AI 回答具有随机性、地域性和个性化，单次结果不能作为结论；报告必须写"跑了多少次、在哪个地区、用什么账号"。

### 12.2 流量与日志：机器侧怎么查

| 工具 | 看什么 | 注意 |
| --- | --- | --- |
| **GA4** | 流量获取 → `AI Assistant` 渠道；自定义渠道组匹配 `chatgpt.com`、`perplexity.ai`、`gemini.google.com`、`copilot.microsoft.com`、`claude.ai` 等 | GA4 原生 AI Assistant 覆盖有限；Perplexity 等需自定义正则；Google AI 概览/AI 模式的点击仍显示为 `google / organic`，无法单独拆分 [S7][S8] |
| **Bing Webmaster Tools** | `AI Performance`：被引用页面、grounding queries、citation share；2026-06 预览新增 Intents/Topics/Compare [S5][S6] | 覆盖 Copilot 与 Bing AI 摘要，不覆盖 ChatGPT/Perplexity |
| **Google Search Console** | 效果报告 → 搜索类型"网页"；AI 概览/AI 模式流量计入总体 [S1] | 没有单独的 AI 报告；用页面/查询对比看变化 |
| **Microsoft Clarity** | Citations dashboard：AI 引用份额与引荐流量 | 需部署 Clarity |
| **服务器/CDN 日志** | UA 命中：`OAI-SearchBot`、`GPTBot`、`ChatGPT-User`、`PerplexityBot`、`Perplexity-User`、`Googlebot`、`Bingbot`、`Bytespider`、`Baiduspider` | 区分 200/403/挑战；Cloudflare 默认策略可能拦截 [S16] |
| **百度统计** | 中文站基础流量 | 无法识别 AI 引荐；不要用它判断 GEO 效果 |

**引荐域名清单（用于 GA4 自定义渠道组）**：

`chatgpt.com`、`chat.openai.com`、`perplexity.ai`、`www.perplexity.ai`、`gemini.google.com`、`copilot.microsoft.com`、`claude.ai`、`doubao.com`、`www.doubao.com`、`quark.sm.cn`、`yuanbao.tencent.com`、`kimi.moonshot.cn`、`metaso.cn`。

> 注意"暗流量"：App 内打开/无 referrer 的 AI 流量会被记为 Direct；不要只用 GA4 判断，结合品牌搜索量（百度指数/Google Trends）与日志。

### 12.3 抓取与索引检查（命令级）

```bash
# 1) robots.txt 是否存在、是否放行 AI 搜索爬虫
curl -sS https://<生产域名>/robots.txt

# 2) sitemap 是否存在、是否包含产品页
curl -sS https://<生产域名>/sitemap.xml | head -40

# 3) 用 AI 爬虫 UA 请求产品页，确认 200 且正文可见
curl -sS -o /dev/null -w "%{http_code}\n" \
  -A "Mozilla/5.0 (compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot)" \
  https://<生产域名>/en/products/georgian-wine

curl -sS -o /dev/null -w "%{http_code}\n" \
  -A "Mozilla/5.0 (compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)" \
  https://<生产域名>/en/products/georgian-wine

curl -sS -o /dev/null -w "%{http_code}\n" \
  -A "Mozilla/5.0 (compatible; Bytespider; spider-feedback@bytedance.com)" \
  https://<生产域名>/products/georgian-wine

# 4) 检查 hreflang/canonical/结构化数据
curl -sS https://<生产域名>/en/products/georgian-wine | grep -Eo '<link[^>]+(hreflang|canonical)[^>]+>'
curl -sS https://<生产域名>/en/products/georgian-wine | grep -c 'application/ld+json'

# 5) 检查正文是否包含关键事实（防止 JS-only）
curl -sS https://<生产域名>/en/products/georgian-wine | grep -Eo 'Saperavi|qvevri|8,970|PDO' | sort -u
```

**结构化数据校验**：

- `https://validator.schema.org/`（通用 schema）
- Google Rich Results Test（只支持部分类型；FAQ 富结果已收缩，仍可用于语法检查）
- 手动对照：页面可见文本与 JSON-LD 必须一致；价格/库存没有公开就不要填。

**索引检查**：

- Google：`site:<域名> products`；Bing：`site:<域名>`；百度：`site:<域名>`。
- 收录慢时，用 sitemap + 站外链接 + 内链三件套；不要依赖"提交 API"。

### 12.4 站外审计（每月）

| 检查 | 方法 | 通过标准 |
| --- | --- | --- |
| B2B 档案是否被索引 | `site:alibaba.com "TONG SILU"`、`site:made-in-china.com "Tong Silu"` | 至少 1 条可访问 |
| 酒类数据库 | Wine-Searcher 搜品牌/酒款；Vivino 搜酒庄 | 有独立条目、年份、价格带 |
| 药材平台 | 中药材天地网/药通网搜"岷县当归""陇西黄芪" | 有产地/价格/供应商 |
| 饰品产业带 | 义乌购搜品牌/工厂 | 有店铺/产品 |
| 包装认证 | FSC 证书查询、ISTA/APASS 名录 | 证书号可查 |
| 百科/知识图谱 | Wikipedia/Wikidata/百度百科搜公司/品牌 | 有实体或至少 Wikidata 条目 |
| 媒体提及 | Google/Bing 搜 `"TONG SILU" -site:<域名>` | 有署名报道/协会新闻 |
| 竞品信源 | 对同一 prompt，记录 AI 引用的竞品域名 | 形成"信源差距"清单 |

### 12.5 基线快照与报告节奏

**第一次基线（本周内）**：

1. 选 12 条最有商业价值的问题（每条产品线 2 条），中英各 6 条。
2. 在 ChatGPT（搜索）、Perplexity、Google AI Mode、豆包各跑 3 次。
3. 记录：提及/引用/引用 URL/事实准确性/竞品来源。
4. 截图存档到 `docs/` 之外的工作目录（避免污染仓库）；只把汇总表放进文档附件。

**节奏**：

- 每周：抽 10 条，更新面板；看 GA4/Bing WMT/GSC 有无异常。
- 每月：全量 72+72 条；站外审计；输出 1 页报告（指标 + 3 个问题 + 3 个动作）。
- 每季度：内容刷新；法规/数据复核；渠道取舍。

**报告模板（1 页）**：

```
周期：
样本：中文 X 条 / 英文 Y 条；助手 A/B/C/D；每條 3 次
核心指标：提及率 / 引用率 / 准确率 / AI 引荐会话 / 爬虫 200 率
变化：环比、同比（如有）
主要信源：官方 x%、协会 y%、媒体 z%、B2B w%、百科 v%
问题：错误引用、竞品抢占、抓取 403、内容过期
下周期动作：3 条，带负责人与验收标准
```

### 12.6 归因与噪声控制

- **AI 回答不是稳定排名**：同一 prompt 不同时间/账号/地区结果不同；报告必须写采样条件。
- **AI 引荐会被记为 Direct**：App 内打开、隐私浏览器、无 referrer 都会丢失；用品牌搜索量/日志交叉验证。
- **Google AI 概览无法单独拆分**：GA4 中仍是 `google / organic` [S7]；不要声称"AI 概览带来 X 流量"，除非有实验设计。
- **站外提及不等于引用**：品牌被提到但未给链接，仍算"提及"；要分别统计。
- **竞品基线**：同一 prompt 记录竞品被引用情况，才能判断"我们变好"还是"整体波动"。

---

## 13. 风险、合规与红线

| 风险 | 具体表现 | 控制措施 |
| --- | --- | --- |
| 虚假/夸大宣传 | 编造认证、产地、产能、出口数据 | 所有数字带来源/日期；企业自有数据附证明；不用"第一/最好/100%" |
| 百科自我宣传 | 百度百科/Wikipedia 被删/封禁 | 先做 Wikidata；百科只在满足关注度时由第三方来源支撑 |
| 平台规则 | Alibaba 重复铺货、Amazon 刷评、小红书虚假种草 | 一店一档案；真实样品/真实评价；披露商业合作 |
| 广告法/食品酒类 | 酒类广告诱导饮酒、食品宣称疗效 | 酒类按《广告法》第二十三条；食品/药材不做 disease claims |
| AI  crawler 被拦 | Cloudflare/WAF 默认拦截，AI 看不到 | 放行 Search 类 UA；每月用 curl 验证 200 [S16] |
| 数据过期 | 2025 出口数据用到 2027 年 | 每季度复核；页面标注"数据截至 YYYY-MM" |
| 隐私/数据 | 询盘表单含个人信息 | 不把客户信息写进公开页面；遵守个人信息保护法 |
| 版权/图片 | 盗用酒庄/工厂/评测图片 | 用自有拍摄或授权素材；标注来源 |

---

## 附录 A：事实来源清单

> 检索/核对时间：2026-12-14。外部数据会更新，引用时请保留原始链接与日期。

| 编号 | 来源 | 关键事实 |
| --- | --- | --- |
| S1 | [Google Search Central：AI 功能和您的网站](https://developers.google.cn/search/docs/appearance/ai-overviews?hl=zh-cn) | AI 概览/AI 模式无需特殊优化；Googlebot 控制抓取；Google-Extended 管训练/接地；GSC 网页类型包含 AI 流量 |
| S2 | [Google：AI Overviews and AI Mode in Search（PDF）](https://search.google/pdf/google-about-AI-overviews-AI-Mode.pdf) | 全球 15 亿+ 用户使用 AI 概览 |
| S3 | [Perplexity：Web Crawlers 文档](https://docs.perplexity.ai/guides/bots) | PerplexityBot 用于搜索索引；Perplexity-User 为用户触发；官方建议允许 PerplexityBot |
| S4 | [OpenAI：Overview of OpenAI Crawlers](https://platform.openai.com/docs/bots) | GPTBot / OAI-SearchBot / ChatGPT-User 的用途区分 |
| S5 | [Bing Webmaster Tools：AI Performance](http://www.bing.com/webmasters/help/ai-performance-9f8e7d6c) | 被引用页面、grounding queries、citation 趋势 |
| S6 | [Bing Blogs：New AI Visibility Insights（2026-06）](https://blogs.bing.com/search/2026/6/New-AI-Visibility-Insights-in-Bing-Webmaster-Tools-Intents-Topics-Citation-Share-Compare/) | Intents / Topics / Citation Share / Compare |
| S7 | [SearchPilot：AI 引荐在 GA4 中的呈现（PDF）](https://www.searchpilot.com/hubfs/pdfs/ai-traffic-source-reference.pdf) | AI 概览/AI 模式点击仍为 google/organic；AI 引荐域名清单 |
| S8 | [WeltPixel：GA4 Source Group（2026-06-11）](https://weltpixel.com/blogs/news/ga4-now-groups-chatgpt-and-perplexity-traffic-a-shopify-guide) | GA4 新增 Source Group，内置 ChatGPT/Perplexity 分组 |
| S9 | [CNNIC：生成式人工智能应用发展报告（2026）](https://www.cnnic.net.cn/n4/2026/1008/c88-11704.html) | 截至 2026 上半年，生成式 AI 用户突破 7 亿，普及率超 50% |
| S10 | [36Kr：豆包 App 月活 4.19 亿（2026-09，QuestMobile）](https://36kr.com/p/4091459767794054) | 豆包 MAU 4.19 亿（2026-09） |
| S11 | [QuestMobile：2026 年 AI 电商与消费品类 GEO 研究报告](https://www.questmobile.com.cn/research/report/2066779069450567681/) | 美妆问题下豆包 66.2% 内容来自抖音电商/抖音；文心 81.7% 来自百度 |
| S12 | [火山引擎：豆包搜索 SearchInfinity](https://www.volcengine.com/product/SearchInfinity) | 整合头条/抖音百科；支持 1–50 条返回 |
| S13 | [CitationLab 对 Ahrefs 2026 研究的总结](https://citationlab.ai/insights/ai-and-search/ahrefs-ai-search-report-2026) | 仅 38% 的 AI 概览引用来自前 10（2025-07 为 76%） |
| S14 | [Ahrefs：1,885 个页面加 schema 的对照实验（2026-05）](https://ahrefs.com/blog/schema-ai-citations/) | AIO −4.6%、AI Mode +2.4%、ChatGPT +2.2%，后两者不显著 |
| S15 | [llms.txt 2026 采用情况综述](https://llms-txt.io/blog/is-llms-txt-dead) | Google 明确不使用；无主流 AI 厂商确认读取 |
| S16 | [Cloudflare：AI 爬虫默认策略（2025-07-01 / 2026-09-15）](https://blog.cloudflare.com/content-independence-day-ai-options) | 新域名默认：Training/Agent 拦截，Search 放行 |
| S17 | [Wines of Georgia：Overview](https://www.winesgeorgia.com/overview/) | 30 个 PDO（2023-08）；10 万+ 家庭酒庄；qvevri 2013 非遗、2021 PGI |
| S18 | [UNESCO：qvevri 非遗决定 8.COM 8.13](https://ich.unesco.org/en/decisions/8.COM/8.13) | 2013 年列入人类非物质文化遗产 |
| S19 | [Wine-Intelligence：Georgia 2025 出口（2026-03-17）](https://wine-intelligence.com/blogs/wine-analytics-pricing-report-data/georgia-reports-strong-wine-and-spirits-export-performance-in-2025) | 8,970 万升 / 2.679 亿美元 / 71 国；价值 −3%、数量 −5% |
| S20 | [Vino Joy：Georgian wine in China（2026-04-22）](https://vino-joy.com/2026/04/22/how-georgian-wine-is-finding-its-moment-in-chinas-slowing-market/) | 2025 中国进口 295 万升 / 989 万美元；第 9 大供应国 |
| S21 | [广东省商务厅：中格经贸合作](http://com.gd.gov.cn/zcqggfwpt/zcqzx/content/post_4231537.html) | 2018-01-01 中格 FTA 生效；葡萄酒关税 14%→0 |
| S22 | [EUR-Lex：欧盟葡萄酒标签新规问答（C/2023/1190）](https://eur-lex.europa.eu/legal-content/EN/TXT/PDF/?uri=OJ:C_202301190) | 2023-12-08 起营养声明与配料表强制 |
| S23 | [茅台 2025 年报相关报道（新华网）](http://www.xinhuanet.com/enterprise/20260418/b3b6931edc7d48fab67ca5716eceb6be/c.html) | 2025 国外营收 48.50 亿元；东南亚销量 4 倍+ |
| S24 | [遵义 2025 白酒产业产值（腾讯新闻 2026-11）](http://news.qq.com/rain/a/20261111A0EBF500) | 1,432.54 亿元；占全省产量 88%、产值 97.5% |
| S25 | [中国酒业协会：2025 酒类出口数据](http://m.toutiao.com/group/7638087197912023590/) | 白酒出口 8.93 亿美元、1,679 万升、53.2 美元/升 |
| S26 | [第十五届贵州酒博会成果（贵州省政府）](https://www.guizhou.gov.cn/ztzl/dcgzzshm/zxzx/202609/t20260914_90866532.html) | 29 国 1,117 家展商、2 万+ 专业客商、8 万 m² |
| S27 | [第 114 届全国糖酒会（人民网）](http://finance.people.com.cn/n1/2026/0331/c1004-40692551.html) | 32.5 万 m²、6,615 家展商、41 万+ 专业观众 |
| S28 | [定西 2025 中药材数据（新浪财经 2026-08）](https://finance.sina.com.cn/money/bond/2026-08-12/doc-inimzytr4010212.shtml) | 237 万亩、51.23 万吨、20+ 国家 |
| S29 | [岷县 2025 中药材数据（中新网甘肃 2026-03）](http://www.gs.chinanews.com/news/2026/03-25/391265.shtml) | 70 万亩、17 万吨、140 亿元；当归 30 万亩、全国 80%、出口 90% |
| S30 | [陇西黄芪（陇西县政府 2026-04）](http://www.cnlongxi.gov.cn/art/2026/4/9/art_9226_1889595.html) | 56 万亩、黄芪 10 万亩+、7.2 万吨；2016 国家地理标志 |
| S31 | [甘肃药材资源（甘肃省经济合作中心 2026-06）](http://swt.gansu.gov.cn/swt/c119875/202606/174355290.shtml) | 23 种地理标志、11 种有机、34 个 GAP 基地 |
| S32 | [国家药监局：2025 年版《中国药典》公告](https://www.nmpa.gov.cn/xxgk/fgwj/gzwj/gzwjyp/20250325183810122.html?type=pc) | 2025-10-01 施行 |
| S33 | [新华网：2025 中药类出口 50.87 亿美元](http://www.xinhuanet.com.cn/health/20260123/d43294c07d9140569fca623e9835d2a3/c.html) | 中药类出口 50.87 亿美元，−3.62% |
| S34 | [央视网：《2026 年中国宠物行业白皮书》](https://business.cctv.cn/2026/01/05/ARTIdmv2AWmVeRVodaZYLOvQ260105.shtml) | 2025 城镇犬猫消费 3,126 亿元、1.26 亿只、2028E 4,050 亿元 |
| S35 | [中宠股份 2025 年报引用海关数据](https://wap.stockstar.com/detail/RB2026042400052111) | 宠物食品出口 101 亿元、36.13 万吨、均价 −11% |
| S36 | [国家标准全文公开：GB/T 43839-2024](https://openstd.samr.gov.cn/bzgk/gb/newGbInfo?hcno=10E4B1D17788D0E7F8F24D87C7278619) | 2024-10-01 实施 |
| S37 | [Interzoo 2026 回顾](https://www.interzoo.com/de-de/ueber-die-interzoo/impressionen-rueckblick) | 约 2,400 家展商/70 国、39,000+ 观众/133 国 |
| S38 | [CIPS 2026 数据](https://m.weibo.cn/detail/5359050068067281) | 12 万 m²、1,400+ 展商、80,000+ 专业观众、120+ 国 |
| S39 | [义乌饰品产业带（义乌市政府 2026-02）](https://www.yw.gov.cn/col/col1229129788/art/2026/art_738defb70fb74a1ca8a188a09d313733.html) | 8,000+ 企业、3,000+ 工厂、100 万+ 款、1,000 亿元+、全国 30%+ |
| S40 | [HKTDC 2026 珠宝双展](https://mediaroom.hktdc.com/en/pressrelease/detail/20936/) | 约 80,000 买家/150 国、4,000+ 展商；珠宝展 2,353 家/34 国 |
| S41 | [EN 1811 标准预览（REACH 镍限值）](https://cdn.standards.iteh.ai/sist-preview/65837/330b0535677a4ee8854b6e2b4abfb4e9/SIST-EN-1811-2023.pdf) | 0.5 µg/cm²/week；穿耳 0.2；EN 1811/EN 12472 |
| S42 | [CPSC/CPSIA 铅限值（Federal Register 2026-06）](https://www.govinfo.gov/content/pkg/FR-2026-06-24/html/2026-12695.htm)；[加州 DTSC 儿童饰品镉](https://dtsc.ca.gov/toxics-in-products/cadmium-in-childrens-jewelry/) | 儿童产品铅 ≤100 ppm；儿童饰品镉 ≤0.03% |
| S43 | [FTC 珠宝指南 16 CFR 23](https://www.govinfo.gov/content/pkg/CFR-2025-title16-vol1/pdf/CFR-2025-title16-vol1-sec23-4.pdf) | Gold Plated ≥0.5 µm/10K；Gold Filled ≥1/20 重量；Vermeil ≥2.5 µm |
| S44 | [新华社：中国包装业 2025 数据](https://www.news.cn/digital/20260616/fd11ae0ff9664d62b03fde30d743a027/c.html)；[中国包装联合会运行简报](http://www.cpta.org.cn/content/details102_11346.html) | 2025 规上 20,230 家、营收 20,546.27 亿元、利润 951.52 亿元；瓦楞 13 万+ 家、全球 35% |
| S45 | [EUR-Lex：PPWR (EU) 2025/40](https://eur-lex.europa.eu/legal-content/EN/LSU/?uri=CELEX:32025R0040) | 2025-02-11 生效、2026-08-12 适用；2030 分级、2038 更严 |
| S46 | [GB 4806.8-2022 标准信息](https://www.spc.org.cn/online/c3cd1ee88101cae9718747308376ea3e.html) | 2022-06-30 发布、2023-06-30 实施 |
| S47 | [Amazon Packaging FAQ（SIPP/SIOC）](https://www.amazon-packaging.com/faqs)；[ISTA Project 6-AMAZON](https://www.ista.org/docs/ISTA_Project_6-Amazon.com-SIOC_26-26_Overview.pdf) | SIPP 与 SIOC 标准一致；7 个站点；ISTA 6-AMAZON 测试 |
| S48 | [Wine-Searcher：About/Technology](https://www.wine-searcher.com/technology) | 5.2M MAU；1,870 万条酒款/价格数据；年 2.4 亿次搜索 |
| S49 | [Vivino About（2026）](https://www.vivino.com/about) | 7,770 万用户、2,040 万款酒（第三方转引） |
| S50 | [ProWein 2026 回顾](https://www.prowein.de/de/Media_News/Presse/ProWein_2026_best%C3%A4tigt_strategische_Neuausrichtung_Die_Branche_r%C3%BCckt_zusammen_und_blickt_nach_vorn) | 3,400 家展商/63 国、31,000 名买家/105 国 |
| S51 | [第 138 届广交会（广交会官网）](https://cief.cantonfair.org.cn/html/cantonfair/cn/exhibitor/2025-12/65316.shtml) | 223 国 31 万+ 境外采购商，+7.5% |
| S52 | [中药材天地网](https://www.zyctd.com/)；[药通网简介](https://www.yt1998.com/footerInfo--2--100100100100000477.html) | 天地网为中国中药协会信息中心；药通网用户 50 万+、年促成交易 200 亿元+ |
| S53 | [EUR-Lex：GPSR (EU) 2023/988](https://eur-lex.europa.eu/legal-content/EN/ALL/?uri=legissum%3A4670517) | 2024-12-13 适用 |
| S54 | [中国酒业协会：12987 工艺（贵州省政府问答）](https://gxt.guizhou.gov.cn/gzcy/changjainwenti/202502/t20250213_86891353.html) | 1 年周期、2 次投料、9 次蒸煮、8 次发酵、7 次取酒 |
| S55 | [中国—格鲁吉亚自贸协定生效（商务部）](https://sms.mofcom.gov.cn/yadlyfzoydqzmxdhz/art/2018/art_fafc7af1d2be46efb74f623225535ac1.html) | 2018-01-01 生效 |
| S56 | [Alibaba.com Seller Blog：Global B2B Influence（2026）](https://seller.alibaba.com/blogs/2026/global/b2b-ecommerce/alibaba-com-global-influence-guide-2026) | 4,000 万+ 注册买家、20 万+ 认证供应商、200+ 国家/地区 |

---

## 附录 B：术语表

| 术语 | 含义 |
| --- | --- |
| GEO / AEO | Generative Engine Optimization / Answer Engine Optimization：让内容被生成式搜索引用的做法 |
| Mention（提及） | AI 回答中提到品牌名，但不一定给链接 |
| Citation（引用） | AI 回答中给出本站 URL 作为来源 |
| Grounding | AI 回答前检索外部证据的过程 |
| Query fan-out | AI 把一个复杂问题拆成多个子查询分别检索（Google 官方用语） |
| Share of Voice | 在目标问题集中，品牌被提及/引用的份额 |
| Dark traffic | 无 referrer 的访问（App、隐私浏览器），常被记为 Direct |
| PDO / PGI | 受保护原产地名称 / 受保护地理标志 |
| COA | Certificate of Analysis，检测/成分分析证书 |
| SIPP / SIOC | Ships in Product Packaging / Ships in Own Container（亚马逊包装认证） |
| PPWR | Packaging and Packaging Waste Regulation（欧盟包装与包装废弃物法规） |

---

## 附录 C：内容模板

### C.1 Answer box（中文示例）

> **格鲁吉亚红酒是什么？**
> 格鲁吉亚红酒是用萨佩拉维（Saperavi）等本土葡萄酿造的葡萄酒，既有不锈钢罐发酵的果香型，也有陶罐 qvevri 发酵的琥珀色风格。2025 年格鲁吉亚出口葡萄酒 8,970 万升、2.679 亿美元，覆盖 71 个国家；中国是其第 9 大葡萄酒供应国。

### C.2 Answer box（英文示例）

> **What is Georgian wine?**
> Georgian wine is made from native grapes such as Saperavi and Rkatsiteli, in styles ranging from fresh stainless-steel wines to amber wines fermented in buried qvevri clay vessels. Georgia exported 89.7 million litres of wine in 2025 to 71 countries; China is its ninth-largest wine supplier market.

### C.3 Key facts 表（模板）

| Fact | Value | Scope | Source | Date |
| --- | --- | --- | --- | --- |
| Export volume | 89.7 million L | Georgia, all wine | National Wine Agency | 2025 |
| Export value | USD 267.91 million | Georgia, all wine | National Wine Agency | 2025 |
| PDO count | 30 | Georgia | Wines of Georgia | 2023-08 |
| Qvevri status | UNESCO ICH | Georgia | UNESCO | 2013-12 |
| China tariff | 0% | Georgian wine | China–Georgia FTA | 2018-01-01 |

### C.4 FAQ 写法（模板）

> **Q：格鲁吉亚红酒是甜的吗？**
> A：不全是。格鲁吉亚既有干型（残糖通常 ≤4 g/L），也有半甜/甜型（如 Kindzmarauli）。选购时看背标残糖或问供应商要 COA；不要只凭"格鲁吉亚"三个字判断甜度。

### C.5 对比表（模板）

| 维度 | 选项 A | 选项 B | 选项 C |
| --- | --- | --- | --- |
| 定义 |  |  |  |
| 关键指标 |  |  |  |
| 适用场景 |  |  |  |
| 成本/价格带 |  |  |  |
| 合规要求 |  |  |  |
| 常见误区 |  |  |  |

### C.6 Prompt 记录表（可直接复制到表格工具）

| 日期 | 助手 | 模式 | 语言 | 地区 | Prompt ID | Prompt | 提及(Y/N) | 引用(Y/N) | 引用 URL | 位置 | 准确性 | 竞品来源 | 备注 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |

---

## 附录 D：上线前检查清单

- [ ] 12 个产品页可访问，正文在 HTML 中（`curl` 可见关键事实）。
- [ ] 每页有 Answer box、key facts、规格表、对比表、8 个 FAQ、来源与更新日期。
- [ ] 中英页面 hreflang 成对，canonical 正确。
- [ ] `robots.txt` 放行 OAI-SearchBot/PerplexityBot/Googlebot/Bingbot/Bytespider。
- [ ] `sitemap.xml` 包含所有产品页与指南页。
- [ ] Organization/Product/FAQ/Breadcrumb 结构化数据与可见文本一致。
- [ ] 法人名、地址、邮箱、sameAs 全站一致；QQ 邮箱已替换。
- [ ] GA4（或等效）已接入，AI 引荐渠道组已配置。
- [ ] 每条产品线至少 2 个 T1/T2 站外档案可访问。
- [ ] 每条产品线至少 1 个第三方提及 URL。
- [ ] 基线 prompt 面板已跑完并归档。
- [ ] 错误引用/过期数据的修正流程已指定负责人。
