import fs from 'node:fs'
import {createHash} from 'node:crypto'
const readParts=prefix=>{
 const result=Object.create(null)
 for(const f of fs.readdirSync('content').filter(x=>x.startsWith(prefix+'-')&&x.endsWith('.json')).sort()){
  for(const [id,v] of Object.entries(JSON.parse(fs.readFileSync('content/'+f,'utf8')))){
   if(result[id])throw Error('Repeated '+prefix+' key '+id)
   result[id]=v
  }
 }
 return result
}
export function collectLanguages(lessons){
 const notes=readParts('language'), checks=readParts('bilingual')
 const languages=Object.create(null), digests={},pending=[],missing=[],stale=[],invalid=[]
 let terms=0
 const bn=/[\u0980-\u09ff]/,hi=/[\u0900-\u097f]/
 for(const {id} of lessons){
  const v=notes[id]
  if(!v){missing.push(id);continue}
  if(!bn.test(v.bn)||!hi.test(v.hi)||v.bn.length<50||v.hi.length<50||
   v.terms.length<2||!v.terms.every(([e,b,h])=>/[A-Za-z]/.test(e)&&bn.test(b)&&hi.test(h))||
   v.sources.length<2||!v.sources.every(url=>/^https:\/\//.test(url)))invalid.push(id)
  const digest=digests[id]=createHash('sha256').update(JSON.stringify(v)).digest('hex')
  const review=checks[id]
  const reviewed=!!(review&&review.digest===digest&&review.evidence?.length>20&&review.reviewer&&review.reference?.startsWith('https://')&&review.date)
  if(!reviewed){pending.push(id);if(review)stale.push(id)}
  languages[id]={bn:v.bn,hi:v.hi,terms:v.terms,sources:v.sources,reviewed}
  terms+=v.terms.length
 }
 for(const id of new Set([...Object.keys(notes),...Object.keys(checks)]))if(!languages[id])invalid.push(id)
 const report={scope:'Concept explanations and terms. Separate passage checks are distinct from release review or full textbook translation.',total:Object.keys(languages).length,terms,reviewed:Object.keys(languages).length-pending.length,missing,pending,stale,invalid,digests}
 fs.writeFileSync('evidence/languages.json',JSON.stringify(report,null,2)+'\n')
 return languages
}

