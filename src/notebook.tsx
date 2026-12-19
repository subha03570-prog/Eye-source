import {useEffect,useRef,useState} from 'react'
import {MathfieldElement} from 'mathlive'
import {Plus,Trash2,Undo2,Redo2,PenTool,Eraser,Paperclip,Printer,CheckCircle2} from 'lucide-react'
import {equivalent} from './algebra'
import type {Ctx} from './model'
import {load,save} from './db'
MathfieldElement.fontsDirectory='/mathfonts'
MathfieldElement.soundsDirectory=null
type Stroke={points:[number,number][],erase:boolean}
type Page={title:string,note:string,steps:string[],lines:Stroke[],photo?:string}
const blank=():Page=>({title:'Untitled page',note:'',steps:['',''],lines:[]})
function MathLine({value,update,index}:{value:string,update:(v:string)=>void,index:number}){
 const holder=useRef<HTMLDivElement>(null),callback=useRef(update);callback.current=update
 const current=useRef<MathfieldElement|null>(null)
 useEffect(()=>{const field=new MathfieldElement();current.current=field;field.value=value;field.setAttribute('aria-label','Step '+(index+1));field.addEventListener('input',()=>callback.current(field.value));holder.current!.replaceChildren(field);return()=>field.remove()},[])
 useEffect(()=>{if(current.current&&current.current.value!==value)current.current.value=value},[value])
 return <div className="mathholder" ref={holder}/>
}
function Drawing({lines,update}:{lines:Stroke[],update:(a:Stroke[])=>void}){
 const ref=useRef<HTMLCanvasElement>(null),active=useRef<Stroke|null>(null),[undo,set]=useState<Stroke[]>([]),[erase,choose]=useState(false)
 function draw(line:Stroke){
 const c=ref.current!.getContext('2d')!;c.lineCap='round';c.lineJoin='round';c.strokeStyle='#30316e';c.lineWidth=line.erase?36:4;c.globalCompositeOperation=line.erase?'destination-out':'source-over';c.beginPath()
 line.points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()
 }
 useEffect(()=>{ref.current?.getContext('2d')?.clearRect(0,0,1400,650);lines.forEach(draw)},[lines])
 const point=(e:React.PointerEvent):[number,number]=>{const r=ref.current!.getBoundingClientRect();return [(e.clientX-r.left)/r.width*1400,(e.clientY-r.top)/r.height*650]}
 function end(){if(active.current){update([...lines,active.current]);active.current=null;set([])}}
 return <><div className="row wrap toolbar">{[[PenTool,'Pen',false],[Eraser,'Eraser',true]].map(([Icon,label,v]:any)=><button key={label} className={'icon '+(erase===v?'chosen':'')} aria-label={label} onClick={()=>choose(v)}><Icon size={18}/></button>)}
 <button disabled={!lines.length} className="icon" aria-label="Undo stroke" onClick={()=>{set([...undo,lines.at(-1)!]);update(lines.slice(0,-1))}}><Undo2 size={18}/></button><button disabled={!undo.length} className="icon" aria-label="Redo stroke" onClick={()=>{update([...lines,undo.at(-1)!]);set(undo.slice(0,-1))}}><Redo2 size={18}/></button></div>
 <canvas aria-label="Draw on this page" width={1400} height={650} ref={ref} onPointerDown={e=>{if(active.current)return;e.currentTarget.setPointerCapture(e.pointerId);const [x,y]=point(e);active.current={points:[[x,y],[x+.1,y]],erase};draw(active.current)}} onPointerMove={e=>{if(active.current&&e.currentTarget.hasPointerCapture(e.pointerId)){let prev=active.current.points.at(-1)!,now=point(e);active.current.points.push(now);draw({points:[prev,now],erase})}}} onLostPointerCapture={end} onPointerUp={end} onPointerCancel={end}/></>
}
export default function Notebook({uid}:Ctx){
 const [pages,set]=useState<Page[]>([]),[index,select]=useState(0),[message,status]=useState('Opening…'),key='notebook:'+uid
 useEffect(()=>{load(key,[blank()]).then(data=>{set(data);status('On this device')})},[key])
 const latest=useRef(pages);latest.current=pages
 const page=pages[index]
 if(!page)return <p>Opening your notebook…</p>
 const commit=(all:Page[])=>{latest.current=all;set(all);status('Saving…');save(key,all).then(()=>status('Saved on this device')).catch(()=>status('Save failed. Check available space.'))}
 const edit=(patch:Partial<Page>)=>commit(latest.current.map((item,i)=>i===index?{...item,...patch}:item))
 async function photo(file:File|undefined){
 if(!file)return
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5000000){status('Choose a JPEG, PNG or WebP image below 5 MB.');return}
 try{const img=await createImageBitmap(file);const cv=document.createElement('canvas'),scale=Math.min(1,1600/Math.max(img.width,img.height))
 cv.width=img.width*scale;cv.height=img.height*scale;cv.getContext('2d')!.drawImage(img,0,0,cv.width,cv.height);img.close();edit({photo:cv.toDataURL('image/jpeg',.86)})}catch{status('The image could not be read.')}}
 return <div className="stack reading"><div className="between wrap"><h1>Notebook</h1><small aria-live="polite">{message}</small></div>
 <div className="row wrap no-print"><select aria-label="Notebook page" className="compact" value={index} onChange={e=>select(+e.target.value)}>{pages.map((p,i)=><option key={i} value={i}>{i+1}. {p.title}</option>)}</select><button className="secondary" onClick={()=>{commit([...pages,blank()]);select(pages.length)}}><Plus size={16}/>New page</button><button className="icon" aria-label="Print page" onClick={()=>print()}><Printer size={18}/></button><button className="icon" aria-label="Delete page" onClick={()=>{if(confirm('Delete this notebook page from this device?')){commit(pages.length>1?pages.filter((_,i)=>i!==index):[blank()]);select(0)}}}><Trash2 size={18}/></button></div>
 <div className="box padded stack" key={index}><input aria-label="Page title" maxLength={80} className="titleinput" value={page.title} onChange={e=>edit({title:e.target.value})}/><textarea aria-label="Notes" placeholder="Write what you know and what you need to find…" value={page.note} onChange={e=>edit({note:e.target.value})}/>
 <h2>Check your steps</h2><small>Use expressions such as 2(x + 1) and 2x + 2. Checks support small polynomials in x, fractions and numbers. Equations and proofs need manual review.</small>
 {page.steps.map((s,i)=>{const match=i>0&&s?equivalent(page.steps[i-1],s):undefined;return <div key={i}><div className="row"><b>{i+1}</b><MathLine {...{value:s,index:i}} update={v=>edit({steps:latest.current[index].steps.map((x,k)=>i===k?v:x)})}/><button className="icon" aria-label={'Remove step '+(i+1)} disabled={page.steps.length===1} onClick={()=>edit({steps:page.steps.filter((_,k)=>i!==k)})}><Trash2 size={16}/></button></div>
 {i>0&&s&&<small aria-live="polite">{match===true?'Equivalent to the preceding expression.':match===false?'These expressions differ. Check each term.':'Cannot verify this step automatically.'}</small>}</div>})}
 <button className="textbtn" onClick={()=>edit({steps:[...page.steps,'']})}><Plus size={16}/>Add step</button>
 <h2>Sketch & handwriting</h2><Drawing lines={page.lines} update={lines=>edit({lines})}/>
 <label className="secondary no-print"><Paperclip size={17}/>Attach a photo<input hidden type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>photo(e.target.files?.[0])}/></label>
 {page.photo&&<><img alt="Your attached work" src={page.photo}/><button className="textbtn" onClick={()=>edit({photo:undefined})}>Remove photograph</button></>}
 <small>Pages and attachments stay in this browser. Handwriting and pictures are for your own review.</small></div></div>
}
