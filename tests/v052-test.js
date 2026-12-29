// Run: node v052-test.js (from the tests folder). 0.5.52: smallest weight increment, workout duration in history headers, body weight and steps tracking.
const load=require('./load-app.js');
const R=[],ok=(n,c,d)=>R.push({name:n,pass:!!c,detail:c?undefined:String(d).slice(0,500)});
const KEY='workout-platform-05-t14';
const clock={t:new Date(2026,11,25,10,0).getTime()};
function mkDate(){const RD=Date;return class D extends RD{constructor(...a){a.length?super(...a):super(clock.t)}static now(){return clock.t}}}
const A=load({__prod:true,Date:mkDate()}),WP=A.WP;
ok('version is 0.5.52 or later',/Workout Platform 0\.5\.5\d/.test(A.html));
// ---- smallest weight increment ----
const st=WP.newState(clock.t);
ok('automatic keeps the old step: 5 lb, or 2.5 lb with change plates',WP.cfgFor(st,'Barbell_Bench_Press_-_Medium_Grip').inc===5&&(()=>{st.settings.plate125=true;const v=WP.cfgFor(st,'Barbell_Bench_Press_-_Medium_Grip').inc;st.settings.plate125=false;return v===2.5})());
ok('choices go down to 0.5 lb (and 0.25 kg)',WP.incChoices('lb')[0]===0.5&&WP.incChoices('kg')[0]===0.25);
st.settings.minInc=0.5;
ok('with 0.5 lb chosen the working step is 0.5',WP.cfgFor(st,'Barbell_Bench_Press_-_Medium_Grip').inc===0.5&&WP.minIncOf(st)===0.5);
ok('a value that is not on the list is ignored',(()=>{st.settings.minInc=0.7;const v=WP.minIncOf(st);st.settings.minInc=0.5;return v===0})());
ok('weights with no plate list snap to 0.5 lb steps',(()=>{const r=WP.snapLoad(st,'Barbell_Bench_Press_-_Medium_Grip',137.4,'lb');return r.weight===137.5})(),JSON.stringify(WP.snapLoad(st,'Barbell_Bench_Press_-_Medium_Grip',137.4,'lb')));
const E2=WP.ensure(JSON.parse(JSON.stringify(st)),clock.t);ok('the setting survives a save and load',E2.settings.minInc===0.5);
WP.changeUnit(st,'kg');ok('changing the unit clears the increment so it cannot be wrong for the new unit',st.settings.minInc===undefined);
// the Settings screen
{const B=load({__prod:true,Date:mkDate()});B.click({r:'settings'});const m=B.main();
 ok('Settings > Workout has a Smallest weight increment dropdown with 0.5 lb',/id="mininc"/.test(m)&&/<option value="0\.5" >0\.5 lb<\/option>|<option value="0\.5"[^>]*>0\.5 lb<\/option>/.test(m),m.slice(0,100));
 B.el('#mininc').value='0.5';B.click({a:'setmininc'});
 ok('choosing it saves it',JSON.parse(B.store[KEY]).settings.minInc===0.5);
 B.el('#mininc').value='0';B.click({a:'setmininc'});ok('choosing Automatic clears it',JSON.parse(B.store[KEY]).settings.minInc===undefined);}
// ---- workout duration ----
const t0=new Date(2026,11,20,9,0).getTime();
ok('52 minutes reads 52 min',WP.durText({startedAt:t0,endedAt:t0+52*60000})==='52 min');
ok('65 minutes reads 1 h 05 min',WP.durText({startedAt:t0,endedAt:t0+65*60000})==='1 h 05 min');
ok('no end time, a zero length or an end before the start shows nothing',WP.durText({startedAt:t0})===''&&WP.durText({startedAt:t0,endedAt:t0})===''&&WP.durText({startedAt:t0,endedAt:t0-1000})==='');
{const base=JSON.parse(load({__prod:true,Date:mkDate()}).store[KEY]);
 const day=base.plan.days[0],ex=day.items[0].exId;
 const mk=(id,s,e,d)=>({id,date:d,startedAt:s,endedAt:e,dayId:day.id,sets:[{exId:ex,kind:'work',setNo:1,weight:100,reps:8,rir:2,rirSource:'logged',u:'lb',t:s}],notes:{},skipped:{},resets:[]});
 base.history=[mk('h1',t0,t0+52*60000,'2026-12-20'),mk('h2',t0+86400000,undefined,'2026-12-21')];
 const U=load({__prod:true,Date:mkDate(),__seed:{[KEY]:JSON.stringify(base)}}),S=U.WP;
 const c=S.condensedHistory(JSON.parse(U.store[KEY]));
 ok('the condensed history carries the duration, and none for a workout without an end time',c.find(x=>x.id==='h1').duration==='52 min'&&c.find(x=>x.id==='h2').duration==='');
 U.click({r:'history'});U.click({a:'hview',v:'cond'});U.el('#cnddate').value='2026-12-20';U.click({a:'cnddate'});
 let m=U.main();ok('the condensed log header shows the duration next to the date and time',/class="cndh"><b>[^<]*<\/b><span>[^<]*&middot; 52 min<\/span>/.test(m),m.slice(0,600));
 U.click({a:'hview',v:'date'});U.click({a:'calpick',k:'hist',d:'2026-12-20'});m=U.main();
 ok('Workouts by date shows the duration in the header',/<h3>[A-Za-z]{3} Dec 20<span class="small"> &middot; 52 min<\/span><\/h3>/.test(m),m.slice(0,500));}
// ---- body weight ----
const D1=(s)=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d,12).getTime()};
const bs=WP.newState(clock.t);
ok('2026-12-25 is a Friday and the Friday for Sun 12-20 is 12-25',WP.fridayOf('2026-12-25')==='2026-12-25'&&WP.fridayOf('2026-12-20')==='2026-12-25'&&WP.fridayOf('2026-12-26')==='2027-01-01');
const add=(d,w,s,now)=>WP.addBody(bs,{date:d,weight:w,steps:s},D1(now||d));
add('2026-12-19',184);add('2026-12-20',183);add('2026-12-21',182);add('2026-12-22',183);add('2026-12-23',181);add('2026-12-24',182,undefined,'2026-12-24');
ok('before Friday there is no weekly record for the week still running',Object.keys(WP.bodyOf(bs).weeks).length===0);
add('2026-12-25',181,undefined,'2026-12-25');
let wk=WP.bodyWeeks(bs);
ok('on Friday the 7 day average is worked out from Saturday to Friday',wk.length===1&&wk[0].fri==='2026-12-25'&&wk[0].n===7&&wk[0].avgU===Math.round((184+183+182+183+181+182+181)/7*10)/10,JSON.stringify(wk));
add('2026-12-26',180,undefined,'2026-12-26');add('2026-12-27',180);
ok('adding weights after Friday leaves the average alone until the next Friday',WP.bodyWeeks(bs).length===1&&WP.bodyWeeks(bs)[0].avgU===wk[0].avgU);
add('2027-01-01',179,undefined,'2027-01-01');
wk=WP.bodyWeeks(bs);ok('the next Friday adds a second record and the first is kept',wk.length===2&&wk[1].fri==='2026-12-25'&&wk[0].fri==='2027-01-01'&&wk[0].change!=null&&wk[0].change<0,JSON.stringify(wk));
ok('a day without a weigh-in is simply left out of the average (two weigh-ins)',(()=>{const s=WP.newState(clock.t);WP.addBody(s,{date:'2026-12-22',weight:180},D1('2026-12-25'));WP.addBody(s,{date:'2026-12-25',weight:182},D1('2026-12-25'));const w=WP.bodyWeeks(s)[0];return w.n===2&&w.avgU===181})());
ok('opening the app after missing a Friday still records that Friday',(()=>{const s=WP.newState(clock.t);WP.addBody(s,{date:'2026-12-22',weight:180},D1('2026-12-22'));WP.addBody(s,{date:'2026-12-23',weight:182},D1('2026-12-23'));const none=WP.bodyWeeks(s).length===0;WP.syncBody(s,D1('2026-12-29'));return none&&WP.bodyWeeks(s).length===1&&WP.bodyWeeks(s)[0].avgU===181})());
ok('one entry per day: saving a date again changes it',(()=>{const s=WP.newState(clock.t);WP.addBody(s,{date:'2026-12-22',weight:180},D1('2026-12-22'));WP.addBody(s,{date:'2026-12-22',weight:181},D1('2026-12-22'));return WP.bodyOf(s).log.length===1&&WP.bodyDaily(s)[0].w===181})());
ok('removing an entry recalculates its week',(()=>{const s=WP.newState(clock.t);WP.addBody(s,{date:'2026-12-22',weight:180},D1('2026-12-26'));WP.addBody(s,{date:'2026-12-23',weight:190},D1('2026-12-26'));const a=WP.bodyWeeks(s)[0].avgU;WP.delBody(s,'2026-12-23',D1('2026-12-26'));return a===185&&WP.bodyWeeks(s)[0].avgU===180})());
const bad=(f)=>{try{f();return false}catch(e){return true}};
ok('bad input is refused: empty, zero, text, a future date',bad(()=>WP.addBody(bs,{date:'2026-12-20'},clock.t))&&bad(()=>WP.addBody(bs,{date:'2026-12-20',weight:0},clock.t))&&bad(()=>WP.addBody(bs,{date:'2026-12-20',weight:'abc'},clock.t))&&bad(()=>WP.addBody(bs,{date:'2027-02-01',weight:180},clock.t)));
ok('kg users enter kg and the list shows kg',(()=>{const s=WP.newState(clock.t);s.settings.unit='kg';WP.addBody(s,{date:'2026-12-22',weight:82.5},D1('2026-12-22'));return WP.bodyDaily(s)[0].w===82.5})());
ok('weights are kept in lb inside and shown in the unit chosen now',(()=>{const s=WP.newState(clock.t);WP.addBody(s,{date:'2026-12-22',weight:180},D1('2026-12-22'));s.settings.unit='kg';return WP.bodyDaily(s)[0].w===81.6})(),JSON.stringify(WP.bodyDaily(bs).slice(0,1)));
// ---- steps ----
{const s=WP.newState(clock.t);const b=WP.bodyOf(s);b.stepsOn=true;b.stepTarget=8000;
 WP.addBody(s,{date:'2026-12-22',steps:9000},D1('2026-12-22'));b.stepTarget=10000;WP.addBody(s,{date:'2026-12-23',steps:9000,weight:180},D1('2026-12-23'));WP.addBody(s,{date:'2026-12-24',steps:12000},D1('2026-12-24'));
 const d=WP.bodyDaily(s);
 ok('each step entry keeps the target of its day and shows met or not met',d.find(x=>x.d==='2026-12-22').met===true&&d.find(x=>x.d==='2026-12-23').met===false&&d.find(x=>x.d==='2026-12-24').target===10000);
 WP.addBody(s,{date:'2026-12-25',steps:7000},D1('2026-12-25'));const w=WP.bodyWeeks(s)[0];
 ok('the Friday record has the average steps and days the target was met',w.steps===Math.round((9000+9000+12000+7000)/4)&&w.tracked===4&&w.met===2&&w.n===1,JSON.stringify(w));
 ok('a steps-only day does not count as a weigh-in',WP.bodyDaily(s).find(x=>x.d==='2026-12-22').w===null);
 const bk=WP.exportBackup(s,clock.t),back=WP.parseBackup(bk);
 ok('a backup keeps the weights, steps, records and settings',back.body.log.length===4&&back.body.stepTarget===10000&&back.body.stepsOn===true&&Object.keys(back.body.weeks).length===1);}
ok('old saves with no body data load with an empty log',(()=>{const s=JSON.parse(JSON.stringify(WP.newState(clock.t)));delete s.body;const e=WP.ensure(s,clock.t);return Array.isArray(e.body.log)&&e.body.stepsOn===false&&e.body.stepTarget===0})());
// ---- screens ----
{const base=JSON.parse(load({__prod:true,Date:mkDate()}).store[KEY]);
 const U=load({__prod:true,Date:mkDate(),__seed:{[KEY]:JSON.stringify(base)}});U.click({r:'history'});
 ok('History has a Body weight and steps button',/data-v="body"/.test(U.main()));
 U.click({a:'hview',v:'body'});let m=U.main();
 ok('the body page shows the average card, the add form, the graph and the daily list',/7 day average/.test(m)&&/id="bwweight"/.test(m)&&/Graph/.test(m)&&/Daily list/.test(m)&&!/id="bwsteps"/.test(m),m.slice(0,300));
 U.el('#bwdate').value='2026-12-24';U.el('#bwweight').value='181.5';U.click({a:'bwadd'});
 let s=JSON.parse(U.store[KEY]);ok('saving a weigh-in stores it',s.body.log.length===1&&s.body.log[0].d==='2026-12-24'&&Math.abs(s.body.log[0].w-181.5)<0.01,JSON.stringify(s.body));
 U.el('#bwdate').value='2026-12-25';U.el('#bwweight').value='180.5';U.click({a:'bwadd'});U.click({a:'hview',v:'body'});m=U.main();
 ok('Friday: the average card shows the week and the next-update note',/id="bwavg">181 lb/.test(m)&&/Today is Friday/.test(m),m.slice(0,900));
 ok('the daily list shows both days with one Edit button',/Thu Dec 24/.test(m)&&/Fri Dec 25/.test(m)&&/data-a="bwmode"/.test(m));
 ok('the graph needs two weigh-ins and draws once there are two',/<svg/.test(m)&&/Gold dots/.test(m));
 U.click({a:'bwedit',d:'2026-12-24'});m=U.main();ok('Edit puts that day in the form',/value="2026-12-24"/.test(m)&&/value="181\.5"/.test(m)&&/Edit Thu Dec 24/.test(m));
 U.click({a:'bwcancel'});
 U.click({a:'bwdel',d:'2026-12-24'});ok('Remove asks first',/Remove the Thu Dec 24 entry/.test(U.main()));U.click({a:'askyes'});s=JSON.parse(U.store[KEY]);ok('confirming removes it',s.body.log.length===1);
 U.el('#bwstepson').checked=true;U.el('#bwtarget').value='8000';U.click({a:'bwsteps'});s=JSON.parse(U.store[KEY]);ok('step settings save',s.body.stepsOn===true&&s.body.stepTarget===8000);
 m=U.main();ok('with steps on, the form and list show steps and target',/id="bwsteps"/.test(m)&&/<th>Steps<\/th>/.test(m)&&/Daily step target/.test(m));
 U.el('#bwdate').value='2026-12-25';U.el('#bwweight').value='';U.el('#bwsteps').value='9500';U.click({a:'bwadd'});s=JSON.parse(U.store[KEY]);
 ok('adding steps to a day that has a weight keeps the weight',s.body.log[0].steps===9500&&s.body.log[0].target===8000&&Math.abs(s.body.log[0].w-180.5)<0.01,JSON.stringify(s.body.log));
 U.click({a:'bwrange',n:'4'});ok('the range buttons work',/class="sel"[^>]*>|class="sel">4 weeks/.test(U.main())||/data-n="4" class="sel"/.test(U.main()));
}
console.log(JSON.stringify({passed:R.filter(r=>r.pass).length,total:R.length,failed:R.filter(r=>!r.pass).map(r=>r.name+(r.detail?' :: '+r.detail:''))}));
