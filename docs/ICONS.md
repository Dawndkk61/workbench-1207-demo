# 工作台图标 · Agent 操作指南

## 设计师直接说需求

例如「在任务列表加一个收藏按钮，支持取消收藏」。在本项目里工作的 Agent 负责判断该用什么图标、复用还是新增、采用哪种样式，并把图标用到对应控件。设计师不需要额外的图标任务或管理服务。Icons 用于查看结果和手动维护。

## Agent 的默认工作流程

1. 看需求和目标页面，识别每个控件的动作、对象、位置、状态及相邻图标。已有同一业务含义时沿用它的 ID。优先保持同组一致，通常导航与操作用描边，已选中、完成、告警等强调状态按现有界面选择填充。不要把 Bot、品牌标识当成普通图标。仅咨询、预览或比较备选方案时不写入。
2. 在项目根目录用 Node.js 20+ 执行下列命令。每次传一个明确用途，场景由 Agent 从界面提取。下列命令是会实际写入的用法示例，只为本次设计确实要使用的图标执行。重复使用同一图形不会重复入库。

```bash
node scripts/icons.mjs use 收藏 --scene "任务卡片默认态" --brief
node scripts/icons.mjs use 已收藏 --scene "任务卡片选中态" --brief
node scripts/icons.mjs use 搜索 --scene "项目工具栏" --brief
```

3. use 识别已入库名称、ID、别名和常用场景。Agent 默认使用 `--brief`，只返回动作、ID、类型、路径和组件关联，省去整段路径数据。返回 JSON，action 为 reuse 或 added，file 是资源路径，nodes 是已关联的 Figma 节点。新图形自动写入源记录、生成 SVG 并同步审计。可按设计要求加 --mode line 或 --mode fill。按当前页面需要使用返回的文件，或内联文件里的 SVG 继承语义色。独立 img 不继承父元素的 currentColor。装饰性图片使用空 alt，纯图标按钮提供 aria-label。
4. **没有直接命中时由 Agent 继续判断。** 先搜索工作台中文同义词，再以中文标签或英文动作和对象搜索 IconPark。用 search 查看匹配项（最多返回 30 个候选），无需把整个图标库读入对话。通过 Design System 的图标预览，结合实际页面和小尺寸预览比对轮廓。只选择最终采用的一个，用 --pick 指明已入库 ID 或 IconPark 名称。由 Agent 给出稳定中文名和业务分类，无需设计师填表。

```bash
node scripts/icons.mjs search 仓库
node scripts/icons.mjs search folder-code
node scripts/icons.mjs use 私有仓库 --scene "项目列表" --pick ip:folder-lock --group 工作台 --brief
```

5. 检查实际引用、14/16/20/24 px 明暗背景、视觉重心与可辨性。完成页面后运行 `node scripts/audit-ds.mjs`。已有规范不满足需求时继续按下节自绘。不要在业务页面散落临时图标。未关联 Figma 时不宣称已发布。

## IconPark 原生主题与图标 ID

基础源为本地固定的 @icon-park/svg 1.4.2。原生 48 网格和 4 单位线宽按 0.5 等比映射到 24 网格和 2 单位线宽。保留原图的多个路径、圆端点、圆连接、圆点和留白。外层用 currentColor，填充主题的内部符号用白色，Figma 对应 Colors/blackwhite/1。加载图标使用描边 loading-one。只有支持区分线面主题的图标才提供填充候选。

业务 ID 与图源名分开。例如 add 对应 plus，add-rectangle 对应 add，control-platform-filled 对应 application-one-filled。历史业务 ID 不变。用 --pick add 表示工作台已有的加号，用 --pick ip:add 可明确选择官方的方框加号。新增记录可写成 {"id":"my-favorite","title":"收藏","group":"操作","iconpark":"star"}。候选的 -filled 后缀表示填充主题。按图形查重，已有同源图形直接复用。

候选库只存一份原生图形模板与主题索引。点击预览、复制或下载仅解析当前图标，不入库。使用 use 入库，不批量生成候选文件，也不要将完整索引传给模型。--brief 只返回业务 ID、路径、主题和组件关联。禁止直接修改生成的 components/inline-icons.js。Figma 组件需在设计文件中单独核对，入库不会自动发布。

## Agent 自绘与特殊情况

缺少可复用图形时，用组合或自绘生成一个 JSON 文件。id 用小写英文短横线，title 为简短中文名，group 选工作台、操作、任务与状态、方向、智能体、其他之一。由 Agent 执行下方的 check 和 add。

```json
{"id":"folder-verified","title":"已核验目录","group":"任务与状态","frame":"folder","mark":"check"}
```

```json
{"id":"split-review","title":"分栏审阅","group":"工作台","d":"M3 4H21V20H3ZM9 4V20M12 12L14 14L18 10"}
```

组合底图支持 panel、folder、chat、card，中心符号支持 check、plus、code、list、arrow。自绘只交路径 d，每段显式写绝对指令 M L H V Q C Z，用空格分隔坐标。24 × 24 网格，线宽 2，圆端点、圆连接，控制点和端点均在 1–23 内。以 2–22 为主要视觉区，保留内部留白。填充图标仅取自候选库，保留原生描边，禁止额外叠加描边。颜色由 currentColor 继承。不得提交整段 SVG、脚本、外链、硬编码颜色或描边覆盖。

## 校验和可选的手动维护

打开 design-system.html#icons 查看工作台和 IconPark 的全部、描边、填充分类。手动入库入口在候选详情的「手动管理」内。Mac 可双击「启动图标管理.command」开启写入模式。

- `node scripts/icons.mjs check icon.json` 只验证和输出 SVG。检查 14、16、20、24 px 浅深色预览，核对实际业务语义、重心、方向、笔画粘连和截断。路径相同或 ID 已存在时直接复用。近似图形由 Agent 结合场景判断。
- `node scripts/icons.mjs add icon.json` 只新增，写入 icons/entries/<id>.json，自动同步并审计。也可用 `node scripts/icons.mjs serve` 打开终端打印的本地地址，预览后直接入库。双击版可复制等价的 apply 命令或下载 JSON。下载不代表入库。
- 选中图标后可编辑名称与分类。管理模式直接保存，静态模式可复制更新命令给 Agent。更新会核对原名称和分类，若他人已改动请先刷新。也可以修改对应 JSON 的 title 或 group，保留 id。迁移时的基础条目、历史引用、组件映射在 components/icon-registry.json。修改旧图形需同时更新相关 Demo 资源和内联引用，避免破坏现有实例。禁止手改生成的 assets/icons、components/icon-library.json、components/ds-bundle.js、icons/figma-pending.json。
- 修改源文件或合并多人提交后运行 `node scripts/sync-ds.mjs` 与 `node scripts/audit-ds.mjs`，确认 PASS，刷新 Icons 搜索新 ID。一起交付源记录和生成结果。其他设计师使用同一项目版本后可复用，不会自动推送到远端。
- 只有更新上游版本时才需要重建候选。使用解包后的官方 @icon-park/svg 1.4.2 目录运行 `node scripts/import-iconpark.mjs <package目录>`，保留 assets/IconPark-LICENSE.txt，核对快照差异。保留 Apache 2.0 许可和来源说明。

## 多人交接

- 设计师在项目中直接描述页面需求即可。团队首次使用时解压完整项目，避免只复制 HTML。各人的离线副本不会实时互通。
- 每个新增图标有独立的 icons/entries/<id>.json。没有共享远端时将这份文件交给维护主项目的 Agent，由其在主项目运行 `node scripts/icons.mjs add 收到的文件.json`。不要用旧副本的全量生成文件覆盖主项目。若已有共享仓库，合并各自的源记录后在同一版本重跑同步和校验。
- 运行 `node --test scripts/icons.test.mjs` 检查规范与生成逻辑。

## Figma 映射

icons/figma-pending.json 列出尚未记录组件 ID 的图标，含目标 fileKey、componentSet、建议变体名和 SVG。未关联也可能已存在独立矢量。先从 Figma 查重，已有组件保留原 ID。需要同步至 Figma 且具备文件权限时，由有 Figma 工具的 Agent 在目标组件集创建或更新变体，保持颜色变量和原有尺寸，按比例缩放描边。核验实例和截图后，把真实节点写入 components/icon-registry.json 的 figma.variants 数组（id 为节点 ID，name 为实际变体名，glyph 为本地 ID），重新同步并审计。未验证时保留待关联状态。项目同步不会自动发布 Figma 团队库。
