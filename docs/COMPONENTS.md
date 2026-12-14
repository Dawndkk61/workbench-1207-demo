# 工作台组件规范库 (COMPONENTS.md)

> 自动生成自 `components/registry.json`（Phase 1：6 个核心共享组件；Phase 2 待迁移清单：12 个）。

## 1. Action Button (动作按钮家族)

- **ID**: `action-button` | **分类**: Actions | **状态**: `stable`
- **Figma 映射**: [扩展市场 & 动作按钮实例 (`9643:26868`)](https://www.figma.com/design/cNZuY3R4Dr26HE2AQgr29N/%E5%B7%A5%E4%BD%9C%E5%8F%B0-demo?node-id=9643-26868)
- **CSS 选择器**: `.design-create-btn`, `.asset-drawer-primary`, `.asset-drawer-secondary`, `.ext-detail-cta`, `.ext-detail-share`, `.ext-action-btn`, `.square-button`, `.send-button`, `.icon-button`
- **Demo 使用位置**: 创意设计页顶栏 CTA (#design-create)；资产详情抽屉底部操作 (.asset-drawer-footer)；扩展市场卡片右侧状态按钮 & 详情页安装按钮；会话输入框工具区 & 发送按钮
- **依赖 Tokens**: `--blue-8`, `--blue-9`, `--blue-11`, `--blue-1`, `--blue-3`, `--blue-7`, `--neutral-0`, `--neutral-1`, `--neutral-2`, `--neutral-3`, `--neutral-4`, `--neutral-10`, `--neutral-12`, `--radius-4`, `--radius-6`, `--opacity-60`

工作台高频触发操作按钮家族，覆盖主蓝 CTA、浅蓝次级已安装态、次级描边、图标/发送方按钮，统一使用圆角与语义色阶。

### Props / Attributes
| Prop | Type | Default | Options | Description |
| :--- | :--- | :--- | :--- | :--- |
| `variant` | `enum` | `primary` | `primary`, `secondary`, `share`, `icon-square`, `send`, `ext-action` | 决定按钮层级与背景/边框样式：主品牌操作使用 primary，低侵入辅助操作用 secondary/share。 |
| `data-state` | `enum` | `install` | `install`, `update`, `installed` | 仅用于扩展卡片与详情 CTA 的三态安装状态切换。 |
| `disabled` | `boolean` | `false` | `false`, `true` | 禁用态，发送按钮在空输入时降为 --opacity-60 且禁止 hover 反馈。 |

### States
| State | Selector / Attr | Visual Rule |
| :--- | :--- | :--- |
| Default | `base class` | Primary 填充 --blue-8/--blue-9；Secondary 为 --neutral-0 + --neutral-3 边框 |
| Hover | `:hover:not(:disabled)` | 蓝阶升至 --blue-9/--blue-11；中性按钮背景升至 --neutral-2/--neutral-3 |
| Installed | `[data-state="installed"]` | --blue-1 底色 + --blue-3 描边 + --blue-11 文字，避免同屏多个强实心蓝 |
| Update | `[data-state="update"]` | --neutral-2 底色胶囊文字按钮“更新” |
| Disabled | `:disabled` | .send-button 应用 --opacity-60，cursor: default |

### Accessibility (WCAG 2.2 AA)
- **键盘交互**: Tab 聚焦触发 :focus-visible 2px --system-blue-3 外轮廓；Enter / Space 激活操作
- **ARIA / 语义**: 纯图标按钮必须声明 aria-label；开关态可配合 aria-pressed
- **对比度**: --neutral-0 在 --blue-9 (#1769ff) 上对比度 >= 4.5:1；--blue-11 在 --blue-1 上 >= 7:1

### Do & Don't
- ✅ 同一工具栏或抽屉底部仅保留一个强实心蓝主按钮，其余操作降级为 secondary 或 share。
- ✅ 已安装态统一使用 [data-state="installed"] 浅蓝徽章样式，禁止再堆叠实心蓝色背景。
- ❌ 禁止在业务 CSS 中硬编码按钮色值（如 #1769ff 或 #004be0），必须走 --blue-*。
- ❌ 纯图标的 .square-button / .ext-action-btn 禁止缺少 aria-label。

```html
<div class="ds-row">
  <button type="button" class="ext-detail-cta" data-state="install">安装</button>
  <button type="button" class="ext-detail-cta" data-state="installed">已安装</button>
  <button type="button" class="ext-detail-share">分享</button>
  <button type="button" class="asset-drawer-secondary">复制链接</button>
</div>
```

---

## 2. Pill Tabs (胶囊分类标签栏)

- **ID**: `pill-tabs` | **分类**: Navigation | **状态**: `stable`
- **Figma 映射**: [创意设计页 & 分类 Tab 规范 (`9580:14734`)](https://www.figma.com/design/cNZuY3R4Dr26HE2AQgr29N/%E5%B7%A5%E4%BD%9C%E5%8F%B0-demo?node-id=9580-14734)
- **CSS 选择器**: `.design-nav`, `.ext-categories`
- **Demo 使用位置**: 创意设计页导航 (#design-tab-mine / 团队推荐等)；扩展市场分类筛选栏 (#ext-categories)
- **依赖 Tokens**: `--space-6`, `--radius-4`, `--font-12`, `--line-12`, `--weight-light-face`, `--weight-semibold`, `--neutral-1`, `--neutral-2`, `--neutral-10`, `--neutral-12`

轻量化横向胶囊标签筛选条，在创意设计子栏目与扩展市场分类栏间保持完全一致的字号、内边距、gap 与选中反馈。

### Props / Attributes
| Prop | Type | Default | Options | Description |
| :--- | :--- | :--- | :--- | :--- |
| `class` | `enum` | `design-nav` | `design-nav`, `ext-categories` | 两个语义类名在 core.css 中共享完全一致的胶囊尺寸与激活规范。 |
| `activeAttr` | `enum` | `aria-pressed="true"` | `aria-pressed="true"`, `aria-current="page"` | 按钮切换型用 aria-pressed="true"，链接路由型用 aria-current="page"。 |

### States
| State | Selector / Attr | Visual Rule |
| :--- | :--- | :--- |
| Idle | `default button/a` | 12px / --weight-light-face (300) / --neutral-10，透明底 |
| Hover | `:hover` | 浅灰底 --neutral-1，文字加深为 --neutral-12 |
| Selected | `[aria-pressed="true"] / [aria-current="page"]` | --neutral-2 胶囊底 + --neutral-12 + --weight-semibold (600) |

### Accessibility (WCAG 2.2 AA)
- **键盘交互**: Tab 在每个分类按钮之间顺次移动；Enter / Space 切换当前筛选分类
- **ARIA / 语义**: 容器标注 role="tablist" 或导航 aria-label；激活项显式设置 aria-pressed="true"
- **对比度**: --neutral-12 在 --neutral-2 背景上对比度 > 12:1

### Do & Don't
- ✅ 新增任意页面横向二级筛选条时，优先复用 .design-nav 或 .ext-categories。
- ✅ 保持 --font-12 + padding: var(--space-6) 16px 的轻盈密度。
- ❌ 禁止在非胶囊筛选栏中给选中态加蓝色下划线或强阴影，以保持与扩展页规范统一。

```html
<div class="ext-categories" role="group" aria-label="分类筛选">
  <button type="button" aria-pressed="true">全部推荐</button>
  <button type="button" aria-pressed="false">代码开发</button>
  <button type="button" aria-pressed="false">视觉设计</button>
  <button type="button" aria-pressed="false">效率工具</button>
</div>
```

---

## 3. Permission Card (权限审批卡片)

- **ID**: `permission-card` | **分类**: Feedback & Approval | **状态**: `stable`
- **Figma 映射**: [工作台组件库 · 审批盾牌与动作规范 (`9226:22127`)](https://www.figma.com/design/cNZuY3R4Dr26HE2AQgr29N/%E5%B7%A5%E4%BD%9C%E5%8F%B0-demo?node-id=9226-22127)
- **CSS 选择器**: `.permission-card`, `.permission-actions`, `.permission-allow-btn`, `.permission-chevron`
- **Demo 使用位置**: 桌面会话面板待审批悬浮卡 (#desktop-permission)
- **依赖 Tokens**: `--space-6`, `--space-10`, `--space-12`, `--radius-4`, `--radius-8`, `--stroke-1`, `--font-12`, `--font-14`, `--neutral-0`, `--neutral-3`, `--neutral-4`, `--neutral-7`, `--neutral-10`, `--neutral-12`

桌面端敏感工具调用阻塞确认卡片，明确告知待授权命令并通过强对比黑色主操作按钮完成“允许一次”决策。

### Props / Attributes
| Prop | Type | Default | Options | Description |
| :--- | :--- | :--- | :--- | :--- |
| `title` | `string` | `请求运行命令：npm run build && preview` | — | 带盾牌/工具图标的审批描述标题（14px --weight-regular）。 |
| `showScopeDropdown` | `boolean` | `true` | `true`, `false` | 主按钮右侧是否附带 .permission-chevron 分割下拉指示器。 |

### States
| State | Selector / Attr | Visual Rule |
| :--- | :--- | :--- |
| Pending | `default` | 118px 最小高度、--neutral-3 边框与轻量立体投影 |
| Reject Hover | `.permission-actions button:hover` | 次级按钮从 --neutral-3 深化为 --neutral-4 |
| Allow Hover | `.permission-allow-btn:hover` | --neutral-12 过渡到 --neutral-10 |

### Accessibility (WCAG 2.2 AA)
- **键盘交互**: Tab 在“拒绝”与“允许一次”按钮间导航；Enter / Space 立即提交决策
- **ARIA / 语义**: 卡片外层可设 role="region" 与 aria-labelledby 指向 h2 标题
- **对比度**: --neutral-0 在 --neutral-12 (#18181b) 上对比度达 17.4:1

### Do & Don't
- ✅ 多个实例同页展示时使用 .permission-allow-btn 类名，避免重复 ID #allow-permission。
- ✅ 卡片内文字清晰展示即将执行的真实命令或文件路径。
- ❌ 不要把“允许一次”改成高饱和红色或过弱的幽灵按钮，保留明确的极简高对比决策锚点。

```html
<section class="permission-card" aria-label="工具执行审批">
  <h2>请求执行：git status && node scripts/audit-ds.mjs</h2>
  <div class="permission-actions">
    <button type="button">拒绝</button>
    <button type="button" class="permission-allow-btn">允许一次 <span class="permission-chevron"><img src="assets/permission-chevron.svg" alt=""></span></button>
  </div>
</section>
```

---

## 4. Task Card (任务看板卡片)

- **ID**: `task-card` | **分类**: Data Display | **状态**: `stable`
- **Figma 映射**: [任务看板卡片规范 (`9226:22127`)](https://www.figma.com/design/cNZuY3R4Dr26HE2AQgr29N/%E5%B7%A5%E4%BD%9C%E5%8F%B0-demo?node-id=9226-22127)
- **CSS 选择器**: `.task-card`, `.task-card-head`, `.task-name`, `.task-meta`, `.task-tags`, `.task-tag`
- **Demo 使用位置**: 项目空间总览任务列表 (.overview-tasks)；任务看板双列卡片 (.board-column)
- **依赖 Tokens**: `--space-2`, `--space-4`, `--space-6`, `--space-8`, `--space-12`, `--radius-6`, `--radius-full`, `--stroke-1`, `--font-12`, `--font-13`, `--neutral-0`, `--neutral-2`, `--neutral-3`, `--neutral-4`, `--neutral-7`, `--neutral-8`, `--neutral-10`, `--neutral-12`

用于在项目总览与看板中承载后台任务标题、耗时元信息及可点击上下文产物标签（.task-tag）。

### Props / Attributes
| Prop | Type | Default | Options | Description |
| :--- | :--- | :--- | :--- | :--- |
| `title` | `string` | `构建组件规范与文档自动化脚本` | — | 单行省略显示的任务名称（--font-13 / --weight-semibold）。 |
| `meta` | `string` | `12 分钟前 · 4 项产物` | — | 次级时间与状态元信息（缩进 20px 与标题文本齐平）。 |
| `tags` | `string[]` | `core.css,tokens.json` | — | 胶囊标签列表，支持独立 hover 高亮及跳转 Context。 |

### States
| State | Selector / Attr | Visual Rule |
| :--- | :--- | :--- |
| Default | `.task-card` | 纯白底 --neutral-0 + --neutral-3 1px 描边 + 6px 圆角 |
| Card Hover | `.task-card:hover` | 边框强化为 --neutral-4 |
| Tag Hover | `.task-tag:hover` | --neutral-2 升至 --neutral-3，文字变为 --neutral-12 |

### Accessibility (WCAG 2.2 AA)
- **键盘交互**: 卡片本身或内部可点击标签均可通过 Tab 访问；单行标题截断时应补充 title 属性
- **ARIA / 语义**: 装饰性箭头图片设置 alt=""，核心操作语义由文本承接
- **对比度**: --neutral-10 标题与 --neutral-8 标签在浅底上均符合 AA 标准

### Do & Don't
- ✅ 多条元信息与标签区保持 padding-inline-start: 20px，与头部图标后的文字左对齐。
- ✅ 标签数量较多时允许 .task-tags 自动换行，不要强行横滚。
- ❌ 不要在卡片内再套一层卡片阴影，保持轻量 1px 描边层级。

```html
<div class="task-card" role="button" tabindex="0">
  <div class="task-card-head">
    <img src="assets/task-running.svg" alt="">
    <span class="task-name">构建最小闭环组件库</span>
    <img src="assets/more.svg" alt="">
  </div>
  <div class="task-meta">刚刚 · 进行中</div>
  <div class="task-tags">
    <span class="task-tag">core.css</span>
    <span class="task-tag">DESIGN.md</span>
  </div>
</div>
```

---

## 5. Artifact / File Card (产物文件卡片)

- **ID**: `file-card` | **分类**: Data Display | **状态**: `stable`
- **Figma 映射**: [Context 产物卡与容器断点规范 (`9226:22127`)](https://www.figma.com/design/cNZuY3R4Dr26HE2AQgr29N/%E5%B7%A5%E4%BD%9C%E5%8F%B0-demo?node-id=9226-22127)
- **CSS 选择器**: `.file-card`, `.file-frame`, `.file-information`, `.file-name`, `.file-meta`, `.context-grid`, `.overview-files`
- **Demo 使用位置**: 项目空间 Context 文件网格与列表视图 (.context-groups)；项目总览最近产物区 (.overview-files)
- **依赖 Tokens**: `--context-preview`, `--space-4`, `--space-8`, `--space-12`, `--space-24`, `--radius-8`, `--stroke-1`, `--font-12`, `--line-12`, `--neutral-3`, `--neutral-4`, `--neutral-7`, `--neutral-10`, `--neutral-12`

基于 CSS Container Queries (@container context-panel / overview-panel) 自适应 2/3/4/5 列网格及紧凑列表模式的产物展示卡片。

### Props / Attributes
| Prop | Type | Default | Options | Description |
| :--- | :--- | :--- | :--- | :--- |
| `data-view` | `enum` | `grid` | `grid`, `list` | 外层 .context-groups[data-view] 控制卡片是网格封面视图还是 54px 左图右文列表行。 |
| `containerWidth` | `number` | `640` | `<=520 (2col)`, `521-719 (3col)`, `720-1239 (4col)`, `>=1240 (5col)` | 由外层 container-type: inline-size 实时触发列数与间距变化，不依赖视口媒体查询。 |

### States
| State | Selector / Attr | Visual Rule |
| :--- | :--- | :--- |
| Grid Mode | `.context-groups:not([data-view="list"])` | 220/160 预览窗 (--context-preview) + 底部名称/元信息 |
| List Mode | `[data-view="list"]` | 左 54px 缩略框 + 右信息列横向排布 |
| Hover | `.file-card:hover` | 描边由 --neutral-3 升至 --neutral-4 |

### Accessibility (WCAG 2.2 AA)
- **键盘交互**: 采用原生 <button class="file-card">，支持键盘聚焦与打开文档预览
- **ARIA / 语义**: 卡片内文件名与分类构成完整可访问标签
- **对比度**: --neutral-12 名称对比度高，--neutral-7 辅助元信息满足大字/次级规范

### Do & Don't
- ✅ 外层面板务必声明 container: context-panel / inline-size 或 overview-panel / inline-size，使侧栏拖动缩放自动触发 2/3/4 列适配。
- ✅ 使用 --context-preview 而非硬编码 #f3f9ff 作为预览窗底色。
- ❌ 不要用 @media (max-width) 替代 @container 写死产物列数，否则拖动分栏宽度时会失真。

```html
<div class="context-groups" data-view="grid">
  <div class="context-grid">
    <button type="button" class="file-card">
      <div class="file-frame"></div>
      <div class="file-information">
        <div class="file-name">SDLC-视觉规范.md</div>
        <div class="file-meta">设计文档 · 1 小时前</div>
      </div>
    </button>
  </div>
</div>
```

---

## 6. Extension Card (扩展插件卡片)

- **ID**: `extension-card` | **分类**: Marketplace | **状态**: `stable`
- **Figma 映射**: [Qoder 风格扩展插件卡片组件 (`9643:26868`)](https://www.figma.com/design/cNZuY3R4Dr26HE2AQgr29N/%E5%B7%A5%E4%BD%9C%E5%8F%B0-demo?node-id=9643-26868)
- **CSS 选择器**: `.ext-card`, `.ext-card-main`, `.ext-card-icon`, `.ext-card-info`, `.ext-card-title-row`, `.ext-card-name`, `.ext-card-badge`, `.ext-card-desc`, `.ext-action-btn`
- **Demo 使用位置**: 扩展市场网格区 (.ext-grid)；我的扩展/最近安装列表
- **依赖 Tokens**: `--space-4`, `--space-6`, `--space-8`, `--space-10`, `--space-12`, `--radius-6`, `--radius-8`, `--stroke-1`, `--font-12`, `--font-14`, `--line-12`, `--line-14`, `--neutral-0`, `--neutral-1`, `--neutral-2`, `--neutral-3`, `--neutral-4`, `--neutral-8`, `--neutral-10`, `--neutral-12`, `--blue-1`, `--blue-3`, `--blue-11`

用于插件、技能与连接器市场的统一网格条目组件，集成 44px 圆角图标容器、认证徽章、两行文字截断与右侧三态操作按钮。

### Props / Attributes
| Prop | Type | Default | Options | Description |
| :--- | :--- | :--- | :--- | :--- |
| `actionState` | `enum` | `install` | `install`, `update`, `installed` | 控制右侧 .ext-action-btn 的方形“+”按钮、“更新”胶囊或“已安装”浅蓝徽章。 |
| `badgeType` | `enum` | `official` | `official`, `community`, `none` | 名称右侧 14px 官方绿/社区紫认证徽章。 |

### States
| State | Selector / Attr | Visual Rule |
| :--- | :--- | :--- |
| Idle | `.ext-card` | 无外框默认态，padding 8px，8px 圆角 |
| Hover | `.ext-card:hover` | 整卡出现 --neutral-1 柔和悬浮底色 |
| Install / Update / Installed | `.ext-action-btn[data-state]` | 三种渐进式状态按钮，宽度随标签自适应 |

### Accessibility (WCAG 2.2 AA)
- **键盘交互**: 主点击区与右侧安装按钮拆分为两个独立原生 <button>，避免嵌套交互元素
- **ARIA / 语义**: 右侧 + 按钮需标明 aria-label="安装 {名称}"
- **对比度**: --neutral-12 标题与 --neutral-8 描述文字均达到清晰可读对比度

### Do & Don't
- ✅ 保持 .ext-card-main 与 .ext-action-btn 为兄弟 <button> 节点，严禁 button 嵌套 button。
- ✅ 图标容器固定 44x44px、10px 圆角与 1px --neutral-3 边框。
- ❌ 不要在长名称或长简介时取消 min-width: 0 与 text-overflow: ellipsis，否则三列网格会错位溢出。

```html
<div class="ext-card">
  <button type="button" class="ext-card-main">
    <span class="ext-card-icon">...</span>
    <span class="ext-card-info">
      <span class="ext-card-title-row">
        <span class="ext-card-name">飞书</span>
        <span class="ext-card-badge">...</span>
      </span>
      <span class="ext-card-desc">在对话中处理飞书与 Lark 的日常协作</span>
    </span>
  </button>
  <button type="button" class="ext-action-btn" data-state="install" aria-label="安装 飞书">+</button>
</div>
```


---

## Phase 2 待标准化组件清单 (12)

| ID | Component | Category | Current Selectors | Notes |
| :--- | :--- | :--- | :--- | :--- |
| `composer` | Composer Input Box (多模态对话输入框) | Input & Chat | `.composer`, `.composer-box`, `.composer-input-row`, `.composer-controls`, `.composer-tools` | 含模式标签、模型下拉与附件工具栏 |
| `sidebar-nav` | Sidebar & Rail Navigation (双态侧边导航栏) | Navigation | `.sidebar`, `.sidebar-rail`, `.nav-row`, `.rail-pill` | 支持展开态 240px 与收起态 52px 气泡切换 |
| `header-toolbar` | Header & History Tabs (工作区顶栏与会话 Tab) | Navigation | `.conversation-header`, `.workspace-tabs`, `.toolbar-actions` | 支持历史前后退与任务视图切换 |
| `thought-collapse` | Thought Process Accordion (思考链路折叠块) | Feedback & AI | `.thought`, `.activity-status` | 基于原生 <details> 实现推演步骤折叠 |
| `kanban-board` | Kanban Board (任务双列看板) | Data Display | `.board`, `.board-column` | 复用 Phase 1 Task Card，增加拖拽与分组计数 |
| `asset-drawer` | Asset Slide-over Drawer (设计资产右侧抽屉) | Overlays | `.asset-drawer-backdrop`, `.asset-drawer`, `.design-asset-card` | 已拆分底部 primary/secondary 按钮至 Phase 1 |
| `ext-detail-view` | Extension Detail & Skills Table (扩展详情页与技能清单) | Marketplace | `.ext-detail`, `.ext-detail-overview`, `.ext-detail-skills` | Qoder 风格扩展详情页完整布局 |
| `design-carousel` | Design Showcase Carousel (创意设计 3D 轮播舞台) | Media & Display | `.design-showcase`, `.design-showcase-card` | 支持 -2..+2 景深槽位插值 |
| `context-search-filter` | Context Search & View Switch (产物搜索与列表/宫格切换) | Navigation | `.context-toolbar`, `.context-search`, `.context-switch` | 驱动 Phase 1 File Card 的 data-view 状态 |
| `model-selector` | Model Picker Popover (AI 模型选择浮层) | Input & Chat | `.model-choice`, `.model-menu`, `.model-option` | 选择推理模型及深度配置 |
| `bot-mascot` | Bot Mascot & ASCII Aura (小云雀 Bot 粒子与跟随形象) | Brand & Motion | `.composer-peek`, `.sidebar-bot`, `.design-aura` | 输入框探头鼠标跟随及菜单 ASCII 粒子动效 |
| `project-resizer` | Split Panel Resizer (分栏拖动条) | Layout | `.project-panel-resizer` | 拖动调整项目面板宽度，触发 File Card @container 响应 |
