import map from '../content/practice-topics.json'
import {courseFor,unitFor} from './model'

type Activity={task:string,example:string,check:string}
const activities:Record<string,Activity[]>={
 V1:[
  {task:'Prepare an example record for a campus team event. Separate a duty assigned to the whole team from one action a member can document.',example:'The team organised a campus display. I checked the attendance list for duplicate entries and gave the corrected count to the coordinator. The signed event sheet confirms the date and my role.',check:'Identify the group, the individual action and appropriate evidence. Use real details only in your own submitted record.'},
  {task:'An NSS volunteer reports 80 visitors to a reading camp. What can the volunteer claim, and what would support a claim of improved reading?',example:'The register supports the attendance count if it lists distinct participants. Compare the same short reading task before and after the camp to investigate learning. Record results without identifying children.',check:'Separate participation from an outcome, give a comparison and protect personal information.'},
  {task:'A sports diary says “I improved a lot this month.” Rewrite it so a reviewer can see both a change and a limitation.',example:'In two comparable supervised team drills I completed 6 and then 8 of 10 passes to the target. The second session used the same distance, but two sessions alone cannot establish a lasting change.',check:'Include the task, comparable conditions, evidence of change and one limit. These are fictional data.'},
  {task:'Turn a missed handover into a short reflection. Explain what failed, who was affected and how you will check the next handover.',example:'Our team arrived without the sign-in sheet because each member thought someone else had it. We lost five minutes. Next time a named member will confirm receipt on the day before the event.',check:'Use a concrete consequence and an action that another person can check.'}
 ],
 S1:[
  {task:'A project team spends an hour each week joining attendance sheets with inconsistent column headings. Choose a relevant skill course and define one useful outcome.',example:'A spreadsheet course covering validation and data import would help. The outcome is a template with fixed headings that can combine two fictional class lists without losing rows.',check:'Connect a specific need to the skill taught, an artefact and a test. Check institutional recognition separately.'},
  {task:'A student has an enrolment receipt and a screenshot of a lesson. Explain what evidence is missing from a claim of course completion.',example:'The receipt documents registration and the screenshot shows access. Seek the course completion certificate or the assessment evidence accepted by the institution. Check the name, course title and completion date.',check:'Distinguish access from completion. Never invent identifiers or share a private verification link publicly.'},
  {task:'Design three tests of an attendance percentage column. Include zero sessions, an impossible count and one valid result.',example:'Scheduled and attended counts of 0 and 0 give no percentage. Counts of 4 and 5 need correction. Counts of 8 and 6 produce 6 ÷ 8 = 0.75, displayed as 75%.',check:'Specify the order of the inputs and the expected result. Give each condition its own row.'},
  {task:'Write a two-sentence reflection connecting a spreadsheet check to a future engineering report.',example:'A blank cell in my summary was treated as zero and lowered the average. I will flag missing readings before calculating the mean and keep the raw readings available for review.',check:'Name the error, explain its effect and say how you will prevent or detect it in a new setting.'}
 ]
}
const bank:Record<string,string[][]>=map
export function topicPractice(key:string,group:'A'|'B'){
 const match=/^([A-Z]+[1-9]\d*)\.([1-9]\d*)$/.exec(key)
 if(!match)return
 const id=match[1],i=Number(match[2])-1
 if(!courseFor(id)?.group.includes(group))return
 const title=unitFor(id)?.topics[i]
 const ids=bank[id]?.[i]||[],activity=activities[id]?.[i]
 if(!title||(!ids.length&&!activity))return
 return {id,title,ids,activity}
}
export function activityTasks(id:string){
 return activities[id]||[]
}
