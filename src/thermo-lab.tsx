import {useState} from 'react'

const energy=(n:number)=>n.toFixed(2).replace('-', '−')
function Crossover(){
 const [T,change]=useState(300)
 const dg=(T-360)*0.10
 const direction=dg<0?'Forward favoured':dg>0?'Reverse favoured':'At equilibrium'
 const x=50+T-260, y=119-8*dg
 const summary='At '+T+' K and Q = 1 the standard Gibbs change is '+energy(dg)+' kJ/mol. '+direction+'.'
 return <figure className="strip-figure stack" data-crossover>
  <figcaption><b>Can heating reverse the preference?</b>
   <p>Imagine a reaction that releases heat and reduces entropy. Hold the reaction quotient Q at 1. Find the temperature where the sloping line crosses zero.</p>
  </figcaption>
  <svg viewBox="0 0 300 253" role="img" aria-label={summary}>
   <text x="48" y="19">Standard ΔᵣG° (kJ/mol)</text>
   {[-10,0,10].map(v=><g key={v}>
    <path d={'M43 '+(119-8*v)+'h225'} stroke="currentColor" strokeDasharray={v?'3 5':undefined}/>
    <text x="35" y={124-8*v} textAnchor="end">{v===-10?'−10':v}</text>
   </g>)}
   <path d="M43 33V203" stroke="currentColor"/>
   {[260,360,460].map(v=><text key={v} x={50+v-260} y="222" textAnchor="middle">{v}</text>)}
   <text x="150" y="244" textAnchor="middle">Temperature (K)</text>
   <path stroke="var(--accent)" strokeWidth="3" d="M50 199L250 39"/>
   <path d={'M'+x+' '+y+'V205'} stroke="var(--green)" strokeDasharray="5 3" strokeWidth="2"/>
   <circle cx={x} cy={y} r="6" fill="var(--accent)" stroke="var(--paper)" strokeWidth="2"/>
  </svg>
  <label>Temperature · {T} K
   <input type="range" min="260" max="460" step="5" value={T} onChange={e=>change(+e.currentTarget.value)}/>
  </label>
  <div className="row wrap">{[300,360,420].map(v=><button className="secondary" type="button" key={v} onClick={()=>change(v)}>{v} K</button>)}</div>
  <output>{'ΔᵣG° = −36 + 0.100 × '+T+' = '+energy(dg)+' kJ/mol'}</output>
  <p><b>{direction} at Q = 1.</b> {dg===0?'At this temperature K is also 1. The forward and reverse rates match.':dg<0?'The heat term still outweighs the entropy penalty.':'The entropy penalty now outweighs the heat term.'}</p>
  <small>Assume constant ΔᵣH° = −36 kJ/mol and ΔᵣS° = −100 J/(mol K) throughout this range. Divide the entropy by 1,000 to use kJ. Subtracting a negative TΔᵣS° gives the rising line.</small>
 </figure>
}

function Mixture(){
 const [b,setB]=useState(50)
 const a=100-b,Q=b/a
 const g=8.314*300*Math.log(Q/3)/1000
 const action=b===75?'No net change':b<75?'Make more B':'Make more A'
 const desc='A '+a+'%, B '+b+'%. At equilibrium B is 75%. '+action+'.'
 return <figure className="strip-figure stack" data-mixture>
  <figcaption><b>Which way will the mixture move?</b>
   <p>Try a different reaction, A ⇌ B. At 300 K its equilibrium constant K is 3. Compare the starting mixture with the balance point. Each bar represents 100% of the gas.</p>
  </figcaption>
  <svg viewBox="0 0 300 166" role="img" aria-label={desc}>
   {[b,75].map((v,i)=><g key={i}>
    <text x="10" y={18+i*84}>{i?'Equilibrium':'Start'}</text>
    <rect x="10" y={26+i*84} width={2.8*v} height="24" rx="3" fill="var(--accent)" data-b=""/>
    <rect x={10+2.8*v} y={26+i*84} width={2.8*(100-v)} height="24" rx="3" fill="var(--soft)" stroke="currentColor"/>
    <text x="10" y={71+i*84}>B · {v}%</text>
    <text x="290" y={71+i*84} textAnchor="end">A · {100-v}%</text>
   </g>)}
   <path d="M220 20V142" stroke="currentColor" strokeWidth="2" strokeDasharray="4 3"/>
  </svg>
  <label>Starting fraction of B · {b}%
   <input type="range" min="10" max="90" step="5" value={b} onChange={e=>setB(+e.currentTarget.value)}/>
  </label>
  <div className="row wrap">{[50,75,90].map(v=><button className="secondary" type="button" key={v} onClick={()=>setB(v)}>{v}% B</button>)}</div>
  <output>{'Q = '+b+' / '+a+' ≈ '+Q.toFixed(2)+' · ΔᵣG = '+energy(g)+' kJ/mol'}</output>
  <p><b>{action}.</b> {b===75?'Q equals K. Both reactions continue at equal rates.':b<75?'Q is below K. The forward reaction raises the share of B.':'Q exceeds K. The reverse reaction lowers the share of B.'}</p>
  <small>Assume only two ideal gases at fixed temperature and pressure. The common pressure cancels, so Q is the mole fraction of B divided by that of A. Use the unrounded Q in ΔᵣG = RT ln(Q/K). The reaction rate needs separate evidence.</small>
 </figure>
}

export function ThermoLab({section}:{section:number}){
 if(section===1)return <Crossover/>
 if(section===2)return <Mixture/>
 return null
}
