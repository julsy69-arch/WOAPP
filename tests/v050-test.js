// Run: node v050-test.js (from the tests folder). 0.5.50: machine catalog by manufacturer, cable and stack prompts, add-on weights.
const load=require('./load-app.js');
const R=[],ok=(n,c,d)=>R.push({name:n,pass:!!c,detail:c?undefined:String(d).slice(0,500)});
const A=load({__prod:true}),WP=A.WP;
const KEY='workout-platform-05-t14';
ok('the catalog lists the major manufacturers',['Life Fitness','Hammer Strength','Cybex','Precor','Matrix Fitness','Technogym','Nautilus','Panatta','Gym80','Body-Solid'].every(b=>WP.CAT_BRANDS.indexOf(b)>=0));
const lf=WP.catalogEntries('Life Fitness');
ok('Life Fitness has Insignia (29), Axiom (5), Circuit (5) and Signature cable (9) machines',['Insignia','Axiom','Circuit','Signature'].map(l=>lf.filter(e=>e.line===l).length).join()==='29,5,5,9',['Insignia','Axiom','Circuit','Signature'].map(l=>lf.filter(e=>e.line===l).length).join());
ok('every catalog exercise exists in the library',WP.CAT_BRANDS.every(b=>WP.catalogEntries(b).every(e=>e.ex==='CABLE'||e.ex.every(i=>WP.exById(i)))));
ok('other manufacturers get stack, plate-loaded and cable entries, Hammer Strength starting with plate loaded',WP.catalogEntries('Precor').some(e=>e.type==='stack')&&WP.catalogEntries('Technogym').some(e=>e.type==='plate')&&WP.catalogEntries('Hammer Strength')[0].type==='plate');
ok('the Matrix Ultra Calf Extension carries its 400 lb stack and 20 lb plates',(()=>{const e=WP.catalogEntries('Matrix Fitness').find(x=>x.name==='Calf Extension');return e&&e.max===400&&e.inc===20})());
const st=WP.newState(Date.now());WP.setActiveLocation(st,'home');
const d=WP.catalogDraft(st,'Life Fitness|Insignia|Chest Press');
ok('an Insignia Chest Press draft has its exercise, heaviest weight and add-ons filled in',d.exId==='Machine_Bench_Press'&&d.max===260&&d.addon===5&&d.addonCount===2&&d.name==='Life Fitness Insignia Chest Press',JSON.stringify(d));
ok('it asks for the weight per pin because the catalog does not know it',d.missing.length===1&&/per pin/i.test(d.missing[0]),JSON.stringify(d.missing));
let err='';try{WP.addGearItem(st,Object.assign({},d))}catch(e){err=e.message}
ok('adding without the step is refused with a clear message',/weight added per pin|step/i.test(err),err);
const it=WP.addGearItem(st,Object.assign({},d,{inc:10}));WP.setItemLocations(st,it.id,['home']);
ok('with the step entered it is added; the lightest weight defaults to one pin',it.min===10&&it.max===260&&it.inc===10&&it.addon===5&&it.addonCount===2,JSON.stringify(it));
ok('the machine is found for its exercise',WP.itemFor(st,'Machine_Bench_Press').id===it.id);
const sp=WP.equipSpec(st,'Machine_Bench_Press');
ok('add-ons widen the weights that can be loaded (265 and 270 now possible, 262 snaps to 260)',sp.list.indexOf(265)>=0&&sp.list.indexOf(270)>=0&&sp.list.indexOf(15)>=0&&WP.onStack(265,sp)&&!WP.onStack(262,sp)&&WP.snapStack(262,sp)===260,JSON.stringify(sp.list.slice(0,8)));
ok('stepping up from 260 goes to 265 and down from 15 goes to 10 or 10',WP.stepLoad(st,'Machine_Bench_Press',260,1)===265&&WP.stepLoad(st,'Machine_Bench_Press',15,-1)===10,WP.stepLoad(st,'Machine_Bench_Press',260,1)+' '+WP.stepLoad(st,'Machine_Bench_Press',15,-1));
ok('the load list includes the add-on weights',WP.loadList(st,'Machine_Bench_Press','lb').indexOf(265)>=0);
// machine without add-ons keeps the old behaviour
const plain=WP.addGearItem(st,{name:'Plain stack',kind:'machine',type:'stack',exId:'Leg_Extensions',min:10,max:100,inc:10});WP.setItemLocations(st,plain.id,['home']);
const sp2=WP.equipSpec(st,'Leg_Extensions');ok('a stack without add-ons has no extra list and snaps as before',!sp2.list&&WP.snapStack(44,sp2)===40&&WP.onStack(50,sp2)&&!WP.onStack(55,sp2));
// cable
const cd=WP.catalogDraft(st,'Life Fitness|Signature|Dual Adjustable Pulley');
ok('a cable station is flagged as cable, covers every cable exercise and asks for the step',cd.cable===true&&cd.exId==='Cable_Crossover'&&cd.exIds.length>=70&&cd.max===390&&cd.missing.length===1,JSON.stringify([cd.cable,cd.exId,cd.exIds.length,cd.max,cd.missing]));
const cit=WP.addGearItem(st,Object.assign({},cd,{inc:10,min:10,addon:'',addonCount:''}));WP.setItemLocations(st,cit.id,['home']);
ok('a cable station serves all its exercises in that gym',WP.itemFor(st,'Face_Pull')&&WP.itemFor(st,'Face_Pull').id===cit.id&&WP.itemFor(st,'Triceps_Pushdown').id===cit.id&&cit.cable===true&&cit.exIds.length>=70);
ok('equipment status counts a cable exercise as available at that gym',WP.equipmentStatus(st,WP.locById(st,'home'),WP.exById('Face_Pull'))==='available');
ok('a cable add with an unknown starting weight uses one pin',cit.min===10&&cit.inc===10);
// plate loaded entry
const pd=WP.catalogDraft(st,'Hammer Strength|Plate loaded|Chest Press');
ok('a plate-loaded catalog machine has no stack prompts',pd.type==='plate'&&pd.missing.length===0&&pd.exId==='Leverage_Chest_Press',JSON.stringify(pd));
// a machine not mapped to an exercise prompts for one
const nd=WP.catalogDraft(st,'Life Fitness|Insignia|Glute');
ok('a machine with no matching library exercise asks you to choose one',nd.missing.some(m=>/exercise/i.test(m))&&!nd.exId,JSON.stringify(nd.missing));
let e2='';try{WP.addGearItem(st,Object.assign({},nd,{inc:10}))}catch(e){e2=e.message}ok('and it cannot be added until you do',/needs the exercise/i.test(e2),e2);
// bad add-on
let e3='';try{WP.addGearItem(st,{name:'x',kind:'machine',type:'stack',exId:'Leg_Extensions',min:10,max:100,inc:10,addon:-5})}catch(e){e3=e.message}ok('a negative add-on is refused',/Add-on weight/.test(e3),e3);
// UI
{const B=load({__prod:true});B.click({r:'settings'});B.click({a:'goequip'});B.click({a:'eqmaster'});let m=B.main();
 ok('the master list page has the catalog card with manufacturer and machine pickers',/Add from the machine catalog/.test(m)&&/data-f="catbrand"/.test(m)&&/data-f="catmach"/.test(m)&&/Insignia: Chest Press/.test(m),m.slice(0,200));
 B.click({a:'catpick',f:'catbrand',value:'Precor'});m=B.main();ok('choosing a manufacturer lists its machines',/value="Precor\|Selectorized\|Chest Press"/.test(m)&&!/Insignia: Chest Press/.test(m));
 B.click({a:'catpick',f:'catmach',value:'Precor|Selectorized|Chest Press'});B.click({a:'catadd'});m=B.main();
 ok('Add this machine opens the form with the name filled in and the missing values highlighted',/Add equipment/.test(m)&&/value="Precor Chest Press"/.test(m)&&/Please fill in:/.test(m)&&/weight per pin/.test(m)&&/Add-on weight/.test(m)&&/gcable/.test(m),m.slice(0,300));
 ok('the Precor add-on of 5 lb is prefilled',/data-f="gaddon"[^>]*value="5"/.test(m));
 B.click({a:'catpick',f:'catbrand',value:'Life Fitness'});B.click({a:'catpick',f:'catmach',value:'Life Fitness|Signature|Dual Adjustable Pulley'});B.click({a:'catadd'});m=B.main();
 ok('a cable station form shows the cable box and the extra exercises',/Cable machine: enter the total stack weight and the step/.test(m)&&/Also used for \d+ other exercises/.test(m)&&/data-a="gearclearx"/.test(m));
 B.click({a:'gearclearx'});ok('the extra exercises can be removed',!/Also used for \d+ other/.test(B.main()));
}
const f=R.filter(x=>!x.pass);console.log(JSON.stringify({passed:R.length-f.length,total:R.length,failed:f},null,1));
