import fs from 'node:fs'
import {createHash} from 'node:crypto'
const read=name=>JSON.parse(fs.readFileSync(name,'utf8'))
const write=(path,obj)=>fs.writeFileSync(path,JSON.stringify(obj,null,2)+'\n')
import {buildTopics} from './topics.mjs'
import {references} from './references.mjs'
import {collectLanguages} from './languages.mjs'
const catalog=read('content/catalog.json')
const units=catalog.flatMap(c=>c.units.map(u=>({...u,group:c.group,course:c.id})))
const files=['sciences','humanities','engineering','additions'].filter(x=>fs.existsSync('content/'+x+'.json')).map(x=>read('content/'+x+'.json'))
const merge=k=>files.flatMap(x=>x[k]||[])
const lessons=merge('lessons'),questions=merge('questions'),papers=merge('papers'),sources=merge('sources')
const counts=arr=>arr.reduce((a,k)=>({...a,[k]:(a[k]||0)+1}),{})
const target={math:160,physics:140,chemistry:140,electrical:110,electronics:90,english:60,constitution:40,iks:40,graphics:60,workshop:60,lab:120,viva:150}
const errors=[], flags=[], ids=new Set(), stems=new Map(), similar=new Map()
function unique(x){
 if(!x.id||ids.has(x.id))throw Error('Invalid or duplicate ID '+x.id)
 ids.add(x.id)
}
const bad=x=>errors.push(x)
const sha=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex')
const records=Object.create(null)
for(const part of fs.readdirSync('content').filter(x=>/^review(s|-[a-z-]+)\.json$/.test(x)).sort()){
 for(const [id,v] of Object.entries(read('content/'+part))){
   if(records[id])throw Error('Conflicting review for '+id)
   records[id]=v
 }
}
const approved=x=>records[x.id]?.digest===sha(x)&&records[x.id]?.evidence?.trim().length>10&&!!records[x.id]?.reviewer
for(let l of lessons){
 unique(l)
 if(!units.some(u=>u.id===l.id)||!l.sections?.length||!l.revision||!l.sources?.length||l.sections.some(s=>!s.text||!s.title||!s.examples?.length))bad('Lesson needs review '+l.id)
}
for(const q of questions.concat(papers.flatMap(p=>p.questions))){
 unique(q)
 if(!units.some(u=>u.id===q.lesson)||!q.a||!q.q||!q.hint||!q.rubric||!q.level||!(q.marks>0)||(q.choices&&!q.choices[q.correct]))bad('Question fields '+q.id)
 let key=q.q.toLowerCase().trim().replace(/\s+/g,' ')
 if(stems.has(key))bad('Duplicate prompt '+q.id+' and '+stems.get(key))
 stems.set(key,q.id)
 let k=key.replace(/\d+(?:\.\d+)?/g,'#')
 if(similar.has(k)&&k!==key)flags.push([q.id,similar.get(k)])
 similar.set(k,q.id)
}
for(let p of papers){
 unique(p)
 const mini=['IC','IK'].includes(p.course)
 if(p.questions.reduce((n,q)=>n+q.marks,0)!==(mini?25:70)||(!mini&&p.questions.map(q=>q.marks).join()!=='1,1,1,1,1,1,1,1,1,1,5,5,5,15,15,15'))bad('Paper marks '+p.id)
}
const practice=counts(questions.map(q=>q.category)),forms=counts(papers.map(p=>p.course))
const groupCount=g=>questions.filter(q=>units.some(u=>u.id===q.lesson&&u.group.includes(g))).length
const all=[...lessons,...questions,...papers,...papers.flatMap(p=>p.questions)]
const reviewed=all.filter(approved).map(x=>x.id)
const reviewedSet=new Set(reviewed)
const reviewCounts=Object.fromEntries(Object.entries({lessons,practice:questions,papers,paperItems:papers.flatMap(p=>p.questions)}).map(([k,v])=>[k,v.filter(item=>reviewedSet.has(item.id)).length]))
const staleReviews=Object.keys(records).filter(id=>!reviewedSet.has(id))
const report={reviewCounts,staleReviews,authoredLessons:lessons.length,missing:units.filter(u=>!lessons.find(l=>l.id===u.id)).map(u=>u.id),workedExamples:lessons.flatMap(l=>l.sections.flatMap(s=>s.examples||[])).length,practice,target,byGroup:{A:groupCount('A'),B:groupCount('B')},authoredQuestions:questions.length,forms,mockItems:papers.flatMap(p=>p.questions).length,sourceRecords:sources.length,errors,possibleNumericVariants:flags,checked:reviewed.length,requiredChecks:all.length}
fs.mkdirSync('evidence',{recursive:true})
write('evidence/content.json',report)
write('evidence/coverage.json',units.map(u=>({id:u.id,course:u.course,title:u.title,authored:lessons.some(l=>l.id===u.id),verified:reviewed.includes(u.id),practice:questions.filter(q=>q.lesson===u.id).length,topics:u.topics})))
write('evidence/digests.json',Object.fromEntries(all.map(x=>[x.id,sha(x)])))
write('evidence/sources.json',sources)
const languages=collectLanguages(lessons)
const {topics,background}=buildTopics(units,lessons,questions,records)
const notes=Object.create(null)
const working=read('content/working.json'), workingReviews=fs.existsSync('evidence/working.json')?read('evidence/working.json'):{}
const guidance=Object.create(null)
for(const [id,reason] of Object.entries(working)){
 const q=questions.find(q=>q.id===id)
 if(q&&workingReviews[id]?.checked&&workingReviews[id].digest===sha([q,reason])&&reviewedSet.has(id))guidance[id]=reason
}
for(const item of [...questions,...papers.flatMap(p=>p.questions)]){
 if(!reviewedSet.has(item.id))continue
 const ref=records[item.id]?.reference
 const source=ref?.startsWith('https://')?ref:lessons.find(l=>l.id===item.lesson)?.sources[0]
 if(source?.startsWith('https://'))notes[item.id]=source
}
const crossLinks=references(lessons,notes,languages,sources)
fs.writeFileSync('public/library.json',JSON.stringify({lessons,questions,papers,reviewed,languages,notes,topics,background,crossLinks,guidance}))
fs.mkdirSync('public/mathfonts',{recursive:true})
for(const f of fs.readdirSync('node_modules/mathlive/fonts'))if(f.endsWith('.woff2'))fs.copyFileSync('node_modules/mathlive/fonts/'+f,'public/mathfonts/'+f)
console.log(JSON.stringify({...report,errors:errors.slice(0,4),possibleNumericVariants:flags.length},null,1))
