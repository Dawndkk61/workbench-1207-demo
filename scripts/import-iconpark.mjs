// Rebuild only when changing the pinned official @icon-park/svg snapshot.
// node scripts/import-iconpark.mjs <unpacked-package-directory>
import fs from "node:fs";
import path from "node:path";
import {createRequire} from "node:module";
const require=createRequire(import.meta.url);
const dir=path.resolve(process.argv[2]);
const pkg=require(path.join(dir,"package.json"));
if(pkg.name!=="@icon-park/svg"||pkg.version!=="1.4.2") throw Error("Expected @icon-park/svg 1.4.2");
const meta=require(path.join(dir,"icons.json"));
const idMap=new Map();
for(const file of fs.readdirSync(path.join(dir,"lib/icons")).filter(n=>n.endsWith(".js"))){
  const full=path.join(dir,"lib/icons",file);
  const name=fs.readFileSync(full,"utf8").match(/IconWrapper\)\('([^']+)'/)?.[1];
  if(name) idMap.set(name,require(full).default);
}
// Keep one color-slot template per glyph. No stroke expansion or per-theme files.
const rows={};
for(const {name,title,categoryCN,tag} of meta){
  const draw=idMap.get(name);
  const body=draw({size:24,theme:"multi-color",fill:["ip0","ip1","ip2","ip3"]})
    .split(/<svg [^>]+>/)[1].split("</svg>")[0].replace(/icon-[a-f0-9]+/gi,"ipref-"+name);
  if(!body||!/^([a-z][a-z0-9-]*)$/.test(name)||Object.hasOwn(rows,name)) throw Error(name);
  rows[name]=["line",body,title,[categoryCN,...tag].join(" ")];
  if(body.includes('"ip1"'))rows[name+"-filled"]=["fill",name,title+" · 填充",rows[name][3]];
}
if(idMap.size!==2658||meta.length!==2658)throw Error("Incomplete snapshot");
fs.writeFileSync(new URL("../icons/iconpark.json",import.meta.url),JSON.stringify(rows,null,1)+"\n");
fs.copyFileSync(path.join(dir,"LICENSE"),new URL("../assets/IconPark-LICENSE.txt",import.meta.url));
console.log(meta.length+" IconPark sources, "+Object.keys(rows).length+" choices");

