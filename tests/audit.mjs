import {chromium} from 'playwright';import {createRequire} from 'node:module';import {makePracticeServer} from '../server.mjs';
const require=createRequire(import.meta.url);const server=makePracticeServer();await new Promise(ok=>server.listen(0,'127.0.0.1',ok));const origin=`http://127.0.0.1:${server.address().port}`;const browser=await chromium.launch({channel:'chrome',args:['--no-sandbox']});
const findings=[];
try{
 for(const width of [390,1280]){
  const page=await browser.newPage({viewport:{width,height:850}});
  await page.goto(`${origin}/?demo=1#/lab/workflow`);await page.getByRole('button',{name:'الطالب',exact:true}).click();await page.getByRole('heading',{name:'سجل الفصل المشترك'}).waitFor();
  for(const screen of ['workflow','services','plan','community','personal','offline','assistant']){
   await page.evaluate(path=>location.hash='#/lab/'+path,screen);await page.locator(`.m5-nav a[href="#/lab/${screen}"][aria-current=page]`).waitFor();await page.waitForTimeout(130);
   await page.addScriptTag({path:require.resolve('axe-core')});
   await page.waitForTimeout(375);
   const result=await page.evaluate(async()=>await axe.run('.m5-lab',{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}}));
   if(result.violations.length)findings.push({width,screen,violations:result.violations.map(x=>({rule:x.id,impact:x.impact,nodes:x.nodes.map(y=>y.target)}))});
  }
  await page.getByRole('button',{name:'تغيير اللغة'}).click();await page.evaluate(()=>location.hash='#/lab/personal');await page.getByLabel('Appearance',{exact:true}).selectOption('dark');await page.getByLabel('Reading size',{exact:true}).selectOption('125');
  await page.waitForTimeout(375);
   const result=await page.evaluate(async()=>await axe.run('.m5-lab',{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}}));
  if(result.violations.length)findings.push({width,screen:'personal-dark-en',violations:result.violations.map(x=>({rule:x.id,impact:x.impact,nodes:x.nodes.map(y=>y.target)}))});
  await page.close();
 }
 console.log(JSON.stringify(findings,null,2));if(findings.length)process.exitCode=1;else console.log('16 scoped axe-core checks passed (new lab, selected WCAG 2.0–2.2 A/AA rules; not certification).');
}finally{await browser.close();await new Promise(ok=>server.close(ok));}
