import prompts from '../content/record-checks.json'
import type {Q} from './model'
const checks:Record<string,string>=prompts
// Column labels are course-specific. The downloaded file has no learner data.
const fields:Record<string,string>={
 PL1:'Pivot | Distance between pivots (m) | Cycles | Elapsed time (s) | Period (s)',
 PL2:'Mass (kg) | Initial length (m) | Loaded length (m) | Extension (m) | Period (s)',
 PL3:'Ring number | Left position (mm) | Right position (mm) | Diameter (mm) | Squared diameter (mm²)',
 PL4:'Colour | Order | Left angle (°) | Right angle (°) | Diffraction angle (°)',
 PL5:'Face or ray | Telescope reading (°) | Prism angle (°) | Minimum deviation (°)',
 PL6:'Trial | Balance length before interchange (cm) | After interchange (cm) | Signed difference (cm) | Resistance per cm (Ω/cm)',
 PL7:'Device | Temperature (°C) | Signed voltage (V) | Signed current (mA) | Resistance where applicable (Ω)',
 PL8:'Known resistance (Ω) | Balance position (cm) | Wire length (m) | Diameter (m) | Unknown resistance (Ω)',
 PL9:'Method | Screen distance (m) | Spot radius or fringe position (m) | Order if applicable | Angle (°)',
 PL10:'LED colour | Wavelength (nm) | Frequency (Hz) | Threshold estimate (V) | Criterion used',
 CL1:'Solute | Mass (g) | Molar mass (g/mol) | Final volume (L) | Concentration (mol/L)',
 CL2:'Sample volume (mL) | EDTA concentration (mol/L) | Initial reading (mL) | Final reading (mL) | Blank (mL)',
 CL3:'Sample volume (mL) | Acid concentration and units | Cumulative volume to first endpoint (mL) | Cumulative volume to second endpoint (mL)',
 CL4:'Aliquot (mL) | Titrant and concentration | Initial reading (mL) | Final reading (mL) | Endpoint evidence',
 CL5:'Time (min) | Titre (mL) | Final limiting titre (mL) | Remaining fraction | Natural log of fraction',
 CL6:'Added volume (mL) | Temperature (°C) | Conductance (mS) | Dilution correction if required | Plot region',
 CL7:'Added volume (mL) | Temperature (°C) | pH | Change in pH | Volume increment (mL)',
 CL8:'Blank or standard or unknown | Concentration and unit | Wavelength (nm) | Path length (cm) | Absorbance',
 CL9:'Liquid | Temperature (°C) | Density (g/mL) | Flow time (s) | Reference liquid',
 CL10:'Solution | Temperature (°C) | Resistance (Ω) | Conductance (S) | Cell constant (cm⁻¹) | Conductivity (S/cm)',
 CL11:'Specimen code | Observed property | Measured mass (g) if applicable | Comparison | Limit of identification',
 EL1:'Instrument | Quantity and unit | Range | Resolution | Recorded indication | Observation limits',
 EL2:'Node or loop | Branch | Reference direction | Signed current (mA) or voltage (V) | Signed sum with unit',
 EL3:'Source case | Measured branch | Reference direction | Signed response with unit | Difference from predicted sum',
 EL4:'Load (Ω) | Voltage (V) | Current (A) | Load power (W) | Predicted power (W)',
 EL5:'Frequency (Hz) | Supply voltage (V rms) | Current (A rms) | Peak or half-power point',
 EL6:'Condition | Voltage (V rms) | Current (A rms) | Real power (W) | Apparent power (VA) | Power factor',
 EL7:'Machine and test | Side measured | Voltage (V) | Current (A) | Power (W) | Speed if applicable (rpm)',
 EL8:'Device | Bias region | Signed voltage (V) | Signed current and unit | Local slope with units',
 EL9:'Circuit | Load (Ω) | Average output (V) | Ripple and definition (V) | Ripple frequency (Hz)',
 EL10:'Base current (µA) | Collector-emitter voltage (V) | Collector current (mA) | Operating region',
 EL11:'Gate-source voltage (V) | Drain-source voltage (V) | Drain current (mA) | Curve type',
 EL12:'Configuration | Frequency (Hz) | Input (V) | Output (V) | Phase or polarity | Clipping observed',
 G1:'Line convention | Actual dimension | Scale | Drawn size | Unit',
 G2:'Curve | Generating condition | Construction point | Position check | Tangent or normal',
 G3:'Point | Height from horizontal plane | Offset from vertical plane | Front view | Top view',
 G4:'Vertex | Initial position | Inclination | Transferred distance | Final position',
 G5:'Solid | Axis position | Generator or edge | Visible portion | Hidden portion',
 G6:'Cut edge | Intersection | Projector | Distance transferred | True-shape vertex',
 G7:'Edge or generator | True length | Developed position | Matching boundary | Closure check',
 G8:'Axis | True dimension | View or projection | Scale factor | Plotted length',
 G9:'Feature | Front | Top | Side | Alignment check',
 G10:'Entity | Coordinates | Command | Constraint or snap | Verified result',
 G11:'Feature | Datum | Required dimension | Measured CAD value | Redundancy check',
 G12:'Sketch | Constraint | Operation | Size and axis | Resulting solid | Check view',
 W1:'Material or station | Authorised activity | Hazard identified by supervisor | Required supervision | Observation',
 W2:'Feature | Target (mm) | Limits (mm) | Reading (mm) | Instrument resolution (mm) | Decision',
 W3:'Joint | Reference face | Specified angle or size | Observed angle or size | Fit and gaps',
 W4:'Part | Straight lengths (mm) | Bend allowance (mm) | Blank length (mm) | Measured result (mm)',
 W5:'Sample | Joint type | Visible feature | Location | Inspection limitation | Instructor feedback',
 W6:'Station on sample | Specified diameter (mm) | Reading (mm) | Specified length (mm) | Reading (mm)',
 W7:'Specimen | Process | Surface evidence | Dimensional check | Interpretation and limits',
 W8:'Model feature | Process | Nominal size (mm) | Measured size (mm) | Deviation (mm) | Possible cause'
}
export function sheet(id:string,title:string,viva?:Q){
 if(!Object.hasOwn(fields,id))return
 const labels=fields[id].split(' | ')
 const drawing=id.startsWith('G')
 const rows=Array.from({length:6},(_,i)=>[i+1,...labels.map(()=> '________________')].join('\t'))
 return ['Eye · '+id+' · '+title,'Use an instructor-approved method. Keep simulations separate from actual observations.',
 'Date and objective _____________________________________',
 'Source of data or drawing ________________________   Real / simulated / supplied',
 drawing?'Sheet, scale, units and projection convention __________________________':'Instrument, range, resolution and calibration information ____________________',
 'Adapt the headings and add rows where needed. Keep all original readings.',
 ['Row',...labels].join('\t'),...rows,'',
 drawing?'Construction sequence, dimensions and view checks':'One complete calculation with units and stated assumptions',
 '________________________________________________________________',
 drawing?'Alignment, visibility and scale checks':'Uncertainty estimate, method, sources of error and repeatability',
 '________________________________________________________________',
 'Annotated sketch or graph with axes, units and scale',
 '________________________________________________________________',
 'Result, limitations and one improvement',
 '________________________________________________________________',
 'Before submitting · '+checks[id],viva?'Viva rehearsal · '+viva.q:'Viva question to revisit and instructor feedback',
 '________________________________________________________________',''].join('\r\n')
}
export function RecordSheet({id,title,viva}:{id:string,title:string,viva?:Q}){
 const data=sheet(id,title,viva)
 if(!data)return null
 return <details className="example" data-sheet>
 <summary>Blank record sheet · {id}</summary>
 <p>Use this worksheet to prepare for supervised work. Follow your college’s format. Identify simulations and keep your own measurements separate.</p>
 <ul>{fields[id].split(' | ').map(s=><li key={s}>{s}</li>)}</ul>
 <p>Record the units and your working. Explain what your data or drawing can establish and what you would check again.</p>
 <p><b>Before submitting</b> · {checks[id]}</p>
 <a className="textbtn no-print" download={'Eye-'+id+'-worksheet.txt'} href={'data:text/plain;charset=utf-8,'+encodeURIComponent(data)}>Download editable worksheet</a>
 </details>
}
