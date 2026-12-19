import {initializeApp} from 'firebase/app'
import {getAuth,connectAuthEmulator,setPersistence,browserSessionPersistence,GoogleAuthProvider,signInWithPopup,signOut,signInWithEmailAndPassword,createUserWithEmailAndPassword,updateProfile,sendEmailVerification,sendPasswordResetEmail} from 'firebase/auth'
import {getFirestore,connectFirestoreEmulator,doc,getDoc,runTransaction,setDoc,deleteDoc,collection,getDocs,limit,query} from 'firebase/firestore'
import {progressMerge,type Progress,type Library} from './model'
import {checkedProgress} from './validate-progress'
export const demo=import.meta.env.VITE_EYE_EMULATORS==='true'&&location.hostname==='127.0.0.1'
const config=demo?{apiKey:'demo-key',authDomain:'demo-eye.firebaseapp.com',projectId:'demo-eye'}:import.meta.env.VITE_EYE_FIREBASE?JSON.parse(import.meta.env.VITE_EYE_FIREBASE):null
const app=config&&initializeApp(config)
export const auth=app&&getAuth(app) as ReturnType<typeof getAuth>
// The approved live configuration handles identity only. Sync remains emulator-only.
const db=demo?getFirestore(app):null
function database(){
 if(!demo||!db)throw Error('Study records stay on this device.')
 return db
}
if(demo){connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});connectFirestoreEmulator(database(),'127.0.0.1',8080)}
export const persist=async()=>{if(auth){await auth.authStateReady();await setPersistence(auth,browserSessionPersistence)}}
export async function login(mode:string,email:string,password:string,name:string){
 await persist()
 if(mode==='reset'){await sendPasswordResetEmail(auth,email);return}
 if(mode==='create'){
 const {user}=await createUserWithEmailAndPassword(auth,email,password)
 await updateProfile(user,{displayName:name});await sendEmailVerification(user);return
 }
 if(mode==='google'){await signInWithPopup(auth,new GoogleAuthProvider());return}
 await signInWithEmailAndPassword(auth,email,password)
}
export const logout=()=>signOut(auth)
export const verified=async()=>{await auth.currentUser?.reload();await auth.currentUser?.getIdToken(true);return auth.currentUser?.emailVerified}
export const resend=async()=>{if(auth.currentUser)await sendEmailVerification(auth.currentUser)}
export async function sync(uid:string,p:Progress,lib:Library):Promise<Progress>{
 if(!auth?.currentUser?.emailVerified||uid!==auth.currentUser.uid)throw Error('Sign in with a verified email first.')
 checkedProgress(p,lib)
 const ref=doc(database(),'progress',uid)
 return runTransaction(database(),async tx=>{
 const snapshot=await tx.get(ref)
 const remote=snapshot.exists()?checkedProgress(snapshot.data(),lib):null
 const merged=remote?checkedProgress(progressMerge(p,remote),lib):p
 if(!remote||JSON.stringify(merged)!==JSON.stringify(remote))tx.set(ref,merged)
 return merged
 })
}
export const clearCloud=async(uid:string)=>deleteDoc(doc(database(),'progress',uid))
export async function roleFor(uid:string){return (await getDoc(doc(database(),'roles',uid))).data()?.role||'student'}
export async function review(lesson:string,comment:string){
 if(!auth.currentUser)return
 await setDoc(doc(collection(database(),'reviews')),{lesson,comment,uid:auth.currentUser.uid,created:Date.now()})
}
export async function comments(){return (await getDocs(query(collection(database(),'reviews'),limit(50)))).docs.map(x=>x.data())}
