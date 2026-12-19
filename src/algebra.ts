import {ComputeEngine} from '@cortex-js/compute-engine'
const engine=new ComputeEngine()
type Poly={a:bigint[],d:bigint}
const unit:Poly={a:[1n],d:1n}
const multiply=(p:Poly,q:Poly)=>{
 if(p.a.length+q.a.length>34)throw Error('degree')
 const a=Array<bigint>(p.a.length+q.a.length-1).fill(0n)
 p.a.forEach((n,i)=>q.a.forEach((m,j)=>a[i+j]+=n*m))
 return {a,d:p.d*q.d}
}
function parse(x:unknown):Poly{
 if(typeof x==='number'&&Math.abs(x)<1e10&&/^\d+(\.\d{1,7})?$/.test(String(x))){
 const n=String(x).split('.');return {a:[BigInt(n.join(''))],d:10n**BigInt(n[1]?.length||0)}}
 if(x==='x')return {a:[0n,1n],d:1n}
 if(!Array.isArray(x))throw Error('symbol')
 const [op,...args]=x;const [p,q,...rest]=args.map(parse)
 if(op==='Delimiter'&&args.length===1)return p
 if(op==='Negate')return {a:p.a.map(n=>-n),d:p.d}
 if(op==='Add'||op==='Subtract')return [q,...rest].reduce((l,r)=>({a:Array.from({length:Math.max(l.a.length,r.a.length)},(_,i)=>(l.a[i]||0n)*r.d+(op==='Add'?1n:-1n)*(r.a[i]||0n)*l.d),d:l.d*r.d}),p)
 if(op==='Multiply'||op==='InvisibleOperator')return [q,...rest].reduce(multiply,p)
 if((op==='Divide'||op==='Rational')&&q.a.length===1&&q.a[0]!==0n)return {a:p.a.map(n=>n*q.d),d:p.d*q.a[0]}
 if(op==='Power'&&typeof args[1]==='number'&&Number.isInteger(args[1])&&args[1]>=1&&args[1]<=10)return Array(args[1]).fill(p).reduce(multiply,unit)
 throw Error('unsupported')
}
export function equivalent(a:string,b:string){
 try{
 const get=(v:string)=>{if(/\^\d\d/.test(v)||v.length>130||!v||v.split('^').length>5||/[^x\d+*/. (){}^\\\-]/.test(v.replace(/\\(?:left|right|frac|dfrac|times|cdot|,)/g,'')))throw Error('input')
 const e=engine.parse(v,{form:'raw'});if(!e.isValid)throw Error('invalid');return parse(e.json)}
 const p=get(a),q=get(b)
 return Array.from({length:Math.max(p.a.length,q.a.length)},(_,i)=>(p.a[i]||0n)*q.d===(q.a[i]||0n)*p.d).every(Boolean)
 }catch{return undefined}
}
