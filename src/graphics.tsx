import {useState} from 'react'
import guides from '../content/graphics-methods.json'

const lessons:Record<string,string[]>=guides.lessons
const items:Record<string,{sections:string[],check:string}>=guides.items
const readings:Record<string,{title:string,url:string}>=guides.refs
export const hasGraphicsGuide=(id:string)=>Object.hasOwn(items,id)
export const graphicsSources=(id:string,urls:string[])=>Object.hasOwn(lessons,id)?urls.filter(u=>u!==guides.fallback):urls
export function GraphicsGuide({id,lesson=false}:{id:string,lesson?:boolean}){
 const item=hasGraphicsGuide(id)?items[id]:undefined
 const refs=lesson&&Object.hasOwn(lessons,id)?lessons[id]:item?.sections
 if(!refs)return null
 return <div data-graphics={id} className="integral-review">
  <b>{lesson?'Drawing references':'Check your method'}</b>
  {item&&<p>{item.check}</p>}
  {refs.map(k=><a key={k} className="source" href={readings[k].url} target="_blank" rel="noreferrer">{readings[k].title}</a>)}
  <small>PDF numbers count from the cover. Follow your instructor’s drawing conventions.</small>
 </div>
}

const format=(v:number)=>String(Number(v.toFixed(2)))
export function TiltedSheet(){
 const [theta,turn]=useState(30)
 const radians=theta*Math.PI/180
 const ratio=theta===90?0:Math.cos(radians)
 const rise=100*ratio,run=100*Math.sin(radians)
 const h=format(20*ratio),a=format(800*ratio)
 const summary='Tilt '+theta+'°. Visible height '+h+' mm. Projected area '+a+' mm².'
 return <figure className="strip-figure stack" data-sheet>
  <figcaption><b>How much of the sheet can you see?</b>
   <p>Imagine a 40 mm wide, 20 mm tall card on a hinge along its bottom edge. Look straight at it. Tilt the top away from you. Predict the angle at which the front view will have half its original area.</p>
  </figcaption>
  <svg viewBox="0 0 300 294" role="img" aria-label={summary+' Side view above, front view below. The dashed outline shows the starting position.'}>
   <text x="12" y="17">Side view</text>
   <path d="M56 131V31" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4"/>
   <path d={'M56 '+(131-rise)+'H'+(56+run)+'V131'} fill="none" stroke="currentColor" strokeDasharray="4 4" opacity=".7"/>
   <path d={'M56 131L'+(56+run)+' '+(131-rise)} data-card="" stroke="var(--accent)" strokeWidth="4" strokeLinecap="round"/>
   <circle cx="56" cy="131" r="5" fill="currentColor"/>
   <path d="M8 85H39L33 80M39 85L33 90" stroke="currentColor" strokeWidth="2" fill="none"/>
   <text x="175" y="53">Tilt {theta}°</text>
   <text x="175" y="77">Edge 20 mm</text>
   <text x="12" y="160">Front view</text>
   <text x="155" y="160">{h} mm high</text>
   <rect x="50" y="180" width="200" height="100" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4"/>
   <rect x="50" y={280-rise} width="200" height={rise} fill="var(--accent)" fillOpacity=".16" stroke="var(--accent)" strokeWidth="3" data-projection=""/>
   <path d="M50 280H250" stroke="currentColor" strokeWidth="4"/>
  </svg>
  <label>Tilt from the front plane · {theta}°
   <input type="range" min="0" max="90" step="1" value={theta} aria-valuetext={theta+' degrees'} onChange={e=>turn(Number(e.currentTarget.value))}/>
  </label>
  <output aria-live="polite">{summary}</output>
  <div className="row wrap">
   <button className="secondary" onClick={()=>turn(0)}>Face-on</button>
   <button className="secondary" onClick={()=>turn(60)}>Try 60°</button>
   <button className="secondary" onClick={()=>turn(90)}>Edge-on</button>
  </div>
  <p>The arrow shows where you look. The dot at the base of the rotating edge is the hinge seen from the side. The solid baseline below is the same hinge seen from the front.</p>
  <p>Width stays at 40 mm. In the side view, the visible height is the vertical part of the 20 mm edge. Divide this height by 20 mm to get the cosine of the tilt. The front area is therefore 40 × 20 × cos({theta}°) {theta===0||theta===60||theta===90?'=':'≈'} {a} mm².</p>
  <p>{theta===90?'Only the hinge line is visible in this ideal view. The card itself still has 800 mm² of area.':theta===60?'Half the height is visible. The front view now covers exactly half the original area.':theta===0?'You see the full 800 mm². The card is parallel to the front plane.':'Use orthographic projection here. All sight lines run parallel. The displayed values are rounded separately.'}</p>
 </figure>
}
