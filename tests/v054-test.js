// Run: node v054-test.js (from the tests folder). 0.5.54: wrapper fixes (voice, back button), Stay Awake, smallest increment per gym, Add exercise form, skipped and moved workouts, body weight Edit mode.
const load=require('./load-app.js');
const R=[],ok=(n,c,d)=>R.push({name:n,pass:!!c,detail:c?undefined:String(d).slice(0,500)});
const KEY='workout-platform-05-t14';
const clock={t:new Date(2026,11,24,10,0).getTime()};
function mkDate(){const RD=Date;return class D extends RD{constructor(...a){a.length?super(...a):super(clock.t)}static now(){return clock.t}}}
const mk=()=>load({__prod:true,Date:mkDate()});
const S=A=>JSON.parse(A.store[KEY]);
let A=mk();const WP=A.WP;
ok('version is 0.5.54 or later',/Workout Platform 0\.5\.(5[4-9]|[6-9]\d)/.test(A.html)&&/^0\.5\.\d+$/.test(WP.VERSION));
// ---- voice in the wrapper ----
{const B=mk(),sp=[];
 B.win.Capacitor={isNativePlatform:()=>true,Plugins:{TextToSpeech:{speak:o=>{sp.push(o);return Promise.resolve()}}}};
 B.click({r:'settings'});B.click({a:'voicetest'});
 ok('in the wrapper the voice test goes to the phone text-to-speech plugin',sp.length===1&&/Rest 90 seconds/.test(sp[0].text)&&sp[0].lang==='en-US'&&sp[0].rate>0,JSON.stringify(sp));
 ok('and it does not say there is no voice',!/no speech voice/.test(B.main()));
 const C=mk();C.win.Capacitor={isNativePlatform:()=>true,Plugins:{}};C.click({r:'settings'});C.click({a:'voicetest'});
 ok('without the plugin it falls back to the browser voice',/no speech voice/.test(C.main()));}
// ---- back button ----
{const B=mk(),L={};
 B.win.Capacitor={isNativePlatform:()=>true,Plugins:{App:{addListener:(n,f)=>{L[n]=f;return Promise.resolve()}}}};
 ok('the wrapper registers a back button listener',B.win.__wpNative()===true&&typeof L.backButton==='function');
 B.click({r:'settings'});ok('Settings main page is showing',/id="buildinfo"/.test(B.main()));
 B.click({a:'setsub',s:'backup'});ok('inside a Settings page',!/id="buildinfo"/.test(B.main()));
 L.backButton();ok('back goes from the Settings page to Settings main',/id="buildinfo"/.test(B.main()));
 L.backButton();ok('back goes from Settings to the primary card',!/id="buildinfo"/.test(B.main()));
 ok('back on the primary card does nothing and does not close the app',B.win.__wpBack()===false);
 B.click({r:'history'});B.click({a:'hview',v:'cond'});
 L.backButton();ok('back steps from a History page to the History menu',/data-v="body"/.test(B.main()));
 L.backButton();ok('then to the primary card',!/data-v="body"/.test(B.main()));
 B.click({r:'settings'});B.click({a:'setsub',s:'exercises'});B.click({a:'exnew'});ok('Add an exercise is open',/id="exname"/.test(B.main()));
 L.backButton();ok('back closes the Add exercise form first',!/id="exname"/.test(B.main())&&/Add an exercise/.test(B.main()));
 L.backButton();L.backButton();ok('then Settings, then the primary card',!/id="buildinfo"/.test(B.main())&&B.win.__wpBack()===false);
 B.click({r:'settings'});B.click({a:'info',id:'awake'});ok('a tip window closes before anything else',/Stay Awake/.test(B.main())&&(L.backButton(),!/class="modal"/.test(B.main())&&/id="buildinfo"/.test(B.main())));}
// ---- Stay Awake ----
{const B=mk(),calls=[];
 B.click({r:'settings'});const m=B.main();
 ok('Settings has a Stay Awake box with an i tip',/id="stayawake"/.test(m)&&/data-id="awake"/.test(m));
 B.click({a:'info',id:'awake'});ok('the tip says it keeps the phone from locking on its own',/keeps the phone from locking on its own/.test(B.main()));
 B.click({a:'infoclose'});
 B.win.Capacitor={isNativePlatform:()=>true,Plugins:{KeepAwake:{keepAwake:()=>{calls.push('on');return Promise.resolve()},allowSleep:()=>{calls.push('off');return Promise.resolve()}}}};
 B.el('#stayawake').checked=true;B.click({a:'setawake'});
 ok('turning it on saves and keeps the screen awake',S(B).settings.stayAwake===true&&calls.join()==='on');
 B.el('#stayawake').checked=false;B.click({a:'setawake'});
 ok('turning it off lets the screen sleep again',S(B).settings.stayAwake===false&&calls.join()==='on,off');}
// ---- Add exercise form ----
{const B=mk();B.click({r:'settings'});B.click({a:'setsub',s:'exercises'});B.click({a:'exnew'});
 let m=B.main();
 ok('before choosing, no seconds, sets, start right or rest between sides show',!/id="exsecs"/.test(m)&&!/id="exsets"/.test(m)&&!/id="exright"/.test(m)&&!/id="exsiderest"/.test(m));
 ok('the type starts on a choose prompt',/<option value="" selected>Choose sets and reps or timed/.test(m));
 B.el('#extype').value='reps';B.change({id:'extype'});m=B.main();
 ok('Sets and reps shows only the sets field',/id="exsets"/.test(m)&&!/id="exsecs"/.test(m));
 B.el('#extype').value='time';B.change({id:'extype'});m=B.main();
 ok('Timed shows only the seconds field',/id="exsecs"/.test(m)&&!/id="exsets"/.test(m));
 ok('with both sides together, start right and rest between sides stay hidden',!/id="exright"/.test(m)&&!/id="exsiderest"/.test(m));
 B.el('#exsides').value='sep';B.change({id:'exsides'});m=B.main();
 ok('left and right separately shows start right and rest between sides',/id="exright"/.test(m)&&/id="exsiderest"/.test(m));
 B.el('#exsides').value='both';B.change({id:'exsides'});ok('and both together hides them again',!/id="exright"/.test(B.main()));
 ok('equipment None says None no notes needed with no note',/<option value="">None no notes needed<\/option>/.test(m)&&!/left out of replacement/.test(m)&&!/never offered as a replacement/.test(m));
 ok('only the first muscle box shows',/id="exm0"/.test(m)&&!/id="exm1"/.test(m)&&!/id="exm2"/.test(m));
 B.el('#exm0').value='chest';B.change({id:'exm0'});m=B.main();ok('the second box appears after the first is filled',/id="exm1"/.test(m)&&!/id="exm2"/.test(m));
 B.el('#exm1').value='triceps';B.change({id:'exm1'});m=B.main();ok('the third box appears after the second is filled',/id="exm2"/.test(m));
 B.el('#exm0').value='';B.el('#exm1').value='triceps';B.change({id:'exm0'});m=B.main();ok('clearing the first box hides the others',/id="exm0"/.test(m)&&!/id="exm1"/.test(m)&&!/id="exm2"/.test(m));
 B.el('#exm0').value='chest';B.el('#exm1').value='';B.change({id:'exm0'});
 ok('choosing Other shows a box to type the equipment',!/id="exeqother"/.test(B.main())&&(B.el('#exeq').value='Other',B.change({id:'exeq'}),/id="exeqother"/.test(B.main())));
 B.el('#exname').value='Sled push test';B.el('#exeqother').value='  Prowler sled ';B.el('#extype').value='reps';B.el('#exm0').value='chest';
 B.click({a:'exsave'});const u=S(B).userEx;const rec=Object.values(u).find(x=>x.name==='Sled push test');
 ok('saving keeps Other and the typed equipment',rec&&rec.equipment==='Other'&&rec.eqOther==='Prowler sled',JSON.stringify(rec)+B.main().slice(0,200));
 B.click({a:'exnew'});B.el('#exname').value='No type';B.el('#extype').value='';B.click({a:'exsave'});
 ok('saving without choosing Sets and reps or Timed asks for the choice',/Choose Sets and reps or Timed first/.test(B.main()));}
// ---- Setting Preset label ----
ok('the plan editor menu says Setting Preset',/Setting Preset \(\$\{esc\(WP\.SET_MODES/.test(A.html)&&!/Use the Settings choice/.test(A.html));
// ---- smallest increment per gym ----
{const st=WP.newState(clock.t),ex='Barbell_Bench_Press_-_Medium_Grip';
 const act=WP.activeLocId(st),loc=WP.locById(st,act);
 ok('without a gym setting the step is the old automatic one',WP.cfgFor(st,ex).inc===5||WP.cfgFor(st,ex).inc===2.5);
 WP.setLocMinInc(st,'commercial',0.5);WP.setActiveLocation(st,'commercial');
 ok('a gym increment of 0.5 is the working step there',WP.cfgFor(st,ex).inc===0.5&&WP.snapLoad(st,ex,137.4,'lb').weight===137.5,JSON.stringify(WP.snapLoad(st,ex,137.4,'lb')));
 ok('stepping up and down uses it',WP.stepLoad(st,ex,135,1)===135.5&&WP.stepLoad(st,ex,135,-1)===134.5,WP.stepLoad(st,ex,135,1));
 WP.setLocMinInc(st,'home',1);WP.setActiveLocation(st,'home');
 ok('at the home gym it applies to barbell exercises too, in place of the plate list',WP.snapLoad(st,ex,137.4,'lb').weight===137&&WP.cfgFor(st,ex).inc===1,JSON.stringify(WP.snapLoad(st,ex,137.4,'lb')));
 ok('another gym without the setting is not affected',(()=>{WP.setLocMinInc(st,'commercial',0);WP.setActiveLocation(st,'commercial');return WP.locMinInc(st)===0&&WP.cfgFor(st,ex).inc>=2.5})());
 let bad=false;try{WP.setLocMinInc(st,'home',0.7)}catch(e){bad=true}ok('a step that is not on the list is refused',bad);
 WP.setLocMinInc(st,'home',1);WP.changeUnit(st,'kg');ok('changing the unit clears the gym steps',WP.locById(st,'home').minInc===undefined);
 const E=WP.ensure(JSON.parse(JSON.stringify((()=>{const s2=WP.newState(clock.t);WP.setLocMinInc(s2,'home',2.5);return s2})())),clock.t);ok('a gym step survives save and load',WP.locById(E,'home').minInc===2.5);}
{const B=mk();B.click({a:'goequip'});B.click({a:'eqopen',loc:'commercial'});const m=B.main();
 ok('a gym page has a Smallest weight increment box',/id="gymmininc"/.test(m)&&/data-id="gyminc"/.test(m));
 B.el('#gymmininc').value='1.25';B.click({a:'setgymmininc'});
 ok('choosing a step saves it on that gym',S(B).gear.locations.find(l=>l.id==='commercial').minInc===1.25&&/steps of 1\.25 lb/.test(B.main()),B.main().slice(0,300));
 B.el('#gymmininc').value='0';B.click({a:'setgymmininc'});ok('Automatic clears it',S(B).gear.locations.find(l=>l.id==='commercial').minInc===undefined);}
// ---- skipped and moved workouts ----
{const t=new Date(2026,11,24,10,0).getTime(),mkS=()=>{const st=WP.newState(t);WP.loadTestPlan(st,t);st.sched.startKey='2026-12-20';return st};
 const sess=(d,dayId)=>({id:'h'+d,date:d,startedAt:new Date(d+'T09:00:00').getTime(),endedAt:new Date(d+'T10:00:00').getTime(),dayId,sets:[],notes:{},skipped:{},resets:[]});
 let st=mkS();ok('nothing is skipped when no later day was done',WP.autoSkipEarlier(st,t)===false&&st.skips.length===0);
 st=mkS();st.history.push(sess('2026-12-23','wed'));
 ok('when a later day was performed, the earlier incomplete days become skipped',WP.autoSkipEarlier(st,t)===true&&st.skips.map(k=>k.date).sort().join()==='2026-12-21,2026-12-22'&&st.skips.every(k=>k.reason==='skipped'),JSON.stringify(st.skips));
 ok('they are no longer listed as missed and it does not repeat',WP.autoSkipEarlier(st,t)===false&&st.skips.length===2);
 st=mkS();st.skips.push({date:'2026-12-22',dayId:'tue',reason:'skipped',at:t});
 ok('when a later day was skipped, the days before it become skipped too',WP.autoSkipEarlier(st,t)===true&&st.skips.some(k=>k.date==='2026-12-21'));
 st=mkS();st.history.push(sess('2026-12-21','mon'));st.history.push(sess('2026-12-23','wed'));
 ok('a day that was done is not marked skipped',(WP.autoSkipEarlier(st,t),!st.skips.some(k=>k.date==='2026-12-21')&&st.skips.some(k=>k.date==='2026-12-22')));
 st=mkS();st.session={id:'s1',dayId:'wed',date:'2026-12-23',startedAt:t,sets:[]};
 ok('a workout in progress counts as performed',WP.autoSkipEarlier(st,t)===true&&st.skips.length===2);}
{const base=S(mk());const day=base.plan.days[0];
 const e=(d)=>({id:'h'+d,date:d,startedAt:new Date(d+'T09:00:00').getTime(),endedAt:new Date(d+'T10:00:00').getTime(),dayId:day.id,sets:[{exId:day.items[0].exId,kind:'work',setNo:1,weight:100,reps:8,rir:2,rirSource:'logged',u:'lb',t:1}],notes:{},skipped:{},resets:[]});
 base.history=[e('2026-12-22')];base.moves=[{from:'2026-12-21',dayId:day.id,to:'2026-12-22',drop:null,at:1}];base.skips=[];
 const B=load({__prod:true,Date:mkDate(),__seed:{[KEY]:JSON.stringify(base)}});
 B.click({r:'history'});B.click({a:'hview',v:'date'});B.click({a:'calpick',k:'hist',d:'2026-12-21'});let m=B.main();
 ok('the day it was moved from shows an arrow on the calendar',/class="[^"]*\bmv\b[^"]*"[^>]*>21<span class="mvar"[^>]*>&rarr;<\/span>/.test(m)||/data-d="2026-12-21" class="[^"]*mv/.test(m),m.slice(m.indexOf('data-d="2026-12-21"')-40,m.indexOf('data-d="2026-12-21"')+260));
 ok('the legend explains the arrow',/moved forward/.test(m));
 ok('picking that day says where it was done and not skipped',/Moved forward: this workout was done on Tue Dec 22/.test(m)&&!/Skipped or dropped/.test(m),m.slice(-400));
 ok('a day with no move has no arrow',!/data-d="2026-12-22"[^>]*>22<span class="mvar"/.test(m));}
// ---- body weight Edit mode ----
{const base=S(mk());base.body={log:[{d:'2026-12-23',w:183},{d:'2026-12-24',w:182.5}],weeks:{},stepsOn:false,stepTarget:0};
 const B=load({__prod:true,Date:mkDate(),__seed:{[KEY]:JSON.stringify(base)}});
 B.click({r:'history'});B.click({a:'hview',v:'body'});let m=B.main();
 ok('the daily list has one Edit button and no Edit or Remove on every row',/data-a="bwmode"[^>]*>Edit<\/button>/.test(m)&&!/data-a="bwedit"/.test(m)&&!/data-a="bwdel"/.test(m)&&!/data-a="bwpick"/.test(m));
 B.click({a:'bwmode'});m=B.main();ok('with Edit on, each day can be tapped',/data-a="bwpick" data-d="2026-12-24"/.test(m)&&/data-a="bwpick" data-d="2026-12-23"/.test(m)&&/Done editing/.test(m));
 B.click({a:'bwpick',d:'2026-12-23'});m=B.main();
 ok('tapping a day opens a window with its weight, Save, Remove and Cancel',/class="modal"/.test(m)&&/id="bwmw"[^>]*value="183"/.test(m)&&/data-a="bwmsave"/.test(m)&&/data-a="bwmdel"/.test(m)&&/data-a="bwmcancel"/.test(m));
 B.el('#bwmw').value='181.5';B.click({a:'bwmsave'});
 ok('saving changes that day and closes the window',S(B).body.log.find(x=>x.d==='2026-12-23').w===181.5&&!/id="bwmw"/.test(B.main()),JSON.stringify(S(B).body.log)+B.main().slice(0,150));
 B.click({a:'bwpick',d:'2026-12-24'});B.click({a:'bwmcancel'});ok('Cancel closes it with no change',!/id="bwmw"/.test(B.main())&&S(B).body.log.find(x=>x.d==='2026-12-24').w===182.5);
 B.click({a:'bwpick',d:'2026-12-24'});B.click({a:'bwmdel'});ok('Remove asks to confirm first',/Please confirm/.test(B.main())&&S(B).body.log.some(x=>x.d==='2026-12-24'));
 B.click({a:'askyes'});ok('confirming removes the day',!S(B).body.log.some(x=>x.d==='2026-12-24')&&!/id="bwmw"/.test(B.main()),JSON.stringify(S(B).body.log));
 B.click({a:'bwmode'});ok('Done editing turns it off',!/data-a="bwpick"/.test(B.main()));}
console.log(JSON.stringify({passed:R.filter(r=>r.pass).length,total:R.length,failed:R.filter(r=>!r.pass).map(r=>r.name+(r.detail?' :: '+r.detail:''))}));
