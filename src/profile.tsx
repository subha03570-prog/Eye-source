import {useState,useEffect} from 'react'
import {ArrowRight,User,Cloud,Download} from 'lucide-react'
import {type Ctx,type Progress,empty,progressMerge} from './model'
import {auth,demo,login,logout,resend,verified,sync,clearCloud,roleFor,review,comments} from './cloud'
import {getProfile,erase} from './db'
export default function Profile({p,change,choose,lib,uid,switchUser}:Ctx&{choose:()=>void,switchUser:(id:string,state:Progress)=>void}){
 const [email,e]=useState(''),[pw,password]=useState(''),[name,set]=useState(''),[msg,tell]=useState(''),[role,assign]=useState('student'),[lesson,select]=useState('M1'),[comment,write]=useState(''),[items,list]=useState<any[]>([]),[busy,wait]=useState(false)
 const guest=uid==='guest'
 const [mode,selectMode]=useState('login')
 useEffect(()=>{
 let current=true
 assign('student');list([]);write('')
 if(demo&&!guest&&auth)roleFor(uid).then(role=>{if(current)assign(role)}).catch(()=>{if(current)tell('Role check unavailable.')})
 return()=>{current=false}
 },[uid])
 async function run(job:()=>Promise<void>){
 wait(true);tell('Working…')
 try{await job()}catch(err:any){tell('Could not complete the action. '+(err.code||err.message||'Check connection.'))}finally{wait(false)}
 }
 async function enter(){
 if(!await verified()){tell('Open the verification link in your email, then check again here.');return}
 const id=auth.currentUser!.uid
 const state=await getProfile(id)
 if(!demo){switchUser(id,state);password('');tell('Signed in. Study progress stays in this browser.');return}
 let merged=state
 try{merged=await sync(id,state,lib);tell('Signed in. Progress synchronised.')}catch{tell('Signed in. Synchronisation unavailable, using local data.')}
 switchUser(id,merged);password('')
 }
 async function submit(method:string){
 await login(method,email,pw,name)
 if(method==='reset'){tell('If this account is eligible, a reset link will arrive by email.');return}
 await enter()
 }
 function backup(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(p,null,2)],{type:'application/json'}));a.download='eye-progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500)}
 return <div className="reading stack"><h1>Profile & settings</h1>
 <div className="box padded stack"><h2>{guest?'Guest workspace':auth?.currentUser?.displayName||'Student'}</h2>
 <button className="line" onClick={choose}><span>{p.branch||'Choose your branch'} · Group {p.group}</span><ArrowRight size={17}/></button>
 <label>Language notes and terminology<select value={p.lang} onChange={ev=>change({lang:ev.target.value})}>{['English','Bengali','Hindi'].map(x=><option key={x}>{x}</option>)}</select></label>
 <button className="textbtn" onClick={()=>change({theme:!p.theme})}>Switch to {p.theme?'light':'dark'} theme</button></div>
 <div className="box padded stack"><h2>{demo?'Account & sync':'Account'}</h2>
 {auth&&!demo&&<p className="note">Firebase handles sign-in. Your study progress and notebook stay in this browser. Use a personal device.</p>}
 {demo&&<div className="note">Local test accounts only. Use fictional credentials.</div>}
 {!auth?<p>Guest mode is active. Your progress stays in this browser. This private build has no live Firebase project connected.</p>:guest?<><div className="row wrap">{['login','create','reset'].map((v,i)=><button className={'secondary '+(mode===v?'chosen':'')} key={v} onClick={()=>selectMode(v)}>{['Sign in','Register','Reset password'][i]}</button>)}</div>
 <form className="stack" onSubmit={ev=>{ev.preventDefault();run(()=>submit(mode))}}>
 {mode==='create'&&<label>Display name<input required maxLength={42} value={name} onChange={ev=>set(ev.target.value)}/></label>}
 <label>Email<input required type="email" autoComplete="email" value={email} onChange={ev=>e(ev.target.value)}/></label>
 {mode!=='reset'&&<label>Password<input required minLength={mode==='create'?12:1} type="password" autoComplete={mode==='create'?'new-password':'current-password'} value={pw} onChange={ev=>password(ev.target.value)}/></label>}
 <div className="row wrap"><button className="primary" disabled={busy}>{mode==='reset'?'Email reset link':mode==='create'?'Create account':'Sign in'}</button><button type="button" disabled={busy} className="secondary" onClick={()=>run(()=>submit('google'))}>Continue with Google</button></div></form>
 {auth.currentUser&&<div className="row wrap"><button className="textbtn" onClick={()=>run(enter)}>Check verification</button><button className="textbtn" onClick={()=>run(async()=>{await resend();tell('Verification sent.')})}>Resend link</button></div>}</>:<>
 <p>{auth.currentUser?.email} · {role}</p><div className="row wrap">{demo&&<button className="primary" disabled={busy} onClick={()=>run(async()=>{switchUser(uid,await sync(uid,p,lib));tell('Synchronised.')})}><Cloud size={18}/>Sync now</button>}
 <button className="secondary" disabled={busy} onClick={()=>run(async()=>{if(!confirm('Copy guest progress to your profile on this device?')){tell('Import cancelled.');return}const imported=progressMerge(p,await getProfile('guest'));switchUser(uid,demo?await sync(uid,imported,lib):imported);tell('Guest progress imported.')})}>Import guest data</button>
 <button className="textbtn" disabled={busy} onClick={()=>run(async()=>{await logout();switchUser('guest',await getProfile('guest'));tell('Signed out.')})}>Sign out</button></div></>}
 {msg&&<p role="status">{msg}</p>}
 {['admin','reviewer'].includes(role)&&!guest&&<><h3>Review a lesson</h3><select aria-label="Lesson to review" onChange={ev=>select(ev.target.value)} value={lesson}>{lib.lessons.map(l=><option key={l.id} value={l.id}>{l.title}</option>)}</select>
 <textarea aria-label="Proposed correction" maxLength={2000} value={comment} onChange={ev=>write(ev.target.value)} placeholder="Issue, evidence and proposed correction"/>
 <button className="primary" disabled={!comment.trim()} onClick={()=>run(async()=>{await review(lesson,comment);write('');tell('Review saved.')})}>Save review</button>
 <button className="textbtn" onClick={()=>run(async()=>{list(await comments());tell('Review notes loaded.')})}>Load review notes</button>{items.map((x,i)=><p key={i}>{x.lesson} · {x.comment}</p>)}</>}
 </div><div className="box padded stack"><h2>Study data</h2><p>The progress download includes answers and exam attempts. Notebook pages and photos remain in this browser and are excluded from the download. The same applies to mistakes and predictions.</p>
 <button className="textbtn" onClick={backup}><Download size={17}/>Download progress</button>
 <button className="textbtn danger" onClick={()=>{if(confirm('Erase study progress, corrections, predictions and notebook for this profile?'))run(async()=>{if(demo&&!guest)await clearCloud(uid);localStorage.removeItem('eye-recovery:'+uid);localStorage.removeItem('eye-theme:'+uid);localStorage.removeItem('eye-course:'+uid);await Promise.all(['progress:','notebook:','corrections:','prediction:'].map(prefix=>erase(prefix+uid)));switchUser(uid,empty());tell('Study data cleared.')})}}>Erase study data</button></div></div>
}
