---
trigger: always_on
---

# 工作台 Design System 强制约束（项目级规则）

本规则仅对 `工作台-1207-Demo` 仓库生效。生成、修改该工作台 UI 或组件时严格执行：

1. **语义变量优先（Semantic First）**：严禁在 `tokens/semantic.css`、`components/core.css`、`design-system.css` 或新页面样式中使用硬编码 Hex 颜色；新增业务 UI 时**必须优先使用 `tokens/semantic.css` 中的 52 个语义变量**（`--surface-*`、`--text-*`、`--border-*`、`--action-*`、`--status-*`、`--code-*`、`--diff-*`、`--radius-*`、`--gap-*`、`--elevation-*`），需要扩展时仅允许在 `tokens/semantic.css` 中别名映射 `tokens/figma-tokens.css`（742 个 Figma 原语 + 4 个阴影）。
2. **Single Source of Truth**：所有已纳管的 Phase 1 共享组件（`action-button`、`pill-tabs`、`permission-card`、`task-card`、`file-card`、`extension-card`）样式归口在 `components/core.css`，由 `index.html` 与 `design-system.html` 共同引用，禁止在 `styles.css` 复制一份。
3. **改动即同步校验**：每次修改 `tokens/semantic.css`、`tokens.css`、`tokens/figma-variables.json`、`components/core.css` 或 `components/registry.json` 后，必须执行 `node scripts/sync-ds.mjs && node scripts/audit-ds.mjs` 重新生成文档、`tokens/semantic-export.json`、W3C Tokens 与静态包，并确认校验通过（0 硬编码 Hex、0 语义纯度错误、0 未定义 Token）。
4. **文档与可访问性**：遵守 `docs/COMPONENTS.md` 中声明的交互状态（如 `[aria-pressed="true"]`、`[data-state="installed"]`）、键盘可达性及安全 DOM 操作规范（禁止不安全的 `innerHTML` 拼接）。
5. **仅面向桌面端**：工作台与设计系统默认只服务桌面端（建议视口 `1440×900`），无需做移动端适配与移动端浏览器验证。


## 设计界面时由 Agent 自动选图和入库

每次新增或修改导航、按钮、状态、工具栏等需要图标的界面时主动执行，即使用户没有提到图标。先读[图标流程](../../docs/ICONS.md)，根据功能、位置、操作或状态及相邻样式判断用途。由 Agent 自行选图、命名、分类、入库并在页面引用。不要让设计师打开管理器、填表、复制命令或选择普通候选。只做咨询、浏览和比稿时不得自动入库。

对确定使用的每个图标运行 `node scripts/icons.mjs use "用途" --scene "界面位置和状态" --brief`。先复用同义图形，缺少时从本地 IconPark 选取并自动同步。无直接匹配时由 Agent 搜索、看图并用 --pick 选择，不要停止或随意入库。不合适时按 24 × 24、2 单位圆端点与圆连接、currentColor 自绘，经 check 和 add 入库。保留 IconPark 原生结构与圆角。优先使用稳定业务 ID，候选 ID 可用 ip: 前缀消除歧义。只为选用项生成 SVG，不批量修改图源。用返回的 file 或 SVG 接入所需控件，检查小尺寸和明暗背景并执行审计。禁止直接改生成文件。Figma 关联只填真实节点，未关联见 icons/figma-pending.json。
