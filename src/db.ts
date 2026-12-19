import {openDB} from 'idb'
import {branches,empty,type Progress} from './model'
const store=openDB('eye-study',1,{upgrade(db){db.createObjectStore('data')}})
export const load=async<T,>(key:string,fallback:T):Promise<T>=>(await (await store).get('data',key))??fallback
export const save=async(key:string,value:unknown)=>(await store).put('data',value,key)
export const erase=async(key:string)=>(await store).delete('data',key)

function recovery(key:string){
 try{return JSON.parse(localStorage.getItem(key)??'null')}
 catch{return null}
}

// A navigation can interrupt an IndexedDB transaction. Keep only the last
// explicit preference changes here. A manual group override is intentional.
export function savePreferences(uid:string,patch:Partial<Progress>,stamp:number){
 try{
  if(typeof patch.theme==='boolean')localStorage.setItem('eye-theme:'+uid,JSON.stringify({stamp,value:patch.theme}))
  if(patch.group&&typeof patch.branch==='string'){
   localStorage.setItem('eye-course:'+uid,JSON.stringify({stamp,branch:patch.branch,group:patch.group}))
  }
 }catch{/* IndexedDB is still the primary store. */}
}

export async function getProfile(uid:string){
 const p=await load<Progress>('progress:'+uid,empty())
 // Compare each independent change to the same saved snapshot. Restoring
 // a newer theme or exam must not hide a pending curriculum correction.
 const saved=p.updated
 const fresh=recovery('eye-recovery:'+uid)
 if(Number.isFinite(fresh?.stamp)&&fresh.stamp>=saved&&fresh.attempt?.id){
  p.exams[fresh.attempt.id]=fresh.attempt
  p.updated=fresh.stamp
 }
 const theme=recovery('eye-theme:'+uid)
 if(typeof theme?.value==='boolean'&&Number.isFinite(theme.stamp)&&theme.stamp>saved){
  p.theme=theme.value
  p.updated=Math.max(p.updated,theme.stamp)
 }
 const course=recovery('eye-course:'+uid)
 if(Number.isFinite(course?.stamp)&&course.stamp>saved&&
    (course.group==='A'||course.group==='B')&&typeof course.branch==='string'&&
    (!course.branch||branches.A.includes(course.branch)||branches.B.includes(course.branch))){
  p.group=course.group
  p.branch=course.branch
  p.updated=Math.max(p.updated,course.stamp)
 }
 return p
}
export function saveExam(uid:string,attempt:Progress['exams'][string],previous:number){
 try{localStorage.setItem('eye-recovery:'+uid,JSON.stringify({stamp:Math.max(Date.now(),previous+1),attempt}))}catch{return false}
 return true
}
