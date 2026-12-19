import {useState} from 'react'
import mapping from '../content/grammar-methods.json'
const refs:Record<string,{url:string,title:string}>=mapping.refs
const items:Record<string,{sections:string[],feedback:string}>=mapping.items
export const hasGrammar=(id:string)=>Object.hasOwn(items,id)
export function grammarNotes(id:string,readings:{url:string,title:string}[]){
 return id==='A1'?mapping.language.map(k=>refs[k]):readings
}

export function GrammarGuide({id,section}:{id:string,section?:number}){
 const item=hasGrammar(id)?items[id]:undefined
 const list=id==='A1'&&section?mapping.sections[section-1]:item?.sections
 if(!list)return null
 const links=list.map(k=><a className="source" key={k} href={refs[k].url} target="_blank" rel="noreferrer">{refs[k].title}</a>)
 if(section)return <details className="integral-review" data-grammar-section={section}><summary>Explore the grammar</summary>{links}</details>
 return <div className="integral-review stack" data-grammar={id}>
  {item?.feedback&&<><b>Check your wording</b><p>{item.feedback}</p></>}
  <b>Grammar and usage</b>{links}
 </div>
}

export function AgreementLab(){
 const [plural,setPlural]=useState(false)
 const [many,setMany]=useState(true)
 const [past,setPast]=useState(false)
 const [choice,choose]=useState('')
 const [hidden,hide]=useState(false)
 const head=plural?'boxes':'box',object=many?'tools':'equipment'
 const options=past?['was','were']:['is','are']
 const verb=options[Number(plural)]
 const correct=choice===verb
 const toggle=(label:string,value:boolean,set:(v:boolean)=>void)=>
  <button type="button" className={value?'primary':'secondary'} aria-pressed={value}
   onClick={()=>{set(!value);choose('')}}>{label}</button>
 return <figure className="strip-figure stack" data-agreement>
  <figcaption><b>Which noun chooses the verb?</b>
   <p>Pick the missing word. Then change only the contents of the box. Does the verb change with them?</p>
  </figcaption>
  <div className="row wrap">
   {toggle('Several boxes',plural,setPlural)}
   {toggle('Tools inside',many,setMany)}
   {toggle('Past tense',past,setPast)}
  </div>
  <div style={{background:'var(--soft)',borderRadius:'0.8rem',padding:'1rem'}}>
   <div data-sentence="" style={{fontSize:'1.2rem',lineHeight:1.8}}>The <b style={{borderBottom:'3px solid var(--accent)'}}>{head}</b>{!hidden&&<span>{' of '+object}</span>}{' '}<b style={{borderBottom:'3px solid var(--accent)'}}>{correct?verb:'___'}</b> heavy.</div>
   <small>{hidden?'The short subject makes the agreement easier to see.':'The underlines connect the head noun and the verb.'}</small>
  </div>
  <div className="row wrap" role="group" aria-label="Choose the missing verb">
   {options.map(w=><button type="button" key={w} aria-pressed={choice===w} className={choice===w?'primary':'secondary'} onClick={()=>choose(w)}>{w}</button>)}
   <button type="button" className="secondary" onClick={()=>hide(!hidden)}>{hidden?'Show':'Hide'} the of phrase</button>
  </div>
  <output>{choice?(correct?'Correct. The '+head+' '+verb+' heavy.':'Try again. Match the verb to '+head+'.'):'Choose '+options[0]+' or '+options[1]+'.'}</output>
  <small>{plural?'Several boxes form a plural subject.':'One box is a singular subject.'} The words “of {object}” describe the contents. Equipment is an uncountable noun in this sense.</small>
 </figure>
}
