# 英文站新增「Our Story / Our Mission」区块（需求增补）

> 背景：用户要求英文站使用国内站深色品牌带（深蓝星空 + 金色光带 + 四列金色图标/文字 + 使命）的**背景与图片展示方式**（不复用其中的中文文案），突出：
> 1. 通丝路是**扎根中国、经验丰富、严格把控品质**的供应方；
> 2. 希望与**海外 B2B 公司建立长远、广泛的贸易合作**；
> 3. 把**宗旨**（以诚通途 · 利他致远 / Integrity Opens Doors · Shared Success Soars）突出出来。

## 1. 位置与结构

- 路由：`/en`（桌面 + 移动）；导航 **About Us → `/en#about`** 现在指向本区块。
- 位置：`Why Partner With Us`（id 改为 `why`）之后、`How We Work` 之前；`<section id="about">`。
- 组件：`components/en/story.tsx` + `components/en/story.module.css`；文案：`lib/en-content.ts` 的 `EN_STORY`；页面引入：`app/(en)/en/page.tsx`。
- 桌面结构（1413 内容宽居中，满宽背景）：
  - 左：eyebrow「OUR STORY · ROOTED IN CHINA」→ H2「Rooted in China. / Built for the long run.」→ 导语（China-based、rich on-the-ground experience、strict quality control、long-term, broad trade with B2B buyers worldwide、six categories, one trusted route）→ 金色主按钮「Start a partnership」（→ `/en/partner?intent=partner`）+ 文本链接「Explore our process」（→ `#process`）。
  - 右：玻璃使命卡「OUR MISSION」→ 金色书法「以诚通途 · 利他致远」→「Integrity Opens Doors · Shared Success Soars」→ 使命说明（trade built on sincerity, value shared for the long run）→「TONG SILU GROUP · SHANGHAI, CHINA」。
  - 下：四列（图标 + 标题 + 说明，竖向金色分隔线，复刻国内站「赋能」行的展示方式）：
    1. China-Rooted Expertise — Rich, hands-on sourcing know-how across China's manufacturing and agricultural heartlands.
    2. Strict Quality Control — Specification checks, traceable batches and inspection records at every step.
    3. Long-Term Partnership — Lasting relationships built on consistent supply, honest communication and shared growth.
    4. Broad B2B Trade — Six categories, flexible MOQ and OEM/ODM support — one team for your wider range.
- 桌面高度：**733px**（y 2346 → 3079）；页面总高由 3345 → **4078px**。
- 移动（≤720）：单列；head → 使命卡 → 四列逐行（图标在左、文字在右）；区块高 **1189px**（y 2051 → 3240），页面总高 3037 → **4226px**。
- 平板：≤1200 四列 → 2×2；≤1050 头部两列 → 单列；≤720 四列 → 单列。

## 2. 背景与素材（不复制参考图中的文字）

| 资产 | 来源 / 做法 |
| --- | --- |
| `public/images/en/story-bg.webp` / `story-bg@2x.webp` | 国内站深色品牌带同源原始底图（`public/images/deco/aurora.jpg`，1920×1045，星空 + 金色光带 + 山峦，**无文字/无卡片**）；1x WebP + 2x Lanczos/轻微锐化 WebP；满宽 `cover`，上覆深色渐变保证文字可读 |
| `public/images/en/story-mission-slogan.png` | 从英文页脚 lockup（`brand/en-footer-lockup.png`）裁出的金色书法「以诚通途 · 利他致远」（透明底），作为使命卡主视觉；alt 文本即中文宗旨 |
| `public/images/en/story-experience.png` `story-quality.png` `story-partnership.png` `story-reach.png` | 由原项目图标库的 pin / shield / handshake / globe 重新栅格化为 384×384 透明 PNG，浅金渐变描边，适配深色底 |
| 使命卡 / 按钮 / 分隔线 / 光晕 | 纯 CSS（玻璃卡、金边、渐隐分隔线、`en-btn--gold`）；无重型第三方库 |

> 参考图理解说明：用户消息中未附新图片；结合其最近一次发送的图片（国内站深色合作区「品牌赋能/技术赋能…」四列的局部截图）与本次文字，采用**同一套深蓝星空 + 金色光带 + 四列图标文字**的背景与展示方式重做英文站的品牌/使命区块。若用户指的是另一张图，可替换 `story-bg` 并微调色调/遮罩，组件结构不变。

## 3. 文案（英文，避免夸大/编造）

- 导语不写年份、规模、认证等具体数字/资质；仅使用需求明确给出的「China-based / rich experience / strict quality control / long-term, broad trade」与设计稿中已有表述（traceable origin, batch & inspection records、flexible MOQ）及规划表中的 OEM/ODM、六大品类。
- 使命：沿用中文宗旨「以诚通途 · 利他致远」；当前英文 tagline 采用其意译「Integrity Opens Doors · Shared Success Soars」（与站内移动品牌带一致）；说明句为其展开（sincerity / shared value / long run），不新增承诺。
- 文案差异提示：05 稿移动品牌带图上的原英文为「Connecting Markets. Delivering Value.」；当前实现按上述意译统一。若需严格按稿，改 `EN_BRAND_BAND.tagline` 与 `EN_STORY.missionTaglineLines` 两处即可；当前截图与文档均按当前实现。详见 [验收与测试记录.md](./验收与测试记录.md) §7。
- 无编造客户、案例、认证、数字。

## 4. 验证

- `npx tsc --noEmit` 通过；根 `npm run build` 通过（最终构建后复验）。
- `/en` 桌面 1413 / 移动 390：**0 console error、0 个 ≥400 请求、无横向溢出**；320–1920 宽度无横向溢出。
- 锚点：导航/页脚 About Us → `/en#about` 命中新区块；原 Why 区块 id 改为 `why`，无重复 id。
- 可访问性：`section[aria-labelledby="en-story-title"]`；使命卡 `aria-labelledby="en-mission-tagline"`；书法图 alt = 中文宗旨；四列图标为装饰性 `alt=""`；`reveal` 进场复用现有 IntersectionObserver 控制器。
- 截图：`docs/screenshots/en-story-1413.png`、`en-story-390.png`、`en-story-1024.png`；整页 `en-desktop-1413.png`、`en-mobile-390.png` 已更新。

## 5. 与 04 设计稿的关系

- 04 稿原有区块（nav、hero、6 品类、trust、Quality、Why、How、stats、CTA、footer）**全部保留**，位置基本不变；本区块为**按需求新增**（设计稿未包含），因此：
  - 桌面整页由 3345 → **4078px**（+733）；新增区块之外，原区块相对顺序不变（各区块整体下移 733px；footer 随之下移）。
  - 移动整页由 3037 → **4226px**（+1189）；原移动稿结构与区块保留。
- 如后续要回归“严格 04 稿”，只需从 `app/(en)/en/page.tsx` 移除 `<Story />`，并把 `components/en/sections.tsx` 中 Why 的 id 改回 `about`。
