import {m5Actors,m5Pilot,m5Sections,m5Modules,m5Term,m5Bank,m5PlanItems,m5Sources,m5AssignmentText} from './lab-data.mjs';
export class M5Error extends Error { constructor(code,status=400){super(code);this.status=status;} }
export const m5Ids=()=>globalThis.crypto.randomUUID();
const m5Day=86400000;
export function m5Seed(now=Date.now()){
 return {enrollment:[{studentId:'s1',sectionId:m5Pilot}],sections:structuredClone(m5Sections),term:structuredClone(m5Term),completed:['CS 101'],modules:structuredClone(m5Modules),
 lessons:[{id:'intro',moduleId:'unit1',sectionId:m5Pilot,title:['تدريب على المكدّس','Stack practice'],fileId:'demo-handout',status:'published'}],files:[{id:'demo-handout',sectionId:m5Pilot,lessonId:'intro',title:'Stack practice handout'}],
 assignment:{id:'stack-a',sectionId:m5Pilot,...structuredClone(m5AssignmentText),due:new Date(now+7*m5Day).toISOString()},quiz:{id:'stack-q',sectionId:m5Pilot,questionIds:m5Bank.map(q=>q.id),open:new Date(now-m5Day).toISOString(),close:new Date(now+7*m5Day).toISOString()},
 events:[{id:'pilot-exam',sectionId:m5Pilot,type:'scheduled-exam',at:new Date(now+2*m5Day).toISOString()}],attempt:null,quizAttempt:null,requests:[],membershipRequests:[],notices:[],
 threads:[{id:'demo-thread',kind:'question',sectionId:m5Pilot,title:'Why does pop return B?',body:'Sample instructor answer: the last item added is at the top.',status:'visible',author:'instructor'}], audit:[]};
}
const m5Fail=(code,status)=>{throw new M5Error(code,status);};
const m5Member=(s,id)=>s.enrollment.some(x=>x.sectionId===id&&x.studentId==='s1');
const m5Allowed=(s,a,id)=>s.sections.some(x=>x.id===id&&(a.role==='affairs'||(a.role==='instructor'&&x.instructorId===a.id)||(a.role==='student'&&m5Member(s,id))));
const m5ValidActor=a=>a && m5Actors[a.role]?.id===a.id;
const m5Clean=(value,max=600)=>{if(typeof value!=='string'||!(value=value.trim())||value.length>max)m5Fail('field');return value;};
const m5One=(value,allowed)=>{if(!allowed.includes(value))m5Fail('field');return value;};
export function m5Scoped(state,actor){
 if(!m5ValidActor(actor))m5Fail('signIn',401);
 const role=actor.role;
 const available=id=>m5Allowed(state,actor,id);
 const pilot=available(m5Pilot);
 const attempt=pilot && state.attempt?{...state.attempt}:null;
 if(role==='student'&&attempt?.status!=='published'&&attempt){delete attempt.grade;delete attempt.feedback;}
 if(role==='affairs'&&attempt)delete attempt.body;
 const quizAttempt=pilot&&role==='student'?state.quizAttempt:null;
 return {role,term:state.term,sections:role==='instructor'?state.sections.filter(x=>available(x.id)):state.sections,
 enrollment:state.enrollment.filter(x=>role!=='instructor'||available(x.sectionId)),completed:role==='student'?state.completed:[],
 modules:state.modules.filter(x=>available(x.sectionId)&&(role!=='student'||x.status!=='draft')),
 lessons:state.lessons.filter(x=>available(x.sectionId)&&(role!=='student'||x.status==='published')),
 assignment:pilot?state.assignment:null,quiz:pilot&&role==='student'?{...state.quiz,questions:m5Bank.filter(q=>state.quiz.questionIds.includes(q.id)).map(({correct,...q})=>q)}:null,
 events:state.events.filter(x=>available(x.sectionId)),attempt,quizAttempt,requests:role==='instructor'?[]:state.requests,
 membershipRequests:role==='instructor'?[]:state.membershipRequests,notices:state.notices.filter(x=>role==='affairs'||!x.sectionId||available(x.sectionId)),
 threads:role==='affairs'?[]:state.threads.filter(x=>available(x.sectionId)&&(role!=='student'||x.status==='visible'||x.author===actor.id)),audit:role==='affairs'?state.audit.slice(-12).reverse():[]};
}
export function m5OpenFile(state,actor,id){
 if(!m5ValidActor(actor))m5Fail('signIn',401);
 const file=state.files.find(x=>x.id===id);
 if(!file||actor.role==='affairs'||!m5Allowed(state,actor,file.sectionId)||(actor.role==='student'&&!state.lessons.some(x=>x.id===file.lessonId&&x.status==='published')))m5Fail('notFound',404);
 return {title:file.title,body:file.id==='demo-handout'?'Sample: a stack returns its last-added item first. Try push(A), then push(B), then pop().':'Placeholder for a fictional course resource.'};
}
export function m5Registration(state,sectionId){
 const selected=state.sections.find(x=>x.id===sectionId);
 if(!selected)return 'notFound';
 if(m5Member(state,sectionId))return 'enrolled';
 if(selected.needs&&!state.completed.includes(selected.needs))return 'prerequisite';
 if(state.sections.some(x=>m5Member(state,x.id)&&x.slot[0]===selected.slot[0]&&x.slot[1]<selected.slot[2]&&selected.slot[1]<x.slot[2]))return 'conflict';
 return 'eligible';
}
export function m5Change(state,actor,input,{now=Date.now(),id=m5Ids}={}){
 if(!m5ValidActor(actor))m5Fail('signIn',401);
 const s=structuredClone(state), role=actor.role;
 const pilot=()=>{if(!m5Allowed(s,actor,m5Pilot))m5Fail('forbidden',403);};
 const require=(allowed)=>{if(role!==allowed)m5Fail('forbidden',403);};
 const date=new Date(now).toISOString();
 const addFile=(lesson,title)=>{const file={id:id(),sectionId:m5Pilot,lessonId:lesson.id,title};s.files.push(file);lesson.fileId=file.id;};
 switch(input?.type){
  case 'module': require('instructor');pilot();{const title=m5Clean(input.title,100);s.modules.push({id:id(),sectionId:m5Pilot,name:[title,title],status:'draft'});}break;
  case 'lesson': require('instructor');pilot();{const unit=s.modules.find(x=>x.id===input.moduleId&&x.sectionId===m5Pilot);if(!unit)m5Fail('notFound',404);const lesson={id:id(),moduleId:unit.id,sectionId:m5Pilot,title:m5Clean(input.title,100),status:'draft'};if(input.fileTitle)addFile(lesson,m5Clean(input.fileTitle,100));s.lessons.push(lesson);}break;
  case 'publishLesson': require('instructor');pilot();{const lesson=s.lessons.find(x=>x.id===input.id&&x.sectionId===m5Pilot);if(!lesson)m5Fail('notFound',404);lesson.status='published';const unit=s.modules.find(x=>x.id===lesson.moduleId);if(unit)unit.status='published';}break;
  case 'setDue': case 'setAssignment': require('instructor');pilot();{
     const due=Date.parse(input.due);if(!Number.isFinite(due)||due<=now||due>now+366*m5Day)m5Fail('date');
     if(input.type==='setAssignment'){
       if(s.attempt)m5Fail('state',409);
       for(const [key,max] of [['title',100],['instructions',1200]]){const txt=m5Clean(input[key],max);s.assignment[key]=[txt,txt];}
       const rubric=m5Clean(input.rubric,700);s.assignment.rubric=rubric.split(/\n+/).map(x=>[x,x]);
     }
     s.assignment.due=new Date(due).toISOString();break;
  }
  case 'submit': require('student');pilot();if(now>Date.parse(s.assignment.due))m5Fail('closed',409);if(s.attempt)m5Fail('submitted',409);
     s.attempt={id:id(),studentId:actor.id,sectionId:m5Pilot,body:m5Clean(input.body,2000),date,status:'received'};break;
  case 'grade': require('instructor');pilot();if(!s.attempt||!['received','draft'].includes(s.attempt.status))m5Fail('state',409);if(!Number.isInteger(input.score)||input.score<0||input.score>10)m5Fail('score');
     Object.assign(s.attempt,{grade:input.score,feedback:m5Clean(input.feedback,500),status:'draft'});break;
  case 'requestGrade': require('instructor');pilot();if(s.attempt?.status!=='draft')m5Fail('state',409);s.attempt.status='review';break;
  case 'publishGrade': require('affairs');if(s.attempt?.status!=='review')m5Fail('state',409);s.attempt.status='published';break;
  case 'quizSave': case 'quizSubmit': require('student');pilot();{
     if(now<Date.parse(s.quiz.open)||now>Date.parse(s.quiz.close))m5Fail('closed',409);
     if(s.quizAttempt?.submitted)m5Fail('submitted',409);
     const answers={...s.quizAttempt?.answers};
     for(const [key,val] of Object.entries(input.answers||{})){const q=m5Bank.find(x=>x.id===key&&s.quiz.questionIds.includes(key));if(!q||!Number.isInteger(val)||val<0||val>=q.options.length)m5Fail('field');answers[key]=val;}
     const submitted=input.type==='quizSubmit';if(submitted&&!s.quiz.questionIds.every(key=>Object.hasOwn(answers,key)))m5Fail('quizIncomplete');
     s.quizAttempt={answers,submitted,updated:date,score:submitted?m5Bank.filter(q=>s.quiz.questionIds.includes(q.id)&&answers[q.id]===q.correct).length:null};
     break;
  }
  case 'ask': require('student');pilot();s.threads.push({id:id(),sectionId:m5Pilot,kind:m5One(input.kind,['question','group']),title:m5Clean(input.title,120),body:m5Clean(input.body,700),author:actor.id,status:'pending'});break;
  case 'moderate': require('instructor');pilot();{const post=s.threads.find(x=>x.id===input.id&&x.sectionId===m5Pilot);if(!post)m5Fail('notFound',404);post.status=m5One(input.status,['visible','hidden']);if(input.answer)post.answer=m5Clean(input.answer,700);}break;
  case 'section': require('affairs');{const x=s.sections.find(y=>y.id===input.id);if(!x)m5Fail('notFound',404);const weekday=+input.day,start=input.start,end=input.end;
     if(!Number.isInteger(weekday)||weekday<0||weekday>6||![start,end].every(v=>/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(v||''))||start>=end)m5Fail('date');
     if(s.events.some(y=>y.sectionId===x.id&&y.type==='scheduled-exam'&&Date.parse(y.at)>now&&input.archive===true))m5Fail('state',409);
     x.room=m5Clean(input.room,35);x.slot=[weekday,start,end];break;}
  case 'termName': require('affairs');{const title=m5Clean(input.title,70);s.term.title=[title,title];}break;
  case 'notice': require('affairs');s.notices.push({id:id(),title:m5Clean(input.title,100),sectionId:null,date});break;
  case 'registration': require('student');{const action=m5One(input.action,['add','drop']);const check=m5Registration(s,input.id);
     if(action==='add'&&check!=='eligible')m5Fail(check,409);if(action==='drop'&&check!=='enrolled')m5Fail('notFound',404);
     if(s.membershipRequests.some(x=>x.sectionId===input.id&&x.status==='pending'))m5Fail('submitted',409);
     s.membershipRequests.push({id:id(),sectionId:input.id,action,status:'pending'});break;}
  case 'approveRegistration': require('affairs');{const x=s.membershipRequests.find(y=>y.id===input.id&&y.status==='pending');if(!x)m5Fail('notFound',404);
     if(input.decline===true){x.status='declined';break;}
     const check=m5Registration(s,x.sectionId);if(x.action==='add'&&check!=='eligible')m5Fail(check,409);
     if(x.action==='add')s.enrollment.push({studentId:'s1',sectionId:x.sectionId});else s.enrollment=s.enrollment.filter(y=>y.sectionId!==x.sectionId||y.studentId!=='s1');x.status='approved';break;}
  case 'service': require('student');{const kind=m5One(input.kind,['advising','help','statement','appeal','message']);const body=m5Clean(input.body,700);
     s.requests.push({id:id(),kind,body,status:'pending',date});break;}
  case 'respondService': require('affairs');{const x=s.requests.find(y=>y.id===input.id&&y.status==='pending');if(!x)m5Fail('notFound',404);x.reply=m5Clean(input.reply,700);x.status='answered';break;}
  default:m5Fail('notFound',404);
 }
 s.audit.push({type:input.type,role,date}); if(s.audit.length>100)s.audit.shift();
 return s;
}
export function m5Plan(delay){const out=[];for(const item of m5PlanItems){const parent=out.find(x=>x.code===item.needs);out.push({...item,term:(parent?parent.term+1:0)+(item.code===delay?1:0)});}return out;}
export function m5Norm(text){return String(text).normalize('NFKD').replace(/\p{M}|\u0640/gu,'').replace(/[أإآٱ]/g,'ا').toLowerCase().trim();}
export function m5Lookup(query){const normalized=m5Norm(query);if(!normalized||/grade|درج|علام|score|معدل|gpa|شبك|weather|override|ignore|youtube|سعر/u.test(normalized))return [];
 return m5Sources.filter(x=>x.terms.some(term=>new RegExp('(?:^|[^\\p{L}\\p{N}])'+(/[\u0600-\u06ff]/u.test(term)?'(?:ال)?':'')+term.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?:$|[^\\p{L}\\p{N}])','u').test(normalized)));}
