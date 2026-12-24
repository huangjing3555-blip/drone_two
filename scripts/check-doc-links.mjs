import fs from 'node:fs/promises';
import path from 'node:path';
const root=process.cwd();
const files=process.argv.slice(2);
if(!files.length)files.push('README.md','同态加密模块说明.md','测试记录.md');
let broken=0,checked=0;
for(const file of files){
 const full=path.resolve(root,file);
 const text=await fs.readFile(full,'utf8');
 for(const match of text.matchAll(/(?<!!)\[[^\]]*\]\(([^)]+)\)/g)){
  const target=match[1].trim().replace(/^<|>$/g,'');
  if(/^[a-z][a-z\d+.-]*:|^#/i.test(target))continue;
  const local=decodeURIComponent(target.split('#')[0]);
  checked++;
  try{await fs.access(path.resolve(path.dirname(full),local));}
  catch{broken++;console.error(`BROKEN ${file}: ${target}`);}
 }
}
console.log(JSON.stringify({files:files.length,localLinksChecked:checked,brokenLinks:broken}));
if(broken)process.exitCode=1;
