const load=require('./load-app.js');
const R=[],ok=(n,c,d)=>R.push({name:n,pass:!!c,detail:c?undefined:String(d).slice(0,500)});
const KEY='workout-platform-05-t14';
function fakeDate(ms){const RD=Date;return class D extends RD{constructor(...a){a.length?super(...a):super(ms)}static now(){return ms}}}
const spoken=[],speech={getVoices:()=>[{name:'Google US English Natural',lang:'en-US',localService:false,voiceURI:'g'}],cancel(){},speak(u){spoken.push(u.text)}};class Utt{constructor(t){this.text=t}}
const MON=new Date(2026,11,7,9,0).getTime(),TUE=new Date(2026,11,8,9,0).getTime();
const L=(ms,seed)=>load({__prod:true,Date:fakeDate(ms),speechSynthesis:speech,SpeechSynthesisUtterance:Utt,__seed:seed||{}});
const startDay=D=>{D.click({r:'now'});D.click({a:'start',id:(D.main().match(/data-a="start" data-id="([^"]+)"/)||[])[1]})};
const toWork=D=>{let g=0;while(!/Work set 1 of/.test(D.main())&&g++<12){if(/data-a="mobskip" data-k="warm"/.test(D.main()))D.click({a:'mobskip',k:'warm'});else if(/data-a="ack"/.test(D.main()))D.click({a:'ack'});else if(/data-a="skipwu"/.test(D.main()))D.click({a:'skipwu'});else break}};
const logOne=D=>{D.el('#w').value='145';D.el('#r').value='6';D.click({a:'log'})};const S=D=>JSON.parse(D.store[KEY]);
const A=L(MON),WP=A.WP;ok('production build (no test banner)',WP.TEST_BUILD===false&&!/class="banner"/.test(A.html));
startDay(A);ok('Reset hidden during the workout; End and Skip this exercise visible with no sets',!/data-a="resetday"/.test(A.main())&&/data-a="end"/.test(A.main())&&/data-a="skipex"/.test(A.main()));
A.click({a:'mobdone',k:'warm',id:'w_walk'});A.click({a:'resetday'});let s1=S(A);ok('reset, no sets: closes at once, workout can be started again',s1.session===null&&/data-a="start" data-id=/.test(A.main()));
const h0=s1.history.length,l0=JSON.stringify(s1.last);startDay(A);toWork(A);logOne(A);ok('after a set End and skip-exercise are shown, Reset is not',/data-a="end"/.test(A.main())&&!/data-a="resetday"/.test(A.main())&&/data-a="skipex"/.test(A.main()));
A.click({a:'resetday'});ok('reset with sets asks first',/Please confirm/.test(A.main()));A.click({a:'askno'});ok('cancel keeps workout',S(A).session.sets.length===1);
A.click({a:'resetday'});A.click({a:'askyes'});s1=S(A);ok('confirmed reset leaves no trace',s1.session===null&&s1.history.length===h0&&JSON.stringify(s1.last)===l0);
startDay(A);ok('restart is fresh with warm-up list',/Warm-up item 1 of/.test(A.main())&&S(A).session.sets.length===0);
const T0=L(TUE,{[KEY]:A.store[KEY]});T0.click({r:'now'});ok('stale empty Monday workout closed on Tuesday (does not block the next workout)',S(T0).session===null&&/data-a="start" data-id=/.test(T0.main()));
const B=L(MON);startDay(B);toWork(B);logOne(B);const T2=L(TUE,{[KEY]:B.store[KEY]});T2.click({r:'now'});ok('stale workout with sets kept; End available, Reset hidden',S(T2).session&&/data-a="end"/.test(T2.main())&&!/data-a="resetday"/.test(T2.main()));
const C=L(MON);startDay(C);toWork(C);logOne(C);C.click({a:'end'});const h1=S(C).history.length;C.click({r:'now'});C.click({a:'resetsaved'});C.click({a:'askyes'});ok('saved workout reset removes it',S(C).session===null&&S(C).history.length===h1-1);
const K=L(MON);startDay(K);toWork(K);ok('no skip button before a set',!/data-a="skipsets"/.test(K.main()));logOne(K);K.click({a:'skipsets'});K.click({a:'askyes'});const ss=S(K).session;ok('skip moves on, records 2 skipped (3 planned, 1 logged)',ss.idx===1&&ss.skipped.Barbell_Squat===2&&!ss.restEnd);
const D=L(MON);startDay(D);D.click({a:'mobdone',k:'warm',id:'w_walk'});const ids=S(D).session.mob.plan.warm;ids.slice(1).forEach(id=>D.click({a:'mobdone',k:'warm',id}));ok('last warm-up tick starts first exercise',S(D).session.ackIdx===0&&/Warm-up complete/.test(D.main()));
const V=L(MON);startDay(V);toWork(V);spoken.length=0;logOne(V);ok('spoken prompt after a set',spoken.length===1&&/^Rest \d+ minutes?/.test(spoken[0]),spoken);
const X=L(MON);X.click({r:'settings'});X.click({a:'setsub',s:'backup'});X.click({a:'exportxlsx'});ok('xlsx export',X.win.lastBlob&&/spreadsheetml/.test(X.win.lastBlob.type)&&X.win.lastBlob.parts[0][0]===0x50);
{const I=L(MON);I.click({r:'plan'});I.click({a:'plansub',s:'load'});I.click({a:'plansub',s:'import'});ok('import screen has no Google Sheets note card (handled in the wrapper later)',!/Google Sheets must be downloaded first/.test(I.main())&&/Import a workout draft/.test(I.main()))}
ok('PDF reader compatibility patch included',/PDF_POLY/.test(A.html)&&/getOrInsertComputed/.test(A.html));
const good=A.store[KEY];
for(const [nm,v] of Object.entries({garbage:'{not json',truncated:good.slice(0,good.length-500),wrongtype:'[1,2,3]'})){const U=L(MON,{[KEY]:v,[KEY+'-lastgood']:good});let okp=false;try{okp=!!JSON.parse(U.store[KEY]).plan}catch(e){}ok('unreadable data ('+nm+'): last good restored, unreadable copy kept, message',okp&&U.store[KEY+'-unreadable-1']===v&&/last good copy/.test(U.main()),U.main().slice(0,150))}
{const U=L(MON,{[KEY]:'{oops'});ok('unreadable data, no earlier copy: starts fresh and says so',U.store[KEY+'-unreadable-1']==='{oops'&&/no earlier copy/.test(U.main()))}
{const U=L(MON,{[KEY]:good});ok('normal start keeps a last-good snapshot',U.store[KEY+'-lastgood']===good)}
const st=JSON.parse(good);const cov=WP.mapCoverage(st);ok('907 exercises, all maps approved',cov.total===907&&cov.unapproved===0);
ok('history: 43 imported days (through Dec 14)',st.history.filter(x=>x.imported).length===43);
const bk=WP.parseBackup(WP.exportBackup(st,MON));ok('backup round trip keeps history and plan',bk.history.length===st.history.length&&bk.plan.days.length===st.plan.days.length);
const o=JSON.parse(WP.exportBackup(st,MON));o.data.settings.unit=o.data.settings.unit==='kg'?'lb':'kg';let bad=false;try{WP.parseBackup(JSON.stringify(o))}catch(e){bad=/hecksum/.test(e.message)}ok('an edited backup is rejected by its checksum',bad);
const th=[];WP.THEME_BG_KEYS.forEach(b=>WP.THEME_BTN_KEYS.forEach(p=>th.push(WP.themeVars(b,p))));let wg=99;th.forEach(v=>{wg=Math.min(wg,WP.contrastRatio(v.btntext,v.btn1),WP.contrastRatio(v.btntext,v.btn2))});ok('theme button label contrast 7+ in every combination',wg>=7,wg);
ok('exercise guide links: https, unknown exercise none',/^https:\/\/www\.muscleandstrength\.com\//.test(WP.guideUrl('Barbell_Squat')||'')&&WP.guideUrl('not-an-exercise')===null);
const f=R.filter(x=>!x.pass);console.log(JSON.stringify({passed:R.length-f.length,total:R.length,failed:f},null,1));
