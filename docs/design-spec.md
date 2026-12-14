# 通丝路 · 国内站桌面端设计稿 — 像素级实现规格

**Source:** `02-国内站-桌面端设计稿.png` · 1413 × 3827 px · RGB · 1x（无 retina 缩放）
**Measured:** all values are absolute design px at **1413 px canvas width**. Section‑relative offsets are given as `rel` (y − sectionTop).
**Method:** PIL/NumPy pixel scans (row/column edge detection, ink bboxes vs. local background, corner‑curvature fitting, median color sampling over flat patches). Text bboxes were read from zoomed crops (2×–6× LANCZOS).
**Important caveat:** the draft is a **raster composition** (AI‑generated mock look). Backgrounds and text edges carry 1–2 level noise/grain, several headings use inconsistent colors (navy vs. near‑black), and a few strings are visibly garbled at the pixel level (see §11). All numbers below are measured, not guessed; where the art is inconsistent both readings are given.

> **1440 note:** 1413 ≈ 1440 × 0.98125. If your build target is a 1440 design grid, multiply every px value by **1.0191** (e.g. H1 66 → 67; section tops shift accordingly). The spec below stays at the measured 1413 scale.

---

## 1. Global

### 1.1 Section map (absolute y, measured)

| # | Section | y top | y bottom | height | bg (sampled, median) | corners |
|---|---------|------:|---------:|-------:|----------------------|---------|
| 0 | Nav | 0 | 82 | 83 | `#FBFBFB`→`#FCFCFC` (near‑white, faint vertical lightening) | square |
| 1 | Hero (dark) | 83 | 703 | 621 | base `#071630` (dark navy), radial blue glow right‑centre | square |
| 2 | AI capability panel (light sheet) | **678** | **1018** | 341 | gradient `#FDFDFE` (TL) → `#F0F0F5` (mid/right) | **top‑left/right r ≈ 40**, bottom square; overlaps hero by **25 px** |
| 3 | 4 categories | 1019 | 1667 | 649 | `#F7F7F9` flat | — |
| 4 | Tools | 1668 | 2138 | 471 | `#F4F4F7` → `#F0F0F4` (subtle) | — |
| 5 | Guides | 2139 | 2610 | 472 | `#F9F9FA` / `#FBFBFB` | — |
| 6 | Dark cooperation | 2611 | 3372 | 762 | `#091428` → `#0F192D` → `#13233C` | **top‑left/right r ≈ 24** (range 20–28, squircle) |
| 7 | Footer (dark) | 3373 | 3827 | 455 | `#12223C` top → `#0D1A32` bottom | square, runs to canvas edge |

Edges were located as the first row whose left/right‑margin median changes by >2 levels: nav→hero **y=83**; hero→panel top **678** (flat from x=40…1350, curvature at corners); panel bottom **1018/1019**; cats→tools **1668**; tools→guides **2139**; guides→coop **2611** (AA row) / **2612** solid; coop→footer **3373**.

### 1.2 Content margins / max width (this design is NOT on one grid)

| Section | content x‑range | width | left / right margin |
|---|---|---|---|
| Nav | logo 56 → icons 1355 | 1299 | 56 / 58 |
| AI panel | 54 → 1359 | 1305 | 54 / 54 |
| 4 categories (cards) | 61 → 1351 | 1290 | **61 / 62** ← widest grid |
| Tools (cards) | 94 → 1317 | 1223 | 94 / 96 |
| Guides (cards) | 91 → 1320 | 1229 | 91 / 93 |
| Coop cards | 164 → 1237 | 1073 | 164 / 176 |
| Footer | 88 → ~1330 | ~1242 | 88 / ~83 |

**Max content width = 1290 px** (categories). Grid model that reproduces all rows:
4‑col = `repeat(4, 301px)` + `gap 31px` (cats), 3‑col = `repeat(3, 391px)` + `gap 27px` (tools), 4‑col = `repeat(4, 289px)` + `gap 26px` (guides), 3‑col = `repeat(3, 343px)` + `gap 25px` (coop).
Page centre x = **706.5**.

### 1.3 Separators
No hairline borders between light sections — only background‑colour changes (§1.1). The only visible rules are:
* AI panel top rounded corners (r 40) over the hero.
* Gold rules inside section headings (§5, §7).
* Coop header rounded top corners (r ≈ 24).
* Footer horizontal divider **y = 3513**, 1 px, `#21334C`, x 88→~1330.

---

## 2. Nav (y 0–82, h 83)

Background: `#FBFBFB` (top) → `#FCFCFC` (bottom); 1 px lighter edge at y=82 before the hero.
All text glyph ink sits **y 30–48** (glyph height 19 px ⇒ **font‑size 20 px**; PingFang‑SC calibration: 2 chars ink width = 1.90 × em, ink height ≈ 0.93 × em).

### 2.1 Logo lockup (left)
| element | bbox x | bbox y | notes |
|---|---|---|---|
| Emblem (gold seal, radiating pattern) | **56–90** (35 w) | **15–48** (34 h) | circle ⌀ 35, gold `#C8A57A` core / `#A98B5F` dark strokes |
| 通丝路 wordmark | **100–201** (102 w) | **17–46** (30 h) | 3 chars, advance ≈ 34 ⇒ **fs 34 px**, weight 800, color `#0B1A3A` (sampled dense strokes #000022…#17224C) |
| TONG SILU GROUP | **57–202** (146 w) | **53–62** (10 h) | **fs 12–13 px**, uppercase, **letter‑spacing ≈ 2 px** (`(146 − 15×8.1)/14 ≈ 1.75`, font‑metrics dependent; range 1.5–2.5), color `#C3A787` |
| whole lockup | 56–202 | 15–62 | emblem + wordmark + tracked caps; caps line is left‑aligned to emblem left edge (57) |

### 2.2 Nav items
| item | ink x0–x1 | width | y | gap to next (ink) |
|---|---:|---:|---|---:|
| 首页 (active) | 385–421 | 37 | 30–48 | 43 |
| 道地中药材 | 464–559 | 96 | 30–48 | 43 |
| 宠物生活 | 602–676 | 75 | 30–48 | 41 |
| 精品红酒 | 717–793 | 77 | 30–48 | 40 |
| 臻品酒具 | 833–908 | 76 | 30–48 | 39 |
| AI 智选 | 947–1008 | 62 | 30–48 | 40 |
| 关于我们 | 1048–1121 | 74 | 30–48 | — |

* font: **20 px**, weight 500–600, color `#12203F` (dark navy; dense‑stroke median `#1B244E`, darkest `#070C44`).
* css gap between text boxes: **≈ 38–39 px** (item advance = glyph ink + ~2 px bearings). Model as `gap: 39px`.
* nav cluster is **not centred**: it spans 385→1121 (centre 753) vs page centre 706.5, i.e. it is pushed **+46 px** right of centre (logo‑anchored layout).
* vertical centre of text = **y 39** (glyph middle).

### 2.3 Active underline
| x | w | y | h | color |
|---|---:|---|---:|---|
| 384–421 | **38** | **81–82** | **2** | `#CA9763` |

(Width matches the 首页 glyph ink, not the padding box; sits on the last 2 px of the nav.)

### 2.4 Right icons
| icon | bbox x | bbox y | size | stroke |
|---|---|---|---|---|
| Search (magnifier) | 1274–1298 | 27–51 | **25 × 25** | 2 px, `#0B1A3A` |
| User (head+shoulders) | 1333–1355 | 26–52 | **23 × 27** | 2 px, `#0B1A3A` |
| gap between icon boxes | 1298→1333 | 35 | — | — |
| right margin | 1413 − 1355 | 58 | — | — |

---

## 3. Hero (y 83–703, h 621)

### 3.1 Background
| sample point | color |
|---|---|
| top‑left (10, 95) | `#07152D` |
| top‑centre (700, 90) | `#102443` |
| top‑right (1400, 90) | `#0A162D` |
| mid‑left (10, 400) | `#071630` |
| **blue glow core** (1010, 110) | `#123360` (radial, centred ≈ x 950–1050, y 110–500) |
| bottom‑left (10, 650) | `#0A162D` |
| bottom‑centre (700, 650) | `#17294D` |

Base = **`#071630`**; the right‑centre radial bloom (`#123360` peak, falloff to `#0A162D` by x≈1300) is the only strong gradient. Add a bottom‑left warm haze from the gold constellation.

### 3.2 Artwork (decorative, raster)
* **Earth globe**: sphere fit through limb points (700,294) (800,170) (900,127) (1000,110) (1100,119) (1200,160) → **centre ≈ (1016, 472), radius ≈ 362 px** (diameter ≈ 724).
  * visible limb **top y = 110**, **left limb x = 654**, right limb x ≈ 1378 (partially hidden behind AI card at 1344).
  * bottom of sphere (y ≈ 834) is hidden behind city skyline (y ≥ 500) and the light panel — the globe is **cropped by occlusion**, not by canvas.
* **City skyline** (blue‑lit): x ≈ 560–1250, y ≈ 500–690, brightest band y 560–600.
* **Gold constellation** lines + glowing nodes: sweep from (0, 660) through nodes at ≈ (125, 620), (295, 645), (520, 675), (700, 680) to the right; thin 1 px lines.
* **Gold orbit rings** around globe: concentric arcs visible x 1100–1413, y 200–560 (3–4 rings), bright arc y 250–480.
* **Gold light‑trail band** (bright, horizontal): **y 586–602** running x ≈ 640→1250, brightest near (1160, 570).

### 3.3 Text block (left column, left edge x = 75–76)
| element | bbox x | bbox y | rel y (−83) | size (derived) | color |
|---|---|---|---|---|---|
| Eyebrow `TECH-POWERED GLOBAL SOURCING` | 76–411 (336 w) | **210–221** (12 h) | 127–138 | **fs 15**, uppercase, **letter‑spacing ≈ 2–3 px**, weight 500 | gold `#E6D2AE` (brightest #FAE0BA) |
| Gold rule under eyebrow | **76–120** (45 w) | **235–236** (2 h) | 152–153 | — | `#D8C8A8` (sampled 215,204,160) |
| H1 `用算法甄选全球好物` | **75–664** (590 w) | **255–318** (63 h) | 172–235 | **fs 66 px** (advance 65.4 px/char × 9 chars), weight 900, tracking 0, line‑height 1.0–1.05 | `#FFFFFF` |
| Subtitle line 1 | **75–559** (485 w) | **349–368** | 266–285 | **fs 20–21 px** (25 glyph advances in 485 px), weight 400, **line‑height 33 px** | warm light beige `#E8D8BE` (brightest #F8DDB8) |
| Subtitle line 2 | **74–274** (201 w) | **382–402** | 299–319 | same line box (pitch **33**) | same |
| Primary CTA (pill) | **73–305** (233 w) | **455–508** (54 h) | 372–425 | **r 27** (pill), 1 px border | border `#C8A884`, fill gradient `#101E37` → `#1D2D47` |
| CTA label `体验 AI 智选助手` | 105–247 (143 w) | 473–490 (18 h) | 390–407 | fs 20, weight 500 | cream `#E8DCC0` |
| CTA arrow `→` | 263–275 (13 w) | ≈478–486 | 395–403 | 12 px glyph | gold `#D9B87F` |
| Text link `浏览品类` | 339–415 (77 w) | 472–489 (18 h) | 389–406 | fs 20, weight 500 | `#E4E0D2` |
| Text link underline | 339–415 | **500** (1 h) | 417 | — | white @ ~60 % |

Horizontal rhythm: H1/subtitle/CTA all share **left edge x = 75** (H1 and rule at 75–76; ±1 px AA). CTA→link gap = **34 px**.

### 3.4 AI assistant card (right, glass)
| element | value |
|---|---|
| card bbox | **x 971–1344 (374 w)**, **y 224–621 (398 h)** (rel 141–538) |
| radius | **≈ 22 px** (range 20–26; corner offsets 224→990, 226→985, 228→982, 230→979, 236→974 ⇒ circle fit r 22–24) |
| fill | translucent white over the dark art — effective **`#E9EBF3` top → `#F2F3F8` bottom**, blue tint at top‑right `#E2ECF9` |
| border | 1 px `rgba(255,255,255,0.55)` + outer soft shadow `0 24px 60px rgba(0,0,0,0.35)` |
| padding (left) | 992 − 971 = **21 px** (bubble/input also start at 992) |

Inner elements:
| element | bbox x | bbox y | size / style |
|---|---|---|---|
| Avatar circle | **992–1043** | **249–302** | **⌀ 52–54**, gradient `#8491EE` (top) → `#3F68E8` (bottom); white robot glyph ⌀ ~30; soft blue glow |
| Title `AI 智选助手` | **1059–1170** | **254–274** (21 h) | fs **22**, weight 700, color **`#12153A`**; "AI" 1059–1077, gap 10, "智选助手" 1087–1170 |
| Ellipsis dots (3) | **1300–1319** | 259–262 | 3 × ⌀ 4 px, gap 4, color `#A9A8B0` |
| Subtitle `7×24小时在线，为你推荐更合适的选择` | **1058–1289** (231 w) | **286–298** (13 h) | fs **14**, color `#83889E` |
| Message bubble | **992–1323** (332 w) | **327–408** (82 h) | radius **16**, fill `#FAFAFC`, shadow `0 8px 20px rgba(20,30,60,.08)` |
| bubble line 1 `送长辈、预算300、不辣口的红酒，` | 1011–1259 (249 w) | 347–363 (17 h) | fs **17**, weight 500, color `#40445E`, line‑height **26** |
| bubble line 2 `为你智能推荐...` | 1011–1121 (111 w) | 373–388 | same |
| Wine‑glass icon (gold) | **1287–1303** (17 w) | **372–396** (25 h) | stroke gold `#B08A5C` |
| Status row 1 `正在为你分析需求...` | dot 1007–1011 (⌀5) · text 1020–1141 | 430–443 (14 h) | fs **14**, dot `#4D67C0`, text `#A2ADC6` |
| Status row 2 `正在语言人析需求...` | dot 1007–1011 · text 1021–1140 | 468–480 | fs 14, dot `#849BD4` (55 %), text `#BBC1D2` |
| Status row 3 `正在为你你分需求...` | dot ≈1007–1011 · text 1021–1140 | 506–517 | fs 14, dot/text very faint ≈ `#D2D6E2` (30 %) |
| thin divider above row 2 | — | **455** (1 px) | x ≈1003–1190, `#E5E9F1` (≈ bg, very subtle) |
| thin divider above row 3 | — | **492** (1 px) | same |
| Input pill | **992–1324** (333 w) | **543–599** (57 h) | radius **28.5**, fill `#FEFDFD`, shadow below `#DDDDE8` |
| Placeholder `告诉我你的需求...` | 1011–1130 | 564–577 (14 h) | fs **16**, color `#A6A4B6` |
| Send button | **1275–1317** | **551–593** | **⌀ 43**, gradient `#8173F1` (top) → `#5F5CD9` (bottom), white paper‑plane, outer violet glow |
| button inset | right 1324−1317 = 7 · vertically centred (572 vs pill centre 571) | | |

Row pitch of status list = **38 px** (row1 centre 436.5 → row2 474 → row3 511.5).

---

## 4. AI capability panel (light sheet, y 678–1018, h 341)

| property | value |
|---|---|
| top edge | flat **y = 678** from x 40 → 1350; corner curvature reaches left edge at y≈707 ⇒ **radius ≈ 40 px** (squircle‑smoothed; circle fit 40.7–41.5) |
| bottom edge | **y = 1018**, square (gradient fades into `#F7F7F9`) |
| bg | linear wash: **`#FDFDFE` top‑left → `#F4F4F7` mid → `#EFEFF4` right** (≈100° diagonal). Sampled: TL `#FBFAFA`, TR `#EFF0F5`, BL `#F5F5F7`, BR `#F2F3F7` |
| overlap | panel top 678 is **25 px above** the hero bottom (703) |

### 4.1 Heading row (rel y 57–83)
| element | x | y | w | h | style |
|---|---|---:|---:|---:|---|
| Heading text `AI 智选助手 · 7×24 为你选对好物` | **491–921** | **735–761** | 431 | 27 | **fs 28**, weight 700, color **`#0E1844`**, centred (centre 706 = page centre) |
| Left gold rule | **406–465** | **747–748** | 60 | 2 | `#C6A585` |
| Right gold rule | **947–1009** | 747–748 | 63 | 2 | `#C6A585` |
| gaps | rule→text **26** (465→491) · text→rule **26** (921→947) | | | | |

Text segmentation: `AI` 491–517 · `智选助手` 531–638 · `·` 653–657 · `7×24` 673–744 · `为你选对好物` 757–921 (word gaps 13–16 px).

### 4.2 Four feature columns
Column dividers: **x = 387, 708, 1020**, 1 px, colour ≈ **`#F0F0F3`** (≈4 % darker than the wash), vertical extent **y ≈ 795–950** (h ≈ 155).
Nominal equal grid of the panel inner width (54→1359) would put dividers at 380 / 707 / 1033; measured positions differ by ≤13 px (raster drift) — use measured or an even grid, both acceptable at ±13 px.

| # | circle (bbox) | circle centre | icon (gold) bbox | icon size | title bbox (y 898–919, fs 24/700, `#171C3E`) | desc bbox (y 935–951, fs 16/400, `#97979C`) |
|---|---|---|---|---|---|---|
| 1 | 178–262 × 797–878 | (220, 838) | 197–244 × 819–857 | 48 × 39 | 智能导购 175–266 | 自然语言说需求，一键匹配 127–316 (190 w) |
| 2 | ≈506–590 × 797–878 | (548, 838) | 528–569 × 819–857 | 42 × 39 | 个性匹配 502–594 | 按场景人群偏好推荐 476–619 (144 w) |
| 3 | ≈822–906 × 797–878 | (864, 838) | 846–882 × 815–862 | 37 × 48 | 品鉴科普 819–909 | 产地工艺年份口感解读 783–944 (162 w) |
| 4 | ≈1137–1221 × 797–878 | (1179, 838) | 1159–1201 × 820–856 | 43 × 37 | 养护咨询 1134–1224 | 喂养与保存方法答疑 1107–1252 (146 w) |

* Circles: **⌀ 80–82 px**, fill `#FAFAFB` (white, ≈3 % above the panel wash), 1 px ring `#F0F0F2`, soft shadow `0 10px 24px rgba(30,40,80,.06)`; gold icon inside is flat gold `#B08A5C`→`#C9A57A`.
* Title ink height 22 px ⇒ **fs 24**; gap circle‑bottom (878) → title top (898) = **20**.
* Title bottom 919 → desc top 935 = **16**.
* Desc bottom 951 → panel bottom 1018 = **67**.

---

## 5. Four categories (y 1019–1667, h 649)

Background `#F7F7F9` flat (sampled `#F6F6F8` / `#F6F7F9`).

### 5.1 Section heading (rel y 69–121)
| element | x | y | size | style |
|---|---|---:|---:|---|
| `四大品类 品质矩阵` | **478–939** (461 w) | **1088–1140** (53 h) | **fs 56–58** (advance 56.5 px/char) | weight 900, color **`#0B1D46`** (navy), centred (centre 708.5) |
| word `四大品类` | 478–710 (232 w) | | 4 chars ⇒ 58/char | |
| word `品质矩阵` | 721–939 (218 w) | | 4 chars ⇒ 54.5/char | space ≈ 11 px |
| Left gold diamond | **426–439** (14 × 13) | **1109–1121** | centre (432, 1115) | `#C5A175`, rotated square |
| Right gold diamond | **975–988** | 1109–1121 | centre (981, 1115) | `#C5A175` |
| Left gold rule | **≈300–420** | **1114–1115** (1–2 h) | 120 w | gradient, fades to transparent at x≈300, `#CBB4A0` near diamond |
| Right gold rule | **998–1110** | 1114–1115 | ~112 w | mirror |
| gap diamond→text | 39 / 36 | | | |
| Subtitle `从道地药材到餐桌酒具，全链路甄选全球好物` | **500–911** (412 w) | **1163–1181** (19 h) | **fs 21**, color `#767680` | centred |

Spacing: panel bottom 1018 → heading top 1088 = **70**; heading bottom 1140 → subtitle 1163 = **23**; subtitle bottom 1181 → cards 1222 = **41**.

### 5.2 Cards
| card | x0 | x1 | w | y0 | y1 | h |
|---:|---:|---:|---:|---:|---:|---:|
| 01 | **61** | **361** | 301 | **1222** | **1629** | 407 |
| 02 | **390** | **691** | 302 | 1222 | 1629 | 407 |
| 03 | **724** | **1019** | 296 | 1222 | 1629 | 407 |
| 04 | **1051** | **1351** | 301 | 1222 | 1629 | 407 |

gap: **29 / 33 / 32** (nominally 31). Radius **16–18 px** (corner fit: row insets 11/7/4/1/0 at y 1224/1226/1228/1230/1232 ⇒ r ≈ 18.5–19.6).
Card fill: image area is the photo; info area fill **`#F6F6F6`** (2–3 levels darker than the `#F7F7F9` page bg). Shadow: extends to y≈1650, colour `#E9E8ED` ⇒ `box-shadow: 0 10px 24px rgba(0,0,0,.06)`.

Layout inside each card (card‑relative):
| element | rel y | height | notes |
|---|---|---:|---|
| Image area | 0 → 299 | **299** | full card width, top corners r 16, bottom square; photo |
| Number badge (white translucent circle) | 24 → 63 | **⌀ 40** | x rel 21→60 (abs 82–121 for card 1), fill `#F2EEEC` (white ≈88 % over photo), number colour `#A6A19E`, fs ≈ 20, centred |
| Gold category icon | 28 → 62 | ~30×34 | top‑right, right inset **24–26**, abs card1 x 306–335, y 1250–1284; gold `#B08A5C`–`#C9A57A` |
| Title | 324 → 345 (abs 1546–1567) | 22 ink | **fs 24**, weight 600, color `#17224C`, left inset **23** (abs x 84 / 414 / 745 / 1075) |
| Desc | 361 → 375 (abs 1583–1597) | 15 ink | **fs 16**, color `#97969A`, left inset 22–23 |
| bottom padding | 32 | | info area 1521–1629 = 108 high |

Card title/desc bboxes (abs):
| card | title x | desc x |
|---|---|---|
| 01 道地中药材 | 84–199 (116) | 83–227 |
| 02 宠物生活 | 414–506 (93) | 413–557 |
| 03 精品红酒 | 745–837 (93) | 744–887 |
| 04 臻品酒具 | 1075–1167 (93) | 1076–1220 |

---

## 6. Tools (y 1668–2138, h 471)

Background **`#F4F4F7`** (top/left) → **`#F0F0F4`** (right); essentially `#F3F3F6` with a faint right‑side darkening.

### 6.1 Heading
| element | x | y | rel y | size | style |
|---|---|---:|---:|---:|---|
| `技术驱动的选品与体验` | **479–927** (448 w) | **1712–1753** (42 h) | 44–85 | **fs 45** (advance 44.8/char × 10) | weight 800, color **`#080707` (near‑black — not navy)**, centred (centre 703) |
| `自研算法与工具，让每一次选择有依据` | **516–894** (378 w) | **1780–1800** (20 h) | 112–132 | **fs 21**, color `#949295` | centred |

Spacing: section top 1668 → heading 1712 = **44**; heading bottom 1753 → subtitle 1780 = **27**; subtitle 1800 → cards 1831 = **31**.

### 6.2 Cards (3‑col)
| card | x0 | x1 | w | gap | y0 | y1 | h |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | **94** | **484** | 391 | 27 | **1831** | **2102** | 272 |
| 2 | **511** | **900** | 390 | 27 | 1831 | 2102 | 272 |
| 3 | **927** | **1317** | 391 | — | 1831 | 2102 | 272 |

* radius **≈ 20–22 px** (corner insets 13/9/5/4/1 at y 1833/1835/1837/1839/1841 ⇒ r 21.5–22.2).
* fill: white card **`#FCFBFC` top → `#F9F8F9` bottom**; shadow `#E6E6EA` ⇒ `0 12px 28px rgba(0,0,0,.06)`.
* card centre x: **289 / 705.5 / 1122**.

Inside each card (card‑top‑relative):
| element | rel y | size | notes |
|---|---|---:|---|
| Icon circle (gold 1‑px ring) | 24 → 100 | **⌀ 80** | abs card1 249–329 × 1855–1931; ring `#DFC8AA`, inner glyph gold `#B08A5C`/`#C9A57A`, ~36 px glyph |
| Title | 118 → 140 (abs 1949–1971) | 23 ink | **fs 24–25**, weight 600, color `#1D274D` |
| Desc | 157 → 174 (abs 1988–2005) | 18 ink | **fs 16**, color `#ADACAE` |
| Arrow button | 200 → 247 (abs 2031–2078) | **⌀ 48** | gradient `#CCA779` (top) → `#BD9466` (bottom), white arrow 12–14 px, `box-shadow: 0 6px 14px rgba(160,120,70,.35)` |
| bottom padding | 24 | | card bottom 2102 |

Text bboxes (abs):
| card | title | desc |
|---|---|---|
| 1 红酒配餐配杯推荐器 | 182–395 (214) | 134–443 (310) |
| 2 好物匹配引擎 | 635–775 (141) | 585–826 (242) |
| 3 溯源品鉴知识库 | 1039–1204 (166) | 1010–1234 (225) |

All content horizontally centred on the card centre (e.g. desc centre 289.5 vs card centre 289).

---

## 7. Guides (y 2139–2610, h 472)

Background `#F9F9FA` / `#FBFBFB` (a touch lighter than cats).

### 7.1 Heading
| element | x | y | rel y | size | style |
|---|---|---:|---:|---:|---|
| `选购指南与榜单` | **548–862** (315 w) | **2179–2221** (42 h) | 40–82 | **fs 45** (advance 45/char × 7) | weight 800, color **`#080707`**, centred (centre 705) |
| `专业榜单与实用指南，让选择更简单` | **539–874** (336 w) | **2245–2263** (19 h) | 106–124 | **fs 21**, color `#97979A` | centred |

Spacing: 2139→2179 = **40**; 2221→2245 = **24**; 2263→cards 2297 = **34**.

### 7.2 Cards (4‑col)
| card | x0 | x1 | w | gap | y0 | y1 | h |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | **91** | **376** | ~289 | 26 | **2297** | **2574** | 277 |
| 2 | **402** | **692** | ~289 | 26 | 2297 | 2574 | 277 |
| 3 | **718** | **1006** | ~289 | 27 | 2297 | 2574 | 277 |
| 4 | **1033** | **1320** | ~289 | — | 2297 | 2574 | 277 |

* radius **≈ 14 px** (insets 7/5/3/0 at y 2299/2301/2303/2305).
* structure: **image y 2297–2478 (h 181)**, full width, top corners r 14; info area y 2478–2574 (h 96) fill `#FAF9F9`.
* shadow `#E7E8EA` → `0 10px 22px rgba(0,0,0,.05)`.
* Title y **2499–2519** (21 ink) ⇒ **fs 23**, weight 600, color `#25283F`; left inset **23** (card1 x 114).
* Desc y **2534–2548** (15 ink) ⇒ **fs 16**, color `#A2A0A3`; left inset ~25.
* Title x: card1 114–246, card2 425–603, card3 741–874, card4 1055–1188.
* Desc bboxes: card1 113–269, card2 424–580, card3 740–897, card4 1054–1212 (y 2532–2550).

---

## 8. Dark cooperation (y 2611–3372, h 762)

### 8.1 Surface
* top edge **y = 2611**, **rounded top corners r ≈ 24 px** (offsets 10/8/6/4/1/0 at x 0/2/5/10/20/30 from the left edge; circle fit 19–23, squircle‑smoothed ⇒ report 22–24).
* base colours (median 20×20):
| point | colour | note |
|---|---|---|
| (10, 2640) | `#0A1527` | top‑left base |
| (700, 2630) | `#0D1B30` | top‑mid |
| (1400, 2630) | `#142742` | top‑right (globe glow) |
| (10, 3000) | `#0B172B` | left mid |
| (1400, 3000) | `#1E304B` | right mid (globe) |
| (10, 3350) | `#141B2A` | bottom‑left (trail haze) |
| (700, 3350) | `#26354D` | bottom centre (trail band light) |

Base fill ≈ **`#0A1428`**; a warm light‑trail band brightens the bottom (see 8.5). Star density: **≈ 4.3 %** of pixels are bright specks (band‑varying 2.0 %–7.1 %; densest y 2912 (7.1 %), 2612–2712 (7.1 %), least y 2712–2812 (2.1 %)).

### 8.2 Earth artwork (decorative)
* Large **dark‑blue Earth** (Europe/Africa/Middle‑East) in the top‑right: visible limb enters at **≈ (950, 2645)** and leaves the right canvas edge at **≈ (1413, 2870)**; the sphere continues **off‑canvas to the right and behind the glass cards** (centre estimate ≈ (1500, 2900), radius ≈ 560 — approximate from limb arc).
* **Gold orbit trail with 4 glowing nodes** across the globe: y 2670–2800, x 1080–1413 (nodes ≈ (1105, 2780), (1230, 2720), (1357, 2682)).
* Atmospheric rim glow colour: `#3B5B86` → `#0F1E38`.

### 8.3 Heading
| element | x | y | rel y | size | style |
|---|---|---:|---:|---:|---|
| `渠道合作 · 品牌与技术共建` | **435–969** (535 w) | **2667–2708** (42 h) | 56–97 | **fs 44** (advance 43.9/char) | weight 900, colour **`#FFFFFF`**, centred (centre 702) |
| `诚邀经销商、代理商、礼品团购与跨境渠道，共售通丝路产品与品牌` | **351–1052** (702 w) | **2736–2756** (21 h) | 125–145 | **fs 23–24**, colour **`#D2B898`** (gold) | centred |

Heading segments: `渠道合作` 435–609 · `·` 631–639 · `品牌与技术共建` 663–969.
Spacing: 2611→2667 = **56**; 2708→2736 = **28**; 2756→cards 2800 = **44**.

### 8.4 Three glass cards
| card | x0 | x1 | w | gap | y0 | y1 | h |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | **164** | **507** | 343 | 25 | **2800** | **3002** | 202 |
| 2 | **532** | **874** | 342 | 24 | 2800 | 3002 | 202 |
| 3 | **898** | **1237** | 339 | — | 2800 | 3002 | 202 |

* radius **≈ 14–16 px**; border **1 px gold** — top edge `#C9A97F` (bright), bottom edge ≈ `#8C7355` (dim), i.e. gradient border `linear-gradient(180deg, #CBA97D, #6E5A42)`.
* fill gradient: **top `#5A6070` (≈ rgba(255,255,255,0.14) over #0A1428) → mid `#2F3847` → bottom `#2C3647` (≈ 3 %)**; plus inner top highlight.
* card centre x ≈ **335.5 / 703 / 1067.5**.

Inside (card‑top‑relative):
| element | rel y | size | notes |
|---|---|---:|---|
| Gold outline icon | 28 → 81 | ~52 × 52 | handshake abs 297–367 × 2832–2879; gift 677–730 × 2828–2879; globe 1032–1105 × 2827–2881 |
| Title | 100 → 122 (abs 2900–2922) | 22 ink | **fs 23**, weight 600, colour `#EEEDEF` |
| Desc | 139 → 179 (abs 2939–2979, 2 lines for card 1; 1 line cards 2‑3) | 17 ink | **fs 18**, colour `#B3B5BD`, line‑height **24** |

Text bboxes (abs):
* card1 title `经销商 / 代理商` 253–414 · desc `区域渠道分销，共享产品矩阵与` 211–458 (y 2939–2955) + `供货体系` (y 2963–2979)
* card2 title `礼品团购 / 企业采购` 601–806 · desc `节日礼品、商务定制、礼盒套装` 582–824 (single line, y 2939–2955)
* card3 title `跨境与线上渠道` 989–1148 · desc `直播间、社群、电商平台分销合作` 939–1197 (single line, y 2939–2956)

### 8.5 Gold light‑trail band (bottom)
* Main band: **y 3194–3371** (h ≈ 177), sweeping from the left canvas edge (0, ≈3300) rising to the right, bright core around **(1250, 3300)**; colour ramp `#6A5A45` → `#DAB48B` → `#FBE7C4` (core).
* Secondary trails: **y 3121–3163** (thin arcs), **y 3000–3002**.
* Implement as a full‑bleed decorative PNG/SVG layer with `mix-blend-mode: screen` — not reproducible as pure CSS gradient at this fidelity.

### 8.6 “合作伙伴四大赋能” block
| element | x | y | rel y | style |
|---|---|---:|---:|---|
| Heading `合作伙伴四大赋能` | **610–800** (190 w) | **3045–3066** (22 h) | 434–455 | **fs 24**, weight 700, colour `#E9E7E9`, centred (centre 705) |
| Gold dot left | **581–586** | ≈3053–3058 | — | ⌀ 6, `#C9A87F` |
| Gold dot right | **824–829** | ≈3053–3058 | — | ⌀ 6 |
| Gold rule left | **≈380–580** | **3055–3056** | — | 1 px, gradient transparent→`#6A5F57`→dot |
| Gold rule right | **≈830–1030** | 3055–3056 | — | mirror |
| Column dividers | **x ≈ 420, 703, 998** | y ≈ 3100–3190 | — | 1 px, faint (≈4 % darker) |

4 columns (icon‑left + text block):
| col | icon bbox (abs) | title bbox | title y | desc x start | desc lines |
|---|---|---|---|---|---|
| 1 品牌赋能 | 157–215 × 3115–3170 (crown 58×55) | 235–327 (92) | 3106–3126 | 235 (desc 235–379) | `统一VI · 品牌背书 ·` / `案例素材` |
| 2 技术赋能 | 460–514 × 3114–3169 (chip 54×55) | 530–627 (97) | 3106–3126 | 530 (desc 537–666) | `AI选品工具 ·` / `数据榜单开放使用` |
| 3 供应链赋能 | 746–795 × 3115–3167 (box 49×52) | 810–930 (120) | 3106–3126 | 810 (desc 818–976) | `产地直采 · 品质溯源 ·` / `稳定供货` |
| 4 营销赋能 | 1040–1093 × 3117–3167 (megaphone 53×50) | 1110–1204 (94) | 3106–3126 | 1110 (desc 1114–1295) | `主图详情视频与` / `话术物料支持` |

* title ink 21 px ⇒ **fs 22–23**, weight 700, colour `#E9E7E9`.
* desc: two lines at **y 3142–3158** and **y 3166–3182** (line pitch **24**), **fs 16**, colour `#B4B0B2`. Title bottom 3126 → desc top 3142 = 16.
* column pitch (icon x): 157 → 460 → 746 → 1040 (303 / 286 / 294 — raster drift; use equal 4 columns of the 90→1320 box, pitch 292.5).

### 8.7 CTA row
| element | x | y | w | h | style |
|---|---|---:|---:|---:|---|
| Gold pill | **525–881** | **3234–3304** | 356 | 70 | radius **35** (pill); gradient `#F2D8B4` (top/centre) → `#C0986B` → **`#AB8255` at the right edge**; 1 px outer highlight `#F7E6C9`; shadow `0 10px 30px rgba(0,0,0,.45)` |
| Label `申请成为合作伙伴` | **570–778** (208 w) | 3256–3281 (25 h) | | | **fs 27**, weight 700, colour **`#242543`** (dark navy) |
| Arrow circle | **802–840** | **3251–3290** | ⌀ 39 | | fill **`#172A46`** (sampled #192944/#16294a), white `→` 18 px |
| Secondary link `合作咨询 · 渠道招商` | **924–1118** (195 w) | 3257–3277 (21 h) | | | **fs 20**, weight 500, colour `#DAC19F` |

Vertical gaps: 4‑col desc bottom 3170 → CTA top 3234 = **64**; CTA bottom 3304 → trails 3194+ (trail band already running) ; coop bottom 3372.
Note the CTA pill and its left/right companions are separated by 43 px (881→924).

---

## 9. Footer (y 3373–3827, h 455)

Shares the dark treatment with §8 but darker: **`#12223C` top → `#0D1A32` bottom** (subtle vertical gradient). No rounded corners; runs to canvas bottom.

### 9.1 Four value items (top row)
Row band: icons **y 3417–3467 (h 50)**; text title **3419–3438**; sub **3452–3465**.
| # | icon bbox | title bbox | subtitle bbox |
|---|---|---|---|
| 1 | 126–176 × 3417–3467 (⌀50 globe) | 全球产地直采 198–328 (130 w) | 源头直采 · 品质保障 198–342 (145 w) |
| 2 | 441–487 × ~3417–3467 (⌀46 box) | 四大品类矩阵 511–655 (145) | 全球甄选 · 多元品类 511–655 |
| 3 | 753–795 (⌀42 shield) | 全链品质溯源 819–963 (145) | 全程追溯 · 透明可信 819–963 |
| 4 | 1059–1110 (⌀51 network) | AI 智能选品 1131–1275 (145) | 智能匹配 · 精准推荐 1131–1275 |
| — | icon colour `#F2F1F3` white 1.5‑px strokes | **fs 22**, weight 600, colour `#E5E4E7` | **fs 14–15**, colour `#8A8D9A` |

* icon→text gap = 22 px; icon x pitch: 126 → 441 → 753 → 1059 (315 / 312 / 306).
* column dividers **x = 390, 706, 1010**, 1 px, colour ≈ `#0F1D33` (≈5 % darker than bg), y 3410–3480.
* value row top 3417 − footer top 3373 = **44**; row bottom 3467 → divider 3513 = **46**.

### 9.2 Horizontal divider
| y | thickness | colour | x range |
|---|---|---|---|
| **3513** | **1 px** | **`#21334C`** (lighter than bg) | 88 → ≈1330 |

### 9.3 Brand block (left)
| element | bbox x | bbox y | rel y | size | colour |
|---|---|---|---:|---|---|
| Gold swirl mark | **88–160** (73 w) | **3569–3639** (71 h) | 196–266 | ⌀ ≈ 71 | gold `#C8A57A`/`#A98B5F` |
| 通丝路 | **176–315** (139 w) | **3574–3614** (40 h) | 201–241 | **fs 44**, weight 800 | `#F9F9FA` |
| TONG SILU GROUP | **176–315** | **3624–3634** (11 h) | 251–261 | **fs 14**, ls ≈ 1.5–2 px (139 px / 15 chars) | `#B4B0B7` |
| Slogan `以诚通途 · 利他致远` | **94–327** (233 w) | **3682–3703** (21 h) | 309–330 | **fs 22–23**, weight 500 | **`#C7AC8F`** (gold) |
| Company `上海通丝路国际贸易有限公司` | **91–333** (242 w) | **3727–3743** (16 h) | 354–370 | **fs 19** | `#8E8E96` |

Note: the footer logo mark (bold 3‑arm swirl) **differs from the nav emblem** (fine radiating seal) — flag for brand asset reconciliation.

### 9.4 Link columns (right)
Two columns, 3 rows each.
| column | x0 | x1 | items (top→bottom) |
|---|---:|---:|---|
| A | **811** | 888 | 关于我们 · 品类中心 · AI 智选助手 |
| B | **1041** | 1117 | 选购指南 · 渠道合作 · 联系方式 |

* row ink bands: **3573–3591**, **3621–3639**, **3670–3691** (pitch **48 px**).
* **fs 20**, weight 400–500, colour `#B4B4C1`; hover state not present.
* row 3 of column A contains Latin (`AI `) so it is longer: 810–908.
* column gap: 1041 − 888 = 153.

### 9.5 Bottom light trails
* **y 3740–3761** and **y 3780–3791** gold streaks sweeping from left‑bottom to right, brightest around x 1100–1300 (`#F3D9AE`), on `#0D1A32`.
* Canvas ends at **3827**.
* **No copyright row** — after the company line / link list the footer is artwork only. Nothing exists below y 3791 except trail glow.

---

## 10. Typography & colour summary

### 10.1 Families (inferred — raster has no embedded font data)
| role | best match | notes |
|---|---|---|
| Chinese headings (H1, section titles, wordmark) | **Source Han Sans SC / Noto Sans SC Black–Heavy** (or Alibaba PuHuiTi 3.0 Heavy) | very heavy, tight sidebearings; glyph ink ≈ 0.94–0.97 × em; CJK advance = 1 em (H1 advance 65.4 at 66 px); weight 800–900 |
| Chinese body / card titles | **Source Han Sans SC SemiBold** (titles) / **Regular** (body) | card titles weight 600, body 400 |
| Latin eyebrow / TONG SILU GROUP / numbers 7×24, 01–04 | **geometric sans – Montserrat / Futura / Avenir Next** | uppercase, wide positive tracking (+3–4 px); `×` is a true multiplication sign |
| Fine caption text | same CJK sans Regular, 14–16 px | |

Weight/level map:
| level | size | weight | tracking | line‑height |
|---|---:|---:|---:|---:|
| H1 (hero) | **66** | 900 | 0 | 1.0–1.05 |
| Section heading XL (cats) | **56–58** | 900 | 0 | 1.0–1.1 |
| Section heading L (tools / guides) | **45** | 800 | 0 | 1.1 |
| Section heading (coop) | **44** | 900 | 0 | 1.1 |
| Footer wordmark | **44** | 800 | 0 | 1.0 |
| Panel heading | **28** | 700 | 0 | 1.2 |
| Coop CTA label | **27** | 700 | 0 | 1.2 |
| Card title (cats/tools/guides/coop) | **23–25** | 600 | 0 | 1.25 |
| Sub‑section heading (4赋能) | **24** | 700 | 0 | 1.2 |
| Hero/coop subtitle | **21–24** | 400 | 0 | 1.4–1.55 (hero 33 px pitch) |
| Nav / buttons / links | **20** | 500 | 0 | 1.2 |
| Coop footer link | **20** | 400–500 | 0 | 48 px pitch |
| Body / card desc | **16** | 400 | 0 | 1.4 |
| Small (status, captions, footer sub) | **14–15** | 400 | 0 | 1.4 |
| Eyebrow caps | **15** | 500 | **+2–3 px** (≈2.5 measured: 336 px / 28 chars) | 1.0 |
| TONG SILU GROUP | **12–14** | 500 | **+1.5–2.5 px** (146 px / 15 chars) | 1.0 |

### 10.2 Palette (hex + usage)
| token | hex | where used |
|---|---|---|
| `navy-900` | **#0B1A3A** | logo, nav items, cats heading `#0B1D46`, panel title `#171C3E`, card titles `#17224C` |
| `ink-black` | **#080707** | tools & guides section headings only (measured near‑black — recom‑mend unifying to navy‑900) |
| `white` | **#FFFFFF** | H1, coop heading, footer wordmark |
| `gold-500` | **#C5A175** | diamonds, emblem, icon strokes, arrow buttons |
| `gold-600` | **#A97F52** | CTA gradient right edge, wine‑glass icon |
| `gold-200` | **#E8DCC0** | hero CTA label |
| `gold-300` | **#D2B898** | coop subtitle, secondary link `#DAC19F` |
| `gold-100` | **#F2D8B4** | CTA gradient highlight, light‑trail core `#FBE7C4` |
| `cream-rule` | **#C6A585** | heading rules, panel rules (`#CEAF97`) |
| `text-body` | **#97969A** | cats desc, guides desc `#A2A0A3`, tools desc `#ADACAE`, panel desc `#97979C` |
| `text-muted-dark` | **#8A8D9A** | footer sub captions |
| `text-on-dark` | **#B3B5BD** | coop card desc |
| `link-footer` | **#B4B4C1** | footer links |
| `bg-nav` | **#FCFCFC** | nav |
| `bg-cats` | **#F7F7F9** | categories section |
| `bg-tools` | **#F4F4F7** | tools section (→ `#F0F0F4`) |
| `bg-guides` | **#F9F9FA** | guides section |
| `card-light` | **#FBFAFB → #F9F8F9** | tools cards; cats info `#F6F6F6`; guides info `#FAF9F9` |
| `panel-wash` | **#FDFDFE → #EFEFF4** | AI capability sheet |
| `dark-hero` | **#071630** | hero base (glow `#123360`) |
| `dark-coop` | **#0A1428 → #13233C** | cooperation section |
| `dark-footer` | **#12223C → #0D1A32** | footer |
| `navy-cta` | **#242543** / **#172A46** | coop CTA label / arrow circle |
| `violet-top` / `violet-bottom` | **#8173F1** / **#5F5CD9** | AI card send button |
| `blue-avatar-top` / `blue-avatar-bottom` | **#8491EE** / **#3F68E8** | AI avatar |
| `dot-blue` | **#4D67C0** | AI status dot 1 |
| `divider-dark` | **#21334C** | footer divider |
| `shadow` | **rgba(0,0,0,.05–.08)** on light; **rgba(0,0,0,.35–.45)** on dark | cards / glass / CTA |

---

## 11. Copy (verbatim, in order)

> ⚠️ Pixel‑level reading of the raster. Three lines in the AI card status list are visibly garbled in the source image (likely AI‑generation artifacts); the intent is almost certainly the same string repeated 3× with fading opacity. Recommended production text is marked.

**Nav:** `首页` · `道地中药材` · `宠物生活` · `精品红酒` · `臻品酒具` · `AI 智选` · `关于我们` · (icons only, no labels)

**Logo lockup:** `通丝路` · `TONG SILU GROUP`

**Hero**
1. `TECH-POWERED GLOBAL SOURCING`
2. `用算法甄选全球好物`
3. `通丝路集团 · 以数据与技术连接道地药材、宠物生活、` / `精品红酒与臻品酒具`
4. CTA: `体验 AI 智选助手` →  · link: `浏览品类`

**AI card**
1. `AI 智选助手`
2. `7×24小时在线，为你推荐更合适的选择`
3. bubble: `送长辈、预算300、不辣口的红酒，` / `为你智能推荐...`
4. status 1: `正在为你分析需求...`
5. status 2: **observed** `正在语言人析需求...` → **recommended** `正在为你分析需求...`
6. status 3: **observed** `正在为你你分需求...` → **recommended** `正在为你分析需求...`
7. input placeholder: `告诉我你的需求...`

**AI capability panel**
1. `AI 智选助手 · 7×24 为你选对好物`
2. `智能导购` — `自然语言说需求，一键匹配`
3. `个性匹配` — `按场景人群偏好推荐`
4. `品鉴科普` — `产地工艺年份口感解读`
5. `养护咨询` — `喂养与保存方法答疑`

**Four categories**
1. `四大品类 品质矩阵`
2. `从道地药材到餐桌酒具，全链路甄选全球好物`
3. `01` `道地中药材` — `溯源产地 · 匠心甄选`
4. `02` `宠物生活` — `科学喂养 · 陪伴成长`
5. `03` `精品红酒` — `丝路酒庄 · 年份陈酿`
6. `04` `臻品酒具` — `匠心工艺 · 品鉴搭配`

**Tools**
1. `技术驱动的选品与体验`
2. `自研算法与工具，让每一次选择有依据`
3. `红酒配餐配杯推荐器` — `输入菜系口味预算，智能匹配酒款与杯型`
4. `好物匹配引擎` — `多维度标签匹配，个性推荐组合`
5. `溯源品鉴知识库` — `产地工艺年份储存结构化解读`

**Guides**
1. `选购指南与榜单`
2. `专业榜单与实用指南，让选择更简单`
3. `红酒性价比榜` — `年份产区与口碑横评`
4. `道地药材溯源指南` — `产地等级与工艺解读`
5. `宠物喂养建议` — `按年龄体重科学喂养`
6. `酒具搭配知识` — `杯型选择与保养方法`

**Dark cooperation**
1. `渠道合作 · 品牌与技术共建`
2. `诚邀经销商、代理商、礼品团购与跨境渠道，共售通丝路产品与品牌`
3. `经销商 / 代理商` — `区域渠道分销，共享产品矩阵与` / `供货体系`
4. `礼品团购 / 企业采购` — `节日礼品、商务定制、礼盒套装`
5. `跨境与线上渠道` — `直播间、社群、电商平台分销合作`
6. `合作伙伴四大赋能`
7. `品牌赋能` — `统一VI · 品牌背书 ·` / `案例素材`
8. `技术赋能` — `AI选品工具 ·` / `数据榜单开放使用`
9. `供应链赋能` — `产地直采 · 品质溯源 ·` / `稳定供货`
10. `营销赋能` — `主图详情视频与` / `话术物料支持`
11. CTA: `申请成为合作伙伴` · secondary: `合作咨询 · 渠道招商`

**Footer**
1. `全球产地直采` — `源头直采 · 品质保障`
2. `四大品类矩阵` — `全球甄选 · 多元品类`
3. `全链品质溯源` — `全程追溯 · 透明可信`
4. `AI 智能选品` — `智能匹配 · 精准推荐`
5. `通丝路` · `TONG SILU GROUP`
6. `以诚通途 · 利他致远`
7. `上海通丝路国际贸易有限公司`
8. Column A: `关于我们` · `品类中心` · `AI 智选助手`
9. Column B: `选购指南` · `渠道合作` · `联系方式`
10. *(no copyright / ICP row in the draft)*

---

## 12. Spacing summary (all px, absolute y)

| from → to | gap |
|---|---:|
| nav height | 83 |
| hero top 83 → eyebrow top 210 | **127** |
| eyebrow bottom 221 → gold rule 235 | **14** |
| gold rule 236 → H1 top 255 | **19** |
| H1 bottom 318 → subtitle top 349 | **31** |
| subtitle line pitch (349→382) | **33** |
| subtitle bottom 402 → CTA top 455 | **53** |
| CTA bottom 508 → (hero bottom 703) | 195 |
| hero bottom 703 ↔ panel top 678 | **−25 (overlap)** |
| panel top 678 → panel heading top 735 | **57** |
| panel heading bottom 761 → circle top 797 | **36** |
| circle bottom 878 → column title top 898 | **20** |
| column title bottom 919 → desc top 935 | **16** |
| desc bottom 951 → panel bottom 1018 | **67** |
| panel bottom 1018 → cats heading top 1088 | **70** |
| cats heading bottom 1140 → subtitle 1163 | **23** |
| cats subtitle bottom 1181 → cards 1222 | **41** |
| cats cards bottom 1629 → section end 1667 | **38** |
| tools section 1668 → heading 1712 | **44** |
| tools heading bottom 1753 → subtitle 1780 | **27** |
| tools subtitle 1800 → cards 1831 | **31** |
| tools cards bottom 2102 → section end 2138 | **36** |
| guides section 2139 → heading 2179 | **40** |
| guides heading 2221 → subtitle 2245 | **24** |
| guides subtitle 2263 → cards 2297 | **34** |
| guides cards bottom 2574 → section end 2610 | **36** |
| coop top 2611 → heading 2667 | **56** |
| coop heading 2708 → subtitle 2736 | **28** |
| coop subtitle 2756 → glass cards 2800 | **44** |
| glass cards bottom 3002 → 4‑col heading 3045 | **43** |
| 4‑col heading 3066 → column titles 3106 | **40** |
| 4‑col desc bottom 3182 → CTA top 3234 | **52** |
| CTA bottom 3304 → coop end 3372 | 68 |
| footer top 3373 → value icons 3417 | **44** |
| value row bottom 3467 → divider 3513 | **46** |
| divider 3513 → brand mark top 3569 | **56** |
| brand mark bottom 3639 → slogan 3682 | **43** |
| slogan 3703 → company 3727 | **24** |
| company bottom 3743 → trails 3740 | ~0 |
| footer bottom | 3827 |

Card‑internal spacing (all card types): image → title **25** (cats image 1521 → title 1546; guides 2478 → 2499); title → desc **16–17**; card bottom padding **24–32**.

---

## 13. Uncertainties (ranked)

1. **Font family** — the PNG is a raster composite with no font metadata. Sizes are derived from ink bboxes + PingFang/Noto calibration (ink‑height/em ≈ 0.93). Expect ±1–2 px on every font‑size; weights are visual estimates (800–900 for headings).
2. **AI card translucency** — the card is semi‑transparent glass over artwork; the effective colours `#E9EBF3→#F2F3F8` are composites. Re‑create with `backdrop-filter: blur(N)` + `rgba(255,255,255,.82)`. Backdrop blur radius is not measurable from a still (impression: **~14–20 px**).
3. **Decorative artwork** (earth, city, gold trails, constellation, coop globe, star field) is photographic/raster art baked into the background. Positions above are bboxes/arcs of the visible features, not reproducible vector geometry. All such blocks must be exported as image assets.
4. **Inconsistent heading ink colours** — cats/panel headings are navy `#0B1D46`/`#0E1844`, tools/guides headings measure near‑black `#080707`. This may be a rendering artifact of the mock; decide one token for production.
5. **Section grids disagree** (cats 1290, tools 1223, guides 1229, coop cards 1073 wide). Either reproduce the drift faithfully or normalise to one 1290 (or 1224) content grid — visual diff is only 6–8 %.
6. **Garbled status strings** in the AI card (§11) — treat as placeholder.
7. **Panel / category column centres drift** by up to 13 px from an even split; measured values are listed, nominal equal splits are acceptable.
8. **Radii** are squircle‑smoothed in the mock; each is reported with the circle‑fit range. Use the upper value for a calmer look (hero panel 40, coop 24, cards 16/20/14, pills 27/28.5/35).
