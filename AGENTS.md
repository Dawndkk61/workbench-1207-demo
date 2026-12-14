# 工作台 Demo · Agent 协作与前端规范 (AGENTS.md)

> 仅作用于当前目录（工作台 Demo 项目），不会影响外部或其他产品仓库。

## 必须遵守的工程约束

1. **禁止硬编码色值，优先使用语义变量层 (`tokens/semantic.css`)**：
   - 新增或修改任何页面/组件样式（`tokens/semantic.css`、`components/core.css`、`design-system.css` 及新页面 CSS）时，**严禁**出现 `#xxxxxx` / `#xxx` 十六进制字面量。
   - **第一优先级**：从 [tokens/semantic.css](tokens/semantic.css)（共 52 个语义 Token，覆盖 Surface / Text / Border / Action / Status / Code / Layout）按场景用途选用，禁止在业务页面随意猜测 `--neutral-1`/`--neutral-2`。
   - **第二优先级**：若需扩展新语义变量，只能在 [tokens/semantic.css](tokens/semantic.css) 中映射指向 [tokens/figma-tokens.css](tokens/figma-tokens.css)（含 742 个 `--figma-*` 原语与 4 个 `--shadow-*` 阴影），保持 100% Light/Dark 自动继承与 Figma 溯源。
2. **组件单源复用与闭环同步**：
   - 修改已有 Phase 1 组件（`action-button`, `pill-tabs`, `permission-card`, `task-card`, `file-card`, `extension-card`）时，直接修改 [components/core.css](components/core.css)——Demo (`index.html`) 与可视化站 (`design-system.html`) 会同步生效。
   - 修改任何语义变量、组件变体、Props、Figma 变量或节点映射后，务必运行：
     ```bash
     node scripts/sync-ds.mjs
     node scripts/audit-ds.mjs
     ```
3. **安全性与 DOM 构造规范**：
   - 纯静态 Vanilla JS 渲染动态内容时，严禁将未转义数据拼接到 `innerHTML`；统一使用 `document.createElement` + `textContent` 或 `DOMParser` + `document.importNode` 安全挂载。
4. **无障碍与多态底线**：
   - 纯图标按钮（`.square-button`, `.icon-button`, `.ext-action-btn`）必须提供清晰的 `aria-label`。
   - 严禁出现 `<button>` 嵌套 `<button>`；卡片含独立操作按钮时采用兄弟节点布局（参见 `extension-card`）。
5. **Figma 联动与里程碑回写约定**：
   - 每个已纳管组件均在 `components/registry.json` 维护 `figma.fileKey` (`cNZuY3R4Dr26HE2AQgr29N`) 与 `nodeId`；全量原语变量快照保存在 `tokens/figma-variables.json`；语义层回写清单自动产出在 `tokens/semantic-export.json`。
6. **仅面向桌面端（不做移动端适配与验证）**：
   - 工作台 Demo (`index.html`) 与设计系统站点 (`design-system.html`) 均为桌面端应用，默认**不用于移动端展示**，开发与验证只需聚焦桌面视口（默认 `1440×900`）及桌面容器自适应（`@container`），无需编写或验证移动端（如 `390×844`）适配。


## 设计界面时由 Agent 自动选图和入库

每次新增或修改导航、按钮、状态、工具栏等需要图标的界面时主动执行，即使用户没有提到图标。先读[图标流程](docs/ICONS.md)，根据功能、位置、操作或状态及相邻样式判断用途。由 Agent 自行选图、命名、分类、入库并在页面引用。不要让设计师打开管理器、填表、复制命令或选择普通候选。只做咨询、浏览和比稿时不得自动入库。

对确定使用的每个图标运行 `node scripts/icons.mjs use "用途" --scene "界面位置和状态" --brief`。先复用同义图形，缺少时从本地 IconPark 选取并自动同步。无直接匹配时由 Agent 搜索、看图并用 --pick 选择，不要停止或随意入库。不合适时按 24 × 24、2 单位圆端点与圆连接、currentColor 自绘，经 check 和 add 入库。保留 IconPark 原生结构与圆角。优先使用稳定业务 ID，候选 ID 可用 ip: 前缀消除歧义。只为选用项生成 SVG，不批量修改图源。用返回的 file 或 SVG 接入所需控件，检查小尺寸和明暗背景并执行审计。禁止直接改生成文件。Figma 关联只填真实节点，未关联见 icons/figma-pending.json。
