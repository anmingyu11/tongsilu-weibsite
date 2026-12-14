export type NavItem = {
  label: string;
  href: string;
};

export const navItems: NavItem[] = [
  { label: "首页", href: "#top" },
  { label: "道地中药材", href: "#categories" },
  { label: "宠物生活", href: "#categories" },
  { label: "精品红酒", href: "#categories" },
  { label: "臻品酒具", href: "#categories" },
  { label: "AI 智选", href: "#ai" },
  { label: "关于我们", href: "#partners" },
];

export const hero = {
  eyebrow: "TECH-POWERED GLOBAL SOURCING",
  title: "用算法甄选全球好物",
  subtitleLines: [
    "通丝路集团 · 以数据与技术连接道地药材、宠物生活、",
    "精品红酒与臻品酒具",
  ],
  cta: "体验 AI 智选助手",
  secondary: "浏览品类",
};

export const aiAssistant = {
  title: "AI 智选助手",
  subtitle: "7×24小时在线，为你推荐更合适的选择",
  demoQueries: [
    "送长辈、预算300、不辣口的红酒，为你智能推荐…",
    "想给猫咪选一款肠胃友好的主粮，为你智能推荐…",
    "预算500，家宴配一桌菜，推荐哪几款酒具…",
  ],
  wineQuery: "送长辈、预算300、不辣口的红酒，为你智能推荐…",
  steps: ["正在为你分析需求…", "正在为你匹配商品库…", "正在为你生成推荐…"],
  placeholder: "告诉我你的需求…",
};

export const aiFeatures = {
  title: "AI 智选助手 · 7×24 为你选对好物",
  features: [
    { title: "智能导购", desc: "自然语言说需求，一键匹配" },
    { title: "个性匹配", desc: "按场景人群偏好推荐" },
    { title: "品鉴科普", desc: "产地工艺年份口感解读", icon: "grapes" },
    { title: "养护咨询", desc: "喂养与保存方法答疑", icon: "paw" },
  ],
};

export const categories = {
  title: "四大品类 品质矩阵",
  subtitle: "从道地药材到餐桌酒具，全链路甄选全球好物",
  items: [
    {
      no: "01",
      name: "道地中药材",
      desc: "溯源产地 · 匠心甄选",
      image: "/images/cn/cat-herbs.jpg",
      icon: "leaf",
    },
    {
      no: "02",
      name: "宠物生活",
      desc: "科学喂养 · 陪伴成长",
      image: "/images/cn/cat-pets.jpg",
      icon: "paw",
    },
    {
      no: "03",
      name: "精品红酒",
      desc: "丝路酒庄 · 年份陈酿",
      image: "/images/cn/cat-wine.jpg",
      icon: "wine",
    },
    {
      no: "04",
      name: "臻品酒具",
      desc: "匠心工艺 · 品鉴搭配",
      image: "/images/cn/cat-glassware.jpg",
      icon: "glassware",
    },
  ],
};

export const tools = {
  title: "技术驱动的选品与体验",
  subtitle: "自研算法与工具，让每一次选择有依据",
  items: [
    {
      title: "红酒配餐配杯推荐器",
      desc: "输入菜系口味预算，智能匹配酒款与杯型",
      icon: "pairing",
    },
    {
      title: "好物匹配引擎",
      desc: "多维度标签匹配，个性推荐组合",
      icon: "compass",
    },
    {
      title: "溯源品鉴知识库",
      desc: "产地工艺年份储存结构化解读",
      icon: "book",
    },
  ],
};

export const guides = {
  title: "选购指南与榜单",
  subtitle: "专业榜单与实用指南，让选择更简单",
  items: [
    {
      title: "红酒性价比榜",
      desc: "年份产区与口碑横评",
      image: "/images/cn/guide-1.jpg",
    },
    {
      title: "道地药材溯源指南",
      desc: "产地等级与工艺解读",
      image: "/images/cn/guide-2.jpg",
    },
    {
      title: "宠物喂养建议",
      desc: "按年龄体重科学喂养",
      image: "/images/cn/guide-3.jpg",
    },
    {
      title: "酒具搭配知识",
      desc: "杯型选择与保养方法",
      image: "/images/cn/guide-4.jpg",
    },
  ],
};

export const partners = {
  title: "渠道合作 · 品牌与技术共建",
  subtitle:
    "诚邀经销商、代理商、礼品团购与跨境渠道，共售通丝路产品与品牌",
  channels: [
    {
      title: "经销商 / 代理商",
      desc: "区域渠道分销，共享产品矩阵与供货体系",
      icon: "handshake",
    },
    {
      title: "礼品团购 / 企业采购",
      desc: "节日礼品、商务定制、礼盒套装",
      icon: "gift",
    },
    {
      title: "跨境与线上渠道",
      desc: "直播间、社群、电商平台分销合作",
      icon: "globe",
    },
  ],
  powersTitle: "合作伙伴四大赋能",
  powers: [
    { title: "品牌赋能", desc: "统一VI · 品牌背书 · 案例素材", icon: "crown" },
    { title: "技术赋能", desc: "AI选品工具 · 数据榜单开放使用", icon: "chip" },
    { title: "供应链赋能", desc: "产地直采 · 品质溯源 · 稳定供货", icon: "box" },
    { title: "营销赋能", desc: "主图详情视频与话术物料支持", icon: "megaphone" },
  ],
  cta: "申请成为合作伙伴",
  link: "合作咨询 · 渠道招商",
};

export const footer = {
  values: [
    { title: "全球产地直采", desc: "源头直采 · 品质保障", icon: "globe" },
    { title: "四大品类矩阵", desc: "全球甄选 · 多元品类", icon: "box" },
    { title: "全链品质溯源", desc: "全程追溯 · 透明可信", icon: "shield" },
    { title: "AI 智能选品", desc: "智能匹配 · 精准推荐", icon: "ai" },
  ],
  slogan: "以诚通途 · 利他致远",
  company: "上海通丝路国际贸易有限公司",
  linkColumns: [
    [
      { label: "关于我们", href: "#partners" },
      { label: "品类中心", href: "#categories" },
      { label: "产品线", href: "/products" },
      { label: "AI 智选助手", href: "#ai" },
    ],
    [
      { label: "选购指南", href: "#guides" },
      { label: "渠道合作", href: "/partner" },
      { label: "联系方式", href: "#footer" },
    ],
  ],
};
