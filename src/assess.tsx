import {GrammarGuide,hasGrammar} from './grammar-lab'
import {AnalysisGuide,hasAnalysis} from './analysis-lab'
import {CivicGuide,hasCivicAnswer} from './constitution'
import {GraphicsGuide,hasGraphicsGuide} from './graphics'
import {EnglishGuide,EnglishCase,hasEnglishGuide} from './english'
import {AmplifierLinks,hasAmplifierLinks} from './amplifier'
import {IntegralReview,hasIntegralReview,labReading,hasSections,CalculusLinks} from './integral-review'
import {useState,useEffect, useRef} from 'react'
import {ArrowRight,ArrowLeft,Clock3,Lightbulb,BookOpen,CheckCircle2,ChevronRight,NotebookPen,Timer,Send,PenLine} from 'lucide-react'
import {type Ctx,quiz,type Q,type Paper,type Attempt,grade,practiceScore,courseFor,unitFor,tracks,diagnostic,groupCourses,courses,track,weak} from './model'
import {Text} from './study'
import selectedAnswers from '../content/answer-readings.json'
const answerReadings:Record<string,string>=selectedAnswers
import {activityTasks,topicPractice} from './topics'
import brief from '../content/short-explanations.json'
const oneMark:Record<string,string>=brief
import {WrittenCheck} from './written-checks'
import {VisualCheck} from './visual-checks'
import {SaveCorrection} from './mistakes'
import {saveExam} from './db'
function Response({q,value,update}:{q:Q,value:string,update:(s:string)=>void}){
 return q.choices?.length?<div className="stack">{q.choices.map((c,i)=><button key={i} aria-pressed={value===String(i)} className={'pick '+(value===String(i)?'chosen':'')} onClick={()=>update(String(i))}><b>{'ABCDEFG'[i]}</b><Text s={c}/></button>)}</div>:q.value!=null?<label>Numerical answer<input inputMode="text" value={value} placeholder="Enter a number or fraction, without units" onChange={e=>update(e.target.value)}/></label>:<label>Your answer<textarea rows={5} value={value} placeholder="Work through the problem in your own words" onChange={e=>update(e.target.value)}/></label>
}
function Feedback({q,value,mark,onMark,source,extra,alternate}:{extra?:string,alternate?:string,source?:string,q:Q,value:string,mark?:number,onMark:(n:number)=>void}){
 const curated=answerReadings[q.id]||labReading(q.id)
 if(curated){source=curated;alternate=undefined}
 if(hasGrammar(q.id)||hasAnalysis(q.id)||hasCivicAnswer(q.id)||hasGraphicsGuide(q.id)||hasEnglishGuide(q.id)||hasSections(q.id)||hasAmplifierLinks(q.id)){source=undefined;alternate=undefined}
 const auto=grade(q,value)
 return <div className="stack">
 <div className="tip"><strong>Your answer</strong><p>{(q.choices?.[Number(value)]&&value!==''?q.choices[Number(value)]:value)||'Skipped'}</p></div>
 <div className="example stack"><strong>{auto===q.marks?'Correct':auto===0?'Check your result':'Compare your reasoning'}</strong>{extra&&<Text s={extra}/>}<Text s={q.a}/>{oneMark[q.id]&&<div className="tip"><b>Why this earns the mark</b><p>{oneMark[q.id]}</p><small>One mark for the correct response. For written answers, accept equivalent wording or notation with the requested units. No partial marks on this item.</small></div>}{hasIntegralReview(q.id)?<IntegralReview key={q.id} id={q.id}/>:<><small>Marking guide · {q.rubric}</small><GrammarGuide id={q.id}/><AnalysisGuide id={q.id}/><CivicGuide id={q.id}/><GraphicsGuide id={q.id}/><EnglishGuide id={q.id}/><CalculusLinks id={q.id}/><AmplifierLinks id={q.id}/>{source&&!alternate&&<a href={source} target="_blank" rel="noreferrer">Study reference · {new URL(source).hostname}</a>}{alternate&&<a href={alternate} target="_blank" rel="noreferrer">Further reading · {new URL(alternate).hostname}</a>}</>}</div>
 {auto===undefined&&value!==''?<label>Self-assess with the rubric. No automatic verdict is available.<select value={mark??''} onChange={e=>onMark(+e.target.value)}><option value="" disabled>Choose a score</option>{Array.from({length:q.marks+1},(_,i)=><option value={i} key={i}>{i} / {q.marks}</option>)}</select></label>:<b>{q.value!=null&&q.marks>1?'Numerical result only · ':'Score · '}{mark??0} / {q.marks}</b>}</div>
}
export function Practice({p,lib,go,change,diag,id,uid}:Ctx&{diag:boolean,id:string}){
 const [idx,next]=useState(0),[value,update]=useState(''),[show,reveal]=useState(false),[hint,tip]=useState(false),[filter,setFilter]=useState(''),[level,select]=useState(''),[summary,finish]=useState(false),[work,write]=useState('')
 const topic=topicPractice(id,p.group)
 const [missed]=useState(()=>new Set(Object.keys(p.scores).filter(key=>p.scores[key].got<p.scores[key].total)))
 if(topic?.activity||['S1','V1'].includes(id)){
 const unit=topic?.id||id
 const sections=topic?[]:lib.lessons.find(l=>l.id===unit)?.sections.slice(-2)||[]
 const tasks=topic?.activity?[topic.activity]:activityTasks(unit)
 return <div className="stack"><button className="textbtn" onClick={()=>go('learn/'+unit)}><ArrowLeft size={16}/>Back to lesson</button><h1>{courseFor(unit).name} · Practice</h1>
 {topic&&<p>{topic.title}</p>}<p>Write your response first. These activities use fictional examples and carry no official credit.</p>
 {tasks.map(t=><div key={t.task} className="box padded stack"><h2>{t.task}</h2><textarea aria-label="Draft your response" placeholder="Temporary working. Copy to the notebook to keep it."/><details><summary>Compare with an example</summary><p>{t.example}</p><p><strong>Check your answer</strong> · {t.check}</p></details></div>)}
 {sections.map(s=><div className="box padded stack" key={s.title}><h2>{s.title}</h2><Text s={s.text}/>{s.examples.map(e=><details key={e.q}><summary>{e.q}</summary><p>{e.a}</p></details>)}<div className="tip">{s.tip}</div></div>)}<button className="primary" onClick={()=>go('notebook')}>Write in notebook</button></div>}
 const questions=lib.questions.filter(q=>courseFor(q.lesson)?.group.includes(p.group))
 const retry=id.startsWith('retry-')?questions.find(q=>q.id===id.slice(6)):undefined
 const all=diag?diagnostic.filter(q=>courseFor(q.lesson)?.group.includes(p.group)) :retry?[retry]:questions.filter(q=>(topic?topic.ids.includes(q.id):q.lesson===id||q.category===id||id==='all'||id==='mistakes'&&missed.has(q.id))&&(!level||q.level===level))
 const q=all[idx]
 const move=(i:number)=>{next(i);update('');reveal(false);tip(false);write('');window.scrollTo(0,0)}
 const record=(n:number)=>change({scores:{...p.scores,[q.id]:practiceScore(q,n,p.scores[q.id])}})
 const tried=all.filter(q=>p.scores[q.id])
 if(!diag&&!id)return <div className="stack"><div className="heading"><div><h1>Practice problems</h1><p>{questions.length} available · Group {p.group} · Practice bank</p></div><button className="primary" onClick={()=>go('diagnostic')}>Diagnostic <ArrowRight size={16}/></button></div>
 <div className="row wrap">{['all','viva','lab','mistakes'].map((k,i)=><button className="secondary" key={k} onClick={()=>go('practice/'+k)}>{['All questions','Viva','Lab preparation','Mistakes'][i]}</button>)}</div>
 <select aria-label="Practice subject" value={filter} onChange={e=>setFilter(e.target.value)}><option value="">All subjects</option>{tracks(p.group).map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select>
 {tracks(p.group).filter(c=>!filter||filter===c.id).map(c=>{const units=c.units.filter(u=>questions.some(q=>q.lesson===u.id));return units.length?<div key={c.id} className="box padded"><h2>{c.name}</h2>{units.map(u=><button className="line" key={u.id} onClick={()=>go('practice/'+u.id)}><span className="grow">{u.title}</span><small>{questions.filter(q=>q.lesson===u.id).length} questions</small><ChevronRight size={17}/></button>)}</div>:null})}</div>
 return <div className="reading stack"><div className="between wrap"><button className="textbtn" onClick={()=>go('practice')}><ArrowLeft size={17}/>Practice</button>{!diag&&!retry&&<select aria-label="Difficulty" className="compact" value={level} onChange={e=>{select(e.target.value);move(0);finish(false)}}><option value="">All levels</option>{['Easy','Medium','Hard'].map(l=><option key={l}>{l}</option>)}</select>}</div>
 <h1>{diag?'Starting diagnostic':unitFor(retry?.lesson||topic?.id||id)?.title||'Mixed practice'}</h1>
 {topic&&<div className="stack"><p>{topic.title}</p><button className="textbtn" onClick={()=>go('learn/'+topic.id)}>Back to lesson</button></div>}
 {diag&&<p>Find what needs revision. This check does not count towards your university marks.</p>}
 {summary?<div className="box padded stack"><h2>{tried.filter(t=>p.scores[t.id].got===t.marks).length} correct out of {all.length}</h2><p>{tried.length} answers scored. Follow these lessons to revisit mistakes.</p>{weak(p).map(uid=><button className="line" key={uid} onClick={()=>go('learn/'+uid)}>{unitFor(uid)?.title}<ArrowRight size={17}/></button>)}<button className="primary" onClick={()=>{if(diag)change({done:{...p.done,[p.group+'-1-0']:Date.now()}});go('plan')}}>Return to study plan</button></div>:!q?<div className="note">There are no matching questions right now. Try another section or difficulty.</div>:<div className="box padded stack">
 <div className="between"><div className="tag">{idx+1} / {all.length} · {q.level}</div><small>{q.marks} {q.marks===1?'mark':'marks'}</small></div>
 <small>Background · {q.background||lib.background?.[q.lesson]||unitFor(q.lesson)?.title} · {lib.reviewed.includes(q.id)?'Checked':'Draft'}</small><h2><Text s={q.q}/></h2>
 {!show&&<Response {...{q,value,update}}/>}
 {!diag&&<details><summary><NotebookPen size={17}/>Rough work</summary><textarea aria-label="Rough work" rows={5} value={work} onChange={e=>write(e.target.value)}/></details>}
 {!show?<><div className="row wrap"><button className="primary" onClick={()=>{const n=grade(q,value);if(n!==undefined||!value.trim())record(n??0);reveal(true)}}>{value.trim()?'Check answer':'Skip & see solution'}</button><button className="secondary" onClick={()=>tip(!hint)}><Lightbulb size={17}/>{hint?'Hide hint':'Get a hint'}</button></div>{hint&&<div className="tip"><Text s={q.hint}/></div>}</>:<><Feedback q={q} source={lib.notes?.[q.id]} extra={lib.guidance?.[q.id]} alternate={lib.notes?.[q.id]?lib.crossLinks?.[new URL(lib.notes[q.id].split('#')[0]).href]:undefined} value={value} mark={p.scores[q.id]?.got} onMark={record}/><SaveCorrection key={uid+q.id} {...{q,uid,p}}/><div className="row wrap"><button className="primary" onClick={()=>idx+1<all.length?move(idx+1):finish(true)}>{idx+1<all.length?'Next question':'View results'}<ArrowRight size={16}/></button><button className="secondary" onClick={()=>move(idx)}>Try again</button><button className="textbtn" onClick={()=>go('learn/'+q.lesson)}>Study lesson</button></div></>}
 {!diag&&<div className="between"><button className="textbtn" disabled={idx===0} onClick={()=>move(idx-1)}>Previous</button><select className="compact" aria-label="Jump to question" value={idx} onChange={e=>move(+e.target.value)}>{all.map((item,j)=><option key={item.id} value={j}>Question {j+1}</option>)}</select></div>}
 </div>}
 {topic&&<><VisualCheck skill={id} key={id}/><WrittenCheck skill={id}/></>}</div>
}
function Timed({p,lib,go,change,paper,start,uid}:{paper:Paper,start:Attempt}&Ctx){
 const qs=paper.questions, [state,set]=useState(start),[time,tick]=useState(Date.now())
 const a=state, q=qs[a.index],left=Math.max(0,Math.ceil((a.until-time)/1000)),finished=!!a.submitted
 const latest=useRef(a);latest.current=a
 const edit=(patch:Partial<Attempt>,complete=false)=>{
 const updated={...latest.current,...patch}
 const scores={...p.scores}
 if(complete){updated.submitted=Date.now();updated.marks={};qs.forEach((x,i)=>{const s=updated.answers[i]||'',n=s.trim()?grade(x,s):0;if(n!==undefined)updated.marks[i]=n})}
 if(updated.submitted)for(const [k,got] of Object.entries(updated.marks)){const item=qs[Number(k)];scores[item.id]={got,total:item.marks,lesson:item.lesson,stamp:Date.now()}}
 saveExam(uid,updated,p.updated);latest.current=updated;set(updated);change({exams:{...p.exams,[paper.id]:updated},scores})
 }
 useEffect(()=>{if(!finished){const interval=setInterval(()=>tick(Date.now()),500);return()=>clearInterval(interval)}},[finished])
 useEffect(()=>{if(!finished&&!left)edit({},true)},[left,finished])
 const answered=Object.values(a.answers).filter(x=>x.trim()).length
 return <div className="stack reading"><div className="between wrap"><h2>{courses.find(c=>c.id===paper.course)?.name}</h2>{finished?<button className="secondary" onClick={()=>go('exams')}>All examinations</button>:<b className="row"><Timer size={19}/>{Math.floor(left/3600)}:{String(Math.floor(left/60)%60).padStart(2,'0')}:{String(left%60).padStart(2,'0')}</b>}</div>
 <div className="box padded stack">{finished?<><h2>{Object.values(a.marks).reduce((s,n)=>s+n,0)} / {qs.reduce((s,t)=>s+t.marks,0)} marks recorded</h2><p>{qs.length-Object.keys(a.marks).length} responses await self-assessment. Review each answer against its rubric. This practice result is unofficial.</p></>:<p>Autosaved here · {answered} of {qs.length} answered · Solutions appear after submission.</p>}
 <div className="numbers">{qs.map((x,i)=><button aria-label={'Question '+(i+1)} key={x.id} className={a.index===i?'chosen':finished?(a.marks[i]===x.marks?'finished':'needs'):a.answers[i]?'finished':''} onClick={()=>edit({index:i})}>{i+1}</button>)}</div>
 <div className="tag">{qs.length===16?'Group '+(a.index<10?'A':a.index<13?'B':'C')+' · ':''}Question {a.index+1} · {q.marks} marks</div>
 <h3><Text s={q.q}/></h3>
 <EnglishCase key={q.id} paper={paper} index={a.index}/>
 {finished?<><Feedback q={q} source={lib.notes?.[q.id]} extra={lib.guidance?.[q.id]} alternate={lib.notes?.[q.id]?lib.crossLinks?.[new URL(lib.notes[q.id].split('#')[0]).href]:undefined} value={a.answers[a.index]||''} mark={a.marks[a.index]} onMark={n=>edit({marks:{...a.marks,[a.index]:n}})}/><SaveCorrection key={uid+q.id} {...{q,uid,p}}/><button className="textbtn" onClick={()=>go('learn/'+q.lesson)}>Revise {unitFor(q.lesson)?.title}</button></>:<Response q={q} value={a.answers[a.index]||''} update={s=>{if(a.until>Date.now())edit({answers:{...a.answers,[a.index]:s}})}}/>}
 <div className="between wrap"><button className="secondary" disabled={!a.index} onClick={()=>edit({index:a.index-1})}>Previous</button><button className="primary" disabled={a.index===qs.length-1} onClick={()=>edit({index:a.index+1})}>Next <ArrowRight size={17}/></button></div>
 {!finished&&<button className="textbtn" onClick={()=>{if(confirm('Submit now? '+(qs.length-answered)+' unanswered. Your answers will be locked.'))edit({},true)}}><Send size={16}/>Submit exam</button>}</div></div>
}
export function Exams(ctx:Ctx&{id:string}){
 const {id,p,lib,go,change}=ctx,cs=groupCourses(p.group),paper=lib.papers.find(t=>t.id===id&&cs.some(c=>c.id===t.course))||quiz(id,lib)
 const attempt=p.exams[id]
 if(paper&&attempt)return <Timed key={id} {...ctx} start={attempt} paper={paper}/>
 const start=(t:Paper)=>{const min=t.id.startsWith('quiz-')?15:['IC','IK'].includes(t.course)?45:180
 if(!confirm('Start a '+min+'-minute timed practice? The timer continues after closing. A retake replaces this attempt.'))return
 const now=Date.now();const attempt={id:t.id,index:0,started:now,until:now+min*60000,answers:{},marks:{}};saveExam(ctx.uid,attempt,p.updated);change({exams:{...p.exams,[t.id]:attempt}});go('exams/'+t.id)}
 if(paper?.id.startsWith('quiz-'))return <div className="box padded stack"><div className="tag">Chapter quiz · 15 minutes</div><h1>{unitFor(id.slice(5))?.title}</h1><p>{paper.questions.length} questions drawn from this lesson’s practice bank. Review your answers after submitting. The timer continues if you leave.</p><button className="primary" onClick={()=>start(paper)}>Start quiz</button></div>
 return <div className="stack"><h1>Examinations</h1><div className="note">Original practice papers · Provisional timing and structure. Theory uses 180 minutes with 10, 15 and 45 marks across three groups. Non-credit tests use 45 minutes for 25 marks. No official pass decision.</div>
 {Object.keys(p.exams).some(k=>k.startsWith('quiz-')&&courseFor(k.slice(5))?.group.includes(p.group))&&<details className="box padded"><summary>Chapter quiz results</summary>{Object.keys(p.exams).filter(k=>k.startsWith('quiz-')&&courseFor(k.slice(5))?.group.includes(p.group)).map(k=><div className="unit" key={k}><b>{unitFor(k.slice(5))?.title}</b><button className="textbtn" onClick={()=>go('exams/'+k)}>Review</button><button className="textbtn" onClick={()=>start(quiz(k,lib)!)}>Retake</button></div>)}</details>}
 {cs.filter(c=>['Theory','Mandatory'].includes(c.kind)).sort((a,b)=>+(b.id===id)-+(a.id===id)).map(c=>{const list=lib.papers.filter(t=>t.course===c.id);return <div key={c.id} className="box padded"><h2>{c.name}</h2>{!list.length&&<p>Full papers are in preparation. <button className="textbtn" onClick={()=>go('syllabus/'+c.id)}>Study modules</button></p>}{list.map((t,i)=><div className="unit" key={t.id}><div className="grow"><b>Paper {String(i+1).padStart(2,'0')}</b><small>{t.questions.length} questions · {t.questions.reduce((s,x)=>s+x.marks,0)} marks</small></div>{p.exams[t.id]&&<button className="textbtn" onClick={()=>go('exams/'+t.id)}>Review</button>}<button className="secondary" onClick={()=>start(t)}><Clock3 size={16}/>{p.exams[t.id]?'Retake':'Start exam'}</button></div>)}</div>})}</div>
}
