import linear from '../content/m4-methods.json'
import first from '../content/m1-methods.json'
import calculus from '../content/calculus-methods.json'
import methods from '../content/lab-methods.json'
import {useState} from 'react'
import guides from '../content/integral-guides.json'
import resources from '../content/study-references.json'

type Mark = {marks:number, text:string}
type Guide = {sections:string[], check:string, points:Mark[]}
type Slice = {
  axes:[string,string], from:number, to:number, max:number,
  bottom:(at:number)=>number, top:(at:number)=>number, description:string,
  note?:string, square?:boolean
}
const table:Record<string,Guide>=guides
const titles:Record<string,{title:string,url:string}>={...resources,...calculus.refs,...first.refs,...linear.refs}
const zero=()=>0
function vertical(to:number,max:number,top:Slice['top'],description:string,bottom:Slice['bottom']=zero):Slice {
 return {axes:['x','y'],from:0,to,max,bottom,top,description}
}
const root=(x:number)=>Math.sqrt(Math.max(0,x))
const slices:Record<string,Slice>={
 '02-12':vertical(2,2,x=>2-x,'The line x + y = 2 fixes the top of each vertical strip. The weight xy changes along the strip.'),
 '02-15':vertical(2,1,x=>1-x/2,'The height falls from 1 to 0. The density k(1 + x) increases from left to right.'),
 '03-13':{...vertical(1,1,x=>root(1-x*x),'The upper half-disc is symmetric about the y-axis. A horizontal strip has constant density y.'),from:-1},
 '03-16':{...vertical(2,2,x=>root(4-x*x),'The cut-out removes the bottom of each strip for |x| < 1. Compare the strip at x = 0 with the one at x = 1.',x=>root(1-x*x)),from:-2},
 '04-12':vertical(1,1,x=>x,'Reversing the order lets you integrate through the height x first. The factor eˣ stays fixed along the strip.'),
 '05-12':{...vertical(1,2,r=>2-r*r,'A section through the axis shows the lower and upper surfaces. When you rotate each strip into a ring, its volume uses the weight 2πr.',r=>r*r), axes:['r','z']},
 '05-15':vertical(4,2,x=>(4-x)/2,'The projection ends where the roof meets z = 0. The highlighted segment is in the base plane.'),
 '06-16':{...vertical(2,3,()=>3,'Rotating a strip of height 3 gives a cylindrical shell. Its circumference contributes r and its density contributes r².'),axes:['r','z']},
 '07-12':vertical(1,1,x=>root(x),'Between 0 and 1, the square root lies above the cube. The two graphs meet at both ends.',x=>x**3),
 '07-16':vertical(2,4,x=>2*x,'The straight line lies above the parabola. Compare the strip lengths at x = 0.5 and x = 1.5.',x=>x*x),
 '08-13':{...vertical(2,2,()=>2,'This illustration uses a = 1 and b = 2. Each strip extends from the inner radius to the outer radius. The general answer keeps a and b symbolic.',()=>1),axes:['θ','r'],to:2*Math.PI, note:'Angle in radians. This is a plot of radial limits. Use the area weight r.'},
 '09-12':{...vertical(2,2,()=>2,'The diagonal divides the square into two equal triangles. Reflecting across it changes the sign of x − y.'),square:true},
 '09-15':vertical(3,3,x=>3-x,'The shaded triangle is the footprint. Each of its points supports a vertical column of height xy.'),
 '11-13':vertical(2,2,x=>root(4-x*x),'Both coordinates are nonnegative. The radius is 2 and the angle covers one quarter-turn.'),
 '11-16':{...vertical(2,1,x=>root(1-(x-1)**2),'The centre is one unit to the right of the origin. A vertical strip is symmetric above and below the x-axis.',x=>-root(1-(x-1)**2)),note:'The two halves meet at the x-axis.'},
 '12-12':{...vertical(1,1,y=>root(y),'Read y along the horizontal axis. With y fixed, x runs from zero to √y, giving the reversed inner limits.'),axes:['y','x']},
 '12-15':{...vertical(4,2,z=>2*(1-z/4),'A slice at height z is a square with the highlighted side length. Square this length before integrating to find the volume.'),axes:['z','side']}
}
const show=(n:number)=>Number(n.toFixed(3)).toString()
function SectionPlot({s}:{s:Slice}){
 const [step,move]=useState(50)
 const [u,v]=s.axes
 const value=s.from+step*(s.to-s.from)/100
 const lo=s.bottom(value),hi=s.top(value)
 const floor=s.bottom((s.from+s.to)/2)<0?-s.max:0
 const X=(n:number)=>38+(n-s.from)*230/(s.to-s.from)
 const Y=(n:number)=>164-(n-floor)*135/(s.max-floor)
 const boundary=(fn:(x:number)=>number)=>Array.from({length:161},(_,i)=>{
   const a=s.from+(s.to-s.from)*i/160
   return X(a)+','+Y(fn(a))
 })
 const polygon=[...boundary(s.top),...boundary(s.bottom).reverse()].join(' ')
 const details=u+' = '+show(value)+'. '+v+' from '+show(lo)+' to '+show(hi)+'. Length '+show(hi-lo)+'.'
 return <figure className="strip-figure stack">
  <figcaption><b>Explore the limits</b><p>{s.description}</p></figcaption>
  <svg viewBox="0 0 300 195" role="img" aria-label={s.description+' '+details}>
   <path d={`M32 ${Y(0)} H276 M${X(0)} 17 V170`} stroke="currentColor" fill="none" />
   <polygon points={polygon} fill="var(--accent)" fillOpacity=".14" stroke="var(--accent)" strokeWidth="1.7" strokeLinejoin="round" />
   {s.square&&<path stroke="currentColor" strokeDasharray="4 4" d="M38 164 L268 29"/>}
   <path stroke="var(--green)" strokeWidth="4" d={`M${X(value)} ${Y(lo)} V${Y(hi)}`}/>
   {[lo,hi].map((n,i)=><circle key={i} fill="var(--green)" cx={X(value)} cy={Y(n)} r="4"/>)}
   <text x="36" y="185" textAnchor="middle">{show(s.from)}</text>
   <text x="153" y="185" textAnchor="middle">{u}</text>
   <text x="268" y="185" textAnchor="middle">{u==='θ'?'2π':show(s.to)}</text>
   <text x="25" y="35" textAnchor="end">{s.max}</text>
   <text x="20" y="102" textAnchor="middle">{v}</text>
   <text x="25" y="167" textAnchor="end">{floor}</text>
  </svg>
  <small>{s.note} Axes scaled separately. Values rounded to three decimals where needed.</small>
  <label>Move the strip along {u}
   <input type="range" min="0" max="100" step="1" value={step} onChange={e=>move(+e.currentTarget.value)} aria-valuetext={details} />
  </label>
  <output>{details}</output>
 </figure>
}
export function IntegralReview({id}:{id:string}){
 const review=table[id],slice=slices[id.slice(-5)]
 return <div className="stack integral-review" data-integral={id}>
  {slice&&<SectionPlot s={slice}/>}
  <div className="tip"><strong>Check your reasoning</strong><p>{review.check}</p></div>
  <div className="stack"><b>Marking guide</b>
   {review.points.map((p,i)=>{
    const already=review.points.slice(0,i).reduce((n,x)=>n+x.marks,0)
    return <div key={i}>
     {review.points.reduce((n,x)=>n+x.marks,0)===15&&already%5===0&&<h4>Part {String.fromCharCode(97+already/5)} · 5 marks</h4>}
     <div className="award" data-marks={p.marks}><span>{p.marks} {p.marks===1?'mark':'marks'}</span><span>{p.text}</span></div>
    </div>
   })}
   {slice&&<small>Accept another valid method that shows equivalent reasoning and answers every part requested.</small>}
  </div>
  <div><b>Study the method</b>{review.sections.map(k=><a key={k} className="source" href={titles[k].url} target="_blank" rel="noreferrer">{titles[k].title}</a>)}</div>
 </div>
}
export function hasIntegralReview(id:string){return Object.hasOwn(table,id)}

const labs:Record<string,string[]>=methods.lessons
const answers:Record<string,string>=methods.answers
export function labReading(id:string){return titles[answers[id]]?.url}
export function labSources(id:string,original:string[]){
 if(!Object.hasOwn(labs,id))return original
 const selected=new Set(labs[id].map(k=>titles[k].url.split('#')[0]))
 return original.filter(url=>!selected.has(url.split('#')[0])&&!/^https:\/\/(?:new|exp)\.vlab\.co\.in\//.test(url))
}
export function LabReadings({id}:{id:string}){
 if(!Object.hasOwn(labs,id))return null
 return <div data-methods={id}><b>Read about this experiment</b><p>Use these sections to interpret the data. PDF numbers count from the cover. Follow your instructor’s procedure in the lab.</p>
  {labs[id].map(key=><a className="source" key={key} href={titles[key].url} target="_blank" rel="noreferrer">{titles[key].title}</a>)}
 </div>
}

const itemSections:Record<string,string[]>={...calculus.items,...first.items,...linear.items}
const chapters:Record<string,string[]>={...calculus.chapters,...first.chapters,...linear.chapters}
const language:Record<string,string>={...calculus.language,...first.language,...linear.language}
export function hasSections(id:string){return Object.hasOwn(itemSections,id)}
export function sectionReadings(id:string,original:string[]){
 if(!Object.hasOwn(chapters,id))return original
 return original.filter(url=>url!==first.original&&!linear.originals.includes(url)&&!url.includes('18-02sc-multivariable-calculus-')&&!chapters[id].some(key=>titles[key].url===url))
}
export function languageReading(id:string,url:string){
 if(id==='M4'&&url===linear.originals[0])return titles[linear.language.M4].url
 if(id==='M1'&&url===first.original)return titles[first.language.M1].url
 if(Object.hasOwn(language,id)&&url.includes('18-02sc-multivariable-calculus-'))return titles[language[id]].url
 return url
}
const prompts:Record<string,string[]>=linear.checks
const readingLink=(key:string)=><a className="source" key={key} href={titles[key].url} target="_blank" rel="noreferrer">{titles[key].title}</a>
export function CalculusLinks({id,lesson=false}:{id:string,lesson?:boolean}){
 const list=lesson?chapters:itemSections
 if(!Object.hasOwn(list,id))return null
 return <div className="integral-review" data-calculus={id}>
  {!lesson&&Object.hasOwn(prompts,id)&&<div data-linear-checks={id}>
   <b>Check your working</b>
   {prompts[id].map((tip,i)=><p key={tip}>{prompts[id].length===3&&<b>Part {'abc'[i]} · 5 marks · </b>}{tip}</p>)}
  </div>}
  <b>{lesson?'Read by topic':'Study the method'}</b>
  {lesson&&(id==='M1'||id==='M4')?(id==='M1'?first:linear).topics.map(({title,sections},i)=><div className="stack" key={title}>
   <strong>{i+1}. {title}</strong>
   {sections.map(readingLink)}
  </div>):list[id].map(readingLink)}
  {(id==='M4'||Object.hasOwn(linear.items,id))&&<small>PDF numbers count from the cover.</small>}
 </div>
}
