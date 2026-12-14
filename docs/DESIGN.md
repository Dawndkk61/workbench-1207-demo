# 工作台 Design System 规范 (DESIGN.md)

> 自动生成自 Figma 原语快照 `tokens/figma-variables.json`、语义变量层 `tokens/semantic.css`、`tokens.css` 与 `components/registry.json`（Single Source of Truth）。更新规范后运行 `node scripts/sync-ds.mjs`。

## 1. 三层 Token 架构与双端治理策略

- **Figma 源文件（Primitive SSOT）**: [工作台 demo](https://www.figma.com/design/cNZuY3R4Dr26HE2AQgr29N/%E5%B7%A5%E4%BD%9C%E5%8F%B0-demo) (`fileKey: cNZuY3R4Dr26HE2AQgr29N`)
- **全量同步规模**: **742 个 Figma Primitives** + **4 个 Effect Styles** + **52 个 Semantic Tokens**
- **三层引用链（Vibe Coding 优先用第 2 层）**:
  1. [tokens/figma-tokens.css](../tokens/figma-tokens.css)：全量同步自 Figma 的底层原语（`--figma-*` 含 Light/Dark 双 Mode 与 4 个 `--shadow-*`），作为唯一原语底座。
  2. **[tokens/semantic.css](../tokens/semantic.css)（首选业务语义层）**：共 **52 个语义变量**，按 Surface / Text / Border / Action / Status / Code / Layout 分组，全部通过 `var(--figma-*)` 别名映射，自动继承 Light/Dark 双主题且 0 硬编码。
  3. [tokens.css](../tokens.css)：兼容既有 Phase 1 组件的短名映射（共 75 个，其中 67 个绑定 Figma）。
  4. [tokens/semantic-export.json](../tokens/semantic-export.json) 与 [tokens/tokens.json](../tokens/tokens.json)：含完整 Figma `variableId` 溯源，支持里程碑一键批量回写 Figma `05-Semantic` Collection 与 R&D Style Dictionary 接入。

## 2. Semantic Tokens · 业务首选语义变量字典 (52)

> 💡 **多人 Vibe Coding 铁律**：编写任何新页面与新组件时，优先从本节选用语义变量（如 `var(--surface-canvas)`、`var(--status-attention-fg)`），禁止在业务页直接猜 `--neutral-1` / `--neutral-2`。可在 `design-system.html#foundations` 切换 Light/Dark 实时预览并一键复制。

### Surface · 表面层级 (8)

锁死应用底灰、侧栏、纯白卡片与选中面 4 档灰阶，防止多人页面拼接发脏

| Semantic CSS Var | Figma Primitive Alias | Light | Dark | 适用场景 |
| :--- | :--- | :--- | :--- | :--- |
| `--surface-app` | `Colors/IDE-Neutral/1` | `#fafafa` | `#1b1b1f` | 全局应用底层画布与主壳底色 |
| `--surface-sidebar` | `Colors/IDE-Neutral/1` | `#fafafa` | `#1b1b1f` | 左侧主导航栏与二级子导航底色 |
| `--surface-canvas` | `Colors/IDE-Neutral/0` | `#ffffff` | `#111111` | 主工作区白底与标准业务卡片底色 |
| `--surface-subtle` | `Colors/IDE-Neutral/2` | `#f4f4f6` | `#232326` | 次级区块、搜索框、胶囊底与轻容器底色 |
| `--surface-hover` | `Colors/IDE-Neutral/2` | `#f4f4f6` | `#232326` | 导航项、列表行与可点击卡片悬浮底色 |
| `--surface-active` | `Colors/IDE-Neutral/3` | `#ececef` | `#2e2e32` | 导航项按压与中性列表选中底色 |
| `--surface-selected` | `Colors/Blue/1` | `#f0f7ff` | `#07111f` | 品牌语义选中态底色（已安装、选中过滤项） |
| `--surface-overlay` | `Colors/Overlays/Black/5` | `rgba(0, 0, 0, 0.3)` | 同浅色 | 模态弹窗与侧滑抽屉背景遮罩层 |

### Text · 文本层级 (6)

统一全平台 4 档信息阅读层级与品牌/反白文字

| Semantic CSS Var | Figma Primitive Alias | Light | Dark | 适用场景 |
| :--- | :--- | :--- | :--- | :--- |
| `--text-primary` | `Colors/IDE-Neutral/12` | `#18181b` | `#f5f5f8` | 页面标题、正文核心信息、高亮选中项文字 |
| `--text-secondary` | `Colors/IDE-Neutral/10` | `#3d3d45` | `#d8d8de` | 卡片说明、次级正文与默认导航项文字 |
| `--text-tertiary` | `Colors/IDE-Neutral/8` | `#70707a` | `#a5a5ac` | 辅助元数据、时间戳、次要标签与副标题 |
| `--text-muted` | `Colors/IDE-Neutral/7` | `#8e8e95` | `#8a8a92` | 输入框占位符、禁用提示与极弱辅助文案 |
| `--text-brand` | `Colors/Blue/11` | `#1f5fcc` | `#8bbcff` | 文本链接、选中语义项与品牌强调文字 |
| `--text-on-solid` | `Colors/blackwhite/1` | `#ffffff` | 同浅色 | 实心品牌色/状态色按钮上的纯白文字 |

### Border · 边框与分割 (6)

区分常规 1px 描边与高对比阻塞决策卡强描边

| Semantic CSS Var | Figma Primitive Alias | Light | Dark | 适用场景 |
| :--- | :--- | :--- | :--- | :--- |
| `--border-subtle` | `Colors/IDE-Neutral/2` | `#f4f4f6` | `#232326` | 模块内极轻分割线与表格行分隔 |
| `--border-default` | `Colors/IDE-Neutral/3` | `#ececef` | `#2e2e32` | 标准 1px 卡片、侧栏、输入框与面板分割线 |
| `--border-hover` | `Colors/IDE-Neutral/4` | `#dcdce0` | `#3a3a3f` | 卡片、输入框与次级按钮悬浮强化描边 |
| `--border-strong` | `Colors/IDE-Neutral/12` | `#18181b` | `#f5f5f8` | 阻塞审批卡、Agent 提问卡、选中卡强描边 |
| `--border-brand` | `Colors/Blue/3` | `#c2ddff` | `#0e203b` | 浅蓝选中态徽章与品牌提示框边框 |
| `--border-focus` | `Colors/Base/SystemBlue/3` | `#3b83ff` | 同浅色 | 键盘 :focus-visible 焦点外轮廓色 |

### Action · 交互动作 (7)

区分高对比深墨黑主动作（发送/允许/合并/保存）与品牌主蓝 CTA

| Semantic CSS Var | Figma Primitive Alias | Light | Dark | 适用场景 |
| :--- | :--- | :--- | :--- | :--- |
| `--action-ink-bg` | `Colors/IDE-Neutral/12` | `#18181b` | `#f5f5f8` | 高对比主动作按钮底色（新建会话/发送/允许/合并/保存） |
| `--action-ink-hover` | `Colors/IDE-Neutral/10` | `#3d3d45` | `#d8d8de` | 高对比主动作按钮悬浮底色 |
| `--action-ink-text` | `Colors/IDE-Neutral/0` | `#ffffff` | `#111111` | 高对比主动作按钮文字（随暗色模式自动反转） |
| `--action-brand-bg` | `Colors/Blue/9` | `#3b83ff` | 同浅色 | 品牌主蓝 CTA 底色（安装、创建、品牌强调动作） |
| `--action-brand-hover` | `Colors/Blue/10` | `#2b73f0` | `#5c99ff` | 品牌主蓝 CTA 悬浮底色 |
| `--action-secondary-bg` | `Colors/IDE-Neutral/0` | `#ffffff` | `#111111` | 次级描边按钮默认底色（拒绝/复制/分享/取消） |
| `--action-secondary-hover` | `Colors/IDE-Neutral/2` | `#f4f4f6` | `#232326` | 次级按钮与图标按钮悬浮底色 |

### Status · Agent 与 SDLC 状态 (12)

全平台统一工作中、等你处理、成功与失败告警 4 组语义状态色

| Semantic CSS Var | Figma Primitive Alias | Light | Dark | 适用场景 |
| :--- | :--- | :--- | :--- | :--- |
| `--status-running-bg` | `Colors/Blue/1` | `#f0f7ff` | `#07111f` | 工作中 / 运行中 / 云端执行中徽章浅底 |
| `--status-running-border` | `Colors/Blue/3` | `#c2ddff` | `#0e203b` | 工作中状态边框 |
| `--status-running-fg` | `Colors/Blue/11` | `#1f5fcc` | `#8bbcff` | 工作中 / Agent 执行中文字与状态图标 |
| `--status-attention-bg` | `Colors/Amber+/1` | `#fff9ed` | `#1b1304` | 等你处理 / 待审批 / 待确认 / 已暂停浅底 |
| `--status-attention-border` | `Colors/Amber+/4` | `#fddc94` | `#412d08` | 等你处理 / 待确认提醒边框 |
| `--status-attention-fg` | `Colors/Amber+/11` | `#b36e00` | `#ffbf63` | 等你处理 / 待审批提醒文字与图标 |
| `--status-success-bg` | `Colors/Green/1` | `#eef9f4` | `#08160f` | 已完成 / 已合并 / CI 通过 / Agent 在线浅底 |
| `--status-success-border` | `Colors/Green/3` | `#bce7d2` | `#102b1c` | 成功状态边框 |
| `--status-success-fg` | `Colors/Green/11` | `#137b4f` | `#71d2a5` | 已完成 / 成功 / Agent 在线文字与状态点 |
| `--status-danger-bg` | `Colors/Red/1` | `#fff2f1` | `#1f0a09` | 连续失败 / 严重 Bug / 安全必须修错误浅底 |
| `--status-danger-border` | `Colors/Red/3` | `#ffc8c4` | `#381311` | 失败与高危安全发现边框 |
| `--status-danger-fg` | `Colors/Red/11` | `#b63f38` | `#ffa9a4` | 失败 / 严重 Bug / 高危告警文字与图标 |

### Code & Diff · 代码与评审 (5)

专用于命令审批终端、脚本编辑与 CR 代码 Diff 对比

| Semantic CSS Var | Figma Primitive Alias | Light | Dark | 适用场景 |
| :--- | :--- | :--- | :--- | :--- |
| `--code-surface` | `Colors/IDE-Neutral/1` | `#fafafa` | `#1b1b1f` | 终端命令块、工作流脚本与只读代码区背景 |
| `--diff-add-bg` | `Colors/Green/1` | `#eef9f4` | `#08160f` | CR 与会话 Diff 新增行浅绿背景 |
| `--diff-add-fg` | `Colors/Green/11` | `#137b4f` | `#71d2a5` | CR 与会话 Diff 新增行标记与文字 |
| `--diff-del-bg` | `Colors/Red/1` | `#fff2f1` | `#1f0a09` | CR 与会话 Diff 删除行浅红背景 |
| `--diff-del-fg` | `Colors/Red/11` | `#b63f38` | `#ffa9a4` | CR 与会话 Diff 删除行标记与文字 |

### Layout & Elevation · 圆角、间距与阴影 (8)

锁定 4 套标准页面母版的控件圆角、节奏间距与浮层阴影

| Semantic CSS Var | Figma Primitive Alias | Light | Dark | 适用场景 |
| :--- | :--- | :--- | :--- | :--- |
| `--radius-control` | `radius/radius-6` | `6px` | 同浅色 | 按钮、输入框、下拉选择器、导航项标准圆角 |
| `--radius-card` | `radius/radius-8` | `8px` | 同浅色 | 业务卡片、审批卡、表单分组容器标准圆角 |
| `--radius-panel` | `radius/radius-10` | `10px` | 同浅色 | 浮层菜单、弹窗、Composer 输入盒标准圆角 |
| `--radius-pill` | `radius/rounded-full` | `9999px` | 同浅色 | 状态徽章、筛选胶囊与在线圆点圆角 |
| `--gap-compact` | `space/space-6` | `6px` | 同浅色 | 行内紧凑控件、徽章组与标签间距 |
| `--gap-section` | `space/space-16` | `16px` | 同浅色 | 卡片内边距与标准模块区块间距 |
| `--elevation-card` | `Shadow/Raised Shadow` | `0px 1px 2px 0px rgba(0, 0, 0, 0.06), 0px 1px 3px 0px rgba(0, 0, 0, 0.08)` | 同浅色 | 轻量浮起卡片与审批卡片阴影 |
| `--elevation-popover` | `Shadow/Overlay Shadow` | `0px 4px 6px 0px rgba(0, 0, 0, 0.05), 0px 10px 15px 0px rgba(0, 0, 0, 0.08)` | 同浅色 | / 与 @ 菜单、下拉浮层与抽屉阴影 |

## 3. Figma 原语变量库集合统计（4 Collections）

| Collection | ID | Modes | Variables | Demo 已绑定 |
| :--- | :--- | :--- | ---: | ---: |
| `01-Color` | `VariableCollectionId:17:8` | Light / Dark | 455 | 25 |
| `02-Typography` | `VariableCollectionId:25:844` | Value | 42 | 23 |
| `03-Layout` | `VariableCollectionId:30:1372` | Default | 154 | 12 |
| `04-Style` | `VariableCollectionId:69:1983` | Light | 91 | 7 |

> ✅ 所有已绑定 Figma 的 Demo Token 值均与 Figma Light 原值 100% 一致（0 Drift）。

### 3.1 本地阴影样式 Effect Styles (4)

| CSS Variable | Figma Style Name | Style ID | CSS `box-shadow` |
| :--- | :--- | :--- | :--- |
| `--shadow-raised` | `Shadow/Raised Shadow` | `S:312d7139768aa7d6b571f09057991f2f0c59ac04,` | `0px 1px 2px 0px rgba(0, 0, 0, 0.06), 0px 1px 3px 0px rgba(0, 0, 0, 0.08)` |
| `--shadow-floating` | `Shadow/Floating Shadow` | `S:e457e9cdb45313ee5eda209de239cd867adf1b3d,` | `0px 2px 4px 0px rgba(0, 0, 0, 0.06), 0px 4px 6px 0px rgba(0, 0, 0, 0.07)` |
| `--shadow-overlay` | `Shadow/Overlay Shadow` | `S:8ed8f48614260526582aea73f670be25db17a595,` | `0px 4px 6px 0px rgba(0, 0, 0, 0.05), 0px 10px 15px 0px rgba(0, 0, 0, 0.08)` |
| `--shadow-modal` | `Shadow/Modal Shadow` | `S:07b07964bdd42ea08f3c0de64eeb4a56be729006,` | `0px 8px 10px 0px rgba(0, 0, 0, 0.06), 0px 20px 25px 0px rgba(0, 0, 0, 0.1)` |

## 4. 历史兼容短名 Token 字典 (75)

> 其余 675 个全量 Figma 原语变量均已在 `tokens/figma-tokens.css` 中就绪，可在 `design-system.html#foundations` 左侧切换到 Figma 原语集合浏览。

| Demo CSS Var | Light / Value | Dark (Figma) | Figma Variable | Variable ID |
| :--- | :--- | :--- | :--- | :--- |
| `--neutral-0` | `#ffffff` | `#111111` | `Colors/IDE-Neutral/0` | `VariableID:9287:27087` |
| `--neutral-1` | `#fafafa` | `#1b1b1f` | `Colors/IDE-Neutral/1` | `VariableID:78:309` |
| `--neutral-2` | `#f4f4f6` | `#232326` | `Colors/IDE-Neutral/2` | `VariableID:78:310` |
| `--neutral-3` | `#ececef` | `#2e2e32` | `Colors/IDE-Neutral/3` | `VariableID:78:311` |
| `--neutral-4` | `#dcdce0` | `#3a3a3f` | `Colors/IDE-Neutral/4` | `VariableID:78:312` |
| `--neutral-5` | `#cfcfd4` | `#4c4c52` | `Colors/IDE-Neutral/5` | `VariableID:78:313` |
| `--neutral-6` | `#b0b0b6` | `#6b6b72` | `Colors/IDE-Neutral/6` | `VariableID:78:314` |
| `--neutral-7` | `#8e8e95` | `#8a8a92` | `Colors/IDE-Neutral/7` | `VariableID:78:315` |
| `--neutral-8` | `#70707a` | `#a5a5ac` | `Colors/IDE-Neutral/8` | `VariableID:78:316` |
| `--neutral-10` | `#3d3d45` | `#d8d8de` | `Colors/IDE-Neutral/10` | `VariableID:78:318` |
| `--neutral-12` | `#18181b` | `#f5f5f8` | `Colors/IDE-Neutral/12` | `VariableID:78:320` |
| `--blue-1` | `#f0f7ff` | `#07111f` | `Colors/Blue/1` | `VariableID:17:105` |
| `--blue-3` | `#c2ddff` | `#0e203b` | `Colors/Blue/3` | `VariableID:17:107` |
| `--blue-5` | `#85baff` | `#173760` | `Colors/Blue/5` | `VariableID:17:109` |
| `--blue-7` | `#4e97ff` | `#235691` | `Colors/Blue/7` | `VariableID:17:111` |
| `--blue-8` | `#418bff` | `#2d6cb5` | `Colors/Blue/8` | `VariableID:17:112` |
| `--blue-9` | `#3b83ff` | `#3b83ff` | `Colors/Blue/9` | `VariableID:17:113` |
| `--blue-11` | `#1f5fcc` | `#8bbcff` | `Colors/Blue/11` | `VariableID:17:115` |
| `--blue-brand-6` | `#455cff` | `#455cff` | `Colors/Blue-brand/6` | `VariableID:34:1847` |
| `--system-blue-3` | `#3b83ff` | `#3b83ff` | `Colors/Base/SystemBlue/3` | `VariableID:352:12064` |
| `--cyan-8` | `#3db9cf` | `#11809c` | `Colors/Cyan/8` | `VariableID:17:124` |
| `--green-8` | `#2ead74` | `#248654` | `Colors/Green/8` | `VariableID:17:148` |
| `--orange-9` | `#f76b15` | `#f76b15` | `Colors/Orange/9` | `VariableID:17:173` |
| `--warning-yellow-3` | `#eb990b` | `#eb990b` | `Colors/Base/WarningYellow/3` | `VariableID:322:10245` |
| `--yellow-2` | `#fefce9` | `#1b180f` | `Colors/Yellow/2` | `VariableID:17:226` |
| `--workspace-text-primary` | `#141414` | — | `color/text/primary` | — |
| `--text-subtitle` | `#555555` | — | `文字色图标色/二级标题` | — |
| `--pingfang` | `"PingFang SC"` | — | `font family/text-PingFang SC` | `VariableID:25:846` |
| `--inter` | `"Inter"` | — | `font family/text-Inter` | `VariableID:25:848` |
| `--mono` | `"IBM Plex Mono"` | — | `font family/code-IBM Plex Mono` | `VariableID:25:847` |
| `--weight-regular` | `400` | — | `font-weight/regular` | `VariableID:25:976` |
| `--weight-medium` | `500` | — | `font-weight/medium` | `VariableID:25:977` |
| `--weight-semibold` | `600` | — | `font-weight/semi-bold` | `VariableID:507:6642` |
| `--weight-bold` | `700` | — | `font-weight/bold` | `VariableID:25:979` |
| `--tracking` | `0px` | — | `letter-spacing/base-letter-spacing` | `VariableID:29:1365` |
| `--tracking-large` | `0.4px` | — | `letter-spacing/large-letter-spacing` | `VariableID:29:1362` |
| `--font-11` | `11px` | — | `font-size/11/font-size` | `VariableID:26:1080` |
| `--line-11` | `16px` | — | `font-size/11/line-height` | `VariableID:26:1081` |
| `--font-12` | `12px` | — | `font-size/12/font-size` | `VariableID:25:895` |
| `--line-12` | `18px` | — | `font-size/12/line-height` | `VariableID:25:896` |
| `--font-13` | `13px` | — | `font-size/13/font-size` | `VariableID:86:125` |
| `--line-13` | `20px` | — | `font-size/13/line-height` | `VariableID:86:126` |
| `--font-14` | `14px` | — | `font-size/14/font-size` | `VariableID:25:1069` |
| `--line-14` | `20px` | — | `font-size/14/line-height` | `VariableID:25:1070` |
| `--font-16` | `16px` | — | `font-size/16/font-size` | `VariableID:25:889` |
| `--line-16` | `24px` | — | `font-size/16/line-height` | `VariableID:25:890` |
| `--font-20` | `20px` | — | `font-size/20/font-size` | `VariableID:25:899` |
| `--line-20` | `28px` | — | `font-size/20/line-height` | `VariableID:25:900` |
| `--font-24` | `24px` | — | `font-size/24/font-size` | `VariableID:25:901` |
| `--line-24` | `32px` | — | `font-size/24/line-height` | `VariableID:25:902` |
| `--space-0` | `0px` | — | `space/space-0` | `VariableID:30:1373` |
| `--space-2` | `2px` | — | `space/space-2` | `VariableID:30:1836` |
| `--space-4` | `4px` | — | `space/space-4` | `VariableID:30:1374` |
| `--space-6` | `6px` | — | `space/space-6` | `VariableID:30:1837` |
| `--space-8` | `8px` | — | `space/space-8` | `VariableID:30:1375` |
| `--space-10` | `10px` | — | `space/space-10` | `VariableID:30:1838` |
| `--space-12` | `12px` | — | `space/space-12` | `VariableID:30:1376` |
| `--space-24` | `24px` | — | `space/space-24` | `VariableID:30:1379` |
| `--radius-2` | `2px` | — | `radius/radius-2` | `VariableID:69:2020` |
| `--radius-4` | `4px` | — | `radius/radius-4` | `VariableID:106:510` |
| `--radius-6` | `6px` | — | `radius/radius-6` | `VariableID:69:2021` |
| `--radius-8` | `8px` | — | `radius/radius-8` | `VariableID:69:2022` |
| `--radius-full` | `9999px` | — | `radius/rounded-full` | `VariableID:69:2028` |
| `--stroke-1` | `1px` | — | `stroke/stroke-1` | `VariableID:69:2164` |
| `--opacity-60` | `60%` | — | `opacity/opacity-60` | `VariableID:69:2055` |
| `--width-32` | `32px` | — | `width/w-32` | `VariableID:30:1721` |
| `--height-32` | `32px` | — | `height/h-32` | `VariableID:30:1754` |
| `--height-24` | `24px` | — | `height/h-24` | `VariableID:30:1752` |
| `--min-width-48` | `48px` | — | `min-width/min-w-48` | `VariableID:30:1783` |
| `--weight-light-face` | `300` | — | Demo 扩展 | — |
| `--radius-shell` | `12px` | — | Demo 扩展 | — |
| `--context-preview` | `#f2faff` | — | Demo 扩展 | — |
| `--design-empty-placeholder` | `#d9d9d9` | — | Demo 扩展 | — |
| `--design-cover-tint` | `rgba(147, 197, 253, 0.94)` | — | Demo 扩展 | — |
| `--design-aura-blue` | `rgb(190 226 255 / 10%)` | — | `#BEE2FF @ 10%` | — |

## 5. R&D 交付与消费方式

1. **直接复用 CSS 层**：按顺序引入 `tokens/figma-tokens.css` → `tokens/semantic.css` → `tokens.css` → `components/core.css`；切暗色只需在根容器添加 `data-theme="dark"`。
2. **里程碑回写 Figma**：直接读取 `tokens/semantic-export.json`，按其中的 `figmaSemanticName` 与 `aliasVariableId` 批量在 Figma 创建 `05-Semantic` Collection。
3. **消费 W3C Tokens**：读取 `tokens/tokens.json` 直接接入 Style Dictionary 或组件库工程脚手架，保留完整 Figma `variableId` 溯源。
