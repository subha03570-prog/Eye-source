import {diagnostic,quiz,unitFor,type Library,type Progress,type Q} from './model'

// Treat both imported data and remote snapshots as untrusted. Fail before writing anything.
type Row=Record<string,unknown>
function valid(value:unknown):asserts value{
 if(!value)throw Error('Study record is invalid. Keep a backup and check your profile before retrying sync.')
}
function map(value:unknown,limit:number):asserts value is Row{
 valid(value&&typeof value==='object'&&!Array.isArray(value)&&Object.getPrototypeOf(value)===Object.prototype)
 const keys=Object.keys(value)
 valid(keys.length<=limit&&keys.every(k=>k.length<=100&&/^[a-z0-9_-]+$/i.test(k)&&!Object.hasOwn(Object.prototype,k)))
}
function fields(value:unknown,allowed:string[]):asserts value is Row{
 map(value,allowed.length)
 valid(Object.keys(value).every(k=>allowed.includes(k)))
}
function integer(n:unknown,min=0,max=Number.MAX_SAFE_INTEGER):asserts n is number{
 valid(typeof n==='number'&&Number.isSafeInteger(n)&&n>=min&&n<=max)
}
function questionIndex(key:string,items:Q[]){
 const i=Number(key)
 valid(String(i)===key)
 integer(i,0,items.length-1)
 return items[i]
}
export function checkedProgress(value:unknown,lib:Library):Progress{
 fields(value,['branch','group','day','done','read','scores','exams','lang','theme','updated'])
 valid(typeof value.branch==='string'&&value.branch.length<=150&&(value.group==='A'||value.group==='B'))
 valid(typeof value.theme==='boolean'&&typeof value.lang==='string'&&['English','Hindi','Bengali'].includes(value.lang))
 integer(value.day,1,20);integer(value.updated)
 map(value.done,500);map(value.read,200);map(value.scores,5000);map(value.exams,147)
 for(const [k,t] of Object.entries(value.done)){
  valid(/^[AB]-(?:[1-9]|1\d|20)-[0-5]$/.test(k));integer(t)
 }
 for(const [k,day] of Object.entries(value.read)){valid(unitFor(k));integer(day,0,20)}
 const all=[...lib.questions,...diagnostic,...lib.papers.flatMap(p=>p.questions)]
 const questions=new Map(all.map(q=>[q.id,q]))
 for(const [id,s] of Object.entries(value.scores)){
  fields(s,['lesson','got','total','stamp','misses'])
  const q=questions.get(id)
  valid(q&&s.lesson===q.lesson&&s.total===q.marks)
  integer(s.got,0,q.marks);integer(s.stamp)
  if(s.misses!==undefined)integer(s.misses,0,10)
 }
 for(const [id,a] of Object.entries(value.exams)){
  fields(a,['id','started','until','answers','index','submitted','marks'])
  const paper=lib.papers.find(x=>x.id===id)??quiz(id,lib)
  valid(paper&&a.id===id)
  integer(a.started,1);integer(a.until,a.started+1)
  const minutes=id.startsWith('quiz-')?15:['IC','IK'].includes(paper.course)?45:180
  valid(a.until-a.started===minutes*60000)
  if(a.submitted!==undefined)integer(a.submitted,a.started)
  const items=paper.questions
  integer(a.index,0,items.length-1)
  map(a.answers,items.length);map(a.marks,a.submitted?items.length:0)
  for(const [k,answer] of Object.entries(a.answers)){
   questionIndex(k,items);valid(typeof answer==='string')
  }
  for(const [k,mark] of Object.entries(a.marks))integer(mark,0,questionIndex(k,items).marks)
 }
 if(new TextEncoder().encode(JSON.stringify(value)).length>720000)throw Error('Progress too large. Keep a local backup.')
 return value as Progress
}
