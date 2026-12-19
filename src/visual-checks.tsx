import {useState} from 'react'

type Check={
 title:string, needs:string, level:string, idea:string, example:string, labels:string[], views:string[], question:string,
 choices:string[], feedback:string[], correct:number, marks:string, url:string, reading:string
}
export const checks:Record<string,Check>={
 'P1.3':{
 title:'Which spring changes length?',needs:'Signed displacement in millimetres',level:'Medium',
 idea:'Two equal masses sit between identical end springs. The centre spring joins them. Both positions are measured from rest, with right positive. Its change in length is right displacement minus left displacement.',
 example:'Both move 3 mm left. The change is −3 − (−3) = 0 mm. The end springs still act. This is a snapshot of a mode, a pattern of motion that keeps its shape.',
 labels:['Together','Apart'],views:['Both move right by 4 mm.','Left moves 4 mm left. Right moves 4 mm right.'],
 question:'From rest to the “apart” snapshot, what happens to the centre spring? Explain why the other pattern differs.',
 choices:['It stretches by 4 mm','It stretches by 8 mm','It stays the same length'],correct:1,
 feedback:['You counted only one end. Both ends move away from the centre.','Right minus left gives +4 − (−4) = +8 mm. Together the same calculation gives +4 − (+4) = 0.','Equal sizes cancel only when the signed displacements are the same.'],
 marks:'1 mark for the signed difference, 1 for 8 mm of stretch, 1 for explaining why equal motion cancels.',
 url:'https://linqs.stanford.edu/EducationalModules/2026_QuantumHardware/m14.html',reading:'Stanford · Coupled oscillators and normal modes'
 },
 'P3.3':{
 title:'Where is the current?',needs:'Rates, area and scientific notation',level:'Hard',
 idea:'Charge travels along the wire. In the ideal vacuum gap no electrons cross. A changing electric field still contributes to the magnetic field. The displacement current is ε₀ times the rate of change of electric flux. Take ε₀ ≈ 8.85 × 10⁻¹² F/m.',
 example:'For a uniform perpendicular field increasing at 2 × 10⁸ V/(m·s) over 20 cm², the area is 0.002 m². The current is 8.85 × 10⁻¹² × 0.002 × 2 × 10⁸ A = 3.54 µA. The wire carries the same magnitude in this ideal charging model.',
 labels:['Uniform field','Two regions'],views:['The whole 20 cm² patch has rate 2.','Rates are 1 on 5 cm² and 3 on 15 cm², both in the same direction.'],
 question:'In the two-region snapshot, rates are in 10⁸ V/(m·s). What is the total displacement current to two decimals? Explain why the simple mean fails.',
 choices:['3.54 µA','0 µA','4.43 µA'],correct:2,
 feedback:['The faster region is three times larger. Weight each rate by its area.','Zero conduction across the gap still allows changing flux.','The flux rate is (5 × 1 + 15 × 3) × 10⁻⁴ × 10⁸ = 5 × 10⁵ V·m/s. Multiplying by ε₀ gives 4.425 µA, or 4.43 µA rounded half up.'],
 marks:'1 mark for converting areas, 1 for summing the two flux rates, 1 for the current with units. This is an idealised flux map, ignoring fringe fields.',
 url:'https://openstax.org/books/university-physics-volume-2/pages/16-1-maxwells-equations-and-electromagnetic-waves',reading:'OpenStax · Maxwell’s correction'
 },
 'C1.5':{
 title:'Track the empty state',needs:'Read an energy axis from low to high',level:'Easy',
 idea:'A band is a range of allowed energies. Each dot represents an occupied state and each ring an empty state. A gap has no allowed states. Energy increases upwards.',
 example:'Filling an available state within the lower band adds a dot there. Promoting an electron instead leaves an empty state, called a hole, in the lower band and places one electron above the gap.',
 labels:['Initial','Snapshot A','Snapshot B'],views:['Three occupied lower states. The upper band is empty.','Four occupied states below, none above.','Two occupied states below, one above.'],
 question:'Compare each snapshot separately with Initial. Which shows promotion across the gap without adding or losing an electron?',
 choices:['Snapshot B','Snapshot A','Both snapshots'],correct:0,
 feedback:['B keeps three electrons in total. One lower dot disappears and a new upper dot appears. The extra lower vacancy is a hole.','A has gained a lower electron and still has no upper electron.','Count occupied states in both bands. Only one snapshot preserves the initial total.'],
 marks:'1 mark for B, 1 for conserving electron count, 1 for locating the new vacancy.',
 url:'https://openstax.org/books/university-physics-volume-3/pages/9-5-band-theory-of-solids',reading:'OpenStax · Band theory of solids'
 },
 'C2.3':{
 title:'Which way will A move?',needs:'Mole fraction and the sign of a logarithm',level:'Medium',
 idea:'Chemical potential μ measures the change in Gibbs energy per mole added at fixed temperature, pressure and amounts of the other species. Only A can pass. Use two ideal solutions at the same temperature and pressure with the same standard state. Define positive transfer as left to right.',
 example:'For an infinitesimal transfer, the Gibbs energy change per mole transferred is Δμ = μᵣ − μₗ = RT ln(xᵣ/xₗ), where x is the mole fraction of A. At 0.75 left and 0.25 right the ratio is 1/3. Its log is negative. Positive transfer lowers Gibbs energy.',
 labels:['Original','Change composition','Equal fractions'],views:['Left 0.75, right 0.25.','Left 0.25, right 0.50.','Both sides 0.50.'],
 question:'After changing composition to 0.25 left and 0.50 right, which sign describes spontaneous initial transfer? Explain the sign of Δμ as well.',
 choices:['Positive transfer','Negative transfer','Zero transfer'],correct:1,
 feedback:['Δμ is positive, so positive transfer would increase Gibbs energy.','The ratio is 2, so RT ln 2 is positive. A moves from higher μ on the right to lower μ on the left. Then Δμ times the signed amount is negative.','Compare fractions. Zero net transfer at equilibrium requires equal chemical potentials.'],
 marks:'1 mark for the ratio 2, 1 for positive Δμ, 1 for negative transfer with a reason.',
 url:'https://www.atmos.albany.edu/daes/atmclasses/atm505/content_2023/Atmospheric_Aerosols/ATM505-Aerosol-2-ProcessesThermodynamics.pdf#page=7',reading:'University at Albany · Ideal solutions'
 },
 'E1.3':{
 title:'Leakage or overload?',needs:'Subtract two current readings in amperes',level:'Medium',
 idea:'Diagram only. Never test a fault or touch wiring. A residual current circuit-breaker without integral overcurrent protection (plain RCCB) detects an imbalance between outgoing and returning currents. Overload means too much current for a circuit, even if all of it returns.',
 example:'In this simplified single-phase model, 4.00 A out and 3.95 A back differ by 0.05 A. That is a residual current. A trip cannot be predicted without the device characteristics.',
 labels:['Case A','Case B'],views:['Outgoing 4.00 A. Returning 3.95 A.','Both readings are 14 A. The example circuit rating is 10 A.'],
 question:'In case B, which condition exists and which protective function is needed? Explain why a plain RCCB alone is insufficient.',
 choices:['Leakage only','No fault because readings agree','Overload with zero residual current'],correct:2,
 feedback:['Subtract the two readings to find residual current.','Balance says nothing about whether the current exceeds the rating.','14 − 14 = 0 A residual, yet 14 A exceeds 10 A. Overcurrent protection is needed. A plain RCCB has no integral overcurrent protection.'],
 marks:'1 mark for zero imbalance, 1 for comparing the rating, 1 for identifying overcurrent protection. No wiring or trip tests.',
 url:'https://www.services.bis.gov.in/tmp/tbl5_2024-11-08_1156.pdf#page=1',reading:'Bureau of Indian Standards · IS 12640 Part 1'
 }
}
function sketch(skill:string,i:number){
 if(skill==='P1.3'){
 const x=i?86:134,y=266
 return <g>
 <path d="M16 30V112 M344 30V112 M110 25V114 M242 25V114" strokeDasharray="4 4"/>
 {[[16,x-18],[x+18,y-18],[y+18,344]].map(([a,b],k)=><polyline key={a} stroke={k===1?'var(--accent)':'currentColor'} strokeWidth="2.5" points={Array.from({length:17},(_,j)=>(a+(b-a)*j/16)+','+(j%2?60:80)).join(' ')}/>)}
 {[x,y].map((cx,k)=><g key={cx}><rect x={cx-18} y="52" width="36" height="36" rx="7" fill="var(--soft)"/><text x={cx} y="76">{k?'R':'L'}</text><text x={cx} y="18">{!k&&i?'← −4':'+4 →'}</text></g>)}
 <text x="180" y="134">Dashed lines mark rest positions</text></g>
 }
 if(skill==='P3.3')return <g>
 <path d="M8 72H55 M55 9V137 M305 9V137 M305 72H352" strokeWidth="4"/>
 {[0,1,2,3].map(j=><g key={j} transform={'translate(0 '+(23+j*32)+')'}><path d="M76 0H156L149 -6 M156 0L149 6" strokeWidth="2.5"/><text x="228" y="4">rate {i?j?3:1:2}</text></g>)}
 {i===1&&<path d="M55 39H305" strokeDasharray="5 5"/>}</g>
 if(skill==='C1.5')return <g>
 <path d="M20 133V10L13 20M20 10L27 20" strokeWidth="2"/>
 {[0,1].map(k=><g key={k}><rect x="45" y={6+90*k} width="295" height="42" rx="6" fill="var(--soft)"/>
 <text x="95" y={32+90*k}>{k?'Lower':'Upper'}</text>
 {[0,1,2,3].map(j=><circle key={j} cx={164+48*j} cy={27+90*k} r="10" fill={(k?j<[3,4,2][i]:i===2&&j===2)?'var(--accent)':'none'} strokeWidth="2"/>)}</g>)}
 <text x="180" y="77">Energy gap</text></g>
 if(skill==='C2.3')return <g>
 {[i===0?3:i===1?1:2,i===0?1:2].map((n,k)=><g key={k} transform={'translate('+(22+k*205)+' 10)'}>
 <rect width="110" height="89" rx="8"/>
 {[0,1,2,3].map(j=><g key={j}><circle r="16" cx={31+48*(j%2)} cy={23+43*Math.floor(j/2)} fill={j<n?'var(--soft)':'none'}/><text x={31+48*(j%2)} y={28+43*Math.floor(j/2)}>{j<n?'A':'B'}</text></g>)}
 <text x="55" y="118">{k?'Right':'Left'} · {n}/4</text></g>)}<text x="180" y="62">+ →</text></g>
 return <g>{['Outgoing','Returning'].map((s,k)=><g key={s} transform={'translate(0 '+(k*48+10)+')'}>
 <text x="54" y="21">{s}</text><rect x="110" y="4" width={i?150:k?42.32:42.86} height="24" fill="var(--soft)"/><text x="302" y="21">{i?'14':k?'3.95':'4.00'} A</text></g>)}
 <path d="M217 4V96" strokeDasharray="4 2" strokeWidth="2"/><text x="217" y="121">10 A rating</text></g>
}

export function VisualCheck({skill}:{skill:string}){
 const data=checks[skill]
 const [view,show]=useState(0),[answer,choose]=useState(-1),[checked,reveal]=useState(false),[why,write]=useState('')
 if(!data)return null
 const {title,needs,level,idea,example,labels,views,question,choices,feedback,correct,marks,url,reading}=data
 return <section className="visual-check box padded stack">
 <small>{skill} · Visual practice · {level} · 3 self-check marks</small>
 <h2>{title}</h2><small>Start with {needs.toLowerCase()}.</small>
 <p>{idea}</p><div className="tip"><strong>Worked example</strong><p>{example}</p></div>
 <div className="row wrap">{labels.map((s,i)=><button key={s} className={view===i?'primary':'secondary'} aria-pressed={view===i} onClick={()=>show(i)}>{s}</button>)}</div>
 <svg role="img" viewBox="0 0 360 145" aria-label={title+' '+views[view]} stroke="currentColor" fill="none" textAnchor="middle">{sketch(skill,view)}</svg>
 <p aria-live="polite">{views[view]}</p>
 <strong>{question}</strong>
 {choices.map((s,i)=><button key={s} className={'pick '+(answer===i?'chosen':'')} aria-pressed={answer===i} onClick={()=>{choose(i);reveal(false)}}>{s}</button>)}
 <label>My reasoning · optional draft<textarea value={why} onChange={e=>write(e.target.value)} rows={2} maxLength={700}/></label>
 <button className="secondary" disabled={answer===-1} onClick={()=>reveal(true)}>Check visual answer</button>
 <div role="status">{checked&&<div className="tip stack"><b>{answer===correct?'Correct choice':'Check the reasoning'}</b>
 <p>{feedback[answer]}</p>{answer!==correct&&<p>{feedback[correct]}</p>}<small>{marks}</small></div>}</div>
 <small>For practice only. Compare your explanation yourself. The draft clears when you leave.</small>
 <a href={url} target="_blank" rel="noreferrer">{reading}</a></section>
}
