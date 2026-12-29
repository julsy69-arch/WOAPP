// Run: node v058-test.js (from the tests folder). 0.5.58 (web app only): daily list ranges and full list, import history in Settings, one file box (Google Drive sheets), link box removed.
const load=require('./load-app.js');
const R=[],ok=(n,c,d)=>R.push({name:n,pass:!!c,detail:c?undefined:String(d).slice(0,500)});
const KEY='workout-platform-05-t14';
const clock={t:new Date(2026,11,29,10,0).getTime()};
function mkDate(){const RD=Date;return class D extends RD{constructor(...a){a.length?super(...a):super(clock.t)}static now(){return clock.t}}}
function mk(seed,extra){const B=load(Object.assign({__prod:true,Date:mkDate()},extra||{},seed?{__seed:{[KEY]:JSON.stringify(seed)}}:{})),dirty={},oel=B.el,oclick=B.click;
 B.el=sel=>{const e=oel(sel);return new Proxy(e,{set(t,k,v){t[k]=v;if(k==='value')dirty[sel]=v;return true}})};
 B.click=a=>{const m=B.main()||'',re=/<input[^>]*?id="([^"]+)"[^>]*?value="([^"]*)"/g;let x;
  while((x=re.exec(m))){const sel='#'+x[1];oel(sel).value=(sel in dirty)?dirty[sel]:x[2].replace(/&amp;/g,'&')}
  Object.keys(dirty).forEach(k=>{oel(k).value=dirty[k]});oclick(a);Object.keys(dirty).forEach(k=>delete dirty[k])};
 return B}
const S=A=>JSON.parse(A.store[KEY]);
const key=n=>{const d=new Date(2026,11,29);d.setDate(d.getDate()-n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function base(){const b=S(mk());b.body={log:[],weeks:{},stepsOn:true,stepTarget:8000};
 for(let n=0;n<45;n++)b.body.log.push({d:key(n),w:180+n/10,steps:5000+n,target:8000});b.body.log.sort((a,b)=>a.d<b.d?-1:1);return b}
const rows=B=>(B.main().match(/<tr><td>/g)||[]).length;
// ---- daily list
{const B=mk(base());B.click({r:'history'});B.click({a:'hview',v:'body'});
 ok('the daily list has 7, 14 and 30 day buttons like the graph buttons',/data-a="bwdays" data-n="7"/.test(B.main())&&/data-a="bwdays" data-n="14"/.test(B.main())&&/data-a="bwdays" data-n="30"/.test(B.main()));
 ok('30 days is selected to start with',/data-n="30" class="sel"/.test(B.main()));
 const dailyRows=()=>{const m=B.main(),i=m.indexOf('<h3>Daily list</h3>'),j=m.indexOf('<h3>Steps</h3>');return (m.slice(i,j).match(/<tr><td>/g)||[]).length};
 ok('30 days shows 30 entries',dailyRows()===30,dailyRows());
 B.click({a:'bwdays',n:'7'});ok('7 days shows 7 entries and selects the button',dailyRows()===7&&/data-n="7" class="sel"/.test(B.main()),dailyRows());
 B.click({a:'bwdays',n:'14'});ok('14 days shows 14 entries',dailyRows()===14);
 ok('there is a button for the full list',/data-a="hview" data-v="bwfull">Open the full list \(45 days\)/.test(B.main()),B.main().slice(-1500));
 B.click({a:'hview',v:'bwfull'});const m=B.main();
 ok('the full list opens on its own card with all 45 days',/Full daily list/.test(m)&&(m.match(/<tr><td>/g)||[]).length===45,(m.match(/<tr><td>/g)||[]).length);
 ok('the full list has a back button to Body weight and steps',/data-a="hview" data-v="body">&larr; Body weight and steps/.test(m));
 B.click({a:'bwmode'});B.click({a:'bwpick',d:key(40)});
 ok('days can be edited from the full list',/class="modal"/.test(B.main()),B.main().slice(0,200));
 B.click({a:'bwmcancel'});B.click({a:'bwmode'});
 B.win.__wpBack();ok('the phone back button returns from the full list to Body weight and steps',/<h3>Daily list<\/h3>/.test(B.main()));
 B.win.__wpBack();ok('and back again to the History menu',/Lifetime totals/.test(B.main()));}
{const b=base();b.body.log=b.body.log.filter(x=>x.d<key(10));const B=mk(b);B.click({r:'history'});B.click({a:'hview',v:'body'});B.click({a:'bwdays',n:'7'});
 ok('a range with no entries says so',/Nothing recorded in the last 7 days/.test(B.main()));}
// ---- import history in Settings
{const B=mk(base());B.click({r:'settings'});B.click({a:'setsub',s:'backup'});
 ok('Settings > Backup, restore, import and export has Import history from Excel',/Backup, restore, import and export/.test(B.main())&&/data-a="gohimp">Import history from Excel/.test(B.main()));
 B.click({a:'gohimp'});ok('the button opens the history import screen',/id="histfile"/.test(B.main()));
 B.click({a:'hview',v:'menu'});ok('the History menu no longer has a second import button',!/data-v="himp"/.test(B.main()));
 const B2=mk(base());B2.click({r:'settings'});ok('the Settings list names the new section',/Backup, restore, import and export<\/button>/.test(B2.main()),B2.main().slice(-1200));}
{const b=base();b.history=[{id:'imp1',date:'2026-12-01',startedAt:new Date(2026,11,1,12).getTime(),imported:true,dayId:'d1',title:'Imported',notes:{},skipped:{},resets:[],sets:[{t:1,exId:'Barbell_Bench_Press_-_Medium_Grip',kind:'work',setNo:1,weight:100,reps:5,u:'lb',lk:'x'}]}];
 const B=mk(b);const f=B.WP.exportBackup(S(B),Date.now());const back=B.WP.parseBackup(f);
 ok('imported workouts are carried in the backup file and restore from it',back.history.length===1&&back.history[0].imported===true&&back.history[0].id==='imp1');}
// ---- one file box
{const B=mk(base());B.click({r:'plan'});B.click({a:'plansub',s:'load'});B.click({a:'plansub',s:'import'});const m=B.main();
 ok('the import page has one file box and no link box',/id="xlsfile"/.test(m)&&!/id="gsurl"/.test(m)&&!/Google Sheets link/.test(m));
 ok('the file box lets Google Sheets in Drive be picked',/id="xlsfile" accept="[^"]*application\/vnd\.google-apps\.spreadsheet/.test(m));
 B.click({r:'settings'});B.click({a:'setsub',s:'backup'});B.click({a:'gohimp'});
 ok('the history import box allows Google Sheets too',/id="histfile" accept="[^"]*application\/vnd\.google-apps\.spreadsheet/.test(B.main()));}
const fs=require('fs'),path=require('path');
const tick=()=>new Promise(r=>setImmediate(r));
async function pick(f){const B=mk(base(),{TextEncoder});B.click({r:'plan'});B.click({a:'plansub',s:'load'});B.click({a:'plansub',s:'import'});B.change({id:'xlsfile',files:[f]});for(let i=0;i<8;i++)await tick();for(let i=0;i<40&&/<b>Reading\.\.\.<\/b>/.test(B.main());i++)await new Promise(r=>setTimeout(r,50));return B}
async function main(){
 {const csv='Exercise,Sets,Reps\nBench Press,3,8\nSquat,3,5\n';
  const B=await pick({name:'My Plan',text:async()=>csv,arrayBuffer:async()=>new TextEncoder().encode(csv).buffer});
  ok('a file with no extension that holds CSV text is read (Drive hands over files this way)',/My Plan<\/b>: 1 workout/.test(B.main()),B.main().slice(B.main().indexOf('My Plan')-20,B.main().indexOf('My Plan')+300));}
 {const buf=fs.readFileSync(path.join(__dirname,'data','sheets','layout_sheets.xlsx'));const ab=buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength);
  const B=await pick({name:'Workout plan',text:async()=>'',arrayBuffer:async()=>ab});
  ok('a file with no extension that holds an Excel workbook is read',/Workout plan<\/b>: \d+ workout/.test(B.main()),B.main().slice(B.main().indexOf('Workout plan')-20,B.main().indexOf('Workout plan')+300));}
 {const B=await pick({name:'Plan.gsheet',text:async()=>'{}',arrayBuffer:async()=>new ArrayBuffer(2)});
  ok('a Drive shortcut file still gets the shortcut message',/Google Drive shortcut/.test(B.main()));}
 const passed=R.filter(x=>x.pass).length;
 console.log(JSON.stringify({passed,total:R.length,failed:R.filter(x=>!x.pass)},null,1));
}
main().catch(e=>console.log(JSON.stringify({passed:0,total:1,failed:[{name:'crash',detail:String(e&&e.stack||e)}]})));
