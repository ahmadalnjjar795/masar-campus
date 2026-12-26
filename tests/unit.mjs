import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import {readFileSync} from 'node:fs';
import {m5Actors,m5Pilot} from '../src/lab-data.mjs';
import {m5Change,m5Seed,m5Lookup,m5OpenFile,m5Plan,m5Registration,m5Scoped} from '../src/lab-rules.mjs';
const now=Date.parse('2026-12-20T10:00:00Z');const {student,instructor,affairs}=m5Actors;
const check=(s,a,type,vals={},time=now)=>m5Change(s,a,{type,...vals},{now:time,id:()=>String(s.audit.length+1)});
const get=(s,a)=>m5Scoped(s,a);
test('shared references, section policy, prerequisites and overlap',()=>{
 let s=m5Seed(now);assert.equal(s.sections.find(x=>x.id===m5Pilot).termId,s.term.id);
 assert.equal(m5Registration(s,'ux210-a'),'conflict');assert.equal(m5Registration(s,'db220-a'),'eligible');assert.equal(m5Registration(s,'cs340-a'),'prerequisite');
 assert.throws(()=>check(s,student,'registration',{id:'ux210-a',action:'add'}),/conflict/);
 s=check(s,student,'registration',{id:'db220-a',action:'add'});assert.throws(()=>check(s,student,'approveRegistration',{id:'1'}),/forbidden/);
 s=check(s,affairs,'approveRegistration',{id:'1'});assert.equal(m5Registration(s,'db220-a'),'enrolled');assert.equal(get(s,instructor).enrollment.length,1);
});
test('draft content and files are private; publishing opens access only to a section member',()=>{
 let s=m5Seed(now);s=check(s,instructor,'module',{title:'Queues'});assert.equal(get(s,student).modules.length,1);
 s=check(s,instructor,'lesson',{moduleId:'1',title:'Try a queue',fileTitle:'Queue handout'});assert.equal(get(s,student).lessons.length,1);
 assert.throws(()=>m5OpenFile(s,student,s.lessons[1].fileId),/notFound/);assert.throws(()=>m5OpenFile(s,affairs,'demo-handout'),/notFound/);
 s=check(s,instructor,'publishLesson',{id:s.lessons[1].id});assert.equal(get(s,student).lessons.length,2);
 assert.equal(m5OpenFile(s,student,s.lessons[1].fileId).title,'Queue handout');
 s=check(s,student,'registration',{id:m5Pilot,action:'drop'});s=check(s,affairs,'approveRegistration',{id:s.membershipRequests[0].id});assert.throws(()=>m5OpenFile(s,student,'demo-handout'),/notFound/);
});
test('assignment deadline, immutable receipt, grade calculation and staged grade release',()=>{
 let s=m5Seed(now);s=check(s,instructor,'setAssignment',{title:'Practice title',instructions:'Practice instructions',rubric:'Item one\nItem two',due:new Date(now+86400000).toISOString()});assert.equal(get(s,student).assignment.title[0],'Practice title');assert.equal(get(s,student).assignment.rubric.length,2);const late=Date.parse(s.assignment.due)+1;assert.throws(()=>check(s,student,'submit',{body:'A'},late),/closed/);
 s=check(s,student,'submit',{body:'The pop operation returns B.'});const receipt=s.attempt.id;
 assert.throws(()=>check(s,student,'submit',{body:'A'}),/submitted/);assert.throws(()=>check(s,instructor,'grade',{score:11,feedback:'Wrong'}),/score/);
 s=check(s,instructor,'grade',{score:8,feedback:'Add trace'});assert.equal(get(s,student).attempt.grade,undefined);assert.throws(()=>check(s,affairs,'publishGrade'),/state/);
 s=check(s,instructor,'requestGrade');assert.equal(get(s,student).attempt.feedback,undefined);s=check(s,affairs,'publishGrade');assert.equal(get(s,student).attempt.grade,8);assert.equal(get(s,student).attempt.id,receipt);assert.equal(get(s,affairs).attempt.body,undefined);
});
test('online quiz holds answers, has an explicit schedule and scores by bank',()=>{
 const seed=m5Seed(now);let s=seed;assert.equal(get(s,student).quiz.questions[0].correct,undefined);
 assert.throws(()=>check(s,student,'quizSave',{answers:{stack:1}},Date.parse(s.quiz.open)-1),/closed/);
 s=check(s,student,'quizSave',{answers:{stack:1}});assert.equal(s.quizAttempt.answers.stack,1);
 assert.throws(()=>check(s,student,'quizSubmit'),/quizIncomplete/);s=check(s,student,'quizSave',{answers:{queue:2}});
 s=check(s,student,'quizSubmit');assert.equal(s.quizAttempt.score,1);assert.notEqual(s.events[0].at,s.quiz.close);assert.throws(()=>check(s,student,'quizSubmit'),/submitted/);
});
test('community moderation and service routes do not leak private scope',()=>{
 let s=m5Seed(now);s=check(s,student,'ask',{title:'Queue group',kind:'group',body:'Sample only'});assert.equal(get(s,affairs).threads.length,0);
 s=check(s,instructor,'moderate',{id:'1',status:'visible',answer:'FIFO'});assert.equal(get(s,student).threads.at(-1).answer,'FIFO');
 s=check(s,student,'service',{kind:'appeal',body:'Practice appeal'});assert.equal(get(s,instructor).requests.length,0);
 s=check(s,affairs,'respondService',{id:'3',reply:'Practice reply'});assert.equal(get(s,student).requests[0].status,'answered');
});
test('graduation delay propagates, Arabic search normalizes diacritics, unsupported questions refuse',()=>{
 assert.equal(m5Plan('').at(-1).term,3);assert.equal(m5Plan('CS 201').at(-1).term,4);
 assert.equal(m5Lookup('كَيْفَ يعمل المكدّس؟').length,1);assert.equal(m5Lookup('كيف يعمل مكدّس؟')[0].id,'m5');
 assert.equal(m5Lookup('Is this linear?')[0].id,'m6');assert.equal(m5Lookup('What is my grade for stack?').length,0);assert.equal(m5Lookup('fictional unsupported question').length,0);
});
test('original portal maths, term grades and Riyadh calendar boundaries',()=>{
 const raw=readFileSync(new URL('../src/portal-ui.js',import.meta.url),'utf8');
 const day=raw.slice(raw.indexOf('const masarTimeZone'),raw.indexOf('function masarExamLabel'));
 const c=vm.runInNewContext(readFileSync(new URL('../src/student-fixtures.js',import.meta.url),'utf8')+'\n'+day+`;({get:masarGetData, day:masarDaysUntil, valid:date=>masarCalendarDay(new Date(date)).toISOString(),letter:cf,offset:masarOffset})`,{Intl,Date});
 const records=c.get('s1',{});const cs=records.courses.find(x=>x.id==='cs201');assert.equal(cs.progress,Math.round(100*cs.done.length/cs.lessons.length));
 assert.equal(cs.grade.parts.at(-1).status,'notPosted');assert.equal(cs.grade.letter,'—');assert.equal(cs.grade.total,cs.grade.parts.reduce((total,x)=>total+(x.score||0),0));
 assert.equal(c.letter(90),'A');assert.equal(c.letter(89),'B+');assert.equal(c.offset('09:55',15),'10:10');assert.equal(c.valid('2026-12-20T21:01:00Z'),'2026-12-21T00:00:00.000Z');
});
