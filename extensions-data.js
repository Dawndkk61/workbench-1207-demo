"use strict";

const EXT_CATEGORIES = ["官方精选", "开发", "设计", "测试", "审查", "内容创作"];

const EXT_PILLARS = [
  { id: "plugins", label: "插件" },
  { id: "skills", label: "技能" },
  { id: "connectors", label: "连接器" },
];

const EXT_MINE_META = {
  "mine-plugins": {
    title: "我的插件",
    subtitle: "管理已安装或待更新的插件扩展，支持一键更新与启用配置",
  },
  "mine-skills": {
    title: "我的技能",
    subtitle: "沉淀可复用的研发指令与工程技能包，在任务会话中直接调用",
  },
  "mine-connectors": {
    title: "我的连接器",
    subtitle: "已授权接入的代码仓库、设计系统与知识库数据源",
  },
  "mine-im": {
    title: "IM 集成",
    subtitle: "连接即时通讯机器人，随时随地在群聊中派发任务与接收汇报",
  },
  "mine-hooks": {
    title: "生命周期钩子",
    subtitle: "在提交代码、创建 PR 或审批流转时自动触发检查与通知",
  },
};

const EXT_CATALOG = [
  // 插件 · 新品推荐 (6 default + 3 more)
  {
    id: "ext-infcode-video",
    pillar: "plugins",
    section: "新品推荐",
    categories: ["官方精选", "内容创作"],
    name: "InfCode 视频",
    desc: "动态视频创作工作台：在工作台分栏面板里编写分镜与成片",
    badge: "official",
    publisher: "词元无限官方",
    version: "v1.4.0",
    icon: "video",
    initialState: "available",
  },
  {
    id: "ext-flova-ai",
    pillar: "plugins",
    section: "新品推荐",
    categories: ["官方精选", "设计", "内容创作"],
    name: "Flova AI",
    desc: "使用 Flova 在工作台中直接生成高保真视觉稿、音视频素材",
    badge: "verified",
    publisher: "Flova Studio",
    version: "v2.1.3",
    icon: "flova",
    initialState: "available",
  },
  {
    id: "ext-infwake",
    pillar: "plugins",
    section: "新品推荐",
    categories: ["官方精选", "开发"],
    name: "InfWake 数字员工",
    desc: "官方：管理与编排你的 SDLC 异步数字员工团队",
    badge: "official",
    publisher: "词元无限官方",
    version: "v1.9.2",
    icon: "infwake",
    initialState: "available",
  },
  {
    id: "ext-feishu-new",
    pillar: "plugins",
    section: "新品推荐",
    categories: ["官方精选", "内容创作"],
    channel: "im",
    name: "飞书 IM",
    desc: "在飞书中向小块发送消息、查询进度或直接发起研发任务",
    badge: "official",
    publisher: "词元无限官方",
    version: "v2.3.0",
    icon: "feishu",
    initialState: "available",
  },
  {
    id: "ext-ifstudio",
    pillar: "plugins",
    section: "新品推荐",
    categories: ["官方精选", "设计", "内容创作"],
    name: "if Studio AI 智能创作",
    desc: "依托设计资产库与图标系统快速产出品牌配图与专题物料",
    badge: "verified",
    publisher: "if Studio",
    version: "v1.2.8",
    icon: "ifstudio",
    initialState: "available",
  },
  {
    id: "ext-modern-web",
    pillar: "plugins",
    section: "新品推荐",
    categories: ["官方精选", "开发"],
    name: "Modern Web Guidance",
    desc: "为前端智能体提供现代 Web 平台最佳实践与浏览器兼容性基线",
    badge: "verified",
    publisher: "Web Platform Guild",
    version: "v3.0.1",
    icon: "modernweb",
    initialState: "available",
  },
  {
    id: "ext-design-review",
    pillar: "plugins",
    section: "新品推荐",
    categories: ["官方精选", "设计", "审查"],
    name: "Design Review",
    desc: "自动对比渲染页面与 Figma 变量规范，输出间距、字号与对比度建议",
    badge: "official",
    publisher: "词元无限官方",
    version: "v1.6.4",
    icon: "designreview",
    initialState: "installed",
  },
  {
    id: "ext-figma-sync",
    pillar: "plugins",
    section: "新品推荐",
    categories: ["官方精选", "设计"],
    name: "Figma Token Sync",
    desc: "双向同步 Figma Variables 与 CSS Design Tokens，校验组件覆盖率",
    badge: "verified",
    publisher: "InfOne DesignOps",
    version: "v1.3.2",
    icon: "figmasync",
    initialState: "available",
  },
  {
    id: "ext-api-mock",
    pillar: "plugins",
    section: "新品推荐",
    categories: ["官方精选", "开发", "测试"],
    name: "API Mock Server",
    desc: "依据 OpenAPI 契约一键拉起本地调试桩服务，加速联调与回归",
    badge: "verified",
    publisher: "Infra Tools",
    version: "v2.0.5",
    icon: "apimock",
    initialState: "available",
  },

  // 插件 · 精选 (6 default + 3 more)
  {
    id: "ext-word",
    pillar: "plugins",
    section: "精选",
    categories: ["官方精选", "内容创作"],
    name: "Word",
    desc: "工作台原生文档工具，撰写、批注、编辑与规范排版",
    badge: "official",
    publisher: "词元无限官方",
    version: "v2.5.1",
    icon: "word",
    initialState: "update",
  },
  {
    id: "ext-ppt",
    pillar: "plugins",
    section: "精选",
    categories: ["官方精选", "内容创作", "设计"],
    name: "PPT",
    desc: "原生演示文稿工具，结合项目产物一键生成结构化汇报幻灯片",
    badge: "official",
    publisher: "词元无限官方",
    version: "v2.4.0",
    icon: "ppt",
    initialState: "update",
  },
  {
    id: "ext-excel",
    pillar: "plugins",
    section: "精选",
    categories: ["官方精选", "测试", "内容创作"],
    name: "Excel",
    desc: "原生电子表格工具，支持用例统计、数据分析与图表透视",
    badge: "official",
    publisher: "词元无限官方",
    version: "v2.3.8",
    icon: "excel",
    initialState: "update",
  },
  {
    id: "ext-infreview-gate",
    pillar: "plugins",
    section: "精选",
    categories: ["官方精选", "审查", "开发"],
    name: "InfReview 门禁",
    desc: "多维度代码静态审计、L1/L2 规则门禁检查与风险等级评分",
    badge: "official",
    publisher: "词元无限官方",
    version: "v1.8.0",
    icon: "infreview",
    initialState: "available",
  },
  {
    id: "ext-context7",
    pillar: "plugins",
    section: "精选",
    categories: ["官方精选", "开发"],
    name: "Context7",
    desc: "按开发库精确版本检索最新官方文档、API 用法与代码示例",
    badge: "verified",
    publisher: "Upstash",
    version: "v1.5.2",
    icon: "context7",
    initialState: "available",
  },
  {
    id: "ext-chrome-devtools",
    pillar: "plugins",
    section: "精选",
    categories: ["官方精选", "开发", "测试"],
    name: "Chrome DevTools",
    desc: "浏览器自动化、DOM 诊断、控制台检查与性能追踪调试插件",
    badge: "verified",
    publisher: "Google Chrome Team",
    version: "v3.1.0",
    icon: "devtools",
    initialState: "available",
  },
  {
    id: "ext-playwright-e2e",
    pillar: "plugins",
    section: "精选",
    categories: ["官方精选", "测试"],
    name: "Playwright E2E",
    desc: "端到端回归测试录屏、多端视口截图比对与断言追踪",
    badge: "verified",
    publisher: "Microsoft",
    version: "v1.49.0",
    icon: "playwright",
    initialState: "available",
  },
  {
    id: "ext-storybook",
    pillar: "plugins",
    section: "精选",
    categories: ["官方精选", "设计", "开发"],
    name: "Storybook Inspector",
    desc: "组件多态预览与设计 Token 变体合规验证工作台扩展",
    badge: "verified",
    publisher: "Storybook",
    version: "v8.4.2",
    icon: "storybook",
    initialState: "available",
  },
  {
    id: "ext-sec-audit",
    pillar: "plugins",
    section: "精选",
    categories: ["官方精选", "审查", "测试"],
    name: "Security Audit",
    desc: "依赖漏洞扫描、敏感凭证检测与合规基线拦截规则包",
    badge: "official",
    publisher: "词元无限官方",
    version: "v1.2.0",
    icon: "security",
    initialState: "available",
  },

  // 插件 · 沟通 (IM)
  {
    id: "ext-im-feishu",
    pillar: "plugins",
    section: "沟通 (IM)",
    categories: ["官方精选", "内容创作"],
    channel: "im",
    name: "飞书 IM",
    desc: "在飞书中向小块发消息、审批权限卡片并实时同步任务状态",
    badge: "official",
    publisher: "词元无限官方",
    version: "v2.3.0",
    icon: "feishu",
    initialState: "available",
  },
  {
    id: "ext-im-wecom",
    pillar: "plugins",
    section: "沟通 (IM)",
    categories: ["官方精选"],
    channel: "im",
    name: "企业微信 IM",
    desc: "在企业微信群聊与单聊中向小块发送指令与需求附件",
    badge: "official",
    publisher: "词元无限官方",
    version: "v1.9.0",
    icon: "wecom",
    initialState: "available",
  },
  {
    id: "ext-im-wechat",
    pillar: "plugins",
    section: "沟通 (IM)",
    categories: ["官方精选"],
    channel: "im",
    name: "微信 IM",
    desc: "通过微信快捷转发需求上下文并触发工作台异步执行任务",
    badge: "official",
    publisher: "词元无限官方",
    version: "v1.4.2",
    icon: "wechat",
    initialState: "available",
  },
  {
    id: "ext-im-dingtalk",
    pillar: "plugins",
    section: "沟通 (IM)",
    categories: ["官方精选"],
    channel: "im",
    name: "钉钉 IM",
    desc: "在钉钉中与小块对话、处理图文附件并接收构建完成通知",
    badge: "official",
    publisher: "词元无限官方",
    version: "v1.7.5",
    icon: "dingtalk",
    initialState: "available",
  },
  {
    id: "ext-im-slack",
    pillar: "plugins",
    section: "沟通 (IM)",
    categories: ["官方精选", "开发"],
    channel: "im",
    name: "Slack IM",
    desc: "在 Slack Channel 或 Thread 中唤醒工作台智能体并返回 Diff 摘要",
    badge: "verified",
    publisher: "Slack Community",
    version: "v2.0.1",
    icon: "slack",
    initialState: "available",
  },
  {
    id: "ext-im-lark",
    pillar: "plugins",
    section: "沟通 (IM)",
    categories: ["官方精选"],
    channel: "im",
    name: "Lark IM",
    desc: "在 Lark 国际版私聊或群组中发起跨团队协同与审核通知",
    badge: "official",
    publisher: "词元无限官方",
    version: "v2.1.0",
    icon: "lark",
    initialState: "available",
  },

  // 技能 (Skills)
  {
    id: "skl-superpowers",
    pillar: "skills",
    section: "研发与工程技能",
    categories: ["官方精选", "开发", "审查"],
    name: "Superpowers 研发流",
    desc: "结构化拆解需求、TDD 先行与变更自审的标准工程技能集",
    badge: "official",
    publisher: "词元无限官方",
    version: "v2.2.0",
    icon: "skill-dev",
    initialState: "installed",
  },
  {
    id: "skl-figma-code",
    pillar: "skills",
    section: "研发与工程技能",
    categories: ["官方精选", "设计", "开发"],
    name: "Figma Design-to-Code",
    desc: "严格读取 Figma 变量与组件结构，生成无硬编码的高保真界面",
    badge: "official",
    publisher: "词元无限官方",
    version: "v1.9.4",
    icon: "skill-design",
    initialState: "installed",
  },
  {
    id: "skl-pr-review",
    pillar: "skills",
    section: "研发与工程技能",
    categories: ["官方精选", "审查", "开发"],
    name: "PR 风险审查",
    desc: "围绕边界条件、权限绕过与回归风险对改动 Diff 进行逐行评审",
    badge: "official",
    publisher: "InfReview Team",
    version: "v1.7.0",
    icon: "skill-review",
    initialState: "available",
  },
  {
    id: "skl-regression",
    pillar: "skills",
    section: "研发与工程技能",
    categories: ["官方精选", "测试"],
    name: "自动化回归测试",
    desc: "依据变更范围自动生成冒烟路径、断言用例与无头浏览器验证脚本",
    badge: "verified",
    publisher: "QA Guild",
    version: "v1.4.1",
    icon: "skill-test",
    initialState: "available",
  },
  {
    id: "skl-token-audit",
    pillar: "skills",
    section: "研发与工程技能",
    categories: ["官方精选", "设计", "审查"],
    name: "Token 规范走查",
    desc: "扫描样式文件中的非标色值、字阶与圆角，自动对齐 Design Tokens",
    badge: "official",
    publisher: "DesignOps",
    version: "v1.1.6",
    icon: "figmasync",
    initialState: "available",
  },
  {
    id: "skl-prd-writer",
    pillar: "skills",
    section: "研发与工程技能",
    categories: ["官方精选", "内容创作"],
    name: "PRD 文档撰写",
    desc: "沉淀结构化需求背景、状态机矩阵、验收标准与排期风险清单",
    badge: "verified",
    publisher: "Product Toolkit",
    version: "v1.5.0",
    icon: "word",
    initialState: "available",
  },

  // 连接器 (Connectors)
  {
    id: "con-figma-mcp",
    pillar: "connectors",
    section: "外部数据源与 MCP 连接器",
    categories: ["官方精选", "设计", "开发"],
    name: "Figma MCP",
    desc: "直连 Figma 设计文件，读取画板截图、组件变量与实时节点树",
    badge: "official",
    publisher: "Figma Official",
    version: "v2.0.0",
    icon: "figmasync",
    initialState: "installed",
  },
  {
    id: "con-github",
    pillar: "connectors",
    section: "外部数据源与 MCP 连接器",
    categories: ["官方精选", "开发", "审查"],
    name: "GitHub / GitLab",
    desc: "拉取 Issue、PR Diff、CI 状态与提交历史，支持一键回写评审意见",
    badge: "official",
    publisher: "词元无限官方",
    version: "v3.0.4",
    icon: "context7",
    initialState: "installed",
  },
  {
    id: "con-jira",
    pillar: "connectors",
    section: "外部数据源与 MCP 连接器",
    categories: ["官方精选", "开发", "测试"],
    name: "Jira & Linear",
    desc: "同步需求单状态、缺陷追踪列表与迭代里程碑进度",
    badge: "verified",
    publisher: "Atlassian Partner",
    version: "v1.8.2",
    icon: "infreview",
    initialState: "available",
  },
  {
    id: "con-feishu-doc",
    pillar: "connectors",
    section: "外部数据源与 MCP 连接器",
    categories: ["官方精选", "内容创作"],
    name: "飞书云文档",
    desc: "双向检索与导出飞书文档、多维表格与团队设计规范知识库",
    badge: "official",
    publisher: "词元无限官方",
    version: "v2.2.1",
    icon: "feishu",
    initialState: "available",
  },
  {
    id: "con-postgres",
    pillar: "connectors",
    section: "外部数据源与 MCP 连接器",
    categories: ["官方精选", "开发", "测试"],
    name: "PostgreSQL 只读库",
    desc: "安全读取表结构、索引分布与脱敏样例数据辅助问题排查",
    badge: "verified",
    publisher: "Data Connect",
    version: "v1.3.5",
    icon: "apimock",
    initialState: "available",
  },
  {
    id: "con-notion",
    pillar: "connectors",
    section: "外部数据源与 MCP 连接器",
    categories: ["官方精选", "内容创作"],
    name: "Notion 知识库",
    desc: "挂载产品文档与架构决策记录（ADR）为项目 Context 索引",
    badge: "verified",
    publisher: "Notion",
    version: "v1.6.0",
    icon: "word",
    initialState: "available",
  },

  // 钩子 (Hooks - shown in 我的拓展 -> 钩子)
  {
    id: "hook-precommit",
    pillar: "hooks",
    section: "已启用钩子",
    categories: ["官方精选", "开发"],
    name: "Pre-Commit Lint 门禁",
    desc: "提交代码前自动检查格式、未用变量与基础静态语法问题",
    badge: "official",
    publisher: "InfOne 工程基线",
    version: "v1.2.0",
    icon: "skill-dev",
    initialState: "installed",
  },
  {
    id: "hook-pr-review",
    pillar: "hooks",
    section: "已启用钩子",
    categories: ["官方精选", "审查"],
    name: "PR 创建自动审查",
    desc: "新建 Pull Request 时自动唤醒 InfReview 生成首次评审报告",
    badge: "official",
    publisher: "InfReview Team",
    version: "v1.4.0",
    icon: "skill-review",
    initialState: "installed",
  },
  {
    id: "hook-artifact-archive",
    pillar: "hooks",
    section: "已启用钩子",
    categories: ["官方精选", "内容创作"],
    name: "构建产物归档钩子",
    desc: "任务完成后自动将 Markdown 报告与截图同步至项目 Context",
    badge: "official",
    publisher: "词元无限官方",
    version: "v1.0.8",
    icon: "word",
    initialState: "installed",
  },
  {
    id: "hook-permission-alert",
    pillar: "hooks",
    section: "已启用钩子",
    categories: ["官方精选", "测试"],
    name: "权限审批通知钩子",
    desc: "智能体请求本机文件或终端权限时推送桌面及 IM 提醒",
    badge: "official",
    publisher: "词元无限官方",
    version: "v1.1.3",
    icon: "security",
    initialState: "installed",
  },
];

function extIconContent(iconId) {
  switch (iconId) {
    case "video":
      return `
        <rect width="44" height="44" rx="10" fill="#18181B"/>
        <rect x="11" y="12" width="22" height="20" rx="4" fill="#27272A" stroke="#52525B" stroke-width="1.4"/>
        <path d="M19 18 L27 22 L19 26 Z" fill="#FFFFFF"/>`;
    case "flova":
      return `
        <rect width="44" height="44" rx="10" fill="#09090B"/>
        <path d="M13 15 H31 M13 22 H26 M13 29 H21" stroke="#FAFAFA" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="29" cy="27" r="3.5" fill="#6366F1"/>`;
    case "infwake":
      return `
        <rect width="44" height="44" rx="10" fill="#ECFDF5"/>
        <circle cx="22" cy="22" r="11" fill="#34D399"/>
        <path d="M22 14.5 L24 20 L29.5 22 L24 24 L22 29.5 L20 24 L14.5 22 L20 20 Z" fill="#FFFFFF"/>`;
    case "feishu":
      return `
        <rect width="44" height="44" rx="10" fill="#EFF6FF"/>
        <path d="M11 15 L23 19.5 L15.5 30 Z" fill="#38BDF8"/>
        <path d="M23 19.5 L33 13.5 L24 30.5 L15.5 30 Z" fill="#2563EB"/>`;
    case "ifstudio":
      return `
        <rect width="44" height="44" rx="10" fill="#FDF4FF"/>
        <circle cx="17" cy="22" r="7" fill="#A855F7" fill-opacity="0.72"/>
        <circle cx="26" cy="22" r="7" fill="#EC4899" fill-opacity="0.72"/>`;
    case "modernweb":
      return `
        <rect width="44" height="44" rx="10" fill="#EFF6FF"/>
        <polygon points="22,11 31.5,16.5 31.5,27.5 22,33 12.5,27.5 12.5,16.5" fill="none" stroke="#3B83FF" stroke-width="2"/>
        <circle cx="22" cy="22" r="4" fill="#3B83FF"/>`;
    case "designreview":
      return `
        <rect width="44" height="44" rx="10" fill="#FFF7ED"/>
        <circle cx="20" cy="20" r="7.5" fill="none" stroke="#F76B15" stroke-width="2.2"/>
        <path d="M25.5 25.5 L31.5 31.5" stroke="#F76B15" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="20" cy="20" r="2.5" fill="#F76B15"/>`;
    case "figmasync":
      return `
        <rect width="44" height="44" rx="10" fill="#F4F4F6"/>
        <circle cx="18.5" cy="14" r="3.8" fill="#F24E1E"/>
        <circle cx="25.5" cy="14" r="3.8" fill="#FF7262"/>
        <circle cx="18.5" cy="22" r="3.8" fill="#A259FF"/>
        <circle cx="25.5" cy="22" r="3.8" fill="#1ABCFE"/>
        <circle cx="18.5" cy="30" r="3.8" fill="#0ACF83"/>`;
    case "apimock":
      return `
        <rect width="44" height="44" rx="10" fill="#F0FDF4"/>
        <rect x="13" y="13" width="18" height="7" rx="2.5" fill="#2EAD74"/>
        <rect x="13" y="24" width="18" height="7" rx="2.5" fill="#86EFAC" stroke="#2EAD74" stroke-width="1.3"/>`;
    case "word":
      return `
        <rect width="44" height="44" rx="10" fill="#EFF6FF"/>
        <rect x="12" y="11" width="20" height="22" rx="4" fill="#2B7DE9"/>
        <path d="M16.5 18.5 L19 26.5 L22 20 L25 26.5 L27.5 18.5" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
    case "ppt":
      return `
        <rect width="44" height="44" rx="10" fill="#FFF7ED"/>
        <rect x="12" y="11" width="20" height="22" rx="4" fill="#EA580C"/>
        <path d="M18 27 V17 H23.5 C25.4 17 26.5 18.1 26.5 19.8 C26.5 21.5 25.4 22.6 23.5 22.6 H18" fill="none" stroke="#FFFFFF" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>`;
    case "excel":
      return `
        <rect width="44" height="44" rx="10" fill="#ECFDF5"/>
        <rect x="12" y="11" width="20" height="22" rx="4" fill="#16A34A"/>
        <path d="M17.5 17.5 L26.5 26.5 M26.5 17.5 L17.5 26.5" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/>`;
    case "infreview":
      return `
        <rect width="44" height="44" rx="10" fill="#ECFDF5"/>
        <path d="M22 11.5 L31 15.2 V21.8 C31 27.2 27.1 31.3 22 33 C16.9 31.3 13 27.2 13 21.8 V15.2 Z" fill="#2EAD74"/>
        <path d="M18.2 22.2 L20.8 24.8 L26 19.4" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
    case "context7":
      return `
        <rect width="44" height="44" rx="10" fill="#18181B"/>
        <text x="22" y="27" text-anchor="middle" fill="#FFFFFF" font-size="14" font-weight="700" font-family="IBM Plex Mono, monospace">C7</text>`;
    case "devtools":
      return `
        <rect width="44" height="44" rx="10" fill="#EFF6FF"/>
        <circle cx="22" cy="22" r="10.5" fill="#60A5FA"/>
        <circle cx="22" cy="22" r="5" fill="#FFFFFF"/>
        <circle cx="22" cy="22" r="3" fill="#2563EB"/>`;
    case "playwright":
      return `
        <rect width="44" height="44" rx="10" fill="#F0FDF4"/>
        <circle cx="18.5" cy="21" r="6" fill="#22C55E" fill-opacity="0.85"/>
        <circle cx="25.5" cy="23" r="6" fill="#EF4444" fill-opacity="0.8"/>`;
    case "storybook":
      return `
        <rect width="44" height="44" rx="10" fill="#FFF1F2"/>
        <rect x="13" y="11" width="18" height="22" rx="4" fill="#FF4785"/>
        <path d="M18 18.5 C18 16.8 26 16.5 26 19 C26 21 18 21.2 18 23.8 C18 26 26 26 26 23.5" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/>`;
    case "security":
      return `
        <rect width="44" height="44" rx="10" fill="#EFF6FF"/>
        <rect x="14" y="20" width="16" height="12" rx="3" fill="#3B83FF"/>
        <path d="M17.5 20 V16.5 C17.5 14 19.5 12 22 12 C24.5 12 26.5 14 26.5 16.5 V20" fill="none" stroke="#3B83FF" stroke-width="2.2"/>`;
    case "wecom":
      return `
        <rect width="44" height="44" rx="10" fill="#EFF6FF"/>
        <circle cx="22" cy="21" r="9.5" fill="#2563EB" fill-opacity="0.16" stroke="#2563EB" stroke-width="1.8"/>
        <circle cx="19" cy="20" r="1.4" fill="#2563EB"/>
        <circle cx="25" cy="20" r="1.4" fill="#2563EB"/>`;
    case "wechat":
      return `
        <rect width="44" height="44" rx="10" fill="#ECFDF5"/>
        <ellipse cx="19" cy="20" rx="7" ry="5.5" fill="#22C55E"/>
        <ellipse cx="26" cy="25" rx="6" ry="4.8" fill="#4ADE80" stroke="#ECFDF5" stroke-width="1.4"/>`;
    case "dingtalk":
      return `
        <rect width="44" height="44" rx="10" fill="#EFF6FF"/>
        <circle cx="22" cy="22" r="10.5" fill="#0284C7"/>
        <path d="M16 18 L27 16 L22.5 22.5 H26.5 L19.5 29.5 L21 24 H17.5 Z" fill="#FFFFFF"/>`;
    case "slack":
      return `
        <rect width="44" height="44" rx="10" fill="#FAFAFA"/>
        <rect x="13" y="18.5" width="7" height="2.8" rx="1.4" fill="#E01E5A"/>
        <rect x="18.5" y="13" width="2.8" height="7" rx="1.4" fill="#36C5F0"/>
        <rect x="24" y="22.7" width="7" height="2.8" rx="1.4" fill="#2EB67D"/>
        <rect x="22.7" y="24" width="2.8" height="7" rx="1.4" fill="#ECB22E"/>`;
    case "lark":
      return `
        <rect width="44" height="44" rx="10" fill="#ECFEFF"/>
        <path d="M11 16 L23 20.5 L16 30 Z" fill="#06B6D4"/>
        <path d="M23 20.5 L33 14.5 L24 30.5 L16 30 Z" fill="#2563EB"/>`;
    case "skill-dev":
      return `
        <rect width="44" height="44" rx="10" fill="#EFF6FF"/>
        <path d="M18 17 L13 22 L18 27 M26 17 L31 22 L26 27 M23.5 15 L20.5 29" fill="none" stroke="#3B83FF" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>`;
    case "skill-design":
      return `
        <rect width="44" height="44" rx="10" fill="#FFF7ED"/>
        <circle cx="22" cy="22" r="9.5" fill="none" stroke="#F76B15" stroke-width="2"/>
        <circle cx="19" cy="19.5" r="1.5" fill="#F76B15"/>
        <circle cx="25" cy="19.5" r="1.5" fill="#F76B15"/>
        <circle cx="22" cy="25" r="1.5" fill="#F76B15"/>`;
    case "skill-review":
      return `
        <rect width="44" height="44" rx="10" fill="#ECFDF5"/>
        <path d="M16 22 L20 26 L28.5 17.5" fill="none" stroke="#2EAD74" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;
    case "skill-test":
      return `
        <rect width="44" height="44" rx="10" fill="#ECFEFF"/>
        <path d="M19 13 H25 M20.5 13 V19 L14.5 29.5 C14 30.4 14.6 31.5 15.7 31.5 H28.3 C29.4 31.5 30 30.4 29.5 29.5 L23.5 19 V13" fill="none" stroke="#3DB9CF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
    default:
      return `<rect width="44" height="44" rx="10" fill="#F4F4F6"/>`;
  }
}

function createExtIconSvg(iconId) {
  const markup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 44" width="44" height="44" aria-hidden="true">${extIconContent(iconId)}</svg>`;
  return document.importNode(new DOMParser().parseFromString(markup, "image/svg+xml").documentElement, true);
}

// Only the inline glyphs used by the demo are bundled here.
function workbenchGlyph(id,size,fill="currentColor") {
  const source=window.WorkbenchInlineIcons[id];
  const svg=new DOMParser().parseFromString(source,"image/svg+xml").documentElement;
  svg.setAttribute("width",size);
  svg.setAttribute("height",size);
  if(fill!=="currentColor") svg.setAttribute("color",fill);
  svg.setAttribute("aria-hidden","true");
  return document.importNode(svg,true);
}

function createExtBadgeSvg(type) {
  const fill = type === "official" ? "#2EAD74" : "#8B5CF6";
  return workbenchGlyph("check-circle-filled", 14, fill);
}

function createExtShareSvg() {
  return workbenchGlyph("share", 14);
}

function createExtSkillGlyphSvg() {
  return workbenchGlyph("letters-t", 16);
}

function createExtArrowSvg() {
  return workbenchGlyph("arrow-right", 14);
}

const FEISHU_DETAIL = {
  shortName: "飞书",
  publisherHandle: "@Lark Technologies",
  installs: "6,595 次安装",
  categoryLabel: "办公协作",
  paragraphs: [
    "在对话中处理飞书与 Lark 的日常协作，把消息、文档、日程、表格、审批、邮件和任务衔接起来。适合需要集中查资料、协调会议、跟进事项和整理团队知识的用户，可从联系人、资源链接、关键词或具体时间范围开始，而不必先逐个寻找产品入口。",
    "例如，开工前汇总日程与未完成任务，查看冲突和逾期；会后查找纪要及逐字稿，整理会议周报并按需保存为在线文档。也可维护多维表格台账、调整知识库目录，或准备邮件草稿，在明确确认后发送。",
    "各项操作遵循用户或应用的真实身份与权限范围，资料缺失、权限不足会如实说明。插件提供环境检查与授权指引；原有妙记和视频会议名称保留为兼容入口，统一交由会议能力处理。",
  ],
  prompts: [
    "查看我的日程安排，并标出时间冲突。",
    "整理本周审批待办与逾期任务，生成推进清单。",
    "检索「SDLC 工作台」云文档纪要并同步到群聊。",
  ],
  skillsLabel: "技能",
  skills: [
    { id: "lark-approval", desc: "飞书审批：查询和处理审批待办/已办/实例。搜索可发起审批定义、查看定义详情并发起原生审批实例，自动校验表单必填项与流转节点。" },
    { id: "lark-apps", desc: "妙搭 (Spark/Miaoda) 应用开发与托管：应用创建、本地全栈开发、云端生成迭代、创意设计 (UI mockup / 可交互原型 / 线框图) 与预览发布。" },
    { id: "lark-attendance", desc: "飞书考勤打卡：查询自己的考勤打卡记录、班次排班与补卡/请假状态汇总。" },
    { id: "lark-base", desc: "飞书多维表格 (Base) 操作：建表、字段、记录、视图、统计、公式/lookup、表单、仪表盘及应用模式 (BaseApp/AppMode) 数据读写。" },
    { id: "lark-calendar", desc: "飞书日历：管理日历日程和会议室。查看/搜索日程、创建/更新日程、管理参会人、查询忙闲和推荐时段、预定会议室。" },
    { id: "lark-contact", desc: "飞书 / Lark 通讯录：按姓名 / 邮箱解析成 open_id，或按 open_id 反查姓名 / 部门 / 邮箱 / 联系方式 / 个人状态 / 签名，以及按关键词检索。" },
    { id: "lark-docs", desc: "飞书云文档读写：创建、检索与增量更新在线文档内容、评论批注及目录权限管理。" },
    { id: "lark-drive", desc: "飞书云空间文件管理：按文件夹浏览、上传交付物、重命名并生成受控分享链接。" },
    { id: "lark-im", desc: "飞书群聊与单聊消息：检索上下文消息、汇总未读讨论并按确认发送卡片或文本通知。" },
    { id: "lark-mail", desc: "飞书邮箱协同：检索往来邮件线索、整理附件要点并起草回复草稿，确认后投递。" },
    { id: "lark-minutes", desc: "飞书妙记与会议纪要：提取逐字稿、发言人摘要与会后行动项，沉淀为结构化文档。" },
    { id: "lark-task", desc: "飞书任务看板：创建任务拆解、关联截止时间与负责人，并在对话中跟踪完成进度。" },
  ],
};

const EXT_DETAILS = {
  "ext-feishu-new": FEISHU_DETAIL,
  "ext-im-feishu": FEISHU_DETAIL,
  "ext-im-lark": {
    ...FEISHU_DETAIL,
    shortName: "Lark",
    installs: "4,120 次安装",
  },
  "ext-infcode-video": {
    shortName: "InfCode 视频",
    publisherHandle: "@InfCode Official",
    installs: "3,840 次安装",
    categoryLabel: "内容创作",
    paragraphs: [
      "面向产品发布与需求演示的动态视频创作工作台：在工作台分栏面板内直接从文字脚本、设计稿与交互录屏生成高保真成片，覆盖分镜策划、字幕卡点与转场合成。",
      "支持引用当前项目中的 Context 产物与设计系统组件，自动匹配品牌色板与排版规范；生成过程按分镜预览，可随时调整节奏、旁白文案或画面构图。",
      "导出阶段支持 MP4、GIF 与可编辑工程包格式，所有渲染任务在隔离沙箱内完成，不修改仓库代码目录。",
    ],
    prompts: [
      "根据本次发布说明，生成一个 30 秒的新功能演示视频分镜。",
      "把扩展市场页面交互录屏配音并加上节奏字幕。",
      "提取当前设计系统主色，统一片头和卡片转场样式。",
    ],
    skillsLabel: "技能",
    skills: [
      { id: "video-storyboard", desc: "分镜编排：根据需求说明与受众目标拆解镜头节奏、画面主体与旁白文案。" },
      { id: "video-motion-render", desc: "动效合成渲染：将设计资产与 UI 片段合成为 60fps 演示视频，支持多分辨率导出。" },
      { id: "video-caption-sync", desc: "智能字幕校准：自动生成双语字幕、时间轴对齐及重点词高亮卡片。" },
      { id: "video-audio-mix", desc: "音轨与旁白混音：匹配背景节奏音轨并自动压低人声频段干扰。" },
      { id: "video-brand-theme", desc: "品牌视觉套用：读取工作台 Tokens 色彩与字体，确保成片风格一致。" },
      { id: "video-screen-polish", desc: "录屏包装美化：为操作录屏自动添加设备边框、光标高光与缩放特写。" },
      { id: "video-export-bundle", desc: "多格式交付导出：输出高清 MP4、轻量预览 GIF 及分镜图文包。" },
    ],
  },
  "ext-flova-ai": {
    shortName: "Flova AI",
    publisherHandle: "@Flova Studio",
    installs: "5,210 次安装",
    categoryLabel: "设计创作",
    paragraphs: [
      "在对话与创意设计流中直接调用 Flova 多模态生成引擎，快速产出高保真主视觉、图标插画、品牌摄影与动态海报素材，并与现有设计系统调性保持一致。",
      "支持导入参考图、色板与镜头语言参数，在工作台内完成多方案对比与局部重绘，生成结果自动归档到项目 Context，便于研发和设计同学直接复用。",
      "内建版权与分辨率检查，导出前自动提供 SVG / PNG / WebP 多种规格及可访问性对比度提示。",
    ],
    prompts: [
      "按单一蓝色、浅色工作台风格生成 3 张空状态插画候选。",
      "为产品发布页生成一组玻璃质感 3D 模块配图。",
      "优化现有营销 Banner 构图并输出 2x 高清资产。",
    ],
    skillsLabel: "技能",
    skills: [
      { id: "flova-image-gen", desc: "高保真视觉生成：按品牌词条、光影和镜头参数生成高清配图与主视觉。" },
      { id: "flova-style-lock", desc: "设计风格锁定：读取参考图与 Tokens 色阶，确保批量资产视觉统一。" },
      { id: "flova-inpaint", desc: "局部重绘与扩展：对选中区域进行材质替换、文字清理或画幅延展。" },
      { id: "flova-vector-trace", desc: "矢量图标与简图转换：将草图或参考图转为整洁的可编辑 SVG 路径。" },
      { id: "flova-batch-export", desc: "多倍率切图导出：一键生成 1x/2x/WebP 资源并归档至项目产物区。" },
      { id: "flova-palette-extract", desc: "色板语义提取：从概念图中抽取主色、辅助色并校验文本对比度。" },
      { id: "flova-motion-loop", desc: "微动效预览图：为静态插画生成轻量循环动效预览。" },
    ],
  },
  "ext-infwake": {
    shortName: "InfWake",
    publisherHandle: "@InfCode Official",
    installs: "4,980 次安装",
    categoryLabel: "研发编排",
    paragraphs: [
      "官方异步数字员工编排中枢：在 SDLC 全链路中统一调度需求梳理、代码实现、门禁审查与回归验证任务，将长耗时研发工作转为后台可追踪流水线。",
      "支持针对不同仓库与团队设置并发额度、超时告警、自动审批策略及产物归档规则，每次执行都会生成清晰的过程记录与最终验收摘要。",
      "支持从工作台、飞书 IM 或命令行统一唤醒并查看队列状态，异常节点自动保留现场上下文等待人工确认。",
    ],
    prompts: [
      "查看当前所有后台数字员工的执行队列和耗时分布。",
      "为一个前端重构任务分派实现、审查与测试三个子员工。",
      "配置凌晨 2 点的全量回归巡检任务并汇总失败用例。",
    ],
    skillsLabel: "技能",
    skills: [
      { id: "wake-dispatch", desc: "异步任务派发：按技能画像将需求拆解并分派到对应数字员工执行。" },
      { id: "wake-queue-monitor", desc: "队列与超时监控：实时追踪运行状态、上下文占用与阻塞告警。" },
      { id: "wake-pipeline", desc: "SDLC 流水线串联：自动衔接需求分析、开发实现、Review 与 QA 阶段。" },
      { id: "wake-approval-gate", desc: "权限与审批门禁：在高风险命令或外部写操作前触发人工确认卡片。" },
      { id: "wake-artifact-collect", desc: "产物自动归集：汇总每个子任务的 Diff、测试报告与截图至 Context。" },
      { id: "wake-retry-policy", desc: "容错与恢复策略：识别短暂网络或环境波动并按策略安全重试。" },
      { id: "wake-digest", desc: "每日执行简报：按项目维度输出工作量统计与待决策事项汇总。" },
    ],
  },
  "ext-word": {
    shortName: "Word",
    publisherHandle: "@InfCode Official",
    installs: "8,430 次安装",
    categoryLabel: "办公套件",
    paragraphs: [
      "工作台原生文档工具：支持在分栏预览中直接撰写、批注、修订与导出规范 Word（.docx）文档，适合需求说明书、方案评审稿与项目周报编写。",
      "自动套用企业标题层级、目录索引、表格样式与页眉页脚模板，并可从当前任务对话、Context 产物或代码变更中一键汇总正文结构。",
      "所有修订保留清晰对比与批注记录，支持与团队成员双向同步审阅意见。",
    ],
    prompts: [
      "把当前项目的 Context 产物汇总成一份标准需求评审 Word 文档。",
      "检查这份方案文档的标题层级和表格排版是否统一。",
      "将会议纪要整理成带目录和行动项表格的周报导出。",
    ],
    skillsLabel: "技能",
    skills: [
      { id: "word-author", desc: "结构化文档撰写：自动生成带多级标题、摘要与待办清单的规范文稿。" },
      { id: "word-template-style", desc: "企业样式排版：统一字体字号、表格边框、页眉页脚与自动目录。" },
      { id: "word-track-changes", desc: "修订与批注管理：读取和生成保留修订痕迹的审阅建议。" },
      { id: "word-merge-context", desc: "多源产物汇总：把多份 Markdown、接口表与截图合并进同一份报告。" },
      { id: "word-export-docx", desc: "高保真导出 .docx / PDF：保证跨平台打开的版式一致性。" },
      { id: "word-proofread", desc: "术语与格式校对：检查中英文混排空格、错别字与标点规范。" },
      { id: "word-table-extract", desc: "复杂表格解析：提取历史 Word 文档中的指标与字段清单转为结构化数据。" },
    ],
  },
  "ext-ppt": {
    shortName: "PPT",
    publisherHandle: "@InfCode Official",
    installs: "7,612 次安装",
    categoryLabel: "办公套件",
    paragraphs: [
      "工作台原生演示文稿工具：根据项目进展、设计方案或竞品研究结论自动生成结构严谨、版式克制的幻灯片，并在右侧分栏直接预览每页排版。",
      "内置面向汇报、评审、复盘的母版布局，自动计算文字密度与图表空间，避免拥挤截断；同时支持把网页数据看板和设计原型截图无缝嵌入页面。",
      "支持一键导出标准 .pptx 文件，保留完整文本框、矢量图形与备注演讲词。",
    ],
    prompts: [
      "根据本周项目进展和产物，生成一份 10 页的设计评审汇报 PPT。",
      "把扩展市场规划方案精简为 5 页高层汇报重点。",
      "优化第 3 页数据对比排版，加入清晰结论标题和备注。",
    ],
    skillsLabel: "技能",
    skills: [
      { id: "ppt-narrative", desc: "汇报叙事大纲：按 SCQA 与结论先行结构规划每页核心论点。" },
      { id: "ppt-slide-layout", desc: "智能版式编排：自动选择双栏对比、时间轴、卡片矩阵等标准布局。" },
      { id: "ppt-chart-embed", desc: "图表与指标渲染：将统计数据转化为清晰美观的矢量对比图表。" },
      { id: "ppt-master-theme", desc: "母版主题对齐：应用工作台品牌配色、字体比例与留白规范。" },
      { id: "ppt-speaker-notes", desc: "演讲备注生成：为每页幻灯片撰写自然流畅的口头汇报提示。" },
      { id: "ppt-density-audit", desc: "页面拥挤度检测：识别超出安全区或字号过小的文本并自动拆分。" },
      { id: "ppt-export-pptx", desc: "可编辑 .pptx 导出：生成各主流演示软件均可再编辑的原生幻灯片。" },
    ],
  },
  "ext-excel": {
    shortName: "Excel",
    publisherHandle: "@InfCode Official",
    installs: "7,104 次安装",
    categoryLabel: "办公套件",
    paragraphs: [
      "工作台原生电子表格工具：在对话中完成测试矩阵整理、多维指标核对、公式校验与数据清洗，并支持直接在右侧面板查看表格与筛选结果。",
      "特别针对研发和 QA 场景优化，可直接读取 JSON、CSV、日志与需求列表生成可过滤的测试用例表、排期甘特表与预算清单。",
      "所有数值计算保持动态公式链路而非硬编码结果，导出的 .xlsx 文件保留冻结窗格、条件格式与列宽规范。",
    ],
    prompts: [
      "把本次回归测试计划导出成带优先级和状态下拉的 Excel 用例表。",
      "核对两份扩展安装量统计表，找出环比增长最高的 5 个插件。",
      "按周汇总当前项目工时分布，并附上自动求和与透视表。",
    ],
    skillsLabel: "技能",
    skills: [
      { id: "excel-sheet-build", desc: "多工作表建模：创建带表头冻结、列宽自适应与数据验证规则的表格。" },
      { id: "excel-formula-engine", desc: "动态公式构建：编写 SUMIFS、XLOOKUP、INDEX/MATCH 等免硬编码公式。" },
      { id: "excel-qa-matrix", desc: "测试用例矩阵生成：把需求点和边界条件转化为标准 QA 执行表。" },
      { id: "excel-data-clean", desc: "脏数据清洗规整：批量统一日期格式、去重、拆分字段与异常值标红。" },
      { id: "excel-conditional-style", desc: "条件格式与热力高亮：按状态标签与阈值自动渲染单元格视觉强调。" },
      { id: "excel-diff-compare", desc: "双表差异比对：精确识别新增、缺失与数值波动明细。" },
      { id: "excel-export-xlsx", desc: "原生 .xlsx 导出与公式重算校验：确保零公式错误（#REF!/#VALUE!）。" },
    ],
  },
  "ext-context7": {
    shortName: "Context7",
    publisherHandle: "@Upstash",
    installs: "11,240 次安装",
    categoryLabel: "开发文档",
    paragraphs: [
      "按精确开发库版本实时检索最新官方文档与可运行 API 示例，解决模型记忆滞后导致的接口参数过时、废弃方法误用问题。",
      "只需在提示词中提及框架或库名称，工作台即可自动解析目标库 ID 并拉取对应小版本的权威用法说明与最佳实践片段。",
      "所有文档检索只读执行、轻量缓存，帮助工程智能体在首次编码时即写出符合当前版本规范的代码。",
    ],
    prompts: [
      "查询 Playwright 最新版本中 locator.dragTo 与鼠标事件的推荐写法。",
      "检索 React 19 useActionState 的官方类型签名与示例。",
      "核对 Tailwind v4 容器查询插件与原生写法差异。",
    ],
    skillsLabel: "技能",
    skills: [
      { id: "c7-resolve-library", desc: "库标识解析：将自然语言包名精确匹配为版本化的官方文档库 ID。" },
      { id: "c7-query-docs", desc: "版本化文档检索：按具体 API 关键词拉取权威签名的说明与示例代码。" },
      { id: "c7-migration-diff", desc: "大版本升级差异：对比新旧版本破坏性变更与迁移替代方案。" },
      { id: "c7-snippet-verify", desc: "签名与参数核验：校验方法名、必填配置与返回值类型是否匹配当前版本。" },
      { id: "c7-topic-filter", desc: "主题聚焦切片：仅返回最相关的配置和调用片段，控制上下文消耗。" },
      { id: "c7-changelog-lookup", desc: "更新日志速查：快速定位最近补丁版本的修复条目与已知问题。" },
    ],
  },
  "ext-chrome-devtools": {
    shortName: "Chrome DevTools",
    publisherHandle: "@Google Chrome Team",
    installs: "9,860 次安装",
    categoryLabel: "浏览器调试",
    paragraphs: [
      "通过 Chrome DevTools 协议将实时页面调试、DOM 布局检查、网络瀑布流与 Core Web Vitals 性能剖析直接接入工作台对话。",
      "适用于前端开发与 UI 还原走查：可自动测量关键元素盒模型、捕获控制台报错、截取高清晰页面快照并定位重排与长任务瓶颈。",
      "支持在桌面与移动端仿真视口之间一键切换验证，确保交互和视觉实现与设计稿严丝合缝。",
    ],
    prompts: [
      "打开本地工作台页面，检查控制台报错并截图记录关键区块尺寸。",
      "分析页面加载性能，定位造成首屏卡顿的主要网络请求与脚本。",
      "在 780px 窄屏下检查响应式栅格是否出现横向溢出。",
    ],
    skillsLabel: "技能",
    skills: [
      { id: "cdt-navigate-inspect", desc: "页面导航与无障碍树快照：控制页面跳转并检查真实渲染状态。" },
      { id: "cdt-layout-measure", desc: "盒模型与样式诊断：精确采集元素位置、宽高、间距与溢出边界。" },
      { id: "cdt-network-audit", desc: "网络请求与状态排查：捕获 4xx/5xx 请求、响应耗时与资源缓存命中。" },
      { id: "cdt-console-watch", desc: "控制台与异常监听：实时收集运行时 JS 异常与未捕获 Promise 拒绝。" },
      { id: "cdt-perf-trace", desc: "Performance Trace 剖析：记录帧率、主线程长任务与 LCP 指标。" },
      { id: "cdt-viewport-emulate", desc: "多设备视口与暗黑模式仿真：快速回归断点与媒体查询表现。" },
    ],
  },
  "con-figma-mcp": {
    shortName: "Figma MCP",
    publisherHandle: "@Figma Official",
    installs: "12,540 次安装",
    categoryLabel: "设计协同",
    paragraphs: [
      "Figma 官方连接器：直接读取设计稿画板节点、设计变量（Variables）、组件结构与高精度视觉截图，让工作台中的前端构建严格忠于设计系统。",
      "不再需要手动拷贝色值、字号或切图尺寸，连接器可自动提取 `tokens.css` 语义映射、导出图标 SVG 与视觉参考图，并在实现后对照验证。",
      "遵循当前账号所拥有的 Figma 文件访问权限，仅访问显式指定的画板链接或 Node ID。",
    ],
    prompts: [
      "读取该 Figma 节点的变量定义与截图，对齐工作台 Token 规范。",
      "检查当前页面的图标描边粗细与 Figma 图标组件库是否一致。",
      "导出选中画板里的配图资源并落地到本地 assets 目录。",
    ],
    skillsLabel: "技能",
    skills: [
      { id: "figma-design-context", desc: "设计上下文提取：获取画板节点树、布局参数、文字样式与参考截图。" },
      { id: "figma-variable-defs", desc: "设计变量映射：读取 Figma Colors/Spacing/Typography Tokens 对齐代码。" },
      { id: "figma-asset-fetch", desc: "图标与位图导出：安全下载画板引用的矢量和高清图片资产。" },
      { id: "figma-metadata-tree", desc: "节点层级结构检查：定位深层子组件 ID 与画板命名归属。" },
      { id: "figma-code-connect", desc: "Code Connect 映射：建立设计组件与前端代码模块之间的直接关联。" },
      { id: "figma-comment-sync", desc: "设计评审批注读取：同步画板评论并整理待修改清单。" },
    ],
  },
};

function getExtDetail(item) {
  const custom = EXT_DETAILS[item.id];
  const baseSlug = item.id.replace(/^(ext|skl|con|hook)-/, "").replace(/[^a-z0-9-]+/gi, "-");
  const isOfficial = item.badge === "official" || item.publisher.includes("官方");
  const handle = custom?.publisherHandle || (isOfficial ? "@InfCode Official" : `@${item.publisher.replace(/\s+/g, "")}`);
  let hash = 0;
  for (const ch of item.id) hash = (hash * 31 + ch.charCodeAt(0)) % 9000;
  const installs = custom?.installs || `${(1280 + hash).toLocaleString("en-US")} 次安装`;
  const categoryLabel = custom?.categoryLabel || item.categories.find(c => c !== "官方精选") || item.categories[0] || "效率工具";
  const shortName = custom?.shortName || item.name;
  const paragraphs = custom?.paragraphs || [
    `${item.name} 已全面接入工作台环境：${item.desc}。适用于需要把高频研发与协同操作沉淀为标准化执行步骤的个人及团队。`,
    `在实际任务会话中，你可以直接通过自然语言描述目标、引用当前项目产物或指定上下文范围，系统将自动组合 ${item.name} 的核心能力并返回可核验的结果摘要。`,
    `所有操作遵循当前工作台审批模式（自动审批 / 手动审批）与最小权限边界；缺失前置授权或配置项时会先给出清晰的引导提示。`,
  ];
  const prompts = custom?.prompts || [
    `使用 ${shortName} 处理当前 InfOne 项目的对应任务。`,
    `检查 ${shortName} 的运行环境与权限配置状态。`,
    `结合最新项目产物，输出一份可执行结果并同步摘要。`,
  ];
  const skills = custom?.skills || [
    { id: `${baseSlug}-run`, desc: `核心执行入口：根据对话上下文调度 ${item.name} 主流程并追踪执行状态。` },
    { id: `${baseSlug}-inspect`, desc: `上下文读取：安全获取当前工作区与关联产物的只读元数据及状态。` },
    { id: `${baseSlug}-check`, desc: `规范与基线校验：执行前检查参数完整性、权限范围与环境依赖。` },
    { id: `${baseSlug}-sync`, desc: `结果回写同步：将执行结果、产物链接与结构化摘要归档至 Context。` },
    { id: `${baseSlug}-template`, desc: `标准模板预设：提供开箱即用的 SDLC 常见场景参数模板与默认值。` },
    { id: `${baseSlug}-report`, desc: `诊断与报告生成：在任务完成或异常中断时输出可追溯的排查摘要。` },
    { id: `${baseSlug}-batch`, desc: `批量处理支持：针对多文件或多条目场景统一执行并聚合进度反馈。` },
  ];
  const skillsLabel = custom?.skillsLabel || (item.pillar === "connectors" ? "可用能力" : item.pillar === "hooks" ? "触发事件" : "技能");
  return { shortName, handle, installs, categoryLabel, paragraphs, prompts, skillsLabel, skills };
}
