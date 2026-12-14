// Shared by the static preview, the local writer and the project audit.
(() => {
  "use strict";
  const frames = {
    panel: ["窗口", "M3 3H21V21H3ZM3 8H21"],
    folder: ["文件夹", "M2 5H9L11 7H22V21H2Z"],
    chat: ["对话", "M3 5H21V20H9L5 23V20H3Z"],
    card: ["卡片", "M3 6H21V22H3Z"]
  };
  const marks = {
    check: ["完成", "M8 14L11 17L16 12"],
    plus: ["新增", "M8 14H16M12 10V18"],
    code: ["代码", "M10 12L8 14L10 16M14 12L16 14L14 16"],
    list: ["清单", "M8 12H16M8 16H13"],
    arrow: ["前往", "M8 14H16M13 11L16 14L13 17"]
  };
  const groups = ["工作台", "操作", "任务与状态", "方向", "智能体", "其他"];
  const style = {"viewBox": "0 0 24 24", "strokeWidth": 2, "strokeLinecap": "round", "strokeLinejoin": "round", "sourceGrid": 48, "innerColor": "white"};
  function ensure(value, message) {
    if (!value) throw new Error(message);
  }
  function compose(frame, mark) {
    ensure(Object.hasOwn(frames, frame) && Object.hasOwn(marks, mark), "未知图形组合");
    return frames[frame][1] + marks[mark][1];
  }
  // Only explicit absolute commands. Restrict Bézier controls as well as endpoints.
  function geometry(d, margin) {
    ensure(typeof d === "string" && d.length <= 8192 && /^M[MLHVQCZ0-9. \n\t-]+$/.test(d), "仅接受以 M 开头的绝对路径 M L H V Q C Z，请勿粘贴整段 SVG");
    const tokens = d.match(/[MLHVQCZ]|-?\d+(?:\.\d+)?/g) || [];
    ensure(tokens.join("") === d.replace(/\s/g,""), "路径含无效数字");
    const arity = {M:2, L:2, H:1, V:1, C:6, Q:4, Z:0};
    let x, y, start, drawn = false;
    for (let i = 0; i < tokens.length;) {
      const op = tokens[i++];
      const count = arity[op];
      ensure(Number.isInteger(count), "每组坐标前都需要明确的绘制指令");
      const values = tokens.slice(i,i+count).map(Number);
      ensure(values.length === count && values.every(v => v >= margin && v <= 24-margin), "检查路径参数，坐标须在 " + margin + " 到 " + (24-margin) + " 之间");
      i += count;
      if (op === "M") start = values;
      const [nx,ny] = op === "H" ? [values[0],y] : op === "V" ? [x,values[0]] : op === "Z" ? start : values.slice(-2);
      if (op !== "M" && (nx !== x || ny !== y)) drawn = true;
      x = nx; y = ny;
    }
    ensure(drawn, "路径没有可绘制的线段");
    return tokens.map(t => isNaN(Number(t)) ? t : String(Number(t))).join(" ");
  }
  // One trusted template per official glyph. A filled choice only points
  // to its base. Resolve the four paint slots when the icon is actually used.
  function bodyFor(name,catalog) {
    const [mode,source] = catalog[name];
    const body = mode === "fill" ? catalog[source]?.[1] : source;
    ensure(typeof body==="string" && body.startsWith("<"),"无效的 IconPark 图形");
    const colors = mode==="fill" ? ["currentColor","currentColor","white","white"] :
      ["currentColor","none","currentColor","none"];
    return body.replace(/"ip([0-3])"/g,(_,k)=>'"'+colors[k]+'"')
      .replaceAll("ipref-","ipref-"+mode+"-");
  }
  function resolve(entry, catalog) {
    const {id,title,group,iconpark,d,frame,mark} = entry;
    ensure(typeof id==="string" && id.length<=60 && /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(id),"ID 使用小写英文、数字和单连字符，以字母开头");
    ensure(typeof title==="string" && title.length<=36 && title.trim() && !/[<>&\x00-\x1f]/.test(title),"请输入 1–36 字的图标名称，不含特殊标签");
    ensure(groups.includes(group),"请选用现有分类");
    ensure([iconpark,d,frame].filter(v=>v!==undefined).length===1,"请选择单一图形来源");
    const info={id,title:title.trim(),group};
    if(iconpark!==undefined){
      ensure(typeof iconpark==="string" && Object.hasOwn(catalog,iconpark),"候选库中未找到此图标");
      return {...info,iconpark,mode:catalog[iconpark][0],body:bodyFor(iconpark,catalog)};
    }
    ensure(!Object.hasOwn(catalog,id),"ID 与 IconPark 同名，请使用业务名称");
    const path=frame!==undefined ? compose(frame,mark) : d;
    geometry(path,1);
    return {...info,mode:"line",d:path};
  }
  function key(icon) {
    return icon.mode+":"+(icon.iconpark ? icon.body : geometry(icon.d,0));
  }
  function unique(icon,list) {
    ensure(!list.some(item=>item.id===icon.id),"ID 已入库，请直接复用或更名");
    const signature=key(icon);
    const match=list.find(item=>key(item)===signature);
    ensure(!match,"相同图形已入库，请复用 "+match?.id);
  }
  function svg(icon,size=24,color="currentColor") {
    ensure(Number.isFinite(size)&&size>0 && /^(?:#[a-f0-9]{6}|white|currentColor)$/i.test(color),"无效尺寸或颜色");
    const content=icon.iconpark ?
      '<g transform="scale(0.5)">'+icon.body.replaceAll("currentColor",color)+'</g>' :
      '<path stroke="'+color+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="'+icon.d+'"/>';
    return '<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none">'+content+'</svg>';
  }

  function matches(icon, query) {
    const text = [icon.id,icon.title,icon.group,icon.iconpark,icon.tags,...(icon.aliases || [])].join(" ").toLowerCase();
    return query.trim().toLowerCase().split(/\s+/).every(token => text.includes(token));
  }
  const api = {frames,marks,compose,style,groups,ensure,geometry,bodyFor,resolve,key,unique,svg,matches};
  if (typeof module !== "undefined") module.exports = api;
  else window.WorkbenchIcons = api;
})();
