import readings from '../content/english-methods.json'
import type {Paper} from './model'

const links:Record<string,{url:string,title:string}>=readings.refs
const lessons:Record<string,string[]>=readings.lessons
const items:Record<string,{sections:string[],check:string}>=readings.items

export const hasEnglishGuide=(id:string)=>Object.hasOwn(items,id)
export function englishSources(id:string,sources:string[]){
 return Object.hasOwn(lessons,id)?sources.filter(u=>u!==readings.original):sources
}
export function englishNote(id:string,url:string){
 return id==='A3'&&url===readings.original?links[readings.language.A3].url:url
}

export function EnglishGuide({id,lesson=false}:{id:string,lesson?:boolean}){
 const entry=hasEnglishGuide(id)?items[id]:undefined
 const sections=lesson&&Object.hasOwn(lessons,id)?lessons[id]:entry?.sections
 if(!sections)return null
 return <div className="integral-review" data-english={id}>
  <b>{lesson?'Reading guide':'How to check your answer'}</b>
  {entry&&<p>{entry.check}</p>}
  {sections.map(k=><a key={k} className="source" href={links[k].url} target="_blank" rel="noreferrer">{links[k].title}</a>)}
  <small>PDF page numbers count from the cover.</small>
 </div>
}

// Only reuse the passage students can already read in this attempt.
// Keep the comprehension questions, hints and answers out of this panel.
export function EnglishCase({paper,index}:{paper:Paper,index:number}){
 if(paper.course!=='A'||!paper.id.startsWith('hum-A-mock-')||![14,15].includes(index))return null
 const source=paper.questions[13]
 if(!source||source.id!==paper.id+'-14')return null
 const parts=source.q.split(/\r?\n\r?\n/)
 if(parts.length!==3||!parts[1].trim()||!parts[2].startsWith('1.'))return null
 return <details className="tip" data-case={source.id}>
  <summary>Read the case from Question 14</summary>
  <p>{parts[1]}</p>
 </details>
}
