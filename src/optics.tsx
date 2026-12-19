import {useState,useEffect} from 'react'
import {load,save,erase} from './db'
import {SlidersHorizontal} from 'lucide-react'

export function fringeWidth(wavelengthNm:number,separationMm:number){
 return wavelengthNm*2/(1000*separationMm)
}
type Guess={choice:string,tested:boolean,reason:string,follow:string}
export function Optics({uid}:{uid:string}){
 const key='prediction:'+uid
 const [g,set]=useState<Guess>(),[ready,enable]=useState(false),[notice,tell]=useState('')
 const [nm,setNm]=useState(600),[um,setUm]=useState(400)
 useEffect(()=>{
  let active=true
  load<Guess|undefined>(key,undefined).then(record=>{
   if(!active)return
   set(record)
   if(record?.tested)setUm(800)
   if(record?.follow)setNm(400)
   enable(true)
  }).catch(()=>tell('Device storage unavailable. You can still explore the sliders.'))
  return ()=>{active=false}
 },[key])
 async function record(next?:Guess){
  enable(false)
  try{
   if(next)await save(key,next)
   else await erase(key)
   set(next)
   setNm(next?.follow?400:600)
   setUm(next?.tested?800:400)
   tell(next?'Saved in this profile.':'Prediction cleared.')
  }catch{tell('Unable to save. Check the available storage.')}
  finally{enable(true)}
 }
 const choices=['Closer','Farther apart','Unchanged']
 const beta=fringeWidth(nm,um/1000)
 const colour='hsl('+Math.round(270*(700-nm)/300)+' 98% 65%)'
 const light=(i:number)=>Math.cos(Math.PI*(i/40-9)/beta)**2
 const curve=Array.from({length:721},(_,i)=>(32+i*.75)+','+(164-68*light(i))).join(' ')
 return <section className="demo stack">
 <div className="row"><SlidersHorizontal size={18}/><b>Young’s double slit</b></div>
 <p>Two narrow slits send matching waves to a screen 2 m away. At the centre they arrive together. Moving one bright stripe to the right adds one wavelength to the path difference in magnitude.</p>
 <div className="box padded stack">
 <b>Predict the pattern</b>
 <p>Begin at 600 nm and 0.40 mm. If slit spacing doubles to 0.80 mm, how will the bright stripes move relative to one another?</p>
 {!g?<div className="row wrap">{choices.map(choice=><button className="secondary" disabled={!ready} key={choice} onClick={()=>record({choice,tested:false,reason:'',follow:''})}>{choice}</button>)}</div>:
 <><p>Your prediction · <b>{g.choice}</b></p>
 {!g.tested?<button className="primary" disabled={!ready} onClick={()=>record({...g,tested:true})}>Double slit spacing</button>:
 <><p><strong>{g.choice==='Closer'?'Correct.':'The stripes move closer.'}</strong> At fixed wavelength and screen distance, β = λD / <mark>d</mark>. Doubling the divisor halves the spacing.</p>
 <div className="comparison">{[3,1.5].map((v,i)=><div key={v}><b>{i?'After':'Before'} · {v.toFixed(2)} mm</b><div className="stripes" style={{backgroundSize:(v/12*100)+'% 100%'}}/></div>)}</div>
 <p>Each millimetre along the screen now changes the path difference twice as fast. How would you explain the smaller gap in your own words?</p>
 <label>My explanation<textarea rows={2} maxLength={600} value={g.reason} onChange={e=>{set({...g,reason:e.target.value});tell('Unsaved explanation')}}/></label>
 <button className="secondary" disabled={!ready||!g.reason.trim()} onClick={()=>record(g)}>Save explanation</button>
 <p>Now hold d at 0.80 mm. Reduce only λ from 600 to 400 nm. What will happen?</p>
 {!g.follow?<div className="row wrap">{choices.map(choice=><button className="secondary" key={choice} disabled={!ready} onClick={()=>record({...g,follow:choice})}>{choice}</button>)}</div>:
 <p role="status">You chose {g.follow.toLowerCase()}. The stripes move closer. Wavelength is in the numerator, so 1.50 × 400 / 600 = 1.00 mm.</p>}</>}
 <button className="textbtn" disabled={!ready} onClick={()=>record()}>Reset prediction</button></>}
 <small role="status">{notice}</small></div>
 <svg role="img" aria-label={'Simulated bands and relative intensity on the screen. Adjacent bright centres are '+beta.toFixed(2)+' millimetres apart.'} viewBox="0 0 604 208" width="100%">
 <rect width="604" height="208" rx="12" fill="#11182e"/>
 {Array.from({length:720},(_,i)=><rect key={i} x={32+i*.75} y="14" width=".78" height="60" fill={colour} opacity={light(i)} shapeRendering="crispEdges"/>)}
 <path stroke="#aab5ce" strokeWidth="1" fill="none" d="M32 95V164H572M302 9V168" strokeDasharray="4 3"/>
 <polyline points={curve} fill="none" stroke="#e6eeff" strokeWidth={2.5}/>
 {[-9,-6,-3,0,3,6,9].map(n=><text key={n} x={302+n*30} y="188" textAnchor="middle" style={{fill:'white',fontSize:18,stroke:'none'}}>{n}</text>)}
 </svg>
 <small>Screen position in mm · The curve shows relative brightness. Colour is illustrative. Equal amplitudes, identical polarisation, coherent in-phase slits and small angles are assumed. The single-slit envelope is omitted.</small>
 <label>Wavelength λ · {nm} nm<input type="range" min="400" max="700" step="10" value={nm} onChange={e=>setNm(+e.target.value)}/></label>
 <label>Slit spacing d · {(um/1000).toFixed(2)} mm<input type="range" min="200" max="800" step="10" value={um} onChange={e=>setUm(+e.target.value)}/></label>
 <output aria-live="polite"><strong>Fringe width β = λD/d = {beta.toFixed(2)} mm</strong><br/>First dark bands at ±{(beta/2).toFixed(2)} mm.</output>
 </section>
}

