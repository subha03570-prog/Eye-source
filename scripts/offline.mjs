import fs from 'node:fs'
import {createHash} from 'node:crypto'
const files=fs.readdirSync('dist',{recursive:true}).filter(f=>fs.statSync('dist/'+f).isFile()&&!['sw.js','_headers'].includes(f)).map(f=>f.replaceAll('\\','/'))
const hash=createHash('sha256')
for(const f of files)hash.update(fs.readFileSync('dist/'+f))
hash.update(fs.readFileSync('dist/_headers'))
const version='eye-'+hash.digest('hex').slice(0,16)
fs.writeFileSync('dist/sw.js',[
'const name='+JSON.stringify(version)+', urls='+JSON.stringify(files.map(f=>'/'+f)),
"self.addEventListener('install',event=>event.waitUntil(caches.open(name).then(c=>c.addAll(urls))))",
"self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(names=>Promise.all(names.filter(n=>n.startsWith('eye-')&&n!==name).map(n=>caches.delete(n)))).then(()=>clients.claim())))",
"self.addEventListener('fetch',e=>{let url=new URL(e.request.url);if(e.request.method!=='GET'||url.origin!==location.origin)return;let path=url.pathname==='/'?'/index.html':url.pathname;if(urls.includes(path))e.respondWith(caches.open(name).then(c=>c.match(path)).then(res=>res||fetch(e.request)))})"
].join(';\n'))
console.log('Offline build',version,files.length,'files')
