import React,{useEffect,useRef,useState,lazy,Suspense} from 'react'
import {createRoot} from 'react-dom/client'
import {House,BookOpen,PenLine,CalendarDays,FlaskConical,NotebookPen,FileClock,Layers,Sparkles,ChevronRight,ChevronDown,Menu,Sun,Moon,Search,UserRound,ArrowRight,ArrowUpRight,Clock3,Check,CheckCircle2,Calculator,Atom,Cpu,BookText,Landmark,PencilRuler,GraduationCap,Microscope,X,Compass,ChartNoAxesColumn,Orbit,ClipboardCheck,Settings2,Library} from 'lucide-react'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/manrope'
import './style.css'
import {type Progress,type Library as Lib,quiz,type Ctx,branches,courseFor,groupCourses,tracks,dayDone,dayName,identity,schedule,weak,due,track,unitFor} from './model'
import {getProfile,save,savePreferences} from './db'
import {Sky} from './hero'
import {Study,Revision,Ask} from './study'
import {Practice,Exams} from './assess'
const Notebook=lazy(()=>import('./notebook'))
const Profile=lazy(()=>import('./profile'))
const menu=[['home','Dashboard',House],['plan','Study plan',CalendarDays],['syllabus','My syllabus',BookOpen],['practice','Practice',PenLine],['notebook','Notebook',NotebookPen],['exams','Examinations',FileClock],['labs','Laboratories',FlaskConical],['revision','Revision',Layers],['ask','Ask Eye',Sparkles],['profile','Profile',UserRound]] as const
const icons:Record<string,typeof Atom>={M:Calculator,P:Atom,C:FlaskConical,E:Cpu,D:Orbit,A:BookText,IC:Landmark,IK:Landmark,G:PencilRuler,W:Settings2,PL:Microscope,EL:Cpu,CL:Microscope,V:GraduationCap,S:Library}
export function Badge({id}:{id:string}){
 const Icon=icons[id]||BookOpen
 return <span className={'badge hue'+id}><Icon size={21} strokeWidth={1.85}/></span>
}
export function Blank({children}:{children:React.ReactNode}){return <div className="box padded muted">{children}</div>}
function Branch({p,change,close}:{p:Progress,change:Ctx['change'],close:()=>void}){
 const [group,set]=useState(p.group),[branch,select]=useState(p.branch)
 return <div className="stack"><span className="tag">MAKAUT · 2026–27</span><h2>Choose your curriculum</h2><p>Pick your branch for the suggested rotation. You can change the group to match your college.</p>
 <label>Branch<select value={branch} onChange={e=>{select(e.target.value);set(branches.B.includes(e.target.value)?'B':'A')}}><option value="">Choose a branch</option>{(['A','B'] as const).map(g=><optgroup label={'Group '+g} key={g}>{branches[g].map(x=><option key={x}>{x}</option>)}</optgroup>)}</select></label>
 {(['A','B'] as const).map(g=><button key={g} aria-pressed={g===group} className={'pick '+(group===g?'chosen':'')} onClick={()=>set(g)}><b>Group {g}</b><span>{g==='A'?'Physics, Graphics & Constitution':'Chemistry, Workshop & Indian Knowledge System'}</span></button>)}
 <button className="primary" onClick={()=>{change({branch,group});close()}}>Use Group {group}<ArrowRight size={17}/></button></div>
}
function Modal({close,children}:{close:()=>void,children:React.ReactNode}){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{ref.current?.showModal();ref.current?.querySelector<HTMLInputElement>('input[aria-label="Search lessons"]')?.focus()},[])
 return <dialog ref={ref} onCancel={close} onClick={e=>{if(e.target===ref.current)close()}}><div className="modal"><button className="icon closer" aria-label="Close" onClick={close}><X size={19}/></button>{children}</div></dialog>
}
function Find({ctx,close}:{ctx:Ctx,close:()=>void}){
 const [value,set]=useState('')
 const results=ctx.lib.lessons.filter(l=>courseFor(l.id).group.includes(ctx.p.group)&&[l.title,courseFor(l.id).name,...l.sections.map(s=>s.title+' '+s.text)].join(' ').toLowerCase().includes(value.toLowerCase())).slice(0,8)
 return <div className="stack"><h2>Search lessons</h2><input autoFocus placeholder="Try calculus, diode or grammar" aria-label="Search lessons" value={value} onChange={e=>set(e.target.value)}/>{results.map(l=><button key={l.id} className="line" onClick={()=>{close();ctx.go('learn/'+l.id)}}><Badge id={track(l.id)}/><span>{l.title}</span><ChevronRight size={16}/></button>)}{!results.length&&<p>No matching lesson in Group {ctx.p.group}.</p>}</div>
}
function Tasks({p,change,go,d}:{p:Progress,change:Ctx['change'],go:Ctx['go'],d:number}){
 const ids=p.group+'-'+d+'-'
 return <div>{schedule(p,d).map((t,i)=><div className={'task '+(p.done[ids+i]?'complete':'')} key={i}>
 <button className="tick" aria-label={'Mark '+t.label} aria-pressed={!!p.done[ids+i]} onClick={()=>change({done:{...p.done,[ids+i]:p.done[ids+i]?0:Date.now()}})}>{!!p.done[ids+i]&&<Check size={14}/>}</button>
 <button className="tasktext" onClick={()=>{if(d!==p.day)change({day:d});go(t.route)}}><span className="grow"><b>{t.label}</b><small>{t.detail}</small></span><span className="duration"><Clock3 size={14}/>{t.hours} hr</span><ChevronRight size={16}/></button></div>)}</div>
}
function Plan(ctx:Ctx){
 const {p,change}=ctx
 const [d,set]=useState(p.day)
 return <><div className="heading"><div><h1>20-day study plan</h1><p>180 hours · 9 hours each day · Group {p.group}</p></div><button className="secondary" onClick={()=>set(p.day)}>Day {p.day}</button></div>
 <div className="box padded"><div className="days">{Array.from({length:20},(_,i)=><button key={i} className={i+1===d?'chosen':dayDone(p,i+1)?'finished':''} onClick={()=>set(i+1)}>Day {i+1}</button>)}</div><div className="between wrap"><h2>Day {d} · {dayName(d)}</h2>{d!==p.day&&<button className="primary" onClick={()=>change({day:d})}>Set as current day</button>}</div>
 <p>{d<3?'Diagnose gaps and revisit school knowledge.':d<13?'Work through core modules and solve questions.':d<17?'Concentrate on previous errors and practical skills.':'Use a timed mock and review your reasoning.'} Mark a block complete after studying. Opening a task sets that day as current.</p><Tasks {...ctx} d={d}/><div className="between"><button className="secondary" disabled={d===1} onClick={()=>set(d-1)}>Previous</button><button className="primary" disabled={d===20} onClick={()=>set(d+1)}>Next day <ArrowRight size={16}/></button></div></div></>
}
function Dash(ctx:Ctx&{choose:()=>void}){
 const {p,go,lib}=ctx,day=p.day,list=schedule(p),today=list.filter((_,i)=>p.done[identity(p)+i]),next=list.find((_,i)=>!p.done[identity(p)+i])
 const hours=today.reduce((s,t)=>s+t.hours,0),complete=Array.from({length:20},(_,i)=>dayDone(p,i+1)).filter(Boolean).length
 const units=groupCourses(p.group).flatMap(c=>c.units),read=units.filter(u=>p.read[u.id]).length,solved=lib.questions.filter(q=>p.scores[q.id]&&courseFor(q.lesson).group.includes(p.group)).length
 const date=new Date()
 return <><div className="heading"><div><h1>My dashboard</h1><p>{date.toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</p></div><button className="secondary groupbtn" onClick={ctx.choose}><GraduationCap size={18}/>{p.branch?'Group '+p.group:<><span className="branchlabel">Choose branch</span><span className="groupmobile">Group {p.group}</span></>}<ChevronDown size={15}/></button></div>
 <div className="hero"><Sky/><div className="hero-text"><div className="eyebrow"><span className="sun-dot"/> DAY {day} OF 20</div>
 <h2>{next?dayName(day):'Day '+day+' complete'}</h2><p>{!next?'Take a moment to review what you learned.':day===1&&!today.length?'A short diagnostic will help shape your study plan.':'Up next · '+next.label}</p>
 <button onClick={()=>go(next?.route||'plan')}>{next?(next.route==='diagnostic'?'Start diagnostic':'Continue studying'):'Review study plan'} <ArrowRight size={18}/></button></div></div>
 <div className="dash-grid"><div className="box tasks"><div className="between"><h2>Today’s plan</h2><button className="textbtn" onClick={()=>go('plan')}>All 20 days <ArrowUpRight size={16}/></button></div>
 <div className="progressline"><div className="rail"><i style={{width:hours/9*100+'%'}}/></div><small>{hours} / 9 hrs</small></div>
 <Tasks {...ctx} d={day}/></div>
 <div className="stack"><div className="box padded"><div className="between"><h2>My progress</h2><ChartNoAxesColumn size={20} className="accent"/></div>
 <div className="ringwrap"><div className="progressdial" style={{background:'conic-gradient(var(--accent) '+complete*5+'%,var(--soft) 0)'}}><div><strong>{complete}<span>/20</span></strong><small>Days complete</small></div></div></div>
 {[['Lessons read',read+' / '+units.length],['Questions tried',solved],['Review due',due(p).length]].map(([k,v])=><div className="between stat" key={k}><span>{k}</span><b>{v}</b></div>)}</div>
 <button className="box quick" onClick={()=>go(weak(p).length?'revision':'notebook')}><span className="badge"><NotebookPen size={21}/></span><span className="grow"><b>{weak(p).length?'Review weak topics':'Open notebook'}</b><small>{weak(p).length?weak(p).length+' to revisit':'Write, draw and solve'}</small></span><ArrowUpRight size={18}/></button>
 </div></div>
 <div className="heading sub"><h2>My subjects</h2><button className="textbtn" onClick={()=>go('syllabus')}>View syllabus <ArrowRight size={16}/></button></div><div className="mini-grid">{tracks(p.group).filter(c=>c.kind==='Theory').map(c=><button className="box quick" key={c.id} onClick={()=>go('syllabus/'+c.id)}><Badge id={c.id}/><span className="grow"><b>{c.name}</b><small>{c.units.length} modules</small></span></button>)}</div></>
}
function Syllabus(ctx:Ctx&{labs:boolean,id:string}){
 const {p,lib,go,labs,id}=ctx
 const list=tracks(p.group).filter(c=>!labs||c.kind==='Practical')
 return <><div className="heading"><div><h1>{labs?'Laboratories & practicals':'My syllabus'}</h1><p>Group {p.group} · {labs?'Prepare for supervised work and viva':'Semester I · 20 credits'}</p></div></div>
 {labs&&<div className="note">Complete safety induction before using lab equipment. Check your preparation with <button className="textbtn" onClick={()=>go('practice/viva')}>viva practice</button>.</div>}
 {list.map((c,index)=><details key={c.id} className="box course" open={id===c.id||(!id&&index===0)}><summary><Badge id={c.id}/><span className="grow"><b>{c.name}</b><small>{c.code} · {c.kind} · {c.units.length} {c.kind==='Practical'?'exercises':'units'}</small></span><ChevronDown size={18}/></summary>
 {['D','E'].includes(c.id)&&<p>Electrical and Electronics share one four-credit examination.</p>}
 {c.units.map(u=><div className="unit" key={u.id}><div className="grow"><b>{p.read[u.id]?<CheckCircle2 className="accent inline" size={16}/>:null} {u.title}</b><details><summary>Topics · PDF p. {c.page+1}</summary><ul>{u.topics.map(t=><li key={t}>{t}</li>)}</ul></details></div><div className="row wrap">
 {lib.lessons.find(l=>l.id===u.id)?<button className="secondary" onClick={()=>go('learn/'+u.id)}>Understand</button>:<small>Lesson in preparation</small>}
 {lib.questions.find(q=>q.lesson===u.id)||c.kind==='Sessional'?<><button className="soft" onClick={()=>go('practice/'+u.id)}>Practice problems</button>{c.kind!=='Sessional'&&<button className="textbtn" onClick={()=>go('exams/quiz-'+u.id)}>Quiz</button>}</>:<small>Practice in preparation</small>}</div></div>)}</details>)}</>
}
function App({lib,initial,account}:{lib:Lib,initial:Progress,account:string}){
 const [p,set]=useState(initial),[uid,who]=useState(account),[error,err]=useState(''),[path,to]=useState(location.hash.slice(1)||'home'),[mobile,toggle]=useState(false),[modal,show]=useState('')
 const [page,id='']=path.split('/'),go=(s:string)=>{location.hash=s;toggle(false);show('')},change:Ctx['change']=patch=>{
 const updated=Math.max(Date.now(),p.updated+1)
 savePreferences(uid,patch,updated)
 set(old=>({...old,...patch,updated}))
 }
 const switchUser=(user:string,profile:Progress)=>{who(user);set(profile)}
 const drawer=useRef<HTMLElement>(null),opener=useRef<HTMLButtonElement>(null)
 const previousPage=useRef(path)
 useEffect(()=>{
  const resized=()=>{if(innerWidth>940)toggle(false)}
  window.addEventListener('resize',resized)
  return()=>window.removeEventListener('resize',resized)
 },[])
 useEffect(()=>{
  if(!mobile)return
  drawer.current?.querySelector<HTMLElement>('nav button[aria-current]')?.focus()
  const trap=(e:KeyboardEvent)=>{
   if(e.key!=='Tab'||document.querySelector('dialog[open]'))return
   const buttons=drawer.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')
   if(!buttons?.length)return
   const first=buttons[0],last=buttons[buttons.length-1]
   if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
   else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
  }
  window.addEventListener('keydown',trap)
  return()=>{window.removeEventListener('keydown',trap);opener.current?.focus()}
 },[mobile])
 useEffect(()=>{
  if(previousPage.current!==path){
   previousPage.current=path
   document.getElementById('main')?.focus({preventScroll:true})
  }
 },[path])
 useEffect(()=>{
 if(import.meta.env.VITE_EYE_EMULATORS!=='true'||uid==='guest'||!p.updated)return
 const timer=setTimeout(async()=>{
 try{
 const {sync}=await import('./cloud')
 const merged=await sync(uid,p,lib)
 if(JSON.stringify(merged)!==JSON.stringify(p))set(old=>old===p?merged:old)
 err('')
 }catch{err('Sync paused. Local progress is saved. Retry from Profile when online.')}
 },10000)
 return()=>clearTimeout(timer)
 },[p,uid])
 const ctx={lib,p,go,change,uid}
 useEffect(()=>{document.documentElement.classList.toggle('night',p.theme);save('progress:'+uid,p).catch(()=>err('Could not save progress. Check device storage.'))},[p,uid])
 useEffect(()=>{const nav=()=>{to(location.hash.slice(1)||'home');window.scrollTo(0,0);toggle(false);show('')}
 const key=(e:KeyboardEvent)=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();show('search')}if(e.key==='Escape'&&!document.querySelector('dialog[open]'))toggle(false)}
 window.addEventListener('hashchange',nav);window.addEventListener('keydown',key);return()=>{window.removeEventListener('hashchange',nav);window.removeEventListener('keydown',key)}},[])
 const active=Object.values(p.exams).find(e=>!e.submitted&&(lib.papers.some(t=>t.id===e.id&&groupCourses(p.group).some(c=>c.id===t.course))||(e.id.startsWith('quiz-')&&courseFor(e.id.slice(5))?.group.includes(p.group))))
 const protectedMode=active&&(lib.papers.some(t=>t.id===active.id)||!!quiz(active.id,lib))
 useEffect(()=>{if(protectedMode&&active&&path!=='exams/'+active.id)go('exams/'+active.id)},[path,protectedMode,active?.id])
 const navPage=protectedMode?'exams':page==='learn'?'syllabus':page==='diagnostic'?'practice':page
 const choose=()=>show('branch')
 return <div className={mobile?'app drawer':'app'}><a inert={mobile} tabIndex={0} className="skip" href="#main" onClick={e=>{e.preventDefault();document.getElementById('main')?.focus()}}>Skip to content</a>
 {mobile&&<button className="shade" tabIndex={-1} aria-hidden="true" onClick={()=>toggle(false)}/>}
 <aside id="study-menu" ref={drawer} aria-label="Study menu" role={mobile?'dialog':undefined} aria-modal={mobile||undefined}>{mobile&&<button className="textbtn" onClick={()=>toggle(false)}><X size={18}/>Close menu</button>}<button className="logo" onClick={()=>go('home')}><img alt="" src="/eye.svg"/>Eye</button>
 <nav aria-label="Study navigation">{menu.map(([url,title,Icon],i)=><React.Fragment key={url}>{[0,3,7].includes(i)&&<div className="nav-label">{i===0?'Workspace':i===3?'Study tools':'Support'}</div>}<button disabled={!!protectedMode&&url!=='exams'} aria-current={navPage===url?'page':undefined} className={navPage===url?'active':''} onClick={()=>go(url)}><Icon size={19}/>{title}</button></React.Fragment>)}</nav>
 <button className="sidefoot" onClick={choose} disabled={!!protectedMode}><span className="badge"><GraduationCap size={20}/></span><span className="grow"><b>Semester I</b><small>MAKAUT · Group {p.group}</small></span><ChevronDown size={15}/></button></aside>
 <div className="workspace" inert={mobile}><header><button ref={opener} aria-expanded={mobile} aria-controls="study-menu" aria-label="Open menu" className="icon hamburger" onClick={()=>toggle(!mobile)}><Menu/></button><button disabled={!!protectedMode} className="search" onClick={()=>show('search')}><Search size={19}/>Search lessons…<kbd>Ctrl K</kbd></button><span className="grow"/><button className="icon" aria-label="Toggle theme" onClick={()=>change({theme:!p.theme})}>{p.theme?<Sun size={20}/>:<Moon size={20}/>}</button><button className="avatar" aria-label="Open profile" disabled={!!protectedMode} onClick={()=>go('profile')}><UserRound size={18}/></button></header>
 <main id="main" tabIndex={-1}>{error&&<div role="alert">{error}</div>}
 <Suspense fallback={<p>Opening your workspace…</p>}>
 {protectedMode?<Exams {...ctx} id={active.id}/>:page==='plan'?<Plan {...ctx}/>:page==='labs'||page==='syllabus'?<Syllabus {...ctx} id={id} labs={page==='labs'}/>:page==='learn'?<Study {...ctx} id={id}/>:page==='practice'||page==='diagnostic'?<Practice {...ctx} key={path} id={id} diag={page==='diagnostic'}/>:page==='exams'?<Exams {...ctx} id={id}/>:page==='notebook'?<Notebook {...ctx}/>:page==='revision'?<Revision {...ctx}/>:page==='ask'?<Ask {...ctx}/>:page==='profile'?<Profile {...ctx} choose={choose} switchUser={switchUser}/>:<Dash {...ctx} choose={choose}/>}</Suspense>
 <footer>Eye · Private study build · Academic review in progress</footer></main></div>
 {modal&&!protectedMode&&<Modal close={()=>show('')}>{modal==='branch'?<Branch p={p} change={change} close={()=>show('')}/>:<Find ctx={ctx} close={()=>show('')}/>}</Modal>}</div>
}
const root=createRoot(document.getElementById('root')!)
async function restore(){
 let account='guest'
 if(import.meta.env.VITE_EYE_EMULATORS==='true'||import.meta.env.VITE_EYE_FIREBASE){
  try{const {auth,persist}=await import('./cloud');await persist();if(auth?.currentUser?.emailVerified)account=auth.currentUser.uid}catch{console.warn('Offline guest mode')}
 }
 return {account,p:await getProfile(account)}
}
Promise.all([fetch('/library.json').then(r=>r.json()),restore()]).then(([lib,{account,p}])=>root.render(<App lib={lib} account={account} initial={p}/>)).catch(()=>root.render(<main>Could not open the local library. Reconnect and enable browser storage, then reload.</main>))
const offlineAllowed=location.hostname==='127.0.0.1'||location.hostname===import.meta.env.VITE_EYE_PUBLIC_HOST
if(offlineAllowed&&import.meta.env.PROD&&'serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>console.warn('Offline cache unavailable'))
