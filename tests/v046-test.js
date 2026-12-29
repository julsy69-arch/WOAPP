// Run: node v046-test.js (from the tests folder). 0.5.46: warm-ups and stretches prompted one at a time, tap-to-start side timers, tap guard after automatic redraws.
const load=require('./load-app.js');
const R=[],ok=(n,c,d)=>R.push({name:n,pass:!!c,detail:c?undefined:String(d).slice(0,500)});
const KEY='workout-platform-05-t14';
const clock={t:new Date(2026,11,7,9,0).getTime()};
function mkDate(){const RD=Date;return class D extends RD{constructor(...a){a.length?super(...a):super(clock.t)}static now(){return clock.t}}}
const spoken=[],speech={getVoices:()=>[{name:'Google US English Natural',lang:'en-US',localService:false,voiceURI:'g'}],cancel(){},speak(u){spoken.push(u.text)}};class Utt{constructor(t){this.text=t}}
const mk=seed=>load({__prod:true,Date:mkDate(),speechSynthesis:speech,SpeechSynthesisUtterance:Utt,__seed:seed||{}});
const S=D=>JSON.parse(D.store[KEY]);
const startDay=D=>{D.click({r:'now'});D.click({a:'start',id:(D.main().match(/data-a="start" data-id="([^"]+)"/)||[])[1]})};
const adv=(D,ms)=>{clock.t+=ms;D.ivs.forEach(f=>f())};
const A=mk();startDay(A);let m=A.main();const st0=S(A),plan=A.WP.mobilityPlan(st0,st0.session.dayId);
// ---- warm-ups one at a time ----
ok('a workout starts with the first warm-up prompted on its own',/Warm-up item 1 of \d+/.test(m)&&/data-a="mobdone"/.test(m)&&/Easy walk/.test(m),m.slice(0,300));
ok('only one warm-up is shown, not a checklist',(m.match(/data-a="mobdone"/g)||[]).length===1);
ok('no weight, reps or rest controls are shown during warm-ups',!/id="w"|id="r"|Skip rest|data-a="log"/.test(m));
ok('the first exercise Start button waits until the warm-ups are done',!/data-a="ack"/.test(m));
const n0=plan.warm.length;spoken.length=0;A.click({a:'mobdone',k:'warm',id:plan.warm[0]});m=A.main();
ok('Done moves straight to the next warm-up',new RegExp('Warm-up item 2 of '+n0).test(m)&&S(A).session.mob.warm[plan.warm[0]]>0,m.slice(0,200));
ok('the finished one is announced by voice with the next one named',spoken.some(x=>/complete\. Next,/.test(x)),JSON.stringify(spoken));
ok('and shown on screen',/complete\. Next,/.test(m));
A.click({a:'mobskipone',k:'warm',id:plan.warm[1]});m=A.main();const s1=S(A).session.mob;
ok('Skip passes over one and is not counted as done',s1.skip.warm[plan.warm[1]]>0&&!s1.warm[plan.warm[1]]&&new RegExp('Warm-up item 3 of '+n0).test(m));
for(let i=2;i<n0;i++)A.click({a:'mobdone',k:'warm',id:plan.warm[i]});spoken.length=0;
m=A.main();const s2=S(A).session;
ok('after the last warm-up the first exercise starts',/Exercise \d+ of/.test(m)&&s2.mob.hide.warm===true&&s2.ackIdx===s2.idx,m.slice(0,200));
ok('skipped warm-ups are left out of the saved record, done ones are kept',Object.keys(s2.mob.warm).length===n0-1&&!s2.mob.warm[plan.warm[1]]);
{const B=mk();startDay(B);B.click({a:'mobskip',k:'warm'});ok('Skip all warm-ups goes on to the first exercise and keeps a Show warm-up prompts button',!/Warm-up item/.test(B.main())&&/Show warm-up prompts/.test(B.main())&&/Exercise 1 of/.test(B.main()));
 B.click({a:'mobshow',k:'warm'});ok('and the prompts can be brought back before the first set',/Warm-up item 1 of/.test(B.main()));
 const o=S(mk());o.settings.mobilitySuggest=false;const C=mk({[KEY]:JSON.stringify(o)});startDay(C);ok('with warm-up suggestions off nothing is prompted',!/Warm-up item/.test(C.main())&&!/Show warm-up prompts/.test(C.main())&&/Exercise 1 of/.test(C.main()));}
// ---- stretches ----
{const B=mk();startDay(B);const o=S(B);o.session.mob={plan:{warm:[],stretch:['s_quad','s_chest']},warm:{},stretch:{},hide:{warm:true}};o.session.idx=o.plan.days.find(d=>d.id===o.session.dayId).items.length;
 const C=mk({[KEY]:JSON.stringify(o)});C.click({r:'now'});let c=C.main();
 ok('after the last exercise the first stretch is prompted alone',/Stretch 1 of 2/.test(c)&&/Start timer/.test(c)&&!/data-a="mobdone"/.test(c),c.slice(0,300));
 spoken.length=0;C.click({a:'mobstart',k:'stretch',id:'s_quad'});c=C.main();
 ok('the timer starts only when Start timer is tapped',/id="mobrun"/.test(c)&&S(C).session.mobRun.phase==='run');
 adv(C,30000);c=C.main();
 ok('when the first side ends the app says to switch sides and waits',/Switch sides\./.test(c)&&/Start right side/.test(c)&&spoken.some(x=>/Switch sides\. right side next/.test(x)),JSON.stringify(spoken)+c.slice(0,200));
 adv(C,5*60000);ok('it keeps waiting however long you take',S(C).session.mobRun.phase==='ready'&&/Start right side/.test(C.main()));
 C.click({a:'mobgo'});ok('tapping start runs the other side',S(C).session.mobRun.phase==='run'&&S(C).session.mobRun.side===1&&/id="mobrun"/.test(C.main()));
 adv(C,30000);c=C.main();ok('then set 2 is offered the same way, starting on the first side',/Set 2 of 2, left side/.test(c)&&/Start left side/.test(c),c.slice(0,300));
 C.click({a:'mobgo'});adv(C,30000);C.click({a:'mobgo'});spoken.length=0;adv(C,30000);c=C.main();
 ok('after the last timer the stretch is marked done and the next one is announced',S(C).session.mob.stretch.s_quad>0&&!S(C).session.mobRun&&/Stretch 2 of 2/.test(c)&&spoken.some(x=>/complete\. Next,/.test(x)),JSON.stringify(spoken));
 C.click({a:'mobskipone',k:'stretch',id:'s_chest'});c=C.main();
 ok('after the last stretch it says so and the workout can be ended',/Stretches complete/.test(c)&&/data-a="end"/.test(c)&&spoken.some(x=>/Stretches complete/.test(x)));
 // ---- tap guard ----
 const o2=S(B);o2.session.mob={plan:{warm:[],stretch:['s_quad','s_chest']},warm:{},stretch:{},hide:{warm:true}};o2.session.idx=o.session.idx;
 const D=mk({[KEY]:JSON.stringify(o2)});D.click({r:'now'});D.click({a:'mobstart',k:'stretch',id:'s_quad'});
 const down=()=>(D.handlers.pointerdown||[]).forEach(f=>f({target:{closest:()=>null}}));
 adv(D,30000);down();D.click({a:'mobgo'});
 ok('a tap that lands right after an automatic redraw is ignored',S(D).session.mobRun.phase==='ready');
 clock.t+=2000;down();D.click({a:'mobgo'});
 ok('a normal tap a moment later works',S(D).session.mobRun.phase==='run');}
const f=R.filter(x=>!x.pass);console.log(JSON.stringify({passed:R.length-f.length,total:R.length,failed:f},null,1));
