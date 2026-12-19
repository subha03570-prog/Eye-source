import type {ReactNode} from 'react'

type Figure = {
  title: string
  alt: string
  art: ReactNode
  read: string
  check: string
}
const accent = 'var(--accent, currentColor)'
const study = (title:string, alt:string, art:ReactNode, read:string, check:string):Figure =>
  ({ title, alt, art, read, check })

const label = (x:number, y:number, text:string, anchor:'start'|'middle'|'end'='middle') =>
  <text x={x} y={y} textAnchor={anchor} style={{fill:'currentColor',stroke:'none',fontSize:15,fontWeight:550}}>{text}</text>
const dot = (x:number,y:number,r=3.3) => <circle cx={x} cy={y} r={r} fill="currentColor" stroke="none"/>
const guide = (d:string) => <path d={d} strokeDasharray="4 4" strokeWidth={1.45} />
const curve = (d:string) => <path d={d} stroke={accent} strokeWidth={2.8}/>
const trace = (fn:(x:number)=>[number,number],steps=160) =>
  curve(Array.from({length:steps+1}, (_,i)=>{
    const [x,y] = fn(i/steps)
    return (i ? 'L':'M')+x.toFixed(2)+' '+y.toFixed(2)
  }).join(' '))
const arrow = (x:number,y:number,theta:number) =>
  <path d="M-8 -4L0 0 -8 4Z" transform={`translate(${x} ${y}) rotate(${theta})`} stroke="none" fill="currentColor" />
const axes = (y:string,x:string) => <>
  <path d="M33 27V137H226" strokeWidth={1.4}/>
  {label(7,17,y,'start')}{label(125,159,x)}
</>
const transistor = (isPNP:boolean) => <g transform={isPNP?'translate(118 0)':undefined}>
  <circle cx="58" cy="82" r="38" strokeWidth="1.2"/>
  <path d="M15 82H50M50 59V105M50 72L80 52V37M50 92L80 112V128"/>
  <path d="M50 59V105" strokeWidth="4"/>
  {isPNP?arrow(54,94.65,-146.31):arrow(76,109.3,33.69)}
  {label(58,18,isPNP?'PNP':'NPN')}{label(7,87,'B')}{label(93,42,'C')}{label(93,134,'E')}
  {label(58,155,isPNP?'Arrow in':'Arrow out')}
</g>

const figures: Record<string,Figure> = {
  E1: study('Why a battery voltage falls under load',
    'Model terminal voltage versus discharge current. The straight line falls from 6 volts at no load to 5 volts at 2 amperes.',
    <>
      {axes('Terminal V','I (A)')}
      {guide('M33 37H209M33 117H209V37')}
      {curve('M33 37L209 117')}
      {dot(33,37)}{dot(209,117)}
      {label(24,42,'6','end')}{label(24,122,'5','end')}{label(33,156,'0')}{label(209,156,'2')}
      {label(161,62,'1 V drop')}
    </>,
    'Read the vertical intercept as the open-circuit voltage. At 2 A the terminal voltage has fallen by 1 V. In the model V = E − Ir, this gives internal resistance r = 1/2 = 0.5 Ω.',
    'At 1 A predict 6 − 0.5 = 5.5 V. The vertical scale is expanded. This idealised line uses constant internal resistance.'),
  E2: study('Follow the current around a divider',
    'A 12 volt source has its positive plate at the top. Two series resistors of 2 and 4 kilohms share the same clockwise current. A marks the junction.',
    <>
      <path d="M41 74V22H144V34M133 34H155V71H133ZM144 71V91M133 91H155V128H133ZM144 128V143H41V94M22 74H60M31 94H51"/>
      {arrow(104,22,0)}{dot(144,81)}{label(15,60,'+')}{label(15,112,'−')}
      {label(80,90,'12 V')}{label(76,44,'I')}{label(125,86,'A')}
      {label(168,58,'2 kΩ','start')}{label(168,115,'4 kΩ','start')}{label(89,162,'0 V')}
    </>,
    'Start at the positive plate, follow the arrow and add the two series resistances. No branch takes current at A. The loop current is 12 V / 6 kΩ = 2 mA.',
    'The lower resistor drops 2 mA × 4 kΩ = 8 V, so A is 8 V above the return. The other drop is 4 V. Together they account for 12 V.'),
  E3: study('Combine resistance and inductive reactance',
    'Impedance triangle with a 4 ohm horizontal leg, a 3 ohm upward leg and a 5 ohm diagonal. The angle is positive.',
    <>
      <path d="M32 129H192V9M177 129V114H192M69 129A37 37 0 0 0 61.6 106.8"/>
      {curve('M32 129L192 9')}{arrow(192,9,-36.87)}
      {label(111,152,'R = 4 Ω')}{label(105,120,'36.9°')}{label(79,53,'|Z| = 5 Ω')}
      {label(214,63,'+j3')}{label(214,87,'Ω')}
    </>,
    'Use the horizontal direction for resistance. An inductor contributes upward reactance. For Z = 4 + j3 Ω the magnitude is √(4² + 3²) = 5 Ω. Its angle is arctan(3/4) ≈ 36.9°.',
    'With 10 V RMS as reference, the current is 10/5 = 2 A RMS and lags by 36.9°. The power factor is 4/5 = 0.8.'),
  E4: study('Read a two-winding transformer',
    'A magnetic core separates the primary and secondary winding symbols. The primary has 300 turns and the secondary 200. No wire joins them.',
    <>
      <path d="M14 45H89q28 9 0 18q28 9 0 18q28 9 0 18q28 9 0 18H14M224 45H149q-28 9 0 18q-28 9 0 18q-28 9 0 18q-28 9 0 18H224M115 33V129M123 33V129"/>
      {[14,224].map(x=><g key={x}>{dot(x,45)}{dot(x,117)}</g>)}
      {label(53,22,'Primary')}{label(185,22,'Secondary')}
      {label(51,85,'30 V AC')}{label(189,85,'20 V AC')}
      {label(53,151,'300 turns')}{label(185,151,'200 turns')}
    </>,
    'The two central lines represent the magnetic core. The labels give the turn counts. Under ideal coupling each turn has the same induced voltage, here 30/300 = 0.10 V RMS.',
    'The secondary gives 200 × 0.10 = 20 V RMS. With an ideal 3 A resistive load, 60 W leave the secondary and the primary draws 60/30 = 2 A.'),
  E5: study('Read the charge left near a junction',
    'Across a p–n junction, stationary negative acceptor ions lie on the left and positive donor ions on the right. The electric field points left from n to p.',
    <>
      <rect x="14" y="36" width="212" height="76" rx="5"/>
      <rect x="74" y="36" width="92" height="76" fill={accent} fillOpacity=".13" stroke="none"/>
      {guide('M74 36V112M166 36V112')}
      {label(44,24,'p')}{label(196,24,'n')}{label(44,81,'holes')}{label(196,81,'e⁻')}
      {[54,77,100].map(y=><g key={y}>{label(96,y,'−')}{label(144,y,'+')}</g>)}
      {label(120,24,'Fixed ions')}
      <path d="M178 130H62"/>{arrow(62,130,180)}{label(120,155,'Electric field')}
    </>,
    'Electrons diffuse from n to p and holes move the other way. Near the junction that leaves positive donor ions on the n side and negative acceptor ions on the p side. The shaded strip is depleted of mobile carriers.',
    'Read the field from + to −. An electron feels a force to the right. At thermal equilibrium drift and diffusion currents cancel, although carriers keep moving.'),
  E6: study('Use the emitter arrow to recognise a BJT',
    'Two transistor symbols. The arrow lies on the emitter. In NPN it points away from the base bar and in PNP it points toward the base bar.',
    <>{transistor(false)}{transistor(true)}</>,
    'B is the base, C is the collector and E is the emitter. In forward-active operation, the arrow shows conventional emitter current. Reverse the transistor type and the current directions reverse.',
    'For the NPN, 2.0 mA entering C plus 0.05 mA entering B means 2.05 mA leave E. Its current gain β is 2.0/0.05 = 40.'),
  EL1: study('Read a scope grid one axis at a time',
    'A sine wave reaches its next peak after four horizontal divisions and spans four vertical divisions from minimum to maximum. Each division represents 0.5 ms horizontally and 0.5 V vertically.',
    <>
      <g opacity=".36" strokeWidth="1">
        {Array.from({length:9},(_,i)=><path key={i} d={`M${24+24*i} 20V146`}/>)}
        {Array.from({length:7},(_,i)=><path key={i} d={`M24 ${20+21*i}H216`}/>)}
      </g>
      <path d="M24 83H216" strokeWidth="1.4"/>
      {trace(t=>[24+192*t,83-42*Math.sin(4*Math.PI*t)])}
      {dot(48,41)}{dot(144,41)}
      <path d="M48 34V26H144V34" strokeWidth="1.5"/>
      {label(96,17,'One cycle')}{label(120,164,'0.5 ms/div  ·  0.5 V/div')}
    </>,
    'The marked peaks are four divisions apart. With the probe correction included, the period is 4 × 0.5 ms = 2 ms. Invert the period in seconds to get 500 Hz.',
    'The waveform spans four vertical divisions, or 2 V peak to peak. The sine wave is centred on zero, so the peak is 1 V and the RMS value is about 0.707 V.'),
  EL2: study('Account for current at one node',
    'The input current of 8 milliamperes enters node A from the left. One branch carries 3 milliamperes upward and a second carries 5 milliamperes to the right.',
    <>
      <path d="M15 97H225M120 97V20"/>
      {dot(120,97,5)}{arrow(84,97,0)}{arrow(120,38,-90)}{arrow(189,97,0)}
      {label(50,82,'8 mA')}{label(186,82,'5 mA')}{label(134,47,'3 mA','start')}
      {label(120,120,'A')}{label(120,151,'+8 − 3 − 5 = 0 mA')}
    </>,
    'Assign a plus sign to currents entering A. The two arrows leaving A give negative terms. Their signed sum vanishes, as expected if no charge builds up.',
    'If the right-hand meter reads 4.9 mA, the residual becomes +0.1 mA. Compare it with instrument uncertainty before interpreting the mismatch.'),
  EL3: study('Add signed source contributions',
    'Signed voltage scale. Source A contributes plus 6 V and source B contributes minus 2 V. The model predicts plus 4 V with both present.',
    <>
      {guide('M94 13V131')}
      {['A','B','Both'].map((name,i)=><g key={name}>
        {label(i===1?15:35,39+40*i,name,'end')}
        <path d={`M94 ${34+i*40}h${[108,-36,72][i]}`} stroke={i===2?accent:'currentColor'} strokeWidth="9" strokeLinecap="butt"/>
      </g>)}
      {label(205,39,'+6','start')}{label(54,79,'−2','end')}{label(172,119,'+4','start')}
      {label(94,150,'0')}{label(168,150,'Voltage (V)')}
    </>,
    'Keep the same two reference terminals for each source. A positive contribution extends right and a negative contribution extends left. Superposition gives +6 − 2 = +4 V for this linear network.',
    'Across a 2 kΩ resistor the combined voltage gives 4²/2000 = 0.008 W. Squaring the individual voltages before adding would lose the cancellation.'),
  EL4: study('Two source models, one load response',
    'Thévenin model on the left, with a 9 volt source in series with 3 ohms. Norton model on the right, with a 3 ampere upward current source in parallel with 3 ohms. The paired terminal dots mark each output.',
    <>
      {label(56,17,'Thévenin')}{label(181,17,'Norton')}
      <path d="M27 75V37H46M46 29H78V45H46ZM78 37H106M27 111V133H106"/>
      <circle cx="27" cy="93" r="18"/>
      <path d="M22 86H32M27 81V91M22 101H32"/>{label(54,99,'9 V','start')}{label(62,63,'3 Ω')}
      <path d="M143 67V37H228M143 103V133H228M202 37V66M194 66H210V104H194ZM202 104V133M143 96V74"/>
      <circle cx="143" cy="85" r="18"/>{arrow(143,74,-90)}
      {label(171,123,'3 A')}{label(190,90,'3 Ω','end')}
      {[106,228].map(x=><g key={x}>{dot(x,37)}{dot(x,133)}</g>)}
      {label(120,159,'Output terminals •')}
    </>,
    'For a linear resistive port, replace 9 V in series with 3 Ω by 9/3 = 3 A in parallel with 3 Ω. The current source points toward the positive terminal at the top.',
    'A 6 Ω load takes 9/(3 + 6) = 1 A in the left model. On the right the same 6 V terminal voltage sends 2 A through 3 Ω and 1 A through the load. Both give 6 W to the load.'),
  EL5: study('Locate both half-power crossings',
    'Normalised series RLC power against frequency. The peak is 1 at 1000 hertz. Half power occurs at 800 and 1250 hertz.',
    <>
      <path d="M27 29V135H229" strokeWidth="1.4"/>
      {guide('M27 85H177V135M87 85V135M127 35V135')}
      {trace(t=>{ const u=.5+t; return [27+200*t,135-100/(1+((u-1/u)/.45)**2)] })}
      {dot(87,85)}{dot(177,85)}{dot(127,35)}
      {label(16,40,'1')}{label(14,90,'½')}{label(6,18,'P / Pmax','start')}
      {label(132,20,'1000 Hz','start')}{label(87,157,'800')}{label(177,157,'1250')}{label(232,157,'Hz','end')}
    </>,
    'In this ideal series model, power in a fixed resistance follows the square of current. The dots on the half-height line therefore represent Imax/√2. The two frequencies lie on opposite sides of resonance.',
    'Subtract 800 Hz from 1250 Hz for a 450 Hz bandwidth. The quality factor is 1000/450 ≈ 2.22. The two frequency gaps from the peak need not be equal.'),
  EL6: study('Hold real power fixed during correction',
    'Power triangle. The horizontal side is 400 W. The initial vertical side is 300 var and the corrected side 100 var. The dashed diagonal shows apparent power before correction.',
    <>
      <path d="M24 140H184V20M173 140V129H184"/>
      {guide('M24 140L184 20')}
      {curve('M24 140L184 100')}
      {dot(184,20)}{dot(184,100)}
      {label(80,35,'Before 500 VA')}
      {label(166,87,'After','end')}
      {label(194,25,'300','start')}{label(194,105,'100','start')}{label(201,65,'var')}
      {label(104,162,'400 W')}
    </>,
    'In this sinusoidal model a capacitor offsets 200 var of the original 300 var. The useful 400 W is unchanged. The apparent power falls from √(400² + 300²) = 500 VA to √(400² + 100²) ≈ 412 VA.',
    'Power factor rises from 400/500 = 0.80 to about 0.97. At a fixed 100 V RMS the line current falls from 5 A to about 4.12 A.'),
  EL7: study('Separate core loss from winding loss',
    'Transformer loss plotted against the fraction of rated current. The dashed horizontal line gives 20 watts of core loss. Total loss rises from 20 watts to 40 watts at half current and 100 watts at rated current.',
    <>
      {axes('Loss (W)','Rated current')}
      {guide('M33 117H223M123 137V97H33M213 137V37H33')}
      {trace(t=>[33+180*t,117-80*t*t])}
      {dot(123,97)}{dot(213,37)}
      {label(26,42,'100','end')}{label(26,102,'40','end')}{label(26,122,'20','end')}
      {label(33,159,'0')}{label(213,159,'100%')}{label(123,83,'50%')}
    </>,
    'Use the supplied test estimates of 20 W core loss and 80 W winding loss at rated current. At fixed voltage and frequency, treat core loss as constant. At a fixed winding resistance the copper loss changes as current squared.',
    'Half rated current gives total loss 20 + 80 × 0.5² = 40 W. At rated current it gives 20 + 80 = 100 W. These are estimated losses, separate from the power delivered to the load.'),
  EL8: study('Read a Zener curve near the test point',
    'Reverse current magnitude against reverse voltage magnitude on an expanded voltage scale. The two marked readings are 5.10 volts at 5 milliamperes and 5.20 volts at 15 milliamperes.',
    <>
      {axes('Reverse current (mA)','V')}
      {guide('M33 107H90V137M33 47H190V137')}
      {curve('M35 136Q52 135 65 122L90 107L190 47L220 29')}
      {dot(90,107)}{dot(190,47)}
      {label(24,112,'5','end')}{label(24,52,'15','end')}
      {label(90,158,'5.10')}{label(190,158,'5.20')}
    </>,
    'Both axes show positive magnitudes of reverse readings. The graph zooms in on the knee and the breakdown branch. Calculate the voltage change between the dots, 5.20 − 5.10 = 0.10 V.',
    'The current change is 10 mA or 0.010 A. The local resistance estimate is ΔV/ΔI = 0.10/0.010 = 10 Ω. On these axes that is the reciprocal of the current slope.'),
  EL9: study('Compare a rectified wave with a filtered wave',
    'Illustrative full-wave rectifier. The upper trace has a peak every 10 ms and falls to zero between peaks. On the lower trace a filter holds the voltage above zero between peaks.',
    <>
      {label(12,16,'Without a filter','start')}
      {label(12,97,'With a reservoir capacitor','start')}
      <path d="M20 25V74H220M20 108V144H220" strokeWidth="1.4"/>
      {guide('M70 25V74M170 25V74M70 109V144M170 109V144')}
      {trace(t=>[20+200*t,74-45*Math.abs(Math.sin(t*2*Math.PI))])}
      {trace(t=>{
        const u=(2*t+.5)%1
        const recharge=u<.5?0:Math.cos(Math.PI*(1-u))
        return [20+200*t,144-35*Math.max(Math.exp(-.55*u),recharge)]
      })}
      {label(20,164,'0')}{label(120,164,'10')}{label(219,164,'20 ms','end')}
    </>,
    'Each half of a 50 Hz input contributes one peak. The interval between peaks is 10 ms, so the ripple repeats at 100 Hz. The lower sketch shows a capacitor discharging into the load and recharging near each crest.',
    'For a separate small-ripple estimate, a 12 mA load draws about 0.012 × 0.010 = 0.00012 C between peaks. With 600 μF this corresponds to a fall of about 0.20 V. Only the time axes are shared.'),
  EL10: study('Read one slice of a CE output family',
    'Collector current in milliamperes versus collector-emitter voltage. Curves correspond to fixed base currents of 10, 20 and 30 microamperes. At 3 volts, the middle curve gives 2 milliamperes.',
    <>
      {axes('Collector current (mA)','')}{label(199,158,'VCE')}
      {guide('M113 137V22M33 73H113')}
      {[1,2,3].map(i=><g key={i}>
        {curve(`M33 137Q40 ${137-32*i} 57 ${137-32*i}H167`)}
        {label(175,142-32*i,`${i*10} μA`,'start')}
        {label(25,142-32*i,String(i),'end')}
      </g>)}
      {dot(113,73,4)}{label(113,158,'3 V')}
      {label(188,27,'IB')}
    </>,
    'Each idealised trace holds base current IB fixed. Follow the dashed vertical at VCE = 3 V to the 20 μA trace. The collector current IC there is 2 mA. The nearly flat part represents forward-active operation.',
    'At this operating point the transistor dissipates about VCE × IC = 3 × 0.002 = 6 mW at the collector port. The steep low-voltage end models saturation.'),
  EL11: study('Follow an n-channel JFET transfer curve',
    'Saturation drain current versus gate-source voltage. At minus 4 volts the current is zero. At minus 2 volts it is 2 milliamperes. At zero gate bias it reaches 8 milliamperes.',
    <>
      {axes('Drain current (mA)','')}
      {guide('M33 112H123V137M33 37H213V137')}
      {trace(t=>[33+180*t,137-100*t*t])}
      {dot(33,137)}{dot(123,112)}{dot(213,37)}
      {label(23,42,'8','end')}{label(23,117,'2','end')}
      {label(33,159,'−4')}{label(123,159,'−2')}{label(213,159,'0')}
      {label(94,62,'VGS (V) →')}
    </>,
    'Keep drain voltage fixed high enough for the saturation model over the conducting range. The diagram uses cutoff VP = −4 V and zero-gate current IDSS = 8 mA. The upward bend shows that gain depends on the chosen bias.',
    'At VGS = −2 V the factor 1 − VGS/VP is 0.5. Square this before multiplying by 8 mA. The model gives 2 mA, one quarter of IDSS.'),
  EL12: study('Trace the non-inverting feedback path',
    'Op-amp triangle with input connected to plus. A feedback resistor of 8 kilohms joins the output to minus. A resistor of 2 kilohms joins minus to ground.',
    <>
      <path d="M81 12V100L162 56ZM15 34H81M162 56H220M193 56V124H158M158 115H128V133H158ZM128 124H75V78H81M75 124H61M61 115H31V133H61ZM31 124H15V144M4 144H26M8 150H22M12 156H18"/>
      {dot(193,56)}{dot(75,124)}
      {label(94,40,'+')}{label(94,83,'−')}{label(15,24,'Vin','start')}{label(220,44,'Vout','end')}
      {label(45,106,'2 kΩ')}{label(143,157,'8 kΩ')}
    </>,
    'Follow the lower path from output to ground. The minus input sees 2/(8 + 2) = 1/5 of the output voltage. Under stable, linear negative feedback it is nearly equal to Vin, the voltage at the plus input.',
    'For +0.30 V input the predicted output is +1.50 V. Check by dividing +1.50 V by five. This ideal calculation assumes enough output swing and omits the supply rails.'),
}

export function EngineeringFigures({id}:{id:string}) {
  const item = Object.hasOwn(figures,id) ? figures[id] : undefined
  if (!item) return null
  return <figure className="demo stack" style={{margin:0}}>
    <strong>{item.title}</strong>
    <svg role="img" aria-label={item.alt} viewBox="0 0 240 170" width="100%"
      style={{display:'block',maxWidth:370,marginInline:'auto',height:'auto'}}
      stroke="currentColor" fill="none" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
      {item.art}
    </svg>
    <figcaption className="stack" style={{gap:8}}>
      <p>{item.read}</p>
      <p>{item.check}</p>
      <small>Illustrative model for study. Use the supplied values on paper. Practical work requires instructor supervision.</small>
    </figcaption>
  </figure>
}
