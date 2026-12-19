import {useState} from 'react'

const show=(n:number)=>Number(n.toFixed(2))
export function ImpedanceLab(){
 const [x,setX]=useState(3)
 const z=Math.hypot(4,x)
 const angle=show(Math.atan2(Math.abs(x),4)*180/Math.PI)
 const y=113-x*16
 const relation=x===0?'Current and voltage are in phase.':'Current '+(x>0?'lags':'leads')+' voltage by '+angle+'°.'
 const value=x>0?'+'+x:String(x)
 const model=x>0?'Inductive':x<0?'Capacitive':'Resistive'
 const info=model+'. Reactance '+value+' Ω. Impedance magnitude '+show(z)+' Ω. '+relation
 return <figure className="strip-figure stack" data-impedance-lab>
  <figcaption><b>When does current lead?</b>
   <p>Start with a 4 Ω resistor and a 10 V RMS supply in a series circuit. Move the slider from +3 to −3. Predict what changes in the current before you try it.</p>
  </figcaption>
  <svg viewBox="0 0 300 232" role="img" aria-label={info}>
   <path d="M47 12V217 M32 113H272" fill="none" stroke="currentColor" strokeOpacity=".36"/>
   <text x="148" y="23">Inductive (+)</text><text x="148" y="218">Capacitive (−)</text>
   <path d="M47 113H111" stroke="var(--green)" strokeWidth="4"/>
   <path d={'M111 113V'+y} fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="5 3"/>
   <path d={'M47 113L111 '+y} data-impedance-vector="" stroke="var(--accent)" strokeWidth="4"/>
   <circle cx="111" cy={y} r="5" fill="var(--accent)"/>
   <text x="126" y={x>=0?135:101}>R = 4 Ω</text>
   <text x="126" y={x>0?Math.max(55,y+3):x<0?Math.min(175,y+10):101}>X = {value} Ω</text>
   <text x="144" y={x>=0?175:57}>|Z| = {show(z)} Ω</text>
  </svg>
  <label>Net reactance X · {value} Ω
   <input type="range" min="-6" max="6" step="1" value={x} aria-valuetext={value+' ohms, '+model.toLowerCase()} onChange={e=>setX(Number(e.currentTarget.value))}/>
  </label>
  <output aria-live="polite">{relation} RMS current = {show(10/z)} A. Power factor = {show(4/z)}.</output>
  <p>The horizontal side is resistance. The dashed side is net reactance, X = X<sub>L</sub> − X<sub>C</sub>. The solid line from the origin to the dot has length |Z| = √(4² + X²) = {show(z)} Ω. Divide 10 V by this length in ohms to find the current.</p>
  <p>{x===0?'The two reactances cancel. There is no vertical side and the current reaches its maximum of 2.5 A.':'The angle of the impedance is '+(x>0?'+':'−')+angle+'°. Since I = V/Z, division subtracts that angle from the voltage phase. Changing only the sign of X reverses the phase difference and leaves the current magnitude unchanged.'}</p>
  <div className="row wrap">
   <button className="secondary" onClick={()=>setX(-x)} disabled={x===0}>Reverse sign</button>
   <button className="secondary" onClick={()=>setX(0)}>Cancel reactance</button>
   <button className="secondary" onClick={()=>setX(3)}>Reset triangle</button>
  </div>
  <small>Ideal components in sinusoidal steady state. All three sides use the same scale.</small>
 </figure>
}
