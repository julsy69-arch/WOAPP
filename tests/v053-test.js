// Run: node v053-test.js (from the tests folder). 0.5.53: wrapper-ready file saving (Capacitor Filesystem + Share), plain browser unchanged.
const load=require('./load-app.js');
const R=[],ok=(n,c,d)=>R.push({name:n,pass:!!c,detail:c?undefined:String(d).slice(0,500)});
const KEY='workout-platform-05-t14';
class FR{readAsDataURL(b){this.result='data:application/json;base64,'+Buffer.from(String((b.parts||[''])[0])).toString('base64');setTimeout(()=>this.onload&&this.onload(),0)}}
const A=load({__prod:true,FileReader:FR});
ok('version is 0.5.53 or later',/Workout Platform 0\.5\.5\d/.test(A.html));
// plain browser: Export backup still makes an anchor download
A.click({r:'settings'});A.click({a:'export'});
ok('in a plain browser the backup still downloads through a link',/Backup exported/.test(A.main())&&A.win.lastBlob!==undefined,A.main().slice(0,200));
// inside the wrapper
const calls={write:[],share:[]};
A.win.Capacitor={isNativePlatform:()=>true,Plugins:{Filesystem:{writeFile:o=>{calls.write.push(o);return Promise.resolve({uri:'file:///cache/'+o.path})}},Share:{share:o=>{calls.share.push(o);return Promise.resolve()}}}};
A.win.lastBlob=undefined;
A.click({a:'export'});
setTimeout(()=>{
 ok('in the wrapper the backup is written to the cache folder and handed to the share sheet',calls.write.length===1&&/^PLifts_\d{8}(_\d+)?\.json$/.test(calls.write[0].path)&&calls.write[0].directory==='CACHE'&&calls.share.length===1&&/PLifts_\d{8}(_\d+)?\.json$/.test(calls.share[0].url),JSON.stringify(calls).slice(0,300));
 ok('the file is sent as base64 text of the backup',(()=>{const t=Buffer.from(calls.write[0].data,'base64').toString();try{return JSON.parse(t).app==='workout-platform-05'}catch(e){return false}})(),calls.write[0]&&calls.write[0].data.slice(0,60));
 ok('in the wrapper no link download is used',A.win.lastBlob===undefined);
 // wrapper without the plugins falls back to the link
 const B=load({__prod:true,FileReader:FR});B.win.Capacitor={isNativePlatform:()=>true,Plugins:{}};B.click({r:'settings'});B.click({a:'export'});
 ok('if the plugins are missing it falls back to the normal download',/Backup exported/.test(B.main()));
 console.log(JSON.stringify({passed:R.filter(r=>r.pass).length,total:R.length,failed:R.filter(r=>!r.pass).map(r=>r.name+(r.detail?' :: '+r.detail:''))}));
},50);
