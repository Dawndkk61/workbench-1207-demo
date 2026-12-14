"use strict";

const app = document.getElementById("app");
const home = document.getElementById("home");
const workspace = document.getElementById("workspace");
const designPage = document.getElementById("design-page");
const reviewPage = document.getElementById("review-page");
const testPage = document.getElementById("test-page");
const extensionsPage = document.getElementById("extensions-page");
const tasksPanel = document.getElementById("tasks");
const contextPanel = document.getElementById("context");
const docTabs = document.getElementById("doc-tabs");
const docViewer = document.getElementById("doc-viewer");
const homeBotSlot = document.querySelector("#home-link [data-bot-slot]");
const projectBotSlot = document.querySelector("#infone-link [data-bot-slot]");
const designBotSlot = document.querySelector("#design-link [data-bot-slot]");
const reviewBotSlot = document.querySelector("#review-link [data-bot-slot]");
const testBotSlot = document.querySelector("#test-link [data-bot-slot]");
const extensionsBotSlot = document.querySelector("#extensions-link [data-bot-slot]");
const dialog = document.getElementById("detail-dialog");
const dialogTitle = document.getElementById("detail-title");
const dialogContent = document.getElementById("detail-content");
const dialogActions = document.getElementById("detail-actions");
const storeKey = "infone-workbench-1207-v1";
const analysisTitle = "分析SDLC 工作台视觉风格及定位";
const desktopTask = { id: "desktop-review", title: "桌面文件夹视觉分析" };
const seedTasks = [
  { id: "done", title: analysisTitle, status: "done", artifacts: ["sdlc-vision", "competitor-audit"] },
  { id: "search-1", title: analysisTitle, status: "doing", artifacts: ["tokens-draft", "bot-spec"] },
  { id: "search-2", title: analysisTitle, status: "doing", artifacts: ["grok-bot-ref", "ui-checklist"] },
];
const artifactDocs = {
  "sdlc-vision": {
    title: "SDLC-视觉定位.md",
    path: "docs/SDLC-视觉定位.md",
    status: "已完成 · 待审阅",
    updated: "2026-12-07 14:20",
    blocks: [
      { type: "h1", text: "InfOne SDLC 工作台视觉风格与定位" },
      { type: "blockquote", text: "主线约束：浅色主题（#FFFFFF / #FAFAFA）、单一品牌蓝（#3B83FF）、高密度信息下保持专业可靠的工程秩序。" },
      { type: "h2", text: "1. 视觉定调与差异化锚点" },
      { type: "p", text: "结合登录页初稿、27 张个人 Bot 参考以及竞品拆解结论，InfOne 工作台确立「SDLC 工厂流水线 + Personal Agent 协同陪伴」的双层视觉结构。" },
      { type: "ul", items: [
        "表层秩序：中性灰阶（Neutral 0–12）承载容器层级、1px 描边与阅读文本，避免重阴影与多色干扰。",
        "焦点强调：仅在主行动按钮、运行态反馈与文字高亮使用 SystemBlue-3（#3B83FF）与 Blue 阶梯。",
        "人格温度：方形小块 Bot 仅在首页总览、探头输入与侧栏激活态出现，不抢占工作区阅读视线。",
      ] },
      { type: "h2", text: "2. 关键页面布局规范" },
      { type: "table", headers: ["视图区域", "桌面比例 / 宽度", "核心职责"], rows: [
        ["项目主页（#project）", "主对话自适应 + 右侧 377px 概览栏", "项目进度汇总、待审批卡片与核心摘要"],
        ["任务看板（#tasks）", "左对话 986fr + 右看板 676fr", "等待处理 / 进行中双栏状态流转与产物入口"],
        ["产物中心（#context）", "左对话 986fr + 右侧宫格 / 列表", "文档、截图与参考素材检索及预览"],
      ] },
      { type: "h2", text: "3. 核心 Design Tokens 片段" },
      { type: "code", text: ":root {\n  --neutral-0: #ffffff;\n  --neutral-1: #fafafa;\n  --neutral-3: #ececef;\n  --system-blue-3: #3b83ff;\n  --radius-shell: 12px;\n}" },
      { type: "h2", text: "4. 待你拍板确认" },
      { type: "checklist", items: [
        { done: true, text: "浅色单蓝主调与 Neutral 阶梯语义映射已锁定" },
        { done: true, text: "卡片产物标签（Artifact Tag）统一采用 14px Markdown 图标 + 胶囊底色" },
        { done: false, text: "确认工位轨道与对话工作台之间的最终视觉方向权重" },
      ] },
    ],
  },
  "competitor-audit": {
    title: "竞品视觉拆解.md",
    path: "docs/竞品视觉拆解.md",
    status: "已完成 · 已交付",
    updated: "2026-12-07 11:05",
    blocks: [
      { type: "h1", text: "Qoder / Converge 竞品视觉拆解报告" },
      { type: "blockquote", text: "本报告对比了主流 AI 工程工作台的信息架构、任务状态反馈与多产物切换交互，提炼出 4 条可落地的视觉候选方向。" },
      { type: "h2", text: "1. 竞品核心模式对比" },
      { type: "table", headers: ["维度", "Qoder", "Converge", "InfOne 建议策略"], rows: [
        ["布局骨架", "左导航 + 中对话 + 右预览", "顶部切换 + 宽画布卡片", "采用三栏可折叠骨架，兼顾长对话与侧栏预览"],
        ["状态表达", "纯文字徽标 + 时间戳", "色条高亮 + 折叠步骤", "14px 状态图标 + 简洁语义文案"],
        ["产物预览", "弹窗遮罩预览", "右侧独立 Tab 挂载", "直接在右侧 Tab 栏打开预览，不打断左侧对话"],
      ] },
      { type: "h2", text: "2. 建议优先沿用的设计细节" },
      { type: "ul", items: [
        "右侧工作区保留顶部 Tab 栏，支持「任务」「Context」与打开中的文档直接切换。",
        "审批卡片嵌入对话输入区上方，审批后自动转为静态进度气泡。",
        "列表 / 宫格视图切换控件保持 2px 内边距分段按钮形态。",
      ] },
    ],
  },
  "tokens-draft": {
    title: "Design-Tokens草案.md",
    path: "tokens/Design-Tokens草案.md",
    status: "进行中 · 整理中",
    updated: "2026-12-07 16:40",
    blocks: [
      { type: "h1", text: "SDLC 工作台 Design Tokens 草案" },
      { type: "blockquote", text: "所有颜色、字号、圆角与间距均以 Figma 变量库为唯一数据源，禁止在组件样式中硬编码非标色值。" },
      { type: "h2", text: "1. 颜色与圆角规范" },
      { type: "table", headers: ["Token", "Hex / Value", "适用场景"], rows: [
        ["--neutral-0", "#ffffff", "主容器底色、卡片底色"],
        ["--neutral-2", "#f4f4f6", "激活 Tab 底色、产物标签胶囊背景"],
        ["--neutral-3", "#ececef", "容器分割线、卡片 1px 描边"],
        ["--system-blue-3", "#3b83ff", "主焦点边框、强调文字与链接"],
      ] },
      { type: "h2", text: "2. 下一步计划" },
      { type: "checklist", items: [
        { done: true, text: "导出 Light 模式 Neutral / Blue 变量至 tokens.css" },
        { done: false, text: "补齐 SDLC-01 画面所需的 24px 标题字阶与橙色强调色" },
      ] },
    ],
  },
  "bot-spec": {
    title: "个人Bot交互规范.md",
    path: "docs/个人Bot交互规范.md",
    status: "进行中 · 整理中",
    updated: "2026-12-07 15:10",
    blocks: [
      { type: "h1", text: "Personal Agent（小块）交互规范" },
      { type: "p", text: "整理自 27 张参考图与动效实验，定义小块在不同工作台情境下的出现位置与微交互节奏。" },
      { type: "h2", text: "场景状态矩阵" },
      { type: "ul", items: [
        "首页总览态：80×80 Hero Bot 周期性眨眼并穿插随机动作。",
        "首页输入态：底部输入框边缘探头，眼睛随光标与输入光标位置实时跟随。",
        "左侧导航栏：仅在当前激活的「新的任务」或「InfOne」行内显示 20×20 迷你 Bot。",
      ] },
    ],
  },
  "grok-bot-ref": {
    title: "Grok-Bot设计规范.md",
    path: "research/Grok-Bot设计规范.md",
    status: "进行中 · 收集中",
    updated: "2026-12-07 17:05",
    blocks: [
      { type: "h1", text: "Grok Bot 设计规范与界面参考" },
      { type: "p", text: "聚焦对话流中的陪伴感与执行透明度：思考过程默认可折叠，权限审批需明确给出「允许一次」与「拒绝」双路径。" },
      { type: "h2", text: "关键核对项" },
      { type: "checklist", items: [
        { done: true, text: "对话流思考折叠组件（Thought Disclosure）与左侧 1px 竖线样式" },
        { done: false, text: "工具调用卡片在多步骤并行任务下的密度测试" },
      ] },
    ],
  },
  "ui-checklist": {
    title: "组件状态验收清单.md",
    path: "qa/组件状态验收清单.md",
    status: "进行中 · 待核验",
    updated: "2026-12-07 17:30",
    blocks: [
      { type: "h1", text: "关键组件状态验收清单" },
      { type: "blockquote", text: "确保所有可交互组件在 Default / Hover / Active / Disabled 四态均使用 Figma Token 驱动。" },
      { type: "h2", text: "组件核验进度" },
      { type: "checklist", items: [
        { done: true, text: "需求卡片（Requirement Card）等待审批 / 进行中 / 已完成三态" },
        { done: true, text: "侧栏 Tab（任务 / Context / 文档 Tab）切换与关闭交互" },
        { done: false, text: "SDLC-01 入口页与 Project Selector 组件接入" },
      ] },
    ],
  },
};
const groups = [
  { title: "等待处理", statuses: ["waiting", "queued", "done"] },
  { title: "进行中", statuses: ["doing"] },
];
const stateInfo = {
  waiting: { icon: "task-approval", label: "等待你审批", next: "doing", action: "通过审批" },
  queued: { icon: "task-idle", label: "等待处理", next: "doing", action: "开始任务" },
  doing: { icon: "task-running", label: "搜索网页中...", next: "done", action: "标记完成" },
  done: { icon: "task-completed-check", label: "已完成，待你审阅" },
};

function readStore() {
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem(storeKey));
  } catch {
    // A fresh preview also works when local storage is unavailable.
  }
  const statuses = saved?.statuses ?? {};
  const desktopPermission = saved?.desktopPermission ??
    (["doing", "done"].includes(statuses[desktopTask.id]) ? "allowed" : "pending");
  return {
    tasks: saved?.tasks ?? [], statuses, desktopPermission,
    projectPanelVisible: saved?.projectPanelVisible ?? true,
    taskPanelVisible: saved?.taskPanelVisible ?? false,
    extStates: saved?.extStates ?? {},
    panelWidths: saved?.panelWidths ?? {},
    botFabPos: saved?.botFabPos ?? null,
  };
}

const data = readStore();
const statusMessage = document.getElementById("status");

function persist() {
  try {
    localStorage.setItem(storeKey, JSON.stringify(data));
  } catch {
    statusMessage.textContent = "浏览器无法保存 Demo 的本地状态。";
  }
}

function icon(name) {
  const img = document.createElement("img");
  img.src = "assets/" + name + ".svg";
  img.alt = "";
  return img;
}

function element(tag, className, label) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (label != null) node.textContent = label;
  return node;
}

function textButton(className, label) {
  const node = element("button", className, label);
  node.type = "button";
  return node;
}

function allTasks() {
  const approved = data.desktopPermission === "allowed";
  const label = approved ? "阅读文件夹内容..." :
    data.desktopPermission === "denied" ? "已拒绝权限" : "等待你审批";
  const desktop = { ...desktopTask, status: approved ? "doing" : "waiting", label };
  const tasks = [...seedTasks, ...data.tasks].map(task => ({
    ...task, status: data.statuses[task.id] ?? task.status,
  }));
  return approved ? [...tasks, desktop] : [desktop, ...tasks];
}

function taskCard(task) {
  const state = stateInfo[task.status];
  const label = task.label ?? (task.created && task.status === "doing" ? "进行中" : state.label);
  const card = element("div", "task-card");
  card.setAttribute("role", "button");
  card.tabIndex = 0;
  const head = element("span", "task-card-head");
  head.append(icon(state.icon), element("span", "task-name", task.title), icon("more"));
  card.append(head, element("span", "task-meta", label));
  card.setAttribute("aria-label", task.title + " · " + label);
  if (task.approvalBar) {
    const bar = element("div", "task-approval-bar");
    bar.append(element("span", "", task.approvalBar.text));
    const allowBtn = textButton("task-approval-allow", task.approvalBar.action);
    allowBtn.addEventListener("click", event => {
      event.stopPropagation();
      setPermission("allowed");
    });
    bar.append(allowBtn);
    card.append(bar);
  }
  if (task.artifacts?.length) {
    const tags = element("span", "task-tags");
    for (const docId of task.artifacts) {
      const doc = artifactDocs[docId];
      const badge = textButton("task-tag");
      badge.append(icon("document"), "产物名称");
      badge.title = doc ? doc.title : "产物名称";
      badge.setAttribute("aria-label", "打开文档 " + (doc ? doc.title : "产物名称"));
      badge.addEventListener("click", event => {
        event.stopPropagation();
        openDocument(docId);
      });
      tags.append(badge);
    }
    card.append(tags);
  }
  card.addEventListener("click", event => {
    if (event.target.closest(".task-tag, .task-approval-allow")) return;
    openTask(task);
  });
  card.addEventListener("keydown", event => {
    if (event.target !== card) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openTask(task);
    }
  });
  return card;
}

const workTaskRows = {
  pending: [
    { id: "work-pending-1", title: "InfOne 席位管理前端开发", source: "飞书项目", date: "2026年11月20日 21:21", desc: "围绕租户席位配额管理、批量操作与成员状态同步完成前端页面开发。" },
    { id: "work-pending-2", title: "InfOne 席位管理前端开发", source: "飞书项目", date: "2026年11月20日 21:21", desc: "补充权限校验提示与表格筛选交互，确保符合工作台 Design Tokens。" },
    { id: "work-pending-3", title: "InfOne 席位管理前端开发", source: "飞书项目", date: "2026年11月20日 21:21", desc: "联调席位配额接口并补齐 Playwright 端到端回归用例。" },
  ],
  completed: [
    { id: "work-done-1", title: "分析SDLC 工作台视觉风格及定位", source: "工作台产物", date: "2026年12月07日 14:20", desc: "已完成浅色单一蓝色基调规范与关键布局方案评审。", docId: "sdlc-vision" },
    { id: "work-done-2", title: "Qoder / Converge 竞品视觉拆解", source: "设计研究", date: "2026年12月07日 11:05", desc: "已完成主流 AI 工作台竞品拆解并输出 4 条落地方向。", docId: "competitor-audit" },
  ],
  all: [
    { id: "work-all-1", title: "InfOne 席位管理前端开发", source: "飞书项目", date: "2026年11月20日 21:21", desc: "围绕租户席位配额管理、批量操作与成员状态同步完成前端页面开发。" },
    { id: "work-all-2", title: "桌面文件夹视觉分析", source: "本地任务", date: "2026年12月08日 09:40", desc: "整理工作台登录页与界面参考，提炼组件状态细节。", route: "desktop-task" },
    { id: "work-all-3", title: "分析SDLC 工作台视觉风格及定位", source: "工作台产物", date: "2026年12月07日 14:20", desc: "已完成浅色单一蓝色基调规范与关键布局方案评审。", docId: "sdlc-vision" },
    { id: "work-all-4", title: "Qoder / Converge 竞品视觉拆解", source: "设计研究", date: "2026年12月07日 11:05", desc: "已完成主流 AI 工作台竞品拆解并输出 4 条落地方向。", docId: "competitor-audit" },
  ],
};
let activeWorkTab = "pending";

function renderProjectDashboard(tasks) {
  const todoGrid = document.getElementById("work-todo-grid");
  const doingGrid = document.getElementById("work-doing-grid");
  const taskList = document.getElementById("work-task-list");
  if (!todoGrid || !doingGrid || !taskList) return;

  const approved = data.desktopPermission === "allowed";
  const todoCards = [];
  if (!approved) {
    todoCards.push(taskCard({
      id: desktopTask.id,
      title: desktopTask.title,
      status: "waiting",
      label: data.desktopPermission === "denied" ? "已拒绝权限" : "等待你审批",
      approvalBar: { text: "允许Agent操作本地文件", action: "允许" },
    }));
  }
  todoCards.push(taskCard({
    id: "work-question-1",
    title: analysisTitle,
    status: "waiting",
    label: "等待你回答",
    artifacts: ["sdlc-vision", "competitor-audit"],
  }));
  todoCards[todoCards.length - 1].querySelector("img").src = "assets/task-question.svg";
  for (let i = 0; i < 2; i++) {
    todoCards.push(taskCard({
      id: `work-reviewed-${i}`,
      title: analysisTitle,
      status: "done",
      label: "已完成，待你审阅",
      artifacts: ["sdlc-vision", "competitor-audit"],
    }));
  }
  todoGrid.replaceChildren(...todoCards);

  const doingTasks = tasks.filter(task => task.status === "doing");
  for (const task of tasks) {
    if (task.created && task.status !== "doing") todoCards.push(taskCard(task));
  }
  doingGrid.replaceChildren(...doingTasks.map(taskCard));

  document.querySelectorAll("[data-work-tab]").forEach(btn => {
    btn.setAttribute("aria-selected", String(btn.dataset.workTab === activeWorkTab));
  });
  const rows = workTaskRows[activeWorkTab] || workTaskRows.pending;
  taskList.replaceChildren(...rows.map(row => {
    const item = textButton("work-task-row");
    const info = element("span", "work-task-row-info");
    info.append(element("span", "work-task-row-title", row.title));
    const meta = element("span", "work-task-row-meta");
    meta.append(element("span", "", row.source), element("span", "work-task-row-dot", "·"), element("span", "", row.date));
    info.append(meta);
    item.append(info, icon("chevron-right"));
    item.addEventListener("click", () => {
      if (row.route === "desktop-task") {
        navigate("desktop-task", "project");
      } else if (row.docId) {
        openDocument(row.docId);
      } else {
        showDetail(row.title, [`来源：${row.source}`, `时间：${row.date}`, row.desc], {
          label: "查看项目 Context",
          run() {
            dialog.close();
            navigate("context");
          },
        });
      }
    });
    return item;
  }));
}

function renderTasks() {
  const tasks = allTasks();
  const byId = new Map(tasks.map(task => [task.id, task]));
  const overviewTasks = document.getElementById("overview-tasks");
  if (overviewTasks) {
    overviewTasks.replaceChildren(...[desktopTask.id, "done"].map(id => taskCard(byId.get(id))));
  }
  renderProjectDashboard(tasks);
  tasksPanel.replaceChildren(...groups.map((group, index) => {
    const lane = element("section", "board-column");
    const title = element("h2", "", group.title);
    title.id = "lane-" + index;
    lane.setAttribute("aria-labelledby", title.id);
    const cards = tasks.filter(task => group.statuses.includes(task.status)).map(taskCard);
    lane.append(title, ...cards);
    return lane;
  }));

  document.getElementById("new-recent-tasks").replaceChildren(...data.tasks.slice().reverse().map(({id}) => {
    const task = byId.get(id);
    const button = textButton("nav-row recent-created", task.title);
    button.title = task.title;
    button.addEventListener("click", () => openTask(task));
    return button;
  }));
  const localMessages = document.getElementById("local-messages");
  if (localMessages) {
    localMessages.replaceChildren(...data.tasks.map(task => {
      const message = element("div", "local-message");
      message.append(element("p", "bubble", task.detail));
      return message;
    }));
  }
}

function showDetail(title, lines, action) {
  dialogTitle.textContent = title;
  dialogContent.replaceChildren(...lines.map(line => element("p", "", line)));
  dialogActions.replaceChildren();
  dialogActions.hidden = !action;
  if (action) {
    const button = textButton("", action.label);
    button.addEventListener("click", action.run);
    dialogActions.append(button);
  }
  dialog.showModal();
}

let openDocIds = [];
let activeDocId = null;

function renderDocTabs() {
  const isDocPage = page === "doc" || (page === "desktop-task" && taskPanelMode === "doc");
  docTabs.replaceChildren(...openDocIds.map(docId => {
    const doc = artifactDocs[docId];
    if (!doc) return "";
    const active = isDocPage && activeDocId === docId;
    const tab = element("div", "doc-tab");
    tab.dataset.active = String(active);

    const trigger = textButton("doc-tab-trigger");
    trigger.append(icon("document"), element("span", "doc-tab-title", doc.title));
    trigger.title = doc.title;
    trigger.setAttribute("aria-current", active ? "page" : "false");
    if (!active) trigger.removeAttribute("aria-current");
    trigger.addEventListener("click", () => openDocument(docId));

    const close = textButton("doc-tab-close");
    close.append(icon("close-circle"));
    close.setAttribute("aria-label", "关闭文档 " + doc.title);
    close.addEventListener("click", event => {
      event.stopPropagation();
      closeDocument(docId);
    });

    tab.append(trigger, close);
    return tab;
  }));
}

function renderDocViewer(docId) {
  const doc = artifactDocs[docId];
  if (!doc) return;
  docViewer.dataset.docId = docId;

  const header = element("header", "doc-header");
  const pathRow = element("div", "doc-path-row");
  pathRow.append(
    icon("document"),
    element("span", "doc-path", doc.path),
    element("span", "doc-status", doc.status),
    element("span", "", "更新于 " + doc.updated),
  );
  header.append(pathRow);

  const body = element("div", "doc-body");
  for (const block of doc.blocks) {
    if (block.type === "h1" || block.type === "h2" || block.type === "h3" || block.type === "p" || block.type === "blockquote") {
      body.append(element(block.type, "", block.text));
    } else if (block.type === "ul") {
      const list = element("ul");
      for (const item of block.items) list.append(element("li", "", item));
      body.append(list);
    } else if (block.type === "checklist") {
      const list = element("ul", "doc-checklist");
      for (const item of block.items) {
        const li = element("li", "doc-check-item");
        li.dataset.done = String(item.done);
        li.append(element("span", "doc-check-mark", item.done ? "[✓]" : "[ ]"), element("span", "", item.text));
        list.append(li);
      }
      body.append(list);
    } else if (block.type === "table") {
      const wrap = element("div", "doc-table-wrap");
      const table = element("table", "doc-table");
      const thead = element("thead");
      const headRow = element("tr");
      for (const cell of block.headers) headRow.append(element("th", "", cell));
      thead.append(headRow);
      const tbody = element("tbody");
      for (const row of block.rows) {
        const tr = element("tr");
        for (const cell of row) tr.append(element("td", "", cell));
        tbody.append(tr);
      }
      table.append(thead, tbody);
      wrap.append(table);
      body.append(wrap);
    } else if (block.type === "code") {
      const pre = element("pre", "doc-code");
      pre.append(element("code", "", block.text));
      body.append(pre);
    }
  }

  docViewer.replaceChildren(header, body);
  docViewer.scrollTop = 0;
}

function openDocument(docId) {
  const doc = artifactDocs[docId];
  if (!doc) return;
  if (!openDocIds.includes(docId)) openDocIds.push(docId);
  activeDocId = docId;
  renderDocViewer(docId);
  if (page === "desktop-task") {
    taskPanelMode = "doc";
    data.taskPanelVisible = true;
    persist();
    renderPage();
  } else if (page !== "doc") {
    navigate("doc");
  } else {
    renderPage();
  }
  statusMessage.textContent = "已打开文档 " + doc.title;
}

function closeDocument(docId) {
  openDocIds = openDocIds.filter(id => id !== docId);
  if (activeDocId === docId) {
    activeDocId = openDocIds[openDocIds.length - 1] ?? null;
  }
  if (page === "desktop-task") {
    if (activeDocId && taskPanelMode === "doc") {
      renderDocViewer(activeDocId);
    } else {
      taskPanelMode = "artifacts";
    }
    renderPage();
  } else if (page === "doc") {
    if (activeDocId) {
      renderDocViewer(activeDocId);
      renderPage();
    } else {
      navigate("context");
    }
  } else {
    renderDocTabs();
  }
}

function openTask(task) {
  if (task.id === desktopTask.id) {
    navigate("desktop-task", "project");
    return;
  }
  const state = stateInfo[task.status];
  const details = [task.created && task.status === "doing" ? "进行中" : state.label];
  if (task.detail) details.push(task.detail);
  if (task.attachments?.length) details.push("附件：" + task.attachments.join("、"));
  const action = state.next ? {
    label: state.action,
    run() {
      data.statuses[task.id] = state.next;
      persist();
      dialog.close();
      renderTasks();
      statusMessage.textContent = "任务状态已更新";
    },
  } : null;
  showDetail(task.title, details, action);
}

const contextGroups = document.getElementById("context-groups");
const contextList = document.getElementById("context-list");
const contextSearch = document.getElementById("context-search");
const contextFilter = document.getElementById("context-filter");
const contextOptions = document.getElementById("context-options");
const productGroups = [
  {
    id: "group-0",
    name: "任务名称",
    type: "文件夹",
    updated: "一小时前",
    files: [
      { name: "文件名称", category: "产物分类", updated: "一小时前", size: "2.4 KB" },
      { name: "文件名称", category: "产物分类", updated: "一小时前", size: "3.1 KB" },
      { name: "文件名称", category: "产物分类", updated: "一小时前", size: "1.8 KB" },
      { name: "文件名称", category: "产物分类", updated: "一小时前", size: "4.2 KB" },
    ],
  },
  {
    id: "group-1",
    name: "任务名称",
    type: "文件夹",
    updated: "一小时前",
    files: [
      { name: "文件名称", category: "产物分类", updated: "一小时前", size: "1.6 KB" },
      { name: "文件名称", category: "产物分类", updated: "一小时前", size: "2.1 KB" },
    ],
  },
];
let contextView = "grid";
let treeSortDir = "asc";
const expandedTreeNodes = new Set(["group-0", "group-1"]);

function treeSortSvg(dir) {
  return workbenchGlyph(dir==="asc" ? "order-ascending" : "order-descending",14);
}

function matchProductFile(file, query, category, groupName) {
  return (!category || category === file.category) &&
    (!query || [file.name, file.category, file.updated, groupName].some(val => val.toLowerCase().includes(query)));
}

function renderContextTree(query, category) {
  if (!contextList) return false;
  const inArtifacts = page === "desktop-task";
  const orderedGroups = treeSortDir === "desc" ? productGroups.slice().reverse() : productGroups;

  const flatFiles = inArtifacts
    ? (treeSortDir === "desc" ? productGroups[0].files.slice().reverse() : productGroups[0].files)
        .filter(file => matchProductFile(file, query, category, "产物"))
    : [];

  const visibleGroups = inArtifacts
    ? []
    : orderedGroups
        .map(group => {
          const orderedFiles = treeSortDir === "desc" ? group.files.slice().reverse() : group.files;
          const files = orderedFiles.filter(file => matchProductFile(file, query, category, group.name));
          return { ...group, files };
        })
        .filter(group => group.files.length > 0);

  const hasRows = inArtifacts ? flatFiles.length > 0 : visibleGroups.length > 0;
  if (!hasRows) {
    contextList.hidden = true;
    contextList.replaceChildren();
    return false;
  }

  contextList.dataset.flat = String(inArtifacts);

  const head = element("div", "context-tree-head");
  head.setAttribute("role", "row");
  const nameHead = element("div", "tree-cell tree-head-name");
  nameHead.setAttribute("role", "columnheader");
  const sortBtn = textButton("tree-sort-btn");
  sortBtn.append(treeSortSvg(treeSortDir));
  sortBtn.setAttribute("aria-label", treeSortDir === "asc" ? "按名称降序排列" : "按名称升序排列");
  sortBtn.title = sortBtn.getAttribute("aria-label");
  sortBtn.addEventListener("click", () => {
    treeSortDir = treeSortDir === "asc" ? "desc" : "asc";
    renderContext();
  });
  nameHead.append(element("span", "", "名称"), sortBtn);

  const typeHead = element("div", "tree-cell", "类型");
  typeHead.setAttribute("role", "columnheader");
  const updatedHead = element("div", "tree-cell", "修改时间");
  updatedHead.setAttribute("role", "columnheader");
  const sizeHead = element("div", "tree-cell tree-col-size", "大小");
  sizeHead.setAttribute("role", "columnheader");
  head.append(nameHead, typeHead, updatedHead, sizeHead);

  const body = element("div", "context-tree-body");
  const rows = [];

  function buildFileRow(file, depth) {
    const row = textButton("context-tree-row");
    row.setAttribute("role", "row");
    const nameCell = element("span", "tree-cell tree-name-cell");
    nameCell.setAttribute("role", "gridcell");
    nameCell.style.setProperty("--depth", String(depth));
    const spacer = icon("group-chevron");
    spacer.className = "tree-chevron is-spacer";
    const fileIcon = icon("document");
    fileIcon.className = "tree-file-icon";
    nameCell.append(spacer, fileIcon, element("span", "tree-node-label", file.name));

    const typeCell = element("span", "tree-cell", file.category);
    typeCell.setAttribute("role", "gridcell");
    const updatedCell = element("span", "tree-cell tree-col-updated", file.updated);
    updatedCell.setAttribute("role", "gridcell");
    const sizeCell = element("span", "tree-cell tree-col-size", file.size ?? "");
    sizeCell.setAttribute("role", "gridcell");

    row.append(nameCell, typeCell, updatedCell, sizeCell);
    row.addEventListener("click", () => showDetail(file.name, [file.category + " · " + file.updated, "Figma 原型中的文件卡片占位。"]));
    return row;
  }

  if (inArtifacts) {
    for (const file of flatFiles) rows.push(buildFileRow(file, 0));
  } else {
    const forceExpand = Boolean(query || category);
    for (const group of visibleGroups) {
      const expanded = forceExpand || expandedTreeNodes.has(group.id);
      const folderRow = textButton("context-tree-row");
      folderRow.setAttribute("role", "row");
      folderRow.setAttribute("aria-expanded", String(expanded));

      const nameCell = element("span", "tree-cell tree-name-cell");
      nameCell.setAttribute("role", "gridcell");
      nameCell.style.setProperty("--depth", "0");
      const chevron = icon("group-chevron");
      chevron.className = "tree-chevron" + (expanded ? "" : " is-collapsed");
      const folderIcon = icon("folder");
      folderIcon.className = "tree-file-icon";
      nameCell.append(chevron, folderIcon, element("span", "tree-node-label", group.name));

      const typeCell = element("span", "tree-cell", group.type);
      typeCell.setAttribute("role", "gridcell");
      const updatedCell = element("span", "tree-cell tree-col-updated", group.updated);
      updatedCell.setAttribute("role", "gridcell");
      const sizeCell = element("span", "tree-cell tree-col-size", "");
      sizeCell.setAttribute("role", "gridcell");

      folderRow.append(nameCell, typeCell, updatedCell, sizeCell);
      folderRow.addEventListener("click", () => {
        if (expandedTreeNodes.has(group.id)) expandedTreeNodes.delete(group.id);
        else expandedTreeNodes.add(group.id);
        renderContext();
      });
      rows.push(folderRow);

      if (expanded) {
        for (const file of group.files) rows.push(buildFileRow(file, 1));
      }
    }
  }

  body.replaceChildren(...rows);
  contextList.replaceChildren(head, body);
  contextList.hidden = false;
  return true;
}

function fileCard(file) {
  const card = textButton("file-card");
  const thumb = element("span", "file-frame");
  const information = element("span", "file-information");
  information.append(
    element("span", "file-name", file.name),
    element("span", "file-meta", file.category + " · " + file.updated),
  );
  card.append(thumb, information);
  card.addEventListener("click", () => showDetail(file.name, [file.category + " · " + file.updated, "Figma 原型中的文件卡片占位。"]));
  return card;
}

function renderContext() {
  const query = contextSearch.value.trim().toLowerCase();
  const category = contextOptions.querySelector(":checked").value;
  const inArtifacts = page === "desktop-task";
  contextGroups.dataset.mode = inArtifacts ? "artifacts" : "context";
  contextGroups.dataset.view = contextView;
  if (contextView === "list") {
    contextGroups.hidden = true;
    const hasTree = renderContextTree(query, category);
    document.getElementById("context-empty").hidden = hasTree;
    return;
  }
  if (contextList) contextList.hidden = true;
  let hasProducts = false;
  for (const [index, groupData] of productGroups.entries()) {
    const group = contextGroups.children[index];
    if (inArtifacts && index > 0) {
      group.hidden = true;
      continue;
    }
    const matches = groupData.files.filter(file => matchProductFile(file, query, category, inArtifacts ? "产物" : groupData.name));
    group.hidden = matches.length === 0;
    hasProducts ||= !group.hidden;
    group.querySelector(".context-grid").replaceChildren(...matches.map(fileCard));
  }
  contextGroups.hidden = !hasProducts;
  document.getElementById("context-empty").hidden = hasProducts;
}

function mountContext() {
  contextGroups.replaceChildren(...productGroups.map((groupData, index) => {
    const group = element("section", "context-group");
    const opener = textButton("context-group-button");
    const grid = element("div", "context-grid");
    grid.id = "context-group-" + index;
    opener.setAttribute("aria-controls", grid.id);
    opener.setAttribute("aria-expanded", "true");
    opener.append(icon("group-chevron"), icon("folder"), groupData.name);
    group.append(opener, grid);
    return group;
  }));
  const overviewFiles = document.getElementById("overview-files");
  if (overviewFiles) overviewFiles.replaceChildren(...productGroups[0].files.slice(0, 2).map(fileCard));
  renderContext();
}

contextSearch.addEventListener("input", renderContext);
contextOptions.addEventListener("change", () => {
  renderContext();
  contextOptions.hidden = true;
  contextFilter.setAttribute("aria-expanded", "false");
  contextFilter.focus();
});
contextPanel.querySelectorAll("[data-context-view]").forEach(button => {
  button.addEventListener("click", () => {
    contextView = button.dataset.contextView;
    contextPanel.querySelectorAll("[data-context-view]").forEach(option => {
      option.setAttribute("aria-pressed", String(button === option));
    });
    renderContext();
  });
});
document.getElementById("project-summary-card")?.addEventListener("click", () => {
  showDetail("InfOne 项目目标与进展摘要", [
    "目标与规划（姜韵笛 · 更新于 2026-11-19 13:57）：当前阶段重点完成工作台核心框架、项目空间及任务管理机制的搭建，验证 InfCode、InfReview、DeepMap 等核心能力的集成链路，计划于 12 月底完成首版 MVP 交付及内部试用。",
    "项目进展摘要（Agent · 更新于 2026-11-19 13:57）：已完成项目空间与任务执行层架构讨论，InfReview 集成方案初步收敛，下一步推进项目初始化、成员加入链路及 Review Demo 验证。",
  ]);
});
document.getElementById("project-summary-card")?.addEventListener("keydown", event => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    event.currentTarget.click();
  }
});
document.querySelectorAll("[data-work-tab]").forEach(btn => {
  btn.addEventListener("click", () => {
    activeWorkTab = btn.dataset.workTab;
    renderProjectDashboard(allTasks());
  });
});
document.getElementById("project-members-manage")?.addEventListener("click", () => {
  showDetail("项目成员管理", ["InfOne 项目空间当前成员：姜韵笛（Owner）、叶婧、魏天媛、何思燃。", "可在正式环境中配置仓库权限与任务审批人角色。"]);
});
document.getElementById("project-automation-manage")?.addEventListener("click", () => {
  showDetail("自动化规则管理", ["每周五 11 点自动运行项目进展巡检与构建状态汇总。", "可在后续版本中新增自定义定时触发与飞书群通知。"]);
});

const projectOverview = document.getElementById("project-overview");
const panelHeader = document.getElementById("panel-header");
const projectPanel = document.querySelector(".project-panel");
const openProjectPanel = document.getElementById("project-panel-open");
const closeProjectPanel = document.getElementById("project-panel-close");
const permissionCard = document.getElementById("desktop-permission");
const permissionCopy = document.getElementById("permission-copy");
const allowPermission = document.getElementById("allow-permission");
const denyPermission = document.getElementById("deny-permission");

function renderPermission() {
  const allowed = data.desktopPermission === "allowed";
  const denied = data.desktopPermission === "denied";
  permissionCard.hidden = allowed;
  denyPermission.hidden = denied;
  permissionCopy.textContent = denied ? "已拒绝访问桌面文件夹。" : "允许访问桌面文件夹吗？";
  allowPermission.firstChild.nodeValue = denied ? "重新请求" : "允许一次";
  allowPermission.querySelector(".permission-chevron").hidden = denied;
  const approvalFollowup = document.getElementById("approval-followup");
  if (approvalFollowup) approvalFollowup.hidden = !allowed;
  document.getElementById("desktop-activity-icon").src =
    allowed ? "assets/done.svg" : denied ? "assets/close-circle.svg" : "assets/permission-requested.svg";
  document.getElementById("desktop-activity").textContent =
    allowed ? "已允许一次 · 阅读文件夹内容..." : denied ? "已拒绝权限" : "已请求权限";
}

function setPermission(permission) {
  data.desktopPermission = permission;
  persist();
  renderPermission();
  renderTasks();
  statusMessage.textContent = {
    allowed: "已允许一次，任务已移到进行中。",
    denied: "已拒绝权限。",
    pending: "已重新请求权限。",
  }[permission];
  if (permission === "allowed" && page === "desktop-task") navigate(taskSource());
  if (permission === "denied") allowPermission.focus();
}

denyPermission.addEventListener("click", () => setPermission("denied"));
allowPermission.addEventListener("click", () => setPermission(data.desktopPermission === "denied" ? "pending" : "allowed"));

const pages = ["home", "home-design", "project", "tasks", "context", "desktop-task", "doc", "design", "design-shared", "review", "test", "extensions"];
let page = "home";
let lastSidebarPage = "context";
let taskPanelMode = "artifacts";
let syncProjectPanelWidths = () => {};
const projectDashboard = document.getElementById("project-dashboard");
const conversationScroll = document.getElementById("conversation-scroll");
const conversationCompose = workspace.querySelector(".conversation-compose");
const workspaceProjectLink = document.getElementById("workspace-project-link");
const workspaceTitle = document.getElementById("workspace-project-title");
const taskHeaderTitle = document.getElementById("task-header-title");
const contextLink = document.getElementById("context-link");
const artifactsTab = document.getElementById("artifacts-tab");
const projectBotFab = document.getElementById("project-bot-fab");
let syncProjectBotFab = () => {};
let navigationIndex = history.state?.workbenchIndex ?? 0;
let maxNavigationIndex = navigationIndex;

function pageFromHash() {
  const hash = location.hash.slice(1);
  return pages.includes(hash) ? hash : "home";
}

function taskSource() {
  return "project";
}

function setCurrent(id, current) {
  const link = document.getElementById(id);
  if (!link) return;
  if (current) link.setAttribute("aria-current", "page");
  else link.removeAttribute("aria-current");
}

function sidebarBotSlot(route) {
  if (route === "home" || route === "home-design") return homeBotSlot;
  if (route === "design" || route === "design-shared") return designBotSlot;
  if (route === "review") return reviewBotSlot;
  if (route === "test") return testBotSlot;
  if (route === "extensions") return extensionsBotSlot;
  if (route === "desktop-task") return null;
  return projectBotSlot;
}

function renderPage() {
  let nextPage = pageFromHash();
  if (nextPage === "tasks") {
    nextPage = "project";
    history.replaceState(history.state, "", "#project");
  }
  if (nextPage === "doc" && !activeDocId) {
    const fallbackId = openDocIds[0] ?? "sdlc-vision";
    if (artifactDocs[fallbackId]) {
      if (!openDocIds.includes(fallbackId)) openDocIds.push(fallbackId);
      activeDocId = fallbackId;
    } else {
      nextPage = "context";
      history.replaceState(history.state, "", "#context");
    }
  }
  const inHome = nextPage === "home" || nextPage === "home-design";
  const inDesignPage = nextPage === "design" || nextPage === "design-shared";
  const inReviewPage = nextPage === "review";
  const inTestPage = nextPage === "test";
  const inExtensionsPage = nextPage === "extensions";
  const inProject = !inHome && !inDesignPage && !inReviewPage && !inTestPage && !inExtensionsPage;
  const inOverview = nextPage === "project";
  const inContext = nextPage === "context";
  const inDoc = nextPage === "doc";
  const inProjectSpace = inOverview || inContext || inDoc;
  const inDetail = nextPage === "desktop-task";
  const changed = nextPage !== page;
  const wasHomeHidden = home.hidden;
  page = nextPage;
  if (inContext || inDoc) lastSidebarPage = nextPage;
  home.hidden = !inHome;
  designPage.hidden = !inDesignPage;
  reviewPage.hidden = !inReviewPage;
  testPage.hidden = !inTestPage;
  extensionsPage.hidden = !inExtensionsPage;
  workspace.hidden = !inProject;
  workspace.dataset.view = page;
  const showSidebarPanel = inOverview || inContext || inDoc || (inDetail && data.taskPanelVisible);
  workspace.classList.toggle("panel-sidebar-hidden", !showSidebarPanel);
  projectPanel.hidden = !showSidebarPanel;
  if (projectDashboard) projectDashboard.hidden = !inProjectSpace;
  if (conversationScroll) conversationScroll.hidden = !inDetail;
  if (conversationCompose) conversationCompose.hidden = !inDetail;
  if (workspaceProjectLink) workspaceProjectLink.hidden = inDetail;
  if (taskHeaderTitle) taskHeaderTitle.hidden = !inDetail;
  if (workspaceTitle) workspaceTitle.textContent = inOverview ? "InfOne 项目空间" : "InfOne";
  if (projectBotFab) projectBotFab.hidden = !inOverview;
  const projectThread = document.getElementById("project-thread");
  if (projectThread) projectThread.hidden = true;
  document.getElementById("desktop-thread").hidden = !inDetail;
  projectOverview.hidden = !inOverview;
  panelHeader.hidden = inOverview || !showSidebarPanel;
  if (expandPanel) expandPanel.hidden = false;
  if (contextLink) contextLink.hidden = inDetail;
  if (artifactsTab) artifactsTab.hidden = !inDetail;
  const showTaskDoc = inDetail && data.taskPanelVisible && taskPanelMode === "doc" && Boolean(activeDocId);
  const showContextView = inContext || (inDetail && data.taskPanelVisible && !showTaskDoc);
  tasksPanel.hidden = true;
  contextPanel.hidden = !showContextView;
  docViewer.hidden = !(inDoc || showTaskDoc);
  if ((inDoc || showTaskDoc) && activeDocId && docViewer.dataset.docId !== activeDocId) {
    renderDocViewer(activeDocId);
  }
  if (showContextView) renderContext();
  const canOpenSidebar = inOverview || (inDetail && !data.taskPanelVisible);
  openProjectPanel.hidden = !canOpenSidebar;
  openProjectPanel.setAttribute("aria-expanded", String(!canOpenSidebar));
  closeProjectPanel.hidden = canOpenSidebar;
  closeProjectPanel.setAttribute("aria-expanded", String(!canOpenSidebar));
  closeProjectPanel.setAttribute("aria-label", inDetail ? "收起产物侧栏" : "返回项目概览");
  closeProjectPanel.title = inDetail ? "收起产物侧栏" : "返回项目概览";
  setCurrent("home-link", inHome);
  setCurrent("infone-link", inProjectSpace);
  setCurrent("recent-desktop-link", inDetail);
  setCurrent("design-link", inDesignPage);
  setCurrent("review-link", inReviewPage);
  setCurrent("test-link", inTestPage);
  setCurrent("extensions-link", inExtensionsPage);
  setCurrent("rail-home-link", inHome);
  setCurrent("rail-infone-link", inProjectSpace);
  setCurrent("rail-design-link", inDesignPage);
  setCurrent("rail-review-link", inReviewPage);
  setCurrent("rail-test-link", inTestPage);
  setCurrent("rail-extensions-link", inExtensionsPage);
  setCurrent("context-link", inContext);
  setCurrent("artifacts-tab", inDetail && !showTaskDoc);
  setCurrent("design-tab-mine", nextPage === "design");
  setCurrent("design-tab-shared", nextPage === "design-shared");
  document.getElementById("design-mine").hidden = nextPage !== "design";
  document.getElementById("design-shared").hidden = nextPage !== "design-shared";
  renderDocTabs();
  sidebarBot.select(sidebarBotSlot(nextPage));
  if (nextPage === "home-design") {
    home.dispatchEvent(new CustomEvent("home-enter-design", { detail: { motion: !wasHomeHidden } }));
  } else if (nextPage === "home" && home.dataset.homeMode === "design") {
    home.dispatchEvent(new Event("home-exit-design"));
  }
  if (changed) {
    setPanelExpanded(false);
    if (inDetail) taskPanelMode = "artifacts";
    if (conversationScroll) conversationScroll.scrollTop = 0;
  }
  if (inProject && showSidebarPanel) syncProjectPanelWidths();
  if (inOverview) syncProjectBotFab();
  document.querySelector('[data-history="-1"]').disabled = navigationIndex === 0;
  document.querySelector('[data-history="1"]').disabled = navigationIndex === maxNavigationIndex;
}

function navigate(to, source) {
  if (!pages.includes(to)) return;
  if (to === "home") home.dispatchEvent(new Event("home-reset"));
  if (to === page && location.hash) return;
  history.pushState({ workbenchIndex: ++navigationIndex, taskSource: source }, "", "#" + to);
  maxNavigationIndex = navigationIndex;
  renderPage();
}

history.replaceState({ ...history.state, workbenchIndex: navigationIndex }, "");
window.addEventListener("popstate", () => {
  navigationIndex = history.state?.workbenchIndex ?? 0;
  renderPage();
});

function setActivity(type) {
  const showingActivity = type === "activity";
  document.querySelectorAll("[data-activity]").forEach(button => {
    button.setAttribute("aria-pressed", button.dataset.activity === type);
  });
  document.getElementById("activity-grid").hidden = !showingActivity;
  const tokenGrid = document.getElementById("token-usage");
  tokenGrid.hidden = showingActivity;
  if (!showingActivity && !tokenGrid.childElementCount) {
    const cells = Array.from({ length: 371 }, () => {
      const cell = document.createElement("span");
      const value = Math.random();
      if (value >= 0.46) {
        const level = [0.53, 0.67, 0.86, 0.96, 1].findIndex(limit => value < limit);
        cell.dataset.level = String(level + 1);
      }
      return cell;
    });
    tokenGrid.replaceChildren(...cells);
  }
}

const mobile = matchMedia("(max-width: 780px)");
function collapseSidebar(collapse) {
  app.classList.toggle("sidebar-collapsed", collapse);
  document.querySelectorAll("[data-toggle-sidebar]").forEach(button => button.setAttribute("aria-expanded", String(!collapse)));
}
mobile.addEventListener("change", event => collapseSidebar(event.matches));
collapseSidebar(mobile.matches);

document.addEventListener("click", event => {
  const link = event.target.closest('a[href^="#"]');
  if (link && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    navigate(link.hash.slice(1));
    if (mobile.matches && link.closest(".sidebar")) collapseSidebar(true);
    return;
  }
  const control = event.target.closest("button");
  if (!control) return;
  if (control.hasAttribute("aria-controls") && control.hasAttribute("aria-expanded")) {
    const wasOpen = control.getAttribute("aria-expanded") === "true";
    control.setAttribute("aria-expanded", String(!wasOpen));
    document.getElementById(control.getAttribute("aria-controls")).hidden = wasOpen;
  }
  if (control.dataset.activity) setActivity(control.dataset.activity);
  if (control.dataset.history) history.go(Number(control.dataset.history));
  if (control.dataset.file) {
    const category = control.dataset.file === "competitive" ? "竞品拆解" : "个人 bot 参考";
    showDetail("spark-design", [category, "Figma 原型中的文件引用。"]);
  }
  if (control.hasAttribute("data-toggle-sidebar")) {
    const collapsed = !app.classList.contains("sidebar-collapsed");
    collapseSidebar(collapsed);
    app.querySelector(collapsed ? ".sidebar-rail [data-toggle-sidebar]" : ".sidebar [data-toggle-sidebar]").focus();
  }
});

document.querySelectorAll("#usage-shortcut, #rail-usage-shortcut").forEach(button => {
  button.addEventListener("click", () => {
    navigate("home");
    setActivity("tokens");
    if (mobile.matches) collapseSidebar(true);
  });
});

const expandPanel = document.getElementById("expand-panel");

function setPanelExpanded(expanded) {
  workspace.classList.toggle("panel-expanded", expanded);
  expandPanel.setAttribute("aria-pressed", String(expanded));
  expandPanel.setAttribute("aria-label", expanded ? "退出项目面板展开" : "展开项目面板");
}

expandPanel.addEventListener("click", () => setPanelExpanded(!workspace.classList.contains("panel-expanded")));

function setTaskPanelVisible(visible) {
  data.taskPanelVisible = visible;
  persist();
  renderPage();
  if (!visible) setPanelExpanded(false);
  (visible ? closeProjectPanel : openProjectPanel).focus();
}

artifactsTab?.addEventListener("click", () => {
  taskPanelMode = "artifacts";
  renderPage();
});

openProjectPanel.addEventListener("click", () => {
  if (page === "project") {
    const targetPage = lastSidebarPage === "doc" && !activeDocId ? "context" : lastSidebarPage;
    navigate(targetPage);
    closeProjectPanel.focus();
    return;
  }
  setTaskPanelVisible(true);
});
closeProjectPanel.addEventListener("click", () => {
  if (page === "context" || page === "doc") {
    setPanelExpanded(false);
    navigate("project");
    openProjectPanel.focus();
    return;
  }
  setTaskPanelVisible(false);
});

function mountComposer(host) {
  const template = document.getElementById("composer-template");
  host.append(template.content.cloneNode(true));
  const form = host.querySelector("form");
  const input = form.querySelector(".prompt");
  const send = form.querySelector(".send-button");
  const files = form.querySelector(".file-input");
  const attachments = form.querySelector(".attachments");
  const approvalMode = form.querySelector(".approval-mode");
  const projectChoice = form.querySelector(".project-choice");
  let attachedNames = [];

  function updatePrompt() {
    send.disabled = !input.value.trim();
  }

  function renderAttachments() {
    attachments.hidden = !attachedNames.length;
    attachments.replaceChildren(...attachedNames.map(name => {
      const button = textButton("", name);
      button.append(icon("close-circle"));
      button.setAttribute("aria-label", "移除附件 " + name);
      button.addEventListener("click", () => {
        attachedNames = attachedNames.filter(value => value !== name);
        renderAttachments();
      });
      return button;
    }));
  }

  input.addEventListener("input", updatePrompt);
  input.addEventListener("keydown", event => {
    if (event.key !== "Enter" || event.shiftKey || event.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    if (!send.disabled) form.requestSubmit();
  });
  form.querySelector(".add-file").addEventListener("click", () => files.click());
  files.addEventListener("change", () => {
    attachedNames = [...new Set([...attachedNames, ...Array.from(files.files, item => item.name)])];
    files.value = "";
    renderAttachments();
  });

  form.addEventListener("submit", event => {
    event.preventDefault();
    const detail = input.value.trim();
    if (!detail) return;
    const title = Array.from(detail.split("\n", 1)[0]).slice(0, 40).join("");
    const id = globalThis.crypto.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2);
    data.tasks.push({ id, title, detail, created: true, attachments: attachedNames, status: approvalMode.selectedIndex ? "waiting" : "queued" });
    persist();
    input.value = "";
    attachedNames = [];
    renderAttachments();
    updatePrompt();
    renderTasks();
    navigate("project");
    if (conversationScroll) conversationScroll.scrollTop = conversationScroll.scrollHeight;
    statusMessage.textContent = "已在 InfOne 创建任务";
  });
  if (host.dataset.composer === "project") {
    projectChoice.disabled = true;
  }
  form.querySelectorAll(".select-wrap select").forEach(select => {
    const label = select.parentElement.querySelector(".select-label");
    const syncLabel = () => {
      if (label) label.textContent = select.options[select.selectedIndex]?.text ?? "";
    };
    select.addEventListener("change", syncLabel);
    syncLabel();
  });
}

const designCases = [
  { title: "TAKE A SEAT · 家具品牌", category: "落地页", img: "assets/design-cases/case-01.png" },
  { title: "FIND YOUR WAY · 海岛旅行", category: "落地页", img: "assets/design-cases/case-02.png" },
  { title: "NEW FORMS · 创意工作室", category: "平面创意", img: "assets/design-cases/case-03.png" },
  { title: "STILL HOUSE · 建筑设计", category: "落地页", img: "assets/design-cases/case-04.png" },
  { title: "ODER STUDIO · 设计作品集", category: "平面创意", img: "assets/design-cases/case-05.png" },
  { title: "Clarity · 智能协作平台", category: "落地页", img: "assets/design-cases/case-06.png" },
  { title: "MOVE LIGHT · 运动品牌", category: "平面创意", img: "assets/design-cases/case-07.png" },
  { title: "VERA · 时尚品牌官网", category: "落地页", img: "assets/design-cases/case-08.png" },
  { title: "Pulse · 数据分析看板", category: "数据看板", img: "assets/design-cases/case-09.png" },
  { title: "SLOW MORNINGS · 精品咖啡", category: "落地页", img: "assets/design-cases/case-10.png" },
  { title: "DEEP FIELD · 声音实验室", category: "平面创意", img: "assets/design-cases/case-11.png" },
  { title: "Flow · 项目管理工作台", category: "数据看板", img: "assets/design-cases/case-12.png" },
];

const designCaseGrid = document.getElementById("design-case-grid");
let activeCaseCategory = "全部";

function renderDesignCases() {
  const list = activeCaseCategory === "全部" ? designCases : designCases.filter(item => item.category === activeCaseCategory);
  designCaseGrid.replaceChildren(...list.map(item => {
    const card = textButton("design-case-card");
    const thumb = element("span", "design-case-thumb");
    const cover = document.createElement("img");
    cover.src = item.img;
    cover.alt = item.title;
    thumb.append(cover);
    card.append(thumb, element("span", "design-case-title", item.title));
    card.addEventListener("click", () => {
      const homePrompt = home.querySelector(".prompt");
      homePrompt.value = "参考「" + item.title + "」的视觉风格与版式，设计一个页面：";
      homePrompt.dispatchEvent(new Event("input"));
      homePrompt.focus();
      statusMessage.textContent = "已填入案例参考：" + item.title;
    });
    return card;
  }));
}

document.querySelectorAll("[data-case-category]").forEach(button => {
  button.addEventListener("click", () => {
    activeCaseCategory = button.dataset.caseCategory;
    document.querySelectorAll("[data-case-category]").forEach(btn => {
      btn.setAttribute("aria-pressed", String(btn === button));
    });
    renderDesignCases();
  });
});

const assetDrawer = document.getElementById("asset-drawer");
const assetDrawerCategory = document.getElementById("asset-drawer-category");
const assetDrawerVersion = document.getElementById("asset-drawer-version");
const assetDrawerBody = document.getElementById("asset-drawer-body");
const assetDrawerFooter = document.getElementById("asset-drawer-footer");

function closeAssetDrawer() {
  assetDrawer.hidden = true;
}

function openAssetDrawer(item) {
  assetDrawerCategory.textContent = item.category === "design_system" ? "设计系统" : "交互原型";
  assetDrawerVersion.textContent = item.version;

  const cover = element("div", "asset-drawer-cover");
  cover.append(createAssetCoverSvg(item.coverVariant, true));

  const headingWrap = element("div", "");
  const title = element("h2", "asset-drawer-title", item.title);
  title.id = "asset-drawer-title";
  const meta = element("div", "asset-drawer-meta");
  const owner = element("span", "design-owner-info");
  const avatar = element("span", "design-owner-avatar", item.creatorName.slice(0, 1));
  avatar.style.backgroundColor = item.creatorColor;
  owner.append(avatar, item.creatorName);
  meta.append(
    owner,
    element("span", "", "更新于 " + item.updatedAt),
    element("span", "asset-drawer-project", item.projectName),
  );
  headingWrap.append(title, meta);

  const summaryCard = element("div", "asset-drawer-summary");
  summaryCard.append(element("p", "asset-drawer-label", "资产简介"), element("p", "", item.summary));

  const specsWrap = element("div", "");
  specsWrap.append(element("p", "asset-drawer-label", "包含模块与规范基线"));
  const specsList = element("ul", "asset-drawer-specs");
  for (const spec of item.specs) {
    const li = document.createElement("li");
    li.append(element("span", "asset-drawer-dot"), element("span", "", spec));
    specsList.append(li);
  }
  specsWrap.append(specsList);

  assetDrawerBody.replaceChildren(cover, headingWrap, summaryCard, specsWrap);
  assetDrawerBody.scrollTop = 0;

  const goKnowledge = textButton("asset-drawer-secondary", "前往项目知识库");
  goKnowledge.addEventListener("click", () => {
    closeAssetDrawer();
    navigate("context");
    statusMessage.textContent = "已打开 " + item.projectName + " Context";
  });

  const useInDesign = textButton("asset-drawer-primary", "在创意设计中使用");
  useInDesign.addEventListener("click", () => {
    closeAssetDrawer();
    navigate("home-design");
    const homePrompt = home.querySelector(".prompt");
    homePrompt.value = "基于设计资产「" + item.title + "」（所属项目 " + item.projectName + "，" + item.version + "）继续生成或走查页面交互";
    homePrompt.dispatchEvent(new Event("input"));
    homePrompt.focus();
    const dsSelect = home.querySelector(".design-system-choice");
    if (dsSelect) {
      dsSelect.value = item.projectId === "infcode" ? "InfCode IDE" : "InfOne Design System";
      dsSelect.dispatchEvent(new Event("change"));
    }
    statusMessage.textContent = "已引用设计资产：" + item.title;
  });

  assetDrawerFooter.replaceChildren(goKnowledge, useInDesign);
  assetDrawer.hidden = false;
  assetDrawer.querySelector(".asset-drawer-close").focus();
}

assetDrawer.querySelectorAll("[data-close-asset-drawer]").forEach(node => {
  node.addEventListener("click", closeAssetDrawer);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !assetDrawer.hidden) {
    event.preventDefault();
    closeAssetDrawer();
  }
});

function buildDesignAssetCard(item) {
  const card = textButton("design-asset-card");
  const coverWrap = element("span", "design-card-cover");
  coverWrap.append(createAssetCoverSvg(item.coverVariant, false));

  const body = element("span", "design-card-body");
  const meta = element("span", "design-card-meta");
  const titleNode = element("strong", "", item.title);
  titleNode.title = item.title;
  meta.append(titleNode, element("small", "", "更新于 " + item.updatedAt));

  const owner = element("span", "design-card-owner");
  const ownerInfo = element("span", "design-owner-info");
  const avatar = element("span", "design-owner-avatar", item.creatorName.slice(0, 1));
  avatar.style.backgroundColor = item.creatorColor;
  ownerInfo.append(avatar, item.creatorName);
  owner.append(element("span", "", "创建人"), ownerInfo);

  body.append(meta, owner);
  card.append(coverWrap, body);
  card.addEventListener("click", () => openAssetDrawer(item));
  return card;
}

function mountDesignShared() {
  const designSystems = DESIGN_ASSETS.filter(item => item.category === "design_system");
  const prototypes = DESIGN_ASSETS.filter(item => item.category === "prototype");
  document.getElementById("design-sys-count").textContent = String(designSystems.length);
  document.getElementById("design-proto-count").textContent = String(prototypes.length);
  document.getElementById("design-systems-grid").replaceChildren(...designSystems.map(buildDesignAssetCard));
  document.getElementById("design-protos-grid").replaceChildren(...prototypes.map(buildDesignAssetCard));
}

function mountDesignShowcase() {
  const showcase = document.getElementById("design-showcase");
  const track = document.getElementById("design-showcase-track");
  const minePanel = document.getElementById("design-mine");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const showcaseItems = [
    designCases[0], designCases[1], designCases[2], designCases[5],
    designCases[7], designCases[8], designCases[9], designCases[11],
  ];
  const count = showcaseItems.length;
  let showcaseIndex = 0;
  let timer = null;
  let hovered = false;

  const cards = showcaseItems.map((item, index) => {
    const card = textButton("design-showcase-card");
    card.setAttribute("aria-label", "参考模板：" + item.title);
    const img = document.createElement("img");
    img.src = item.img;
    img.alt = item.title;
    card.append(img);
    card.addEventListener("click", () => {
      if (index === showcaseIndex) {
        navigate("home-design");
        const homePrompt = home.querySelector(".prompt");
        homePrompt.value = "参考「" + item.title + "」的视觉风格与版式，设计一个页面：";
        homePrompt.dispatchEvent(new Event("input"));
        homePrompt.focus();
        statusMessage.textContent = "已应用模板参考：" + item.title;
        return;
      }
      showcaseIndex = index;
      updateSlots();
      restartTimer();
    });
    return card;
  });
  track.replaceChildren(...cards);

  function slotFor(index) {
    let delta = (index - showcaseIndex + count) % count;
    if (delta > count / 2) delta -= count;
    if (delta < -2 || delta > 2) return "hidden";
    return String(delta);
  }

  function updateSlots(immediate = false) {
    const wrapped = [];
    cards.forEach((card, index) => {
      const next = slotFor(index);
      const prev = card.dataset.slot;
      const shouldSnap = immediate || !prev ||
        (prev === "-2" && next === "hidden") ||
        (prev === "hidden" && next === "2") ||
        (prev === "2" && next === "hidden") ||
        (prev === "hidden" && next === "-2");
      if (shouldSnap) {
        card.dataset.wrap = "true";
        wrapped.push(card);
      }
      card.dataset.slot = next;
    });
    if (wrapped.length) {
      void track.offsetWidth;
      requestAnimationFrame(() => {
        for (const card of wrapped) delete card.dataset.wrap;
      });
    }
  }

  function canRun() {
    return !designPage.hidden && !minePanel.hidden && !document.hidden && !hovered && !reducedMotion.matches;
  }

  function restartTimer() {
    clearInterval(timer);
    timer = null;
    if (!canRun()) return;
    timer = setInterval(() => {
      showcaseIndex = (showcaseIndex + 1) % count;
      updateSlots();
    }, 3000);
  }

  showcase.addEventListener("mouseenter", () => { hovered = true; restartTimer(); });
  showcase.addEventListener("mouseleave", () => { hovered = false; restartTimer(); });
  new MutationObserver(restartTimer).observe(designPage, { attributes: true, attributeFilter: ["hidden"] });
  new MutationObserver(restartTimer).observe(minePanel, { attributes: true, attributeFilter: ["hidden"] });
  document.addEventListener("visibilitychange", restartTimer);
  reducedMotion.addEventListener("change", restartTimer);

  updateSlots(true);
  restartTimer();
}

home.addEventListener("home-exit-design-to-compose", () => {
  if (page !== "home-design") return;
  history.pushState({ workbenchIndex: ++navigationIndex }, "", "#home");
  maxNavigationIndex = navigationIndex;
  renderPage();
});
home.addEventListener("home-exit-design-to-overview", () => {
  if (page !== "home-design") return;
  history.pushState({ workbenchIndex: ++navigationIndex }, "", "#home");
  maxNavigationIndex = navigationIndex;
  renderPage();
});

function mountExtensions() {
  const catalogEl = document.getElementById("ext-catalog");
  const detailView = document.getElementById("ext-detail-view");
  const extBody = extensionsPage.querySelector(".ext-body");
  const marketHeader = document.getElementById("ext-market-header");
  const heroTitle = document.getElementById("ext-hero-title");
  const heroSubtitle = document.getElementById("ext-hero-subtitle");
  const mineHeader = document.getElementById("ext-mine-header");
  const mineTitle = document.getElementById("ext-mine-title");
  const mineSubtitle = document.getElementById("ext-mine-subtitle");

  const EXT_PILLAR_HERO = {
    plugins: { title: "插件", subtitle: "聚焦 SDLC 场景全链路" },
    skills: { title: "技能", subtitle: "沉淀可复用的研发指令与技能" },
    connectors: { title: "连接器", subtitle: "连接代码仓库、设计稿与团队数据源" },
  };

  let extView = "market";
  let extPillar = "plugins";
  let extCategory = "官方精选";
  let activeDetailId = null;
  let detailSkillsExpanded = false;
  let detailPromptIndex = 0;
  let shareCopiedTimer = 0;
  const expandedSections = new Set();

  function stateOf(item) {
    return data.extStates[item.id] ?? item.initialState ?? "available";
  }

  function isInstalled(item) {
    const state = stateOf(item);
    return state === "installed" || state === "update";
  }

  function setItemState(item, nextState) {
    data.extStates[item.id] = nextState;
    persist();
    renderExtensions();
  }

  function updateCounts() {
    const counts = {
      "mine-plugins": EXT_CATALOG.filter(i => i.pillar === "plugins" && isInstalled(i)).length,
      "mine-skills": EXT_CATALOG.filter(i => i.pillar === "skills" && isInstalled(i)).length,
      "mine-connectors": EXT_CATALOG.filter(i => i.pillar === "connectors" && isInstalled(i)).length,
      "mine-im": EXT_CATALOG.filter(i => i.channel === "im" && isInstalled(i)).length,
      "mine-hooks": EXT_CATALOG.filter(i => i.pillar === "hooks" && isInstalled(i)).length,
    };
    for (const [key, value] of Object.entries(counts)) {
      const node = extensionsPage.querySelector(`[data-ext-count="${key}"]`);
      if (node) node.textContent = String(value);
    }
  }

  function openExtDetail(item) {
    activeDetailId = item.id;
    detailSkillsExpanded = false;
    detailPromptIndex = 0;
    renderExtensions();
    if (extBody) extBody.scrollTop = 0;
  }

  function renderExtDetail(item) {
    const detail = getExtDetail(item);
    const state = stateOf(item);
    const backLabel = extView === "market"
      ? "返回扩展市场"
      : `返回${EXT_MINE_META[extView]?.title || "我的拓展"}`;

    const backBtn = textButton("ext-detail-back");
    backBtn.append(createExtArrowSvg(), element("span", "", backLabel));
    backBtn.addEventListener("click", () => {
      activeDetailId = null;
      renderExtensions();
      if (extBody) extBody.scrollTop = 0;
    });

    const head = element("header", "ext-detail-head");
    const identity = element("div", "ext-detail-identity");
    const iconBox = element("span", "ext-detail-icon");
    iconBox.append(createExtIconSvg(item.icon));
    const titleWrap = element("div", "ext-detail-title-wrap");
    titleWrap.append(element("h1", "", item.name));
    if (item.badge) {
      const badge = element("span", "ext-detail-badge");
      badge.append(createExtBadgeSvg(item.badge));
      badge.title = item.badge === "official" ? "官方认证" : "精选认证";
      titleWrap.append(badge);
    }
    identity.append(iconBox, titleWrap);

    const actions = element("div", "ext-detail-actions");
    const shareBtn = textButton("ext-detail-share");
    const shareLabel = element("span", "", "分享");
    shareBtn.append(createExtShareSvg(), shareLabel);
    shareBtn.addEventListener("click", () => {
      const shareUrl = `${location.origin}${location.pathname}#extensions`;
      navigator.clipboard?.writeText(shareUrl).catch(() => {});
      clearTimeout(shareCopiedTimer);
      shareLabel.textContent = "已复制";
      shareCopiedTimer = setTimeout(() => {
        shareLabel.textContent = "分享";
      }, 1800);
      statusMessage.textContent = `已复制 ${item.name} 分享链接`;
    });

    const ctaLabelMap = { available: "安装", update: "更新", installed: "已安装" };
    const ctaBtn = textButton("ext-detail-cta", ctaLabelMap[state]);
    ctaBtn.dataset.state = state;
    ctaBtn.setAttribute("aria-label", state === "installed" ? `卸载 ${item.name}` : `${ctaLabelMap[state]} ${item.name}`);
    ctaBtn.addEventListener("click", () => {
      const next = state === "installed" ? "available" : "installed";
      setItemState(item, next);
      statusMessage.textContent = next === "installed"
        ? `${state === "update" ? "已更新" : "已安装"} ${item.name}`
        : `已卸载 ${item.name}`;
    });

    actions.append(shareBtn, ctaBtn);
    head.append(identity, actions);

    const intro = element("div", "ext-detail-intro");
    intro.replaceChildren(...detail.paragraphs.map(text => element("p", "", text)));

    const overview = element("div", "ext-detail-overview");
    const preview = element("div", "ext-detail-preview");
    const stack = element("div", "ext-preview-stack");
    const ghostBack = element("div", "ext-preview-ghost ext-preview-ghost-back");
    ghostBack.setAttribute("aria-hidden", "true");
    const ghostMid = element("div", "ext-preview-ghost ext-preview-ghost-mid");
    ghostMid.setAttribute("aria-hidden", "true");

    const promptBtn = textButton("ext-preview-prompt");
    promptBtn.title = "点击切换示例指令";
    const tag = element("span", "ext-preview-tag");
    const tagIcon = element("span", "ext-preview-tag-icon");
    tagIcon.append(createExtIconSvg(item.icon));
    tag.append(tagIcon, element("span", "", detail.shortName));
    const promptText = element("span", "ext-preview-text", detail.prompts[detailPromptIndex % detail.prompts.length]);
    const nextArrow = element("span", "ext-preview-next");
    nextArrow.append(createExtArrowSvg());
    promptBtn.append(tag, promptText, nextArrow);
    promptBtn.addEventListener("click", () => {
      detailPromptIndex = (detailPromptIndex + 1) % detail.prompts.length;
      promptText.textContent = detail.prompts[detailPromptIndex];
    });
    stack.append(ghostBack, ghostMid, promptBtn);
    const caption = element("p", "ext-preview-caption", state === "installed" ? "扩展已安装，可直接在对话中触发" : "安装扩展后即可使用");
    preview.append(stack, caption);

    const metaCard = element("aside", "ext-detail-meta-card");
    metaCard.setAttribute("aria-label", "扩展信息");
    const metaList = element("dl", "ext-detail-meta-list");
    const metaRows = [
      { label: "发布者", value: detail.handle, mono: false },
      { label: "安装量", value: detail.installs, mono: false },
      { label: "版本", value: item.version, mono: true },
      { label: "分类", value: detail.categoryLabel, mono: false },
    ];
    for (const row of metaRows) {
      metaList.append(element("dt", "", row.label));
      const dd = element("dd", row.mono ? "is-mono" : "", row.value);
      dd.title = row.value;
      metaList.append(dd);
    }
    metaCard.append(metaList);
    overview.append(preview, metaCard);

    const skillsSection = element("section", "ext-detail-skills");
    const skillsHead = element("div", "ext-detail-skills-head");
    skillsHead.append(
      element("h2", "", detail.skillsLabel),
      element("span", "ext-detail-skills-count", String(detail.skills.length)),
    );

    const skillsCard = element("div", "ext-skills-card");
    const visibleSkills = detailSkillsExpanded ? detail.skills : detail.skills.slice(0, 6);
    skillsCard.replaceChildren(...visibleSkills.map(skill => {
      const row = textButton("ext-skill-row");
      row.setAttribute("aria-expanded", "false");
      const sIcon = element("span", "ext-skill-icon");
      sIcon.append(createExtSkillGlyphSvg());
      const sInfo = element("span", "ext-skill-info");
      sInfo.append(element("span", "ext-skill-id", skill.id));
      const sDesc = element("span", "ext-skill-desc", skill.desc);
      sDesc.title = skill.desc;
      sInfo.append(sDesc);
      row.append(sIcon, sInfo);
      row.addEventListener("click", () => {
        const nextExpanded = row.getAttribute("aria-expanded") !== "true";
        row.setAttribute("aria-expanded", String(nextExpanded));
      });
      return row;
    }));
    skillsSection.append(skillsHead, skillsCard);

    if (detail.skills.length > 6) {
      const moreRow = element("div", "ext-skills-more-row");
      const miniIcons = element("span", "ext-skills-more-icons");
      miniIcons.setAttribute("aria-hidden", "true");
      for (let i = 0; i < 3; i++) {
        const mini = element("span", "ext-skills-mini-icon");
        mini.append(createExtSkillGlyphSvg());
        miniIcons.append(mini);
      }
      const moreBtn = textButton("ext-more-btn");
      moreBtn.setAttribute("aria-expanded", String(detailSkillsExpanded));
      moreBtn.append(element("span", "", detailSkillsExpanded ? "收起" : "展开全部"), icon("small-chevron"));
      moreBtn.addEventListener("click", () => {
        detailSkillsExpanded = !detailSkillsExpanded;
        renderExtensions();
      });
      moreRow.append(miniIcons, moreBtn);
      skillsSection.append(moreRow);
    }

    detailView.replaceChildren(backBtn, head, intro, overview, skillsSection);
  }

  function buildCard(item) {
    const state = stateOf(item);
    const card = element("article", "ext-card");

    const main = textButton("ext-card-main");
    const iconBox = element("span", "ext-card-icon");
    iconBox.append(createExtIconSvg(item.icon));

    const info = element("span", "ext-card-info");
    const titleRow = element("span", "ext-card-title-row");
    const nameEl = element("span", "ext-card-name", item.name);
    titleRow.append(nameEl);
    if (item.badge) {
      const badge = element("span", "ext-card-badge");
      badge.append(createExtBadgeSvg(item.badge));
      badge.title = item.badge === "official" ? "官方认证" : "精选认证";
      titleRow.append(badge);
    }
    const descEl = element("span", "ext-card-desc", item.desc);
    descEl.title = item.desc;
    info.append(titleRow, descEl);
    main.append(iconBox, info);
    main.addEventListener("click", () => openExtDetail(item));

    const action = textButton("ext-action-btn");
    action.dataset.state = state;
    if (state === "update") {
      action.textContent = "更新";
      action.setAttribute("aria-label", `更新 ${item.name}`);
    } else if (state === "installed") {
      action.textContent = "已安装";
      action.setAttribute("aria-label", `${item.name} 已安装，点击可管理`);
    } else {
      action.append(icon("plus"));
      action.setAttribute("aria-label", `安装 ${item.name}`);
    }
    action.addEventListener("click", () => {
      if (state === "available" || state === "update") {
        setItemState(item, "installed");
        statusMessage.textContent = `${state === "update" ? "已更新" : "已安装"} ${item.name}`;
      } else {
        openExtDetail(item);
      }
    });

    card.append(main, action);
    return card;
  }

  function renderSection(title, items, allowMore) {
    const section = element("section", "ext-section");
    section.append(element("h2", "ext-section-title", title));

    const expanded = expandedSections.has(title);
    const visible = allowMore && !expanded ? items.slice(0, 6) : items;
    const grid = element("div", "ext-grid");
    grid.replaceChildren(...visible.map(buildCard));
    section.append(grid);

    if (allowMore && items.length > 6) {
      const moreRow = element("div", "ext-more-row");
      const moreBtn = textButton("ext-more-btn");
      moreBtn.setAttribute("aria-expanded", String(expanded));
      moreBtn.append(element("span", "", expanded ? "收起" : "查看更多"), icon("small-chevron"));
      moreBtn.addEventListener("click", () => {
        if (expanded) expandedSections.delete(title);
        else expandedSections.add(title);
        renderExtensions();
      });
      moreRow.append(moreBtn);
      section.append(moreRow);
    }
    return section;
  }

  function renderExtensions() {
    extensionsPage.querySelectorAll("[data-ext-view]").forEach(btn => {
      if (btn.dataset.extView === extView) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    });
    extensionsPage.querySelectorAll("[data-ext-pillar]").forEach(btn => {
      btn.setAttribute("aria-selected", String(btn.dataset.extPillar === extPillar));
    });
    extensionsPage.querySelectorAll("[data-ext-category]").forEach(btn => {
      btn.setAttribute("aria-pressed", String(btn.dataset.extCategory === extCategory));
    });

    const detailItem = activeDetailId ? EXT_CATALOG.find(i => i.id === activeDetailId) : null;
    if (!detailItem) activeDetailId = null;
    extensionsPage.dataset.extDetail = detailItem ? "open" : "";

    const isMarket = extView === "market";
    marketHeader.hidden = Boolean(detailItem) || !isMarket;
    mineHeader.hidden = Boolean(detailItem) || isMarket;
    catalogEl.hidden = Boolean(detailItem);
    if (detailView) detailView.hidden = !detailItem;
    updateCounts();

    if (detailItem && detailView) {
      renderExtDetail(detailItem);
      return;
    }

    if (isMarket) {
      const heroCopy = EXT_PILLAR_HERO[extPillar] || EXT_PILLAR_HERO.plugins;
      if (heroTitle) heroTitle.textContent = heroCopy.title;
      if (heroSubtitle) heroSubtitle.textContent = heroCopy.subtitle;
      if (extPillar === "plugins" && extCategory === "官方精选") {
        const sections = ["新品推荐", "精选", "沟通 (IM)"];
        catalogEl.replaceChildren(...sections.map(secTitle => {
          const items = EXT_CATALOG.filter(i => i.pillar === "plugins" && i.section === secTitle);
          return renderSection(secTitle, items, secTitle !== "沟通 (IM)");
        }));
      } else {
        const items = EXT_CATALOG.filter(
          i => i.pillar === extPillar && (extCategory === "官方精选" || i.categories.includes(extCategory)),
        );
        const heading = extPillar === "plugins" ? `${extCategory}插件` : extPillar === "skills" ? `${extCategory} · 技能` : `${extCategory} · 连接器`;
        catalogEl.replaceChildren(renderSection(heading, items, false));
      }
      return;
    }

    const meta = EXT_MINE_META[extView];
    mineTitle.textContent = meta.title;
    mineSubtitle.textContent = meta.subtitle;
    const mineItems = EXT_CATALOG.filter(i => {
      if (!isInstalled(i)) return false;
      if (extView === "mine-plugins") return i.pillar === "plugins";
      if (extView === "mine-skills") return i.pillar === "skills";
      if (extView === "mine-connectors") return i.pillar === "connectors";
      if (extView === "mine-im") return i.channel === "im";
      if (extView === "mine-hooks") return i.pillar === "hooks";
      return false;
    });

    if (!mineItems.length) {
      const empty = element("div", "ext-empty");
      empty.append(element("p", "", `暂无已配置的${meta.title}，可前往扩展市场一键添加。`));
      const goMarket = textButton("ext-empty-btn", "前往市场");
      goMarket.addEventListener("click", () => {
        extView = "market";
        renderExtensions();
      });
      empty.append(goMarket);
      catalogEl.replaceChildren(empty);
      return;
    }
    catalogEl.replaceChildren(renderSection(`已配置 (${mineItems.length})`, mineItems, false));
  }

  extensionsPage.querySelectorAll("[data-ext-view]").forEach(btn => {
    btn.addEventListener("click", () => {
      extView = btn.dataset.extView;
      activeDetailId = null;
      renderExtensions();
      if (extBody) extBody.scrollTop = 0;
    });
  });
  extensionsPage.querySelectorAll("[data-ext-pillar]").forEach(btn => {
    btn.addEventListener("click", () => {
      extPillar = btn.dataset.extPillar;
      renderExtensions();
    });
  });
  extensionsPage.querySelectorAll("[data-ext-category]").forEach(btn => {
    btn.addEventListener("click", () => {
      extCategory = btn.dataset.extCategory;
      renderExtensions();
    });
  });

  renderExtensions();
}

function mountProjectPanelResizer() {
  const resizer = document.getElementById("project-panel-resizer");
  if (!resizer) return;

  const MIN_WIDTH = 280;
  const MIN_CONVERSATION = 320;
  let draggingPointerId = null;
  let activeKey = "split";

  function panelWidthKey() {
    if (page === "project") return "overview";
    if (page === "desktop-task") return "task";
    return "split";
  }

  function panelCssVar(key) {
    if (key === "overview") return "--panel-overview-width";
    if (key === "task") return "--panel-task-width";
    return "--panel-split-width";
  }

  function widthBounds() {
    const rect = workspace.getBoundingClientRect();
    const workspaceWidth = rect.width || Math.max(640, window.innerWidth - 256);
    const maxWidth = Math.max(
      MIN_WIDTH,
      Math.min(workspaceWidth - MIN_CONVERSATION, Math.round(workspaceWidth * 0.72)),
    );
    return { minWidth: MIN_WIDTH, maxWidth };
  }

  function clampPanelWidth(rawWidth) {
    const { minWidth, maxWidth } = widthBounds();
    return Math.round(Math.min(maxWidth, Math.max(minWidth, rawWidth)));
  }

  function updateAria(currentKey) {
    const { minWidth, maxWidth } = widthBounds();
    resizer.setAttribute("aria-valuemin", String(minWidth));
    resizer.setAttribute("aria-valuemax", String(maxWidth));
    const current = data.panelWidths[currentKey] ?? Math.round(projectPanel.getBoundingClientRect().width || minWidth);
    resizer.setAttribute("aria-valuenow", String(clampPanelWidth(current)));
  }

  function applyStoredPanelWidths() {
    for (const key of ["split", "overview", "task"]) {
      const saved = Number(data.panelWidths[key]);
      const cssVar = panelCssVar(key);
      if (Number.isFinite(saved) && saved > 0) {
        const clamped = workspace.hidden ? Math.round(saved) : clampPanelWidth(saved);
        if (!workspace.hidden) data.panelWidths[key] = clamped;
        workspace.style.setProperty(cssVar, clamped + "px");
      } else {
        workspace.style.removeProperty(cssVar);
      }
    }
    updateAria(panelWidthKey());
  }

  function finishDrag() {
    if (draggingPointerId === null) return;
    const pid = draggingPointerId;
    draggingPointerId = null;
    workspace.classList.remove("is-resizing");
    document.body.classList.remove("is-resizing-panel");
    try {
      if (resizer.hasPointerCapture(pid)) resizer.releasePointerCapture(pid);
    } catch {
      // Ignore if capture was already released.
    }
    persist();
  }

  resizer.addEventListener("pointerdown", event => {
    if (event.button !== 0 || mobile.matches) return;
    event.preventDefault();
    draggingPointerId = event.pointerId;
    activeKey = panelWidthKey();
    workspace.classList.add("is-resizing");
    document.body.classList.add("is-resizing-panel");
    try {
      resizer.setPointerCapture(event.pointerId);
    } catch {
      // Ignore if pointer capture is unavailable.
    }
  });

  resizer.addEventListener("pointermove", event => {
    if (draggingPointerId !== event.pointerId) return;
    const width = clampPanelWidth(workspace.getBoundingClientRect().right - event.clientX);
    data.panelWidths[activeKey] = width;
    workspace.style.setProperty(panelCssVar(activeKey), width + "px");
    updateAria(activeKey);
  });

  resizer.addEventListener("pointerup", finishDrag);
  resizer.addEventListener("pointercancel", finishDrag);

  resizer.addEventListener("dblclick", () => {
    const key = panelWidthKey();
    delete data.panelWidths[key];
    workspace.style.removeProperty(panelCssVar(key));
    persist();
    updateAria(key);
    statusMessage.textContent = "已恢复项目侧栏默认宽度";
  });

  resizer.addEventListener("keydown", event => {
    if (mobile.matches) return;
    const key = panelWidthKey();
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      const base = data.panelWidths[key] ?? projectPanel.getBoundingClientRect().width;
      const delta = event.key === "ArrowLeft" ? 24 : -24;
      const width = clampPanelWidth(base + delta);
      data.panelWidths[key] = width;
      workspace.style.setProperty(panelCssVar(key), width + "px");
      persist();
      updateAria(key);
    } else if (event.key === "Home" || event.key === "0") {
      event.preventDefault();
      delete data.panelWidths[key];
      workspace.style.removeProperty(panelCssVar(key));
      persist();
      updateAria(key);
    }
  });

  window.addEventListener("resize", () => {
    if (!workspace.hidden && !mobile.matches) applyStoredPanelWidths();
  });

  syncProjectPanelWidths = applyStoredPanelWidths;
  applyStoredPanelWidths();
}

function mountProjectBotFab() {
  if (!projectBotFab) return;

  const FAB_SIZE = 56;
  const EDGE_MARGIN = 16;
  const HEADER_MIN_TOP = 63;
  let pointerId = null;
  let startX = 0;
  let startY = 0;
  let originLeft = 0;
  let originTop = 0;
  let didDrag = false;
  let suppressClick = false;

  function clampFabPos(left, top) {
    const wsRect = workspace.getBoundingClientRect();
    const maxLeft = Math.max(EDGE_MARGIN, wsRect.width - FAB_SIZE - EDGE_MARGIN);
    const maxTop = Math.max(HEADER_MIN_TOP, wsRect.height - FAB_SIZE - EDGE_MARGIN);
    return {
      left: Math.round(Math.min(maxLeft, Math.max(EDGE_MARGIN, left))),
      top: Math.round(Math.min(maxTop, Math.max(HEADER_MIN_TOP, top))),
    };
  }

  function applyFabPosition() {
    if (data.botFabPos && Number.isFinite(data.botFabPos.left) && Number.isFinite(data.botFabPos.top)) {
      if (workspace.hidden || projectBotFab.hidden) return;
      const clamped = clampFabPos(data.botFabPos.left, data.botFabPos.top);
      data.botFabPos = clamped;
      projectBotFab.style.left = clamped.left + "px";
      projectBotFab.style.top = clamped.top + "px";
      projectBotFab.style.right = "auto";
      projectBotFab.style.bottom = "auto";
    } else {
      projectBotFab.style.removeProperty("left");
      projectBotFab.style.removeProperty("top");
      projectBotFab.style.removeProperty("right");
      projectBotFab.style.removeProperty("bottom");
    }
  }

  projectBotFab.addEventListener("pointerdown", event => {
    if (event.button !== 0) return;
    event.preventDefault();
    const wsRect = workspace.getBoundingClientRect();
    const fabRect = projectBotFab.getBoundingClientRect();
    pointerId = event.pointerId;
    startX = event.clientX;
    startY = event.clientY;
    originLeft = fabRect.left - wsRect.left;
    originTop = fabRect.top - wsRect.top;
    didDrag = false;
    try {
      projectBotFab.setPointerCapture(event.pointerId);
    } catch {
      // Ignore if pointer capture is unavailable.
    }
  });

  projectBotFab.addEventListener("pointermove", event => {
    if (pointerId !== event.pointerId) return;
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;
    if (!didDrag && Math.hypot(dx, dy) < 4) return;
    if (!didDrag) {
      didDrag = true;
      projectBotFab.classList.add("is-dragging");
    }
    const next = clampFabPos(originLeft + dx, originTop + dy);
    data.botFabPos = next;
    projectBotFab.style.left = next.left + "px";
    projectBotFab.style.top = next.top + "px";
    projectBotFab.style.right = "auto";
    projectBotFab.style.bottom = "auto";
  });

  function finishFabDrag(event) {
    if (pointerId !== event.pointerId) return;
    const pid = pointerId;
    pointerId = null;
    try {
      if (projectBotFab.hasPointerCapture(pid)) projectBotFab.releasePointerCapture(pid);
    } catch {
      // Ignore if pointer capture was already released.
    }
    if (didDrag) {
      projectBotFab.classList.remove("is-dragging");
      suppressClick = true;
      setTimeout(() => { suppressClick = false; }, 0);
      persist();
      statusMessage.textContent = "已更新小块浮窗入口位置";
    }
  }

  projectBotFab.addEventListener("pointerup", finishFabDrag);
  projectBotFab.addEventListener("pointercancel", finishFabDrag);

  projectBotFab.addEventListener("click", () => {
    if (suppressClick) return;
    statusMessage.textContent = "Agent 对话浮窗即将上线，可拖动小块图标调整位置";
  });

  projectBotFab.addEventListener("dblclick", () => {
    data.botFabPos = null;
    applyFabPosition();
    persist();
    statusMessage.textContent = "已恢复小块浮窗入口至右下角";
  });

  window.addEventListener("resize", () => {
    if (!workspace.hidden && !projectBotFab.hidden) applyFabPosition();
  });

  syncProjectBotFab = applyFabPosition;
  applyFabPosition();
}

document.querySelectorAll("[data-composer]").forEach(mountComposer);
renderDesignCases();
mountDesignShared();
mountDesignShowcase();
mountExtensions();
renderTasks();
renderPermission();
mountContext();
mountProjectPanelResizer();
mountProjectBotFab();
sidebarBot.mount(sidebarBotSlot(pageFromHash()));
renderPage();
