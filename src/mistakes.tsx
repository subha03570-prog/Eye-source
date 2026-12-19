import {useEffect,useState} from 'react'
import {load,save} from './db'
import {type Ctx,type Q,unitFor,courseFor} from './model'

type Entry={id:string,lesson:string,prompt:string,step:string,fix:string,due:number,day:number,done:boolean}
type Journal=Record<string,Entry>
type Profile=Pick<Ctx,'uid'|'p'>

function useJournal(uid:string){
 const key='corrections:'+uid
 const [journal,set]=useState<Journal>(),[notice,tell]=useState(''),[busy,wait]=useState(false)
 useEffect(()=>{
  let live=true
  load<Journal>(key,{}).then(data=>{if(live)set(data)}).catch(()=>{if(live)tell('Unable to read this profile. Check device storage.')})
  return ()=>{live=false}
 },[key])
 async function update(id:string,entry?:Entry){
  wait(true)
  try{
   const next={...await load<Journal>(key,{})}
   if(entry)next[id]=entry
   else delete next[id]
   await save(key,next)
   set(next)
   tell(entry?.done?'Marked as reviewed.':entry?'Saved. Find this correction in Revision.':'Correction removed.')
  }catch{tell('Could not save this change. Check device storage.')}
  finally{wait(false)}
 }
 return {journal,notice,busy,update}
}
function tomorrow(){
 const date=new Date()
 date.setHours(24,0,0,0)
 return date.getTime()
}
export function SaveCorrection({q,uid,p}:{q:Q}&Profile){
 const {journal,update,busy,notice}=useJournal(uid)
 const prev=journal?.[q.id]
 const [step,edit]=useState<string>(),[fix,correct]=useState<string>()
 const a=step??prev?.step??'', b=fix??prev?.fix??''
 return <details className="box padded">
  <summary>Mistake notebook{prev?' · saved':''}</summary>
  <div className="stack">
  <p>Locate your first wrong step. Describe how you would catch it next time. Kept in this profile on this device.</p>
  <label>First wrong step<textarea rows={2} maxLength={900} value={a} onChange={e=>edit(e.target.value)}/></label>
  <label>My correction<textarea rows={2} maxLength={900} value={b} onChange={e=>correct(e.target.value)}/></label>
  <div className="row wrap"><button className="primary" disabled={!journal||!a.trim()||!b.trim()||busy} onClick={()=>update(q.id,{id:q.id,prompt:q.q,lesson:q.lesson,step:a.trim(),fix:b.trim(),day:p.day,due:tomorrow(),done:false})}>{prev?'Update correction':'Save correction'}</button>
  {prev&&<button className="textbtn" disabled={busy} onClick={()=>{if(confirm('Remove this correction?')){edit(undefined);correct(undefined);void update(q.id)}}}>Delete correction</button>}</div>
  <small role="status">{notice||'Try a different problem tomorrow.'}</small>
  </div>
 </details>
}
export function Mistakes({uid,p,go,lib}:Pick<Ctx,'uid'|'p'|'go'|'lib'>){
 const {journal,notice,update,busy}=useJournal(uid)
 const [now,tick]=useState(Date.now)
 useEffect(()=>{const t=setInterval(()=>tick(Date.now()),30000);return()=>clearInterval(t)},[])
 const entries=Object.values(journal||{}).filter(e=>courseFor(e.lesson)?.group.includes(p.group)).sort((a,b)=>Number(a.done)-Number(b.done)||a.due-b.due)
 return <section className="box padded stack"><h2>Mistake notebook</h2>
 {!entries.length&&<p>After checking a practice answer or submitting a paper, save your first wrong step and a correction. Come back the next day for a different problem.</p>}
 {entries.map(e=>{
 const pool=lib.questions.filter(q=>q.lesson===e.lesson&&q.id!==e.id)
 const q=pool.find(q=>!p.scores[q.id])??pool[0]
 const due=p.day>e.day||now>=e.due
 return <details key={e.id}><summary>{e.done?'Reviewed':due?'Ready to retry':'Tomorrow'} · {unitFor(e.lesson)?.title} · {e.id}</summary>
 <div className="stack"><p>{e.prompt}</p>
 <p><b>First wrong step</b><br/>{e.step}</p>
 <p><b>My correction</b><br/>{e.fix}</p>
 <div className="row wrap">
 {q&&<button className="primary" disabled={!due} onClick={()=>go('practice/retry-'+q.id)}>Try a different question</button>}
 <button className="secondary" onClick={()=>go('learn/'+e.lesson)}>Review lesson</button>
 <button className="textbtn" disabled={busy||!due} onClick={()=>update(e.id,{...e,done:!e.done})}>{e.done?'Reopen':'Mark reviewed'}</button>
 <button className="textbtn" disabled={busy} onClick={()=>{if(confirm('Remove this correction?'))void update(e.id)}}>Delete correction</button></div>
 </div></details>})}
 <small role="status">{notice}</small></section>
}
