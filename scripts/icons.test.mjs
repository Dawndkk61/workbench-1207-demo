import {test} from "node:test";
import assert from "node:assert/strict";
import core from "../icons/core.js";
import {buildIcons,catalog,outputIcons} from "./icon-library.mjs";

const sample={id:"wb-demo-review",title:"组合预览",group:"工作台"};
const draw = fields=>core.resolve({...sample,...fields},catalog);

test("注册表、Demo 引用和生成文件一致",()=>{
  const library=buildIcons();
  assert.equal(outputIcons(library).total,library.list.length);
  assert.ok(library.list.some(i=>core.matches(i,"测试执行")));
});
test("全部组合模板有不同路径并沿用轻圆角",()=>{
  const icons=[];
  for (const frame of Object.keys(core.frames)) {
    for (const mark of Object.keys(core.marks)) {
      const i=draw({frame,mark,id:frame+"-"+mark+"-demo"});
      core.unique(i,icons);
      assert.match(core.svg(i),/stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/);
      icons.push(i);
    }
  }
});
test("原生线面主题、颜色与网格",()=>{
  const svg=core.svg(draw({iconpark:"check-one-filled"}));
  assert.match(svg,/transform="scale\(0\.5\)"/);
  assert.match(svg,/stroke="white"/);
  assert.match(svg,/fill="currentColor"/);
  assert.match(core.svg(draw({iconpark:"calendar"})),/stroke="currentColor"/);
});
test("拒绝重名、同形、越界和脚本注入",()=>{
  const one=draw({d:"M3 4L10 11"});
  assert.throws(()=>core.unique(draw({d:"M3 4L21 4"}),[one]),/ID/);
  assert.throws(()=>core.unique(draw({id:"another-test-id",d:"M3.0 4 L10 11"}),[one]),/复用/);
  for (const d of ["M0 0L25 3","M3 4","M4 2L7","M4 2L7 8<script/>","M3 3L3 3","M2 2Q1 30 4 5"]) {
    assert.throws(()=>draw({d}));
  }
  for (const id of ["../bad","x/Y","X","foo--bar"]) assert.throws(()=>draw({id,d:one.d}));
  assert.throws(()=>draw({iconpark:"calendar",d:one.d}));
});

import {selectIcon,intents} from "./icon-intent.mjs";

test("按用途和控件场景区分图形，已有图形优先复用",()=>{
  const {list}=buildIcons();
  const choose=(label,scene,opts={})=>{
    const {entry,existing}=selectIcon(label,{scene,...opts},list,catalog);
    return existing?.iconpark || existing?.id || entry.iconpark;
  };
  for (const [,id] of intents) assert.ok(catalog[id]||list.some(i=>i.id===id),id);
  assert.equal(choose("历史记录","聊天侧栏"),"history-query");
  assert.equal(choose("历史记录","工具栏"),"history");
  assert.equal(choose("收藏","任务卡片未选中态"),"star");
  assert.equal(choose("收藏","任务卡片选中态"),"star-filled");
  assert.equal(choose("检索","工具栏"),"search");
  assert.equal(choose("发送","对话输入框"),"arrow-up");
  assert.equal(choose("提交","代码仓库"),"branch");
  assert.equal(choose("私有仓库","项目列表",{pick:"folder-lock"}),"folder-lock");
  assert.throws(()=>choose("搜索已完成的任务","任务列表"),/直接匹配/);
  assert.throws(()=>choose("未知场景","工具栏",{pick:"ip:plus",mode:"fill"}),/直接匹配/);
});

test("自定义 ID 的同形图标不重复入库",()=>{
  const assigned={...draw({iconpark:"calendar"}),id:"wb-special",aliases:[]};
  assert.equal(selectIcon("日期",{},[assigned],catalog).existing.id,"wb-special");
});


test("区分现有业务 ID 与 IconPark 同名图源",()=>{
  const {list}=buildIcons();
  const choose=pick=>selectIcon("添加",{pick},list,catalog).existing.id;
  assert.equal(choose("add"),"add");
  assert.equal(choose("ip:add"),"add-rectangle");
  assert.equal(choose("ip:plus"),"add");
});

test("按需解析当前图标，填充主题只引用对应原图",()=>{
  const partial={star:catalog.star,"star-filled":catalog["star-filled"],
    get unused(){throw Error("误读无关图形")}};
  assert.equal(partial["star-filled"][1],"star");
  assert.match(core.bodyFor("star-filled",partial),/fill="currentColor"/);
  assert.match(core.bodyFor("star",partial),/fill="none"/);
});
