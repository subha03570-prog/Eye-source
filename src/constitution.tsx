import {useState} from 'react'
import guide from '../content/constitution-methods.json'

const refs:Record<string,{url:string,title:string}>=guide.refs
const lessons:Record<string,string[]>=guide.lessons
const languages:Record<string,string[]>=guide.language
const answers:Record<string,{sections:string[],check:string}>=guide.items
export const hasCivicAnswer=(id:string)=>Object.hasOwn(answers,id)
export const civicSources=(id:string,urls:string[])=>Object.hasOwn(lessons,id)?[]:urls
export function civicNotes(id:string,links:{url:string,title:string}[]){
 if(!Object.hasOwn(languages,id))return links
 const selected=languages[id].map(k=>refs[k])
 const seen=new Set([guide.original,...selected.map(x=>x.url)])
 return [...selected,...links.filter(x=>!seen.has(x.url))]
}
export function CivicGuide({id}:{id:string}){
 const entry=hasCivicAnswer(id)?answers[id]:undefined
 const keys=Object.hasOwn(lessons,id)?lessons[id]:entry?.sections
 if(!keys)return null
 return <div className="integral-review stack" data-civic={id}>
  <b>{entry?'Check your reasoning':'Read the original provisions'}</b>
  {entry&&<p>{entry.check}</p>}
  <small>Constitution text as at 10 September 2026. PDF numbers count from the cover. Court rulings explain how the text applies.</small>
  {keys.map(k=><a className="source" key={k} target="_blank" rel="noreferrer" href={refs[k].url}>{refs[k].title}</a>)}
 </div>
}

const timeline=[
 ['9 Dec 1946','First sitting','Sachchidananda Sinha took the temporary chair. The Assembly began meeting before independence.'],
 ['11 Dec 1946','Assembly president','The Assembly elected Rajendra Prasad as its permanent chair. His role covered the whole Assembly.'],
 ['15 Aug 1947','Independence','India became independent. The Assembly still had to agree on the constitutional text.'],
 ['29 Aug 1947','Drafting Committee','The committee chaired by B. R. Ambedkar prepared a draft. The Assembly debated and revised it.'],
 ['26 Nov 1949','Adoption','The Assembly adopted the Constitution. Article 394 brought a short list of provisions into force at once, including Article 324 on elections.'],
 ['26 Jan 1950','General commencement','The remaining provisions came into force. This is why Republic Day and Constitution Day have different dates.']
]
const remedies=[
 ['Detention','A person is held in custody. What justifies holding them?','Habeas corpus','The court can require the person to be brought before it and examine the legal basis of custody. Release depends on that examination.'],
 ['Inaction','An authority ignores a legal duty to decide an application.','Mandamus','Require performance of the duty. The applicant still needs to meet the conditions for approval.'],
 ['Proceeding','A tribunal is about to hear a dispute outside its powers.','Prohibition','The preventive step is to stop the tribunal from proceeding beyond its jurisdiction.'],
 ['Order','The tribunal has already made an order outside its powers.','Certiorari','A reviewing court may quash the order for jurisdictional error. This is a challenge to legality, not a fresh vote on the merits.'],
 ['Public office','An officeholder may lack a legally required qualification.','Quo warranto','Test the person’s legal authority to occupy that public office. A dispute about one decision raises a different issue.']
]
const elections=[
 ['Lok Sabha','The city chooses its parliamentary representative.','Election Commission of India','Article 324 covers elections to Parliament.'],
 ['State Assembly','Voters elect their State legislator.','Election Commission of India','Article 324 also covers a State legislature. The word State in the office title is easy to misread.'],
 ['Municipality','Residents vote for a municipal councillor.','State Election Commission','Article 243ZA places municipal elections with the commission identified in Article 243K.'],
 ['Panchayat','Voters in a nearby village elect a Panchayat member.','State Election Commission','Article 243K assigns the election of Panchayats to the State Election Commission.']
]

function Compare({id}:{id:string}){
 const times=id==='IC1',rights=id==='IC2'
 const options=times?timeline:rights?remedies:elections
 const [index,select]=useState(0)
 const [open,reveal]=useState(false)
 const [label,clue,result,why]=options[index]
 return <figure className="strip-figure stack" data-civic-lab={id}>
  <figcaption><b>{times?'From the first meeting to Republic Day':rights?'What should the court examine?':'Who supervises this election?'}</b>
   <p>{times?'Follow the dates in order. Predict the event before you reveal it.':rights?'Choose a situation. Name the writ and explain what it could do in this example.':'Choose an office. Predict which commission has responsibility before checking the Article.'}</p>
  </figcaption>
  <div className={'civic-choices'+(times?' civic-time':'')}>
   {options.map(([name],i)=><button key={name} className={i===index?'primary':'secondary'} aria-pressed={i===index} onClick={()=>{select(i);reveal(false)}}>{name}</button>)}
  </div>
  <div className="civic-step" aria-live="polite">
   <small>{times?'Date':'Example'} {index+1} of {options.length}</small>
   <strong>{times?label:clue}</strong>
   {open&&<div data-reason><b>{times?clue:result}</b><p>{times?result:why}</p></div>}
  </div>
  <button type="button" className="secondary" aria-expanded={open} onClick={()=>reveal(!open)}>{open?'Hide explanation':'Check my prediction'}</button>
  {rights&&<small>These are classroom examples. The available remedy depends on the facts, legal grounds and court.</small>}
 </figure>
}

function VoteLab(){
 const [voters,setVoters]=useState(120)
 const [yes,setYes]=useState(79)
 const twoThirds=Math.ceil(2*voters/3)
 const threshold=Math.max(76,twoThirds)
 const summary=yes>=threshold?'Both majorities met in this House.':(threshold-yes)+' more yes '+(threshold-yes===1?'vote is':'votes are')+' needed if the number voting stays fixed.'
 return <figure className="strip-figure stack" data-civic-lab="IC3">
  <figcaption><b>Does the amendment clear this House?</b>
   <p>Imagine a House with 150 members. Keep the yes count at 79 and change how many members vote. Which of the two tests changes?</p>
  </figcaption>
  <label>Present and voting · {voters}
   <input type="range" min={80} max={150} value={voters} onChange={e=>{const n=+e.currentTarget.value;setVoters(n);setYes(Math.min(yes,n))}}/>
  </label>
  <label>Yes votes · {yes}
   <input type="range" min={0} max={voters} value={yes} onChange={e=>setYes(+e.currentTarget.value)}/>
  </label>
  <div className="civic-step">
   <small>{yes} yes · {voters-yes} no · {150-voters} absent or abstaining</small>
   {[76,twoThirds].map((target,i)=><div key={i}>
    <strong>{i?'At least two thirds of '+voters:'More than half of 150'}</strong>
    <div className="civic-bar" aria-hidden="true"><span style={{width:100*yes/150+'%'}}/><i style={{left:100*target/150+'%'}}/></div>
    <small>{yes} yes · need {target} · {yes>=target?'met':'short by '+(target-yes)}</small>
   </div>)}
   <output aria-live="polite">Need {threshold}. {summary}</output>
  </div>
  <small>Both bars use 150 seats. The fill shows yes votes. Each vertical line shows the minimum for that test. Round a fractional vote up to the next whole vote.</small>
  <div className="row wrap">{[[120,79],[120,80],[111,75],[121,80]].map(([n,v])=><button key={n+'-'+v} className="secondary" onClick={()=>{setVoters(n);setYes(v)}}>{v} of {n}</button>)}</div>
  <p>Article 368 requires both Houses to meet both tests separately. Changes to a Seventh Schedule list also require ratification by at least half the States before the bill goes to the President for assent.</p>
  <p><b>Follow the footnote.</b> The printed text of clauses (4) and (5) may suggest unlimited power. The footnote on PDF page 260 records that the Supreme Court invalidated the change in <i>Minerva Mills</i>. A successful vote cannot settle a basic structure challenge.</p>
 </figure>
}

export function CivicLab({id,section}:{id:string,section:number}){
 if(id==='IC3'&&section===3)return <VoteLab/>
 if((id==='IC1'&&section===1)||((id==='IC2'||id==='IC4')&&section===2))return <Compare key={id} id={id}/>
 return null
}
