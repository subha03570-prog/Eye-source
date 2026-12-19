import {cards} from './resources'
import {type Library,courseFor} from './model'
const stop = new Set('what why who how can does the for that should must and are from about when which where with have this give explain use many find answer problem determine calculate'.split(' '))
function tokens(text:string){
 return [...new Set((text.normalize('NFKC').toLowerCase().match(/[a-z]+|[0-9]+(?:\.[0-9]+)?/g)||[])
 .filter(t=>(t.length>=3||/^\d/.test(t))&&!stop.has(t)).map(t=>t.length>4?t.replace(/s$/,''):t))]
}
export function retrieve(lib:Library,group:'A'|'B',query:string){
 const accepted=new Set(lib.reviewed)
 const rows=cards.filter(c=>courseFor(c.lesson)?.group.includes(group))
 if(!query)return {rows,found:[]}
 const words=tokens(query)
 if(/[\u0900-\u09ff]/.test(query)){
  const hi=/[\u0900-\u097f]/.test(query), phrase=query.normalize('NFC').trim()
  const found=Object.entries(lib.languages||{}).filter(([id,v])=>accepted.has(id)&&v.reviewed&&courseFor(id)?.group.includes(group))
    .flatMap(([id,v])=>v.terms.filter(t=>t[hi?2:1].normalize('NFC')===phrase).map(t=>({
      c:{lesson:id,title:t[0]+' · '+t[hi?2:1]+' ('+id+')',body:hi?v.hi:v.bn,lang:hi?'hi':'bn',keywords:t[0],ref:lib.lessons.find(l=>l.id===id)?.sources[0]},rank:3
    }))).slice(0,3)
  return {rows,found}
 }
 const corpus=[
 ...rows,
 ...lib.lessons.filter(l=>accepted.has(l.id)).flatMap(l=>l.sections.map(s=>({lesson:l.id,title:s.title,body:s.text,keywords:l.title,ref:l.sources[0]}))),
 ...lib.questions.filter(q=>accepted.has(q.id)).map(q=>({
 lesson:q.lesson,title:q.q,body:[lib.guidance?.[q.id],q.a].filter(Boolean).join(' '),keywords:q.category,ref:lib.notes?.[q.id],practice:q.id
 }))]
 const found=corpus.filter(c=>courseFor(c.lesson)?.group.includes(group)).map(c=>{
 const title = new Set(tokens(c.title+' '+c.keywords))
 const body = new Set(tokens(c.body))
 let score=0,matched=0
 for(const t of words){
 const hit=title.has(t)?3:body.has(t)?1:0
 if(!hit&&/^\d/.test(t))return {c,rank:0}
 if(hit){matched++;score+=hit}
 }
 const enough=words.some(t=>!/^\d/.test(t))&&matched>=Math.max(1,Math.ceil(words.length*.7))
 return {c,rank:enough?score:0}
 }).filter(r=>r.rank>0).sort((a,b)=>b.rank-a.rank).slice(0,3)
 return {rows,found}
}
