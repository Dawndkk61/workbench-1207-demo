import core from "../icons/core.js";

// The project agent extracts one intent per control. Avoid guessing from arbitrary
// substrings in a whole user story (e.g. "搜索已完成的任务" isn't a status icon).
export const intents = [
  ["收藏|标星|未收藏","star","操作","收藏"],
  ["已收藏|已标星|取消收藏","star-filled","操作","已收藏"],
  ["书签","bookmark","操作","书签"],
  ["置顶|固定","pin","操作","置顶"],
  ["日期|日历|选择日期|日期选择|日期筛选|日期选择器","calendar","工作台","日历"],
  ["日程|日程安排|日历事件","calendar-dot","工作台","日程"],
  ["截止日期|截止时间|任务到期","timer","任务与状态","截止日期"],
  ["通知|提醒|通知中心|消息通知","remind","工作台","通知"],
  ["历史|历史记录|最近访问","history","工作台","历史记录"],
  ["会话历史|对话历史|聊天记录","history-query","智能体","对话历史"],
  ["开放能力|能力开放","connection-point","工作台","开放能力"],
  ["导出|导出文件","export","操作","导出文件"],
  ["导入|导入文件","incoming","操作","导入文件"],
  ["下载|下载文件","download","操作","下载"],
  ["上传|上传文件","upload","操作","上传"],
  ["附件|添加附件","paperclip","操作","附件"],
  ["保存|保存文件","save","操作","保存"],
  ["刷新|重新加载","refresh","操作","刷新"],
  ["新建文件","file-addition","操作","新建文件"],
  ["新建文件夹","folder-plus","操作","新建文件夹"],
  ["邀请成员|添加成员","add-user","操作","邀请成员"],
  ["团队|成员|成员管理","peoples","工作台","团队成员"],
  ["链接|插入链接","link","操作","链接"],
  ["关闭|关闭弹窗","close","操作","关闭"],
  ["提交代码|代码提交|Git 提交","branch","操作","提交代码"],
  ["合并分支|代码合并|合并代码","merge","操作","合并分支"],
  ["合并请求|拉取请求|PR|Pull Request","pull-requests","工作台","合并请求"],
  ["仓库|代码仓库","folder-code","工作台","代码仓库"],
  ["代码评审|审查代码|代码审查入口","scan"],
  ["查找|检索|全局搜索","search"],
  ["过滤|过滤器","filter"],
  ["偏好设置|项目设置","setting-1"],
  ["等待授权|待审批","error-circle-filled"],
  ["加载中|执行中|运行中","loading"],
  ["测试|运行测试","experiment"]
];

function contextualId(intent,scene) {
  if (/^(收藏|标星)$/.test(intent) && !/未选中|未收藏|未标星/.test(scene) && /已收藏|已标星|选中态/.test(scene)) return "star-filled";
  if (/^(完成|成功)$/.test(intent) && /任务状态|任务卡|任务列表/.test(scene)) return "check-circle-filled";
  if (intent==="历史记录" && /对话|聊天|会话/.test(scene)) return "history-query";
  if (intent==="发送" && /输入框|对话框|聊天输入/.test(scene)) return "arrow-up";
  if (intent==="提交" && /git|版本控制|代码仓库/i.test(scene)) return "branch";
}

export function selectIcon(intent,options,list,catalog) {
  const {scene="",mode,pick,group} = options;
  core.ensure(typeof intent==="string" && intent.trim(),"需要单个图标用途");
  core.ensure(!mode || ["line","fill"].includes(mode),"样式应为 line 或 fill");
  const label=intent.trim(), query=label.toLowerCase();
  const role=intents.find(([names])=>names.toLowerCase().split("|").includes(query));
  const explicit=pick?.startsWith("ip:");
  const exact=list.filter(i=>[i.id,i.title,...i.aliases].some(s=>s?.toLowerCase()===query));
  const match=exact.find(i=>!mode || i.mode===mode) || exact[0];
  const source=pick || contextualId(label,scene) || match?.id || role?.[1] || query;
  const existing=explicit ? null : list.find(i=>i.id===source);
  if (existing && (!mode || existing.mode===mode)) return {existing};
  let id=explicit ? source.slice(3) : existing?.iconpark || source;
  // Business IDs and provider names can overlap. Never infer a sibling
  // theme from the business ID (e.g. add = plus, ip:add = boxed plus).
  if (mode && catalog[id]?.[0]!==mode) {
    id=mode==="fill" ? id+"-filled" : id.replace(/-filled$/,"");
  }
  core.ensure(Object.hasOwn(catalog,id) && (!mode || catalog[id][0]===mode),
    "没有可靠的直接匹配。Agent 请搜索中英文同义词，核对后用 --pick ip:图标名 指定图形。无合适图形时按 docs/ICONS.md 自绘。");
  const same=list.find(i=>i.iconpark===id);
  if(same)return {existing:same};
  const info=intents.find(row=>row[1]===id) || role;
  const title=(!pick && info?.[3]) || label;
  let businessId=id;
  while(list.some(i=>i.id===businessId))businessId="ip-"+businessId;
  const entry={id:businessId,title,group:group || info?.[2] || existing?.group || "工作台",iconpark:id};
  const key=core.key(core.resolve(entry,catalog));
  const duplicate=list.find(item=>core.key(item)===key);
  return duplicate ? {existing:duplicate} : {entry};
}
