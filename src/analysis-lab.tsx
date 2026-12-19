import {useState} from 'react'
import mapping from '../content/analysis-methods.json'
import thermo from '../content/thermo-methods.json'

const refs:Record<string,{url:string,title:string}>={...mapping.refs,...thermo.refs}
const answers:Record<string,{sections:string[],feedback:string[]}>={...mapping.items,...thermo.items}
export const hasAnalysis=(id:string)=>Object.hasOwn(answers,id)
export function analysisNotes(id:string,readings:{url:string,title:string}[]){
 if(id==='C2')return thermo.language.map(k=>refs[k])
 if(id!=='C5')return readings
 const selected=mapping.language.map(k=>refs[k])
 return [...selected,...readings.filter(x=>x.url!==mapping.original&&!selected.some(y=>x.url===y.url))]
}
export function AnalysisGuide({id,section}:{id:string,section?:number}){
 const entry=hasAnalysis(id)?answers[id]:undefined
 const keys=section?(id==='C5'?mapping:id==='C2'?thermo:undefined)?.sections[section-1]:entry?.sections
 if(!keys)return null
 const links=keys.map(k=><a key={k} className="source" href={refs[k].url} target="_blank" rel="noreferrer">{refs[k].title}</a>)
 if(section)return <details className="integral-review" data-chem-section={section}><summary>Read more about this method</summary>{links}</details>
 return <div className="integral-review stack" data-chem={id}>
  {entry?.feedback.map((line,i)=><div key={line}>{entry.feedback.length===3?<b>Part {'abc'[i]} · 5 marks</b>:<b>Check your reasoning</b>}<p>{line}</p></div>)}
  <b>Method references</b>{links}
 </div>
}

function Plate(){
 const [origin,base]=useState(1)
 const [distance,travel]=useState(3)
 const spot=origin+distance,front=origin+6
 const y=(h:number)=>252-h*23
 const ratio=(distance/6).toFixed(2)
 const summary='Spot '+spot.toFixed(1)+' cm, front '+front+' cm and start '+origin+' cm above the base. Rf '+ratio+'.'
 return <figure className="strip-figure stack" data-plate>
  <figcaption><b>Where does the measurement start?</b>
   <p>The solvent moves 6 cm from the starting line. Predict what happens to the retention factor if you move the whole pattern up without changing either travel distance.</p>
  </figcaption>
  <svg role="img" aria-label={summary} viewBox="0 0 300 293">
   <rect x="48" y="22" width="104" height="230" rx="3" fill="var(--soft)" stroke="currentColor"/>
   {Array.from({length:11},(_,n)=><g key={n}><path d={'M40 '+y(n)+'h8'} stroke="currentColor"/><text textAnchor="end" x="35" y={y(n)+5}>{n}</text></g>)}
   <path data-front="" d={'M48 '+y(front)+'H152'} stroke="var(--green)" strokeWidth="3" strokeDasharray="6 3"/>
   <path data-origin="" d={'M48 '+y(origin)+'H152'} stroke="currentColor" strokeWidth="2"/>
   <circle data-centre="" cx="100" cy={y(spot)} r="7" fill="var(--accent)" stroke="var(--paper)" strokeWidth="2"/>
   <text x="166" y="44" fill="var(--green)">Front</text>
   <text x="166" y="69">{front} cm</text>
   <text x="166" y="121" fill="var(--accent)">Spot centre</text>
   <text x="166" y="146">{spot.toFixed(1)} cm</text>
   <text x="166" y="201">Starting line</text>
   <text x="166" y="226">{origin} cm</text>
   <text x="54" y="280">Height above base (cm)</text>
  </svg>
  <label>Start above base · {origin} cm
   <input type="range" min={0} max={3} value={origin} onChange={e=>base(+e.currentTarget.value)}/>
  </label>
  <label>Spot travel · {distance.toFixed(1)} cm
   <input type="range" min={0} max={6} step={0.5} value={distance} onChange={e=>travel(+e.currentTarget.value)}/>
  </label>
  <div className="civic-step">
   <output aria-live="polite">Rf = ({spot.toFixed(1)} − {origin}) / ({front} − {origin}) ≈ {ratio}</output>
   <p>Subtract the start from both ruler readings. Centimetres cancel. {distance===0?'The spot stayed at the start.':distance===6?'The spot reached the solvent front.':origin===0?'Here the base happens to coincide with the starting line.':'Using the base instead would give '+(spot/front).toFixed(2)+'.'}</p>
  </div>
  <div className="row wrap"><button className="secondary" onClick={()=>{base(1);travel(3)}}>Reset plate</button>
   <button className="secondary" onClick={()=>base(origin===3?1:3)}>Shift the pattern</button></div>
  <small>The dashed line marks the front. The dot is the centre of the spot. This idealised drawing shows a thin-layer plate, not a column retention time.</small>
 </figure>
}

function Peaks(){
 const [scale,change]=useState(1)
 const w1=.4*scale,w2=.6*scale
 const rs=2/(w1+w2)
 // Ideal Gaussian peaks. The baseline width between the inflection-point
 // tangent intercepts is four standard deviations. Hold each area fixed.
 const x=(t:number)=>25+(t-1.5)*65
 const signal=(t:number,centre:number,w:number)=>36/w*Math.exp(-.5*((t-centre)*4/w)**2)
 const curve=(which:number)=>Array.from({length:401},(_,i)=>{
  const t=1.5+i/100,first=signal(t,3,w1),second=signal(t,4,w2)
  return (i?'L':'M')+x(t).toFixed(3)+' '+(139-(which===1?first:which===2?second:first+second)).toFixed(4)
 }).join('')
 const summary='Peaks at 3 and 4 minutes. Baseline widths '+w1.toFixed(2)+' and '+w2.toFixed(2)+' minutes. Resolution '+rs.toFixed(2)+'.'
 return <figure className="strip-figure stack" data-peaks>
  <figcaption><b>Two peaks, one minute apart</b>
   <p>Keep the peak centres fixed. Predict what happens to resolution when both widths double.</p>
  </figcaption>
  <svg role="img" aria-label={summary} viewBox="0 0 300 226">
   <text x="14" y="22">Detector signal</text>
   <path d="M25 30V139H285" stroke="currentColor" fill="none"/>
   {[2,3,4,5].map(n=><g key={n}><path d={'M'+x(n)+' 139v6'} stroke="currentColor"/><text x={x(n)} textAnchor="middle" y="162">{n}</text></g>)}
   <path data-sum="" d={curve(0)} fill="none" stroke="currentColor" strokeWidth="4"/>
   {[w1,w2].map((w,i)=><g key={i} stroke={i?'var(--green)':'var(--accent)'} fill="none">
    <path data-peak={i} d={curve(i+1)} strokeDasharray={i?'2 3':'7 4'} strokeWidth="2.5"/>
    <path data-width={i} d={'M'+x(3+i-w/2)+' '+(175+i*10)+'h'+(65*w)} strokeWidth="4"/>
   </g>)}
   <text x="150" y="212" textAnchor="middle">Time (min)</text>
  </svg>
  <small>The solid curve is the sum of the two dashed signals. The bars below the axis show their baseline widths. Each ideal bell curve keeps the same area as it spreads out.</small>
  <label>Width multiplier · {scale.toFixed(1)}×
   <input type="range" min={1} max={3} step={0.1} value={scale} onChange={e=>change(+e.currentTarget.value)}/>
  </label>
  <div className="civic-step">
   <output aria-live="polite">Rs = 2 × (4 − 3) / ({w1.toFixed(2)} + {w2.toFixed(2)}) ≈ {rs.toFixed(2)}</output>
   <p>{scale===1?'The time gap is twice the average width.':scale===2?'The average width now equals the gap. Resolution has halved.':'A wider pair overlaps more even though the centres stay put.'} Time units cancel. This tells you about separation. It cannot identify a compound.</p>
  </div>
  <div className="row wrap">{[1,2,3].map(n=><button className="secondary" key={n} onClick={()=>change(n)}>{n===1?'Original widths':n===2?'Double widths':'Triple widths'}</button>)}</div>
 </figure>
}

export function SeparationLab(){
 return <><Plate/><Peaks/></>
}
