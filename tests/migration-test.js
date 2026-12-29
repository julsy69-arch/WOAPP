const load=require('./load-app.js'),path=require('path'),fs=require('fs');
const R=[],ok=(n,c,d)=>R.push({name:n,pass:!!c,detail:c?undefined:String(d).slice(0,500)});
const KEY='workout-platform-05-t14';
function fakeDate(ms){const RD=Date;return class D extends RD{constructor(...a){a.length?super(...a):super(ms)}static now(){return ms}}}
const NOW=new Date(2026,11,2,10,0).getTime();
for(const old of ['workout-platform-0517-trial14.html','workout-platform-0519-trial14.html']){
 const file=path.join(__dirname,'..',old);if(!fs.existsSync(file)){ok('SKIPPED (older build not found beside the app): '+old,true);continue}
 const O=load({__file:file,Date:fakeDate(NOW)});
 const start=D=>{D.click({r:'now'});D.click({a:'start',id:(D.main().match(/data-a="start" data-id="([^"]+)"/)||[])[1]})};
 const go=D=>{let g=0;while(g++<14){if(/data-a="mobskip" data-k="warm"/.test(D.main()))D.click({a:'mobskip',k:'warm'});else if(/data-a="ack"/.test(D.main()))D.click({a:'ack'});else if(/data-a="skipwu"/.test(D.main()))D.click({a:'skipwu'});else break}};
 const log=D=>{D.el('#w').value='135';D.el('#r').value='5';D.click({a:'log'})};
 start(O);go(O);log(O);log(O);O.click({a:'end'});const s0=JSON.parse(O.store[KEY]);start(O);go(O);log(O);const mid=JSON.parse(O.store[KEY]);
 const N=load({__prod:true,Date:fakeDate(NOW+60000),__seed:{[KEY]:O.store[KEY]}});const n1=JSON.parse(N.store[KEY]);
 ok(old+' -> current build keeps saved workout, plan and open workout',n1.history.some(h=>h.id===s0.history[0].id)&&n1.session&&n1.session.sets.length===1&&n1.plan.days.length===mid.plan.days.length,'');
 ok(old+' -> current build adds the imported history once',n1.personalV===2&&n1.history.filter(h=>h.imported).length===43,n1.personalV);
 N.click({r:'now'});N.el('#w').value='135';N.el('#r').value='5';N.click({a:'log'});N.click({a:'end'});const n3=JSON.parse(N.store[KEY]);
 ok(old+' -> keeps logging the open workout and saves it',n3.session===null&&n3.history.length===n1.history.length+1,'');
}
const f=R.filter(x=>!x.pass);console.log(JSON.stringify({passed:R.length-f.length,total:R.length,failed:f},null,1));
