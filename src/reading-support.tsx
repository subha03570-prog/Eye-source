import {useEffect,useRef,useState} from 'react'

const cases:Record<string,[string,string,string]>={
 'A1.4':['Build a word','Begin with the verb connect. The prefix dis- changes the direction of the action in disconnect. The suffix -ion lets you name an event, as in disconnection.','A technician disconnected the sensor. The log records a disconnection at noon. The first sentence names the actor. The second makes the event the subject.'],
 'A3.2':['A complete formal request · fictional details','12 August 2026\nThe Laboratory Coordinator\nCollege of Engineering\n\nSubject — Request to correct a booking\n\nDear Coordinator,\n\nThe confirmation shows 24 August, but our request was for 21 August. Could you check booking B17 and confirm the available date by 18 August? I have attached the original request.\n\nYours faithfully,\nR. Sen\nClass representative','Check that the recipient can identify the booking, the discrepancy, the action and the deadline without a second message.'],
 'A4.4':['Match evidence to the vacancy','Fictional vacancy — A student records assistant must organise a spreadsheet and brief a small team.\n\nRésumé excerpt — First-year engineering student. Class project, October 2026. Reconciled 120 inventory entries in a spreadsheet and presented four unresolved differences to a team of six.','Covering letter excerpt — I am applying for the student records role. In a class inventory project I compared 120 entries against the register, then explained four mismatches to six classmates. I would use the same check before circulating your weekly report. Use only your own experience in a real application.'],
 'IC1.1':['Sequence and significance','1935 · Government of India Act. A colonial constitutional framework preceded the work of the Assembly.\n1946 · Constituent Assembly first met.\n26 November 1949 · Constitution adopted.\n26 January 1950 · Most provisions came into force.','Adoption and commencement answer different questions. A proposal to remove judicial review altogether would raise a basic-structure issue because courts would lose a way to enforce constitutional limits. The conclusion requires constitutional analysis.'],
 'IC2.2':['Read the requested remedy','A family seeks a judicial inquiry into the legal basis of detention. Habeas corpus concerns the justification for custody. In a different case an official has ignored a binding public duty. Mandamus may direct performance of that duty where its conditions are met.','Separate the wrong, the respondent and the remedy. A court order requiring lawful consideration of a request does not automatically give the applicant the outcome requested. These are simplified academic illustrations.'],
 'IC2.3':['A policy goal and a right','A fictional public scholarship promotes education, but its office excludes eligible applicants without disclosing any selection rule. Identify the educational goal first. Then ask how the exclusion can be justified under the equality guarantee.','A policy aim can guide government action. It does not by itself answer whether a particular classification or decision is constitutionally valid.'],
 'IC3.3':['Two laws on the same subject','Suppose a State law and an earlier parliamentary law governing a Concurrent List matter have an irreconcilable conflict. Article 254(1) supplies the ordinary priority rule. Under Article 254(2), check whether the relevant State bill was reserved for the President and received assent.','If that exception applies, the State law may prevail in that State. Parliament retains power to legislate subsequently. Always check the dates and the substance of the conflict before stating the result.'],
 'IC4.3':['Keep a public decision traceable','For a fictional street-light proposal record the local body, the place, the requested decision and the date. Locate the applicable State enactment and the section assigning that power. Copy the verified section number into your notes, with its source.','Add the deciding official or body and the approval needed for spending. If the file contains only a petition, label the decision pending. A request alone is no evidence of approval.'],
 'IK1.3':['Read a catalogue as evidence','A catalogue can identify a particular physical copy. Record the title as catalogued, the holding institution, the material, any date assigned to the copy, and the source of that date. Separate these from the date and authorship of the intellectual work.','For example, the UNESCO entry linked below records a palm-leaf witness of a medical text. Its 2013 registration dates recognition by the programme. Do not use 2013 as the date of authorship.'],
 'IK3.4':['What can an inscription support?','K. K. Thaplyal discusses an inscription at Mandasor concerning a silk-weavers’ guild and migration from Lāṭa to Daśapura. That is evidence for mobility of one named occupational group.','This case cannot establish that every guild migrated, held identical powers or recruited by the same rules. Separate the inscription, the modern historical account and your inference.'],
 'IK4.1':['Historical evidence','UNESCO registered a palm-leaf manuscript of the Suśruta tradition in its Memory of the World programme in 2013. Its material and preservation give evidence about how texts were transmitted.','Separate three dates in your notes — when a work was composed, when a surviving copy was made, and when it was catalogued or registered. A registration date cannot settle the first two. This is a history exercise.'],
 'V1.2':['Turn a diary into evidence','Fictional log — 11 September, supervised team activity, 50 minutes. Assigned role was to maintain the attendance count. A second count identified one duplicate. The group corrected it before reporting the total.','Evidence might include a supervisor-confirmed count without personal details. A useful reflection says exactly how the next register will prevent repeated entries.']
}

function Listening(){
 const [message,setMessage]=useState('')
 const line='The reading room will open at nine on Thursday morning. The group briefing starts at nine thirty. Bring the blue folder, but leave the display boards in the studio.'
 const reading=useRef(false)
 useEffect(()=>()=>{if(reading.current&&window.speechSynthesis?.speaking)window.speechSynthesis.cancel()},[])
 function speak(){
  const engine=window.speechSynthesis
  const voice=engine?.getVoices().find(v=>v.localService&&v.lang.toLowerCase().startsWith('en'))
  if(!voice){setMessage('No local English voice was found. Ask a partner to read the transcript, or try again after voices load.');return}
  const clip=new SpeechSynthesisUtterance(line)
  clip.voice=voice
  clip.rate=.91
  if(engine.speaking||engine.pending){setMessage('Wait for the current reading to finish and try again.');return}
  clip.onerror=()=>{reading.current=false;setMessage('Reading unavailable. Use the transcript with a partner.')}
  clip.onend=()=>{reading.current=false}
  setMessage('')
  reading.current=true
  engine.speak(clip)
 }
 return <div data-reading className="example stack"><b>Listen for two times and one exception</b><p>Keep the transcript closed. Write the opening time, the briefing time and the item that stays behind.</p>
 <div className="row wrap no-print"><button className="secondary" onClick={speak}>Play with local voice</button><button className="textbtn" onClick={()=>{if(reading.current)window.speechSynthesis?.cancel()}}>Stop reading</button></div>
 {message&&<small role="status">{message}</small>}<details><summary>Transcript and answer</summary><p>{line}</p><b>The room opens at 9.00 am. The briefing follows at 9.30 am. Leave the display boards.</b></details></div>
}
function SkillTable(){
 const [all,setAll]=useState(24),[done,setDone]=useState(18)
 return <div data-reading className="example stack"><b>Try a spreadsheet rule</b>
 <label>Scheduled sessions · {all}<input type="range" value={all} min={0} max={30} onChange={e=>setAll(+e.target.value)}/></label>
 <label>Sessions attended · {done}<input type="range" value={done} min={0} max={30} onChange={e=>setDone(+e.target.value)}/></label>
 <output>{done>all?'Check the entries. Attendance exceeds the total.':all===0?'No sessions scheduled. A percentage is undefined.':(done/all*100).toFixed(1)+'% attendance'}</output>
 <p>For whole nonnegative counts in A2 (scheduled) and B2 (attended), validate the count before dividing. Format numeric output as a percentage.</p>
 <code style={{overflowWrap:'anywhere'}}>{'=IF(B2>A2,"Check entries",IF(A2=0,"No sessions",B2/A2))'}</code></div>
}
export function ReadingSupport({id,section}:{id:string,section:number}){
 const key=id+'.'+section
 if(key==='A4.1')return <Listening/>
 if(key==='S1.3')return <SkillTable/>
 if(key==='A2.4')return <div data-reading className="example stack"><table style={{textAlign:'center',width:'100%'}}><caption>Illustrative daily inspection results</caption><thead><tr><th scope="col">Day</th><th scope="col">Tests</th><th scope="col">Failures</th></tr></thead><tbody>
 <tr><th scope="row">1</th><td>80</td><td>4</td></tr><tr><th scope="row">2</th><td>200</td><td>6</td></tr></tbody></table><p>Read across a single row before dividing. Which column gives the denominator, and why would comparing the last column alone be misleading?</p></div>
 if(key==='IK2.1')return <div data-reading className="demo stack">
 <svg width="100%" role="img" aria-label="A six by four rectangle inscribed in a circle. Each corner lies on the circle." viewBox="0 0 280 194">
 <circle cx="140" cy="97" r={Math.hypot(72,48)} fill="none" stroke="currentColor" strokeDasharray="4 3"/>
 <rect x="68" y="49" width="144" height="96" stroke="currentColor" strokeWidth="2" fill="var(--accent)" fillOpacity=".16"/>
 <path d="M68 49L212 145M68 145L212 49" stroke="currentColor" opacity=".6"/><text x="121" y="41">6 cm</text><text x="25" y="100">4 cm</text></svg>
 <small>Equal diagonals bisect each other, so all corners are equally far from the centre. This verifies the circle condition for a rectangle.</small>
 <a href="https://mathworld.wolfram.com/BrahmaguptasFormula.html" target="_blank" rel="noreferrer">Brahmagupta’s formula · MathWorld</a></div>
 const item=cases[key]
 if(!item)return null
 return <div data-reading className="example stack"><b>{item[0]}</b><p style={{whiteSpace:'pre-line'}}>{item[1]}</p><p>{item[2]}</p>
 {['IK1.3','IK4.1'].includes(key)&&<a href="https://www.unesco.org/en/memory-world/susrutamhita-sahottartantra-manuscript?hub=1081" rel="noreferrer" target="_blank">UNESCO manuscript record</a>}
 {key==='IK3.4'&&<a href="https://iks.iitgn.ac.in/kiran-kumar-thaplyal/" target="_blank" rel="noreferrer">IIT Gandhinagar · Guilds in Ancient India</a>}
 </div>
}

