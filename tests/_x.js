
const load=require('./load-app.js');
const KEY='workout-platform-05-t14';
function fakeDate(ms){const RD=Date;return class D extends RD{constructor(...a){a.length?super(...a):super(ms)}static now(){return ms}}}
const MON=new Date(2026,11,7,9,0).getTime();
const L=(seed)=>load({__prod:true,Date:fakeDate(MON),__seed:seed||{}});
const S=D=>JSON.parse(D.store[KEY]);
const A0=L();const s=S(A0);
console.log(JSON.stringify(s.plan.days[0].items.slice(0,3)),Object.keys(s.settings).join(','));
s.settings.setMode='pyramid';
const A=L({[KEY]:JSON.stringify(s)});
const toWork=D=>{let g=0;while(!/Work set 1 of/.test(D.main())&&g++<12){if(/data-a="mobskip" data-k="warm"/.test(D.main()))D.click({a:'mobskip',k:'warm'});else if(/data-a="ack"/.test(D.main()))D.click({a:'ack'});else if(/data-a="skipwu"/.test(D.main()))D.click({a:'skipwu'});else break}};
A.click({r:'now'});A.click({a:'start',id:(A.main().match(/data-a="start" data-id="([^"]+)"/)||[])[1]});toWork(A);
const WP=A.WP;
const st=S(A);
const it=WP.currentItem(st);console.log(it.exId,it.sets,it.reps,it.weight);
console.log(JSON.stringify(WP.guide(st)).slice(0,500));
