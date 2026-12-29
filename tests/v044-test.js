const load=require('./load-app.js'),fs=require('fs'),path=require('path');
const R=[],ok=(n,c,d)=>R.push({name:n,pass:!!c,detail:c?undefined:String(d).slice(0,500)});
const KEY='workout-platform-05-t14',S=A=>JSON.parse(A.store[KEY]);
const cleanFile=process.env.APP_FILE||path.join(__dirname,'..',fs.readdirSync(path.join(__dirname,'..')).filter(f=>/^(workout-platform-05\d\d|index)\.html$/.test(f)).sort().pop());
const html=fs.readFileSync(cleanFile,'utf8');
const C=load({__prod:true});const s0=S(C);
ok('fresh clean build has no workout history',Array.isArray(s0.history)&&s0.history.length===0,s0.history&&s0.history.length);
ok('fresh clean build has no personal 12-week plan',!(s0.storedPlans||[]).some(p=>p&&(p.source==='personal'||/Combined Master/.test(p.name||''))),JSON.stringify((s0.storedPlans||[]).map(p=>p.name)));
ok('fresh clean build has no personal flag or last-time weights',!s0.personalV&&Object.keys(s0.last||{}).length===0,s0.personalV);
ok('fresh clean build has no personal equipment list',!Object.values((s0.gear&&s0.gear.items)||{}).some(i=>/Rogue|XMaster|Isolator|Pritchett/.test(i.name||'')),JSON.stringify(s0.gear&&s0.gear.items).slice(0,200));
const bad=['Rogue Westside','XMaster stainless','Bulletproof Isolator','Rogue Cerakote','"d":"2026-09-21"','user-directed lower-body-only deload','Actuals in Workout History'];
ok('the file contains none of the personal history, plan notes or equipment names',bad.every(b=>!html.includes(b)),bad.filter(b=>html.includes(b)).join(' | '));
ok('the built-in preloaded plans are still there',(s0.storedPlans||[]).some(p=>p.source==='preloaded'),(s0.storedPlans||[]).length);
const main=C.main();ok('the Now screen opens without an error',typeof main==='string'&&!/Could not load your data|loaded only in part/.test(main));
const src=process.env.PERSONAL_APP||path.join(__dirname,'..','personal-source','workout-platform-0543.html');
if(!fs.existsSync(src)){ok('SKIPPED backup move check: set PERSONAL_APP to a build that has your data',true)}
else{
 const P=load({__file:src,__prod:true});const ps=S(P);const bk=P.WP.exportBackup(ps,Date.now());
 const N=load({__prod:true});
 N.change({id:'file',type:'file',files:[{text:async()=>bk}]});
 setTimeout(()=>{
  const r=S(N);
  ok('source build really holds history and the plan',ps.history.length>0&&(ps.storedPlans||[]).some(p=>/Combined Master/.test(p.name||'')),ps.history.length);
  ok('restoring that backup into the clean build brings every workout across',r.history.length===ps.history.length,r.history.length+' vs '+ps.history.length);
  ok('the restored plan and equipment come across',(r.storedPlans||[]).some(p=>/Combined Master/.test(p.name||''))&&Object.keys(r.gear.items).length===Object.keys(ps.gear.items).length);
  ok('last-time weights come across',Object.keys(r.last||{}).length===Object.keys(ps.last||{}).length);
  const B=load({__prod:true,__seed:N.store});const rb=S(B);
  ok('after the reload nothing is added or duplicated',rb.history.length===ps.history.length&&(rb.storedPlans||[]).length===(ps.storedPlans||[]).length,rb.history.length);
  fin()},80)}
function fin(){const f=R.filter(x=>!x.pass);console.log(JSON.stringify({passed:R.length-f.length,total:R.length,failed:f},null,1))}
if(!fs.existsSync(src))fin();
