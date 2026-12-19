import {useState} from 'react'
import semiconductors from '../content/semiconductor-methods.json'
import electrical from '../content/electrical-methods.json'
import sections from '../content/amplifier-methods.json'

const refs:Record<string,{title:string,url:string}>={...sections.refs,...semiconductors.refs,...electrical.refs}
const items:Record<string,string[]>={...sections.items,...semiconductors.items,...electrical.items}
const technicalNote:Record<string,string>=semiconductors.language
const lessons:Record<string,string[]>=sections.lessons
export const hasAmplifierLinks=(id:string)=>Object.hasOwn(items,id)
export function amplifierLanguage(id:string,url:string){
 if(id==='E3'&&(url===electrical.fallback||url===electrical.original))return refs[electrical.language.E3].url
 if(url===semiconductors.original&&Object.hasOwn(technicalNote,id))return refs[technicalNote[id]].url
 return id==='EL12'&&url.includes('basic-linear-design/chapter1.pdf')?refs[sections.language.EL12].url:url
}
export function amplifierOriginal(id:string,links:string[]){
 return id==='E6'?links.filter(url=>!url.includes('basic-linear-design/chapter1.pdf')):links
}
export function AmplifierLinks({id}:{id:string}){
 const lesson=Object.hasOwn(lessons,id)
 if(!lesson&&!hasAmplifierLinks(id))return null
 return <div className="integral-review" data-amplifier={id}>
  <b>{lesson?'Op-amp reading guide':'Review the circuit'}</b>
  {(lesson?lessons:items)[id].map(key=><a className="source" key={key} href={refs[key].url} target="_blank" rel="noreferrer">{refs[key].title}</a>)}
 </div>
}
const fmt=(n:number)=>Number(n.toFixed(3))
const limit=5
const sine=(x:number)=>Math.sin(x*Math.PI/120)
function trace(amplitude:number,clipped=false){
 return Array.from({length:241},(_,x)=>{
  const ideal=amplitude*sine(x)
  const v=clipped?Math.max(-limit,Math.min(limit,ideal)):ideal
  return (x?'L':'M')+(x+41)+' '+fmt(90-v*13)
 }).join(' ')
}

export function AmplifierLab(){
 const [inverting,setInverting]=useState(true)
 const [peak,setPeak]=useState(1)
 const [feedback,changeFeedback]=useState(30)
 const ratio=feedback/10
 const gain=inverting?-ratio:1+ratio
 const request=peak*gain
 const actual=Math.min(Math.abs(request),limit)
 const clips=Math.abs(request)>limit+1e-9
 const info='Gain '+gain+'. Input peak '+peak+' V. Requested output peak '+fmt(Math.abs(request))+' V. Output peak '+fmt(actual)+' V. '+(inverting?'Inverted. ':'Same polarity. ')+(clips?'Peaks clipped.':'No clipping.')
 return <figure className="strip-figure stack" data-amplifier-lab>
  <figcaption><b>What flattens a sine wave?</b>
   <p>One cycle is shown from left to right. The dashed line is the input. The solid line is the output. Try a larger signal, then reduce the feedback resistance.</p>
  </figcaption>
  <div className="row wrap">
   <button className={inverting?'primary':'secondary'} aria-pressed={inverting} onClick={()=>setInverting(true)}>Inverting</button>
   <button className={!inverting?'primary':'secondary'} aria-pressed={!inverting} onClick={()=>setInverting(false)}>Non-inverting</button>
  </div>
  <svg viewBox="0 0 300 185" role="img" aria-label={info}>
   <path d="M41 25H281 M41 155H281" stroke="var(--gold)" strokeDasharray="4 4" fill="none"/>
   <path d="M41 15V165 M41 90H281" stroke="currentColor" strokeOpacity=".55" fill="none"/>
   <text x="33" y="30" textAnchor="end">+5</text><text x="33" y="95" textAnchor="end">0</text>
   <text x="33" y="160" textAnchor="end">−5</text>
   <text x="160" y="179" textAnchor="middle">Time →</text>
   <path data-trace="output" d={trace(request,true)} stroke="var(--accent)" strokeWidth="3" fill="none"/>
   <path data-trace="input" d={trace(peak)} stroke="var(--green)" strokeWidth="2.5" strokeDasharray="5 3" fill="none"/>
  </svg>
  <small>Vertical scale in volts. The two dashed horizontal lines mark the output limits, +5 V and −5 V.</small>
  <label>Input peak · {peak} V<input type="range" min=".25" max="2" step=".25" value={peak} onChange={e=>setPeak(+e.target.value)} aria-label="Input peak in volts" aria-valuetext={peak+' volts'}/></label>
  <label>Feedback resistance · {feedback} kΩ<input type="range" min="10" max="60" step="10" value={feedback} onChange={e=>changeFeedback(+e.target.value)} aria-label="Feedback resistance in kilohms" aria-valuetext={feedback+' kilohms'}/></label>
  <div className="tip">
   <b>{inverting?'Gain = −Rf / Rin':'Gain = 1 + Rf / Rg'} = {gain}</b>
   <p>Rf is the feedback resistor. {inverting?'Rin connects the signal to the minus input. The plus input is grounded.':'Rg connects the minus input to ground. The signal goes to the plus input.'} The fixed resistance is 10 kΩ.</p>
  </div>
  <output>{info}</output>
  <p>{clips?'The requested peak exceeds 5 V. Near each peak the output stays at the limit, so the linear gain rule no longer gives the actual voltage.':'The output follows the amplified signal within the allowed range.'} The largest undistorted input peak is 5 ÷ {Math.abs(gain)} ≈ {fmt(5/Math.abs(gain))} V.</p>
  <small>This model assumes a slow signal, ideal feedback in the linear region and hard clipping at ±5 V. Real limits depend on the device and load.</small>
  <button className="secondary" onClick={()=>{setInverting(true);setPeak(1);changeFeedback(30)}}>Reset amplifier</button>
 </figure>
}
