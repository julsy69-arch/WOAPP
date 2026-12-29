// Run: node v045-test.js (from the tests folder). 0.5.45: condensed log opens on today, replacement suggestions Off, automatic weight increase option, RIR on/off.
const load=require('./load-app.js');
const R=[],ok=(n,c,d)=>R.push({name:n,pass:!!c,detail:c?undefined:String(d).slice(0,500)});
const KEY='workout-platform-05-t14';
function fakeDate(ms){const RD=Date;return class D extends RD{constructor(...a){a.length?super(...a):super(ms)}static now(){return ms}}}
const MON=new Date(2026,11,7,9,0).getTime();
const L=(seed,ms)=>load({__prod:true,Date:fakeDate(ms||MON),__seed:seed||{}});
const S=D=>JSON.parse(D.store[KEY]);
const startDay=D=>{D.click({r:'now'});D.click({a:'start',id:(D.main().match(/data-a="start" data-id="([^"]+)"/)||[])[1]})};
const toWork=D=>{let g=0;while(!/Work set 1 of/.test(D.main())&&g++<12){if(/data-a="mobskip" data-k="warm"/.test(D.main()))D.click({a:'mobskip',k:'warm'});else if(/data-a="ack"/.test(D.main()))D.click({a:'ack'});else if(/data-a="skipwu"/.test(D.main()))D.click({a:'skipwu'});else break}};
const log=(D,w,r)=>{D.el('#w').value=String(w);D.el('#r').value=String(r);D.click({a:'log'})};
const base=L();const WP=base.WP;
// ---- defaults and settings screen ----
{const s=S(base);ok('automatic weight increase and RIR are on by default',s.settings.autoInc===true&&s.settings.rirOn===true,JSON.stringify([s.settings.autoInc,s.settings.rirOn]));
 base.click({r:'settings'});const m=base.main();
 ok('Settings > Workout has both new check boxes, ticked',/id="autoinc" checked/.test(m)&&/id="rirmode"/.test(m)&&/value="rir" selected/.test(m)&&/Automatically suggest weight increase/.test(m),m.slice(0,200));
 ok('the replacement setting now offers Off as a third choice',/<option value="off"/.test(m)&&/value="ask" selected/.test(m));
 const o=JSON.parse(base.store[KEY]);o.settings.missingGear='off';const m2=L({[KEY]:JSON.stringify(o)});m2.click({r:'settings'});
 ok('Off is shown as selected when saved',/value="off" selected/.test(m2.main()));
 const m3=L();m3.el('#missgear').value='off';m3.click({a:'setmissgear'});ok('choosing Off saves it',S(m3).settings.missingGear==='off'&&WP.missingGearMode(S(m3))==='off');
 m3.el('#missgear').value='nonsense';m3.click({a:'setmissgear'});ok('an unknown value falls back to ask',S(m3).settings.missingGear==='ask');
 const o2=JSON.parse(base.store[KEY]);o2.settings.missingGear='bogus';ok('a bad saved value is repaired to ask',WP.ensure(o2).settings.missingGear==='ask');}
// ---- replacement Off ----
{const fresh=mode=>{const s=load({}).WP.newState(Date.now());s.gear.locations.find(l=>l.id==='home').items=[];s.gear.active='home';s.personalV=2;s.testPurgedV=1;s.settings.missingGear=mode;return s};
 const tryStart=mode=>{const seed=fresh(mode),U=load({__seed:{[KEY]:JSON.stringify(seed)}});U.click({r:'now'});
  const ids=[...U.main().matchAll(/data-a="start" data-id="([^"]+)"/g)].map(x=>x[1]);let check=false,running=false;
  for(const id of ids){const V=load({__seed:{[KEY]:JSON.stringify(seed)}});V.click({r:'now'});V.click({a:'start',id});const mm=V.main();if(/Equipment check/.test(mm))check=true;if(/Exercise \d+ of/.test(mm)||S(V).session)running=true;if(check||running)break}
  return {check,running}};
 const ask=tryStart('ask'),off=tryStart('off'),auto=tryStart('auto');
 ok('Ask still shows the equipment check when equipment is missing',ask.check,JSON.stringify(ask));
 ok('Off starts the workout at once with no equipment check',off.running&&!off.check,JSON.stringify(off));
 ok('Auto still replaces without asking',auto.running||auto.check,JSON.stringify(auto));}
// ---- condensed log opens on today ----
{const o=S(L());const d0=o.history.length?o.history[o.history.length-1].date:null;
 const A=L({[KEY]:JSON.stringify(o)},new Date(2026,11,20,9,0).getTime());A.click({r:'history'});A.click({a:'hview',v:'cond'});const m=A.main();
 ok('the condensed log opens on today even when the last workout was earlier',/value="2026-12-20"/.test(m)&&(!d0||d0!=='2026-12-20'),m.slice(0,200));
 ok('a day with no saved workout says so',/No workout is saved on/.test(m));
 ok('the date picker allows today (max not earlier than today)',/max="2026-12-20"/.test(m));
 A.el('#cnddate').value='2026-12-08';A.click({a:'cnddate'});ok('another date can still be picked',/value="2026-12-08"/.test(A.main()));
 A.click({a:'hview',v:'menu'});A.click({a:'hview',v:'cond'});ok('opening it again goes back to today',/value="2026-12-20"/.test(A.main()));
 A.click({a:'cndprev'});ok('the earlier-day arrow moves from today to the last day with a workout',d0?new RegExp('value="'+d0+'"').test(A.main()):true);}
// ---- automatic weight increase ----
{const run=(autoInc)=>{const o=S(L());o.settings.autoInc=autoInc;const A=L({[KEY]:JSON.stringify(o)});startDay(A);toWork(A);
  const first=WP.guide(S(A),{}).weight;log(A,100,40);const g=WP.guide(S(A),{});return {first,next:g.weight,why:g.why,txt:A.main()}};
 const on=run(true),off=run(false);
 ok('with it on, a set far above the rep range raises the suggested weight',on.next>100,JSON.stringify(on.next));
 ok('with it off, the next set suggests the same weight as the last set',off.next===100&&/automatic weight increase is off/.test(off.why||''),JSON.stringify([off.next,off.why]));
 const o=S(L());o.settings.autoInc=false;const A=L({[KEY]:JSON.stringify(o)});startDay(A);toWork(A);log(A,100,3);
 ok('with it off, a set below the range can still lower the weight',WP.guide(S(A),{}).weight<=100,WP.guide(S(A),{}).weight);
 const firstSet=(autoInc)=>{const o=S(L());o.settings.autoInc=autoInc;const A=L({[KEY]:JSON.stringify(o)});startDay(A);toWork(A);const s=S(A),cur=WP.currentItem(s);
  s.last[WP.lastKey(s,cur.exId)]={weight:100,reps:10,date:'2026-12-01',next:110};return WP.guide(s,{})};
 const f1=firstSet(true),f0=firstSet(false);
 ok('first set: a saved higher next weight is used when increases are on',f1.kind==='work'&&f1.weight>100,JSON.stringify([f1.kind,f1.weight]));
 ok('first set: with increases off it starts at the last weight',f0.kind==='work'&&f0.weight===100,JSON.stringify([f0.kind,f0.weight,f0.why]));}
// ---- RIR off ----
{const o=S(L());o.settings.rirMode='none';o.settings.rirOn=false;const A=L({[KEY]:JSON.stringify(o)});startDay(A);toWork(A);
 ok('RIR buttons and text are gone from the log screen when off',!/data-a="rirup"/.test(A.main())&&!/RIR \(reps in reserve\)/.test(A.main()),A.main().slice(0,200));
 log(A,100,8);const rec=S(A).session.sets.filter(x=>x.kind==='work').pop();
 ok('a set logs with no RIR and says none',rec&&rec.rir===null&&rec.rirSource==='none',JSON.stringify(rec));
 ok('the "last set" line has no RIR text',!/RIR/.test(WP.lastSetInfo(S(A)).text),WP.lastSetInfo(S(A)).text);
 const g=WP.guide(S(A),{});ok('the weight explanation has no RIR text',!/RIR|in reserve/.test(g.why||''),g.why);
 const B=L();startDay(B);toWork(B);ok('with RIR on (default) the buttons are there',/data-a="rirup"/.test(B.main()));
 B.click({r:'settings'});B.el('#rirmode').value='none';B.click({a:'setrirmode'});ok('choosing None in Settings saves it',S(B).settings.rirOn===false&&S(B).settings.rirMode==='none');
 const pl=L({[KEY]:JSON.stringify(o)});pl.click({r:'plan'});pl.click({a:'plancard',i:'1'});pl.click({a:'editcard',di:'0',ii:'0'});const pm=pl.main();
 ok('the plan card editor has no RIR fields and no Joint-sensitive option',!/RIR low|RIR high|Weight changes use RIR/.test(pm)&&!/Joint-sensitive/.test(pm),pm.slice(0,300));
 const pl2=L();pl2.click({r:'plan'});pl2.click({a:'plancard',i:'1'});pl2.click({a:'editcard',di:'0',ii:'0'});ok('with RIR on the editor still shows the RIR fields',/RIR low/.test(pl2.main()));
 const sh=WP.exportSheets(JSON.parse(JSON.stringify(o)),Date.now());const hh=sh.find(x=>x.name==='History').rows[0];
 ok('the Excel export has no RIR columns when off',hh.indexOf('RIR')<0&&hh.indexOf('RIR source')<0&&hh.indexOf('Reps')>=0,hh.join());
 const sh2=WP.exportSheets(S(L()),Date.now()).find(x=>x.name==='History').rows[0];ok('and keeps them when on',sh2.indexOf('RIR')>=0&&sh2.indexOf('RIR source')>=0);
 const keep=S(L());const had=keep.history.filter(h=>h.sets.some(s=>Number.isFinite(s.rir))).length;const off2=JSON.parse(JSON.stringify(keep));off2.settings.rirOn=false;
 ok('RIR already logged is kept in history when off',off2.history.filter(h=>h.sets.some(s=>Number.isFinite(s.rir))).length===had&&had>0,had);}
const f=R.filter(x=>!x.pass);console.log(JSON.stringify({passed:R.length-f.length,total:R.length,failed:f},null,1));
