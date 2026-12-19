import {useState} from 'react'

type Pair=[number,number]
type Model={label:string,entries:[Pair,Pair],hint:string}
const models:Model[]=[
 {label:'Swap',entries:[[0,1],[1,0]],hint:'The two coordinates exchange places. Try t = 1 and t = −1. One direction stays fixed and the other reverses.'},
 {label:'Shear',entries:[[1,1],[0,1]],hint:'The first coordinate increases by the second. The only eigenvector direction is horizontal. The root 1 occurs twice, so one direction is too few for a diagonalisation.'},
 {label:'Identity',entries:[[1,0],[0,1]],hint:'Every vector stays fixed. The root 1 occurs twice here too. This time the two coordinate axes give independent eigenvectors.'},
 {label:'Project',entries:[[0,0],[0,1]],hint:'Projection onto the vertical axis discards the first coordinate. A horizontal input maps to zero. The input is still a valid eigenvector with eigenvalue 0.'}
]
const show=(n:number)=>String(n).replace('-','−')
const pair=(x:number,y:number)=>'('+show(x)+', '+show(y)+')'

function Plot({cx,x,y,caption,color}:{cx:number,x:number,y:number,caption:string,color:string}){
 const u=x*19,v=-y*19,length=Math.hypot(u,v)
 return <g transform={'translate('+cx+' 96)'}>
  <text x="0" y="-78" textAnchor="middle">{caption}</text>
  {Array.from({length:7},(_,i)=>(i-3)*19).map(k=>
   <path key={k} d={'M'+k+' -60V60M-60 '+k+'H60'} fill="none" stroke="currentColor" strokeOpacity={k===0 ? .55 : .12}/>
  )}
  <circle r="2.5" fill="currentColor"/>
  {length===0?<circle r="6" stroke={color} strokeWidth="3" fill="none" data-zero=""/>:
   <g transform={'rotate('+Math.atan2(v,u)*180/Math.PI+')'}>
    <line x1="0" x2={Math.max(0,length-4)} y1="0" y2="0" stroke={color} strokeWidth="3" />
    <path d={'M'+length+' 0l-8 -5v10Z'} fill={color}/>
   </g>}
  <text x="0" y="82" textAnchor="middle">{pair(x,y)}</text>
 </g>
}

export function EigenLab(){
 const [index,select]=useState(0)
 const [vertical,flip]=useState(false)
 const [t,move]=useState(.5)
 const {entries:[[a,b],[c,d]],hint}=models[index]
 const [x,y]=vertical?[t,1]:[1,t]
 const u=a*x+b*y,v=c*x+d*y
 // The fixed input coordinate is 1. Its corresponding output gives the only possible scale.
 const scale=vertical?v:u
 const eigen=scale*x===u&&scale*y===v
 const message=eigen?'Eigenvector with λ = '+show(scale)+'. '+(scale===0?'The output is zero.':scale<0?'The arrow reverses.':'The arrow stays fixed.'):'The output leaves the input line. No single scale works.'
 const info='Input '+pair(x,y)+'. Output '+pair(u,v)+'. '+message
 return <figure className="strip-figure stack" data-eigen-lab>
  <figcaption><b>Does the arrow stay on its line?</b>
   <p>Both grids use the same scale. Each square is one unit. The left arrow is your input vector v. The matrix A transforms it into the output Av on the right.</p>
  </figcaption>
  <div className="row wrap" role="group" aria-label="Choose a matrix">
   {models.map((m,i)=><button key={m.label} className={index===i?'primary':'secondary'} aria-pressed={index===i} onClick={()=>select(i)}>{m.label}</button>)}
  </div>
  <div><b>Matrix A</b> · first row {pair(a,b)}, second row {pair(c,d)}</div>
  <svg viewBox="0 0 300 190" role="img" aria-label={info}>
   <Plot cx={75} x={x} y={y} caption="Input v" color="var(--accent)"/>
   <Plot cx={225} x={u} y={v} caption="Output Av" color="var(--green)"/>
  </svg>
  <label>Change t · {show(t)}
   <input type="range" min="-2" max="2" step="0.25" value={t} aria-valuetext={show(t)} onChange={e=>move(Number(e.currentTarget.value))}/>
  </label>
  <div role="group" className="row wrap" aria-label="Choose the fixed coordinate">
   <button className={vertical?'secondary':'primary'} aria-pressed={!vertical} onClick={()=>flip(false)}>v = (1, t)</button>
   <button className={vertical?'primary':'secondary'} aria-pressed={vertical} onClick={()=>flip(true)}>v = (t, 1)</button>
   <button className="secondary" onClick={()=>move(0)}>Set t to 0</button>
  </div>
  <output aria-live="polite">{info}</output>
  <div className="tip">First row · {a} × ({show(x)}) + {b} × ({show(y)}) = {show(u)}<br/>
   Second row · {c} × ({show(x)}) + {d} × ({show(y)}) = {show(v)}</div>
  <p>The {vertical?'second':'first'} input coordinate is fixed at 1, so the only possible multiplier is {show(scale)}. It predicts {pair(scale*x,scale*y)}. {eigen?'Both coordinates agree with the output.':'Compare this pair with the output. They differ.'}</p>
  <p>{hint}</p>
 </figure>
}
