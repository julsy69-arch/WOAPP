// Run: node v055-test.js (from the tests folder). 0.5.55 (web app only): body weight Edit window can change the date.
const load=require('./load-app.js');
const R=[],ok=(n,c,d)=>R.push({name:n,pass:!!c,detail:c?undefined:String(d).slice(0,500)});
const KEY='workout-platform-05-t14';
const clock={t:new Date(2026,11,24,10,0).getTime()};
function mkDate(){const RD=Date;return class D extends RD{constructor(...a){a.length?super(...a):super(clock.t)}static now(){return clock.t}}}
const mk=(seed)=>load(Object.assign({__prod:true,Date:mkDate()},seed?{__seed:{[KEY]:JSON.stringify(seed)}}:{}));
const S=A=>JSON.parse(A.store[KEY]);
const base=()=>{const b=S(mk());b.body={log:[{d:'2026-12-20',w:184},{d:'2026-12-23',w:183},{d:'2026-12-24',w:182.5}],weeks:{},stepsOn:false,stepTarget:0};return b};
const open=(B,d)=>{B.click({r:'history'});B.click({a:'hview',v:'body'});B.click({a:'bwmode'});B.click({a:'bwpick',d})};
ok('version is 0.5.55 or later',/Workout Platform 0\.5\.(5[5-9]|[6-9]\d)/.test(mk().html)&&/^0\.5\.\d+$/.test(mk().WP.VERSION));
{const B=mk(base());open(B,'2026-12-23');const m=B.main();
 ok('the Edit window has a Date box set to that day, no later than today',/id="bwmd"[^>]*value="2026-12-23"/.test(m)&&/id="bwmd"[^>]*max="2026-12-24"/.test(m),m.slice(m.indexOf('id="bwmd"')-60,m.indexOf('id="bwmd"')+200));
 B.el('#bwmd').value='2026-12-21';B.el('#bwmw').value='183.5';B.click({a:'bwmsave'});
 const L=S(B).body.log;
 ok('changing the date moves the entry: new date has it, old date is cleared',L.find(x=>x.d==='2026-12-21')&&L.find(x=>x.d==='2026-12-21').w===183.5&&!L.some(x=>x.d==='2026-12-23'),JSON.stringify(L));
 ok('the list stays in date order and the window closes',L.map(x=>x.d).join()==='2026-12-20,2026-12-21,2026-12-24'&&!/id="bwmd"/.test(B.main()));
 ok('a message says it moved',/Moved to/.test(B.main()));}
{const B=mk(base());open(B,'2026-12-23');B.el('#bwmd').value='2026-12-24';B.el('#bwmw').value='183';B.click({a:'bwmsave'});
 ok('moving onto a day that has an entry asks first and changes nothing yet',/Please confirm/.test(B.main())&&/already has an entry/.test(B.main())&&S(B).body.log.length===3&&S(B).body.log.some(x=>x.d==='2026-12-23'),B.main().slice(0,300));
 B.click({a:'askyes'});const L=S(B).body.log;
 ok('confirming replaces that day with the moved entry',L.length===2&&L.find(x=>x.d==='2026-12-24').w===183&&!L.some(x=>x.d==='2026-12-23'),JSON.stringify(L));}
{const B=mk(base());open(B,'2026-12-23');B.el('#bwmd').value='2026-12-24';B.el('#bwmw').value='183';B.click({a:'bwmsave'});B.click({a:'askno'});
 ok('answering No keeps both days as they were',S(B).body.log.length===3&&S(B).body.log.find(x=>x.d==='2026-12-24').w===182.5&&S(B).body.log.some(x=>x.d==='2026-12-23'));}
{const B=mk(base());open(B,'2026-12-23');B.el('#bwmd').value='2026-12-30';B.el('#bwmw').value='183';B.click({a:'bwmsave'});
 ok('a future date is refused and nothing changes',S(B).body.log.length===3&&S(B).body.log.some(x=>x.d==='2026-12-23')&&/future/.test(B.main()),B.main().slice(0,300));}
{const B=mk(base());open(B,'2026-12-23');B.el('#bwmd').value='2026-12-23';B.el('#bwmw').value='181';B.click({a:'bwmsave'});
 ok('saving with the same date still just changes that day',S(B).body.log.length===3&&S(B).body.log.find(x=>x.d==='2026-12-23').w===181);}
{const b=base();b.body.stepsOn=false;b.body.log[1].steps=7000;b.body.log[1].target=8000;b.body.stepTarget=9000;const B=mk(b);open(B,'2026-12-23');B.el('#bwmd').value='2026-12-22';B.el('#bwmw').value='183';B.click({a:'bwmsave'});
 const e=S(B).body.log.find(x=>x.d==='2026-12-22');
 ok('steps and the old step target travel with a moved entry even when steps are hidden',e&&e.steps===7000&&e.target===8000,JSON.stringify(S(B).body.log));}
{const b=base();b.body.log.push({d:'2026-12-18',w:185});const B=mk(b);open(B,'2026-12-24');B.el('#bwmd').value='2026-12-19';B.el('#bwmw').value='182.5';B.click({a:'bwmsave'});
 ok('an unrecorded earlier day can be filled by moving a later entry there',S(B).body.log.some(x=>x.d==='2026-12-19'&&x.w===182.5)&&!S(B).body.log.some(x=>x.d==='2026-12-24'));}
console.log(JSON.stringify({passed:R.filter(r=>r.pass).length,total:R.length,failed:R.filter(r=>!r.pass).map(r=>r.name+(r.detail?' :: '+r.detail:''))}));
