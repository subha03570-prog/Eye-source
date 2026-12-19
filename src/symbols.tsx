import {useState} from 'react'
import type {Library} from './model'

// Match translations by the complete English term, never by the glyph alone.
const cards=[
 ['M1','dy/dx','Derivative','instantaneous change in y per unit of x','units of y per unit of x','If y = x², what is the slope at 3?','The slope 2x is 6.'],
 ['M1','v','Velocity','signed change of position per unit time in one dimension','m/s','Travel +8 m in 4 s. Find average velocity.','+8 ÷ 4 = +2 m/s.'],
 ['M2','∂f/∂x','Partial derivative','slope along x while the other inputs stay fixed','units of f per unit of x','For f = xy, hold y = 4. What is the x slope?','f becomes 4x, with slope 4.'],
 ['M3','∬','Double integral','sum of tiny contributions over a region','integrand units × area units','Integrate 1 over a 3 m by 2 m rectangle.','1 × 3 × 2 = 6 m².'],
 ['M4','A','Matrix','rectangular array of entries','each entry has the units of its quantity','How many entries in 3 rows and 4 columns?','3 × 4 = 12. The order is 3 × 4.'],
 ['P1 P4 E3 EL1 EL5 PL1','f','Frequency','complete cycles per second','hertz (Hz)','Count 12 cycles in 3 s. What is f?','12 ÷ 3 = 4 Hz.'],
 ['P1 E3 PL1 EL1 EL5','T','Period','duration of one complete cycle','second (s)','If f = 4 Hz, how long is one cycle?','T = 1/f = 0.25 s.'],
 ['P1 PL2','Δx','Extension','increase in length relative to the unloaded spring','metre (m)','Length changes from 12 to 15 cm. Find the extension in metres.','3 cm = 0.03 m.'],
 ['P2 P4 PL3 PL4 PL9 PL10','λ','Wavelength','distance between successive crests','metre (m)','Convert 600 nm to metres.','600 × 10⁻⁹ m = 6 × 10⁻⁷ m.'],
 ['P2','d','Slit spacing','distance between slit centres','metre (m)','Convert 0.40 mm to metres.','Divide by 1000 to get 0.00040 m.'],
 ['P2','D','Screen distance','distance from the slit plane to the screen','metre (m)','Change 200 cm to metres.','200 ÷ 100 = 2 m.'],
 ['P2','β','Fringe width','distance between neighbouring bright centres','metre (m)','Five bright centres span 12 mm. What is one interval?','There are four intervals. 12 ÷ 4 = 3 mm.'],
 ['P2','Δ','Path difference','difference between the distances travelled in the same medium','metre (m)','Two paths are 12 mm and 10 mm. Find the magnitude.','|12 − 10| = 2 mm.'],
 ['P3','E','Electric field','force per unit positive test charge','newton per coulomb (N/C)','A positive 2 µC charge feels 6 µN. Find the field magnitude.','6 ÷ 2 = 3 N/C. The micro factors cancel.'],
 ['P3','Φᴇ','Electric flux','normal electric field summed over area','N·m²/C','A uniform field of 3 N/C is along the normal to 2 m². Find flux.','3 × 2 = 6 N·m²/C.'],
 ['P3 E1 C3','Q','Electric charge','amount of charge transferred','coulomb (C)','2 A flows steadily for 3 s. Find Q.','Q = It = 6 C.'],
 ['P4 P5 C1','E','Energy','energy of a state or a photon in this context','joule (J) or electronvolt (eV)','States lie at 2 and 5 eV. Find the separation.','5 − 2 = 3 eV.'],
 ['P5 C1 E5','Eᵍ','Band gap','energy difference between the conduction band minimum and valence band maximum','electronvolt (eV)','The band edges are at 4.1 and 3.0 eV. What is the gap?','4.1 − 3.0 = 1.1 eV.'],
 ['C2','μ','Chemical potential','change of Gibbs energy per mole added at fixed temperature, pressure and other species amounts','J/mol','If μ right is 3 and μ left is 5 kJ/mol, find right minus left.','3 − 5 = −2 kJ/mol.'],
 ['C2','x','Mole fraction','moles of one species divided by total moles','dimensionless','Mix 2 mol A with 6 mol B. Find the fraction of A.','2 ÷ (2 + 6) = 0.25.'],
 ['C2 CL5','t½','Half-life','time for the reactant concentration to fall to half its initial value','second (s) or stated time unit','A concentration of 0.8 mol/L halves. What remains?','0.4 mol/L.'],
 ['C3 EL3 EL4 EL8 EL9 EL11 EL12 E2 E4 E5 E6','V','Potential difference','energy change per unit charge','volt (V)','6 J per 2 C corresponds to how many volts?','6 ÷ 2 = 3 V.'],
 ['C4 CL2','mg/L','Hardness','concentration expressed here as an equivalent mass of calcium carbonate per litre','mg/L as CaCO₃','50 mg equivalent in 0.5 L gives what hardness?','50 ÷ 0.5 = 100 mg/L as CaCO₃.'],
 ['C5 CL8','A','Absorbance','base-ten logarithm of incident intensity divided by transmitted intensity','dimensionless','One tenth of the light passes. Find absorbance.','log₁₀(10) = 1.'],
 ['C5 CL1 CL2 CL3 CL4 CL5 CL6 CL7 CL8 CL10 CL11','c','Molar concentration','amount of solute per volume of solution','mol/L','0.2 mol in a total of 500 mL gives what c?','500 mL = 0.5 L. Divide 0.2 by 0.5 to get 0.4 mol/L.'],
 ['E1 E2 E3 E4 E5 E6 P3 PL7 EL1 EL2 EL3 EL4 EL5 EL6 EL7 EL8 EL9 EL10 EL11 EL12','I','Electric current','rate of flow of electric charge','ampere (A)','How many amperes is 40 mA?','40 ÷ 1000 = 0.040 A.'],
 ['E2 E3 PL6 PL7 PL8 EL2 EL3 EL4 EL5','R','Resistance','voltage divided by current for an ohmic resistor','ohm (Ω)','6 V across a resistor gives 2 A. Find R.','R = 6 ÷ 2 = 3 Ω.'],
 ['E4 EL7','N','Turns','number of turns in a winding','count','Compare 200 turns to 50 turns.','200 ÷ 50 = 4, so the ratio is 4 to 1.'],
 ['E6 EL10','β','Current gain','collector current divided by base current in the active region','dimensionless','Collector current is 2 mA and base current 20 µA. Find β.','2000 µA ÷ 20 µA = 100.'],
 ['G1 G2 G3 G4 G5 G6 G7 G8 G9 G10 G11 G12 W2 W3 W4 W5 W6 W7 W8','1:n','Scale','one drawing unit for every n actual units','dimensionless ratio','A 2 cm line is drawn at 1 to 5. What is the real length?','2 × 5 = 10 cm.'],
 ['G2 G5 G6 G7 G8 G10 G11 G12 PL3 W2 W3','⌀','Diameter','distance across a circle through its centre','mm on these drawings','A radius is 8 mm. Find the diameter.','2 × 8 = 16 mm.'],
 ['PL5 PL9 G2 G3 G4 G5 G6 G8 G9 G12','θ','Angle','turn between two directions','degrees (°) or radians (rad)','How many degrees in a quarter turn?','360° ÷ 4 = 90°, which is π/2 radians.'],
 ['CL9','η','Viscosity','dynamic viscosity measures resistance to shearing flow','pascal second (Pa·s)','Convert 2 mPa·s to Pa·s.','2 ÷ 1000 = 0.002 Pa·s.']
]
export function Symbols({id,lib}:{id:string,lib:Library}){
 const items=cards.filter(c=>c[0].split(' ').includes(id))
 const [i,pick]=useState(0)
 if(!items.length)return null
 const [,symbol,title,meaning,unit,task,answer]=items[i]
 const terms=Object.values(lib.languages||{}).filter(n=>n.reviewed).flatMap(n=>n.terms)
 const term=terms.find(t=>t[0]===title)
 return <div className="box padded stack symbol-help"><b>Tap a symbol for help</b>
 <div className="row wrap">{items.map(([,s,t],j)=><button key={s} className={i===j?'primary':'secondary'} aria-pressed={i===j} onClick={()=>pick(j)}>{s} {t}</button>)}</div>
 <div aria-live="polite" key={symbol} className="stack">
 <p><b>{symbol} · {title}</b>{term&&<> · <span lang="bn">{term[1]}</span> · <span lang="hi">{term[2]}</span></>}<br/>{meaning[0].toUpperCase()+meaning.slice(1)}.<br/>Unit · {unit}</p>
 <p>{task}</p><details><summary>Check this step</summary><p>{answer}</p></details></div></div>
}
