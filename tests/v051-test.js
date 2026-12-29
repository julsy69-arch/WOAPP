// Run: node v051-test.js (from the tests folder). 0.5.51: workout buttons, skip this exercise, plan editor changes, rest between sides.
const load=require('./load-app.js');
const R=[],ok=(n,c,d)=>R.push({name:n,pass:!!c,detail:c?undefined:String(d).slice(0,500)});
const KEY='workout-platform-05-t14';
const MON=new Date(2026,11,7,9,0).getTime();
function fakeDate(ms){const RD=Date;return class D extends RD{constructor(...a){a.length?super(...a):super(ms)}static now(){return ms}}}
const A=load({__prod:true,Date:fakeDate(MON)}),WP=A.WP;
ok('version is 0.5.51 or later',/Workout Platform 0\.5\.5\d/.test(A.html));
const startDay=D=>{D.click({r:'now'});D.click({a:'start',id:(D.main().match(/data-a="start" data-id="([^"]+)"/)||[])[1]})};
const S=D=>JSON.parse(D.store[KEY]);
startDay(A);
let m=A.main();
const pS=m.indexOf('data-a="skipex"'),pA=m.indexOf('data-a="allex"'),pE=m.indexOf('data-a="end"');
ok('during the warm-ups the buttons are Skip this exercise, All exercises, End workout in that order',pS>=0&&pA>pS&&pE>pA,[pS,pA,pE].join());
ok('Reset today\'s workout is not shown during the workout',!/data-a="resetday"/.test(m));
ok('the skip button text is Skip this exercise for this workout',/Skip this exercise for this workout<\/button>/.test(m));
ok('End workout shows before any set is logged',/End workout<\/button>/.test(m));
// skip the first exercise with nothing logged
const st=S(A),exId0=st.session.idx===0?null:null;
const first=WP.currentItem(S(A))?null:null;
A.click({a:'skipex'});m=A.main();ok('skipping asks to confirm',/Skip .* for this workout\?/.test(m)||/askyes/.test(m),m.slice(0,200));
A.click({a:'askyes'});let s2=S(A);
ok('after confirming, the session is on the second exercise and nothing was logged',s2.session&&s2.session.idx===1&&s2.session.sets.length===0,JSON.stringify(s2.session&&s2.session.idx));
ok('the skipped exercise is recorded with its sets as skipped',s2.session&&s2.session.skipped&&Object.values(s2.session.skipped).some(n=>n>=1),JSON.stringify(s2.session&&s2.session.skipped));
// End workout with nothing logged asks, then closes without saving
const h0=s2.history.length;A.click({a:'end'});ok('End with nothing logged asks first',/Nothing is logged/.test(A.main()),A.main().slice(0,200));
A.click({a:'askyes'});let s3=S(A);ok('confirming closes the workout without saving to History',!s3.session&&s3.history.length===h0);
// skip mid exercise keeps logged sets
const B=load({__prod:true,Date:fakeDate(MON)});startDay(B);
const toWork=D=>{let g=0;while(!/Work set 1 of/.test(D.main())&&g++<12){if(/data-a="mobskip" data-k="warm"/.test(D.main()))D.click({a:'mobskip',k:'warm'});else if(/data-a="ack"/.test(D.main()))D.click({a:'ack'});else if(/data-a="skipwu"/.test(D.main()))D.click({a:'skipwu'});else break}};
toWork(B);B.el('#w').value='145';B.el('#r').value='6';B.click({a:'log'});
ok('after a logged set the same three buttons show and Reset does not',/data-a="skipex"/.test(B.main())&&/data-a="end"/.test(B.main())&&!/data-a="resetday"/.test(B.main()));
const kept=S(B).session.sets.length;B.click({a:'skipex'});B.click({a:'askyes'});
ok('skipping part-way keeps the logged set and moves on',S(B).session.sets.length===kept&&S(B).session.idx===1);
B.click({a:'end'});ok('End with sets logged saves in one tap and Reset is offered on the saved workout',!S(B).session&&/data-a="resetsaved"/.test(B.main()),B.main().slice(0,200));
// plan editor
const C=load({__prod:true,Date:fakeDate(MON)});C.click({r:'plan'});C.click({a:'plancard',i:'1'});C.click({a:'editcard',di:'0',ii:'0'});const e=C.main();
ok('Joint-sensitive is gone from the editor',!/Joint-sensitive|joint-sensitive/i.test(e));
ok('Weight changes shows as a tip with an i button and the long text is inside it',/<details class="tipd"><summary>Weight changes <span class="ibtn">i<\/span><\/summary>/.test(e)||!/Weight changes use/.test(e.replace(/<details[\s\S]*?<\/details>/g,'')),e.slice(0,200));
ok('the rest label shows the default number',/Rest sec \(blank = \d+ sec\)/.test(e),e.slice(0,200));
ok('the Timer section is replaced by a Timed set checkbox',!/<b>Timer<\/b>/.test(e)&&/data-f="it:0\.0\.timedOn"/.test(e)&&!/data-f="it:0\.0\.timedSec"/.test(e));
ok('Sides is not in its own box: one Settings box holds set progression and sides',/<b>Settings<\/b>/.test(e)&&!/<b>Sides<\/b>/.test(e)&&e.indexOf('<b>Settings</b>')<e.indexOf('it:0.0.setmode')&&e.indexOf('it:0.0.setmode')<e.indexOf('it:0.0.sidemode'));
ok('the Warm-up ramp checkbox comes before the Settings box',e.indexOf('it:0.0.warmup')>0&&e.indexOf('it:0.0.warmup')<e.indexOf('<b>Settings</b>'));
ok('no rest-between-sides checkbox, and no rest box until left and right is chosen',!/it:0\.0\.sideRest"/.test(e)&&!/sideRestSec/.test(e));
ok('each exercise is in its own bordered box that gets the lighter fill only while editing',/class="xc xcard xed"/.test(e)&&/class="xc xcard"/.test(e)&&/\.xcard\{border:2px solid var\(--gold\)/.test(C.html)&&/\.xcard\.xed\{background:color-mix\(in srgb,var\(--s1\) 85%,#fff 15%\)/.test(C.html));
// timed + sides editor state
const stC=JSON.parse(C.store[KEY]);const it=stC.plan.days[0].items[0];
it.timedSec=40;it.uni=true;it.sideRestSec=10;C.store[KEY]=JSON.stringify(stC);
const C2=load({__prod:true,Date:fakeDate(MON),__seed:{[KEY]:C.store[KEY]}});C2.click({r:'plan'});C2.click({a:'plancard',i:'1'});C2.click({a:'editcard',di:'0',ii:'0'});const e2=C2.main();
ok('a timed exercise hides reps, effort and the warm-up checkbox and shows seconds per set',/data-f="it:0\.0\.timedSec"/.test(e2)&&!/it:0\.0\.reps"/.test(e2)&&!/it:0\.0\.rirLo|it:0\.0\.rpeLo/.test(e2)&&!/it:0\.0\.warmup"/.test(e2)&&/checked/.test(e2.slice(e2.indexOf('it:0.0.timedOn'),e2.indexOf('it:0.0.timedOn')+60)));
ok('left and right always shows the rest-between-sides box with the saved value',/it:0\.0\.sideRestSec"[^>]*value="10"/.test(e2));
// rest between sides logic
const w=WP.newState(MON);const base={exId:'Barbell_Bench_Press_-_Medium_Grip',sets:3,reps:8,uni:true};
ok('blank means no rest between sides',WP.sideRestSecs(base)===0);
ok('a number is used as the rest between sides',WP.sideRestSecs(Object.assign({},base,{sideRestSec:15}))===15);
ok('an older plan with the rest-between-sides box ticked still rests for the normal rest time',WP.sideRestSecs(Object.assign({},base,{sideRest:true}))===WP.restFor(base));
{const base=JSON.parse(load({__prod:true,Date:fakeDate(MON)}).store[KEY]);
 for(const d of base.plan.days){const x=d.items[0];x.uni=true;x.sideRestSec=12;x.restSec=60;x.warmup=false;x.sets=2}
 const D=load({__prod:true,Date:fakeDate(MON),__seed:{[KEY]:JSON.stringify(base)}});
 startDay(D);toWork(D);
 const lg=()=>{D.el('#w').value='100';D.el('#r').value='8';D.click({a:'log'})};
 lg();let s=S(D).session;const tNow=s.lastSetT;
 ok('with a rest between sides, the first side starts a rest of that many seconds',s.restEnd&&Math.round((s.restEnd-tNow)/1000)===12,JSON.stringify([s.restEnd,tNow]));
 D.click({a:'skiprest'});lg();s=S(D).session;
 ok('after the second side the normal rest applies',s.restEnd&&Math.round((s.restEnd-s.lastSetT)/1000)===60,JSON.stringify([s.restEnd,s.lastSetT]));
 const base2=JSON.parse(JSON.stringify(base));for(const d of base2.plan.days)delete d.items[0].sideRestSec;
 const E=load({__prod:true,Date:fakeDate(MON),__seed:{[KEY]:JSON.stringify(base2)}});startDay(E);toWork(E);E.el('#w').value='100';E.el('#r').value='8';E.click({a:'log'});const s5=S(E).session;
 ok('a blank rest between sides means no rest from side to side',!s5.restEnd,JSON.stringify(s5.restEnd));
}
console.log(JSON.stringify({passed:R.filter(r=>r.pass).length,total:R.length,failed:R.filter(r=>!r.pass).map(r=>r.name+(r.detail?' :: '+r.detail:''))}));
