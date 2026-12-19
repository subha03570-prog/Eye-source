import {useState} from 'react'

export function springState(mass:number, stiffness:number, percent:number) {
 if(!(mass>0&&stiffness>0&&percent>=0&&percent<=100&&[mass,stiffness,percent].every(Number.isFinite)))throw RangeError('Invalid spring parameters')
 const amplitude=.05, omega=Math.sqrt(stiffness/mass), period=2*Math.PI/omega, phase=2*Math.PI*percent/100
 const clean=(x:number)=>Math.abs(x)<1e-12?0:x
 const x=clean(amplitude*Math.cos(phase)), velocity=clean(-amplitude*omega*Math.sin(phase))
 return {x,velocity,force:clean(-stiffness*x),acceleration:clean(-omega*omega*x),period,time:period*percent/100,
  stored:stiffness*x*x/2,moving:mass*velocity*velocity/2}
}
const signed=(x:number)=> (x>0?'+':'')+Number(x.toFixed(3))
const graph=Array.from({length:121},(_,i)=>[28+i*2.4,151-37*Math.cos(i*Math.PI/60)].join(',')).join(' ')
export function SpringLab(){
 const [mass,m]=useState(.5),[stiffness,k]=useState(50),[pct,seek]=useState(0)
 const s=springState(mass,stiffness,pct)
 const x=172+1960*s.x,y=151-740*s.x
 const travel=s.velocity===0?'at rest':s.velocity<0?'moving left':'moving right'
 const force=s.force===0?'zero restoring force':s.force<0?'force to the left':'force to the right'
 const coil=Array.from({length:25},(_,i)=>[19+(x-40)*i/24,49+(i%2===0?0:i%4===1?-12:12)].join(',')).join(' ')
 const tip=x-72*s.x/.05
 return <section className="demo stack spring-demo" aria-label="Explore a spring">
  <div className="between wrap"><b>Follow one oscillation</b><button className="textbtn" onClick={()=>{m(.5);k(50);seek(0)}}>Reset spring</button></div>
  <p>Release the block 5 cm to the right of the dotted line. Move through a cycle. Where does the force change direction?</p>
  <svg viewBox="0 0 344 218" role="img" aria-label={'Spring block '+travel+', '+force+'. Displacement '+signed(100*s.x)+' cm at '+pct+' percent of a cycle. The dot on the curve marks this instant.'} width="100%" style={{maxWidth:560,margin:'auto'}}>
   <g fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M13 23 V68 H328 M13 49 H19"/><polyline points={coil}/>
    <path d="M172 10 V75 M28 151 H316" strokeDasharray="4 4" strokeWidth="1.2"/>
    <path d="M28 104 V194 H316" strokeWidth="1.2"/>
   </g>
   <rect x={x-21} y="30" width="42" height="37" rx="6" fill="var(--accent)"/>
   <circle cx={x} cy="49" r="3" fill="var(--paper)"/>
   {s.force!==0&&<g stroke="var(--ink)" strokeWidth="2.6" fill="none">
    <path d={'M'+x+' 19H'+tip}/>
    <path d={'M'+(tip-Math.sign(s.force)*Math.min(7,Math.abs(tip-x)))+' 14 L'+tip+' 19 l'+(-Math.sign(s.force)*Math.min(7,Math.abs(tip-x)))+' 5'}/>
   </g>}
   <text x="74" y="89" textAnchor="middle">−5 cm</text><text x="172" y="89" textAnchor="middle">0</text><text x="270" y="89" textAnchor="middle">+5 cm</text>
   <text x="2" y="119">+5</text><text x="2" y="193">−5</text>
   <polyline points={graph} stroke="var(--accent)" strokeWidth="2.5" fill="none"/>
   <path d={'M'+(28+pct*2.88)+' 194 V'+y} stroke="currentColor" strokeDasharray="3 3"/>
   <circle cx={28+pct*2.88} cy={y} r="5" fill="var(--ink)" stroke="var(--paper)" strokeWidth="1.5"/>
   <text x="23" y="212">0</text><text x="172" y="212" textAnchor="middle">½ cycle</text><text x="318" y="212" textAnchor="end">1 cycle</text>
  </svg>
  <small>The arrow shows the spring force. The graph shows position in centimetres against time. Right is positive.</small>
  <label>Cycle position · {pct}%<input type="range" min={0} max={100} step={1} value={pct} onChange={e=>seek(+e.target.value)}/></label>
  <div className="spring-stops">{[0,25,50,75,100].map(p=><button className="secondary" key={p} aria-pressed={p===pct} onClick={()=>seek(p)}>{p}%</button>)}</div>
  <div className="spring-settings">
   <label>Mass · {mass} kg<input type="range" min={.25} max={2} step={.25} value={mass} onChange={e=>m(+e.target.value)}/></label>
   <label>Stiffness · {stiffness} N/m<input type="range" min={10} max={100} step={10} value={stiffness} onChange={e=>k(+e.target.value)}/></label>
  </div>
  <output data-spring className="example stack">
   <b>At {s.time.toFixed(3)} s of {s.period.toFixed(3)} s</b>
   <span>{signed(s.x*100)} cm · {travel} · {force}</span>
   <span>Velocity {signed(s.velocity)} m/s<br/>Force {signed(s.force)} N<br/>Acceleration {signed(s.acceleration)} m/s²</span>
   <span>Spring energy {(s.stored*1000).toFixed(1)} mJ<br/>Kinetic energy {(s.moving*1000).toFixed(1)} mJ</span>
  </output>
  <p>Move to 25% and 75%. The block crosses zero both times. Compare the velocity signs. At the two ends of the swing the speed is zero and all the energy is stored in the spring.</p>
  <small>Ideal horizontal spring, no friction. The period is 2π√(m/k). Changing the mass or stiffness keeps the same fraction of the cycle in view.</small>
 </section>
}
