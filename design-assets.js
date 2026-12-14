"use strict";

const DESIGN_ASSETS = [
  {
    id: "ds-infcode-ide",
    category: "design_system",
    title: "InfCode IDE",
    projectId: "infcode",
    projectName: "InfCode",
    updatedAt: "2026-11-19 13:57",
    creatorName: "叶婧",
    creatorColor: "#0EA5E9",
    version: "v3.2 Token",
    summary: "面向代码智能体与桌面 IDE 工作台的暗色/亮色双模基础规范，涵盖面板层级、行内 Diff 高亮与等宽字阶。",
    specs: ["48 个语义颜色变量", "等宽代码排版矩阵", "Diff 对比状态与快捷键标识"],
    coverVariant: "ds-infcode",
  },
  {
    id: "ds-infone",
    category: "design_system",
    title: "InfOne",
    projectId: "infone",
    projectName: "InfOne",
    updatedAt: "2026-11-19 13:57",
    creatorName: "魏天媛",
    creatorColor: "#6366F1",
    version: "v2.4 System",
    summary: "InfOne 企业协同与 SDLC 工作台统一设计体系，定义了浅蓝灰表面层、卡片圆角栅格与标准抽屉交互规范。",
    specs: ["3 层表面高程 Token", "表单 / 抽屉 / 标签组件", "12 列桌面控制台栅格"],
    coverVariant: "ds-infone",
  },
  {
    id: "ds-infreview",
    category: "design_system",
    title: "InfReview",
    projectId: "infcode",
    projectName: "InfCode",
    updatedAt: "2026-11-19 13:57",
    creatorName: "魏天媛",
    creatorColor: "#6366F1",
    version: "v1.8 Review UI",
    summary: "聚焦代码审查、合规门禁与风险评分卡的专业界面语言，提供高可读性代码块注释卡与问题严重度标识系统。",
    specs: ["风险等级语义徽章", "行内评审批注卡片", "驾驶舱趋势图配色盘"],
    coverVariant: "ds-infreview",
  },
  {
    id: "ds-official-web",
    category: "design_system",
    title: "官网设计系统",
    projectId: "infone",
    projectName: "InfOne",
    updatedAt: "2026-11-19 13:57",
    creatorName: "魏天媛",
    creatorColor: "#6366F1",
    version: "v2.0 Brand",
    summary: "面向对外官网、产品发布页与文档中心的展示型视觉规范，包含渐变光晕网格、品牌排版比例与响应式断点。",
    specs: ["Hero 版式与留白比例", "品牌蓝渐变光场规范", "移动端降级适配规则"],
    coverVariant: "ds-official",
  },
  {
    id: "proto-composer-diff",
    category: "prototype",
    title: "11.04 | 输入框优化、排队+diff",
    projectId: "infcode",
    projectName: "InfCode",
    updatedAt: "2026-11-19 13:57",
    creatorName: "叶婧",
    creatorColor: "#0EA5E9",
    version: "Interactive v4",
    summary: "对话底部多任务排队调度与行内 Diff 快速确认交互原型，解决长链路执行期间消息追问与变更审阅冲突。",
    specs: ["指令排队折叠态", "一键 Accept / Reject Diff", "Slash 命令补全浮层"],
    coverVariant: "proto-composer",
  },
  {
    id: "proto-goal-mode",
    category: "prototype",
    title: "10.21 | Goal 目标模式",
    projectId: "infone",
    projectName: "InfOne",
    updatedAt: "2026-11-19 13:57",
    creatorName: "叶婧",
    creatorColor: "#0EA5E9",
    version: "Flow Spec v2",
    summary: "长周期自主执行的目标模式视图，展示里程碑推进条、自动验收检查点以及异常挂起时的人工介入锚点。",
    specs: ["里程碑阶段进度轨道", "自主执行检查点卡片", "挂起通知与恢复引导"],
    coverVariant: "proto-goal",
  },
  {
    id: "proto-permission-approval",
    category: "prototype",
    title: "11.13 | 权限与审批",
    projectId: "infone",
    projectName: "InfOne",
    updatedAt: "2026-11-19 13:57",
    creatorName: "何思燃",
    creatorColor: "#F43F5E",
    version: "Security UX v3",
    summary: "围绕高危终端命令、生产环境变更与规则冲突打造的轻量审批抽屉，支持策略回溯与批量授权管理。",
    specs: ["高危操作分级提示", "行内快速放行 / 拦截", "审批链路留痕记录"],
    coverVariant: "proto-approval",
  },
  {
    id: "proto-workbench-demo",
    category: "prototype",
    title: "11.23 | 工作台 demo",
    projectId: "infone",
    projectName: "InfOne",
    updatedAt: "2026-11-19 13:57",
    creatorName: "姜韵笛",
    creatorColor: "#334155",
    version: "Workspace v5",
    summary: "全新 SDLC 工作台首屏聚合视图，打通需求看板、Agent 调度中心与项目空间上下文的跨阶段流转路径。",
    specs: ["左右双栏极简工作区", "项目切换与上下文注入", "任务状态即时抽屉"],
    coverVariant: "proto-workbench",
  },
  {
    id: "proto-tenant-quota",
    category: "prototype",
    title: "11.28 | 租户席位配额管理",
    projectId: "infone",
    projectName: "InfOne",
    updatedAt: "2026-11-19 13:57",
    creatorName: "姜韵笛",
    creatorColor: "#334155",
    version: "Console v1.4",
    summary: "企业管理员视角下的席位分配、Token 算力预算阈值告警与部门配额调拨工作流。",
    specs: ["席位使用率仪表盘", "配额预警阈值规则表", "成员批量授权弹窗"],
    coverVariant: "proto-quota",
  },
  {
    id: "proto-space-onboarding",
    category: "prototype",
    title: "12.01 | 项目空间与新人导览",
    projectId: "infcode",
    projectName: "InfCode",
    updatedAt: "2026-11-19 13:57",
    creatorName: "姜韵笛",
    creatorColor: "#334155",
    version: "Guide v1.2",
    summary: "围绕代码仓库接入、规则门禁基线同步与三步式动态引导打造的冷启动体验方案。",
    specs: ["3 步动态演示导览卡", "项目知识库初始化向导", "空状态快速接入入口"],
    coverVariant: "proto-onboarding",
  },
];

function assetCoverLayer(variant) {
  switch (variant) {
    case "ds-infcode":
      return `
        <g>
          <rect x="38" y="24" width="244" height="132" rx="10" fill="#FFFFFF" fill-opacity="0.9" stroke="#93C5FD" stroke-opacity="0.55" />
          <rect x="48" y="34" width="54" height="112" rx="6" fill="#F1F5F9" />
          <rect x="56" y="45" width="32" height="5" rx="2.5" fill="#94A3B8" fill-opacity="0.55" />
          <rect x="56" y="57" width="38" height="4" rx="2" fill="#3B82F6" fill-opacity="0.7" />
          <rect x="56" y="67" width="28" height="4" rx="2" fill="#CBD5E1" />
          <rect x="56" y="77" width="34" height="4" rx="2" fill="#CBD5E1" />
          <rect x="56" y="87" width="24" height="4" rx="2" fill="#CBD5E1" />
          <rect x="114" y="38" width="156" height="62" rx="6" fill="#0F172A" fill-opacity="0.92" />
          <circle cx="125" cy="48" r="2.3" fill="#94A3B8" fill-opacity="0.5" />
          <circle cx="133" cy="48" r="2.3" fill="#94A3B8" fill-opacity="0.5" />
          <rect x="122" y="60" width="48" height="4" rx="2" fill="#60A5FA" />
          <rect x="176" y="60" width="32" height="4" rx="2" fill="#38BDF8" fill-opacity="0.8" />
          <rect x="122" y="71" width="96" height="4" rx="2" fill="#E2E8F0" fill-opacity="0.55" />
          <rect x="122" y="82" width="66" height="4" rx="2" fill="#34D399" fill-opacity="0.85" />
          <rect x="114" y="109" width="34" height="34" rx="6" fill="#2563EB" />
          <rect x="155" y="109" width="34" height="34" rx="6" fill="#3B82F6" fill-opacity="0.72" />
          <rect x="196" y="109" width="34" height="34" rx="6" fill="#93C5FD" />
          <rect x="237" y="109" width="33" height="34" rx="6" fill="#E0F2FE" stroke="#BAE6FD" />
        </g>`;
    case "ds-infone":
      return `
        <g>
          <rect x="40" y="24" width="136" height="72" rx="10" fill="#FFFFFF" fill-opacity="0.94" stroke="#BFDBFE" />
          <text x="54" y="53" fill="#1E3A8A" font-size="20" font-weight="700" font-family="Inter, system-ui, sans-serif">Aa</text>
          <rect x="88" y="38" width="72" height="6" rx="3" fill="#2563EB" fill-opacity="0.82" />
          <rect x="88" y="50" width="54" height="5" rx="2.5" fill="#CBD5E1" />
          <rect x="54" y="70" width="50" height="14" rx="7" fill="#EFF6FF" stroke="#93C5FD" />
          <rect x="112" y="70" width="50" height="14" rx="7" fill="#2563EB" />
          <rect x="186" y="24" width="94" height="132" rx="10" fill="#FFFFFF" fill-opacity="0.92" stroke="#BFDBFE" />
          <rect x="198" y="36" width="70" height="22" rx="6" fill="#1D4ED8" />
          <rect x="198" y="64" width="70" height="22" rx="6" fill="#3B82F6" />
          <rect x="198" y="92" width="70" height="22" rx="6" fill="#93C5FD" />
          <rect x="198" y="120" width="70" height="22" rx="6" fill="#EFF6FF" stroke="#DBEAFE" />
          <rect x="40" y="106" width="136" height="50" rx="10" fill="#FFFFFF" fill-opacity="0.9" stroke="#BFDBFE" />
          <rect x="54" y="120" width="10" height="22" rx="3" fill="#DBEAFE" />
          <rect x="70" y="116" width="14" height="26" rx="3" fill="#93C5FD" />
          <rect x="90" y="113" width="22" height="29" rx="4" fill="#60A5FA" />
          <rect x="118" y="113" width="44" height="29" rx="4" fill="#EFF6FF" stroke="#BFDBFE" />
        </g>`;
    case "ds-infreview":
      return `
        <g>
          <rect x="42" y="26" width="236" height="128" rx="10" fill="#FFFFFF" fill-opacity="0.93" stroke="#BFDBFE" />
          <rect x="56" y="40" width="52" height="16" rx="8" fill="#EFF6FF" stroke="#93C5FD" />
          <rect x="114" y="40" width="44" height="16" rx="8" fill="#FEF3C7" stroke="#FDE68A" />
          <rect x="164" y="40" width="44" height="16" rx="8" fill="#DCFCE7" stroke="#BBF7D0" />
          <circle cx="256" cy="48" r="9" fill="#2563EB" fill-opacity="0.14" />
          <path d="M252 48 L255 51 L260 45" fill="none" stroke="#2563EB" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          <rect x="56" y="68" width="208" height="22" rx="5" fill="#F8FAFC" stroke="#E2E8F0" />
          <rect x="64" y="76" width="12" height="6" rx="3" fill="#EF4444" fill-opacity="0.7" />
          <rect x="84" y="76" width="110" height="6" rx="3" fill="#CBD5E1" />
          <rect x="56" y="96" width="208" height="22" rx="5" fill="#F0FDF4" stroke="#BBF7D0" />
          <rect x="64" y="104" width="12" height="6" rx="3" fill="#10B981" />
          <rect x="84" y="104" width="132" height="6" rx="3" fill="#86EFAC" />
          <rect x="56" y="124" width="144" height="18" rx="5" fill="#EFF6FF" />
          <rect x="64" y="130" width="84" height="5" rx="2.5" fill="#60A5FA" />
        </g>`;
    case "ds-official":
      return `
        <g>
          <rect x="40" y="24" width="240" height="132" rx="10" fill="#FFFFFF" fill-opacity="0.93" stroke="#BFDBFE" />
          <line x1="40" y1="46" x2="280" y2="46" stroke="#E2E8F0" />
          <circle cx="56" cy="35" r="4" fill="#2563EB" />
          <rect x="66" y="32" width="32" height="6" rx="3" fill="#334155" fill-opacity="0.7" />
          <rect x="228" y="30" width="38" height="10" rx="5" fill="#2563EB" />
          <rect x="56" y="62" width="94" height="10" rx="5" fill="#1E293B" fill-opacity="0.82" />
          <rect x="56" y="78" width="76" height="6" rx="3" fill="#94A3B8" fill-opacity="0.65" />
          <rect x="56" y="90" width="60" height="6" rx="3" fill="#CBD5E1" />
          <rect x="56" y="108" width="54" height="16" rx="8" fill="#2563EB" />
          <rect x="172" y="58" width="92" height="80" rx="8" fill="#EFF6FF" stroke="#DBEAFE" />
          <circle cx="218" cy="98" r="24" fill="#3B82F6" fill-opacity="0.24" />
          <circle cx="218" cy="98" r="14" fill="#2563EB" fill-opacity="0.68" />
        </g>`;
    case "proto-composer":
      return `
        <g>
          <rect x="46" y="22" width="228" height="68" rx="8" fill="#FFFFFF" fill-opacity="0.9" stroke="#BFDBFE" />
          <rect x="58" y="34" width="64" height="6" rx="3" fill="#2563EB" fill-opacity="0.75" />
          <rect x="58" y="48" width="204" height="14" rx="4" fill="#ECFDF5" />
          <rect x="66" y="53" width="120" height="4" rx="2" fill="#10B981" fill-opacity="0.8" />
          <rect x="58" y="66" width="204" height="14" rx="4" fill="#FEF2F2" />
          <rect x="66" y="71" width="96" height="4" rx="2" fill="#EF4444" fill-opacity="0.65" />
          <rect x="54" y="96" width="212" height="18" rx="6" fill="#EFF6FF" stroke="#93C5FD" />
          <circle cx="66" cy="105" r="3" fill="#2563EB" />
          <rect x="75" y="103" width="88" height="4" rx="2" fill="#1E40AF" fill-opacity="0.65" />
          <rect x="234" y="101" width="24" height="8" rx="4" fill="#BFDBFE" />
          <rect x="42" y="120" width="236" height="38" rx="10" fill="#FFFFFF" fill-opacity="0.96" stroke="#60A5FA" />
          <rect x="54" y="131" width="110" height="5" rx="2.5" fill="#94A3B8" fill-opacity="0.6" />
          <circle cx="260" cy="139" r="9" fill="#2563EB" />
          <path d="M260 143 L260 135 M256 138 L260 134 L264 138" fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
        </g>`;
    case "proto-goal":
      return `
        <g>
          <rect x="40" y="26" width="240" height="128" rx="10" fill="#FFFFFF" fill-opacity="0.93" stroke="#BFDBFE" />
          <rect x="56" y="40" width="58" height="14" rx="7" fill="#EFF6FF" stroke="#93C5FD" />
          <rect x="122" y="44" width="100" height="6" rx="3" fill="#1E293B" fill-opacity="0.75" />
          <line x1="72" y1="84" x2="248" y2="84" stroke="#DBEAFE" stroke-width="4" stroke-linecap="round" />
          <line x1="72" y1="84" x2="178" y2="84" stroke="#2563EB" stroke-width="4" stroke-linecap="round" />
          <circle cx="72" cy="84" r="7" fill="#2563EB" />
          <circle cx="160" cy="84" r="7" fill="#2563EB" />
          <circle cx="248" cy="84" r="7" fill="#FFFFFF" stroke="#93C5FD" stroke-width="2.5" />
          <rect x="54" y="104" width="66" height="34" rx="6" fill="#F8FAFC" stroke="#E2E8F0" />
          <rect x="62" y="113" width="38" height="4" rx="2" fill="#3B82F6" />
          <rect x="62" y="123" width="48" height="4" rx="2" fill="#CBD5E1" />
          <rect x="128" y="104" width="66" height="34" rx="6" fill="#EFF6FF" stroke="#93C5FD" />
          <rect x="136" y="113" width="42" height="4" rx="2" fill="#1D4ED8" />
          <rect x="136" y="123" width="48" height="4" rx="2" fill="#93C5FD" />
          <rect x="202" y="104" width="66" height="34" rx="6" fill="#F8FAFC" stroke="#E2E8F0" />
          <rect x="210" y="113" width="34" height="4" rx="2" fill="#94A3B8" />
          <rect x="210" y="123" width="44" height="4" rx="2" fill="#CBD5E1" />
        </g>`;
    case "proto-approval":
      return `
        <g>
          <rect x="48" y="26" width="224" height="128" rx="10" fill="#FFFFFF" fill-opacity="0.94" stroke="#BFDBFE" />
          <rect x="64" y="40" width="24" height="24" rx="7" fill="#FEF3C7" stroke="#FDE68A" />
          <path d="M76 46 L82 49 V54 C82 58 76 60 76 60 C76 60 70 58 70 54 V49 L76 46 Z" fill="#F59E0B" fill-opacity="0.85" />
          <rect x="98" y="43" width="92" height="6" rx="3" fill="#1E293B" fill-opacity="0.78" />
          <rect x="98" y="54" width="136" height="5" rx="2.5" fill="#94A3B8" fill-opacity="0.65" />
          <rect x="64" y="76" width="192" height="22" rx="6" fill="#F8FAFC" stroke="#E2E8F0" />
          <rect x="74" y="84" width="84" height="5" rx="2.5" fill="#64748B" fill-opacity="0.7" />
          <rect x="214" y="81" width="32" height="12" rx="6" fill="#DCFCE7" />
          <rect x="64" y="104" width="192" height="22" rx="6" fill="#F8FAFC" stroke="#E2E8F0" />
          <rect x="74" y="112" width="96" height="5" rx="2.5" fill="#64748B" fill-opacity="0.7" />
          <rect x="214" y="109" width="32" height="12" rx="6" fill="#DBEAFE" />
          <rect x="164" y="133" width="42" height="14" rx="5" fill="#F1F5F9" />
          <rect x="212" y="133" width="44" height="14" rx="5" fill="#2563EB" />
        </g>`;
    case "proto-workbench":
      return `
        <g>
          <rect x="38" y="24" width="244" height="132" rx="10" fill="#FFFFFF" fill-opacity="0.94" stroke="#BFDBFE" />
          <rect x="44" y="30" width="52" height="120" rx="6" fill="#F8FAFC" />
          <circle cx="57" cy="43" r="4" fill="#2563EB" />
          <rect x="65" y="40" width="22" height="6" rx="3" fill="#334155" fill-opacity="0.7" />
          <rect x="52" y="58" width="36" height="9" rx="4" fill="#EFF6FF" />
          <rect x="52" y="72" width="30" height="5" rx="2.5" fill="#CBD5E1" />
          <rect x="52" y="83" width="34" height="5" rx="2.5" fill="#CBD5E1" />
          <rect x="52" y="94" width="26" height="5" rx="2.5" fill="#CBD5E1" />
          <rect x="126" y="42" width="118" height="8" rx="4" fill="#1E293B" fill-opacity="0.78" />
          <rect x="108" y="62" width="160" height="28" rx="7" fill="#EFF6FF" stroke="#93C5FD" />
          <rect x="118" y="73" width="90" height="5" rx="2.5" fill="#60A5FA" />
          <rect x="108" y="98" width="76" height="44" rx="7" fill="#F8FAFC" stroke="#E2E8F0" />
          <rect x="118" y="109" width="42" height="5" rx="2.5" fill="#64748B" fill-opacity="0.7" />
          <rect x="118" y="121" width="54" height="4" rx="2" fill="#CBD5E1" />
          <rect x="192" y="98" width="76" height="44" rx="7" fill="#F8FAFC" stroke="#E2E8F0" />
          <rect x="202" y="109" width="46" height="5" rx="2.5" fill="#3B82F6" fill-opacity="0.8" />
          <rect x="202" y="121" width="50" height="4" rx="2" fill="#CBD5E1" />
        </g>`;
    case "proto-quota":
      return `
        <g>
          <rect x="40" y="24" width="240" height="132" rx="10" fill="#FFFFFF" fill-opacity="0.94" stroke="#BFDBFE" />
          <rect x="54" y="36" width="66" height="36" rx="6" fill="#EFF6FF" stroke="#DBEAFE" />
          <rect x="62" y="44" width="28" height="7" rx="3.5" fill="#2563EB" />
          <rect x="62" y="57" width="44" height="4" rx="2" fill="#93C5FD" />
          <rect x="127" y="36" width="66" height="36" rx="6" fill="#F8FAFC" stroke="#E2E8F0" />
          <rect x="135" y="44" width="32" height="7" rx="3.5" fill="#334155" fill-opacity="0.78" />
          <rect x="135" y="57" width="40" height="4" rx="2" fill="#CBD5E1" />
          <rect x="200" y="36" width="66" height="36" rx="6" fill="#F8FAFC" stroke="#E2E8F0" />
          <rect x="208" y="44" width="24" height="7" rx="3.5" fill="#0EA5E9" />
          <rect x="208" y="57" width="42" height="4" rx="2" fill="#CBD5E1" />
          <rect x="54" y="84" width="212" height="60" rx="7" fill="#F8FAFC" stroke="#E2E8F0" />
          <rect x="66" y="96" width="188" height="8" rx="4" fill="#E2E8F0" />
          <rect x="66" y="96" width="136" height="8" rx="4" fill="#3B82F6" />
          <rect x="66" y="114" width="188" height="8" rx="4" fill="#E2E8F0" />
          <rect x="66" y="114" width="96" height="8" rx="4" fill="#38BDF8" />
          <rect x="66" y="130" width="188" height="6" rx="3" fill="#E2E8F0" />
          <rect x="66" y="130" width="164" height="6" rx="3" fill="#6366F1" fill-opacity="0.72" />
        </g>`;
    case "proto-onboarding":
      return `
        <g>
          <rect x="38" y="40" width="76" height="100" rx="9" fill="#FFFFFF" fill-opacity="0.88" stroke="#BFDBFE" />
          <circle cx="56" cy="58" r="8" fill="#EFF6FF" stroke="#93C5FD" />
          <text x="53" y="61" fill="#2563EB" font-size="9" font-weight="700">1</text>
          <rect x="48" y="78" width="52" height="5" rx="2.5" fill="#475569" fill-opacity="0.7" />
          <rect x="48" y="90" width="44" height="4" rx="2" fill="#CBD5E1" />
          <rect x="48" y="100" width="50" height="4" rx="2" fill="#CBD5E1" />
          <rect x="122" y="26" width="80" height="128" rx="10" fill="#FFFFFF" fill-opacity="0.96" stroke="#60A5FA" />
          <circle cx="141" cy="45" r="9" fill="#2563EB" />
          <text x="138" y="48.5" fill="#FFFFFF" font-size="10" font-weight="700">2</text>
          <rect x="134" y="66" width="56" height="36" rx="6" fill="#EFF6FF" stroke="#BFDBFE" />
          <rect x="142" y="77" width="40" height="4" rx="2" fill="#3B82F6" />
          <rect x="142" y="86" width="28" height="4" rx="2" fill="#93C5FD" />
          <rect x="134" y="114" width="56" height="5" rx="2.5" fill="#334155" fill-opacity="0.75" />
          <rect x="134" y="126" width="44" height="4" rx="2" fill="#CBD5E1" />
          <rect x="210" y="40" width="72" height="100" rx="9" fill="#FFFFFF" fill-opacity="0.88" stroke="#BFDBFE" />
          <circle cx="228" cy="58" r="8" fill="#EFF6FF" stroke="#93C5FD" />
          <text x="225" y="61" fill="#2563EB" font-size="9" font-weight="700">3</text>
          <rect x="220" y="78" width="48" height="5" rx="2.5" fill="#475569" fill-opacity="0.7" />
          <rect x="220" y="90" width="42" height="4" rx="2" fill="#CBD5E1" />
          <rect x="220" y="114" width="50" height="14" rx="7" fill="#2563EB" fill-opacity="0.85" />
        </g>`;
    default:
      return "";
  }
}

function createAssetCoverSvg(variant, large = false) {
  const uid = variant + "-" + (large ? "lg" : "sm");
  const svgMarkup = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="bg-${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#EFF6FF" />
          <stop offset="52%" stop-color="#DCEBFF" />
          <stop offset="100%" stop-color="#C8DFFF" />
        </linearGradient>
        <radialGradient id="glow-${uid}" cx="78%" cy="22%" r="65%">
          <stop offset="0%" stop-color="#93C5FD" stop-opacity="0.48" />
          <stop offset="55%" stop-color="#BFDBFE" stop-opacity="0.22" />
          <stop offset="100%" stop-color="#EFF6FF" stop-opacity="0" />
        </radialGradient>
        <linearGradient id="wave-${uid}" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.45" />
          <stop offset="50%" stop-color="#93C5FD" stop-opacity="0.28" />
          <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.18" />
        </linearGradient>
        <pattern id="dots-${uid}" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="0.9" fill="#64748B" fill-opacity="0.14" />
        </pattern>
      </defs>
      <rect width="320" height="180" fill="url(#bg-${uid})" />
      <rect width="320" height="180" fill="url(#glow-${uid})" />
      <rect width="320" height="180" fill="url(#dots-${uid})" />
      <path d="M-20 140 C 70 105, 195 168, 340 112 L 340 190 L -20 190 Z" fill="url(#wave-${uid})" />
      ${assetCoverLayer(variant)}
    </svg>`;
  const parsed = new DOMParser().parseFromString(svgMarkup, "image/svg+xml").documentElement;
  return document.importNode(parsed, true);
}
