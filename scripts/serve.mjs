import http from 'node:http'
import {spawn} from 'node:child_process'
import {existsSync,readFileSync,statSync,createReadStream} from 'node:fs'
import {resolve,extname,sep} from 'node:path'
const root=resolve('dist')
if(!existsSync(root+'/index.html'))throw Error('Run npm run build first')
const headers=readFileSync(root+'/_headers','utf8').trim().split(/\r?\n/).slice(1).map(row=>{
 const index=row.indexOf(':');if(index<1)throw Error('Invalid header')
 return [row.slice(0,index).trim(),row.slice(index+1).trim()]
})
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.md':'text/plain; charset=utf-8','.woff2':'font/woff2','.woff':'font/woff','.json':'application/json','.ttf':'font/ttf','.webmanifest':'application/manifest+json'}
export function serve(port=4173,localAlias=false){
const name=localAlias?'localhost':'127.0.0.1'
const httpd=http.createServer((req,res)=>{
 const deny=()=>{res.writeHead(404);res.end('Not available')}
 if(!['GET','HEAD'].includes(req.method)||req.headers.host!==name+':'+httpd.address().port)return deny()
 let f
 try{const p=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);f=resolve(root,'.'+(p==='/'?'/index.html':p))}catch{return deny()}
 if(!f.startsWith(root+sep)||!existsSync(f)||!statSync(f).isFile()||!types[extname(f)])return deny()
 res.setHeader('Content-Type',types[extname(f)])
 for(const [name,value] of headers)res.setHeader(name,value)
 createReadStream(f).pipe(res)
})
const open=url=>{if(process.argv.includes('--open')&&process.platform==='win32')spawn('explorer.exe',[url+(localAlias?'/#profile':'/')],{windowsHide:true})}
httpd.on('error',async err=>{
 if(err.code==='EADDRINUSE'&&port){
   const url='http://'+name+':'+port
   try{
    const files=localAlias?['/index.html','/library.json']:['/sw.js']
    const matches=await Promise.all(files.map(async file=>{
     const res=await fetch(url+file,{redirect:'error',signal:AbortSignal.timeout(4000)})
     return res.ok&&Buffer.from(await res.arrayBuffer()).equals(readFileSync(root+file))
    }))
    if(matches.every(Boolean)){
     console.log('Eye is already running at '+url);open(url);return
    }
   }catch{/* Do not open a different application on this port. */}
   console.error('Port '+port+' is occupied. Close the other server and start Eye again.')
 }else console.error(err.message)
 process.exitCode=1
})
httpd.listen(port,'127.0.0.1',()=>{const url='http://'+name+':'+httpd.address().port;console.log('Eye • '+url);open(url)})
return httpd}
if(process.argv[1]?.endsWith('serve.mjs'))serve(Number(process.env.PORT||4173))
