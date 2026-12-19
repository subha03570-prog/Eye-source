import calculus from '../content/calculus-walkthroughs.json'
import multivariable from '../content/multivariable-walkthroughs.json'
import integral from '../content/integral-walkthroughs.json'
import matrix from '../content/matrix-walkthroughs.json'
import optics from '../content/optics-walkthroughs.json'
import hints from '../content/science-notes.json'
import {type Library,unitFor} from './model'

const technical=import.meta.glob<string[][][]>('../content/extra/*.json',{eager:true,import:'default'})
const casesByLesson:Record<string,string[][][]>={M1:calculus,M2:multivariable,M3:integral,M4:matrix,P2:optics}
for(const [file,examples] of Object.entries(technical)){
 const id=file.split('/').pop()!.replace(/\.json$/,'')
 if(!/^[PCE][1-6]$/.test(id)||id in casesByLesson)throw new Error('Invalid supplementary lesson '+id)
 casesByLesson[id]=examples
}
export function furtherExamples(id:string,index:number){
 return casesByLesson[id]?.[index]||[]
}

export function lessonPack(id:string,lib:Library){
 const u=unitFor(id),l=lib.lessons.find(l=>l.id===id)
 if(!u||!l)return ''
 const contents=['Eye · MAKAUT Semester I · 2026–27',id+' · '+l.title,'Self-study notes · Formula source between $ marks uses TeX.','', 'Before you start',lib.background?.[id]||'','', 'Syllabus']
 const guide:Record<string,string[]>=hints
 for(const [i,t] of u.topics.entries()){
  contents.push((i+1)+'. '+t)
  if(guide[id]?.[i])contents.push(guide[id][i])
 }
 const language=lib.languages?.[id]
 if(language?.reviewed){
  contents.push('','বাংলা',language.bn,'','हिन्दी',language.hi,'','English · বাংলা · हिन्दी',...language.terms.map(row=>row.join(' · ')))
 }
 for(const [i,s] of l.sections.entries()){
  contents.push('',(i+1)+'. '+s.title,s.text)
  const cases=[...s.examples.map(ex=>[ex.q,ex.a]),...furtherExamples(id,i)]
  for(const [j,[q,a]] of cases.entries())contents.push('', 'Worked example '+(i+1)+'.'+(j+1),q,a)
  if(s.tip)contents.push('','Keep in mind',s.tip)
 }
 contents.push('','Quick revision',l.revision,'','Sources and related readings')
 for(const url of new Set([...l.sources,...(language?.reviewed?language.sources:[])])){
  const alt=lib.crossLinks?.[new URL(url.split('#')[0]).href]
  contents.push(alt?'Related reading · '+alt:url)
 }
 contents.push('','For diagrams and interactive controls, open the lesson in Eye. A worksheet uses illustrative values only. Follow your college’s requirements for supervised work and assessment.','')
 return contents.join('\n').replace(/\r?\n/g,'\r\n')
}
export function downloadLesson(id:string,lib:Library){
 const text=lessonPack(id,lib)
 if(!text)return
 const url=URL.createObjectURL(new Blob(['\uFEFF',text],{type:'text/plain;charset=utf-8'}))
 const a=document.createElement('a')
 a.href=url
 a.download='Eye-'+id+'-notes.txt'
 document.body.append(a)
 a.click()
 a.remove()
 setTimeout(()=>URL.revokeObjectURL(url),30000)
}
