window.renderIconStudio = function ({el,copyText,showToast,dsData,openGuide}) {
  const core = window.WorkbenchIcons;
  const {icons:library,iconCatalog:catalog} = dsData;
  const {list,fileKey,componentSet} = library;
  const writer = document.documentElement.hasAttribute("data-icon-writer");
  const saved = new Map(list.map(i => [core.key(i),i]));
  const enrolled = new Map(list.filter(i=>i.iconpark).map(i=>[i.iconpark,i]));
  const candidates = Object.entries(catalog).map(([id,[mode,,title,tags]]) => ({id,mode,title,tags,iconpark:id}));
  const figma = id => "https://www.figma.com/design/"+fileKey+"/?node-id="+id.replace(":","-");
  const btn = (text,onClick,cls="ds-secondary-btn") => el("button",{type:"button",class:cls,text,onClick});
  const link = (text,href) => el("a",{class:"ic-link",text,href,target:"_blank",rel:"noopener noreferrer"});
  const row = (...children) => el("div",{class:"ic-row"},children);
  const note = text => el("p",{class:"ic-note",text});
  function select(label,choices,value,onChange) {
    return el("select",{class:"ds-search-input","aria-label":label,onChange},
      choices.map(([key,text]) => el("option",{value:key,text,selected:key===value})));
  }
  let previewId=0;
  function symbol(icon,size) {
    if(icon.iconpark && !icon.body) icon={...icon,body:core.bodyFor(icon.iconpark,catalog)};
    const svg = new DOMParser().parseFromString(core.svg(icon).replaceAll("ipref-","ipref-preview-"+(++previewId)+"-"),"image/svg+xml").documentElement;
    svg.setAttribute("width",size);
    svg.setAttribute("height",size);
    svg.setAttribute("aria-hidden","true");
    return document.importNode(svg,true);
  }
  function download(name,data,type) {
    const url = URL.createObjectURL(new Blob([data],{type}));
    const a = el("a",{href:url,download:name});
    a.click();
    setTimeout(()=>URL.revokeObjectURL(url),2000);
  }
  const downloadBtn = i => btn("下载 SVG",()=>download(i.id+".svg",core.svg(i),"image/svg+xml"));
  const root = el("div",{class:"ic-root"});
  const area = el("div",{class:"ic-area"});
  const panel = el("aside",{class:"ic-panel","aria-label":"图标详情"});
  const layout = el("div",{class:"ic-layout"},[area,panel]);
  const header = el("header",{class:"ic-header ds-doc-header"});
  const title = el("h1");
  const actions = row(btn("Agent 指南",openGuide,"ic-link"),btn("手动生成图标",()=>edit()));
  header.append(el("div",{},[title,note("")]),actions);
  const intro=header.firstElementChild.lastElementChild;
  root.append(header,layout);
  let source="library", active=list.find(i=>i.id==="palette") || list[0], dark=false, page=1;
  const search = el("input",{type:"search",class:"ds-search-input",placeholder:"搜索名称、ID、历史引用…","aria-label":"搜索图标",onInput:filter});
  const category = select("分类",[["","全部分类"],...core.groups.map(g=>[g,g])],"",filter);
  const modeNames = {all:"全部",line:"描边",fill:"填充"};
  let mode="all";
  const modes = el("div",{class:"ds-segmented ic-modes",role:"group","aria-label":"图标样式"});
  function chooseMode(next) { mode=next; filter(); }
  for (const [key,label] of Object.entries(modeNames)) {
    modes.append(el("button",{type:"button","data-mode":key,onClick:()=>chooseMode(key)},
      [label,el("span",{})]));
  }
  const scope = select("来源与关联",[["","全部来源"],["custom","工作台定制"],["linked","已关联 Figma"],["unlinked","待关联 Figma"]],"",filter);
  const grid = el("div",{class:"ic-grid"});
  const footer = el("div",{class:"ic-footer"});
  const tabs = el("div",{class:"ds-segmented"});
  function preview(icon) {
    const stage = el("div",{class:"ic-stage"},icon ? symbol(icon,80) : "等待有效图形");
    const samples = el("div",{class:"ic-samples"},icon ? [14,16,20,24].map(n=>
      el("div",{},[symbol(icon,n),el("span",{text:n+" px"})])):[]);
    const canvas = el("div",{class:"ic-preview"},[stage,samples]);
    const toggle = btn("",()=>{dark=!dark; update()},"ic-link");
    function update() {
      toggle.textContent = dark ? "切换浅色" : "切换深色";
      canvas.setAttribute("data-theme",dark?"dark":"light");
    }
    update();
    return [row(el("strong",{text:"尺寸预览"}),toggle),canvas];
  }
  function detail(i) {
    if(!i){panel.replaceChildren(note("没有匹配的图标"));return;}
    const picked=i.file ? i : {...i,body:core.bodyFor(i.id,catalog)};
    const item=i.file ? i : enrolled.get(i.id) || saved.get(core.key(picked));
    const key=item || picked;
    const refs = key.aliases?.filter(a=>!a.includes("category=")) || [];
    panel.replaceChildren(...preview(key),
      el("div",{},[el("h2",{text:key.title}),key.title!==key.id && el("code",{text:key.id})]),
      note([key.group,modeNames[key.mode],key.iconpark?"IconPark · "+key.iconpark:"工作台定制"].filter(Boolean).join("  /  ")),
      row(btn("复制 SVG",()=>copyText(core.svg(key),"SVG"),"ds-primary-link"),downloadBtn(key)),
      ...(item ? [
        row(btn("复制路径",()=>copyText(item.file,"资源路径")),btn("复制 ID",()=>copyText(item.id,"图标 ID"))),
        btn("编辑名称与分类",()=>editInfo(item),"ic-link"),
        el("div",{class:"ic-refs"},[
          el("strong",{text:"系统引用"}),
          el("code",{text:item.file}),
          ...refs.map(a=>el("code",{text:a})),
          ...(item.nodes.length ? item.nodes.map(n=>link("Figma 组件 "+n.id+" ↗",figma(n.id))) :
            [note("尚未关联 Figma 组件"),link("查看待关联清单 ↗","icons/figma-pending.json")])
        ])
      ] : [
        note("IconPark 候选 · 复制或下载时应用工作台规范，Agent 选用后自动入库。"),
        el("details",{class:"ic-manual"},[
          el("summary",{text:"手动管理"}),
          btn("添加到工作台",()=>edit(i)),
          note(writer ? "填写名称与分类后即可同步。" : "静态预览支持导出入库命令。")
        ])
      ]));
    panel.scrollTop=0;
  }
  function filter() { page=1; draw(); }
  function draw() {
    const local = source==="library";
    category.hidden=scope.hidden=!local;
    const all = local ? list : candidates;
    const matches = all.filter(i=>core.matches(i,search.value) &&
      (!local || ((!category.value||category.value===i.group) &&
      (!scope.value || (scope.value==="custom" ? !i.iconpark : scope.value==="linked" ? i.nodes.length : !i.nodes.length)))));
    const line = matches.filter(i=>i.mode==="line");
    const fill = matches.filter(i=>i.mode==="fill");
    const groups = {all:matches,line,fill};
    for (const b of modes.children) {
      b.setAttribute("aria-pressed",String(b.dataset.mode===mode));
      b.lastElementChild.textContent=groups[b.dataset.mode].length;
    }
    const items = groups[mode];
    const visible = items.slice((page-1)*72,page*72);
    if (!visible.includes(active)) active=visible[0];
    function choose(i,b) {
      active=i;
      grid.querySelector('[aria-pressed="true"]')?.setAttribute("aria-pressed","false");
      b.setAttribute("aria-pressed","true");
      detail(i);
    }
    grid.replaceChildren(...visible.map(i=>{
      const b=el("button",{type:"button",class:"ic-tile",title:i.title+" · "+i.id,"aria-pressed":String(i===active),onClick:()=>choose(i,b)},
        [symbol(i.file ? i : enrolled.get(i.id) || i,24),el("span",{text:i.title})]);
      return b;
    }));
    if (!visible.length && matches.length) {
      const other=mode==="line"?"fill":"line";
      grid.append(el("div",{class:"ic-empty"},[note("没有符合条件的"+modeNames[mode]+"图标。"),
        btn("查看"+modeNames[other]+"图标",()=>chooseMode(other))]));
    } else if (!visible.length) grid.append(el("div",{class:"ic-empty"},[note(local?"无匹配项，试试在 IconPark 中用英文搜索。":"没有匹配项，换个关键词或生成新图标。"),
      local?btn("搜索 IconPark",()=>switchSource("catalog")):btn("生成图标",()=>edit())]));
    footer.replaceChildren();
    const pages = Math.ceil(items.length/72);
    if (pages>1) {
      function move(n) { page+=n; draw(); root.scrollIntoView({block:"start"}); }
      const prev=btn("上一页",()=>move(-1)), next=btn("下一页",()=>move(1));
      prev.disabled=page===1; next.disabled=page===pages;
      footer.append(prev,note(page+" / "+pages),next);
    }
    detail(active);
  }
  function switchSource(next) {
    source=next;
    category.value=scope.value="";
    search.placeholder=source==="library"?"搜索名称、ID、历史引用…":"搜索中文、英文或用途，如日历";
    active=null;
    page=1;
    browse();
  }
  function browse() {
    title.textContent="图标库";
    intro.textContent=source==="catalog" ? "IconPark 按原图计数。下方的描边和填充分别计数，选用后才会加入工作台。" : "直接向项目 Agent 描述功能。Agent 会结合页面选图，优先复用，缺少时自动入库。";
    header.lastElementChild.replaceWith(actions);
    tabs.replaceChildren(...[["library","工作台 "+list.length],["catalog","IconPark "+candidates.filter(i=>i.mode==="line").length]].map(([id,label])=>{
      const b=btn(label,()=>switchSource(id),""); b.setAttribute("aria-pressed",String(id===source));return b;
    }));
    area.replaceChildren(row(tabs,modes),el("div",{class:"ic-tools"},[search,category,scope]),grid,footer,
      row(link("Figma 图标库 ↗",figma(componentSet)),link("图标清单 ↗","components/icon-library.json"),link("IconPark · Apache 2.0 ↗","assets/IconPark-LICENSE.txt")));
    draw();
  }
  function saveActions(recipe,submit) {
    const editing=recipe.action==="describe";
    const json=JSON.stringify(recipe);
    const arg=btoa(Array.from(new TextEncoder().encode(json),b=>String.fromCharCode(b)).join("")).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
    const cmd="node scripts/icons.mjs apply "+arg;
    if(writer) {
      const save=btn(editing?"保存并同步":"入库并同步",async()=>{
        save.disabled=true;
        try {
          const res=await fetch("/api/icons",{method:"POST",headers:{"Content-Type":"application/json"},body:json});
          const message=await res.text();
          if (!res.ok) throw Error(message);
          sessionStorage.setItem("icon-saved",recipe.id);
          location.reload();
        } catch(error) { showToast(error.message);save.disabled=false; }
      },"ds-primary-link");
      submit.append(save);
    }
    submit.append(btn(editing?"复制更新命令":"复制入库命令",()=>copyText(cmd,editing?"更新命令":"入库命令"),writer?"ds-secondary-btn":"ds-primary-link"));
    if (!editing) submit.append(btn("下载 JSON",()=>download(recipe.id+".json",json,"application/json")));
  }
  function editInfo(item) {
    const label=el("input",{class:"ds-search-input","aria-label":"中文名称",value:item.title,onInput:refresh});
    const category=select("业务分类",core.groups.map(g=>[g,g]),item.group,refresh);
    const submit=row();
    const message=note("");
    panel.replaceChildren(...preview(item),el("strong",{text:item.id}),
      el("label",{class:"ic-field"},["中文名称",label]),el("label",{class:"ic-field"},["业务分类",category]),
      message,submit,btn("取消",()=>detail(item)));
    function refresh() {
      submit.replaceChildren();
      try {
        const title=label.value.trim(), group=category.value;
        core.resolve({id:item.id,title,group,...(item.iconpark?{iconpark:item.iconpark}:{d:item.d})},catalog);
        message.textContent=writer?"只更新名称和分类，原 ID 与引用保持不变。":"将更新命令交给项目 Agent 执行，刷新后查看结果。";
        if (title!==item.title || group!==item.group) saveActions({action:"describe",id:item.id,previous:{title:item.title,group:item.group},title,group},submit);
      } catch (e) { message.textContent=e.message; }
    }
    refresh();
    label.focus();
  }
  function edit(candidate) {
    window.scrollTo(0,0);
    title.textContent=candidate?"添加到工作台":"生成图标";
    intro.textContent="24 × 24 网格 · 描边宽 2 · 原生圆角与填充 · 继承文本颜色";
    header.lastElementChild.replaceWith(row(btn("Agent 指南",openGuide),btn("返回图标库",browse)));
    const input = (label,value,placeholder) => el("input",{class:"ds-search-input","aria-label":label,value,placeholder,onInput:refresh});
    const field = (text,control)=>el("label",{class:"ic-field"},[text,control]);
    const id=input("图标 ID",candidate && list.some(x=>x.id===candidate.id)?"ip-"+candidate.id:candidate?.id||"","例如 folder-verified");
    const name=input("中文名称","",candidate?"填写便于团队搜索的名称":"例如 已核验目录");
    const group=select("业务分类",core.groups.map(g=>[g,g]),"工作台",refresh);
    const chooser = (label,items,initial) => select(label,Object.entries(items).map(([k,[text]])=>[k,text]),initial,refresh);
    const frame=chooser("底图",core.frames,"folder"), mark=chooser("符号",core.marks,"check");
    const path=el("textarea",{rows:5,"aria-label":"自绘路径",placeholder:"M3 4H21V20H3Z…",onInput:refresh,spellcheck:"false"});
    path.value=core.compose(frame.value,mark.value);
    const combo=row(field("底图",frame),field("符号",mark));
    const custom=el("div",{},[field("路径 d",path),note("支持绝对指令 M L H V Q C Z。坐标在 1–23 之间，只需填写路径。")]);
    const method=select("生成方式",[["combo","组合图形"],["path","自绘路径"]],"combo",()=>{
      if (method.value==="path") path.value=core.compose(frame.value,mark.value);
      refresh();
    });
    const status=el("p",{class:"ic-status",role:"status"});
    const submit=row();
    const live=el("div",{class:"ic-path"});
    const writerHelp=writer ? note("入库后自动生成 SVG 并更新工作台图标库。不会自动修改 Demo 页面或发布到 Figma。") :
      el("div",{class:"ic-help"},[note("静态预览模式下，请将复制的入库命令发给项目 Agent，执行后刷新图标库。要直接入库，可双击「启动图标管理.command」或在项目根目录运行下方命令。"),
        row(el("code",{text:"node scripts/icons.mjs serve"}),btn("复制启动命令",()=>copyText("node scripts/icons.mjs serve","启动命令")))]);
    area.replaceChildren(el("section",{class:"ic-editor"},[
      el("h2",{text:"图标信息"}),row(field("图标 ID",id),field("中文名称",name),field("业务分类",group)),
      ...(candidate?[note([modeNames[candidate.mode],library.source,candidate.id].join("  /  "))]:[field("生成方式",method),combo,custom]),
      candidate ? el("details",{},[el("summary",{text:"查看 SVG 代码"}),live]) : live,status,submit,writerHelp
    ]));
    function refresh() {
      combo.hidden=method.value!=="combo"; custom.hidden=!combo.hidden;
      const recipe={id:id.value.trim(),title:name.value.trim(),group:group.value,
        ...(candidate?{iconpark:candidate.id}:method.value==="combo"?{frame:frame.value,mark:mark.value}:{d:path.value.trim()})};
      let icon;
      submit.replaceChildren();
      live.replaceChildren();
      try {
        icon=core.resolve({...recipe,id:recipe.id||"workbench-preview",title:recipe.title||"待命名"},catalog);
        live.append(note("生成结果"),el("code",{text:core.svg(icon)}));
        core.resolve(recipe,catalog);
        core.unique(icon,list);
        status.textContent="校验通过 · 请确认各尺寸的辨识度与视觉重心";
        status.dataset.valid="yes";
        saveActions(recipe,submit);
      } catch(error) {
        status.dataset.valid="no";
        status.textContent=(!recipe.id||!recipe.title)&&icon
          ? (candidate && recipe.id ? "填写中文名称并确认业务分类后，"+(writer?"点击「入库并同步」。":"点击「复制入库命令」。") : "请填写图标 ID 和中文名称。")
          : error.message;
      }
      panel.replaceChildren(...preview(icon),note("预览使用当前规范。下载 SVG 不会改变团队图标库。"));
      if (icon) panel.append(row(btn("复制 SVG",()=>copyText(core.svg(icon),"SVG")),downloadBtn(icon)));
    }
    refresh();
    (candidate?name:id).focus();
  }
  if (writer) {
    const id=sessionStorage.getItem("icon-saved");
    if(id) {
      sessionStorage.removeItem("icon-saved");
      active=list.find(i=>i.id===id);
      search.value=id;
      if (active) showToast(id+" 已同步，审计通过");
    }
  }
  browse();
  return root;
};
