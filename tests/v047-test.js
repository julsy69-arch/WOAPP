// Run: node v047-test.js (from the tests folder). 0.5.47: RIR / RPE / None choice, plus and minus effort control on the workout screen.
const load=require('./load-app.js');
const R=[],ok=(n,c,d)=>R.push({name:n,pass:!!c,detail:c?undefined:String(d).slice(0,500)});
const KEY='workout-platform-05-t14';
function fakeDate(ms){const RD=Date;return class D extends RD{constructor(...a){a.length?super(...a):super(ms)}static now(){return ms}}}
const MON=new Date(2026,11,7,9,0).getTime();
const L=(seed)=>load({__prod:true,Date:fakeDate(MON),__seed:seed||{}});
const S=D=>JSON.parse(D.store[KEY]);
const skipMob=D=>{if(/data-a="mobskip" data-k="warm"/.test(D.main()))D.click({a:'mobskip',k:'warm'})};
const toWork=D=>{let g=0;while(!/Work set 1 of/.test(D.main())&&g++<12){if(/data-a="mobskip" data-k="warm"/.test(D.main()))D.click({a:'mobskip',k:'warm'});else if(/data-a="ack"/.test(D.main()))D.click({a:'ack'});else if(/data-a="skipwu"/.test(D.main()))D.click({a:'skipwu'});else break}};
const start=D=>{D.click({r:'now'});D.click({a:'start',id:(D.main().match(/data-a="start" data-id="([^"]+)"/)||[])[1]});toWork(D)};
const log=(D,w,r)=>{D.el('#w').value=String(w);D.el('#r').value=String(r);D.click({a:'log'})};
const lastWork=D=>S(D).session.sets.filter(x=>x.kind==='work').pop();
const val=D=>(D.main().match(/id="rirval">([^<]*)</)||[])[1];
const WP=L().WP;
// ---- mapping ----
{const m=[[10,0],[9.5,0],[9,1],[8.5,1.5],[8,2],[7.5,2.5],[7,3],[6,4],[5,5],[4,5]];
 ok('RPE converts to reps in reserve as in your table',m.every(([p,r])=>WP.rpeToRir(p)===r),JSON.stringify(m.map(([p])=>WP.rpeToRir(p))));
 ok('reps in reserve convert back to RPE for display',WP.rirToRpe(0)===10&&WP.rirToRpe(1)===9&&WP.rirToRpe(2)===8&&WP.rirToRpe(1.5)===8.5&&WP.rirToRpe(5)===5&&WP.rirToRpe(7)===5&&WP.rirToRpe(null)===null);
 ok('RPE labels read as 9.5, 9 and "5 or lower"',WP.fmtRpe(9.5)==='9.5'&&WP.fmtRpe(9)==='9'&&WP.fmtRpe(5)==='5 or lower');}
// ---- RIR plus and minus ----
{const A=L();start(A);const m=A.main();
 ok('the single buttons are replaced by a minus, value and plus control with F',/data-a="rirdn"/.test(m)&&/data-a="rirup"/.test(m)&&/data-a="rirf"/.test(m)&&!/data-a="rir"/.test(m)&&/id="rirval"/.test(m),m.slice(0,200));
 ok('it starts at the assumed value',/1 \(assumed\)/.test(m)&&val(A)==='1 (assumed)',val(A));
 A.click({a:'rirup'});ok('plus goes up one from the assumed value',val(A)==='2',val(A));
 A.click({a:'rirdn'});A.click({a:'rirdn'});A.click({a:'rirdn'});ok('minus stops at 0',val(A)==='0',val(A));
 for(let i=0;i<8;i++)A.click({a:'rirup'});ok('plus stops at 4+',val(A)==='4+',val(A));
 A.click({a:'rirdn'});log(A,100,8);const rec=lastWork(A);ok('the chosen value is logged as RIR',rec.rir===3&&rec.rirSource==='logged'&&rec.rpe===undefined,JSON.stringify(rec));
 A.click({a:'skiprest'});ok('after a set the control returns to the assumed value',val(A)==='1 (assumed)',val(A));A.click({a:'rirf'});ok('F shows as failed',/F \(failed a rep\)/.test(A.main()));
 log(A,100,8);ok('F logs a failed set',lastWork(A).failure===true,JSON.stringify(lastWork(A)));
}
// ---- RPE mode ----
{const A=L();A.click({r:'settings'});const sm=A.main();
 ok('Settings has a dropdown with RIR, RPE and None',/<select id="rirmode">/.test(sm)&&/value="rir" selected/.test(sm)&&/value="rpe"/.test(sm)&&/value="none"/.test(sm));
 ok('Settings has the RPE table with your wording',/RPE and reps in reserve table/.test(sm)&&/Maximal completed set/.test(sm)&&/Learning movement patterns|learning movement patterns/.test(sm));
 A.el('#rirmode').value='rpe';A.click({a:'setrirmode'});const s=S(A);
 ok('choosing RPE saves it and keeps the effort question on',s.settings.rirMode==='rpe'&&s.settings.rirOn===true);
 start(A);let m=A.main();
 ok('the workout screen asks for RPE and starts at 9 assumed',/RPE \(effort/.test(m)&&val(A)==='9 (assumed)',val(A));
 A.click({a:'rirup'});ok('plus moves up a half step: 9.5',val(A)==='9.5',val(A));
 A.click({a:'rirup'});A.click({a:'rirup'});ok('and stops at 10',val(A)==='10',val(A));
 A.click({a:'rirdn'});A.click({a:'rirdn'});A.click({a:'rirdn'});ok('minus goes 9.5, 9, 8.5',val(A)==='8.5',val(A));
 log(A,100,8);let rec=lastWork(A);
 ok('an RPE set stores the RPE and the matching reps in reserve',rec.rpe===8.5&&rec.rir===1.5&&rec.rirSource==='logged',JSON.stringify(rec));
 const info=WP.lastSetInfo(S(A));ok('the last set line reads RPE',info&&/RPE 8\.5/.test(info.text)&&!/RIR/.test(info.text),info&&info.text);
 log(A,100,8);rec=lastWork(A);ok('leaving it alone logs the assumed RPE 9 (RIR 1) with no RPE saved',rec.rir===1&&rec.rirSource==='assumed'&&rec.rpe===undefined,JSON.stringify(rec));
 A.click({a:'rirf'});log(A,100,8);rec=lastWork(A);ok('F in RPE mode is a failed set shown as RPE 10',rec.failure===true&&WP.rpeLabel(rec)==='10');
 const g=WP.guide(S(A),{});ok('weight explanations use RPE',!g.why||(!/RIR|in reserve/.test(g.why)),g.why);
 const st=S(A);const old={rir:2,rirSource:'logged'};ok('an old RIR 2 shows as RPE 8',WP.rpeLabel(old)==='8'&&WP.rirShown(st,old)==='8');
 const sh=WP.exportSheets(st,Date.now()).find(x=>x.name==='History').rows;
 ok('the Excel export names the column RPE and holds RPE values',sh[0].indexOf('RPE')>=0&&sh[0].indexOf('RIR')<0&&sh.slice(1).some(r=>r[sh[0].indexOf('RPE')]===8.5),sh[0].join());}
// ---- plan editor and tables in RPE mode ----
{const o=S(L());o.settings.rirMode='rpe';const A=L({[KEY]:JSON.stringify(o)});A.click({r:'plan'});A.click({a:'plancard',i:'1'});A.click({a:'editcard',di:'0',ii:'0'});const m=A.main();
 ok('the plan card editor shows RPE low and high instead of RIR',/RPE low/.test(m)&&/RPE high/.test(m)&&!/RIR low/.test(m),m.slice(0,300));
 const it=o.plan.days[0].items[0],rir=it.rir||[1,1];
 ok('RIR 1 to 3 appears as RPE 7 to 9',!it.rir||it.rir.join()!=='1,3'||(/data-f="it:0\.0\.rpeLo"[^>]*value="7"/.test(m)&&/data-f="it:0\.0\.rpeHi"[^>]*value="9"/.test(m)),JSON.stringify(rir));}
// ---- None ----
{const A=L();A.click({r:'settings'});A.el('#rirmode').value='none';A.click({a:'setrirmode'});start(A);
 ok('None asks nothing and logs no value',!/id="rirval"/.test(A.main())&&S(A).settings.rirOn===false);
 log(A,100,8);ok('a set logs with no RIR or RPE',lastWork(A).rir===null&&lastWork(A).rirSource==='none');}
// ---- old data and settings ----
{const o=S(L());delete o.settings.rirMode;o.settings.rirOn=false;ok('an older save with RIR off becomes None',WP.ensure(o).settings.rirMode==='none');
 const p=S(L());delete p.settings.rirMode;p.settings.rirOn=true;ok('an older save with RIR on becomes RIR',WP.ensure(p).settings.rirMode==='rir');
 const q=S(L());q.settings.rirMode='junk';ok('a bad value falls back to RIR',WP.ensure(q).settings.rirMode==='rir');}
// ---- import ----
{const r=WP.parseHistorySheets([{name:'x',grid:[['Date','Exercise','Set','Load','Reps','RPE'],['2026-12-04','Barbell Squat',1,'50 lb',10,8.5],['2026-12-04','Barbell Squat',2,'50 lb',10,10]]}]);
 const sets=r.days.length?r.days[0].sets:[];ok('a history workbook with an RPE column is read as reps in reserve',sets.length===2&&sets[0].rir===1.5&&sets[1].rir===0,JSON.stringify(sets.map(x=>x.rir)));}
const f=R.filter(x=>!x.pass);console.log(JSON.stringify({passed:R.length-f.length,total:R.length,failed:f},null,1));
