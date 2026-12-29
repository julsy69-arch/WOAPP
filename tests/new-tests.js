// Run: node new-tests.js (Node 18+, from the tests folder). Checks for 0.5.18 and 0.5.36 changes. Simulated page, not a phone.
const load=require('./load-app.js');
const R=[],ok=(n,c,d)=>R.push({name:n,pass:!!c,detail:c?undefined:String(d).slice(0,400)});
const KEY='workout-platform-05-t14',now=Date.now();
// ---- preloaded plans ----
const WP0=load().WP;
const A=load({__seed:{[KEY]:JSON.stringify(Object.assign(WP0.newState(Date.now()),{personalV:2,testPurgedV:1}))}}),{WP,main,click}=A;
const s0=JSON.parse(A.store[KEY]||'null');
ok('a first start saves 21 preloaded stored plans',s0&&s0.storedPlans.length===21&&s0.preloadV===1,s0&&s0.storedPlans.length);
const by={};s0.storedPlans.forEach(p=>{(by[p.style]=by[p.style]||[]).push(p.weeks[0].week.filter(Boolean).length)});
ok('three plans per style, with 3, 4 and 5 days a week',['hypertrophy','bodybuilding','strength','powerlifting','powerbuilding','endurance','weightloss'].every(k=>by[k]&&by[k].slice().sort().join()==='3,4,5'),JSON.stringify(by));
ok('plan names are unique and say style and days',new Set(s0.storedPlans.map(p=>p.name)).size===21&&s0.storedPlans.every(p=>/-day /.test(p.name)));
ok('every exercise exists, sets are 1 to 10, reps are 1 to 100',s0.storedPlans.every(p=>p.weeks[0].days.every(d=>d.items.length>=4&&d.items.every(i=>WP.exById(i.exId)&&i.sets>=1&&i.sets<=10&&i.reps>=1&&(!i.maxReps||i.maxReps>=i.reps)&&i.reps<=100))));
const WL=[/\b(clean|snatch|jerk|push press|kipping|muscle up)\b/,/\b(jump|hop|hops|bound|leap|plyo|skip|skipping|depth|rocket|frog|box skip|knee tuck)\b/,/\b(atlas|stone|stones|log lift|keg|yoke|tire|car deadlift|car drivers|axle|circus|conan|sandbag|rickshaw|wheel|sled|prowler|drag)\b/];
ok('weight loss plans use no excluded exercises',s0.storedPlans.filter(p=>p.style==='weightloss').every(p=>p.weeks[0].days.every(d=>d.items.every(i=>!WL.some(r=>r.test(WP.exById(i.exId).name.toLowerCase()))))));
ok('strength style days start with a warm-up flag on the heavy lift, hypertrophy days do not',s0.storedPlans.find(p=>p.style==='strength').weeks[0].days[0].items[0].warmup===true&&s0.storedPlans.find(p=>p.style==='hypertrophy').weeks[0].days[0].items.every(i=>!i.warmup));
ok('items carry a target RIR from the style',s0.storedPlans[0].weeks[0].days[0].items.every(i=>Array.isArray(i.rir)));
const w5=s0.storedPlans.find(p=>/5-day/.test(p.name)&&p.style==='bodybuilding').weeks[0];
ok('a 5-day plan is spread Monday to Friday',[1,2,3,4,5].every(i=>w5.week[i])&&!w5.week[0]&&!w5.week[6]);
const A2=load({__seed:{[KEY]:A.store[KEY]}});
ok('starting again does not add them twice',JSON.parse(A2.store[KEY]).storedPlans.length===21);
const s1=JSON.parse(A.store[KEY]);s1.storedPlans=s1.storedPlans.slice(3);
const A3=load({__seed:{[KEY]:JSON.stringify(s1)}});
ok('a plan you deleted does not come back',JSON.parse(A3.store[KEY]).storedPlans.length===18);
const old=Object.assign(WP.newState(now),{personalV:2,testPurgedV:1});const A4=load({__seed:{[KEY]:JSON.stringify(old)}});
ok('existing data without the flag gets the plans added once, nothing else changed',JSON.parse(A4.store[KEY]).storedPlans.length===21&&JSON.parse(A4.store[KEY]).plan.style===old.plan.style);
A.click({r:'plan'});
ok('plan screen still renders with the new data',main().length>200);
// ---- excel card on screen ----
A.click({a:'plansub',s:'load'});A.click({a:'plansub',s:'import'});
const im=main();
ok('the import page has the Excel or CSV card with an .xlsx and .csv file chooser',/id="xlsfile"/.test(im)&&/\.xlsx/.test(im)&&/Read an Excel or CSV sheet/.test(im)&&/id="pdffile"/.test(im),im.slice(0,200));
// ---- 0.5.18 items ----
const st0=WP.newState(now),mp=id=>WP.mapFor(st0,id);
ok('lat pulldown, hip thrust and split squat are approved with the 2026-12-02 note',['Wide-Grip_Lat_Pulldown','Barbell_Hip_Thrust','Split_Squats'].every(id=>mp(id)&&!mp(id).variant&&mp(id).reviewedBy==='User approved 2026-12-02')&&mp('Split_Squats').primary.join()==='quadriceps,glutes');
ok('no map is provisional any more',['V-Bar_Pulldown','Barbell_Lunge','Pullups','Straight-Arm_Pulldown'].every(id=>mp(id).variant===false));
ok('the five Nov 30 mappings use the master keys',[['custom-isolator-leg-extension','isolator_leg_extension'],['custom-isolator-prone-leg-curl','isolator_prone_leg_curl'],['custom-standing-hip-abduction','standing_hip_abduction'],['custom-lying-hip-abduction','lying_hip_abduction'],['custom-tibialis-raise','tibialis_raise']].every(([id,k])=>mp(id)&&mp(id).key===k&&!mp(id).variant&&!mp(id).explicit));
const de=WP.defaultEquipment('Overhead Press',[],'hypertrophy');
ok('aliases find existing exercises and add none',de.status==='ok'&&/alias/.test(de.reason)&&WP.LIBRARY.filter(e=>!e.mobKind).length===907,WP.LIBRARY.length);
const mk=(rows,prog)=>({schema:'workout-draft/1',source_file:'t.pdf',program:prog||{},workouts:[{label:'Day 1',exercises:rows}]});
const row=(n,sets,reps)=>({name_as_written:n,kind:'exercise',raw_row:n,sets:sets,reps:reps,flags:[]});
ok('no sets or reps and no style: refused',!!WP.importReview(st0,mk([row('Bench Press',null,null)],{})).refused);
function fresh(){const s=WP.newState(now);s.gear.locations.find(l=>l.id==='home').items=[];return s}
const st1=fresh(),day=st1.plan.days.find(d=>d.items.length>=3),miss=WP.equipmentCheck(st1,day.id,'home'),orig=JSON.stringify(day.items.map(i=>i.exId));
ok('equipment check finds missing exercises and offers alternatives',miss.length>0&&miss.every(x=>x.options.every(o=>o.status==='available'||o.status==='unconfirmed')));
const picks={};miss.forEach(x=>{const o=x.options.find(o=>o.status==='available');picks[x.ii]=o?o.id:'skip'});
WP.startSession(st1,day.id,now,'home');WP.applyStartReplacements(st1,picks);WP.endSession(st1,now+60000);
ok('the saved plan is restored when the workout ends',JSON.stringify(st1.plan.days.find(d=>d.id===day.id).items.map(i=>i.exId))===orig);
const seed=fresh();seed.gear.active='home';seed.personalV=2;seed.testPurgedV=1;
const U=load({__seed:{[KEY]:JSON.stringify(seed)}});U.click({r:'now'});
const ids=[...U.main().matchAll(/data-a="start" data-id="([^"]+)"/g)].map(x=>x[1]);let saw=false,started=false;
for(const id of ids){const V=load({__seed:{[KEY]:JSON.stringify(seed)}});V.click({r:'now'});V.click({a:'start',id});let mm=V.main();if(/Equipment check/.test(mm)){saw=true;[...new Set([...mm.matchAll(/data-k="(\d+)"/g)].map(x=>x[1]))].forEach(k=>V.click({a:'sskip',k}));V.click({a:'sgo'});V.click({a:'mobskip',k:'warm'});started=/Exercise \d+ of/.test(V.main());if(started)break}}
ok('on screen: the equipment check appears, and after choosing the workout starts',saw&&started);
U.click({r:'settings'});ok('settings has the missing-equipment option with ask as default',/id="missgear"/.test(U.main())&&/value="ask" selected/.test(U.main()));
const ui=A.blocks[1],a0=ui.indexOf('function reportFileName'),b0=ui.indexOf('async function exportMasterJpeg');
const rfn=new Function(ui.slice(a0,b0)+';return reportFileName')();
ok('Jpeg report file names',rfn('2026-11-16',1,1)==='Exercise Report 11.16.26.jpg'&&rfn('2026-11-16',2,3)==='Exercise Report 11.16.26 page 2.jpg');
A.click({r:'reports'});A.click({a:'loadtd'});A.click({a:'sampleaudit'});A.click({r:'history'});A.click({a:'hview',v:'rep'});
const key=Object.keys(A.store).find(k=>/workout/i.test(k)),days=JSON.parse(A.store[key]).history.filter(s=>s.testDay);
let rid=null,bid=null;for(const s of days){const pf=WP.reportPreflight(JSON.parse(A.store[key]),s.id);if(pf.ready&&!rid)rid=s.id;if(!pf.ready&&!bid)bid=s.id}
A.click({a:'rpick',id:rid});const m1=main();let m2='';if(bid){A.click({a:'rpick',id:bid});m2=main()}
ok('Export Jpeg Report button is enabled on a ready day (and, if any day is still blocked, disabled with a reason)',!!rid&&/data-a="gmaster" >Export Jpeg Report/.test(m1)&&(!bid||(/data-a="gmaster" disabled>Export Jpeg Report/.test(m2)&&/works once the checks above pass/.test(m2))));
const f=R.filter(x=>!x.pass);
console.log(JSON.stringify({passed:R.length-f.length,total:R.length,failed:f,names:R.map(x=>x.name)},null,1));process.exit(f.length?1:0);
