import fs from 'node:fs'
const read=name=>JSON.parse(fs.readFileSync('content/'+name+'.json','utf8'))
export function buildTopics(units,lessons,questions,records){
 const mapping=read('topics'),prior=read('prerequisites')
 const topics={},background={},rows=[]
 for(const u of units){
  const l=lessons.find(l=>l.id===u.id)
  if(!l)continue
  const codes=mapping[u.id]||(u.topics.length===1?[l.sections.map((_,i)=>i+1).join('')]:[])
  if(codes.length!==u.topics.length)throw Error('Topic map '+u.id)
  const required=prior[u.id]||prior[u.course]
  if(!required)throw Error('Background '+u.id)
  background[u.id]=required
  topics[u.id]=codes.map((code,i)=>{
   const ids=code==='-'?[]:[...code].map(Number)
   if((!ids.length&&!(u.id==='M4'&&i===5))||ids.some(n=>!l.sections[n-1]))throw Error('Section index '+u.id)
   rows.push({id:u.id+'.'+(i+1),clause:u.topics[i],sections:ids.map(n=>({n,title:l.sections[n-1].title,worked:l.sections[n-1].examples.length})),status:ids.length?'mapped':'Scope note for Mathematics III',background:required,lessonDigest:records[u.id]?.digest,lessonSource:records[u.id]?.reference||l.sources[0],practiceAtLessonLevel:questions.filter(q=>q.lesson===u.id).length})
   return ids
  })
 }
 fs.writeFileSync('evidence/topics.json',JSON.stringify({scope:'Section cross-reference. A mapped clause can include several concepts. Review depth and prerequisites separately.',total:rows.length,mapped:rows.filter(r=>r.sections.length).length,rows},null,2)+'\n')
 return {topics,background}
}

