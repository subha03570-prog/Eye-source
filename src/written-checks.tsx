import {useState} from 'react'

type Prompt={need:string,title:string,task:string,hint:string,answer:string,marks:string}
export const written:Record<string,Prompt>={
 'A3.3':{
  need:'Audience, date, subject and action',
  title:'Make a notice useful',
  task:'A draft says “The event has moved. Be there on time.” Write an internal memo. The robotics team meets in Room 6 on 12 August at 2 pm instead of Room 1. Ask members to confirm by noon on 11 August. You are the team secretary.',
  hint:'Tell a reader who did not attend the last meeting where to go, when to arrive and what to do now.',
  answer:'To the robotics team · From the team secretary · 10 August\nSubject · Change of room for 12 August\nOur 2 pm meeting on 12 August will be in Room 6, replacing Room 1. Please confirm your attendance by noon on 11 August.',
  marks:'1 for the memo headings and date, 1 for distinguishing old and new arrangements, 1 for the action and deadline. Other clear formats are valid.'
 },
 'A3.6':{
  need:'Purpose, method, result and limitation',
  title:'Summarise without overclaiming',
  task:'Write a three-sentence abstract about a fictional trial. The same 10 volunteers each classified 10 samples before and after labels changed. Wrong classifications fell from 12 to 5 out of 100. Nobody tested whether practice helped.',
  hint:'Report the two counts with their denominators. Does the design isolate the effect of the labels?',
  answer:'We investigated whether revised labels could reduce classification errors. Ten volunteers each classified ten samples in two rounds, first with old labels and then with revised ones. Errors fell from 12/100 to 5/100, but practice may have contributed to the change.',
  marks:'1 for aim and design, 1 for both results, 1 for a reasonable limitation. The drop is seven percentage points. Do not award a causal conclusion.'
 },
 'IC1.4':{
  need:'Difference between a voting rule and a limit on constitutional amendment',
  title:'Evaluate a claim about amendment',
  task:'A student says “Once a constitutional amendment has enough votes, no court can ever examine it.” Explain the mistake. Does the doctrine stop all constitutional change?',
  hint:'Separate how an amendment passed from what it would do to the constitutional framework.',
  answer:'The voting procedure is one requirement. A court can also consider whether an amendment damages or destroys the Constitution’s basic structure. That limit permits change while protecting foundational features. A high vote count alone does not settle the issue.',
  marks:'1 for procedure, 1 for the substantive limit, 1 for explaining why amendment remains possible. A specific case outcome needs more evidence.'
 },
 'IC3.4':{
  need:'Majority of total membership and two thirds of those present and voting',
  title:'Abstentions change one denominator',
  task:'A fictional House has 200 members. Of 180 present, 30 abstain. The remaining members cast 100 votes for and 50 against a constitutional amendment bill under Article 368. Which of the two voting requirements in this House is met?',
  hint:'Use the whole membership for one test. Exclude abstentions only from the present-and-voting count.',
  answer:'The House needs more than half of 200, so at least 101 members must support the bill. Only 150 voted. Two thirds of 150 is 100, so that threshold is met exactly. The first test fails by one vote. Both are needed in this House.',
  marks:'1 for 101, 1 for the 150-vote denominator and 100 threshold, 1 for the conclusion. This example does not decide any further procedural requirements.'
 },
 'IC4.3':{
  need:'A documented local problem and a request that can be checked',
  title:'Turn a complaint into a request',
  task:'A bus stop timetable is unreadable. Draft two sentences to the local service office, then specify how you would check the response without posting personal details.',
  hint:'Identify the location, what was observed, what action is requested and one way to follow up.',
  answer:'On 6 July the route numbers on the board at the east gate stop were unreadable from the waiting area. Please replace the timetable and provide a service reference. I would keep that reference and check whether the new board is legible on my next visit.',
  marks:'1 for evidence, 1 for a specific request, 1 for a follow-up that protects privacy. This is a fictional civic exercise.'
 },
 'IK1.4':{
  need:'A compact rule, an explanation and a fuller commentary',
  title:'Identify three layers of explanation',
  task:'In this modern analogy, match three notes to sūtra, vṛtti and bhāṣya. A discusses why rounding early distorts repeated calculations and tests an objection. B says “Round only at the end.” C explains that intermediate values should keep their precision.',
  hint:'Look at each note’s job. Which gives the rule, which expands it and which argues for it?',
  answer:'B is the compact sūtra-like rule. C plays the role of a vṛtti by unpacking the instruction. A resembles a bhāṣya because it supplies reasons and responds to a possible objection. The analogy illustrates roles, without claiming all historical texts use identical boundaries.',
  marks:'1 for each pairing supported by a reason. Accept transliteration without diacritics.'
 },
 'IK2.5':{
  need:'Difference between repeatability and accuracy',
  title:'Check a reconstructed instrument',
  task:'Two teams read a scale on a model of an astronomical instrument. Team A records 28°, 28°, 28°. Team B records 29°, 30°, 31°. Which set is more repeatable? Can you say which team was closer to the true angle?',
  hint:'Small spread tells you about repeated readings. What extra observation would establish a reference?',
  answer:'Team A has zero spread at the recorded precision. Team B has a range of 2°. Without a trusted reference the closer team cannot be identified. Compare both with a known angle and check whether the zero mark is displaced. These are simulated readings.',
  marks:'1 for identifying A, 1 for comparing the ranges, 1 for distinguishing accuracy from precision with a proposed check.'
 }
}

export function WrittenCheck({skill}:{skill:string}){
 const item=written[skill]
 const [draft,write]=useState(''),[open,show]=useState(false)
 if(!item)return null
 return <section className="box padded stack" data-transfer={skill}>
 <small>{skill} · Written practice · Medium · 3 self-check marks</small>
 <h2>{item.title}</h2><p>Use what you know about {item.need.toLowerCase()}.</p>
 <strong>{item.task}</strong>
 <details><summary>Show a clue</summary><p>{item.hint}</p></details>
 <label>My response<textarea rows={4} maxLength={1600} value={draft} onChange={e=>write(e.target.value)}/></label>
 <small>Draft for this exercise only. Copy it to your notebook to keep it.</small>
 <button className="secondary" onClick={()=>show(!open)} aria-expanded={open}>{open?'Hide sample response':'Compare my response'}</button>
 {open&&<div className="tip stack"><p style={{whiteSpace:'pre-line'}}>{item.answer}</p><small>Self-assessment · {item.marks}</small></div>}
 </section>
}
