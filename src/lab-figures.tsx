import type { ReactNode } from 'react'

type Point = [x: number, y: number, halfSpan?: number]
type Chart = {
  alt: string
  x: string
  y: string
  xt: number[]
  yt: number[]
  points: Point[]
  second?: Point[]
  dotsOnly?: boolean
  guides?: [Point, Point][]
}
type LabCase = { title: string; visual: ReactNode; readings: string; calculation: string; check: string }

function Grid({alt, children, height = 154}: { alt: string; children: ReactNode; height?: number }) {
  return <svg role="img" aria-label={alt} viewBox={'0 0 250 ' + height}
    style={{background:'var(--paper)', color:'var(--ink)', borderRadius:10, width:'100%', height:'auto', maxWidth:370, marginInline:'auto', breakInside:'avoid'}}
    fill="none" stroke="currentColor" strokeWidth={1.65} strokeLinecap="round" strokeLinejoin="round">
    <title>{alt}</title>
    {children}
  </svg>
}

function Plot({alt,x,y,xt,yt,points,second,dotsOnly,guides}: Chart) {
  const sx = (v:number) => 52 + (v-xt[0])*174/(xt[xt.length-1]-xt[0])
  const sy = (v:number) => 130 - (v-yt[0])*88/(yt[yt.length-1]-yt[0])
  const series = (data:Point[], other = false) =>
    <g color={other ? 'var(--green)' : 'var(--accent)'} stroke="currentColor" strokeWidth={2.25}>
      {!dotsOnly && <polyline strokeDasharray={other?'5 4':undefined} points={data.map(([u,v])=>sx(u)+','+sy(v)).join(' ')}/>}
      {data.map(([u,v,error],i)=><g key={i} transform={'translate('+sx(u)+' '+sy(v)+')'}>
        {error !== undefined && <path strokeWidth={1.6} d={'M-5 '+(sy(v+error)-sy(v))+'h10m-5 0v'+(sy(v-error)-sy(v+error))+'h-5h10'}/>}
        {other ? <rect x="-2.9" y="-2.9" width="5.8" height="5.8" fill="var(--paper)"/> : <circle r="2.4" fill="currentColor"/>}
      </g>)}
    </g>
  return <Grid alt={alt} height={194}>
    <text x="12" y="23" fontWeight="650">{y}</text>
    {yt.map(v=><g key={v}>
      <path d={'M47 '+sy(v)+'H235'} strokeOpacity=".22"/>
      <text x="42" y={sy(v)+5} textAnchor="end">{v}</text>
    </g>)}
    <path d="M52 34V130H235"/>
    {xt.map(v=><g key={v}>
      <path d={'M'+sx(v)+' 130v5'}/>
      <text x={sx(v)} y="159" textAnchor="middle">{v}</text>
    </g>)}
    <text x="139" y="183" textAnchor="middle">{x}</text>
    {guides?.map(([[a,b],[c,d]],i)=><line key={i} x1={sx(a)} y1={sy(b)} x2={sx(c)} y2={sy(d)} strokeDasharray="4 4"/>)}
    {series(points)}
    {second && series(second,true)}
  </Grid>
}

function Pair({children}:{children:ReactNode}) {
  return <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(min(100%, 245px),1fr))',alignItems:'center', gap:12}}>{children}</div>
}

const cases: Record<string,LabCase> = {
  PL1: {
    title:'Do both pivots give the same period?',
    visual:<Pair>
      <Grid alt="Two upright bar orientations. With pivot A above the centre of mass C, AC is 0.40 m. With B above C, BC is 0.60 m.">
        <text x="12" y="21">Pivot A</text><text x="143" y="21">Pivot B</text>
        {[0,1].map(i=><g transform={'translate('+(29+123*i)+' 36)'} key={i}>
          <path d="M0 0v100M-14 0H14M-8 100H8" strokeWidth="3"/>
          <circle r="5" fill="var(--paper)"/>
          <circle cy={40+20*i} r="6" fill="currentColor" color="var(--accent)" stroke="currentColor"/>
          <text x="12" y={45+20*i}>C</text>
          <text x="11" y={21+10*i}>{i?'0.60':'0.40'} m</text>
          <text x="13" y="105">{i?'A':'B'}</text>
        </g>)}
      </Grid>
      <Plot alt="Model bar period falls to a minimum then rises. Distances 0.4 and 0.6 m give about 2.006 s." x="Distance from C (m)" y="Period (s)" xt={[0.2,0.4,0.6,0.8]} yt={[1.9,2.15,2.4]}
        points={[[.2,2.374],[.3,2.104],[.4,2.006],[.5,1.986],[.6,2.006],[.7,2.049],[.8,2.104]]} guides={[[[.2,2.006],[.8,2.006]]]}/>
    </Pair>,
    readings:'C marks the centre of mass. The dashed line crosses the model bar curve at two unequal distances. Opposite pivots are 1.000 ± 0.001 m apart. The 20-cycle records are 40.10 and 40.14 s, each with independent uncertainty 0.04 s.',
    calculation:'The difference is 0.04 s, below the combined uncertainty √2 × 0.04 = 0.057 s. Treat the two periods as matched. Mean T = 40.12/20 = 2.006 s. Then g = 4π² × 1.000/T² = 9.811 m/s².',
    check:'The timing contribution to T is 0.04/(20√2) = 0.00141 s. Combine the relative length uncertainty 0.001 and twice the relative timing uncertainty in quadrature. This gives g = 9.811 ± 0.017 m/s². A large period mismatch would invalidate this shortcut.'
  },
  PL2: {
    title:'One set of periods, two different slopes',
    visual:<Pair>
      <Plot alt="Squared period versus mass. A rise of 0.404 squared seconds corresponds to a mass change of 0.20 kg." x="Added mass (kg)" y="Period squared (s²)" xt={[0,.1,.2,.3]} yt={[0,.35,.7]} points={[[.1,.202],[.2,.404],[.3,.606]]}/>
      <Plot alt="The same change in squared period corresponds to an extension change of 0.100 metre." x="Extension (m)" y="Period squared (s²)" xt={[0,.05,.1,.15]} yt={[0,.35,.7]} points={[[.05,.202],[.1,.404],[.15,.606]]}/>
    </Pair>,
    readings:'Masses 0.10, 0.20 and 0.30 kg correspond to extensions 0.050, 0.100 and 0.150 m. The recorded T² values are 0.202, 0.404 and 0.606 s².',
    calculation:'On the mass graph the slope is (0.606 − 0.202)/0.20 = 2.02 s²/kg. Spring stiffness k = 4π²/2.02 = 19.54 N/m. On the extension graph the slope is 0.404/0.100 = 4.04 s²/m. Gravity g = 4π²/4.04 = 9.77 m/s².',
    check:'At the middle point, kx/m ≈ 19.54 × 0.100/0.20 = 9.77 m/s². This agrees in the linear spring model. Real moving spring mass can shift the intercept, so compare changes across points.'
  },
  PL3: {
    title:'From paired microscope readings to a wavelength',
    visual:<Pair>
      <Grid alt="Reflected dark rings centred at 10 mm. The ninth dark ring spans 7.75 to 12.25 mm. The dark central dot has order zero.">
        {Array.from({length:9},(_,i)=><circle cx="125" cy="71" r={18*Math.sqrt(i+1)} key={i} strokeWidth={[0,3,8].includes(i)?2:1} strokeOpacity={[0,3,8].includes(i)?1:.28}/>)}
        <circle cx="125" cy="71" r="3" fill="currentColor"/>
        <path strokeDasharray="3 3" d="M71 71H179M71 71V126M179 71V126"/>
        <path d="M42 21H96L112 58M191 27H166L150 46M191 98L179 71" stroke="var(--accent)"/>
        <text x="8" y="24">m=1</text><text x="195" y="31">m=4</text><text x="194" y="103">m=9</text>
        <text x="29" y="145">7.75 mm</text><text x="153" y="145">12.25 mm</text>
      </Grid>
      <Plot alt="Squared diameters 2.25, 9 and 20.25 square millimetres correspond to orders 1, 4 and 9." x="Dark order m" y="Diameter squared (mm²)" xt={[1,4,9]} yt={[0,11,22]} points={[[1,2.25],[4,9],[9,20.25]]}/>
    </Pair>,
    readings:'The centre is order 0. For orders 1, 4 and 9 the left/right readings in mm are 9.25/10.75, 8.50/11.50 and 7.75/12.25. In a sheet with order, left and right in columns A–C, D2 = C2 − B2 gives diameter. E2 = D2² gives 2.25, then 9 and 20.25 mm² when copied down.',
    calculation:'Use the two outer data points. Slope = (20.25 − 2.25)/(9 − 1) = 2.25 mm² per order. For a known lens radius of 1,000 mm, λ = 2.25/(4 × 1,000) mm = 562.5 nm. Order 4 lies on the same line.',
    check:'For independent edge uncertainties of 0.005 mm, each diameter has uncertainty √2 × 0.005 mm. Multiply by twice its diameter for the squared value. Combining the end values in quadrature and dividing by eight gives a slope uncertainty of 0.0084 mm² per order, or 2.1 nm in λ. A scale error or uncertain lens radius adds further uncertainty.'
  },
  PL4: {
    title:'Read through the 360° boundary',
    visual:<Grid alt="The unwrapped circular scale goes from 340 degrees at order minus one through 358 at order zero to 376 or 16 degrees at order plus one.">
      <path d="M26 89H224M26 74v29M125 74v29M224 74v29"/>
      {Array.from({length:17},(_,i)=><line key={i} x1={37+11*i} x2={37+11*i} y1="84" y2="94"/>)}
      <path d="M26 65V54H125V65M125 54H224V65" stroke="var(--accent)"/>
      <g textAnchor="middle">
        <text x="26" y="25">−1</text><text x="125" y="25">Zero</text><text x="224" y="25">+1</text>
        <text x="75" y="47">18°</text><text x="175" y="47">18°</text>
        <text x="26" y="121">340°</text><text x="125" y="121">358°</text><text x="224" y="121">16°</text>
        <text x="125" y="145">Unwrapped scale · 2° per tick</text>
      </g>
    </Grid>,
    readings:'The same orange line appears at 340° and 16° in opposite first orders. Each reading has an independent uncertainty of 0.10°. The central image is at 358°. Treat the grating spacing as known.',
    calculation:'Write 16° as 376°. The smaller separation is 376° − 340° = 36°. The central reading checks the midpoint. Half the separation is 18°. At 500 lines/mm, spacing is 2,000 nm. For normal incidence, λ = 2,000 sin 18° = 618 nm.',
    check:'Half the combined angular uncertainty is 0.071° or 0.00123 rad. Multiply by 2,000 cos 18° to get about 2.35 nm. Different colours or unequal order numbers would spoil this comparison. Never look into a beam.'
  },
  PL5: {
    title:'Separate the apex angle from the turning point',
    visual:<Pair>
      <Grid alt="Symmetric prism ray bends toward the base. Dashed lines are perpendicular to the entry and exit faces.">
        <path d="M125 15L54 138H196Z"/>
        <path d="M32 40L149 108M218 40L101 108" strokeDasharray="4 4"/>
        <path d="M7 99L94 69H156L243 99M51 76l9 5-5 9M190 73l5 9-9 5" stroke="var(--accent)" strokeWidth="2.5"/>
        <text x="125" y="51" textAnchor="middle">A</text>
        <text x="8" y="26">Normal</text><text x="181" y="26">Normal</text>
        <text x="125" y="127" textAnchor="middle">Prism</text>
      </Grid>
      <Plot alt="Minimum deviation 38 degrees at incidence 49 degrees. The readings on both sides are higher." x="Incidence (°)" y="Deviation (°)" xt={[39,44,49,54,59]} yt={[38,39,40]} points={[[39,39.87],[44,38.41],[49,38],[54,38.35],[59,39.34]]}/>
    </Pair>,
    readings:'The sketch shows directions only. In a reflection record the two face reflections are at 15° and 135°. Their separation equals twice the apex angle, so A = 120°/2 = 60°. In a separate transmission record, the direct ray is at 220°.',
    calculation:'The same spectral line reaches a turning reading of 258°, bracketed by 258.41° and 258.35°. Minimum deviation is 258° − 220° = 38°. Thus n = sin[(60° + 38°)/2] / sin(60°/2) ≈ 1.509 relative to air.',
    check:'At the minimum both outside angles are 49°. Verify 2 × 49° − 60° = 38°. Treat uncertainty in the apex and the fitted turning point separately. The lowest sampled value can miss the exact minimum.'
  },

  PL6: {
    title:'Why the direction of a shift matters',
    visual:<Grid alt="Equal top arms P and Q meet at a detector connected to the balance point of the wire. Unknown X starts at the left, standard S at the right. Distance increases to the right." height={172}>
      <path d="M15 35H49m30 0H171m30 0H235V111H219m-30 0H61m-30 0H15V35M125 35V58M125 84V111M65 129H185l-6-5m6 5-6 5"/>
      <rect x="49" y="28" width="30" height="14"/><rect x="171" y="28" width="30" height="14"/>
      <rect x="31" y="104" width="30" height="14"/><rect x="189" y="104" width="30" height="14"/>
      <circle cx="125" cy="71" r="13"/><path d="M61 111H189" stroke="var(--accent)" strokeWidth="4"/>
      <circle cx="125" cy="111" r="4" fill="currentColor"/>
      <g textAnchor="middle">
        <text x="125" y="20">P = Q</text><text x="64" y="20">P</text><text x="186" y="20">Q</text>
        <text x="125" y="76">G</text><text x="46" y="95">X</text><text x="204" y="95">S</text>
        <text x="125" y="155">Balance wire · cm</text>
      </g>
    </Grid>,
    readings:'The balance diagram omits the source. G shows zero at balance. On this scale a left standard 0.0200 Ω above the right one gives a 45.0 cm position, then 55.0 cm after exchange. A positive shift therefore means the initial left resistance is greater.',
    calculation:'The wire factor is 0.0200/(55.0 − 45.0) = 0.00200 Ω/cm. Now X and a 1.000 Ω standard give 48.0 then 52.0 cm. Thus X − S = 0.00200 × 4.0 = 0.0080 Ω and X = 1.0080 Ω.',
    check:'A shared zero offset cancels in each difference. Independent uncertainties of 0.10 cm give √2 × 0.10 = 0.141 cm per shift. With exact standards the resulting uncertainty is 0.0080 × √[(0.141/4)² + (0.141/10)²] ≈ 0.00030 Ω.'
  },
  PL7: {
    title:'A local slope and a temperature estimate',
    visual:<Pair>
      <Plot alt="Diode current climbs from 1 to 2 to 4 milliamperes at 0.55, 0.58 and 0.61 volts." x="Voltage (V)" y="Diode current (mA)" xt={[.55,.58,.61]} yt={[0,2,4]} points={[[.55,1],[.58,2],[.61,4]]}/>
      <Plot alt="At 20, 30 and 40 degrees Celsius, NTC warming resistances are 12, 8 and 5 kilohms. Cooling gives 12.2, 8.2 and 5.2." x="Temperature (°C)" y="NTC resistance (kΩ)" xt={[20,30,40]} yt={[4,9,14]} points={[[20,12],[30,8],[40,5]]} second={[[20,12.2],[30,8.2],[40,5.2]]}/>
    </Pair>,
    readings:'For the diode, (volts, mA) are (0.55, 1), (0.58, 2) and (0.61, 4). For the negative temperature coefficient sensor, warming dots at 20, 30 and 40 °C give 12, 8 and 5 kΩ. Cooling squares give 12.2, 8.2 and 5.2 kΩ.',
    calculation:'A centred estimate of diode resistance is ΔV/ΔI = 0.06/0.003 = 20 Ω. The static ratio at the middle point is 0.58/0.002 = 290 Ω. For the warming sensor, 10 kΩ is halfway between 12 and 8, so linear interpolation gives about 25 °C.',
    check:'On the cooling branch the estimate becomes 20 + 10 × (12.2 − 10)/4 = 25.5 °C. Report the branch and this discrepancy. Thermal lag could explain some of it. Straight-line interpolation is a local approximation only.'
  },
  PL8: {
    title:'Distinguish the bridge from the specimen',
    visual:<Grid alt="The balance point lies 60 cm from the left end of the 100 cm bridge. A separate specimen has length 1 m and diameter 0.400 mm." height={176}>
      <text x="35" y="23">Left X</text><text x="160" y="23">Right S</text>
      <path d="M15 41H235M15 34V48M147 32V50M235 34V48"/>
      <path d="M15 41H147" stroke="var(--accent)" strokeWidth="4"/>
      <text x="58" y="68">60 cm</text><text x="173" y="68">40 cm</text>
      <text x="15" y="101">Specimen</text><text x="120" y="101">d = 0.400 mm</text>
      <path d="M26 112H224V126H26Z M26 135V147M224 135V147M26 141H224"/>
      <text x="125" y="165" textAnchor="middle">L = 1.000 m</text>
    </Grid>,
    readings:'The reference is 2.00 Ω. The balance reads 60.0 cm with X on the left and 40.0 cm after exchange. The separate specimen has length 1.000 m. Its diameter reading of 0.405 mm includes a positive zero offset of 0.005 mm.',
    calculation:'Initially X = 2 × 60/40 = 3 Ω. After exchange X is on the right, so X = 2 × (100 − 40)/40 = 3 Ω again. The corrected diameter is 0.400 mm = 0.000400 m. Hence ρ = 3π(0.000400)²/(4 × 1.000) = 3.77 × 10⁻⁷ Ω m.',
    check:'A corrected diameter uncertainty of 0.004 mm is 1%. Because area uses d², the diameter alone contributes about 2% or 7.5 × 10⁻⁹ Ω m. Include separate resistance and specimen length uncertainties in a full result.'
  },
  PL9: {
    title:'Two screens, two different distances',
    visual:<Pair>
      <Grid alt="A fibre cone of total diameter 4 cm has radius 2 cm at a screen 10 cm away. The half-angle is measured from the axis." height={134}>
        <path d="M8 60H38L188 30V90L38 60M8 67H38" stroke="var(--accent)"/>
        <path d="M188 15V105M38 60H188" strokeDasharray="4 3"/>
        <text x="10" y="43">Fibre</text><text x="112" y="22">Screen</text><text x="197" y="51">2 cm</text>
        <text x="113" y="119" textAnchor="middle">Axis length 10 cm</text>
      </Grid>
      <Grid alt="A grating screen shows first order dots 7 cm to either side of the centre. Screen distance is 24 cm." height={134}>
        <path d="M37 35V95M37 65L181 23V107L37 65M181 12V119"/>
        <path d="M37 65H181" strokeDasharray="4 3"/>
        {[23,65,107].map(y=><circle key={y} cx="181" cy={y} r="4" color="var(--accent)" fill="currentColor" stroke="currentColor"/>)}
        <text x="9" y="24">Grating</text><text x="192" y="28">+7</text><text x="192" y="70">0</text><text x="192" y="112">−7</text>
        <text x="70" y="119">24 cm</text>
      </Grid>
    </Pair>,
    readings:'Only interpret instructor records. Never look into a fibre, laser beam or reflection. In air a filled fibre gives a 4.0 cm spot at 10.0 cm. The separate grating screen shows first orders at ±7.0 cm around zero, 24.0 cm from the grating.',
    calculation:'For the cone use radius 2.0 cm. NA ≈ 2/√(10² + 2²) = 0.196. For the grating use the distance from zero to one first order. With known spacing 2,000 nm at normal incidence, λ = 2,000 × 7/√(24² + 7²) = 560 nm.',
    check:'For independent uncertainty 0.05 cm in the radius and 0.10 cm in the fibre distance, first-order propagation gives about 0.005 in NA. With 0.10 cm uncertainty each in the grating offset and distance, the wavelength uncertainty is about 8 nm. A shared calibration error requires a correlation check.'
  },
  PL10: {
    title:'Fit LED voltages with the frequency scale intact',
    visual:<Plot alt="Mean thresholds 1.71, 1.89, 2.09 and 2.31 V at 4.5, 5.0, 5.5 and 6.0 times ten to the fourteenth hertz. A dashed straight fit has slope 0.400 V per plotted unit." x="Frequency (10¹⁴ Hz)" y="Threshold (V)" xt={[4.5,5,5.5,6]} yt={[1.6,2,2.4]} points={[[4.5,1.71],[5,1.89],[5.5,2.09],[6,2.31]]} dotsOnly guides={[[[4.5,1.70],[6,2.30]]]}/>,
    readings:'At the same onset criterion, red, orange, green and blue-green LEDs have approximate frequencies 4.5, 5.0, 5.5 and 6.0 in units of 10¹⁴ Hz. Threshold pairs in volts are 1.70/1.72, 1.88/1.90, 2.08/2.10 and 2.30/2.32.',
    calculation:'Fit the means 1.71, 1.89, 2.09 and 2.31 V. With x in plotted units the dashed line is V = 0.400x − 0.100. Its physical slope is 0.400/10¹⁴ V per Hz. Multiply by 1.602 × 10⁻¹⁹ C to estimate h = 6.41 × 10⁻³⁴ J s.',
    check:'Residuals are +0.01, −0.01, −0.01 and +0.01 V. Their squared sum is 0.0004 V². With two fit degrees of freedom and squared x deviations totalling 1.25, the slope standard error is √(0.0004/2/1.25) = 0.0126. This gives ±0.20 × 10⁻³⁴ J s from fit scatter only. Device losses and the onset definition can shift the estimate.'
  },

  CL1: {
    title:'Three calibrated volumes and one uncertainty budget',
    visual:<Grid alt="A graduated burette increases downwards, the pipette has a single delivery mark and the flask a single containment mark. The bottom of each concave meniscus meets the mark." height={177}>
      <path d="M24 38V117L32 124V138M44 38V117L36 124V138M24 47h10M24 56h6M24 65h10M24 74h6M24 83h10M24 92h6M24 101h10"/>
      <path d="M115 34V81Q93 99 115 115V139M129 34V81Q151 99 129 115V139"/>
      <path d="M197 36V82L174 125Q170 136 183 136H225Q238 136 234 125L211 82V36"/>
      <path d="M24 59Q34 71 44 59M115 60Q122 70 129 60M197 60Q204 70 211 60" stroke="var(--accent)" strokeWidth="2.5"/>
      <path d="M16 65H54M106 65H138M188 65H220" strokeDasharray="3 3"/>
      <g textAnchor="middle">
        <text x="35" y="21">Burette</text><text x="122" y="21">Pipette</text><text x="204" y="21">Flask</text>
        <text x="35" y="162">TD</text><text x="122" y="162">TD</text><text x="204" y="162">TC</text>
      </g>
    </Grid>,
    readings:'On the illustrated clear-liquid records, the bottom of the meniscus meets the dashed mark. The burette changes from 1.20 to 11.35 mL, delivering 10.15 mL. The pipette is labelled 10.00 mL to deliver (TD). The flask is labelled 250.0 mL to contain (TC). Only the flask volume enters this stock calculation.',
    calculation:'For mass 1.000 g, purity 0.995, molar mass 100.00 g/mol and volume 0.2500 L, the concentration is 1.000 × 0.995/(100.00 × 0.2500) = 0.03980 mol/L.',
    check:'Assume independent uncertainties of 0.001 g, 0.001 in purity, 0.01 g/mol and 0.0001 L respectively at the calibration temperature. Square the relative contributions 0.001, 0.001/0.995, 0.0001 and 0.0004, sum, then take the square root. The result is 0.00148 relative or about 0.00006 mol/L absolute.'
  },
  CL2: {
    title:'Compare hardness on the same sample basis',
    visual:<Grid alt="A common horizontal scale compares 180 milligrams per litre as calcium carbonate untreated with 110 treated. The difference is 70.">
      <text x="14" y="21">Untreated · 180</text>
      <rect x="14" y="31" width="198" height="12" fill="var(--accent)" stroke="none"/>
      <text x="14" y="68">Treated · 110</text>
      <rect x="14" y="78" width="121" height="12" fill="var(--green)" stroke="none"/>
      <path d="M135 52V44H212V52M14 104H234M14 100v8M124 100v8M234 100v8"/>
      <text x="162" y="65">70</text><text x="10" y="123">0</text><text x="111" y="123">100</text><text x="207" y="123">200</text>
      <text x="125" y="147" textAnchor="middle">mg/L as CaCO₃</text>
    </Grid>,
    readings:'Two fictional records each represent 50.0 mL of original water, with the treated volume restored. At 0.0100 mol/L EDTA the titres are 9.20 and 5.70 mL. Each includes a 0.20 mL blank. Net volumes are 9.00 and 5.50 mL.',
    calculation:'One mole of bound metal corresponds to one mole of EDTA and about 100 g or 100,000 mg of CaCO₃ equivalent. Hardness = 100,000 × 0.0100 × (net titre/50.0). The readings give 180 and 110 mg/L. If treatment removes only temporary hardness, its contribution is 70 mg/L.',
    check:'In a conventional Eriochrome Black T record near pH 10, the indicator shifts from wine-red toward blue as bound metal is released. pH affects binding and indicator colour. A colour change or a volume difference alone cannot justify subtracting results taken on unlike sample bases.'
  },
  CL3: {
    title:'Which two volumes belong in the equation?',
    visual:<Plot alt="Schematic pH falls through a first endpoint P near 4 mL and a second endpoint T near 14 mL. Both volumes are cumulative." x="Acid volume (mL)" y="pH · schematic" xt={[0,4,9,14]} yt={[2,5,8,11]} points={[[0,10.15],[2,9.7],[3.5,9.05],[4,8.34],[4.5,7.6],[9,6.35],[13.5,5.08],[14,3.9]]} guides={[[[4,2],[4,8.34]],[[14,2],[14,3.9]]]}/>,
    readings:'The supplied record uses phenolphthalein fading from pink near P = 4.00 mL and methyl orange changing from yellow toward orange near T = 14.00 mL. The first marks carbonate becoming bicarbonate. The second counts all bicarbonate. Both volumes start at the same origin.',
    calculation:'Each mL of the specified monoprotic acid represents 0.100 mmol. Carbonate is 4.00 × 0.100 = 0.400 mmol. Original bicarbonate is (14.00 − 2 × 4.00) × 0.100 = 0.600 mmol. An entry T = 7.50 mL would imply a negative amount. Check the volumes and the assumed mixture.',
    check:'If the cumulative volume estimates are independent with uncertainty 0.05 mL each, the uncertainty in T − 2P is √(0.05² + 4 × 0.05²) = 0.112 mL or 0.011 mmol at fixed concentration. A common initial reading would correlate the estimates. Indicator endpoints only approximate equivalence.'
  },
  CL4: {
    title:'Count electrons before comparing the iron records',
    visual:<Grid alt="One permanganate ion accepts five electrons corresponding to five iron(II) ions. One dichromate accepts six corresponding to six iron(II) ions." height={168}>
      <text x="13" y="23">MnO₄⁻ → Mn²⁺</text><text x="195" y="23">5 e⁻</text>
      <text x="13" y="91">Cr₂O₇²⁻ → 2 Cr³⁺</text><text x="195" y="91">6 e⁻</text>
      {[5,6].map((n,i)=><g key={n} color={i?'var(--green)':'var(--accent)'} stroke="currentColor">
        {Array.from({length:n},(_,j)=><circle cx={23+36*j} cy={49+66*i} key={j} r="9" fill="currentColor"/>)}
      </g>)}
      <text x="12" y="152">Each dot = one Fe²⁺ oxidised</text>
    </Grid>,
    readings:'For the stated acidic model, MnO₄⁻ + 8H⁺ + 5e⁻ → Mn²⁺ + 4H₂O. The other balance is Cr₂O₇²⁻ + 14H⁺ + 6e⁻ → 2Cr³⁺ + 7H₂O. Each Fe²⁺ → Fe³⁺ + e⁻ supplies one electron.',
    calculation:'Two independent 10.0 mL portions of a 100.0 mL record correspond to 0.150 mmol permanganate and 0.125 mmol dichromate. Either gives 0.750 mmol Fe²⁺. The original total is ten times this. At 55.85 mg/mmol that represents 419 mg of iron initially present as Fe²⁺.',
    check:'A permanganate record can use the first persistent pale pink from slight excess. A dichromate record can use the transition of a separate redox indicator. Require the recorded indicator name and endpoint criterion before comparing results. Unknown competing reductants would distort both estimates.'
  },
  CL5: {
    title:'Turn a shrinking titre difference into a slope',
    visual:<Plot alt="Natural logarithm of remaining fraction declines from zero to minus 2.079 over 30 minutes in three equal steps." x="Time (min)" y="ln(remaining fraction)" xt={[0,10,20,30]} yt={[-2.1,-1,0]} points={[[0,0],[10,-.6931],[20,-1.3863],[30,-2.0794]]}/>,
    readings:'For equal portions the limiting titre at complete conversion is 25.0 mL. At 0, 10, 20 and 30 min the records are 9.0, 17.0, 21.0 and 23.0 mL. Subtraction from 25.0 gives 16, 8, 4 and 2 mL. Each difference is proportional to ester remaining.',
    calculation:'Divide by the initial difference of 16 mL. The fractions 1, ½, ¼ and ⅛ have natural logs 0, −0.693, −1.386 and −2.079. Slope = −2.079/30 = −0.0693 min⁻¹. The rate constant is positive, k = 0.0693 min⁻¹.',
    check:'A 0.10 mL uncertainty in the difference is just 0.625% of 16 mL but 5% of 2 mL. Late points near the limit may warrant lower weight. An uncertain limiting titre affects every point together. A nonpositive difference cannot be logged.'
  },

  CL6: {
    title:'Follow the conductance lines to the same point',
    visual:<Plot alt="The descending branch from 6 to 2 millisiemens and ascending branch from 2 to 4 intersect at 10 mL and 2 millisiemens." x="Base volume (mL)" y="Corrected G (mS)" xt={[0,5,10,15,20]} yt={[0,2,4,6]} points={[[0,6],[5,4],[10,2]]} second={[[10,2],[15,3],[20,4]]} guides={[[[10,0],[10,2]]]}/>,
    readings:'The original acid volume is 25.0 mL. At added volume V the stated dilution correction multiplies the raw conductance by (25 + V)/25. Thus 3.333 mS at 5 mL gives about 4.00 mS. At 15 mL, 1.875 mS becomes 3.00 mS.',
    calculation:'The fitted branches in millisiemens are 6.00 − 0.400V and 0.200V, with V in mL. Equating them gives 6.00/0.600 = 10.0 mL. Both predict 2.00 mS there. For a 1:1 reaction with 0.100 mol/L base, acid concentration = 0.100 × 10.0/25.0 = 0.0400 mol/L.',
    check:'The junction is a fitted estimate. If its uncertainty is 0.2 mL, the volume contribution to concentration uncertainty is 0.0400 × 0.2/10.0 = 0.0008 mol/L. Reference concentration, sample volume and choice of fit ranges can add uncertainty.'
  },
  CL7: {
    title:'Read half-equivalence and the steepest interval',
    visual:<Plot alt="At half-equivalence, 5 mL, pH is 4.50. The steepest pH change spans 9.9 to 10.1 mL, centred at 10 mL." x="Base volume (mL)" y="Measured pH" xt={[0,5,10,13]} yt={[2,5,8,12]} points={[[0,2.96],[1,3.55],[3,4.13],[5,4.50],[7,4.87],[9,5.45],[9.9,6.50],[10.1,10.45],[11,11.44],[13,11.90]]} guides={[[[5,2],[5,4.5]],[[10,2],[10,8.5]]]}/>,
    readings:'Read each interval as change in pH divided by change in volume. From 9.0 to 9.9 mL, (6.50 − 5.45)/0.9 ≈ 1.17 per mL. From 9.9 to 10.1, (10.45 − 6.50)/0.2 = 19.75 per mL. From 10.1 to 11.0, (11.44 − 10.45)/0.9 = 1.10 per mL.',
    calculation:'The largest slope has midpoint 10.0 mL. With 25.0 mL of monoprotic acid and 0.100 mol/L strong base, acid concentration ≈ 0.100 × 10.0/25.0 = 0.0400 mol/L. Half that base volume is 5.0 mL. There pH ≈ pKa = 4.50, giving Ka ≈ 3.16 × 10⁻⁵.',
    check:'At the halfway point acid and conjugate base amounts are approximately equal. This estimate assumes a dilute buffer with similar activity corrections. A constant pH offset shifts pKa directly but cancels in the differences. Coarse spacing can still move the apparent equivalence point.'
  },
  CL8: {
    title:'Find where a calibration stops working',
    visual:<Pair>
      <Plot alt="Corrected absorbance increases by 0.20 per 2 mg/L through 6 mg/L. At 8 mg/L it is 0.73 rather than the extrapolated 0.80." x="Standard (mg/L)" y="Corrected absorbance" xt={[0,2,4,6,8]} yt={[0,.4,.8]} points={[[0,0],[2,.2],[4,.4],[6,.6],[8,.73]]} dotsOnly guides={[[[0,0],[8,.8]]]}/>
      <Plot alt="Residuals are zero through 6 mg/L, then minus 0.07 at 8 mg/L." x="Standard (mg/L)" y="Observed − predicted" xt={[0,2,4,6,8]} yt={[-.08,-.04,0]} points={[[0,0],[2,0],[4,0],[6,0],[8,-.07]]} dotsOnly guides={[[[0,0],[8,0]]]}/>
    </Pair>,
    readings:'At 520 nm with a 1.00 cm path the raw blank is 0.03. Standards at 0, 2, 4, 6 and 8 mg/L give raw absorbances 0.03, 0.23, 0.43, 0.63 and 0.76. Subtract the same blank once to get 0, 0.20, 0.40, 0.60 and 0.73.',
    calculation:'Through 6 mg/L the fit is A = 0.100c for c in mg/L. At 8 mg/L the residual is 0.73 − 0.80 = −0.07. Restrict this estimate to 0–6 mg/L. For a raw unknown reading of 0.48, c = (0.48 − 0.03)/0.100 = 4.5 mg/L. A recorded threefold dilution gives 13.5 mg/L originally.',
    check:'Absorbance and its residual are dimensionless. A single outlying standard needs investigation before claiming curvature. Cloudiness may scatter light. A different path length, wavelength or blank would invalidate this calibration.'
  },
  CL9: {
    title:'Compare repeat times across concentrations',
    visual:<Plot alt="Relative viscosities at 0, 2 and 4 mass percent are 1.000, 1.111 and 1.224. Vertical bars show the range of individual times relative to a fixed reference mean." x="Solute mass (%)" y="Relative viscosity" xt={[0,2,4]} yt={[.95,1.1,1.25]} points={[[0,1,.02],[2,1.111,.0202],[4,1.224,.0204]]}/>,
    readings:'All readings are for one capillary at 25 °C. At 0, 2 and 4% solute by mass, densities are 1.000, 1.010 and 1.020 g/mL. Recorded time pairs in seconds are 98/102, 108/112 and 118/122. The reference mean is 100 s.',
    calculation:'Compare density × mean time with the reference. At 2% this gives 1.010 × 110/(1.000 × 100) = 1.111. At 4% it gives 1.020 × 120/100 = 1.224. The relative viscosity rose by 22.4% from the reference.',
    check:'Bars show the two readings relative to a fixed reference mean. For 2% the range is 1.091–1.131. They describe repeat scatter only. Uncertain reference time, density and temperature also affect the comparison. Three points do not establish a universal linear law.'
  },
  CL10: {
    title:'Keep the cell factor separate from the display',
    visual:<Grid alt="A standard relates conductivity and resistance to the cell constant K. Combining K with sample resistance gives sample conductivity. Dividing by equivalent concentration and converting volumes gives equivalent conductivity." height={186}>
      <g textAnchor="middle">
        <rect x="20" y="10" width="210" height="39" rx="7" stroke="var(--accent)"/>
        <text x="125" y="35">Standard · K = κᵣ × Rᵣ</text>
        <path d="M125 49V72m-6-7 6 7 6-7M125 113V136m-6-7 6 7 6-7"/>
        <rect x="20" y="73" width="210" height="40" rx="7" stroke="var(--accent)"/>
        <text x="125" y="98">Sample · κ = K/R</text>
        <rect x="20" y="137" width="210" height="39" rx="7" stroke="var(--green)"/>
        <text x="125" y="162">Λ = 1,000 κ/N</text>
      </g>
    </Grid>,
    readings:'At 25 °C the reference conductivity is 1.500 mS/cm and its resistance is 800 Ω. The sample display reads resistance, 1,000 Ω. A hypothetical 1:1 strong electrolyte has one equivalent per mole under the stated charge convention. Thus 0.0100 mol/L corresponds to N = 0.0100 eq/L.',
    calculation:'Convert the standard to 0.001500 S/cm. Its cell constant K = 0.001500 × 800 = 1.200 cm⁻¹. Sample conductance is 1/1,000 = 0.00100 S. Sample conductivity κ = 0.00120 S/cm. Equivalent conductivity Λ = 1,000 × 0.00120/0.0100 = 120 S cm²/eq.',
    check:'For independent relative uncertainties of 0.5%, 0.4%, 0.5% and 0.5% in reference conductivity, reference resistance, sample resistance and N, combine their squares and take the root. The result is 0.95%, so report about 120.0 ± 1.1 S cm²/eq. A display already giving κ needs no second cell correction.'
  },
  CL11: {
    title:'Read a coordination record without assuming identity',
    visual:<Grid alt="A schematic metal centre M is attached to four separate single-donor ligands L. There are four donor atoms. The drawing only encodes connectivity." height={185}>
      <path d="M125 34V132M60 83H190"/>
      {[[125,25],[125,141],[53,83],[197,83]].map(([x,y],i)=><g key={i}>
        <circle cx={x} cy={y} r="14" stroke="var(--accent)" fill="var(--paper)"/>
        <text x={x} y={y+5} textAnchor="middle">L</text>
      </g>)}
      <circle cx="125" cy="83" r="21" stroke="var(--green)" fill="var(--paper)"/>
      <text x="125" y="89" textAnchor="middle">M</text>
      <text x="125" y="173" textAnchor="middle">Four donor atoms</text>
    </Grid>,
    readings:'In a fictional instructor demonstration record a single metal centre M is associated with four single-donor ligands L. The figure shows connectivity only. The record reports blue crystals and a dry mass of 0.420 g. A supplied stoichiometric analysis predicts at most 2.00 mmol of a specified product of molar mass 250 g/mol.',
    calculation:'Each L contributes one donor atom, so the coordination number is four. The predicted mass is 0.00200 × 250 = 0.500 g. If the product has the assigned composition and is pure, the apparent yield is 100 × 0.420/0.500 = 84.0%.',
    check:'Colour and mass alone cannot establish formula, geometry or purity. Check the supervisor’s record, mass basis, composition and independent characterisation. For a network resin, a single molecular formula and this yield calculation may be inappropriate. A fictional record cannot document actual preparation.'
  },
}

export function LabFigures({id}:{id:string}) {
  if (!Object.hasOwn(cases,id)) return null
  const item = cases[id]
  return <section className="demo stack" aria-label="Worked laboratory illustration" style={{overflowWrap:'anywhere'}}>
    <div><strong style={{color:'var(--accent)'}}>Illustrative data · {id}</strong><h2 style={{fontSize:'1.17em'}}>{item.title}</h2></div>
    {item.visual}
    <div><strong>Read the evidence</strong><br/>{item.readings}</div>
    <div><strong>Work it out</strong><br/>{item.calculation}</div>
    <div><strong>Check the result</strong><br/>{item.check}</div>
    <div style={{fontSize:'0.95em'}}>These are fictional records for interpretation. Use your own supervised records for assessment. {id.startsWith('CL')?'College induction and direct supervision are required.':'Quoted uncertainties are estimates for the stated assumptions.'}</div>
  </section>
}
