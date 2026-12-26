import {chromium,webkit} from 'playwright';import {expect} from '@playwright/test';import assert from 'node:assert/strict';import {mkdir} from 'node:fs/promises';import {fileURLToPath,pathToFileURL} from 'node:url';import {join} from 'node:path';import {makePracticeServer} from '../server.mjs';
const proof=process.env.MASAR_PROOF; if(proof)await mkdir(proof,{recursive:true});
const srv=makePracticeServer();await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));const base=`http://127.0.0.1:${srv.address().port}`;
const browser=process.env.MASAR_ENGINE==='webkit'?await webkit.launch():await chromium.launch({channel:process.env.MASAR_CHROME||'chrome',args:['--no-sandbox']});
const errors=[];
async function page(viewport){const ctx=await browser.newContext({viewport});const p=await ctx.newPage();p.setDefaultTimeout(7000);p.on('pageerror',e=>errors.push(String(e)));return p;}
const visible=async(p,text)=>expect(p.getByText(text,{exact:true}).first()).toBeVisible();
const button=(p,text)=>p.getByRole('button',{name:text,exact:true});
const field=(p,text)=>p.getByLabel(text,{exact:true});
const link=(p,text)=>p.getByRole('link',{name:text,exact:true});
const noOverflow=async(p)=>assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),true,`Overflow on ${p.url()} at ${p.viewportSize().width}`);
const shot=async(p,name,selector)=>{if(!proof)return;if(selector){const top=await selector.evaluate(el=>el.getBoundingClientRect().top+scrollY);await p.evaluate(y=>window.scrollTo({top:Math.max(0,y-(document.querySelector('header')?.offsetHeight||0)-14),behavior:'instant'}),top);}else await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(160);await p.screenshot({path:join(proof,name+'.png'),animations:'disabled'});};
async function route(p,s){await p.evaluate(path=>location.hash=path,s);}
async function langEn(p){await button(p,'تغيير اللغة').click();await expect(p.locator('html')).toHaveAttribute('dir','ltr');}
try{
 const p=await page({width:1280,height:930});
 await p.goto(`${base}/?demo=1#/lab`);await visible(p,'بيانات تجريبية');await noOverflow(p);await shot(p,'01-portal-lab-desktop');await langEn(p);
 await link(p,'Start the journey').click();await visible(p,'Practice session and roles');
 await button(p,'Student').click();await visible(p,'Shared semester record');await button(p,'Open section file').click();await visible(p,'Stack practice handout');
 await shot(p,'02-hosted-session-and-shared-data');
 await field(p,'Attempt text').fill('Sample: A, then A and B, then A. Pop returns B.');await button(p,'Submit one attempt').click();await visible(p,'Submission receipt');
 await shot(p,'03-assignment-rubric-and-receipt',p.getByRole('heading',{name:'Stack trace assignment'}));
 await field(p,'Newest').click();await visible(p,'Answer saved.');await p.reload();await expect(field(p,'Newest')).toBeChecked();await field(p,'The first item added leaves first').click();await visible(p,'Answer saved.');await button(p,'Finish and submit quiz').click();await expect(p.getByText(/Practice attempt submitted\. Result/)).toContainText('2 / 2');
 await shot(p,'04-quiz-window-and-result',p.getByRole('heading',{name:'Online practice quiz'}));
 await button(p,'Instructor').click();await visible(p,'Instructor: content and drafts');
 await field(p,'Module name').fill('Queue demo');await button(p,'Add draft module').click();await visible(p,'Queue demo');
 await field(p,'Module').selectOption({label:'Queue demo'});await field(p,'Lesson name').fill('Queue worksheet');await field(p,'Sample file title (optional)').fill('Queue worksheet sample');await button(p,'Save lesson as draft').click();await visible(p,'Queue worksheet');
 await shot(p,'05-instructor-module-and-lesson-draft',p.getByRole('heading',{name:'Instructor: content and drafts'}));
 await button(p,'Publish lesson and module').click();await visible(p,'Published');
 await field(p,'Score out of 10').fill('8');await field(p,'Feedback').fill('Sample feedback: include the stack top in your answer.');await button(p,'Save grade draft').click();await button(p,'Send to student affairs for approval').click();await visible(p,'Awaiting approval');
 await shot(p,'06-instructor-grade-staged',p.getByRole('heading',{name:'Manage assignment and submissions'}));
 await button(p,'Student').click();await visible(p,'Submission receipt');await expect(p.getByText('Sample feedback: include the stack top in your answer.',{exact:false})).toHaveCount(0);await visible(p,'Queue worksheet');
 await button(p,'Student affairs').click();await button(p,'Approve and publish practice grade').click();await visible(p,'Published');
 await shot(p,'07-affairs-grade-and-audit',p.getByRole('heading',{name:'Grade approval and reports'}));
 await field(p,'Practice term name').fill('Demo fall term');await button(p,'Update term name').click();await visible(p,'Demo fall term');
 await field(p,'Notice text').fill('Sample: check the study plan');await button(p,'Publish practice notice').click();await visible(p,'Sample: check the study plan');
 await shot(p,'08-affairs-term-and-timetable',p.getByRole('heading',{name:'Student affairs: term and timetable'}));
 await button(p,'Student').click();await visible(p,'Demo fall term');await expect(p.getByText(/Grade and feedback/)).toContainText('8 / 10');
 await link(p,'Services and registration').click();await visible(p,'Schedule conflict');await visible(p,'Prerequisite missing');await button(p,'Request add').click();await visible(p,'Pending');
 await shot(p,'09-registration-conflict-and-prerequisite',p.getByRole('heading',{name:'Registration, add and drop'}));
 await field(p,'Request text (sample data only)').fill('Sample advising message');await field(p,'Request type').selectOption('message');await button(p,'Create practice request').click();await visible(p,'Sample advising message');
 await button(p,'Request practice appointment').click();await visible(p,'Advising appointment');await field(p,'Support issue').fill('Sample: cannot open notes');await button(p,'Create practice ticket').click();await visible(p,'Sample: cannot open notes');
 await shot(p,'10-support-and-advising',p.getByRole('heading',{name:'Academic advising'}));
 await button(p,'Student affairs').click();await button(p,'Approve request').click();await visible(p,'Approved');await field(p,'Reply').first().fill('Sample: bring the demo plan');await button(p,'Save practice reply').first().click();
 await button(p,'Student').click();await expect(p.getByText(/Practice reply: Sample: bring the demo plan/)).toBeVisible();
 await link(p,'Course community').click();await field(p,'Type').selectOption('group');await field(p,'Post title').fill('Sample queue group');await field(p,'Post text').fill('A study group on FIFO.');await button(p,'Send for review').click();await visible(p,'Pending');
 await button(p,'Instructor').click();let post=p.locator('.m5-list li').filter({hasText:'Sample queue group'});await post.getByLabel('Instructor answer (optional)').fill('Use FIFO as the example.');await post.getByRole('button',{name:'Save moderation'}).click();
 await button(p,'Student').click();await field(p,'Search questions and instructor answers').fill('Use FIFO');await visible(p,'Sample queue group');await shot(p,'11-community-moderated-and-searchable',p.getByRole('heading',{name:'Questions and study groups: CS 201 section A'}));
 await link(p,'Graduation planner').click();await expect(p.getByText(/Relative term to finish/)).toContainText('4');await field(p,'Delay a sample course by one term').selectOption('CS 201');await expect(p.getByText(/Relative term to finish/)).toContainText('5');await shot(p,'12-planner-prerequisite-simulation',p.getByRole('heading',{name:'Prerequisite map and term simulation'}));
 await link(p,'My preferences').click();await field(p,'Appearance').selectOption('dark');await field(p,'Reading size').selectOption('125');await expect(p.locator('html')).toHaveAttribute('data-masar-theme','dark');await field(p,'Private tab note').fill('Sample note');await button(p,'Add to favorites').click();await field(p,'Target total completed lessons in this demo').selectOption('15');await noOverflow(p);
 await shot(p,'13-personal-dark-font-and-notes',p.getByRole('heading',{name:'Display and reading'}));
 await field(p,'Notification channel').selectOption('email');await button(p,'Test selected channel').click();await expect(p.getByText(/No email was sent/)).toBeVisible();
 await field(p,'Notification channel').selectOption('device');await field(p,'Device notification frequency limit').selectOption('weekly');await field(p,'Mute notifications').check();await button(p,'Test selected channel').click();await visible(p,'Notifications are muted or off.');await shot(p,'14-notification-preference-and-mute',p.getByRole('heading',{name:'Notifications outside the portal'}));
 await field(p,'Appearance').selectOption('light');await field(p,'Reading size').selectOption('100');
 await link(p,'Course assistant').click();await field(p,'Your question (try: How does a stack work?)').fill('How does a stack work?');await button(p,'Search practice sources').click();await visible(p,'Excerpt from sample material');await expect(p.getByRole('link',{name:/Source: Worksheet/})).toBeVisible();await shot(p,'15-assistant-source-and-progress',p.getByRole('heading',{name:'Search course excerpts'}));
 await field(p,'Your question (try: How does a stack work?)').fill('What grade will I get on stack?');await button(p,'Search practice sources').click();await visible(p,'I don’t have a source to answer this here.');
 await link(p,'Installation and connectivity').click();await p.evaluate(()=>navigator.serviceWorker.ready);await p.reload();await visible(p,'Public materials only');
 const cached=await p.evaluate(async()=>{const names=await caches.keys();const cache=await caches.open(names.find(x=>x.startsWith('masar-v5-public-')));return (await cache.keys()).map(x=>new URL(x.url).pathname).sort();});
 assert.deepEqual(cached,['/icon-192.png','/icon-512.png','/offline.html']);await shot(p,'16-pwa-status-and-safe-storage',p.getByRole('heading',{name:'Installable build and weak-connection support'}));
 await p.context().setOffline(true);await p.goto(`${base}/?demo=1&offline-check=1#/grades`);await expect(p.getByRole('heading',{name:'Public offline reading'})).toBeVisible();await expect(p.locator('body')).not.toContainText('Partial grades');await shot(p,'17-offline-public-fallback');await p.context().setOffline(false);
 const file=pathToFileURL(fileURLToPath(new URL('../dist/masar-campus-v5.html',import.meta.url))).href;
 const bare=await page({width:390,height:844});await bare.goto(file);await expect(bare.locator('#root')).toContainText('مسار');
 const entry=bare.getByRole('button').filter({hasText:'سارة الحربي'}).first();await entry.click();await expect(bare.locator('#masar-main')).toBeVisible();await bare.context().close();
 for(const width of [320,390,768,1280]){
  const mobile=await page({width,height:width<700?844:950});await mobile.goto(`${file}?demo=1#/lab/workflow`);await visible(mobile,'جلسة وأدوار تدريبية');await expect(mobile.locator('html')).toHaveAttribute('dir','rtl');
  for(const tab of ['workflow','services','community','plan','personal','offline','assistant/cs201']){await route(mobile,`/lab/${tab}`);await expect(mobile.locator('.m5-hero h2')).toBeVisible();await noOverflow(mobile);}
  await route(mobile,'/lab/assistant/cs201');await field(mobile,'سؤالك (جرّب: كيف يعمل المكدّس؟)').fill('كيف يعمل المكدّس؟');await button(mobile,'ابحث في المصادر التجريبية').click();await visible(mobile,'مقتطف من عينة المقرر');
  if(width===390)await shot(mobile,'18-arabic-mobile-assistant',mobile.getByRole('heading',{name:'ابحث في مقتطفات المقرر'}));
  await route(mobile,'/lab/personal');await field(mobile,'المظهر').selectOption('dark');await field(mobile,'حجم القراءة').selectOption('125');await noOverflow(mobile);
  if(width===320)await shot(mobile,'19-arabic-dark-320px',mobile.getByRole('heading',{name:'العرض والقراءة'}));
  await field(mobile,'المظهر').selectOption('light');await field(mobile,'حجم القراءة').selectOption('100');
  for(const view of ['dashboard','courses','exams','grades','schedule','announcements','profile']){await route(mobile,`/${view}`);await expect(mobile.locator('#masar-main')).toBeVisible();await expect(mobile.locator('.m5-hero')).toHaveCount(0);await noOverflow(mobile);}
  await route(mobile,'/courses/cs201/lesson/l3');await expect(mobile.getByRole('dialog')).toBeVisible();await expect(mobile.locator('video')).toHaveAttribute('preload','none');
  await mobile.context().close();
 }
 if(process.env.MASAR_ENGINE!=='webkit'){
  const slow=await page({width:390,height:844});const session=await slow.context().newCDPSession(slow);await session.send('Network.enable');await session.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200000,uploadThroughput:93750,connectionType:'cellular3g'});
  const video=[];slow.on('request',r=>{if(r.url().endsWith('.mp4'))video.push(r.url());});const start=Date.now();await slow.goto(`${base}/?demo=1#/courses/cs201/lesson/l3`,{waitUntil:'domcontentloaded',timeout:30000});await expect(slow.locator('video')).toBeVisible({timeout:20000});const time=Date.now()-start;
  assert.equal(video.length,0);await slow.locator('video').evaluate(v=>v.play());assert.equal(video.length,1);console.log(`Slow network (1.6 Mb/s, 150 ms): video UI ${time} ms; MP4 requested only after play.`);
 }
 assert.deepEqual(errors,[]);console.log(`Portal journey, 4 viewport widths, public-only offline fallback and desktop/mobile screenshots: passed (${process.env.MASAR_ENGINE||'Chrome'}).`);
}finally{await browser.close();await new Promise(ok=>srv.close(ok));}
