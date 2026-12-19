import fs from 'node:fs'
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'))
const urlKey=u=>new URL(u.split('#')[0]).href
export function usableResponse(url,record){
 if(record?.result!=='responded')return false
 if(!new URL(url).pathname.toLowerCase().endsWith('.pdf'))return true
 // Historical receipts recorded MIME type. New PDF checks validate the file header too.
 return record.pdf===true||(record.pdf===undefined&&record.mime==='application/pdf')
}
export function references(lessons,notes,languages,sources){
 const results=fs.existsSync('evidence/links.json')?read('evidence/links.json').results:{}
 const alternatives=read('content/source-alternatives.json')
 const registry=new Map(sources.map(s=>[urlKey(s.url),s]))
 const uses=new Map()
 function add(url,id){
  const key=urlKey(url)
  if(!uses.has(key))uses.set(key,new Set())
  uses.get(key).add(id)
 }
 for(const unit of lessons)for(const url of unit.sources)add(url,unit.id)
 for(const [id,v] of Object.entries(languages))for(const url of v.sources)add(url,'languages/'+id)
 for(const [id,url]of Object.entries(notes))add(url,id)
 const links={},rows=[],missing=[]
 for(const [key,ids] of uses){
  const primary=results[key]
  const alt=alternatives[key]
  let alternate
  if(!usableResponse(key,primary)){
   if(alt?.url?.startsWith('https://')&&alt.evidence?.length>20&&usableResponse(alt.url,results[urlKey(alt.url)])){
    alternate=alt.url
    links[key]=alternate
   }else missing.push(key)
  }
  rows.push({url:key,uses:[...ids],license:registry.get(key)?.license||'Reference link only. Redistribution rights unconfirmed.',access:primary?.at,response:usableResponse(key,primary)?'responded':primary?'unconfirmed':'untested',alternate,scope:alternate?alt.evidence:undefined})
 }
 const report={scope:'Library references. An HTTPS response alone cannot confirm relevance, licensing or language accuracy. Alternatives may support only one underlying concept.',distinct:rows.length,responded:rows.filter(r=>r.response==='responded').length,withAlternate:Object.keys(links).length,missing,rows}
 fs.writeFileSync('evidence/references.json',JSON.stringify(report,null,2)+'\n')
 return links
}

