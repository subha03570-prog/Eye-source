import {useState,type ReactNode} from 'react'

const accent='var(--accent)'
function Chart({caption,children}:{caption:string,children:ReactNode}){
 return <svg role="img" aria-label={caption} width="100%" viewBox="0 0 300 186" style={{maxWidth:500,alignSelf:'center'}}>
 <g stroke="currentColor" fill="none" strokeWidth="1.7">{children}</g></svg>
}
const fixed=(v:number,d=2)=>Number(v.toFixed(d)).toString()
function lab(title:string,question:string,visual:ReactNode,label:string,start:number,end:number,value:number,change:(n:number)=>void,result:string,why:string){
 return <section className="demo stack"><b>{title}</b><p>{question}</p>{visual}
 <label>{label}<input type="range" min={start} max={end} step="1" value={value} onChange={e=>change(+e.target.value)}/></label>
 <output aria-live="polite"><strong>{result}</strong></output>
 <details><summary>How to read the result</summary><p>{why}</p></details></section>
}
export function ScienceLab({id}:{id:string}){
 const [v,set]=useState(id==='M4'?2:id==='P4'?1:id==='P3'?30:id==='C4'?4:id==='C3'?0:id==='C5'?10:2)
 switch(id){
 case 'M2':{
  const y=v
  return lab('Cut a surface into curves','Take the surface z = x² + y². Hold y fixed, then move along x. The dot is at x = 1. Can a higher curve have the same slope there?',
  <Chart caption={'The vertical slice at y='+y+' is a parabola shifted up by '+y*y+'. Its tangent at x=1 has slope 2.'}>
   <path d="M22 162H284M150 14V174" opacity=".55"/>
   <path d="M34 103Q150 221 266 103" strokeDasharray="4 4"/>
   <g transform={'translate(0,'+(-6.5*y*y)+')'}>
    <path d="M34 103.5 Q150 220.5 266 103.5" stroke={accent} strokeWidth="3"/>
    <path d="M111.333 181.5L266 129.5" stroke="var(--green)"/>
    <circle cx={150+116/3} cy="155.5" r="4" fill={accent}/></g>
   <text x="6" y="26">z</text><text x="281" y="181">x</text><text x="37" y="178">−3</text><text x="250" y="178">3</text>
  </Chart>,'Fixed y · '+y,0,3,v,set,'Height = '+(1+y*y)+' · ∂z/∂x = 2',
  'The dashed curve has y = 0. Changing y adds the same amount to every height on this slice. In the difference quotient that constant cancels. Only the derivative of x² survives, giving 2x. The other partial derivative would hold x fixed instead.')
 }
 case 'M3':{
  const r=10*v
  return lab('Why polar area needs a radius','Keep a sector’s angle at 60° and its radial thickness at one unit. Move the strip away from the centre. Does the added area stay the same?',
  <Chart caption={'A circular strip of thickness one between radii '+v+' and '+(v+1)+'.'}>
   <path d="M28 153H265M28 153L104 21" opacity=".65"/>
   <path d={'M'+(28+r)+' 153h10 A'+(r+10)+' '+(r+10)+' 0 0 0 '+(28+(r+10)/2)+' '+(153-(r+10)*Math.sqrt(3)/2)+' l-5 8.660254 A'+r+' '+r+' 0 0 1 '+(28+r)+' 153Z'} fill={accent} fillOpacity=".32" stroke={accent}/>
   <text x="175" y="44">Δr = 1</text><text x="175" y="67">θ = π/3</text><text x="22" y="174">0</text><text x="164" y="174">radius →</text>
  </Chart>,'Inner radius r · '+v,1,13,v,set,'Exact strip area = '+fixed(Math.PI*(2*v+1)/6,3)+' square units',
  'This is one sixth of a circular ring. Subtract the inner disc area from the outer disc area, then divide by six. The result is π(2r+1)/6. For a very thin strip the arc length approaches r times the angle in radians. Multiplying by radial thickness gives the polar area factor r dr dθ.')
 }
 case 'M4':{
  return lab('When do two equations determine a point?','The first line is y = x. The second is y = mx + 1. Move m through 1. What happens to the common solution?',
  <Chart caption={v===1?'Two parallel distinct lines.':'Intersection at x and y equal to '+fixed(1/(1-v))}>
   <path d="M35 90H265M150 16V169" opacity=".4"/>
   <path d="M90 150L210 30" stroke={accent} strokeWidth={3}/>
   <line x1={150-52/Math.max(1,Math.abs(v))} y1={65+v*52/Math.max(1,Math.abs(v))} x2={150+52/Math.max(1,Math.abs(v))} y2={65-v*52/Math.max(1,Math.abs(v))} stroke="var(--green)" strokeDasharray="5 3" strokeWidth={3}/>
   {v!==1&&<circle cx={150+25/(1-v)} cy={90-25/(1-v)} r="4" fill="currentColor"/>}
   <text x="269" y="95">x</text><text x="15" y="20">y = x</text><text x="16" y="178">Dashed · y = mx + 1</text>
  </Chart>,'Slope m · '+v,-2,3,v,set,v===1?'No common point. The intercepts differ.':'Unique solution · x = y = '+fixed(1/(1-v),3),
  'Subtract the equations to get (1−m)x = 1. At m = 1 the left side is zero for all x. The coefficient matrix has rank one, but the augmented matrix has rank two. If the intercept were also identical, the two lines would coincide and the system would have infinitely many solutions.')
 }
 case 'P3':{
  const t=v*Math.PI/180
  return lab('Measure magnetic flux','A uniform magnetic field B of 0.5 T points right. The loop has area 2 m². Change the angle between B and the positive normal, perpendicular to the loop.',
  <Chart caption={'The loop is viewed edge-on. Its normal makes an angle '+v+' degrees with the field.'}>
   {[32,62,92,122,152].map(y=><path d={'M18 '+y+'h261m-8 -4l8 4-8 4'} opacity=".42" key={y}/>)}
   <g transform={'rotate('+(-v)+' 148 93)'}><path d="M148 35V151" stroke={accent} strokeWidth="6"/><path d="M148 93h72m-9 -5l9 5-9 5" strokeWidth="3"/></g>
   <text x="242" y="21">B →</text><text x="14" y="179">Thick line · loop edge</text>
  </Chart>,'Normal angle · '+v+'°',0,180,v,set,'Signed flux = '+fixed(Math.cos(t),3)+' Wb',
  'Only the field component B cos θ parallel to the normal contributes. Multiply it by area. At 0° the flux is +1 weber. At 90° the field lies in the plane of the loop. At 180° field lines cross the opposite face and flux is negative. Choosing the opposite positive normal reverses the sign.')
 }
 case 'P4':{
  const path=(squared:boolean)=>Array.from({length:241},(_,i)=>{
   const wave=Math.sin(Math.PI*i*v/240)
   return (30+i)+','+(squared?155-51*wave**2:54-34*wave)
  }).join(' ')
  return lab('A particle in an infinite well','A particle is confined between x = 0 and x = L. Select the positive integer state n. Compare the signed wavefunction with the probability density.',
  <Chart caption={'State '+v+' has '+(v-1)+' interior zeroes in the density. Probability density is never negative.'}>
   <path d="M30 13V161M270 13V161M30 54H270M30 155H270" opacity=".58"/>
   <polyline points={path(false)} stroke={accent} strokeWidth="2.6"/>
   <polyline points={path(true)} stroke="var(--green)" strokeWidth="2.6"/>
   <text x="6" y="55">ψ</text><text x="1" y="132">|ψ|²</text><text x="26" y="179">0</text><text x="262" y="179">L</text>
  </Chart>,'State n · '+v,1,5,v,set,'Interior nodes · '+(v-1)+' · Eₙ/E₁ = '+v*v,
  'The walls force the wavefunction to vanish at both ends. Only whole numbers of half-waves fit. Squaring the amplitude removes its sign. Probability in an interval is area under the normalised density curve. Both curves here are scaled to their own peak. The energy rises with n squared because the wavelength falls as 1/n.')
 }
 case 'P5':{
  const eg=v/10
  return lab('Can a photon bridge the gap?','Take an ideal direct-gap semiconductor and photons of energy 1.50 eV. Vary the forbidden energy gap. The horizontal bands show allowed electronic energies.',
  <Chart caption={'The upper band begins '+eg+' eV above the lower band. The arrow represents 1.5 eV.'}>
   <rect x="18" y="140" width="264" height="34" fill={accent} fillOpacity=".16"/>
   <rect x="18" y="8" width="264" height={132-34*eg} fill={accent} fillOpacity=".16"/>
   <path d="M255 140V89l-6 9m6 -9l6 9" stroke="var(--green)" strokeWidth={3}/>
   <text x="29" y="162">Valence band</text><text x="29" y={128-34*eg}>Conduction band</text>
  </Chart>,'Band gap · '+eg.toFixed(1)+' eV',1,25,v,set,eg<=1.5?'Photon meets the energy threshold.':'Energy shortfall · '+fixed(eg-1.5)+' eV',
  'A valence electron needs at least the band-gap energy to reach an empty conduction state. The photon can leave behind a hole. Meeting the energy condition alone does not guarantee absorption. This simplified picture leaves out defects, excitons, transition probabilities and indirect-gap processes.')
 }
 case 'C1':{
  const b=Math.min(v,2),a=Math.max(v-2,0)
  return lab('From two 1s orbitals to a bond','In a simple molecular-orbital diagram, place up to four electrons in the lower bonding orbital and the upper antibonding orbital. Each orbital holds at most two with opposite spins.',
  <Chart caption={b+' bonding electrons and '+a+' antibonding electrons.'}>
   <path d="M15 90H72 M228 90H285 M112 35H188 M112 145H188"/>
   <path d="M72 90L112 35M72 90L112 145M188 35L228 90L188 145" opacity=".45" strokeDasharray="3 3"/>
   <text x="22" y="82">1s</text><text x="241" y="82">1s</text>
   <text x="148" y="26" textAnchor="middle" style={{fontSize:24}}>{'↑↓'.slice(0,a)}</text><text x="148" y="135" textAnchor="middle" style={{fontSize:24}}>{'↑↓'.slice(0,b)}</text>
   <text x="150" y="54" textAnchor="middle">σ* antibonding</text><text x="150" y="166" textAnchor="middle">σ bonding</text>
  </Chart>,'Electron count · '+v,1,4,v,set,'Bond order = ('+b+' − '+a+')/2 = '+((b-a)/2),
  'Two atomic orbitals combine into two molecular orbitals. The lower one increases electron density between the nuclei. Electrons in the upper one counteract bonding. Subtract their populations and divide by two. This model predicts a single bond for H₂ and no net covalent bond for the corresponding four-electron filling.')
 }
 case 'C2':{
  const n=v/10
  return lab('Read a first-order decay curve','Start with 8 mmol/L. The concentration halves every ten minutes. Move along the time axis. Is the amount lost in each interval constant?',
  <Chart caption={'At '+v+' minutes concentration is '+fixed(8*2**(-n),3)+' millimoles per litre.'}>
   <path d="M42 15V150H282"/>
   <polyline stroke={accent} strokeWidth={3} points={Array.from({length:121},(_,i)=>(42+i*2)+','+(150-128*2**(-i/30))).join(' ')}/>
   <path d={'M'+(42+6*v)+' 150V'+(150-128*2**(-n))+'H42'} strokeDasharray="5 3"/>
   <circle cx={42+6*v} cy={150-128*2**(-n)} r={4} fill="currentColor"/>
   <text x="20" y="28">8</text><text x="18" y="152">0</text><text x="87" y="20">mmol/L</text>
   {[0,10,20,30,40].map(x=><text x={42+x*6} textAnchor="middle" y="172" key={x}>{x}</text>)}
  </Chart>,'Time · '+v+' min',0,40,v,set,'Concentration · '+fixed(8*2**(-n),3)+' mmol/L',
  'The same fraction disappears in each ten-minute interval. The absolute drop shrinks from 4 to 2 to 1 mmol/L. For first-order decay c = c₀ exp(−kt). Set c/c₀ to 1/2 after ten minutes. Taking logarithms gives k = ln 2 / 10 per minute. The calculation assumes constant temperature and rate coefficient.')
 }
 case 'C3':{
  const volts=1.1-.05916*v/2
  return lab('Concentration and cell potential','For Zn + Cu²⁺ → Zn²⁺ + Cu at 25 °C take E° = 1.10 V. Pure solids have unit activity. Adjust the logarithm of the zinc-ion to copper-ion activity ratio Q.',
  <Chart caption={'A zinc anode releases electrons towards a copper cathode. Cell voltage is '+fixed(volts,4)+' volts.'}>
   <path d="M63 122V28H238V122M112 21L124 28L112 35"/>
   <path d="M18 71V148H116V71M184 71V148H282V71M91 115V65H211V115" strokeWidth={3}/>
   <path d="M63 70V125M238 70V125" strokeWidth={13} stroke={accent}/>
   <text x="115" y="18">e⁻ →</text><text x="86" y="58">Salt bridge</text>
   <text x="28" y="172">Zn · anode</text><text x="178" y="172">Cu · cathode</text>
  </Chart>,'log₁₀ Q · '+v,-4,4,v,set,'Q = 10^('+v+') · E = '+volts.toFixed(4)+' V',
  'The electron count is two. Use E = E° − (0.05916/2) log₁₀ Q. Raising Q by a factor of ten lowers the potential by 29.58 mV. When Q = 1 the logarithm vanishes. The salt bridge carries ions while electrons travel through the external connection. This diagram represents the reaction direction, not a measured current.')
 }
 case 'C4':{
  const soft=v,remaining=10-v
  return lab('Check a water-softening balance','In a model sample each square denotes 10 mg/L of hardness expressed as CaCO₃. The original hardness is 100 mg/L. Decide how much a treatment has removed.',
  <Chart caption={soft+' of ten parts removed, '+remaining+' left in the water.'}>
   {Array.from({length:10},(_,i)=><rect key={i} x={13+(i%5)*56} y={18+Math.floor(i/5)*58} width="48" height="48" strokeDasharray={i<soft?'4 4':undefined} fill={accent} fillOpacity={i<soft?0:.55}/>)}
   <text x="16" y="157">Dashed · removed</text><text x="16" y="179">Filled · remaining</text>
  </Chart>,'Removed · '+soft*10+' mg/L as CaCO₃',0,10,v,set,'Residual hardness · '+remaining*10+' mg/L · removal '+soft*10+'%',
  'Use the same volume basis and equivalent units on both sides. Subtract the outlet concentration from the inlet concentration, divide by the inlet and multiply by 100. A change in volume requires a mass balance instead. Hardness removal does not certify that a sample is safe to drink.')
 }
 case 'C5':{
  const transmission=10**(-v/10)
  return lab('Absorbance is a logarithmic scale','A reference detector reading is 100 units. Adjust absorbance A. Compare the bar for the sample against the reference.',
  <Chart caption={'Reference 100 units, sample '+fixed(100*transmission,3)+' units.'}>
   <text x="18" y="30">Reference · 100</text>
   <rect x="18" y="42" width="260" height="24" fill={accent} fillOpacity=".22"/>
   <text x="18" y="106">Sample · {fixed(100*transmission,3)}</text>
   <rect x="18" y="117" width={260*transmission} height="24" fill={accent}/>
   <text x="18" y="171">Same detector scale</text>
  </Chart>,'Absorbance · '+(v/10).toFixed(1),0,25,v,set,'Transmitted · '+fixed(100*transmission,3)+'%',
  'The fraction transmitted is T = I/I₀. Inverting A = −log₁₀ T gives T = 10 raised to −A. Increasing A by 1 divides the detected signal by 10. The scale uses ratios and has no units. Concentration is proportional to A only under suitable Beer–Lambert conditions.')
 }
 default:return null
 }
}

