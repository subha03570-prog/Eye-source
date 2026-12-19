import raw from '../content/catalog.json'
export type Unit={id:string,title:string,topics:string[],hours?:number}
export type Course={id:string,name:string,code:string,credit:number,group:string,kind:string,page:number,units:Unit[]}
export const courses:Course[]=raw
export const courseFor=(id:string)=>courses.find(c=>c.units.some(u=>u.id===id))!
export const unitFor=(id:string)=>courseFor(id)?.units.find(u=>u.id===id)
export type Lesson={id:string,title:string,sections:{title:string,text:string,examples:{q:string,a:string}[],tip:string}[],revision:string,sources:string[]}
export type Q={id:string,lesson:string,category:string,q:string,a:string,hint:string,level:string,marks:number,rubric:string,background?:string,value?:number,choices?:string[],correct?:number}
export type Paper={id:string,course:string,questions:Q[]}
export type LanguageNote={bn:string,hi:string,terms:[string,string,string][],sources:string[],reviewed:boolean}
export type Library={guidance?:Record<string,string>,background?:Record<string,string>,topics?:Record<string,number[][]>,crossLinks?:Record<string,string>,languages?:Record<string,LanguageNote>,notes?:Record<string,string>,lessons:Lesson[],questions:Q[],papers:Paper[],reviewed:string[]}
export type Score={lesson:string,got:number,total:number,stamp:number,misses?:number}
export type Attempt={id:string,started:number,until:number,answers:Record<number,string>,index:number,submitted?:number,marks:Record<number,number>}
export function quiz(id:string,lib:Library):Paper|undefined{
 if(!id.startsWith('quiz-'))return
 const unit=id.slice(5),c=courseFor(unit)
 if(!c)return
 const bank=lib.questions.filter(x=>x.lesson===unit)
 if(!bank.length)return
 const n=Math.min(bank.length,5)
 return {id,course:c.id,questions:Array.from({length:n},(_,i)=>bank[Math.floor(i*bank.length/n)])}
}
export type Progress={branch:string,group:'A'|'B',day:number,done:Record<string,number>,read:Record<string,number>,scores:Record<string,Score>,exams:Record<string,Attempt>,lang:string,theme:boolean,updated:number}
export const empty=():Progress=>({branch:'',group:'A',day:1,done:{},read:{},scores:{},exams:{},lang:'English',theme:false,updated:0})
export const branches={
A:['Computer Science & Engineering','CSE – Artificial Intelligence & Machine Learning','Computer Science & Business System','CSE – Data Science','CSE – Cyber Security','CSE – Internet of Things','CSE – Artificial Intelligence','CSE – IoT & Cyber Security including Blockchain Technology','Computer Science & Design','Computer Science & Information Technology','Electronics & Computer Science','Electrical & Computer Engineering','Artificial Intelligence & Machine Learning','Artificial Intelligence & Data Science','Artificial Intelligence'],
B:['Electronics & Communications Engineering','Electrical Engineering','Mechanical Engineering','Civil Engineering','Information Technology','Electrical & Electronics Engineering','Textile Technology','Applied Electronics & Instrumentation Engineering','Food Technology','Apparel & Production Management','Civil & Environmental Engineering','Biomedical Engineering','Chemical Engineering','Leather Technology','Automobile Engineering']}
export const prefix=(id:string)=>id.replace(/\d+$/,'')
export const groupCourses=(g:string)=>courses.filter(c=>c.group.includes(g))
export const track=(u:string)=>prefix(u)==='E'&&Number(u.slice(1))>4?'D':prefix(u)
export const tracks=(g:string)=>groupCourses(g).flatMap(c=>c.id!=='E'?[c]:[{...c,name:'Electrical Engineering',units:c.units.slice(0,4)},{...c,id:'D',name:'Electronics Engineering',units:c.units.slice(4)}])
export function grade(q:Q,s:string):number|undefined{
 if(s.trim()==='')return
 if(q.choices&&Number.isInteger(q.correct))return Number(s)===q.correct?q.marks:0
 if(q.value==null)return
 const match=s.trim().match(/^([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?)(?:\s*\/\s*([+-]?\d+(?:\.\d+)?))?$/i)
 if(!match)return
 const n=Number(match[1])/Number(match[2]||1)
 if(!Number.isFinite(n)||!Number.isFinite(q.value))return
 return Math.abs(n-q.value)<=Math.max(Number.EPSILON*Math.abs(q.value),Math.abs(q.value)*0.00001)?q.marks:0
}
export function practiceScore(q:Q,got:number,previous?:Score):Score{
 const misses=got<q.marks?Math.min(10,1+(previous?.misses||0)):0
 return {got,total:q.marks,lesson:q.lesson,stamp:Date.now(),misses}
}
export function weak(p:Progress){
 const list:Record<string,number>={}
 for(const [id,s] of Object.entries(p.scores))if(s.total>0&&courseFor(s.lesson)?.group.includes(p.group)){
 const gap=Math.max(0,(s.total-s.got)/s.total)
 const weight=(id.startsWith('bridge-')?2:1)+Math.min(2,Math.max(0,(s.misses||1)-1))*.5
 list[s.lesson]=(list[s.lesson]||0)+gap*weight
 }
 return Object.keys(list).filter(k=>list[k]>0).sort((a,b)=>list[b]-list[a])
}
export function due(p:Progress){
 return Object.keys(p.read).filter(id=>p.read[id]>0&&courseFor(id)?.group.includes(p.group)&&[1,3,7,14].includes(p.day-p.read[id]))
}
export const dayName=(d:number)=>d===1?'Find your starting point':d===2?'Strengthen the basics':d<=12?'Build your foundations':d<=16?'Put ideas into practice':'Prepare for the exam'
export function schedule(p:Progress,d=p.day){
 const science=p.group==='A'?'P':'C',lab=science+'L',drawing=p.group==='A'?'G':'W',social=p.group==='A'?'IC':'IK'
 const pick=(c:string,n:number)=>{const a=courses.find(x=>x.id===c)!.units;return a[n%a.length].id}
 const topics=['M',science,'E','A',social,drawing,lab,'EL']
 const missed=weak(p)[0],review=due({...p,day:d})[0]
 const remaining=groupCourses(p.group).flatMap(c=>c.units).filter(u=>!p.read[u.id]&&!['S1','V1'].includes(u.id))
 const focus=missed||review||(remaining.length?remaining[(d-1)%remaining.length].id:pick(topics[d%topics.length],Math.floor(d/3)))
 const task=(label:string,route:string,hours:number,detail:string)=>({label,route,hours,detail})
 const learn=(u:string,h=2)=>task(unitFor(u)!.title,'learn/'+u,h,courseFor(u).name)
 const pract=(u:string,h=1)=>task('Guided practice','practice/'+u,h,unitFor(u)!.title)
 const recall=task('Recall & revision',review?'learn/'+review:'revision',1,review?unitFor(review)!.title:'Review your notes')
 if(d===1)return [task('Starting diagnostic','diagnostic',1,'Check your prerequisites'),learn('M1'),learn(science+'1'),learn('E1'),learn('A1',1),recall]
 if(d===2)return [learn('M4'),learn('E2'),learn(drawing+'1'),pract(focus),learn(social+'1',1),recall]
 if(d<=12){const i=d-3;return [learn(pick('M',Math.floor(i*4/10))),learn(pick(science,Math.floor(i/2))),learn(pick('E',Math.floor(i*6/10))),learn(pick(i%2===0?'A':social,Math.floor(i/2)),1),pract(focus),recall]}
 if(d<=16){const i=d-13;return [task('Laboratory preparation','labs',2,courseFor(lab+'1').name+' & circuits'),task(courseFor(drawing+'1').name,'labs/'+drawing,2,'Complete the listed practical exercises'),pract(focus,2),learn(i%2?'V1':'S1',1),task('Viva practice','practice/viva',1,'Explain your method'),recall]}
 const paper=['M',science,'E','A'][d-17]
 return [task('Full mock examination','exams/'+paper,3,courses.find(c=>c.id===paper)!.name),task('Analyse mistakes','revision',2,'Correct and retry'),pract(focus,2),learn(pick(social,d-17),1),recall]
}
export const identity=(p:Progress)=>p.group+'-'+p.day+'-'
export const dayDone=(p:Progress,d:number)=>schedule(p,d).every((_,i)=>p.done[p.group+'-'+d+'-'+i])
export function progressMerge(a:Progress,b:Progress){
 const last=a.updated>b.updated?a:b,first=last===a?b:a
 const exams={...first.exams,...last.exams},scores={...first.scores,...last.scores}
 for(const [id,v] of Object.entries(first.exams)){
 const newer=exams[id]
 if(v.started>newer.started){exams[id]=v;continue}
 if(v.started!==newer.started)continue
 if(v.submitted&&!newer.submitted)exams[id]=v
 else if(!newer.submitted)exams[id]={...newer,answers:{...v.answers,...newer.answers}}
 else if(v.submitted)exams[id]={...newer,marks:{...v.marks,...newer.marks}}
 }
 for(const [id,s] of Object.entries(first.scores))if(s.stamp>scores[id].stamp)scores[id]=s
 return {...last,exams,scores,done:{...first.done,...last.done},read:{...first.read,...last.read}}
}
export type Ctx={p:Progress,change:(patch:Partial<Progress>)=>void,lib:Library,go:(path:string)=>void,uid:string}
export const diagnostic:Q[]=[
 ['M1','What is the slope of a line through (1, 3) and (3, 7)?','2','Divide the rise by the run.','(7 − 3) ÷ (3 − 1) = 4 ÷ 2 = 2.'],
 ['M4','How many entries are in a 2 by 3 matrix?','6','Think of a rectangular grid.','Two rows of three entries give 2 × 3 = 6.'],
 ['P1','A swing repeats 12 times in 6 seconds. What is its frequency in Hz?','2','Hertz means cycles per second.','12 cycles ÷ 6 seconds = 2 Hz.'],
 ['C1','A neutral atom has eight protons. How many electrons does it have?','8','Balance positive and negative charge.','Each proton contributes one positive charge. Eight electrons cancel eight protons.'],
 ['E2','What current in amperes flows through a 6 Ω resistor at 3 V?','0.5','Use V = IR.','I = V/R = 3/6 = 0.5 A. Dividing by resistance reduces the current.'],
 ['E5','How many valence electrons does a neutral silicon atom have?','4','Silicon is in group 14.','Its outer shell has two 3s and two 3p electrons, giving four in total.'],
 ['G1','At scale 1 to 5, how many mm represent a 50 mm line?','10','The drawing is smaller.','50 ÷ 5 = 10 mm. A dimension label still shows 50.'],
 ['W1','A drawing gives a length of 0.12 m. What is that in mm?','120','One metre contains 1,000 mm.','0.12 × 1,000 = 120 mm.']
].map(([lesson,q,value,hint,a])=>({lesson,q,a,value:Number(value),hint,level:'Easy',category:'bridge',marks:1,id:'bridge-'+lesson,rubric:'One mark for the correct numerical value.'}))
diagnostic.push({id:'bridge-A1',lesson:'A1',q:'Which sentence has the correct verb?',choices:['The readings is stable.','The readings are stable.','The readings was stable.'],correct:1,a:'Readings is plural, so it takes the plural verb “are” in the present tense.',level:'Easy',marks:1,category:'bridge',hint:'Look at the number of the subject.',rubric:'One mark for agreement.'})
