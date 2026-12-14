# 通丝路 · 英文站（海外 B 站）设计稿测量规格

**来源**
- 桌面：`../04-海外B站-桌面端设计稿-v2.png` · **1413 × 3336** px · RGB · 1x 位图（截图级 AI 合成稿，无字体元数据）。
- 移动：`../05-海外B站-移动端设计稿-v2.png` · **1080 × 3838** px · RGB。
- 素材：`public/images/en/**`、`public/images/brand/en-*`、`public/fonts/en/**`（详见 `docs/en-assets-manifest.md`）。
- 方法：Pillow/NumPy 逐行/逐列扫描、边沿梯度检测、墨迹 bbox、颜色中位数取样；文字尺寸用放大裁片目测结合候选字体渲染比对。所有像素值均为设计稿绝对坐标（左上原点），未列单位者均为设计 px。
- 说明：设计稿是 AI 合成的位图，不同区块的字重/字号/基线略有漂移（例如 H1 三行的实际墨迹宽度并不符合任何单一字体的比例：501 / 524 / 292 px）。本规格给出**实测值**，并给出**实现推荐值**；实现时以推荐值为准，不要逐行硬凑稿面宽度。

---

## 0. 移动稿的缩放口径（重要）

设计稿名义尺寸 1080×3838。**按 3x→360 CSS 解读会导致不合理的小字号**：H1 大写高仅 39 design px（≈13 CSS）、正文墨高约 21 design px（≈7 CSS）、按钮高 63 design px（≈21 CSS）、header 90 design px（≈30 CSS）。而按 **2x→540 CSS** 解读则全部合理：H1 ≈27 CSS、正文 ≈14 CSS、按钮 ≈31–43 CSS、header ≈45 CSS、卡片边距 27 CSS、卡片宽 488 CSS。

**结论（已与 Lead 对齐）**：移动稿按 **2x → 540 CSS** 解读。资产按 native 导出（1080 宽 = 2x），显示尺寸 = 设计 px ÷ 2；页面宽度自适应 360–430 CSS，字级/控件按「可读固定字号」实现（见 §M）。下表移动部分同时给 `design px` 与 `CSS(/2)`。

---

## 1. 字体结论

**识别过程**：用 Google Fonts 的 Plus Jakarta Sans / Manrope / Inter / Montserrat / DM Sans / Figtree / Urbanist / Outfit 同文案渲染并与稿面放大裁片比对字形 + 字宽。
- 稿面 **不是 Montserrat**：同字号下宽约 10–15%（`Your Reliable B2B` 583 vs 稿面 501；`Worldwide` 361 vs 稿面 292 @62 px）。
- 稿面 H1 的字形（Y / R / a 双层 / g 单层 / B / 2）与 **Plus Jakarta Sans** 最接近，且宽度比 Montserrat 约窄 10%，正好修正 H1 换行与 nav 起点。
- 正文两行在 18 px 时：Manrope = 592 / 544 px，稿面 = 590 / 543 px，**几乎完全吻合**；Plus Jakarta Sans 也接近（597/545）。正文的 x-height 与字距观感以 Manrope 最自然。

**采用**
| 用途 | Family | 字重 | 说明 |
|---|---|---|---|
| Display（H1 / 区块标题 / 卡片标题 / 数字） | **Plus Jakarta Sans** | 700（H1、H2）；600（卡片标题、按钮可备用） | H1 62/64，H2 40/46（`Our Product Categories` 可用 38） |
| Body / UI（导航、正文、描述、按钮、表单） | **Manrope** | 400 / 500 / 600 / 700 | 正文 18/30；nav 16/500–600；按钮 17/600；卡片描述 14/22 |

**文件**（variable woff2，latin 子集，含 200–800 全字重，各约 24–27 KB）
- `public/fonts/en/plus-jakarta-sans-var.woff2`
- `public/fonts/en/manrope-var.woff2`

**建议 @font-face + CSS 变量**
```css
@font-face{font-family:"Plus Jakarta Sans";src:url("/fonts/en/plus-jakarta-sans-var.woff2") format("woff2");font-weight:200 800;font-style:normal;font-display:swap;}
@font-face{font-family:"Manrope";src:url("/fonts/en/manrope-var.woff2") format("woff2");font-weight:200 800;font-style:normal;font-display:swap;}
:root{
  --en-display:"Plus Jakarta Sans","Manrope",system-ui,sans-serif;
  --en-body:"Manrope","Plus Jakarta Sans",system-ui,sans-serif;
}
```
> 不要用 `next/font` 重复下载；上面两个 woff2 直接放 `public/fonts/en/`。许可：SIL Open Font License 1.1（Google Fonts）。

**推荐字号/行高（桌面）**
| 元素 | family/weight | size / line-height | letter-spacing | 颜色 |
|---|---|---|---|---|
| Hero eyebrow | Manrope 600 | 13 / 1.2（大写） | 2.2px | `#E7C48F` |
| Hero H1 | PJS 700 | 62 / 64（3 行） | -0.01em | `#FFFFFF` |
| Hero 正文 | Manrope 400 | 18 / 30 | 0 | `#E7C89F`（奶油金，不是纯白） |
| 按钮 | Manrope 600 | 17 / 1.2 | 0 | 主按钮 `#FFFFFF`；描边按钮 `#1B2A44` |
| Nav 链接 | Manrope 500 | 16 / 1.2 | 0.005em | `#272E57`（建议 `#1B2547`） |
| 区块 H2 | PJS 700 | 40 / 46 | -0.014em | `#0E1626` |
| 区块副标题 | Manrope 400 | 18 / 27 | 0 | `#6B6971` |
| 卡片标题 | PJS 700 | 22 / 1.3 | 0 | `#101B33` |
| 卡片描述 | Manrope 400 | 14 / 22 | 0 | `#6F6E74` |
| Trust 标签 | Manrope 500 | 16 / 1.3 | 0.005em | `#3B3A40` |
| Stats 标题 | PJS 600 | 18 / 1.3 | 0 | `#F2F1F4` |
| Stats 描述 | Manrope 400 | 14 / 20 | 0 | `#D4D6DE` |
| CTA H2 | PJS 700 | 40 / 46 | -0.014em | `#0D0E12` |

---

## 2. 桌面（1413 基准）

### 2.0 区块地图（实测绝对 y）
| # | 区块 | y top | y bottom | 高度 | 背景 |
|---|---|---|---|---|---|
| 0 | Nav | 0 | 87 | 88 | `#FCFCFC`（近白，1px 底部亮边） |
| 1 | Hero（深色） | 88 | 921 | 834 | 图 `hero-bg.webp`（1413×834，clean plate）＋深藏蓝 `#07162F` 兜底 |
| 2 | Categories + Trust strip | 922 | ~1668 | ~747 | `#F7F7F8`（上）/ `#F6F6F7`（trust 带，含地图水印 `trust-map-band.png`） |
| 3 | Quality You Can Trace | ~1669 | 2023 | ~355 | `#FBFAFA` |
| 4 | Why Partner With Us | 2024 | 2344 | 321 | `#EEEEF0`（浅灰，四角无圆角） |
| 5 | How We Work | 2345 | 2671 | 327 | `#FBFAFA` |
| 6 | Dark stats strip | 2672 | 2852 | 181 | 图 `stats-bg.webp` ＋ `#0A1E3C` ＋ 深色渐变遮罩 |
| 7 | Ready to Source CTA | 2853 | 3146 | 294 | 图 `cta-bg.webp`（麦穗＋纸箱，中心已补成奶油色 bokeh） |
| 8 | Footer | 3147 | 3335 | 189 | 图 `footer-bg.webp`（深藏蓝 `#0F223F` ~ `#12294A`） |

> 尺寸提示：1413 ≈ 1440 × 0.98125。若按 1440 网格实现，所有 px × 1.019；本规格保持 1413。内容主栏：left ≈ 96 / right ≈ 96（nav logo 100、按钮右缘 1300；hero 文案 96；品类卡片 94–1305；footer 71–1349）。页面中心 x = 706.5。

分隔：浅色区块之间无描边，仅背景色变化；CTA/深色区块为全宽矩形。

### 2.1 Nav（y 0–87，h 88）
- 背景 `#FCFCFC`；内容垂直居中。
- Logo lockup：bbox **x 100–320、y 15–69（220×54，实际墨迹含边距约 225×59）**；asset `brand/en-nav-logo.png`（3x，675×177，建议显示 h 54 / w auto）。地球 x 100–156（56×54），`TONG SILU` x 168–320（字高约 18，pitch 25–30），`GROUP` 字距展开 x 172–252，金色横线 x 262–318。
- 链接（墨迹 bbox，y 35–51，行内高 17，fs 16）：`Products 599–665`、`About Us 713–782`、`Quality 830–882`、`Process 931–988`、`Contact 1037–1096`。文字间隙 ≈ 47–48 px（CSS gap ≈ 44–46）；nav 链接簇中心 x≈850（非页面居中，偏右）。
- 按钮：**x 1145–1300、y 19–65 = 155×46，radius 23（pill）**，1.5px 金色描边 `#C8A96A`，文字 `Get a Quote`（Manrope 600，15–16px，`#A67C36`），文字墨迹 y 35–51。建议 `padding: 0 28px; height: 46px; border: 1.5px solid #C8A96A; border-radius: 999px; background: transparent; color: #9D712F`。
- 右侧距 113；nav 内容宽 1200。

### 2.2 Hero（y 88–921，h 834）
**背景**：`/images/en/hero-bg.webp`（1413×834）＋ `@2x`。已去除：全部文案、按钮、Sourcing Assistant 卡片及其阴影。
- clean-plate 处理：文案区（x 84–745、y 195–632）用拉普拉斯/调和填充（保留渐变、去字）；卡片区（x 802–1314、y 202–798）使用周边 art 镜像 + 水平边界插值混合 + 羽化（不含卡片白底）。**卡片区是合成补底**，建议 DOM 卡片严格按以下 bbox 覆盖；若某断点卡片尺寸不同，请让卡片落在大致同一区域，或加渐变遮罩。
- CSS：`background: #0A1A35 url(/images/en/hero-bg.webp) center/cover no-repeat;`（宽屏可 `cover`；≥1413 居中）。图片建议 `image-set`/`srcset` 用 1x/@2x。

**文案区（全部左对齐 x=96）**
| 元素 | bbox（x0,y0–x1,y1） | 说明 |
|---|---|---|
| Eyebrow `TECH-ASSISTED GLOBAL SOURCING` | 96,204 – 419,216 | 大写 13px/600，tracking ≈2.2px，色 `#E7C48F`；y 顶 204 |
| H1 line1 `Your Reliable B2B` | 96,250 – 597,295 | cap 高 44 → fs ≈62；行宽 501 |
| H1 line2 `Partner for Sourcing` | 99,318 – 623,372（含 g 降部） | 行宽 524（稿面偏窄）；行间距 68/64 |
| H1 line3 `Worldwide` | 96,382 – 387,424 | 行宽 292 |
| 正文 line1 | 97,459 – 687,478 | `Herbal ingredients, pet supplies, hardware, glassware, safety PPE and` 宽 590 |
| 正文 line2 | 97,489 – 640,508 | `machine tools — factory-direct, quality traceable, flexible MOQ.` 宽 543 |
| 主按钮 `Request a Quote →` | **95,562 – 319,617 = 224×55，r 27.5** | 金色渐变（左 `#E2C189` → 右 `#AB844B` / 高光顶部），白字 17/600，文字 bbox 127,583–289,599；带箭头 |
| 次按钮 `Browse Products →` | 文字 352,582 – 512,596（箭头到 ~522） | 无底、白色 500/600，16–17px；与主按钮间距 ≈33 |

> 稿面 H1 三行宽 501/524/292，PJS 700 @62 实际宽约 525/603/332 —— line1 非常接近，line2/3 略宽。建议 `max-width: 660px` 并显式 `<br>` 固定三行；不要因 line2 宽而缩小整段字号。若必须贴稿，可对 H1 设 `letter-spacing:-0.015em` 或 60px。

**Sourcing Assistant 卡片**（白色卡片，覆盖在 hero 右侧）
- **bbox：x 819–1297、y 212–766 → 479×554；圆角 ≈ 22–24；背景 `#FFFFFF`（卡片内近 `#FBFAFA`）；阴影：0 24px 48px rgba(6,18,40,.28) + 0 2px 6px rgba(6,18,40,.12)。**
- 卡片到 hero 顶 124、右缘距 116、底距 hero 底 155。
- 内边距：左 ~30（内容自 x≈849 起）、右 ~30（到 1267）、上 ~40（标题顶 250）。
- 顶部图标：金色地球+叶子，**bbox 856–909 × 254–310（约 54×56）**；asset `hero-assistant-icon.png`（290×305，5x，建议显示 ~54px）。
- 标题 `Sourcing Assistant`：x 928 起，y 250–268，fs ≈ 22，PJS 700，色 `#0B1530`。
- 副文案两行 `Tell us what you need. We'll match you / with the right products.`：x 928 起，y 282–315，fs ≈ 14，Manrope 400，色 `#6E6D74`，行高 ≈ 21。
- 搜索框：**x 849–1267、y 351–412 = 418×61，r ≈ 12**，填充 `#F1F1F2`（稿面近似 `#EEF0F4`），1px 边 `#E4E5E8`；左侧放大镜图标（~18px，色 `#2A2A2E`）在 x≈868–888，占位文字 `Category, specs, quantity, target market...`（x≈902 起，fs ≈ 15，`#6A6A70`）。
- 主按钮 `Match Products →`：**x 849–1267、y 434–491 = 418×57，r ≈ 28.5**；金色渐变 **左 `#E2C189` → 右 `#AB844B`**（中间约 `#C9A26A`），白字 17/600，箭头在文字右；阴影 0 8px 18px rgba(171,132,75,.28)。
- 快捷品类容器：**x 849–1267、y 520–694（约 418×174）**，白底/近白 `#FBFAFA`，1px 边 `#EAE8E6`，r ≈ 12，内部两行、行间分隔线 y≈596（1px `#EEEDEB`）；每行高 ≈ 75。
  - 行 1：图标 tile **x 865–923、y 533–589（59×57）** 浅绿 `#DCE7D8` r 12，深绿叶子；标题 `Herbal Ingredients`（x 949 起，y 542–558，fs 17–18，PJS 600/700，`#0B1530`）；副 `standardized specs available`（y 567–581，fs 13，`#6E6D74`）。
  - 行 2：图标 tile 同 x，y 619–677 浅蓝 `#DCE8F6` r 12，深蓝盾+勾；标题 `Safety & PPE`（y 628–644）；副 `certified options`（y 653–667）。
- 底部链接 `View more matching products ›`：x 873–1085、y 716–732，fs ≈ 15，色蓝 `#3D5C9A`（取稿面蓝调，建议 `#3B5B9A`），Manrope 600。
- 卡片内容右缘统一 1267；搜索/按钮/快捷容器同宽 418。

> 卡片交互（en-site 已实现）：搜索框 Enter/按钮 → 过滤/高亮品类；快捷行 → 滚动到对应品类；底部链接 → 展开全部/跳转 `#products`；不要把关联做成死链。

### 2.3 Our Product Categories（y 922 起）
- 标题 `Our Product Categories`：bbox **x 515–896、y 1006–1039**（宽 382；含 g 降部，cap 约 29 → fs ≈ 38–40，PJS 700，`#0E1626`，居中）。
- 副标题 `Six categories for global buyers`：x 586–826、y 1054–1071，fs ≈ 17–18，`#6B6971`，居中。
- 卡片网格：**3 列 × 2 行**；卡片 x：94–482 / 506–894 / 918–1306（宽 ≈388）；行 y：**1112–1269**（h 157）与 **1302–1458**（h 156）；gap ≈ 23–24（水平/垂直）；radius ≈ 20；背景 `#FCFCFB`，1px 边 `#F2F1F0`，阴影 `0 10px 24px rgba(10,22,45,.06)`。
- 卡片内：tile（左）**96×96，radius ≈ 18**，距卡左 ≈26、垂直居中（例如 tile1 x 121–215、y 1145–1240；中心与卡中心对齐）；文字区距 tile 右 ≈30（x≈250 起）。
  - 标题：x≈250、y≈1160–1185（fs ≈ 22，PJS 700，`#101B33`），最多两行（`Hardware & Building Materials`）。
  - 描述：x≈250、y≈1200–1228（fs ≈ 14，Manrope 400，`#6F6E74`），两行（如 `Traceable origin, / standardized specs`）。
  - 行内：标题与描述间隔 ≈10。
- 6 个 tile 颜色 / 图标（asset 为透明图标，**不含 tile 底色**；CSS 画 tile）：
| 品类 | 图标 asset | tile 底色 | 图标主色（取样） | 设计图标 bbox |
|---|---|---|---|---|
| Herbal Ingredients | `cat-herbal.png` | `#D5DCCE` | 深绿 `#2E5D2C`，叶脉更深 | 141,1163–194,1219（54×57） |
| Pet Supplies | `cat-pet.png` | `#F7EAD6` | 棕 `#7A4A27` | 559,1168–610,1215（52×48） |
| Hardware & Building Materials | `cat-hardware.png` | `#DDD7D3` | 深藏蓝 `#16294A` | 974,1169–1029,1216（56×48） |
| Glassware | `cat-glassware.png` | `#CEE3F6` | 深藏蓝 `#14274A` | 151,1350–183,1407（33×58） |
| Safety & PPE | `cat-safety.png` | `#D7E5F5` | 深藏蓝 `#16294A` | 561,1352–607,1407（47×56） |
| Machine Tools | `cat-machines.png` | `#D8D4D3` | 深藏蓝 `#16294A` | 976,1353–1030,1405（55×53） |
  - 图标在 tile 内居中，视觉尺寸约 54–58。asset 输出 4x（如 220×236），建议 CSS 显示宽度 ≈ 54–60px（`height:auto`）。tile 与图标颜色匹配时叶脉/砖缝的透明缝隙会露出 tile 色 —— 所以 tile 底色请用上表 HEX。

### 2.4 Trust strip（在 categories 区块下方，属浅色带）
- 区域：y ≈ 1490–1668；背景 `#F5F6F7`，上叠世界地图点阵 `trust-map-band.png`（1413×188，设计 y 1480–1668，**不透明 RGB PNG**，本身含 `#F6F6F8` 浅底与地图纹理，已抹除图标/文字；`background-size: cover; center`，作为整带背景图使用即可，不再需要额外的浅底）。
- 结构：一行三项，居中；项间 1px 竖线 `#D9D9DC`，高约 48，位于 x ≈ 491 与 871。
- 内容（icon + 文本，icon 高 ≈40，文本 fs ≈16）：
  | 项 | icon bbox | 文本 bbox | icon asset |
  |---|---|---|---|
  | Global Sourcing | 228,1584–261,1624（34×41） | 282,1585–413,1623 | `trust-sourcing.png` |
  | Quality You Can Trust | 563,1584–597,1624（35×41） | 618,1585–798,1623 | `trust-quality.png` |
  | Long-Term Partnership | 941,1584–979,1624（39×41） | 998,1585–1190,1623 | `trust-partnership.png` |
- 图标为金色线稿（约 `#B98A45` 到 `#D2AC6E` 渐变），透明底。en-site 按 38×38 显示；建议 `width:38px;height:38px;object-fit:contain`。文字 `#3B3A40`，图标-文字间距 ≈ 18–20；项间距 ≈ 100（含分隔线）。

### 2.5 Quality You Can Trace（y ~1669–2023，bg `#FBFAFA`）
- 标题 `Quality You Can Trace`：**x 488–922、y 1706–1747**（宽 435，fs ≈ 40，PJS 700，`#111826`，居中）。
- 副标题 `Origin, batch and inspection records available for every order`：x 432–980、y 1761–1781，fs ≈ 17–18，`#626065`，居中。
- 4 个金色圆形徽章（**整枚**）：直径约 **95–96**（提取框 104×100 → 输出 416×400，建议 CSS 100×100、`object-fit: contain`）。
  | 顺序 | 中心 x | y 范围 | asset | 含义 |
  |---|---|---|---|---|
  | Origin | 247 | 1814–1913 | `quality-origin.png` | 定位/经纬地球 |
  | Batch | 551 | 1814–1913 | `quality-batch.png` | 循环叶片 |
  | Inspection | 858 | 1814–1913 | `quality-inspection.png` | 盾+勾 |
  | Dispatch | 1164 | 1814–1913 | `quality-dispatch.png` | 纸箱+循环箭头 |
  - 徽章间距（中心距）≈ 304–310；视觉边距：左 200、右 1215。
- 连接线：水平细金线位于徽章中心高度 **y ≈ 1866**（1px 实色 `#C9AE82`，从 x≈294 到 1117，压在徽章后面）；3 个圆点位于相邻徽章中点 **x ≈ 399、707、1013，y ≈ 1866，直径 ≈ 9–10**（金色 `#C9A56B`，带一点高光/阴影）。用 CSS（伪元素）绘制，徽章 z-index 在上。
- 标签：标题 y 1932–1954（fs ≈ 22，PJS 700，`#1B191B`，居中于徽章）；描述 y 1962–1978（fs ≈ 14，Manrope 400，`#636167`）。标题/描述与徽章底间距 ≈ 19 / 50。

### 2.6 Why Partner With Us（y 2024–2344，bg `#EEEEF0`）
- 标题 `Why Partner With Us`：**x 524–887、y 2064–2099**（宽 364；fs ≈ 40，PJS 700，`#0C0D12`，居中）。
- 副标题 `A more transparent, efficient and reliable way to source.`：x 465–945、y 2112–2131，fs ≈ 17–18，`#5E5D60`。
- 4 张卡片：**y 2155–2310（h ≈155）**；x ≈ 66–374、392–690、710–1010、1030–1330（等分 4 列，gap ≈ 20；卡宽 ≈ 300–308）；radius ≈ 16；背景 `#FBFBFA`，阴影 `0 10px 22px rgba(10,22,45,.07)`。
- 卡片内：左侧米色圆底 **直径 ≈ 66–68**（圆心约 (126,2202)、(446,2202)、(770,2202)、(1094,2202)；米色 `#F5EBDF`），金色 glyph 约 33–38×44–48；右侧文字，标题 fs ≈ 20（PJS 700，`#201F20`，最多两行：`Fast, Accurate / Matching` 等），描述 fs ≈ 14，`#605F62`，行高 22，两行。标题 x ≈ 165 起，描述 x 同；卡内左 padding ≈ 24；图标-文字 gap ≈ 20。
- 图标 asset 为**纯金色 glyph 透明 PNG**（不含米色圆底）：
  | 顺序 | 标题 | 描述 | glyph bbox | asset |
  |---|---|---|---|---|
  | 1 | Fast, Accurate Matching | Al-assisted matching shortens your sourcing time | 110,2198–139,2242（30×45） | `why-matching.png`（闪电） |
  | 2 | Quality You Can Verify | Traceable origin, batch and inspection records | 432,2197–469,2241（38×45） | `why-verify.png`（盾+勾） |
  | 3 | Responsive, Well-documented | Standardized specs and clear replies | 755,2199–792,2240（38×42） | `why-documented.png`（文档+地球） |
  | 4 | Data-informed Sourcing | Trend insights to guide your mix | 1078,2198–1114,2239（37×42） | `why-data.png`（柱状图+上升箭头） |
  - 当前文件为 384×384（1:1 画布，Lead 统一重制）；建议 glyph 显示尺寸 ≈ 34–40px（高度 auto），放进 66×66 的米色圆底里。若 en-site 已按 40–48 显示，可微调。gold glyph 色约 `#B08447`（带高光）。

### 2.7 How We Work（y 2345–2671，bg `#FBFAFA`）
- 标题 `How We Work`：**x 588–825、y 2381–2409**（宽 238；fs ≈ 40，PJS 700，`#0C0D10`，居中）。
- 副标题 `From inquiry to delivery — a clear, collaborative process.`：x 486–929、y 2429–2446，fs ≈ 17–18，`#5A595E`。
- 5 个圆形插图：**直径 140**；圆心 x = **201 / 455 / 710 / 965 / 1220**，圆心 y = **2540**；y 2470–2610。asset `how-inquiry/sample/quotation/order/delivery.png`（圆形透明 PNG，423×423 @3x；建议 `width:140px;height:140px`）。
  - 内容：1 Inquiry（纸飞机+地球）、2 Sample（量杯+样品）、3 Quotation（报价单+计算器）、4 Order（写字板+勾）、5 Delivery（货车）。
  - 圆内已有细金环/浅色圆底；圆外是透明（可放在浅色背景上）。
- 箭头：相邻圆之间（除最后一个外），位于 y ≈ 2529–2551；x 约 296–330、551–585、806–840、1061–1095；细金线 + 箭头，颜色 `#C29A5C`；建议 CSS/SVG 画（`→`，线宽 1.5，长 ~36）。
- 标签：`1. Inquiry` … `5. Delivery`，y ≈ 2624–2640，居中对齐圆心，fs ≈ 17–18，Manrope 500/600，`#2A282A`（小编号/文字同色；数字与文字之间有 `1.` 前缀）。

### 2.8 Dark stats strip（y 2672–2852，h 181）
- 背景 `stats-bg.webp`（1413×181，港口/集装箱/城市天际线夜景，**已去除图标与文字**）+ 深色遮罩。稿面底色约 `#132741`（左）/`#1C3048`；实现可叠 `linear-gradient(90deg, rgba(7,22,48,.80), rgba(7,22,48,.55))`（en-site 已如此），保证白字对比。
- 内容：一行 4 组（icon 左 + 文字右），垂直居中（内容 y 2728–2792；icon 约 y 2728–2785）。
  | 组 | icon bbox | 文字 x | 标题 | 描述 |
  |---|---|---|---|---|
  | Quality Assured | 133,2728–179,2785（46×57） | 205–343 | y 2728–2744 | y ≈ 2756–2792，两行 |
  | Factory Direct | 443,2731–498,2780（55×49） | 518–645 | 同上 | 同上 |
  | Global Shipping | 750,2731–798,2780（48×49） | 819–958 | 同上 | 同上 |
  | Certified Products | 1057,2730–1099,2785（42×55） | 1122–1283 | 同上 | 同上 |
  - 标题 `Quality Assured` / `Factory Direct` / `Global Shipping` / `Certified Products`：约 18px，PJS 600，`#F2F1F4`。
  - 描述：`Consistent standards you can trust` / `Reliable sourcing at competitive terms` / `Delivering to markets worldwide` / `Compliant and documented quality`：约 14px/20，`#D4D6DE`。
  - 组间距：图标-文字约 24；组间约 100。图标 asset：`stats-quality.png`（奖章星带）、`stats-factory.png`（工厂）、`stats-shipping.png`（地球）、`stats-certified.png`（认证章+勾），白色线稿透明（384×384 输出，建议显示 44–52px）。

### 2.9 Ready to Source CTA（y 2853–3146，h 294）
- 背景：`cta-bg.webp`（1413×294；左小麦堆、右纸箱+地球标，中心为奶油色 bokeh，**文字/按钮/邮箱已去除**）。整体色调：左上奶油 `#F4ECE0`、中心 `#F6F2EC`、右下纸箱 `#8A5A33`。
- 标题 `Ready to Source with Us?`：**x 482–935、y 2899–2936**（宽 454；fs ≈ 40，PJS 700，`#0D0E12`，居中）。
- 副标题 `Share your category, specs and quantity for a tailored offer.`：x 459–957、y 2949–2968，fs ≈ 17–18，`#5D5B5F`，居中。
- 按钮（水平并排，居中；间距 ≈ 24）：
  - 主按钮 `Request a Quote`：**x 475–693、y ≈ 2995–3047（实测金面 2995–3047；含圆角视觉约 218×52–58），r 29**；金色渐变 `#E2C189 → #AB844B`，白字 17/600，带小图标（信封/箭头，稿面为文字+小图标）。
  - 次按钮 `Request a Sample`：**x 717–938、y 2995–3047（约 222×52–58），r 29**；白底 `rgba(255,255,255,.85)` + 1.5px 金边 `#C8A96A`，深色字 `#1B2A44` 17/600。
- 邮箱行：`zr757354552@qq.com · Global Inquiry`，x 555–859、y 3076–3093，fs ≈ 15，色 `#5A555A`，居中；邮箱可点击 `mailto:zr757354552@qq.com`。
- 卡片/按钮不要写成死链：`Request a Quote` → `/en/partner?intent=quote`；`Request a Sample` → `/en/partner?intent=sample`。

### 2.10 Footer（y 3147–3335，h 189）
- 背景：`footer-bg.webp`（1413×189；深藏蓝 + 右下柔光/地图弧线，**已去除 logo/导航文字**）；底色约 `#0F223F` → `#12294A`。
- 左侧 lockup（asset `brand/en-footer-lockup.png`，整块透明图，1476×417 @3x；设计 bbox 71–554 × 3183–3310，显示 ≈484×128）：
  - 地球：x 71–127、y 3183–3235（57×53，金色）。
  - `TONG SILU GROUP`：x 137–466、y 3183–3210（金渐变，字高约 28）；下方金色细线 x 137–466、y ≈ 3218–3220。
  - 中文 tagline `以诚通途 · 利他致远`：x 141–415、y 3245–3268（金色书法/宋体感，字高约 24）。**建议保留为图片**（不依赖网页中文字体）。
  - 公司名 `Shanghai Tong Silu International Trading Co., Ltd.`：x 73–554、y 3288–3310（奶油白，约 19px）。
  - en-site 用法：整块图 + `alt`/sr-only 文本；`width: 484px; height: auto`（或按容器缩放）。
- 右侧导航（y 3222–3241，fs ≈ 16，Manrope 500，色 `#E3E1E3`）：`Products 700–770`、`About Us 815–890`、`Quality 936–992`、`Process 1038–1098`、`Contact 1144–1206`、`Get a Quote 1251–1348`；项间距 ≈ 43–45（CSS gap ≈ 32–36，含字距）。`Get a Quote` 下方金色下划线 **x 1250–1349、y 3251–3253（2px，`#C8A96A`）**。
- 垂直：nav 基线对齐 lockup 中段（y 3222–3241，比 lockup 顶部低 39）。
- 链接 href：Products→`/en#products`，About Us→`/en#about`，Quality→`/en#quality`，Process→`/en#process`，Contact→`/en/partner`，Get a Quote→`/en/partner?intent=quote`。

---

## 3. 移动端（1080 设计 px；CSS = design ÷ 2；视口建议 360–430，内容最大 ≈ 480）

> 结构以移动稿为准：**移动稿多出 trust strip 4 项（Global Network / Quality Assured / Sustainable Sourcing / Long-Term Partnership）、品牌带 TONG SILU GROUP（map + 3 social）、船图横幅 Global Sourcing Built on Trust、How We Work 竖版（左侧 1–5 步 + 右侧木箱大图与手写体）、移动页脚（居中 logo + 下水港照片）**。桌面专属区块在移动端隐藏；移动专属在桌面隐藏。

### M.0 移动区块地图（design px / CSS）
| # | 区块 | y（design） | 高度（design） | CSS 高度 | 背景 |
|---|---|---|---|---|---|
| 0 | Header | 0–89 | 90 | 45 | `#FCFCFC` |
| 1 | Hero | 90–729 | 640 | 320 | `m-hero-bg.webp`（1080×640） |
| — | Sourcing Assistant 卡片（跨 hero/浅色） | 590–1010 | 421 | ~210 | `#FFFFFF` 卡（DOM），b 590 覆盖 hero 下段 |
| 2 | Categories（含 3 行卡） | 730–1600 | — | — | `#F8F8F9` |
| 3 | Trust strip 4 项 | 1560–1745 | — | — | `#F7F6F7`（带底纹/分隔线） |
| 4 | Brand band | 1755–1918 | 164 | 82 | `m-brand-map.png`（浅底+地图水印） |
| 5 | Ship banner | 1919–2152 | 234 | 117 | `m-ship-banner.webp`（1080×234） |
| 6 | Quality 2×2 | 2153–~2470 | — | — | `#FBFAFA` |
| 7 | Why 2×2 | ~2475–2740 | — | — | `#EFEFF1` |
| 8 | How We Work（竖版） | ~2740–3111 | — | — | `#FBFAFA` |
| 9 | Stats strip（2×2） | 3112–3248 | 137 | 68.5 | `#0F2440`（深色） |
| 10 | Ready to Source CTA | 3249–3509 | 261 | 130.5 | `#FCFCFC`（浅色，无麦穗图） |
| 11 | Footer | 3510–3837 | 328 | 164 | `m-footer-bg.webp`（1080×328，含底部港口照片；已去 logo/导航/手写标语） |

### M.1 Header（y 0–89，h 90 → CSS 45）
- 白底；左侧 `TONG SILU GROUP` 单行 lockup：墨迹 bbox **x 43–360、y 28–59（317×31 → CSS ≈ 158×16）**；asset `brand/en-nav-logo-mobile.png`（644×70 @2x，建议显示高 ≈ 17–18 / 宽 auto，或按设计宽 158）。地球图标嵌在 T 后（x ≈ 43–95），`TONG SILU GROUP` 一行，深藏蓝。
- 右侧：汉堡（三条横线，x 922–955，y 29–58 → CSS ≈ 17×15）与搜索放大镜（x 1001–1032，y 30–58 → CSS 16×14）；颜色深藏蓝；两图标间距 ≈ 46 design / 23 CSS；右边距 ≈ 24 CSS（x 1032 → 距边 48 design）。
- 无桌面 nav 链接/CTA；移动端菜单展开时再放链接。

### M.2 Hero（y 90–729 → CSS 320；背景 m-hero-bg）
- 背景 art：右侧大地球 + 金色光轨；`background-size: cover; background-position: 65% center`（横屏/宽视口注意地球在右）。clean plate 已去文本、按钮、卡片顶部、卡片阴影。
- 文案（左对齐 x ≈ 59 design / 29.5 CSS；顶 148）：
  | 元素 | design bbox | CSS 推荐 |
  |---|---|---|
  | Eyebrow | 59–489 × 150–164 | 11–12px / 600，tracking 2px，`#E7C48F` |
  | H1 line1 `Your Reliable B2B Partner` | 58–688 × 193–232 | **26–28px / 30**，PJS 700，白 |
  | H1 line2 `for Sourcing Worldwide` | 58–632 × 250–300 | 同上 |
  | 正文 3 行 | x 61–599，y 321–401（行距 30 design） | 14px / 20，cream `#E7C89F` |
  | 按钮 `Request a Quote →` | x 59–357、y 433–495（298×63 → CSS 149×31；实现建议 44–48 高） | 金色渐变 pill，白字 13–14/600 |
  | `Browse Products →` | x 59–~390、y 517–545，带下划线 | 13px/600 白，下划线 |
- **Sourcing Assistant 卡片**（DOM）：bbox **x 53–1028、y 590–1010（975×421 design → CSS 488×210），radius ≈ 40 design / 20 CSS**；白底，阴影 `0 18px 36px rgba(8,20,44,.22)`；左右边距 26.5 CSS；与 hero 重叠。
  - 卡片标题 `Sourcing Assistant ✨`（含 sparkle 图标；不看小地球图标），y ≈ 625–650（fs ≈ 15–16 CSS），PJS 700；移动端没有顶部地球图标、没有副文案（与桌面不同）。
  - 搜索框：x ≈ 89–999、y ≈ 681–755（design）→ CSS ≈ 455×37，r ≈ 8；`#F1F1F2`；占位同桌面。
  - 主按钮 `Match Products`：x ≈ 89–999、y ≈ 790–846（design）→ CSS ≈ 455×28（建议 44–48 高），金色渐变。
  - 快捷两行：行 1 `Herbal Ingredients — standardized specs`（绿色叶 icon 无 tile，x≈150? 起），行 2 `Safety & PPE — certified options`（盾图标）；每行右侧有 `>`；行高约 40 CSS；分隔线 1px。
  - 无底部 `View more matching products`（移动稿省略；可保留为可选行为）。
- 快捷行 / 搜索行为同桌面（过滤品类或跳转）。

### M.3 Categories（3 行 × 2 列）
- 标题 `Our Product Categories`：**x 372–707、y 1062–1091**（CSS ≈ 24–26px，PJS 700，居中）；无副标题（移动稿省略）。
- 网格 2 列：左右边距 ≈ 26 CSS（x 53 起）；列 gap ≈ 16 design（8 CSS）？—— 卡片 x：左列 53–518、右列 540–1005（宽 465 design / 232 CSS）；半径 ≈ 24 design / 12 CSS。
- 行 y（design）：**1118–1247、1265–1384、1402–1518**（高 ≈ 120–129 design / 60–64 CSS），间隙 ≈ 18 design / 9 CSS。
- 卡片内：左图标（无 tile 底色/或很淡；移动稿图标直接放在白卡上——绿/棕/藏蓝等，约 100–120 design / 50–60 CSS 高），文字在右：标题 fs ≈ 14–15 CSS（PJS 700），描述 fs ≈ 9.5–10 CSS（Manrope 400，灰）。图标 asset 可复用桌面 `cat-*.png`（透明），移动稿可视尺寸约 44–56 CSS 高；或按 en-site 现有实现缩小。
  - 文案（移动稿与桌面一致）：Herbal Ingredients / Traceable origin, standardized specs；Pet Supplies / Quality goods, reliable supply；Hardware & Building Materials / Durable, construction-grade；Glassware / Clear, crafted glass products；Safety & PPE / Protective gear, certified；Machine Tools / Reliable industrial equipment。
  - 顺序（移动 2 列）：Herbal, Pet / Hardware, Glassware / Safety, Machine Tools。

### M.4 Trust strip（4 项，design y ≈ 1560–1745）
- 背景 `#F7F6F7`，顶部有地图水印过渡；一行 4 项，由 1px 竖线（`#E3E3E5`）分隔（3 条竖线，高约 70 design）。
- 每项：深色线稿图标（约 65–70 design 高 → CSS 32–35；asset `m-trust-network/quality/sourcing/partnership.png`，384×384，建议 32–36px）上方/或左；标题 y 1663–1680（fs ≈ 10–11 CSS，PJS 600，`#1C2A44`），描述 y 1691–1707（fs ≈ 8 CSS，`#6F6E74`）；图标 y ≈ 1601–1645（居中于项）。
  - 项 1 `Global Network / Trusted worldwide`（地球）；项 2 `Quality Assured / Certified standards`（盾+勾）；项 3 `Sustainable Sourcing / Better tomorrow`（叶）；项 4 `Long-Term Partnership / Grow together`（人群）。
  - 布局：图标在上、两行文字在下、整项居中；4 等分（每项宽 ≈ 270 design / 135 CSS）。
  - 说明：移动 trust 的 4 项与桌面 3 项**不是同一组**；桌面 trust 用 `trust-*`，移动用 `m-trust-*`。

### M.5 Brand band（y 1755–1918 → CSS ≈ 82 高）
- 背景 `m-brand-map.png`（1080×164，浅灰底 `#F5F4F5` + 世界地图水印，透明 PNG；`background-size: cover; center`）。上/下与邻区有细微底色差（`#F5F4F5` vs `#F8F8F9`）。
- 左：`TONG SILU GROUP` 单行 logo（地球嵌 T 后；asset 同 `en-nav-logo-mobile.png`，设计 x 43–360、y 1816–1841 → CSS ≈ 158×13），下 tagline（设计图原文为 `Connecting Markets. Delivering Value.`；当前实现采用「以诚通途 · 利他致远」的英文意译 `Integrity Opens Doors. Shared Success Soars.`，详见 [验收与测试记录.md](./验收与测试记录.md) §7；x ≈ 43–290、y 1855–1870；fs ≈ 8–9 CSS，`#6F7785`）。
- 右：3 个社交图标（深藏蓝）：LinkedIn x 852–887、Instagram 922–956、YouTube 989–1028，y 1825–1860（约 35×35 design → CSS ≈ 17×17）；间距 ≈ 12 CSS。assets `m-social-linkedin/instagram/youtube.png`（透明，6x；建议 14–18px；链接到各自平台）。
- 该带无其它导航。

### M.6 Ship banner（y 1919–2152 → CSS 117；h 234 design）
- 背景 `m-ship-banner.webp`（1080×234，货轮+港口照片，左侧深色渐变遮罩保留，**文字已去除**）。CSS 可再叠 `linear-gradient(90deg, rgba(4,14,32,.78), rgba(4,14,32,0) 72%)` 增强文字对比（en-site 已加）。
- 文案（左对齐 x ≈ 175 design / 87 CSS；白）：
  - `Global Sourcing` y 1974–2006、`Built on Trust` y 2016–2046（fs ≈ 24–26 CSS / 700，PJS，两行）。
  - `A MORE CONNECTED SUPPLY CHAIN` y ≈ 2060–2074（大写 9–10 CSS，tracking ≈ 1.5px，`#E7C48F`）。
  - 短金线 y ≈ 2092（x 175–270，1.5px `#C8A96A`）。
  - `Reliable Suppliers. Responsible Trade.` / `A Brighter Tomorrow.` y ≈ 2110–2145（两行，9–10 CSS，`#D9DCE4`）。
- 无按钮/链接；整块为装饰性 banner（可视为 About/brand 信任区）。

### M.7 Quality You Can Trace（2×2）
- 标题 `Quality You Can Trace`：x 426–651、y 2183–2204（CSS fs ≈ 21–22，PJS 700，居中）；副标题 y 2220–2231（`Origin, batch and inspection records available for every order`，fs ≈ 8–9 CSS，灰，居中）。
- 2×2 白卡：行 y ≈ **2248–2339、2366–2460**（卡高 ≈ 90 design / 45 CSS；gap ≈ 26 design / 13 CSS），列：左 53–518 / 右 540–1005（同 categories），卡片 r ≈ 20 design / 10 CSS，阴影轻。
- 每卡：顶部小圆形金徽章（直径 ≈ 50 design / 25 CSS；复用 `quality-*.png` 整枚缩显）居中；标题（`Origin` / `Batch` / `Inspection` / `Dispatch`）fs ≈ 9–10 CSS PJS 600；描述（`Source and region` / `Batch tracking` / `Quality records` / `Packing and shipping`）fs ≈ 7.5–8 CSS `#6F6E74`。**无连接线与圆点**（移动稿省略，改为独立卡片）。
- 顺序：Origin, Batch / Inspection, Dispatch。

### M.8 Why Partner With Us（2×2）
- 标题 `Why Partner With Us`：x 432–646、y 2491–2512（fs ≈ 21–22 CSS，PJS 700，居中）；副标题 `More than sourcing — a trusted partner for long-term growth.`（注意：移动副标题与桌面不同）y 2525–2535，fs ≈ 8–9 CSS；背景 `#EFEFF1`。
- 2×2 白卡：y ≈ **2553–2643、2653–2713**（高约 90 design / 45 CSS；gap ≈ 10 design）；列同上去 2 列；卡 r ≈ 16 design。
- 每卡：金色 glyph（无米色圆底？移动稿为小金色图标，约 22–26 design / 12 CSS；复用 `why-*.png` 缩小）居中；标题 fs ≈ 9 CSS PJS 600；描述 fs ≈ 7.5 CSS 灰。文案：
  - `Fast, Accurate Matching / AI-assisted matching saves sourcing time`（移动稿为 saves，桌面为 shortens）
  - `Quality You Can Verify / Traceable origin and inspection records`
  - `Responsive, Well-documented / Standardized specs and clear replies`
  - `Data-informed Sourcing / Trend insights for your mix`
- 顺序：匹配 / 验证 / 文档 / 数据；2×2 与桌面 4 列对应。

### M.9 How We Work（竖版）
- 标题 `How We Work`：x 468–610、y ≈ 2788–2804（CSS fs ≈ 21–22，PJS 700，居中）；副标题 `A clear, collaborative process from inquiry to delivery.` y ≈ 2813–2828（fs ≈ 8–9 CSS，灰，居中）。**副标题与桌面不同**。
- 左列 1–5 步纵向 stepper（x ≈ 250–520 design / 125–260 CSS）：
  - 每步：金色数字圆（直径 ≈ 30 design / 15 CSS；实心金 `#D5B176`，白数字）+ 竖向连接线（1px 浅金），右侧标题（`Inquiry / Sample / Quotation / Order / Delivery`，约 10 CSS，PJS 600，深色）+ 描述（约 7–8 CSS，灰）：
    1. Inquiry — `Share your product needs and specifications`
    2. Sample — `Validate quality with custom samples`
    3. Quotation — `Receive a detailed and competitive quote`
    4. Order — `Confirm and we begin production`
    5. Delivery — `Quality inspection and global shipping`
  - 步纵向间距 ≈ 48–52 design（24–26 CSS）；无横向箭头。
- 右侧大图 `m-how-art.png`（**580×324，native 2x；建议显示宽 290 CSS × 162**）：木箱香料 + 碗 + 绿叶 + 圆形柔边照片 + 手写体 `From Global Origins to Your Door` + 手绘箭头。**手写体已合并在图内**（不另用字体）。白色背景，放在浅色底上；如底色不同可用 `mix-blend-mode: multiply`。设计 bbox 约 x 500–1080、y 2786–3110（图片）→ CSS 位置右侧；与左侧 stepper 并排/略重叠（图在右，宽约 290 CSS，右贴边）。
  - 备选：若 360 宽视口放不下并排，可将 stepper 置于上方、图置于下方（图满宽 100%，max-width 290–320）。

### M.10 Dark stats strip（6.11；y 3112–3248，h 137 design → CSS ≈ 68.5）
- 背景：深藏蓝 `#0F2440`（移动稿无港口照片，纯深色/微渐变；可与桌面共用 `stats-bg` 的深色版本或纯色）。
- 2×2 布局：两列两行；每项 = 白色线稿图标（约 40 design / 20 CSS；复用 `stats-*.png`）+ 文字（标题约 10 CSS PJS 600 白 + 描述？移动稿只显示标题，无描述）。四项：`Quality Assured`、`Factory Direct`、`Global Shipping`、`Certified Products`。
  - 位置（design）：行 1 图标/文字 y ≈ 3130–3160，行 2 y ≈ 3190–3220；左列 x ≈ 250–500、右列 x ≈ 600–850；每项图标与文字并排（图标在左，文字在右）。
  - 无分隔线；行间距紧凑。截图见 `docs/screenshots/`（若已保存）。

### M.11 Ready to Source with Us?（y 3249–3509 → CSS 130.5）
- 背景 `#FCFCFC`（纯浅色；移动稿无麦穗/纸箱背景）。
- 标题 `Ready to Source with Us?`：x 402–681、y 3279–3301（fs ≈ 21–22 CSS，PJS 700，`#0D0E12`，居中）。
- 副标题 `Share category, specs and quantity for a tailored offer.`（移动稿文案比桌面略短：`Share category, specs and quantity for a tailored offer.`）y ≈ 3323–3338，fs ≈ 8–9 CSS，`#5D5B5F`，居中。
- 按钮（全宽单列，居中）：
  - `Request a Quote`（金渐变 pill，带信封/箭头小图标）：x ≈ 270–810、y ≈ 3370–3410（design 约 540×40，CSS 270×20 → 实现建议高 44–48 CSS、宽 min(100%-36px, 300px)）。
  - `Request a Sample`（白底+金边 pill，带盒/勾小图标）：x ≈ 270–810、y ≈ 3425–3465；在金色按钮下方，间距 ≈ 12 CSS。
  - 邮箱 `zr757354552@qq.com · Global Inquiry`（前有小信封）：y ≈ 3480–3495，fs ≈ 8–9 CSS，居中。
- 链接同桌面（quote/sample/mailto）。

### M.12 Footer（y 3510–3837，h 328 design → CSS 164）
- 背景 `m-footer-bg.webp`（1080×328）：上部深藏蓝（含地图/暗纹），**底部约 y 3780–3837 是港口/货轮照片**。已去除：logo lockup、tagline、公司名、导航链接，**以及手写标语**（设计稿中该标语位于 y 3708–3771；因实际页脚高度/导航位置与稿面不同，烘焙在背景里会与 DOM 导航重叠，故拆出）。
- 手写标语 `Good Products / Brighter Business / A More Connected World` + 小地球：单独提供 `m-footer-slogan.png`（374×140，透明，设计 bbox 约 446–632 × 3705–3774）。**可选**：如需还原稿面，可在导航下方、港口照片上方放该图（建议宽 100–150 CSS）；若页脚高度不足则省略。当前 en-site footer 未引用该可选素材。
- 内容（全部居中）：
  - Lockup：`brand/en-footer-lockup-mobile.png`（1040×228 @2x；设计 bbox 400–683、y 3536–3635；**建议显示宽 260 CSS**，即设计 520 的一半；白色/金色版本：白色地球+叶子、`TONG SILU`、`GROUP`、中文 tagline 两侧短横、公司名）。
    - 设计布局：地球+`TONG SILU / GROUP` 在 y 3536–3586；中文 `以诚通途 · 利他致远`（两侧短金线）y 3598–3610；`Shanghai Tong Silu International Trading Co., Ltd.` y 3623–3635。
  - 导航：一行 6 项（`Products About Us Quality Process Contact Get a Quote`），x 309–775、y 3671–3682（fs ≈ 6–7 CSS；实现建议 11–12 CSS / 500，白 `#E3E1E3`；间距 ≈ 18–20）；`Get a Quote` 可带金色下划线。
  - 手写标语 `Good Products / Brighter Business / A More Connected World` + 小地球（设计约 x 446–632、y 3705–3774）：已**从 `m-footer-bg.webp` 中去除**，另出可选素材 `m-footer-slogan.png`；如需要可在导航与港口图之间放置（建议宽 100–150 CSS），否则省略。
  - 底部港口照片上的无文字。
  - 说明：en-site 可继续在 footer DOM 叠加 logo/nav，背景图作为 `::before` cover；`background-position: center bottom`。

### M.13 移动端断点/响应式建议
- 断点：`≤ 720px` 使用移动结构与移动素材；`> 720px` 使用桌面结构；中间档（721–1100）建议仍用桌面布局但缩小字体/隐藏部分装饰（en-site 自行决定）。
- 移动视口 360–430：内容左右安全边距 18–22px；卡片 2 列；hero 文字与卡片堆叠；不要横向溢出。
- 由于移动稿按 2x→540 解读，**移动端推荐字级**（可读固定字号，而非机械 /2）：
  - H1 26–30px / 1.12；H2 22–26px；正文 14–15px / 1.55；按钮 14px / 高 44–48；卡片标题 14–15；卡片描述 11–12；trust/stats 标题 10–11；页脚链接 11–12。
  - 对应 en-site 已采用的「B 方案（可读固定字号）」：以稿面比例为准、字号取整到可读值。设计 px 值仅作位置/比例参考。
- 移动 `m-hero-bg` 宽 1080（2x of 540）；在 390 视口下背景 cover 会裁掉右/左侧，注意 `background-position ≈ 65% center` 保留地球；如内容高于背景，背景图可用 `cover` 或底部叠纯色 `#0A1A35` 兜底。
- 移动端卡片（Sourcing Assistant）在 DOM 中叠加于 hero 之上；其区域在 `m-hero-bg` 中已抹除并向下延伸到 730。
- 移动 `m-how-art` 若与文字并排：宽 ≈ 45–50% 视口（建议 150–180 CSS，最大 290）；窄屏可换行为图在下、满宽 290。

---

## 4. 颜色令牌（建议）
| Token | HEX | 用途 |
|---|---|---|
| `--navy-900` | `#07162F` | hero 兜底、深色底 |
| `--navy-800` | `#0E1E3C` / `#0F223F` | footer / stats 深底 |
| `--navy-700` | `#16294A` | 图标深蓝、标题墨色 |
| `--ink-900` | `#0D0E12` / `#0E1626` | 标题（稿面近黑） |
| `--ink-700` | `#1B2547` | nav 链接 |
| `--muted` | `#6B6971` | 副标题/描述 |
| `--muted-2` | `#605F62` | 卡片描述 |
| `--gold-300` | `#E7C48F` | eyebrow / 浅金 |
| `--gold-400` | `#D2AC6E` | 线条/装饰 |
| `--gold-500` | `#C8A96A` | 按钮描边、下划线、分隔 |
| `--gold-600` | `#AB844B` | 金色渐变右端、深金 |
| `--cream` | `#F5EBDF` | why 图标圆底 |
| `--hero-body` | `#E7C89F` | hero 正文奶油金 |
| `--bg-light` | `#F7F7F8` / `#FBFAFA` | 浅色区背景 |
| `--bg-grey` | `#EEEEF0` | Why 区背景 |
| 主按钮渐变 | `linear-gradient(90deg,#E2C189,#AB844B)`（亮面可加 `#EACB95` 高光） | quote / CTA / match |
| 卡片白 | `#FCFCFB` / `#FFFFFF` | 卡片 |
| 卡片边/阴影 | `#F2F1F0`；`0 10px 24px rgba(10,22,45,.06)` | 浅色卡 |

## 5. 素材/实现注意
- 所有图片引用路径见 `docs/en-assets-manifest.md`；缺失时先占位再替换。
- 字体用 `public/fonts/en/*.woff2` + CSS 变量（§1）；不要用 Montserrat 作为 EN 主字体。
- Hero 的 clean plate 卡片区为合成补底；DOM 卡片需按 §2.2 bbox（819–1297 × 212–766）覆盖；在非 1413 宽度下用容器定位卡片（右对齐、固定宽 ~478、上边距 124）即可保持覆盖。
- 圆角/阴影以设计近似值为准（AI 稿阴影不可精确测量）。
- 图标均为透明 PNG（白色/金色线稿或彩色），可直接叠在对应底色上；tile 底色按 §2.3 表用 CSS。
- 移动端额外区块的文案与桌面差异已在 §M 标出（副标题、Why 描述、How 副标题、CTA 副标题）。
- 移动稿的 `How We Work` 大图（`m-how-art.png`）内烘焙了手写体；页脚手写标语已拆为可选 `m-footer-slogan.png`。两者都不要用字体复刻。

## 6. 已知偏差/不确定项
1. 稿面是 AI 合成稿，字体非单一真实字体：H1 三行宽、各区块标题字号互不自洽（如 `Our Product Categories` 比 `Quality You Can Trace` 偏窄）。已选 Plus Jakarta Sans + Manrope 做最接近且比例最合理的组合，建议按 §1 推荐值实现，不逐行硬凑。
2. 徽章/圆图尺寸在 95–100 与 140 之间浮动；`quality-*.png` 提取框为 104×100（输出 416×400），`how-*.png` 为 141×141 设计直径（输出 423×423）；en-site 按 100×100 / 140×140 显示即可（`object-fit: contain`）。
3. Hero clean plate 的卡片区为镜像/平滑合成，细看是柔和渐变，不是原始隐藏 art；DOM 卡片应覆盖该区域。文案区为调和填充，星点细节是周边 art 的自然延续。
4. `stats-bg.webp` 图标/文字区已用周边照片平滑填补，细节略糊；en-site 已叠深色渐变遮罩，正常观感无碍。
5. 移动稿的区块 y 为按像素扫描/裁片推断，±8 design px；以 en-site 实测的排版为准（移动端按 B 方案固定字号后总高度会与稿面有差异）。
6. 移动稿部分小字号（如 6–8px CSS）仅为比例参考，不建议按此实现；请使用 §M.13 推荐的最小可读字号。
7. 颜色为稿面像素取样（AI 稿 1–2 级噪点/压缩误差），已在 §4 归一为推荐令牌；文字取样可能混入邻近元素，以推荐值为准。

---

## 附：04/05 稿之外的需求增补（Our Story / Our Mission）

后续需求要求在英文站使用国内站深色品牌带的背景与图片展示方式（深蓝星空 + 金色光带 + 四列金色图标/文字 + 使命），突出「扎根中国、经验丰富、严控品质」「与海外 B2B 的长远广泛贸易」与宗旨。该区块不在 04/05 设计稿中，为**新增**：

- 位置：`Why Partner With Us` 之后、`How We Work` 之前（`id="about"`；原 Why 的 id 改为 `why`，导航 About Us 指向新块）。
- 背景：`public/images/en/story-bg.webp` / `story-bg@2x.webp`，来自国内站同源原始底图 `public/images/deco/aurora.jpg`（无文字、无卡片）。
- 素材/文案/尺寸/响应式/验收细节：见 [en-story-section.md](./en-story-section.md)。
- 对 04 稿的影响：原区块全部保留；桌面整页 3345 → 4078px（+733px）；移动按 B 方案整页 3037 → 4226px（+1189px）。原区块自身坐标误差不变（≤2px）。
