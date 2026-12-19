import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve('dist');
let count=0, links=0, pages=0;
function walk(dir) {
  for (const name of fs.readdirSync(dir)) {
    const file=path.join(dir,name);
    if(fs.statSync(file).isDirectory()){ walk(file); continue; }
    count++;
    if(file.endsWith('.json')) JSON.parse(fs.readFileSync(file,'utf8'));
    if(!/\.(html|css)$/.test(file)) continue;
    if(file.endsWith('.html')) pages++;
    const body=fs.readFileSync(file,'utf8');
    for (const match of body.matchAll(/(?:\b(?:href|src|poster)=["']|url\(\s*["']?)([^"'\s)]+)/gi)){
      const url=match[1].split(/[?#]/)[0];
      if(!url || /^(?:[a-z]+:|\/\/)/i.test(url))continue;
      const dest=path.resolve(url.startsWith('/')?root:path.dirname(file),decodeURIComponent(url.replace(/^\//,'')));
      const target=fs.existsSync(dest)&&fs.statSync(dest).isDirectory()?path.join(dest,'index.html'):dest;
      links++;
      if(!fs.existsSync(target)){console.error(file,url);process.exitCode=1;}
    }
  }
}
walk(root);
console.log({count,pages,links});
