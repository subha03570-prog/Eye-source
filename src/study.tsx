import {ImpedanceLab} from './impedance'
import {AmplifierLab,AmplifierLinks,amplifierOriginal,amplifierLanguage} from './amplifier'
import {GrammarGuide,AgreementLab,grammarNotes} from './grammar-lab'
import {ThermoLab} from './thermo-lab'
import {SeparationLab,AnalysisGuide,analysisNotes} from './analysis-lab'
import {CivicLab,CivicGuide,civicSources,civicNotes} from './constitution'
import {EigenLab} from './eigen'
import {GraphicsGuide,graphicsSources,TiltedSheet} from './graphics'
import {EnglishGuide,englishSources,englishNote} from './english'
import {LabReadings,labSources,sectionReadings,languageReading,CalculusLinks} from './integral-review'
import selectedReadings from "../content/lesson-readings.json"
const readingLists:Record<string,{url:string,title:string}[]>=selectedReadings
import {Fragment,useState} from 'react'
import {ArrowLeft,ArrowRight,Check,Plus,Printer,BookOpen,ExternalLink,Search,RotateCcw,ChevronRight,Languages,SlidersHorizontal} from 'lucide-react'
import katex from 'katex'
import 'katex/dist/katex.min.css'
import {type Ctx,courseFor,unitFor,track,weak,due,groupCourses} from './model'
import {downloadLesson,furtherExamples} from './lesson-pack'
import {topicPractice} from './topics'
import {Bridge,formula} from './bridge'
import {glossary} from './resources'
import {RecordSheet} from './record-sheet'
import {retrieve} from './retrieval'
import {SpringLab} from './spring'
import {Block} from './block'
import {VisualCheck,checks} from './visual-checks'
import {Mistakes} from './mistakes'
import {Symbols} from './symbols'
import {Optics} from './optics'
import {EngineeringFigures} from './engineering-figures'
import {DesignFigures} from './design-figures'
import {LabFigures} from './lab-figures'
import studyHints from '../content/science-notes.json'
import {ScienceLab} from './science-lab'
import {ReadingSupport} from './reading-support'
import type {LanguageNote} from './model'

const notes:Record<string,string[]>=studyHints

function Support({id,note,preference,links}:{id:string,note:LanguageNote,preference:string,links?:Record<string,string>}){
 const readings=readingLists[id]??[...new Set(note.sources.map(url=>englishNote(id,amplifierLanguage(id,languageReading(id,links?.[new URL(url.split('#')[0]).href]||url)))))].map((url,i)=>({url,title:new URL(url).hostname+' ('+(i+1)+')'}))
 const [code,pick]=useState<'bn'|'hi'>(preference==='Hindi'?'hi':'bn')
 return <details className="example" open={preference!=='English'}>
 <summary><Languages size={18}/> Language notes · <span lang="bn">বাংলা</span> / <span lang="hi">हिन्दी</span></summary>
 <div className="stack">
 <div className="row wrap">{(['bn','hi'] as const).map(lang=><button key={lang} className={code===lang?'primary':'secondary'} aria-pressed={lang===code} onClick={()=>pick(lang)}>{lang==='hi'?'Hindi':'Bengali'}</button>)}</div>
 <div lang={code} style={{fontSize:'1.13rem',lineHeight:1.85}}>{note[code]}</div>
 <div>{note.terms.map(([en,bn,hi])=><div key={en} className="term"><b>{en}</b> · <span lang={code}>{code==='hi'?hi:bn}</span></div>)}</div>
 <small>Some readings are in English. Each link covers part of the topic.</small><small>Concept summary · {note.reviewed?'Separate language check recorded':'Draft awaiting a separate language check'}</small>
 <div className="row wrap">{grammarNotes(id,analysisNotes(id,civicNotes(id,readings))).map(({url,title})=><a href={url} target="_blank" rel="noreferrer" key={url}>{title}</a>)}</div>
 </div></details>
}
export function Text({s}:{s:string}){
 return <span className="rich">{String(s||'').split(/(\$[^$\n]+\$)/g).map((v,i)=>i%2?<span key={i} dangerouslySetInnerHTML={{__html:katex.renderToString(v.slice(1,-1),{throwOnError:false,trust:false,maxSize:12,maxExpand:400})}}/>:<Fragment key={i}>{v}</Fragment>)}</span>
}
function Diagram({id}:{id:string}){
 const [v,set]=useState(3)
 const val=(n:number)=>Math.round(n*100)/100
 const graph=id==='M1',projection=/^G[3-9]$/.test(id),wave=['P1','E3'].includes(id),dc=id==='E2',amp=id==='E6'
 if(!graph&&!projection&&!wave&&!dc&&!amp)return null
 const data=graph?['Tangent to y = x²','x','Slope = 2x = '+v*2]:projection?['Orthographic views','Depth (cm)','The front stays 6 × 4 cm. The side is '+v+' × 4 cm.']:wave?['Sinusoidal signal','Frequency (Hz)','Period = 1/f = '+val(1/v)+' s']:dc?['Ohm’s law','Resistance (Ω)','Current = 12 / '+v+' = '+val(12/v)+' A']:['Ideal inverting amplifier','Feedback R (kΩ)','For 1 kΩ input resistance, gain = −'+v+' (linear operation).']
 const path=Array.from({length:301},(_,i)=>[32+i*1.24,graph?166-(i/30)**2*1.4:92-Math.sin(i/300*v*2*Math.PI)*61].join(',')).join(' ')
 return <div className="demo stack"><div className="row"><SlidersHorizontal size={18}/><b>{data[0]}</b></div>
 <svg role="img" aria-label={data[0]} viewBox="0 0 430 200" width="100%" height="190" fill="none" stroke="currentColor" strokeWidth={2}>
 {graph||wave?<><path d={'M32 12V166H410 M32 '+(graph?166:92)+'H410'} strokeWidth="1"/><polyline points={path} stroke="#7059ed" strokeWidth="3"/>
 {graph?<><path d={'M32 '+(166+v*v*1.4)+'L404 '+(166-1.4*(20*v-v*v))} stroke="#dc682e"/><circle cx={32+v*37.2} cy={166-v*v*1.4} r={5} fill="#dc682e"/></>:null}
 <text x={39} y={185}>0</text><text x={356} y={185}>{graph?'10   x':'1 s'}</text></>:projection?<><path d={'M30 80H126V144H30Z M30 80l'+v*5+' -'+v*5+'h96v64L126 144M126 80l'+v*5+' -'+v*5} fill="#9587ef" fillOpacity=".25"/><rect x="184" y="96" width="72" height="48" fill="#8675ea" fillOpacity=".45"/><rect x="284" y="96" width={v*12} height="48" fill="#f9b971" fillOpacity=".55"/><text x="30" y="174">Sketch</text><text x="193" y="174">Front</text><text x="284" y="174">Left side</text></>:dc?<><path d="M77 87V48H150L160 36 180 60 200 36 220 60 240 36 260 60 280 48H354V151H77V111 M52 87H102M65 111H89"/><text x="10" y="104">12 V</text><text x="186" y="22">{v} Ω</text><text x="173" y="135">← {val(12/v)} A</text></>:<>
 <path d="M40 100H75V90H130V110H75V100M130 100H200M200 65V161L285 113Z M285 113H382 M159 100V40H205V30H260V50H205V40 M260 40H322V113 M200 135H175V171 M160 171H190M165 178H185M170 185H180"/><text x="210" y="99">−</text><text x="210" y="140">+</text><text x="73" y="78">1 kΩ</text><text x="214" y="22">{v} kΩ</text><text x="12" y="104">In</text><text x="389" y="118">Out</text></>}
 </svg><label>{data[1]} · {v}<input type="range" min={1} max={10} value={v} onChange={e=>set(+e.target.value)}/></label><b>{data[2]}</b>{projection&&<small>First-angle arrangement. The left-side view goes to the right of the front. Both flat views use the same scale and start on the same baseline. The object sketch is schematic.</small>}{dc&&<small>The long battery plate is positive. Conventional current moves right through the resistor and left along the return wire.</small>}</div>
}
export function Terms({lang,lib,group,go}:{lang:string}&Pick<Ctx,'lib'|'go'>&{group:string}){
 const [search,query]=useState('')
 const terms=Object.entries(lib.languages||{}).flatMap(([id,note])=>note.reviewed&&courseFor(id)?.group.includes(group)?note.terms.map(([en,bn,hi])=>({en,bn,hi,id})):[])
 const items=terms.filter(t=>[t.en,t.bn,t.hi].some(s=>s.toLowerCase().includes(search.trim().toLowerCase()))).sort((a,b)=>a.en.localeCompare(b.en))
 return <details className="box padded"><summary><Languages size={19}/> Terminology · {lang}</summary>
 <p>Search the checked language notes for Group {group}. Select a lesson to see the term in context and follow its sources.</p>
 <label>Find a term<input type="search" value={search} onChange={e=>query(e.target.value)}/></label>
 <small role="status">{items.length} matching entries</small>
 {items.map(({en,bn,hi,id},i)=><div key={id+en+i} className="term"><b>{en}</b> · <span lang="bn">{bn}</span> · <span lang="hi">{hi}</span>
 <small>{glossary.find(x=>x[0]===en)?.[3]}</small>
 <button className="textbtn" onClick={()=>go('learn/'+id)}>{unitFor(id)?.title}</button></div>)}</details>
}
export function Study({id,p,lib,go,change,uid}:Ctx&{id:string}){
 const l=lib.lessons.find(x=>x.id===id),c=courseFor(id),u=unitFor(id)
 if(!l||!u||!c?.group.includes(p.group))return <div className="box padded">This lesson is outside the current library. <button className="textbtn" onClick={()=>go('syllabus')}>View syllabus</button></div>
 const n=c.units.findIndex(x=>x.id===id),next=c.units[n+1]
 return <div className="stack reading"><div className="between wrap no-print"><button className="textbtn" onClick={()=>go('syllabus/'+track(id))}><ArrowLeft size={16}/>{c.name}</button><button className="secondary" onClick={()=>downloadLesson(id,lib)}>Download notes</button><button className="secondary" onClick={()=>window.print()}><Printer size={16}/>Print / save PDF</button></div>
 <article key={id} className="box padded stack"><div className="tag">{c.code} · {c.kind} {n+1} · {lib.reviewed.includes(l.id)?'Checked':'Draft'}</div>
 <h1>{l.title}</h1><details><summary>In the syllabus</summary><ol>{u.topics.map((t,i)=><li key={t}>{t}{notes[id]?.[i]&&<p data-hint><small>{notes[id][i]}</small></p>}<div className="row wrap">{lib.topics?.[id]?.[i].map(n=><button className="textbtn" key={n} onClick={()=>{const heading=document.getElementById('lesson-'+n);heading?.focus({preventScroll:true});heading?.scrollIntoView({block:'center'})}}>§{n} · {l.sections[n-1].title}</button>)}{topicPractice(id+'.'+(i+1),p.group)&&<button data-topic={id+'.'+(i+1)} className="soft" onClick={()=>go('practice/'+id+'.'+(i+1))}>Practice topic {i+1}<ArrowRight size={15}/></button>}</div></li>)}</ol></details>
 {lib.languages?.[id]&&<Support id={id} links={lib.crossLinks} key={id+p.lang} note={lib.languages[id]} preference={p.lang}/>}
 {lib.background?.[id]&&<small>Before you start · {lib.background[id]}</small>}
 <Symbols key={id} id={id} lib={lib}/>
 <Bridge id={id}/>{id==='P1'&&<SpringLab/>}{id==='P2'?<Optics key={uid} uid={uid}/>:<Diagram id={l.id} key={l.id}/>}
 <ScienceLab key={l.id+"-lab"} id={l.id}/><EngineeringFigures key={l.id+"-engineering"} id={l.id}/><DesignFigures key={l.id+"-design"} id={l.id}/><LabFigures key={l.id+"-practical"} id={l.id}/>
 {(id==='G9'||id==='G12')&&<Block key={id}/>}
 {Object.keys(checks).filter(s=>s.split('.')[0]===id).map(skill=><VisualCheck key={skill} skill={skill}/>)}
 <RecordSheet id={id} title={l.title} viva={lib.questions.find(q=>q.lesson===id&&q.category==='viva')}/>
 {l.sections.map((s,i)=><section className="stack lesson" key={i}><h2 tabIndex={-1} id={'lesson-'+(i+1)}>{i+1}. {s.title}</h2><Text s={s.text}/><ReadingSupport id={id} section={i+1}/><CivicLab id={id} section={i+1}/>{id==='A1'&&i===1&&<AgreementLab/>}{id==='C2'&&<ThermoLab section={i+1}/>}{id==='C5'&&i===2&&<SeparationLab/>}{id==='M4'&&i===2&&<EigenLab/>}{id==='G4'&&i===0&&<TiltedSheet/>}{id==='E3'&&i===1&&<ImpedanceLab/>}{((id==='E6'&&i===5)||(id==='EL12'&&i===0))&&<AmplifierLab/>}
 {s.examples.map((e,j)=><div key={j} data-worked="true" className="example stack"><div className="label">Worked example {i+1}.{j+1}</div><b><Text s={e.q}/></b><Text s={e.a}/></div>)}
 {furtherExamples(id,i).length>0&&<details data-further><summary>More worked examples · {furtherExamples(id,i).length}</summary><div className="stack">{furtherExamples(id,i).map(([q,a],j)=><div data-supplement className="example stack" key={q}><div className="label">Worked example {i+1}.{s.examples.length+j+1}</div><b>{q}</b><p>{a}</p></div>)}</div></details>}
 {s.tip&&<div className="tip"><strong>Keep in mind</strong><br/><Text s={s.tip}/></div>}</section>)}
 <div className="revision"><b>Quick revision</b><p><Text s={l.revision}/></p></div>
 <details><summary>Sources and further reading</summary>{id==='A1'&&l.sections.map((s,i)=><div key={i}><b>{s.title}</b><GrammarGuide id={id} section={i+1}/></div>)}{(id==='C2'||id==='C5')&&l.sections.map((s,i)=><div key={i}><b>{s.title}</b><AnalysisGuide id={id} section={i+1}/></div>)}<CivicGuide id={id}/><GraphicsGuide id={id} lesson/><EnglishGuide id={id} lesson/><LabReadings id={id}/><AmplifierLinks id={id}/><CalculusLinks id={id} lesson/><small>Related readings are included when a primary source was unavailable.</small>{[...new Set(amplifierOriginal(id,sectionReadings(id,labSources(id,graphicsSources(id,englishSources(id,civicSources(id,id==='A1'||id==='C2'||id==='C5'?[]:l.sources)))))).filter(x=>/^https?:\/\//.test(x)).map(url=>lib.crossLinks?.[new URL(url.split('#')[0]).href]||url))].map((url,i)=><a href={url} key={i} target="_blank" rel="noopener noreferrer" className="source"><ExternalLink size={14}/>{url}</a>)}</details>
 <div className="row wrap no-print">{['V1','S1'].includes(id)&&<button className="primary" onClick={()=>go('practice/'+id)}>Practice activities</button>}<button className="secondary" onClick={()=>change({read:{...p.read,[id]:p.read[id]?0:p.day}})}>{p.read[id]?<Check size={16}/>:<BookOpen size={16}/>}{p.read[id]?'Read · undo':'Mark as read'}</button>
 {lib.questions.some(q=>q.lesson===id)&&<button className="primary" onClick={()=>go('practice/'+id)}>Practice problems <ArrowRight size={16}/></button>}
 {lib.questions.some(q=>q.lesson===id)&&<button className="secondary" onClick={()=>go('exams/quiz-'+id)}>Chapter quiz</button>}
 {next&&lib.lessons.find(x=>x.id===next.id)&&<button className="textbtn" onClick={()=>go('learn/'+next.id)}>Next lesson <ChevronRight size={15}/></button>}</div>
 </article><Terms key={p.group} lang={p.lang} group={p.group} lib={lib} go={go}/></div>
}
export function Revision({p,go,lib,uid}:Ctx){
 const [filter,select]=useState('')
 const review=Array.from(new Set([...weak(p),...due(p)]))
 return <div className="stack"><div className="between wrap"><h1>Revision</h1><button className="secondary" onClick={()=>print()}><Printer size={17}/>Print / save PDF</button></div>
 <div className="no-print"><Mistakes key={uid} {...{p,go,lib,uid}}/></div>
 <div className="box padded no-print"><h2>Revisit today</h2><p>Wrong answers return here. Completed lessons come back after 1, 3, 7 and 14 study days.</p>
 {review.length?review.map(id=><button className="line" key={id} onClick={()=>go('practice/'+id)}><RotateCcw size={16}/><span>{unitFor(id)?.title}</span><ArrowRight size={17}/></button>):<small>Nothing due yet.</small>}</div>
 <Terms key={p.group} lang={p.lang} group={p.group} lib={lib} go={go}/><div className="between wrap"><h2>Revision sheets</h2><select className="compact" aria-label="Select course" value={filter} onChange={e=>select(e.target.value)}><option value="">All subjects</option>{groupCourses(p.group).map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
 {groupCourses(p.group).filter(c=>formula[c.id]&&(!filter||c.id===filter)).map(c=><div className="box padded stack" key={c.id}><h3>{c.name} · Formulas</h3>{formula[c.id].map(s=><Text key={s} s={s}/>)}</div>)}
 {lib.lessons.filter(l=>courseFor(l.id)?.group.includes(p.group)&&(!filter||courseFor(l.id).id===filter)).map(l=><div key={l.id} className="box padded stack"><span className="tag">{courseFor(l.id).name}</span><h3>{l.title}</h3><Text s={l.revision}/><button className="textbtn" onClick={()=>go('learn/'+l.id)}>Read lesson <ArrowRight size={15}/></button></div>)}</div>
}
export function Ask({lib,p,go}:Ctx){
 const [query,set]=useState(''),[answer,submit]=useState('')
 const {rows,found}=retrieve(lib,p.group,answer)
 return <div className="reading stack"><h1>Ask Eye</h1><p>Search checked notes, solved practice questions and syllabus facts. You can also search for an exact Bengali or Hindi glossary term. Your question stays on this device.</p>
 <form className="box padded stack" onSubmit={e=>{e.preventDefault();submit(query.trim())}}><textarea required aria-label="Your question" value={query} placeholder="What does a derivative measure?" onChange={e=>set(e.target.value)}/><button className="primary"><Search size={17}/>Find an explanation</button></form>
 {answer?<><h2>Results for “{answer}”</h2>{found.length===0?<div className="note">I don’t have a checked answer for that question. Try a more specific term or search the lesson library.</div>:found.map(({c})=><div className="box padded stack" key={c.title}>{'practice' in c&&<small>Related solved question · {String(c.practice)}</small>}<h3><Text s={c.title}/></h3><div lang={'lang' in c?String(c.lang):'en'}><Text s={c.body}/></div><div className="row wrap"><button className="textbtn" onClick={()=>go('learn/'+c.lesson)}>Related lesson <ArrowRight size={16}/></button>{(c.ref||!('practice' in c))&&<a href={(c.ref&&lib.crossLinks?.[new URL(c.ref.split('#')[0]).href])||c.ref||'https://makautexam.net/aicte_details/Syllabusnep/sem126.pdf'} target="_blank" rel="noreferrer">Source <ExternalLink size={14}/></a>}</div></div>)}</>:<div className="box padded"><h2>Try a question</h2>{rows.slice(0,6).map(c=><button className="line" key={c.title} onClick={()=>{set(c.title);submit(c.title)}}>{c.title}<ChevronRight size={17}/></button>)}</div>}</div>
}
