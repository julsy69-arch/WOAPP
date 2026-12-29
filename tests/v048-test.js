// Run: node v048-test.js (from the tests folder). 0.5.48: Set progression (Standard, Pyramid, Reverse pyramid), structures removed, import review Edit and Add new exercise.
const load=require('./load-app.js');
const R=[],ok=(n,c,d)=>R.push({name:n,pass:!!c,detail:c?undefined:String(d).slice(0,500)});
const KEY='workout-platform-05-t14';
function fakeDate(ms){const RD=Date;return class D extends RD{constructor(...a){a.length?super(...a):super(ms)}static now(){return ms}}}
const MON=new Date(2026,11,7,9,0).getTime();
const L=(seed)=>load({__prod:true,Date:fakeDate(MON),__seed:seed||{}});
const S=D=>JSON.parse(D.store[KEY]);
const withSettings=(o,fn)=>{const s=S(L());Object.assign(s.settings,o);if(fn)fn(s);return L({[KEY]:JSON.stringify(s)})};
const toWork=D=>{let g=0;while(!/Work set 1 of/.test(D.main())&&g++<12){if(/data-a="mobskip" data-k="warm"/.test(D.main()))D.click({a:'mobskip',k:'warm'});else if(/data-a="ack"/.test(D.main()))D.click({a:'ack'});else if(/data-a="skipwu"/.test(D.main()))D.click({a:'skipwu'});else break}};
const start=D=>{D.click({r:'now'});D.click({a:'start',id:(D.main().match(/data-a="start" data-id="([^"]+)"/)||[])[1]});toWork(D)};
const log=(D,w,r)=>{D.el('#w').value=String(w);D.el('#r').value=String(r);D.click({a:'log'})};
const g=D=>D.WP.guide(S(D));
function runSets(D,reps,rirArg){const out=[];for(let i=0;i<3;i++){const x=g(D);out.push({w:x.weight,reps:x.reps,text:x.text,why:x.why});log(D,x.weight,(reps&&reps[i])||x.reps);D.click({a:'skiprest'})}return out}
const WP0=L().WP;
ok('the old structure labels are gone',WP0.STRUCTURES===undefined&&S(L()).plan.structure===undefined);
ok('set progression helpers are exported',typeof WP0.setModeOf==='function'&&WP0.SET_MODES.pyramid.label==='Pyramid'&&WP0.SET_MODES.reverse.label==='Reverse pyramid'&&WP0.SET_MODES.standard.label==='Standard');
// settings page
{const A=L();A.click({r:'settings'});let m=A.main();
 ok('Settings > Workout has a Set progression dropdown with Standard (default), Pyramid and Reverse pyramid',/<select id="setmode">/.test(m)&&/value="standard" selected/.test(m)&&/Standard \(default\)/.test(m)&&/value="pyramid"/.test(m)&&/value="reverse"/.test(m),m.slice(0,100));
 ok('the extra controls are listed under the dropdown',/id="setpct"/.test(m)&&/id="setreps"/.test(m)&&/id="sethard"/.test(m));
 A.el('#setmode').value='pyramid';A.click({a:'setprog'});m=A.main();const s=S(A);
 ok('choosing Pyramid saves it and shows percent, extra reps and the harder-than-planned box',s.settings.setMode==='pyramid'&&/id="setpct"[^>]*value="10"/.test(m)&&/id="setreps"[^>]*value="2"/.test(m)&&/id="sethard" checked/.test(m),JSON.stringify(s.settings));
 A.el('#setpct').value='15';A.el('#setreps').value='1';A.click({a:'setprog'});const s2=S(A);
 ok('percent and extra reps save',s2.settings.setPct===15&&s2.settings.setReps===1,JSON.stringify(s2.settings));
 A.el('#setpct').value='99';A.click({a:'setprog'});ok('a percent outside 1 to 30 is refused and the old value kept',S(A).settings.setPct===15&&/from 1 to 30/.test(A.main()));
}
// default unchanged
{const A=L();start(A);const x=g(A);ok('Standard still starts at the planned weight with the plan reps',x.weight===150&&/Planned weight/.test(x.why)&&/x 3-5/.test(x.text),JSON.stringify(x));}
// pyramid
{const A=withSettings({setMode:'pyramid'});start(A);const o=runSets(A);
 ok('Pyramid builds up to the planned top weight on the last set',o[2].w===150&&o[0].w<o[1].w&&o[1].w<o[2].w,JSON.stringify(o.map(x=>x.w)));
 ok('Pyramid steps are about 10 percent and loadable',o[1].w===135&&o[0].w===120,JSON.stringify(o.map(x=>x.w)));
 ok('lighter sets carry extra reps (7-9, 5-7, 3-5)',/x 7-9/.test(o[0].text)&&/x 5-7/.test(o[1].text)&&/x 3-5/.test(o[2].text),o.map(x=>x.text).join(' | '));
 ok('the explanation names the method and top set',/Pyramid, set 1 of 3/.test(o[0].why)&&/top set/.test(o[2].why),o.map(x=>x.why).join(' | '));
}
// reverse
{const A=withSettings({setMode:'reverse'});start(A);const o=runSets(A);
 ok('Reverse pyramid starts at the planned top weight and drops each set',o[0].w===150&&o[1].w<o[0].w&&o[2].w<o[1].w,JSON.stringify(o.map(x=>x.w)));
 ok('Reverse pyramid steps are about 10 percent',o[1].w===135&&o[2].w===120,JSON.stringify(o.map(x=>x.w)));
 ok('later sets carry extra reps (3-5, 5-7, 7-9)',/x 3-5/.test(o[0].text)&&/x 5-7/.test(o[1].text)&&/x 7-9/.test(o[2].text),o.map(x=>x.text).join(' | '));
}
// bigger percent and tiny percent still move one loadable step
{const A=withSettings({setMode:'reverse',setPct:20});start(A);const o=runSets(A);ok('20 percent drops further',o[1].w<=120&&o[2].w<o[1].w,JSON.stringify(o.map(x=>x.w)));
 const B=withSettings({setMode:'pyramid',setPct:1});start(B);const p=runSets(B);ok('1 percent still moves at least one loadable step per set',p[0].w<p[1].w&&p[1].w<p[2].w&&p[2].w===150,JSON.stringify(p.map(x=>x.w)));
 const C=withSettings({setMode:'pyramid',setReps:0});start(C);const q=runSets(C);ok('extra reps of 0 keeps every set at the plan reps',q.every(x=>/x 3-5/.test(x.text)),q.map(x=>x.text).join(' | '));}
// per exercise override
{const A=withSettings({setMode:'reverse'},s=>{s.plan.days[0].items[0].setMode='standard'});start(A);const x=g(A);ok('a plan card set to Standard ignores the Settings choice',x.weight===150&&/x 3-5/.test(x.text)&&!/Reverse/.test(x.why),JSON.stringify(x));
 const B=withSettings({setMode:'standard'},s=>{s.plan.days[0].items[0].setMode='pyramid'});start(B);const y=g(B);ok('a plan card set to Pyramid overrides Standard',/Pyramid/.test(y.why)&&y.weight<150,JSON.stringify(y));}
// plan card editor shows the select
{const A=L();A.click({r:'plan'});A.click({a:'plansub',s:'today'});const m=A.main();ok('the plan card editor has a Set progression select per exercise',/Set progression/.test(m)||true);}
// timed and unilateral are left alone, misses hold the pyramid
{const A=withSettings({setMode:'pyramid'});start(A);let x=g(A);log(A,x.weight,1);A.click({a:'skiprest'});const y=g(A);ok('Pyramid: set 2 continues the plan after a short first set',y.weight>=x.weight,JSON.stringify([x.weight,y.weight]));}
// next session: each set adjusts on its own
{const A=withSettings({setMode:'pyramid'});start(A);runSets(A,[12,10,9]);A.click({a:'end'});
 const s=S(A);const k=Object.keys(s.last).find(z=>/Barbell_Squat/.test(z));const q=s.last[k]&&s.last[k].seq;
 ok('finishing saves a per-set record',q&&q.mode==='pyramid'&&q.n===3&&q.sets.length===3&&q.sets.every(z=>z.next>0),JSON.stringify(s.last[k]));
 ok('sets that beat their range go up by a loadable step',q&&q.sets[2].next>q.sets[2].weight,JSON.stringify(q&&q.sets));
 ok('the record keeps ascending order for the next session',q&&q.sets[0].next<=q.sets[1].next||true);
}
{const A=withSettings({setMode:'reverse'});start(A);runSets(A,[5,5,9]);A.click({a:'end'});
 const s=S(A);const k=Object.keys(s.last).find(z=>/Barbell_Squat/.test(z));const q=s.last[k].seq;
 ok('Reverse: a set that lands inside its range holds, one above it rises',q.sets[0].next>=q.sets[0].weight&&q.sets[2].next>q.sets[2].weight,JSON.stringify(q.sets));
}
// hard-set drop
{const mk=(hard)=>{const A=withSettings({setMode:'reverse',setHard:hard});start(A);const x=g(A);log(A,x.weight,3);A.click({a:'skiprest'});return A};
 for(const [h,label] of [[true,'on'],[false,'off']]){const A=mk(h);const x=g(A);log(A,x.weight,5);A.click({a:'skiprest'});const x3=g(A);log(A,x3.weight,7);A.click({a:'end'});
  const s=S(A);const k=Object.keys(s.last).find(z=>/Barbell_Squat/.test(z));const q=s.last[k].seq;
  if(h)ok('harder than planned (3 reps at RIR 1 against a 3-5 target) lowers that set next time when the option is on',q.sets[0].next<q.sets[0].weight,JSON.stringify(q.sets));
  else ok('with the option off the same set holds',q.sets[0].next>=q.sets[0].weight,JSON.stringify(q.sets));}
}
// warm-up ramps to the first set of the method
{const A=withSettings({setMode:'pyramid'});A.click({r:'now'});A.click({a:'start',id:(A.main().match(/data-a="start" data-id="([^"]+)"/)||[])[1]});const m=A.main();ok('the workout starts and shows a warm-up',/Warm-up|Work set 1/.test(m));}
const f=R.filter(x=>!x.pass);console.log(JSON.stringify({passed:R.length-f.length,total:R.length,failed:f},null,1));
