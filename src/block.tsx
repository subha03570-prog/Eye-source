import {useState} from 'react'

// The front is z = 0. Positive z goes towards the back. The tall half is on the left.
type Vec=[number,number,number]
const profile=[[0,0],[60,0],[60,20],[30,20],[30,40],[0,40]]
const cap=(z:number):Vec[]=>profile.map(([x,y])=>[x,y,z])
const faces=[
 {points:cap(0),normal:[0,0,-1],shade:0},{points:cap(30),normal:[0,0,1],shade:0},
 ...profile.map(([x,y],i)=>{
 const [X,Y]=profile[(i+1)%profile.length]
 const points:Vec[]=[[x,y,0],[X,Y,0],[X,Y,30],[x,y,30]]
 return {points,normal:[Y-y,x-X,0],shade:x===X?1:2}
 })]

export function projection(yaw:number,tilt:number){
 const a=yaw*Math.PI/180,b=tilt*Math.PI/180
 const sa=Math.sin(a),ca=Math.cos(a),sb=Math.sin(b),cb=Math.cos(b)
 function project([x,y,z]:Vec){
  x-=30;y-=20;z-=15
  return [180+3.6*(x*ca+z*sa),145-3.6*(y*cb+(z*ca-x*sa)*sb)]
 }
 return faces.flatMap(({points,normal:[x,y,z],shade},i)=>{
  if(x*sa*cb+y*sb-z*ca*cb<1e-7)return []
  return [{i,shade,points:points.map(p=>project(p).join(',')).join(' ')}]
 }).sort((a,b)=>a.i===5?1:b.i===5?-1:a.i-b.i)
}
function Views(){
 return <div className="box padded stack">
 <strong>Fixed orthographic views · mm</strong>
 <svg role="img" aria-label="Front stepped outline is 60 wide and 40 high on the left, 20 high on the right. Top is a 60 by 30 rectangle split at the centre. Right is 30 by 40 with a horizontal edge at height 20." viewBox="0 0 350 214" stroke="currentColor" strokeWidth="2" fill="var(--soft)" textAnchor="middle">
 <path d="M24 38H84V78H144V118H24Z M186 38H246V118H186Z M186 78H246 M24 142H144V202H24Z M84 142V202"/>
 <text x="84" y="23">Front</text><text x="216" y="23">Right</text>
 <text x="195" y="165">Top</text><text x="230" y="191">60 × 30</text>
 <text x="54" y="89">40</text><text x="113" y="104">20</text><text x="279" y="80">20</text>
 </svg>
 <p>The front shows width and height. Looking down hides height, leaving the line where the step changes level. From the right, that same step gives a horizontal edge halfway up. Views are labelled separately, without a projection layout convention.</p>
 </div>
}
export function Block(){
 const [yaw,turn]=useState(32),[tilt,raise]=useState(26),[fixed,toggle]=useState(false)
 const look=(a:number,b:number)=>{turn(a);raise(b)}
 return <section className="box padded stack block-model"><h2>Read a stepped block</h2>
 <p>Start with a 60 × 30 × 20 mm base. The left half rises another 20 mm. Predict which view hides the height of the step.</p>
 <button className="secondary" onClick={()=>toggle(!fixed)}>{fixed?'Show rotating model':'Use static drawings only'}</button>
 {!fixed&&<>
 <svg viewBox="0 0 360 290" role="img" aria-label={'Stepped block at '+yaw+' degrees from front and '+tilt+' degrees above level.'} stroke="currentColor" strokeLinejoin="round" strokeWidth="2">
 {projection(yaw,tilt).map(f=><polygon key={f.i} points={f.points} fill={['var(--soft)','var(--goldbg)','var(--greenbg)'][f.shade]}/>)}
 </svg>
 <div className="row wrap">{(['Front','Right','Top','Reset view'] as const).map((s,i)=><button key={s} className="secondary" onClick={()=>look([0,90,0,32][i],[0,0,90,26][i])}>{s}</button>)}</div>
 <label>Rotate block · {yaw}°<input type="range" min="0" max="360" step="1" value={yaw} onChange={e=>turn(+e.target.value)}/></label>
 <label>Look down · {tilt}°<input type="range" min="0" max="90" step="1" value={tilt} onChange={e=>raise(+e.target.value)}/></label>
 <small>At 90° above level, rotation spins the top view. Use the presets to compare the same orientation.</small></>}
 <Views/></section>
}
