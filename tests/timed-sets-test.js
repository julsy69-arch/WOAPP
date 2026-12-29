const load=require('./load-app.js');
const R=[],ok=(n,c,d)=>R.push({name:n,pass:!!c,detail:c?undefined:String(d).slice(0,500)});
const KEY='workout-platform-05-t14';
const clock={t:new Date(2026,11,7,9,0).getTime()};
function mkDate(){const RD=Date;return class D extends RD{constructor(...a){a.length?super(...a):super(clock.t)}static now(){return clock.t}}}
const spoken=[],speech={getVoices:()=>[{name:'Google US English Natural',lang:'en-US',localService:false,voiceURI:'g'}],cancel(){},speak(u){spoken.push(u.text)}};class Utt{constructor(t){this.text=t}}
const base=load({__prod:true,Date:mkDate()});const seed=JSON.parse(base.store[KEY]);
for(const d of seed.plan.days){d.items[0].timedSec=30;d.items[0].sets=3;d.items[0].warmup=false;d.items[1].timedSec=20;d.items[1].sets=2;d.items[1].warmup=false}
const A=load({__prod:true,Date:mkDate(),speechSynthesis:speech,SpeechSynthesisUtterance:Utt,__seed:{[KEY]:JSON.stringify(seed)}});
const S=()=>JSON.parse(A.store[KEY]),tick=()=>A.ivs.forEach(f=>f()),adv=ms=>{clock.t+=ms;tick()};
A.click({r:'now'});A.click({a:'start',id:(A.main().match(/data-a="start" data-id="([^"]+)"/)||[])[1]});A.click({a:'mobskip',k:'warm'});
ok('first exercise is timed: shows a start-timer button (no weight/reps form)',/data-a="tstart"/.test(A.main())&&!/data-a="log"/.test(A.main())&&/Start 30 second timer/.test(A.main()),A.main().slice(0,300));
ok('timed exercise text reads as seconds, not reps',/Timed set 1 of 3: 30 seconds/.test(A.main()));
A.click({a:'tstart'});let s=S().session;ok('timer starts on tap',s.timer&&s.timer.secs===30&&/id="timern"/.test(A.main())&&/End set now/.test(A.main()));
adv(29000);ok('set is not logged before the time is up',S().session.sets.length===0);
adv(1500);s=S().session;ok('set 1 logs itself at the end of the timer (timed, 30 sec) and rest starts',s.sets.length===1&&s.sets[0].timed===true&&s.sets[0].secs===30&&!s.timer&&!!s.restEnd&&/Rest/.test(A.main()),JSON.stringify(s.sets));
const rest1=Math.round((s.restEnd-clock.t)/1000);ok('rest runs for the exercise rest time ('+rest1+' s)',rest1>20);
ok('spoken prompt after the timed set names the rest and the next timed set',spoken.some(t=>/^Rest .*timed set 2 of 3/.test(t)),spoken);
adv((rest1+1)*1000);s=S().session;ok('when rest ends the next timed set starts by itself (no tap)',!!s.timer&&!s.restEnd&&s.sets.length===1,JSON.stringify(s.timer));
adv(31000);s=S().session;ok('set 2 logged automatically',s.sets.length===2&&!s.timer&&!!s.restEnd);
adv(((s.restEnd-clock.t)/1000+1)*1000);s=S().session;ok('set 3 auto-started',!!s.timer);
adv(31000);s=S().session;ok('set 3 logged and workout moves to the next exercise',s.sets.length===3&&s.idx===1,s.idx);
adv(((s.restEnd-clock.t)/1000+1)*1000);s=S().session;ok('exercise changed: rest ends but the timer does NOT start by itself (pauses)',!s.timer&&!s.restEnd&&/Start 20 second timer/.test(A.main())&&!/data-a="log"/.test(A.main()),A.main().slice(0,250));
ok('spoken prompt tells you to tap start for the next timed exercise',spoken.some(t=>/Tap start when you are ready/.test(t)),spoken);
A.click({a:'tstart'});adv(5000);A.click({a:'tend'});s=S().session;ok('End set now logs the time actually done (5 sec)',s.sets.length===4&&s.sets[3].secs===5&&s.sets[3].timed,JSON.stringify(s.sets[3]));
A.click({a:'skiprest'});s=S().session;ok('Skip rest starts the next timed set at once',!!s.timer&&!s.restEnd);
A.click({a:'tcancel'});s=S().session;ok('Cancel this set logs nothing and does not auto-continue',!s.timer&&s.sets.length===4&&!s.autoStart);
A.click({a:'tstart'});adv(21000);s=S().session;ok('last timed set logged; next exercise is a normal one',s.sets.length===5&&s.idx===2,s.idx);
adv(((s.restEnd-clock.t)/1000+1)*1000);ok('after the timed exercises the normal weight and reps form appears',!S().session.timer&&(/data-a="ack"/.test(A.main())||/data-a="log"/.test(A.main())||/Warm-up/.test(A.main())),A.main().slice(0,200));
const W=A.WP;ok('timer length is checked (5 to 3600 seconds)',(()=>{const st=JSON.parse(A.store[KEY]);try{W.setItemTimed(st,0,0,4);return false}catch(e){}try{W.setItemTimed(st,0,0,4000);return false}catch(e){}W.setItemTimed(st,0,0,45);const a=st.plan.days[0].items[0].timedSec===45;W.setItemTimed(st,0,0,'');return a&&st.plan.days[0].items[0].timedSec===undefined})());
const x=W.exportSheets(JSON.parse(A.store[KEY]),clock.t);ok('Excel export still works with timed sets in the workout',x.length===5);
A.click({a:'resetday'});A.click({a:'askyes'});ok('reset clears a running timer',S().session===null);
{A.click({r:'now'});A.click({a:'start',id:(A.main().match(/data-a="start" data-id="([^"]+)"/)||[])[1]});A.click({a:'tstart'});clock.t+=300000;tick();s=S().session;
 ok('a timer that ran out long ago (app was closed) is dropped, not logged',s&&!s.timer&&s.sets.length===0&&/not logged/.test(A.main()),A.main().slice(0,200))}
const f=R.filter(x=>!x.pass);console.log(JSON.stringify({passed:R.length-f.length,total:R.length,failed:f},null,1));
