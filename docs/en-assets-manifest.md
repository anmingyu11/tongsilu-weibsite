# 通丝路 · 英文站素材清单（Manifest）

**来源**
- 桌面：`../04-海外B站-桌面端设计稿-v2.png`（1413×3336，1x）
- 移动：`../05-海外B站-移动端设计稿-v2.png`（1080×3838，按 **2x → 540 CSS** 解读）
- 输出根目录：`public/images/en/`、`public/images/brand/`、`public/fonts/en/`
- 坐标均为设计稿绝对 px（左上原点）；「设计尺寸」= 设计稿上的 bbox；「输出尺寸」= 实际文件像素；「建议 CSS」= 推荐显示尺寸（@1x 基准）。
- 透明 = 是否带 alpha 通道。`@2x` 表示同一素材的 2 倍像素版本（如需可自行用现文件生成/使用）。
- 临时脚本与中间产物：`/tmp/en-assets/`（`util.py`, `extract_a.py`, `fix_bg.py`, `view/` 检查图）。**不要提交 /tmp**。

> 命名与 en-site 代码一致（已核对 `components/en/**`、`lib/en-content.ts`）。

## 1. 品牌 / Logo（`public/images/brand/`）

| 文件 | 用途 | 原始设计坐标 | 设计像素 | 输出像素 | 建议 CSS | 透明 | 备注 |
|---|---|---|---|---|---|---|---|
| `en-nav-logo.png` | 桌面 nav 透明 lockup（地球 + TONG SILU + GROUP + 金线） | 98–322 × 13–71（墨迹 100–320 × 15–69） | 225×59 | **675×177**（3x） | height 54px，width auto（≈220） | 是 | 白底去色（color-to-alpha）；适合白/浅底。白底上与稿面 1:1 复合一致。 |
| `en-nav-logo-mobile.png` | 移动 header / 品牌带 logo（单行 TONG SILU GROUP + 地球） | 41–365 × 27–61（墨迹 43–360 × 28–59） | 317×31 | **644×70**（2x） | 高 ≈17–18px（或宽 158px） | 是 | 白底去色；移动稿按 2x → CSS 158×15.5。 |
| `en-footer-lockup.png` | 桌面页脚左侧整块（地球 + TONG SILU GROUP + 金线 + 中文 tagline + 公司名） | 66–560 × 3177–3316（墨迹 71–554 × 3183–3310） | 490×134 | **1476×417**（3x） | width 484px，height auto（≈128 高） | 是 | 深底去色（bg `#0F223F`）；含中文书法 tagline 与公司名，建议整块使用（另加 sr-only 文本）。 |
| `en-footer-lockup-mobile.png` | 移动页脚居中 lockup（白色地球/叶 + TONG SILU / GROUP + 中文 tagline + 公司名） | 内容 397–686 × 3533–3638；画布 280–800 × 3528–3642（520×114） | 内容 290×106；画布 520×114 | **1040×228**（2x） | **width 260px**，height auto（≈57）；内容约 142 CSS 宽 | 是 | 深底去色 + 亮度 ramp 去除背景雾气（白色 logo/文字/金线保留）。保持原画布比例（内容居中偏左），这样 en-site 现有的 width 260 不变即与稿面同比例。 |
| `en-footer-emblem.png` | 纯金色地球 emblem（来自页脚） | 69–126 × 3180–3240 | 58×61 | **366×348**（6x） | 可 32–48px | 是 | 深底去色；金色线框+大陆，深色填充处为透明；适合深色底。 |

字体（`public/fonts/en/`）：

| 文件 | 内容 | 输出 | 许可 | 备注 |
|---|---|---|---|---|
| `plus-jakarta-sans-var.woff2` | Plus Jakarta Sans variable（latin 子集，200–800） | 27,272 B | OFL 1.1 | Display 字体；`@font-face font-weight: 200 800`。来源 Google Fonts。 |
| `manrope-var.woff2` | Manrope variable（latin 子集，200–800） | 24,436 B | OFL 1.1 | Body/UI 字体；同上。 |

## 2. 桌面 Hero（`public/images/en/`）

| 文件 | 用途 | 原始设计坐标 | 设计像素 | 输出像素 | 建议 CSS | 透明 | 备注 |
|---|---|---|---|---|---|---|---|
| `hero-bg.webp` | Hero 干净底图（去文案/按钮/卡片及阴影） | 0–1413 × 88–922 | 1413×834 | **1413×834** | 全宽 cover；`background-position:center` | 否 | Clean plate：文案区调和填充，卡片区镜像+插值合成（见 spec §2.2）。1x 版。 |
| `hero-bg@2x.webp` | 同上 2x | 同上 | 同上 | **2826×1668** | 配合 `image-set`/`srcset` 或直接作为 Retina 背景 | 否 | 1x→2x Lanczos 放大 + webp q90；源为 1x 位图，不会增加真实细节，仅平滑显示。**用到 hero 布局时优先 `hero-bg.webp`**。 |
| `hero-assistant-icon.png` | 卡片左上金色地球+叶子图标 | 854–911 × 252–312（墨迹 856–909 × 254–310，约 54×57） | 58×61 | **290×305**（5x） | 54×56px（或高 56） | 是 | 白卡底去色；透明，可放白/浅底。 |

**Hero 关键几何**（实现用，详见 spec §2.2）
- Hero 区域：**y 88–922（1413×834）**；文案左对齐 x=96；eyebrow y 204–216；H1 三行 y 250–424（fs≈62/64，PJS 700）；正文 y 459–508（18/30，Manrope 400，奶油金 `#E7C89F`）；主按钮 95–319 × 562–617（224×55，r27.5）；Browse 文字 352–512 × 582–596。
- **Sourcing Assistant 卡片 bbox：x 819–1297、y 212–766（479×554，r≈22）**；卡片区已在 `hero-bg.webp` 抹除，DOM 覆盖于此。
- 卡片内：搜索框 849–1267 × 351–412；Match 按钮 849–1267 × 434–491；快捷容器 849–1267 × 520–694（两行，行高≈75，分隔线 y≈596；tile 865–923 × 533–589 / 619–677）；链接 873–1085 × 716–732。
- 建议：hero 区 `position:relative`；卡片绝对/网格定位到右缘（right≈116、top≈124、宽 479），与稿面对齐。若断点变化，保持卡片覆盖该区域或给卡片区加淡出遮罩。

## 3. 品类图标（`public/images/en/`）

图标**仅图标、透明底、不含 tile 色块**；tile 底色/圆角用 CSS（见 spec §2.3）。源为 1x 位图，4x 输出（Lanczos+alpha 预乘缩放）。

| 文件 | 用途 | 原始设计坐标（图标） | 设计像素 | 输出像素 | 建议 CSS | 透明 | tile 底色（CSS） |
|---|---|---|---|---|---|---|---|
| `cat-herbal.png` | Herbal Ingredients（绿叶） | 141–194 × 1163–1219（tile 121–215 × 1145–1240） | 54×57 | **220×236**（4x） | 约 54–58px 高 | 是 | `#D5DCCE`，tile 96×96 r18 |
| `cat-pet.png` | Pet Supplies（爪印） | 559–610 × 1168–1215 | 52×48 | **216×200** | 约 52–56px | 是 | `#F7EAD6` |
| `cat-hardware.png` | Hardware & Building Materials（砖墙） | 974–1029 × 1169–1216 | 56×48 | **224×196** | 约 56px 宽 | 是 | `#DDD7D3` |
| `cat-glassware.png` | Glassware（酒杯） | 151–183 × 1350–1407 | 33×58 | **132×236** | 约 58px 高 | 是 | `#CEE3F6` |
| `cat-safety.png` | Safety & PPE（盾+勾） | 561–607 × 1352–1407 | 47×56 | **192×232** | 约 56px 高 | 是 | `#D7E5F5` |
| `cat-machines.png` | Machine Tools（齿轮） | 976–1030 × 1353–1405 | 55×53 | **224×220** | 约 55px | 是 | `#D8D4D3` |

> tile 位置（设计）：x 121–215 / 537–632 / 954–1049；y 1142–1243（行1）/ 1331–1430（行2）。tile 96×96、radius ≈ 18–20；卡片 388×156、r 20、gap ≈ 24；图标在 tile 内居中。图标由 tile 底色 color-to-alpha 抠出 → 只有放在同色 tile 上才与稿面完全一致；如换底色，图标边缘会有极轻的旧底色混入（可忽略）。

## 4. Trust strip（`public/images/en/`）

| 文件 | 用途 | 原始设计坐标（图标） | 设计像素 | 输出像素 | 建议 CSS | 透明 | 备注 |
|---|---|---|---|---|---|---|---|
| `trust-sourcing.png` | Global Sourcing（叶）金色线稿 | 228–261 × 1584–1624 | 34×41 | **384×384**（1:1 画布） | **38×38**（object-fit contain） | 是 | 金色线稿；lead 统一重制 384×384 版本。 |
| `trust-quality.png` | Quality You Can Trust（盾+勾） | 563–597 × 1584–1624 | 35×41 | **384×384** | 38×38 | 是 | 同上。 |
| `trust-partnership.png` | Long-Term Partnership（人群） | 941–979 × 1584–1624 | 39×41 | **384×384** | 38×38 | 是 | 同上。 |
| `trust-map-band.png` | trust strip 背景世界地图点阵（含浅底） | 0–1413 × 1480–1668 | 1413×188 | **1413×188** | 铺满 trust 带（`cover; center`） | 否（不透明 RGB） | 直接取稿面 band（保留点阵地图纹理），已抹除三项图标/文字与分隔线（Laplace 补底，DOM 图标/文字覆盖处）；底色约 `#F6F6F8`。**不是透明图**（地图纹理由浅灰点构成，去色会丢失纹理）。 |

- trust strip 排版（设计）：图标+文字一行，图标 y 1584–1624；文本 y 1585–1623；项间距/分隔线见 spec §2.4。
- 另有移动端 4 项图标：`m-trust-network.png`（地球）、`m-trust-quality.png`（盾+勾）、`m-trust-sourcing.png`（叶）、`m-trust-partnership.png`（人群），各 **384×384** 透明，建议 32–36px，见 §7。

## 5. Quality 徽章（`public/images/en/`）

**整枚金色圆徽章**（含浅色/白色线稿图标与圆环，透明底），非仅图标。连接线/圆点用 CSS（见 spec §2.5）。

| 文件 | 用途 | 原始设计坐标 | 设计像素 | 输出像素 | 建议 CSS | 透明 | 备注 |
|---|---|---|---|---|---|---|---|
| `quality-origin.png` | Origin（定位+地球） | 中心 247,1864；框 195–298 × 1814–1913 | 约 100×100（徽章直径 ≈95） | **416×400**（4x） | **100×100**（object-fit contain） | 是 | 浅底（`#FAFAFA`）去色；含圆环高光与极轻投影；图像宽高比 1.04（裁剪含 2px 边距）。 |
| `quality-batch.png` | Batch（循环叶片） | 中心 551,1864；框 499–602 × 1814–1913 | 约 104×100 | **416×400** | 100×100 | 是 | 同上。 |
| `quality-inspection.png` | Inspection（盾+勾） | 中心 858,1864；框 806–909 × 1814–1913 | 约 104×100 | **416×400** | 100×100 | 是 | 同上。 |
| `quality-dispatch.png` | Dispatch（纸箱+循环箭头） | 中心 1164,1864；框 1112–1215 × 1814–1913 | 约 104×100 | **416×400** | 100×100 | 是 | 同上。 |

- CSS：`display:block;width:100px;height:100px;object-fit:contain;`；连接线 y≈1866、圆点 x≈399/707/1013、直径≈9–10，颜色 `#C9A56B`/线 `#C9AE82`。徽章中心 x 247/551/858/1164。
- 备选实现：徽章也可整枚用 CSS 圆+径向金渐变+内阴影 + 白色线稿图标重绘（更矢量）；当前素材是位图 4x，正常显示已足够清晰。

## 6. Why 图标（`public/images/en/`）

**纯金色 glyph、透明底**（不含 66px 米色圆底；圆底用 CSS `#F5EBDF` + 66×66 画）。

| 文件 | 用途 | 原始设计坐标（glyph） | 设计像素 | 输出像素 | 建议 CSS | 透明 | 备注 |
|---|---|---|---|---|---|---|---|
| `why-matching.png` | Fast, Accurate Matching（闪电） | 110–139 × 2198–2242 | 30×45 | **384×384** | 约 34–40px 高（放 66px 圆底内） | 是 | lead 统一 384×384 版本（原提取 glyph 为 5x≈170×245）。 |
| `why-verify.png` | Quality You Can Verify（盾+勾） | 432–469 × 2197–2241 | 38×45 | **384×384** | 约 36–40px | 是 | — |
| `why-documented.png` | Responsive, Well-documented（文档+地球） | 755–792 × 2199–2240 | 38×42 | **384×384** | 约 36–40px | 是 | — |
| `why-data.png` | Data-informed Sourcing（柱状图+上升箭头） | 1078–1114 × 2198–2239 | 37×42 | **384×384** | 约 36–40px | 是 | — |

- 米色圆底设计：圆心约 (126,2202)/(446,2202)/(770,2202)/(1094,2202)，直径 ≈66–68，色 `#F5EBDF`（取样 245,235,223）。图标在圆内居中。
- 卡片：4 列，x≈66–374 / 392–690 / 710–1010 / 1030–1330，y 2155–2310（h≈155），gap≈20，r≈16，白 `#FBFBFA`。

## 7. How We Work 圆形插图（`public/images/en/`）

**圆形透明裁切 PNG**（alpha 圆形，3x），设计直径 140px（中心 y=2540，x=201/455/710/965/1220）；圆内已含细金环/浅色圆底。

| 文件 | 用途 | 原始设计坐标（圆） | 设计像素 | 输出像素 | 建议 CSS | 透明 | 备注 |
|---|---|---|---|---|---|---|---|
| `how-inquiry.png` | 1. Inquiry（纸飞机+地球） | 131–271 × 2470–2610 | 141×141（d140） | **423×423**（3x） | **140×140** | 是（圆形） | 圆形遮罩 1.6px 羽化；建议 `object-fit:contain`。 |
| `how-sample.png` | 2. Sample（量杯+样品） | 385–525 × 2470–2610 | 141×141 | **423×423** | 140×140 | 是（圆形） | — |
| `how-quotation.png` | 3. Quotation（报价单+计算器） | 640–780 × 2470–2610 | 141×141 | **423×423** | 140×140 | 是（圆形） | — |
| `how-order.png` | 4. Order（写字板+勾） | 895–1035 × 2470–2610 | 141×141 | **423×423** | 140×140 | 是（圆形） | — |
| `how-delivery.png` | 5. Delivery（货车） | 1150–1290 × 2470–2610 | 141×141 | **423×423** | 140×140 | 是（圆形） | — |

- 箭头：圆间 4 个（x≈296–330 / 551–585 / 806–840 / 1061–1095，y≈2529–2551），金色 `#C29A5C`；用 CSS/SVG 绘制。标签 y 2624–2640（`1. Inquiry` 等），居中于各圆心。

## 8. 区块背景 / 深色 strip / CTA / Footer（`public/images/en/`）

| 文件 | 用途 | 原始设计坐标 | 设计像素 | 输出像素 | 建议 CSS | 透明 | 备注 |
|---|---|---|---|---|---|---|---|
| `stats-bg.webp` | 深色 stats strip 背景（港口/城市夜景） | 0–1413 × 2672–2853 | 1413×181 | **1413×181** | 全宽 `cover; center`；叠深色渐变 | 否 | 图标+文字已去除（Laplace 平滑补底）；建议叠 `linear-gradient(90deg, rgba(7,22,48,.80), rgba(7,22,48,.55))`。 |
| `cta-bg.webp` | Ready to Source CTA 背景（麦穗+纸箱） | 0–1413 × 2853–3147 | 1413×294 | **1413×294** | 全宽 `cover; center` | 否 | 中心文案/按钮/邮箱已去除并补成奶油色 bokeh；标题/按钮用 DOM 叠在中心。 |
| `footer-bg.webp` | 桌面页脚背景（深藏蓝+柔光/地图弧） | 0–1413 × 3147–3336 | 1413×189 | **1413×189** | 全宽 `cover; center` | 否 | 已去除 lockup 与 nav 文字；左 lockup 用 `brand/en-footer-lockup.png`，右侧链接 DOM。 |
| `stats-quality.png` | 白色线稿：奖章/星带（Quality Assured） | 133–179 × 2728–2785 | 46×57 | **384×384** | 44–56px（约 50） | 是 | 深底去色；lead 统一 384×384 版本。 |
| `stats-factory.png` | 白色线稿：工厂（Factory Direct） | 443–498 × 2731–2780 | 55×49 | **384×384** | 44–56px | 是 | — |
| `stats-shipping.png` | 白色线稿：地球（Global Shipping） | 750–798 × 2731–2780 | 48×49 | **384×384** | 44–56px | 是 | — |
| `stats-certified.png` | 白色线稿：认证章+勾（Certified Products） | 1057–1099 × 2730–2785 | 42×55 | **384×384** | 44–56px | 是 | — |

- Stats 内容位置（设计）：图标 y≈2728–2785，标题 y≈2728–2744，描述 y≈2756–2792；4 组文字 x 从 205/518/819/1122 起；组间约 100。详见 spec §2.8。
- CTA：标题 y 2899–2936、副标题 2949–2968、按钮 2995–3047（主 475–693、次 717–938）、邮箱 3076–3093。详见 spec §2.9。
- Footer：lockup 71–554 × 3183–3310；nav y 3222–3241，x 700–1348；Get a Quote 下划线 1250–1349 × 3251–3253。详见 spec §2.10。

## 9. 移动端专属（`public/images/en/`）

| 文件 | 用途 | 原始设计坐标 | 设计像素 | 输出像素 | 建议 CSS（/2） | 透明 | 备注 |
|---|---|---|---|---|---|---|---|
| `m-hero-bg.webp` | 移动 Hero 背景（地球+金轨，去文案/按钮/卡片） | 0–1080 × 90–730 | 1080×640 | **1080×640** | 全宽 cover，高约 320 CSS；`background-position:65% center` | 否 | 卡片区（y≥566）与卡片阴影已抹除；DOM 卡片叠在 y≈590 起。 |
| `m-brand-map.png` | 品牌带背景（浅底+世界地图水印） | 0–1080 × 1755–1919 | 1080×164 | **1080×164** | 全宽 cover，高约 82 CSS | 是 | 已去除 logo/tagline/social；地图为淡灰 alpha，叠在 `#F5F4F5` 上。 |
| `m-social-linkedin.png` | 品牌带 LinkedIn 图标 | 852–887 × 1825–1860 | 35×35 | **216×216**（6x） | 14–18px | 是 | 深藏蓝 glyph；透明。 |
| `m-social-instagram.png` | 品牌带 Instagram 图标 | 922–956 × 1825–1860 | 34×35 | **210×216** | 14–18px | 是 | — |
| `m-social-youtube.png` | 品牌带 YouTube 图标 | 989–1028 × 1828–1857 | 39×29 | **240×180** | 18–20px 宽 | 是 | — |
| `m-ship-banner.webp` | 船图横幅背景（Global Sourcing Built on Trust） | 0–1080 × 1919–2153 | 1080×234 | **1080×234** | 全宽 cover，高约 117 CSS | 否 | 左侧文字/金线已去除；右侧货轮保留；建议叠左深右浅渐变。 |
| `m-how-art.png` | How We Work 大图：木箱香料+碗+手写体+箭头 | 约 500–1080 × 2786–3110（画布 580×324） | 580×324 | **580×324** | 宽约 290 CSS（高≈162）；max-width 100% | 否（白底不透明） | 手写体「From Global Origins to Your Door」已合成进图；白色背景，浅底直接放，或 `mix-blend-mode:multiply`。 |
| `m-footer-bg.webp` | 移动页脚背景（上部深蓝+底部港口照片） | 0–1080 × 3510–3838 | 1080×328 | **1080×328** | 全宽 cover，`background-position:center bottom` | 否 | 已去除居中 lockup / 公司名 / nav / **手写标语**（全部补成深蓝）；只保留底部港口照片与暗纹。**不包含手写标语**，避免与 DOM 导航重叠（见下）。 |
| `m-footer-slogan.png` | 移动页脚手写标语 + 小地球（可选） | 约 446–632 × 3705–3774 | 约 187×70 | **374×140**（2x） | 建议宽 ≈ 100–150 CSS（设计 /2 ≈ 93–105），可放在导航下方、港口图上；或不用 | 是 | 从深底去色，仅保留手写体「Good Products / Brighter Business / A More Connected World」+ 地球 + 金色下划线。当前 en-site footer 未引用（可选装饰）；若页面 footer 高度不足以容纳，建议省略。 |
| `m-trust-network.png` | 移动 trust：Global Network（地球，深色线稿） | 设计图标高≈65–70（y≈1601–1665） | — | **384×384** | 32–36px | 是 | 4 项移动 trust 图标；lead 统一 384×384；建议统一尺寸。 |
| `m-trust-quality.png` | 移动 trust：Quality Assured（盾+勾） | 同上 | — | **384×384** | 32–36px | 是 | — |
| `m-trust-sourcing.png` | 移动 trust：Sustainable Sourcing（叶） | 同上 | — | **384×384** | 32–36px | 是 | — |
| `m-trust-partnership.png` | 移动 trust：Long-Term Partnership（人群） | 同上 | — | **384×384** | 32–36px | 是 | — |

移动端结构、各区块坐标与 CSS（/2）见 `docs/en-design-spec.md` §M。要点：
- header 0–89（h90 → 45 CSS）；hero 90–729；卡片 53–1028 × 590–1010（975×421 → 488×210 CSS）；categories 3 行 2 列；trust 4 项；brand band 1755–1918；ship 1919–2152；Quality 2×2；Why 2×2；How 竖版；stats 2×2 3112–3248；CTA 3249–3509；footer 3510–3837。
- 移动稿字体/控件建议按可读固定字号（B 方案）；详见 spec §M.13。

## 10. 产出与实现约定
- **Hero 卡片区**：`hero-bg.webp` 的 819–1297 × 212–766 区域是合成补底，**必须由 DOM 卡片覆盖**；其余区域为原稿 art（仅文案区做了调和去字）。若卡片偏离该 bbox，请调整容器定位或给卡片区加一层柔化遮罩。
- **@2x/4x**：只有 `hero-bg@2x.webp` 另存了 2x；其余位图均为「设计稿 1x → 放大 2x–6x」输出（Pillow Lanczos，透明素材先预乘 alpha 再缩放，避免暗边）。图标本身源尺寸小（~40–55px），高倍输出是为了 Retina 平滑，不增加真实细节；不要按输出像素尺寸做布局，按「建议 CSS」。
- 透明 PNG 均做过底色反解（color-to-alpha）：导航 logo/白底素材适合白/浅底；页脚/深色素材按深蓝底 `#0F223F` 反解，放在同色深底上才与稿面一致；在其它底色上可能呈现轻微色偏（属正常）。
- 颜色/坐标/字号以 `docs/en-design-spec.md` 为准；本清单只描述素材。
- 设计稿中所有数值/文案均为稿面内容；正式上线前如需替换为真实资质/数据，由内容负责人确认，不在此处编造。
- 如需重新生成：脚本在 `/tmp/en-assets/`（`extract_a.py`：图标/徽章/圆图；`extract_b.py`/`fix_bg.py`：背景；`extract_c.py`：移动端与 trust-map；`util.py`：通用函数）。字体来源 Google Fonts CSS API（latin 子集，variable woff2）。
