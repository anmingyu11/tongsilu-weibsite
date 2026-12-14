/**
 * 六条产品线的中英双语事实数据（GEO/SEO 页面的唯一数据源）。
 *
 * 原则：只写能确认的事实（产地、品种、场景、信息维度）。
 * 价格、评分、认证、库存、起订量、交期等没有真实数值的字段一律留空，
 * 在页面与结构化数据里都不出现，避免编造。
 *
 * slug 中英共用，方便 hreflang 一一对应：
 *   /products/<slug>  ↔  /en/products/<slug>
 */

export type Locale = "zh" | "en";

export type ProductLineSpec = {
  label: string;
  value: string;
  /** true = 可确认的事实值，会同时进入 Product.additionalProperty；false 只做页面说明 */
  confirmed?: boolean;
};

export type ProductLineFaq = { question: string; answer: string };

export type ProductLineCopy = {
  name: string;
  tagline: string;
  /** 索引页卡片上的一句话 */
  summary: string;
  /** 详情页「产品线概述」的段落 */
  intro: string[];
  /** 页面展示的信息维度 */
  dimensions: string[];
  specs: ProductLineSpec[];
  faq: ProductLineFaq[];
  seo: { title: string; description: string };
};

export type ProductLine = {
  slug: string;
  /** 关联 lib/catalog.ts 的品类 slug，用于内链与面包屑说明 */
  categorySlug?: string;
  zh: ProductLineCopy;
  en: ProductLineCopy;
};

export const PRODUCT_LINES: ProductLine[] = [
  {
    slug: "georgian-wine",
    categorySlug: "fine-wine",
    zh: {
      name: "格鲁吉亚红酒",
      tagline: "格鲁吉亚产区葡萄酒 · 宴请与礼赠",
      summary: "格鲁吉亚产区葡萄酒，按酒款提供年份、葡萄品种与酒精度等标签信息。",
      intro: [
        "格鲁吉亚红酒是通丝路精品红酒产品线的核心部分。我们按酒款提供年份、葡萄品种、酒精度与容量等标签信息，并给出配餐、杯型与储存建议，方便餐饮、礼赠与团购场景选酒。",
        "网站不公开标价：红酒按年份、酒款与批次供货，价格随批次与渠道政策变化，提交询价后由渠道团队按实际需求报价。",
      ],
      dimensions: [
        "产地：格鲁吉亚",
        "酒款信息：年份、葡萄品种、酒精度、容量",
        "使用场景：宴请、礼赠、企业团购",
        "配套支持：配餐与杯型建议",
      ],
      specs: [
        { label: "产地", value: "格鲁吉亚", confirmed: true },
        { label: "产品形态", value: "瓶装葡萄酒", confirmed: true },
        {
          label: "酒款信息",
          value: "年份、葡萄品种、酒精度、容量，以酒标与随附文件为准",
        },
        { label: "供货方式", value: "按订单与渠道确认" },
      ],
      faq: [
        {
          question: "网站为什么不标价？",
          answer:
            "红酒按年份、酒款与批次供货，价格随批次和渠道政策变化。网站不公开标价，提交询价后由渠道团队按实际需求报价。",
        },
        {
          question: "能提供哪些酒款信息？",
          answer:
            "以酒标与随附文件为准，可提供年份、葡萄品种、酒精度、容量等标签信息，并附配餐与储存建议。",
        },
        {
          question: "是否支持礼盒与团购？",
          answer:
            "支持。礼盒与团购按数量与包装需求确认，具体方案与报价由渠道团队提供。",
        },
        {
          question: "如何申请样品？",
          answer:
            "在申请页选择「样品申请」提交需求，样品的提供方式与费用按实际情况沟通确认。",
        },
      ],
      seo: {
        title: "格鲁吉亚红酒 · 产品线与供货信息",
        description:
          "通丝路格鲁吉亚红酒产品线：按酒款标注年份、葡萄品种、酒精度与容量，提供配餐与杯型建议，面向宴请、礼赠与渠道团购。网站不公开标价，按需询价。",
      },
    },
    en: {
      name: "Georgian Wine",
      tagline: "Georgian-origin wine for dining, gifting and wholesale",
      summary:
        "Georgian-origin wine with label facts — year, grape variety and ABV — published per wine.",
      intro: [
        "Georgian wine is the core of our fine-wine line. For each wine we publish the label facts — year, grape variety, ABV and volume — together with pairing, glassware and storage guidance, so buyers can select with confidence for dining, gifting and group orders.",
        "No list prices are published: wine is supplied by vintage, wine and batch, and price follows batch and channel terms. Send an inquiry and our team quotes against your actual requirement.",
      ],
      dimensions: [
        "Origin: Georgia",
        "Label facts: year, grape variety, ABV, volume",
        "Use cases: dining, gifting, corporate orders",
        "Support: pairing and glassware guidance",
      ],
      specs: [
        { label: "Origin", value: "Georgia", confirmed: true },
        { label: "Product form", value: "Bottled wine", confirmed: true },
        {
          label: "Label facts",
          value: "Year, grape variety, ABV, volume — as stated on the label",
        },
        { label: "Supply", value: "Confirmed per order and channel" },
      ],
      faq: [
        {
          question: "Why is there no price on the website?",
          answer:
            "Wine is supplied by vintage, wine and batch, and price follows batch and channel terms. We quote against your actual requirement instead of publishing a list price.",
        },
        {
          question: "What information do you provide per wine?",
          answer:
            "The facts stated on the label and accompanying documents: year, grape variety, ABV and volume, plus pairing and storage guidance.",
        },
        {
          question: "Do you support gift boxes and group orders?",
          answer:
            "Yes. Gift packaging and group orders are confirmed against quantity and packaging requirements, and our channel team issues the offer.",
        },
        {
          question: "How do I request a sample?",
          answer:
            "Submit a sample request on the application page; sample availability and cost are confirmed case by case.",
        },
      ],
      seo: {
        title: "Georgian Wine · Product Line and Supply Information",
        description:
          "TONG SILU GROUP's Georgian wine line: year, grape variety, ABV and volume as stated on the label, with pairing and glassware guidance. Quote-based supply for gifting, dining and channel buyers.",
      },
    },
  },
  {
    slug: "guizhou-baijiu",
    zh: {
      name: "贵州白酒",
      tagline: "贵州产区白酒 · 宴请与礼赠",
      summary: "贵州产区白酒，香型、酒精度与净含量按具体酒款标签标注。",
      intro: [
        "贵州白酒是通丝路酒类产品线的一部分，主要服务宴请、礼赠与团购场景。香型、酒精度、净含量与包装规格以具体酒款的标签与随附文件为准，网站不做统一描述。",
        "选品时可以先说明用途、口味偏好与数量，我们会按酒款提供对应信息与报价。",
      ],
      dimensions: [
        "产地：贵州",
        "酒款信息：香型、酒精度、净含量",
        "使用场景：宴请、礼赠、团购",
        "包装：整箱与礼盒按需求确认",
      ],
      specs: [
        { label: "产地", value: "贵州", confirmed: true },
        { label: "产品形态", value: "瓶装白酒", confirmed: true },
        { label: "酒款信息", value: "香型、酒精度、净含量，以酒标与随附文件为准" },
        { label: "包装与供货", value: "整箱或礼盒，按订单确认" },
      ],
      faq: [
        {
          question: "香型是固定的吗？",
          answer:
            "不统一。不同酒款的香型不同，具体以该款酒的标签与随附文件为准；选品时可先说明用途与口味偏好。",
        },
        {
          question: "网站上为什么不写价格？",
          answer:
            "白酒价格与酒款、规格、数量及渠道政策相关。网站不公开标价，提交询价后按实际需求报价。",
        },
        {
          question: "能用于宴请与礼赠吗？",
          answer:
            "可以，这也是该产品线的主要场景。礼盒与批量需求按数量与包装要求确认。",
        },
        {
          question: "有检测报告或资质文件吗？",
          answer:
            "可按酒款提供可提供的批次与随附文件；目标市场需要的资质与检测，由双方在合作前按项目要求确认。",
        },
      ],
      seo: {
        title: "贵州白酒 · 产品线与供货信息",
        description:
          "通丝路贵州白酒产品线：香型、酒精度与净含量以具体酒款标签为准，面向宴请、礼赠与团购渠道供货。网站不公开标价，按酒款、规格与数量报价。",
      },
    },
    en: {
      name: "Guizhou Baijiu",
      tagline: "Baijiu from Guizhou for banquets, gifting and group orders",
      summary:
        "Baijiu from Guizhou with aroma type, ABV and net content stated per product.",
      intro: [
        "Guizhou baijiu is part of our spirits line and mainly serves banquets, gifting and group orders. Aroma type, ABV, net content and pack size are stated per product on the label and accompanying documents, not generalised here.",
        "Tell us the occasion, flavour preference and quantity, and we respond with the matching product information and an offer.",
      ],
      dimensions: [
        "Origin: Guizhou",
        "Label facts: aroma type, ABV, net content",
        "Use cases: banquets, gifting, group orders",
        "Packing: cartons or gift boxes, confirmed per order",
      ],
      specs: [
        { label: "Origin", value: "Guizhou", confirmed: true },
        { label: "Product form", value: "Bottled baijiu", confirmed: true },
        {
          label: "Label facts",
          value: "Aroma type, ABV, net content — as stated on the label",
        },
        { label: "Packing and supply", value: "Cartons or gift boxes, confirmed per order" },
      ],
      faq: [
        {
          question: "Is the aroma type fixed?",
          answer:
            "No — different products carry different aroma types. The label and accompanying documents of each product are authoritative; tell us the occasion and flavour preference when selecting.",
        },
        {
          question: "Why is there no price on the website?",
          answer:
            "Price depends on the product, specification, quantity and channel terms. We quote against your actual requirement rather than publishing a list price.",
        },
        {
          question: "Can it be used for banquets and gifting?",
          answer:
            "Yes — those are the main use cases for this line. Gift packaging and volume orders are confirmed against quantity and packaging requirements.",
        },
        {
          question: "Are test reports or certificates available?",
          answer:
            "Batch documents available for each product can be shared. Certificates or testing required by the target market are confirmed by both sides per project before cooperation.",
        },
      ],
      seo: {
        title: "Guizhou Baijiu · Product Line and Supply Information",
        description:
          "TONG SILU GROUP's Guizhou baijiu line: aroma type, ABV and net content as stated on each label, supplied for banquets, gifting and group orders. Quote-based, no list prices published.",
      },
    },
  },
  {
    slug: "gansu-herbs",
    categorySlug: "herbs",
    zh: {
      name: "甘肃党参 · 黄芪 · 当归",
      tagline: "甘肃产地药材 · 规格与批次可查",
      summary: "甘肃产地党参、黄芪、当归，按规格与等级供货，可提供批次信息。",
      intro: [
        "道地中药材产品线覆盖甘肃产地党参、黄芪、当归等常用品种，按规格与等级分级供货，可提供批次信息与可提供的质检文件，具体以订单与批次为准。",
        "中药材用于日常食材与传统调理场景。我们不做医疗功效承诺，相关内容不替代专业医师建议，特殊人群请遵医嘱。",
      ],
      dimensions: [
        "产地：甘肃",
        "品种：党参、黄芪、当归",
        "信息维度：规格、等级、批次",
        "合规口径：不做医疗功效承诺",
      ],
      specs: [
        { label: "产地", value: "甘肃", confirmed: true },
        { label: "品种", value: "党参、黄芪、当归", confirmed: true },
        { label: "形态", value: "干制药材，具体形态按订单确认" },
        { label: "批次与文件", value: "可提供批次信息与可提供的质检文件" },
      ],
      faq: [
        {
          question: "是甘肃产地的药材吗？",
          answer:
            "是。该产品线的党参、黄芪、当归按甘肃产地组织货源，具体批次与等级在订单中确认。",
        },
        {
          question: "能提供质检文件吗？",
          answer:
            "可按批次提供可提供的质检文件。如需特定检测项目，请在下单前说明目标市场与标准要求。",
        },
        {
          question: "药材有治疗功效吗？",
          answer:
            "我们不做医疗功效承诺。中药材属于食材与传统调理范畴，不替代专业医师建议，特殊人群请遵医嘱。",
        },
        {
          question: "支持哪些合作方式？",
          answer:
            "支持批发、渠道分销与按规格定制包装。可在申请页提交需求，我们按品种、规格与数量报价。",
        },
      ],
      seo: {
        title: "甘肃党参、黄芪、当归 · 产品线",
        description:
          "通丝路甘肃党参、黄芪、当归产品线：按规格与等级供货，可提供批次信息与可提供的质检文件。中药材不做医疗功效承诺，不替代专业医师建议。",
      },
    },
    en: {
      name: "Gansu Codonopsis, Astragalus and Angelica",
      tagline: "Gansu-origin botanicals with specification and batch records",
      summary:
        "Codonopsis, astragalus and angelica from Gansu, graded by specification with batch records available.",
      intro: [
        "Our botanical ingredients line covers codonopsis, astragalus and angelica from Gansu, graded by specification, with batch information and the quality documents available for each batch.",
        "These botanicals are supplied as food and traditional-wellness ingredients. We make no medical or therapeutic claims; nothing here replaces professional medical advice, and specific groups should follow their physician's guidance.",
      ],
      dimensions: [
        "Origin: Gansu",
        "Botanicals: codonopsis, astragalus, angelica",
        "Data: specification, grade, batch",
        "Compliance: no medical or therapeutic claims",
      ],
      specs: [
        { label: "Origin", value: "Gansu", confirmed: true },
        { label: "Botanicals", value: "Codonopsis, astragalus, angelica", confirmed: true },
        { label: "Form", value: "Dried botanicals, form confirmed per order" },
        { label: "Batch records", value: "Batch information and available quality documents" },
      ],
      faq: [
        {
          question: "Are the botanicals sourced from Gansu?",
          answer:
            "Yes. Codonopsis, astragalus and angelica in this line are sourced from Gansu; the exact batch and grade are confirmed in the order.",
        },
        {
          question: "Can you provide quality documents?",
          answer:
            "Available quality documents are provided per batch. If you need specific tests, tell us the target market and standard requirements before ordering.",
        },
        {
          question: "Do these botanicals have therapeutic effects?",
          answer:
            "We make no medical claims. They are supplied as food and traditional-wellness ingredients, do not replace professional medical advice, and specific groups should follow their physician's guidance.",
        },
        {
          question: "Which cooperation models do you support?",
          answer:
            "Wholesale, channel distribution and packaging to your specification. Submit your requirement on the application page and we quote by botanical, specification and quantity.",
        },
      ],
      seo: {
        title: "Gansu Codonopsis, Astragalus and Angelica · Product Line",
        description:
          "TONG SILU GROUP supplies Gansu-origin codonopsis, astragalus and angelica graded by specification, with batch records and available quality documents. No medical claims are made.",
      },
    },
  },
  {
    slug: "pet-supplies",
    categorySlug: "pets",
    zh: {
      name: "宠物用品",
      tagline: "宠物日常与喂养用品 · 批发与零售供货",
      summary: "宠物日常使用与喂养相关用品，面向批发、零售与电商渠道。",
      intro: [
        "宠物用品产品线覆盖宠物日常使用与喂养相关用品，面向批发商、零售商与电商渠道供货。材质、规格与包装以具体款式与随附文件为准。",
        "如需贴牌或定制包装，可按项目确认 OEM/ODM 方案；起订量与交期按款式与定制内容确认，网站不写统一数值。",
      ],
      dimensions: [
        "渠道：批发、零售、电商",
        "信息维度：材质、规格、包装",
        "定制：OEM/ODM 按项目确认",
        "场景：日常使用与喂养",
      ],
      specs: [
        { label: "供货渠道", value: "批发、零售、电商", confirmed: true },
        {
          label: "产品范围",
          value: "宠物日常使用与喂养相关用品",
          confirmed: true,
        },
        { label: "材质与规格", value: "以具体款式与随附文件为准" },
        { label: "定制", value: "OEM/ODM 按项目确认" },
      ],
      faq: [
        {
          question: "有起订量要求吗？",
          answer:
            "起订量按款式与定制方式不同。网站不写统一数值，请提交需求后由业务确认。",
        },
        {
          question: "支持贴牌或定制包装吗？",
          answer:
            "支持按项目确认的 OEM/ODM 方案，包含贴牌与包装定制，具体以样品与合同为准。",
        },
        {
          question: "产品有哪些认证？",
          answer:
            "不同目标市场要求不同。我们按项目提供可提供的文件，认证需求与办理方式在合作前确认。",
        },
        {
          question: "如何获取报价？",
          answer:
            "在申请页提交「询价」，说明品类、规格、数量与目标市场，我们会按需求回复。",
        },
      ],
      seo: {
        title: "宠物用品 · 产品线与供货信息",
        description:
          "通丝路宠物用品产品线：覆盖宠物日常使用与喂养相关用品，面向批发、零售与电商渠道供货，材质、规格与包装以具体款式为准，支持按项目确认的 OEM/ODM。",
      },
    },
    en: {
      name: "Pet Supplies",
      tagline: "Everyday and feeding products for pets, wholesale and retail",
      summary:
        "Everyday and feeding products for pets, supplied to wholesale, retail and e-commerce buyers.",
      intro: [
        "Our pet supplies line covers products for everyday pet use and feeding, supplied to wholesalers, retailers and e-commerce channels. Material, specification and packaging follow the specific item and its accompanying documents.",
        "Private label and custom packaging are handled as an OEM/ODM project. MOQ and lead time depend on the item and the customisation scope, so no single figure is published here.",
      ],
      dimensions: [
        "Channels: wholesale, retail, e-commerce",
        "Data: material, specification, packaging",
        "Customisation: OEM/ODM per project",
        "Use: everyday use and feeding",
      ],
      specs: [
        { label: "Channels", value: "Wholesale, retail, e-commerce", confirmed: true },
        {
          label: "Product scope",
          value: "Products for everyday pet use and feeding",
          confirmed: true,
        },
        { label: "Material and specification", value: "As per item and accompanying documents" },
        { label: "Customisation", value: "OEM/ODM confirmed per project" },
      ],
      faq: [
        {
          question: "Is there a minimum order quantity?",
          answer:
            "MOQ differs by item and customisation. No single figure is published — submit your requirement and our team confirms it.",
        },
        {
          question: "Do you support private label or custom packaging?",
          answer:
            "Yes, as an OEM/ODM project confirmed case by case, including private label and packaging customisation, subject to samples and contract.",
        },
        {
          question: "Which certifications do the products carry?",
          answer:
            "Requirements differ by target market. We provide the documents available for each project; certification needs and who handles them are confirmed before cooperation.",
        },
        {
          question: "How do I get a quote?",
          answer:
            "Submit a request on the application page with category, specification, quantity and target market, and we reply against your requirement.",
        },
      ],
      seo: {
        title: "Pet Supplies · Product Line and Supply Information",
        description:
          "TONG SILU GROUP's pet supplies line: everyday and feeding products for pets supplied to wholesale, retail and e-commerce buyers, with OEM/ODM handled per project.",
      },
    },
  },
  {
    slug: "jewelry",
    zh: {
      name: "饰品",
      tagline: "饰品品类 · 批发、礼赠与定制",
      summary: "饰品品类，材质、工艺与尺寸按具体款式提供，支持按项目打样。",
      intro: [
        "饰品产品线面向批发、零售与礼赠渠道供货。材质、工艺、尺寸与包装以具体款式和随附文件为准，网站不预设材质等级。",
        "如有个性化需求，可按项目确认打样与生产安排，包装可与外包装盒产品线配合。",
      ],
      dimensions: [
        "渠道：批发、零售、礼赠",
        "信息维度：材质、工艺、尺寸、包装",
        "定制：打样与生产按项目确认",
        "场景：日常佩戴与礼赠",
      ],
      specs: [
        { label: "供货渠道", value: "批发、零售、礼赠", confirmed: true },
        { label: "材质与工艺", value: "以具体款式与随附文件为准" },
        { label: "尺寸与配色", value: "按款式提供，可定制部分按项目确认" },
        { label: "包装", value: "常规包装或定制包装，按需求确认" },
      ],
      faq: [
        {
          question: "材质是什么？",
          answer:
            "不同款式材质不同，我们不统一标注。具体款式的材质与工艺以样品、标签与随附文件为准。",
        },
        {
          question: "可以先打样吗？",
          answer:
            "可按项目确认打样安排，样品周期与费用根据款式与工艺沟通确定。",
        },
        {
          question: "支持定制包装吗？",
          answer:
            "支持。包装形式可与外包装盒产品线配合，按需求确认结构、材质与印刷。",
        },
        {
          question: "有检测报告吗？",
          answer:
            "按款式提供可提供的检测文件；如目标市场有强制要求，请在合作前说明。",
        },
      ],
      seo: {
        title: "饰品 · 产品线与供货信息",
        description:
          "通丝路饰品产品线：面向批发、零售与礼赠渠道，材质、工艺与尺寸以具体款式为准，支持按项目确认的打样与定制包装。",
      },
    },
    en: {
      name: "Jewelry and Accessories",
      tagline: "Jewelry and accessories for wholesale, gifting and custom projects",
      summary:
        "Jewelry and accessories with material, craft and size stated per style; sampling handled per project.",
      intro: [
        "Our jewelry and accessories line is supplied to wholesale, retail and gifting channels. Material, craft, size and packaging follow the specific style and its accompanying documents — no material grade is claimed in advance.",
        "For custom work, sampling and production are confirmed as a project, and packaging can be coordinated with our packaging boxes line.",
      ],
      dimensions: [
        "Channels: wholesale, retail, gifting",
        "Data: material, craft, size, packaging",
        "Customisation: sampling and production per project",
        "Use: everyday wear and gifting",
      ],
      specs: [
        { label: "Channels", value: "Wholesale, retail, gifting", confirmed: true },
        { label: "Material and craft", value: "As per style and accompanying documents" },
        { label: "Size and finish", value: "Per style; custom options confirmed per project" },
        { label: "Packaging", value: "Standard or custom packaging, confirmed per requirement" },
      ],
      faq: [
        {
          question: "What material are the products made of?",
          answer:
            "Material differs by style, so no single answer is published. The sample, label and accompanying documents for each style are authoritative.",
        },
        {
          question: "Can you produce a sample first?",
          answer:
            "Yes, sampling is arranged as a project; lead time and cost are confirmed against the style and craft involved.",
        },
        {
          question: "Do you support custom packaging?",
          answer:
            "Yes. Packaging can be coordinated with our packaging boxes line, with structure, material and printing confirmed per requirement.",
        },
        {
          question: "Are test reports available?",
          answer:
            "Available test documents are provided per style. If your target market has mandatory requirements, tell us before cooperation.",
        },
      ],
      seo: {
        title: "Jewelry and Accessories · Product Line and Supply Information",
        description:
          "TONG SILU GROUP's jewelry and accessories line: material, craft and size stated per style, supplied to wholesale, retail and gifting channels with custom sampling per project.",
      },
    },
  },
  {
    slug: "packaging-boxes",
    zh: {
      name: "外包装盒",
      tagline: "结构与印刷定制 · 礼盒与外箱",
      summary: "礼盒与外箱包装定制，结构、材质与印刷按项目确认。",
      intro: [
        "外包装盒产品线服务于自有产品与客户定制需求，可配合红酒、白酒、中药材、宠物用品与饰品的礼盒与外箱场景。",
        "结构、材质、印刷工艺、起订量与交期按项目确认，网站不写统一数值；常规流程是需求确认、打样、再进入批量生产。",
      ],
      dimensions: [
        "场景：礼盒、外箱、组合装",
        "定制项：结构、材质、印刷工艺",
        "流程：需求确认 → 打样 → 批量",
        "配套：可与酒类、饰品产品线组合",
      ],
      specs: [
        { label: "用途", value: "礼盒与外箱包装", confirmed: true },
        {
          label: "配套品类",
          value: "酒类、食品、宠物用品、饰品",
          confirmed: true,
        },
        { label: "材质与工艺", value: "按项目需求确认" },
        { label: "起订量与交期", value: "按项目确认" },
      ],
      faq: [
        {
          question: "可以先出样品吗？",
          answer:
            "可以。常规流程是确认结构与印刷需求后打样，样品周期与费用按项目沟通确定。",
        },
        {
          question: "起订量是多少？",
          answer:
            "起订量取决于盒型、材质与印刷工艺。网站不写统一数值，请提交需求后确认。",
        },
        {
          question: "能配合现有产品做礼盒吗？",
          answer:
            "可以。礼盒可与红酒、白酒、中药材、宠物用品与饰品组合设计，按套装内容确认结构。",
        },
        {
          question: "印刷文件有什么要求？",
          answer:
            "常规需要可编辑的矢量稿与尺寸标注；具体文件规范在打样前由双方确认。",
        },
      ],
      seo: {
        title: "外包装盒定制 · 产品线与供货信息",
        description:
          "通丝路外包装盒产品线：面向酒类、食品、宠物用品与饰品的礼盒与外箱需求，结构、材质、印刷与打样按项目确认。",
      },
    },
    en: {
      name: "Packaging Boxes",
      tagline: "Structural and printed packaging for gift sets and cartons",
      summary:
        "Gift boxes and cartons built to your structure, material and printing requirements.",
      intro: [
        "Our packaging boxes line serves both our own products and customer projects, covering gift boxes and shipping cartons for wine, baijiu, botanicals, pet supplies and jewelry.",
        "Structure, material, printing, MOQ and lead time are confirmed per project rather than published as fixed figures; the usual path is requirement, sample, then volume production.",
      ],
      dimensions: [
        "Use: gift boxes, cartons, multi-item sets",
        "Customisation: structure, material, printing",
        "Process: requirement, sample, volume",
        "Fit: pairs with the wine and jewelry lines",
      ],
      specs: [
        { label: "Use", value: "Gift boxes and shipping cartons", confirmed: true },
        {
          label: "Pairs with",
          value: "Wine, food, pet supplies, jewelry",
          confirmed: true,
        },
        { label: "Material and craft", value: "Confirmed per project requirement" },
        { label: "MOQ and lead time", value: "Confirmed per project" },
      ],
      faq: [
        {
          question: "Can you make a sample first?",
          answer:
            "Yes. Structure and printing requirements are confirmed, then a sample is produced; lead time and cost are agreed per project.",
        },
        {
          question: "What is the minimum order quantity?",
          answer:
            "MOQ depends on box style, material and printing. No single figure is published — submit your requirement and we confirm it.",
        },
        {
          question: "Can packaging be built around our existing products?",
          answer:
            "Yes. Gift boxes can be designed around wine, baijiu, botanicals, pet supplies and jewelry, with the structure confirmed against the set contents.",
        },
        {
          question: "What print files do you need?",
          answer:
            "Usually an editable vector file with dimension marks; the exact file specification is agreed before sampling.",
        },
      ],
      seo: {
        title: "Packaging Boxes · Product Line and Supply Information",
        description:
          "TONG SILU GROUP's packaging boxes line: gift boxes and cartons for wine, food, pet supplies and jewelry, with structure, material, printing and sampling confirmed per project.",
      },
    },
  },
];

export function getProductLine(slug: string): ProductLine | undefined {
  return PRODUCT_LINES.find((line) => line.slug === slug);
}

export function productLineSlugs(): string[] {
  return PRODUCT_LINES.map((line) => line.slug);
}

/** 产品线索引页文案 */
export const PRODUCT_INDEX_COPY: Record<
  Locale,
  { title: string; subtitle: string; intro: string; notice: string; cta: string }
> = {
  zh: {
    title: "产品线",
    subtitle: "六条主营产品线 · 从产地到交付",
    intro:
      "通丝路目前对外供应六条产品线：格鲁吉亚红酒、贵州白酒、甘肃党参/黄芪/当归、宠物用品、饰品与外包装盒。每条产品线都按可核实的维度公开信息，价格、认证与交期以询价和订单确认为准。",
    notice:
      "本站不公开价格、评分、认证等级与库存数量；中药材不做医疗功效承诺。",
    cta: "查看产品线",
  },
  en: {
    title: "Product Lines",
    subtitle: "Six lines, from origin to delivery",
    intro:
      "TONG SILU GROUP currently supplies six product lines: Georgian wine, Guizhou baijiu, Gansu codonopsis/astragalus/angelica, pet supplies, jewelry and packaging boxes. Each line publishes only verifiable facts; pricing, certification and lead times are confirmed by inquiry and order.",
    notice:
      "We do not publish prices, ratings, certificate grades or stock levels, and we make no medical claims for botanical ingredients.",
    cta: "View product line",
  },
};
