const load=require('./load-app.js');
const R=[],ok=(n,c,d)=>R.push({name:n,pass:!!c,detail:c?undefined:String(d).slice(0,500)});
const KEY='workout-platform-05-t14';
const A=load({__prod:true});const S=()=>JSON.parse(A.store[KEY]);
const startDay=D=>{D.click({r:'now'});D.click({a:'start',id:(D.main().match(/data-a="start" data-id="([^"]+)"/)||[])[1]})};
const toWork=D=>{let g=0;while(!/Work set 1 of/.test(D.main())&&g++<12){if(/data-a="mobskip" data-k="warm"/.test(D.main()))D.click({a:'mobskip',k:'warm'});else if(/data-a="ack"/.test(D.main()))D.click({a:'ack'});else if(/data-a="skipwu"/.test(D.main()))D.click({a:'skipwu'});else break}};
const bk=A.WP.exportBackup(S(),Date.now());
startDay(A);toWork(A);A.el('#w').value='145';A.el('#r').value='6';A.click({a:'log'});
const before=A.store[KEY];ok('workout is running with a logged set before the restore',S().session&&S().session.sets.length===1);
A.change({id:'file',type:'file',files:[{text:async()=>bk}]});
setTimeout(()=>{
 ok('restore clears the workout in progress',S().session===null);
 ok('data from just before the restore is kept as a safety copy',A.store[KEY+'-prerestore']===before||JSON.parse(A.store[KEY+'-prerestore']).session!==null);
 ok('a restore message is saved to show after the app reloads',/Backup restored/.test(A.store[KEY+'-restoremsg']||''));
 const B=load({__prod:true,__seed:A.store});ok('after the reload the message is shown once and then removed',/Backup restored/.test(B.main())&&!B.store[KEY+'-restoremsg']);
 ok('after the reload the Now screen is back to not started',!/Exercise \d+ of/.test(B.main())&&JSON.parse(B.store[KEY]).session===null);
 const bad=load({__prod:true});const keep=bad.store[KEY];bad.change({id:'file',type:'file',files:[{text:async()=>'{"nope":1}'}]});
 setTimeout(()=>{ok('a bad backup file changes nothing and says so',bad.store[KEY]===keep&&/Restore failed, nothing changed/.test(bad.main()));
  const f=R.filter(x=>!x.pass);console.log(JSON.stringify({passed:R.length-f.length,total:R.length,failed:f},null,1))},50)},50);
