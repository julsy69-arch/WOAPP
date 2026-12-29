// Run: node v049-test.js (from the tests folder). 0.5.49: build information under General, Erase all data and start fresh.
const load=require('./load-app.js');
const R=[],ok=(n,c,d)=>R.push({name:n,pass:!!c,detail:c?undefined:String(d).slice(0,500)});
const KEY='workout-platform-05-t14';
const S=D=>JSON.parse(D.store[KEY]);
{const A=load({__prod:true});A.click({r:'settings'});const m=A.main();const g=m.indexOf('<h2>General</h2>');
 ok('Settings shows the build line directly under the General heading',g>=0&&m.slice(g,g+200).replace(/\s+/g,' ').indexOf('<p class="small" id="buildinfo">Workout Platform, build '+A.WP.VERSION+'</p>')>0,m.slice(g,g+250));
 ok('the build line comes before the Themes button',m.indexOf('id="buildinfo"')>g&&m.indexOf('id="buildinfo"')<m.indexOf('data-s="theme"'));
 ok('the version is a 0.5.x build',/^0\.5\.\d+$/.test(A.WP.VERSION),A.WP.VERSION);}
{const A=load({__prod:true});
 A.click({r:'settings'});A.click({a:'setsub',s:'backup'});const m=A.main();
 ok('Backup page has an Erase all data card with an export button, a confirmation box and the erase button',/Erase all data/.test(m)&&/data-a="export">Export backup first/.test(m)&&/id="erasetxt"/.test(m)&&/data-a="eraseall"/.test(m));
}
{const A=load({__prod:true});
 const s=S(A);s.settings.setMode='reverse';s.settings.setPct=17;s.userEx={'custom-trial-ex':{name:'Trial exercise',equipment:'Dumbbell',muscles:[],sides:'both'}};s.stored=[{id:'sw1',name:'Trial stored',source:'saved',savedAt:1,items:[]}];s.history.push({id:1,startedAt:1,date:'2026-01-01',sets:[]});
 const B=load({__prod:true,__seed:{[KEY]:JSON.stringify(s),[KEY+'-lastgood']:JSON.stringify(s),[KEY+'-prerestore']:JSON.stringify(s)}});
 const h0=S(B).history.length;ok('trial data is loaded before the erase',S(B).settings.setPct===17&&S(B).stored.length===1&&h0>=1);
 B.click({r:'settings'});B.click({a:'setsub',s:'backup'});
 B.el('#erasetxt').value='nope';B.click({a:'eraseall'});
 ok('without typing ERASE nothing is erased',S(B).settings.setPct===17&&S(B).stored.length===1&&/Type ERASE/.test(B.main()));
 B.el('#erasetxt').value=' erase ';B.click({a:'eraseall'});
 const e=S(B);
 ok('typing ERASE resets settings to the package defaults',e.settings.setPct===10&&e.settings.setMode==='standard');
 ok('trial stored workouts and user exercises are gone',e.stored.length===0&&!(e.userEx&&e.userEx['custom-trial-ex']),JSON.stringify([e.stored,e.userEx]));
 ok('the automatic safety copies are removed',!B.store[KEY+'-prerestore']&&(!B.store[KEY+'-lastgood']||JSON.parse(B.store[KEY+'-lastgood']).settings.setPct!==17));
 ok('the app tells you it is back to its original package',/original package/.test(B.main()));
 const F=S(load({__prod:true}));
 ok('the erased state matches a fresh install',JSON.stringify(Object.keys(e).sort())===JSON.stringify(Object.keys(F).sort())&&e.history.length===F.history.length,e.history.length+' vs '+F.history.length);
}
const f=R.filter(x=>!x.pass);console.log(JSON.stringify({passed:R.length-f.length,total:R.length,failed:f},null,1));
