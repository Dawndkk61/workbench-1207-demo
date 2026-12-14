#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import {spawnSync} from "node:child_process";
import {parseArgs} from "node:util";
import {selectIcon} from "./icon-intent.mjs";
import {buildIcons,catalog,root} from "./icon-library.mjs";
import core from "../icons/core.js";

const {ensure} = core;
function sync() {
  const result = spawnSync(process.execPath,["scripts/sync-ds.mjs"],{cwd:root,encoding:"utf8"});
  ensure(result.status === 0, result.stderr || "系统审计失败，请查看 docs/audit-report.json");
}

function add(entry,checkOnly=false,request=null) {
  const lock = path.join(root,"icons/.writing");
  fs.mkdirSync(lock);
  try {
    const {list}=buildIcons();
    if (request) {
      const result=selectIcon(request.intent,request.options,list,catalog);
      if (result.existing) {
        const icon=result.existing;
        const output=path.join(root,icon.file);
        if (!fs.existsSync(output) || fs.readFileSync(output,"utf8").trim()!==core.svg(icon)) sync();
        return JSON.stringify({action:"reuse",...icon});
      }
      entry=result.entry;
    }
    return insert(entry,list,checkOnly,Boolean(request));
  } finally { fs.rmdirSync(lock); }
}

function insert(entry,list,checkOnly,agent) {
  ensure(entry && typeof entry === "object" && Object.keys(entry).every(k => ["id","title","group","iconpark","frame","mark","d"].includes(k)), "入库字段无效");
  const icon = core.resolve(entry,catalog);
  core.unique(icon,list);
  const target = path.join(root,"icons/entries",icon.id+".json");
  const output = path.join(root,"assets/icons",icon.id+".svg");
  ensure(!fs.existsSync(output),"已有同名文件，请先检查映射");
  if (checkOnly) return core.svg(icon);
  sync();
  fs.mkdirSync(path.dirname(target),{recursive:true});
  fs.writeFileSync(target, JSON.stringify(entry,null,2)+"\n",{flag:"wx"});
  try { sync(); }
  catch (error) {
    fs.unlinkSync(target);
    if (fs.existsSync(output)) fs.unlinkSync(output);
    sync();
    throw error;
  }
  if (agent) return JSON.stringify({action:"added",...icon,file:"assets/icons/"+icon.id+".svg",nodes:[],aliases:[]});
  return "已入库并通过审计 · assets/icons/"+icon.id+".svg";
}

// Only labels and classification are editable. Geometry and identity stay stable.
function describe({id,title,group,previous}) {
  const lock = path.join(root,"icons/.writing");
  fs.mkdirSync(lock);
  try {
    const existing = buildIcons().list.find(i=>i.id===id);
    ensure(existing && previous?.title===existing.title && previous?.group===existing.group,"记录已变化，请刷新后重试");
    const external = path.join(root,"icons/entries",id+".json");
    const local = fs.existsSync(external);
    const target = local ? external : path.join(root,"components/icon-registry.json");
    const before = fs.readFileSync(target,"utf8");
    const doc = JSON.parse(before);
    const entry = local ? doc : doc.entries.find(e=>e.id===id);
    const validated = core.resolve({...entry,title,group},catalog);
    entry.title = validated.title;
    entry.group = validated.group;
    sync();
    const tmp = target+".writing";
    fs.writeFileSync(tmp, JSON.stringify(doc,null,2)+"\n",{flag:"wx"});
    fs.renameSync(tmp,target);
    try { sync(); }
    catch(error) {
      fs.writeFileSync(target,before);
      sync();
      throw error;
    }
    return "已更新名称和分类 · "+id;
  } finally { fs.rmdirSync(lock); }
}

function apply(data) {
  return data.action === "describe" ? describe(data) : add(data);
}

// Only expose documentation and the scoped icon endpoint on loopback.
function serve(port) {
  const server = http.createServer(async (req,res) => {
    res.setHeader("Cache-Control","no-store");
    res.setHeader("X-Content-Type-Options","nosniff");
    res.setHeader("X-Frame-Options","DENY");
    try {
      const host = "127.0.0.1:"+server.address().port;
      ensure(req.headers.host === host,"本机地址无效");
      const name = new URL(req.url,"http://"+host).pathname.slice(1) || "design-system.html";
      if (req.method === "POST" && name === "api/icons") {
        ensure(req.headers.origin === "http://"+host && req.headers["content-type"] === "application/json","仅允许本站提交 JSON");
        let data = "";
        req.setEncoding("utf8");
        for await(const chunk of req) {
          data += chunk;
          ensure(data.length < 16000,"入库数据过大");
        }
        res.setHeader("Content-Type","text/plain; charset=utf-8");
        return res.end(apply(JSON.parse(data)));
      }
      const allowed = /^(?:design-system\.(?:html|js|css)|extensions-data\.js|icons\/(?:core|studio)\.js|components\/(?:inline-icons\.js|ds-bundle\.js|core\.css)|tokens(?:\/(?:figma-tokens|semantic))?\.css|assets\/(?:icons\/)?[a-z0-9-]+\.svg|icons\/figma-pending\.json|components\/icon-library\.json|assets\/IconPark-LICENSE\.txt)$/;
      if (req.method !== "GET" || !allowed.test(name)) {
        res.writeHead(404); return res.end("Not found");
      }
      const type = {html:"text/html",css:"text/css",js:"text/javascript",svg:"image/svg+xml",json:"application/json",txt:"text/plain"};
      let body = fs.readFileSync(path.join(root,name),"utf8");
      if (name === "design-system.html") body = body.replace('<html lang="zh-CN">','<html lang="zh-CN" data-icon-writer>').replace(/<a class="ds-primary-link" href="index.html".*?<\/a>/,'');
      res.setHeader("Content-Type",type[path.extname(name).slice(1)]+"; charset=utf-8");
      res.end(body);
    } catch (error) {
      res.writeHead(400,{"Content-Type":"text/plain; charset=utf-8"});
      res.end(error.message);
    }
  });
  server.listen(port,"127.0.0.1",()=>{
    const url = "http://127.0.0.1:"+server.address().port+"/design-system.html#icons";
    console.log(url);
    if (args.includes("--open") && process.platform==="darwin") spawnSync("open",[url]);
  });
}

const [command,arg,...args] = process.argv.slice(2);
try {
  if (command === "serve") {
    sync();
    serve(Number(arg ?? 4178));
  } else if (command === "use") {
    const {values}=parseArgs({args, options:{
      brief:{type:"boolean"}, scene:{type:"string"}, mode:{type:"string"}, pick:{type:"string"}, group:{type:"string"}
    }});
    const {brief,...options}=values;
    const result=add(null,false,{intent:arg,options});
    if (brief) {
      const {action,id,mode,file,nodes}=JSON.parse(result);
      console.log(JSON.stringify({action,id,mode,file,nodes}));
    } else console.log(result);
  } else if (command === "search") {
    const query = [arg,...args].join(" ");
    const list = buildIcons().list;
    for (const icon of list.filter(i=>core.matches(i,query))) console.log(icon.title,icon.file,icon.nodes.map(n=>n.id).join(" "));
    const used = new Set(list.map(i=>i.iconpark));
    console.log("IconPark 候选",Object.keys(catalog).filter(id=>!used.has(id) && core.matches({id,title:catalog[id][2],tags:catalog[id][3]},query)).slice(0,30).join(" "));
  } else if (["check","add","apply"].includes(command)) {
    const data = command === "apply" ? Buffer.from(arg,"base64url").toString("utf8") : fs.readFileSync(arg === "-" ? 0 : arg,"utf8");
    console.log(command === "apply" ? apply(JSON.parse(data)) : add(JSON.parse(data),command === "check"));
  } else {
    console.log("node scripts/icons.mjs use <用途> [--scene 场景] [--mode line|fill] [--pick 图标ID] [--group 分类] [--brief]");
    console.log("node scripts/icons.mjs search <关键词> | check <JSON文件> | add <JSON文件> | serve [端口]");
    console.log("格式见 docs/ICONS.md，check 和 add 均支持 - 从标准输入读取。");
  }
} catch(error) {
  console.error(error.message);
  process.exitCode = 1;
}
