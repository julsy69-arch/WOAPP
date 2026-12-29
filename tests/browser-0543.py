
import json,re
from playwright.sync_api import sync_playwright
KEY='workout-platform-05-t14';R=[]
def ok(n,c,d=''):R.append({'name':n,'pass':bool(c),'detail':'' if c else str(d)[:300]})
with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':360,'height':800},has_touch=True);pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    S=lambda:pg.evaluate("(k)=>JSON.parse(localStorage.getItem(k))",KEY)
    ov=lambda:pg.evaluate("()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth})")
    import glob,os
    APP=os.environ.get('APP_FILE') or sorted(glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','workout-platform-05[0-9][0-9].html')))[-1]
    pg.goto('file://'+os.path.abspath(APP));pg.wait_for_timeout(2500)
    # 1 timer import
    pg.click('nav [data-r="plan"]');pg.click('button[data-s="load"]');pg.click('button[data-s="import"]');pg.wait_for_timeout(300)
    pi=[i for i in pg.query_selector_all('input[type=file]') if 'pdf' in (i.get_attribute('accept') or '').lower()][0]
    pi.set_input_files('/home/user/tp8/tests/data/boostyourbenchpress.pdf');pg.wait_for_timeout(9000)
    pg.click('button[data-a="impreview"]');pg.wait_for_timeout(600)
    t=pg.inner_text('#main');ok('review shows Plank as a timed row with a Timer box',('30 sec each (timed)' in t) and pg.query_selector('input[data-f^="impsec:"]') is not None,t[-400:])
    sec=pg.query_selector('input[data-f^="impsec:"]');sec.fill('40');sec.dispatch_event('change');pg.wait_for_timeout(400)
    ok('changing the Timer seconds on the review card updates it (40 sec)','40 sec each (timed)' in pg.inner_text('#main'))
    ok('review has no horizontal scroll with Timer boxes',ov()['sw']<=ov()['cw']+1,ov())
    pg.click('button[data-a="impconfirm"]');pg.wait_for_timeout(300)
    pg.select_option('select[data-f="impdest"]','workouts');pg.wait_for_timeout(200)
    bl=pg.inner_text('#main')
    # pick exercises for any unresolved rows
    for _ in range(40):
        sel=[s for s in pg.query_selector_all('select[data-f^="imp:"]') if s.input_value()=='']
        if not sel:break
        opts=sel[0].query_selector_all('option');v=[o.get_attribute('value') for o in opts if o.get_attribute('value') not in ('','__skip')]
        if not v:sel[0].select_option('__skip')
        else:sel[0].select_option(v[0])
        pg.wait_for_timeout(250)
    pg.click('button[data-a="impconfirm"]');pg.wait_for_timeout(300)
    ap=pg.query_selector('button[data-a="impapprove"]');dis=ap.get_attribute('disabled')
    if dis is None:
        ap.click();pg.wait_for_timeout(800)
    s=S();items=[it for w in (s.get('stored') or []) for it in (w.get('items') or w.get('day',{}).get('items') or [])]+[it for p in (s.get('storedPlans') or []) for wk in p.get('weeks',[]) for d in wk.get('days',[]) for it in d.get('items',[])]
    ok('approved import stores the plank as a timed exercise (40 sec)',any(it.get('timedSec')==40 for it in items),json.dumps(items)[:300])
    # 2 condensed history
    pg.click('nav [data-r="history"]');pg.wait_for_timeout(300);pg.click('button[data-v="cond"]');pg.wait_for_timeout(400)
    n=pg.evaluate("()=>({cards:document.querySelectorAll('.cnd').length,rows:document.querySelectorAll('.cndx').length,badges:document.querySelectorAll('.cb').length})")
    ok('condensed log: latest day only, with exercise rows and set badges, no sideways scroll',n['cards']==1 and n['rows']>=3 and n['badges']>=5 and ov()['sw']<=ov()['cw']+1,(n,ov()))
    g=pg.evaluate("()=>{const r=document.querySelector('.cndx').getBoundingClientRect();return {h:r.height,w:r.width}}")
    ok('exercise rows are big enough to tap (44 px or more)',g['h']>=44,g)
    pg.click('.cndx >> nth=0');pg.wait_for_timeout(300);d=pg.inner_text('#main')
    ok('tapping an exercise opens only that exercise (one set table, 1RM line, back button)',pg.query_selector_all('table').__len__()==1 and 'Estimated 1RM' in d and pg.query_selector('button[data-a="cndback"]') is not None and pg.query_selector_all('.cnd').__len__()==0,d[:200])
    pg.click('button[data-a="cndback"]');pg.wait_for_timeout(300);ok('back returns to the log',pg.query_selector_all('.cnd').__len__()==1)
    ok('the date box is there and works on the phone-sized screen',pg.query_selector('#cnddate') is not None and ov()['sw']<=ov()['cw']+1)
    pg.fill('#cnddate','2026-12-08');pg.wait_for_timeout(400);ok('typing a date shows only that day',pg.query_selector_all('.cnd').__len__()==1 and '2026-12-08' in pg.input_value('#cnddate'))
    pg.click('nav [data-r="history"]');pg.wait_for_timeout(200)
    if pg.query_selector('button[data-v="menu"]'):pg.click('button[data-v="menu"]');pg.wait_for_timeout(200)
    pg.click('button[data-v="himp"]');pg.wait_for_timeout(300);ok('Import history page opens with a file picker, no sideways scroll',pg.query_selector('#histfile') is not None and ov()['sw']<=ov()['cw']+1)
    pg.screenshot(path='/home/user/tp8/cond.png')
    # 3 club
    pg.click('nav [data-r="history"]');pg.wait_for_timeout(200)
    pg.click('button[data-a="hview"][data-v="menu"]') if pg.query_selector('button[data-a="hview"][data-v="menu"]') else None
    ok('club button is hidden by default',pg.query_selector('button[data-v="club"]') is None)
    pg.click('nav [data-r="settings"]');pg.wait_for_timeout(200);pg.check('#clubon');pg.wait_for_timeout(400)
    ok('club switch saves',S()['settings']['clubPage'] is True)
    pg.click('nav [data-r="history"]');pg.wait_for_timeout(300)
    if pg.query_selector('button[data-v="menu"]'):pg.click('button[data-v="menu"]');pg.wait_for_timeout(200)
    pg.click('button[data-v="club"]');pg.wait_for_timeout(400);c=pg.inner_text('#main')
    ok('club page shows the total and three lifts, with no tip at the bottom',' lb' in c and 'Squat' in c and 'Deadlift' in c and 'Same formula as your reports' not in c and ov()['sw']<=ov()['cw']+1,c[:300])
    pg.click('nav [data-r="settings"]');pg.uncheck('#clubon');pg.wait_for_timeout(300);ok('club switch off again',S()['settings']['clubPage'] is False)
    # 4 all exercises
    pg.click('nav [data-r="now"]');pg.wait_for_timeout(300);pg.click('button[data-a="start"]');pg.wait_for_timeout(500)
    ok('workout screen has All exercises',pg.query_selector('button[data-a="allex"]') is not None)
    idx=S()['session']['idx'];pg.click('button[data-a="allex"]');pg.wait_for_timeout(400)
    tot=pg.evaluate("()=>document.querySelectorAll('.allx').length");ok('page lists every exercise in the workout with an estimate or a reason',tot>=3 and 'Est. 1RM' in pg.inner_text('#main'),pg.inner_text('#main')[:200])
    pg.click('input[data-f="allexq"]');pg.keyboard.type('press',delay=40);pg.wait_for_timeout(300)
    n2=pg.evaluate("()=>document.querySelectorAll('.allx').length");foc=pg.evaluate("()=>document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.f")
    ok('typing "press" filters the list live and keeps the keyboard focus in the box',0<=n2<tot and foc=='allexq' and pg.input_value('input[data-f="allexq"]')=='press',(tot,n2,foc))
    pg.fill('input[data-f="allexq"]','zzzz');pg.wait_for_timeout(300);ok('no match shows a message','No exercise in this workout matches' in pg.inner_text('#main'))
    pg.fill('input[data-f="allexq"]','');pg.wait_for_timeout(300);ok('clearing the search shows all again',pg.evaluate("()=>document.querySelectorAll('.allx').length")==tot)
    ok('no sideways scrolling on the page',ov()['sw']<=ov()['cw']+1,ov())
    pg.click('button[data-a="allexclose"]');pg.wait_for_timeout(300);ok('back to workout leaves the workout where it was',S()['session']['idx']==idx and 'Exercise' in pg.inner_text('#main'))

    pg.click('nav [data-r="history"]');pg.wait_for_timeout(200)
    if pg.query_selector('button[data-v="menu"]'):pg.click('button[data-v="menu"]');pg.wait_for_timeout(200)
    pg.click('button[data-v="date"]');pg.wait_for_timeout(300)
    ok('Workouts by date: calendar with gold workout days, no sideways scroll',pg.query_selector_all('.cal button.w').__len__()>=1 and ov()['sw']<=ov()['cw']+1)
    g=pg.evaluate("()=>{const b=document.querySelector('.cal button');const r=b.getBoundingClientRect();return r.height}");ok('calendar days are big enough to tap (44 px)',g>=44,g)
    pg.click('.cal button.w >> nth=0');pg.wait_for_timeout(300);ok('tapping a gold day shows that workout only',pg.query_selector_all('.card .x1').__len__()>=1)
    pg.click('button[data-v="menu"]');pg.wait_for_timeout(200);pg.click('button[data-v="rep"]');pg.wait_for_timeout(300)
    ok('Reports: calendar, no Muscle maps button',pg.query_selector('.cal') is not None and 'Muscle maps' not in pg.inner_text('#main'))
    pg.evaluate("(k)=>{const s=JSON.parse(localStorage.getItem(k));s.session=null;localStorage.setItem(k,JSON.stringify(s))}",KEY);pg.reload();pg.wait_for_timeout(1500)
    pg.click('nav [data-r="settings"]');pg.wait_for_timeout(200);pg.click('button[data-s="exercises"]');pg.wait_for_timeout(300);pg.click('button[data-a="exnew"]');pg.wait_for_timeout(300)
    pg.fill('#exname','Browser Test Curl');pg.select_option('#exeq','Dumbbell');pg.select_option('#exm0','biceps_arm_flexors');pg.click('button[data-a="exsave"]');pg.wait_for_timeout(400)
    ok('Add an exercise from Settings saves it (listed under Your exercises)','Browser Test Curl' in pg.inner_text('#main') and ov()['sw']<=ov()['cw']+1,(pg.inner_text('#main')[:300],ov()))
    pg.click('nav [data-r="plan"]');pg.wait_for_timeout(200);pg.click('nav [data-r="plan"]');pg.wait_for_timeout(300)
    pg.click('button[data-s="week"]');pg.wait_for_timeout(300);pg.click('button[data-a="wknext"]');pg.wait_for_timeout(300)
    ok('Your week: Next week shows a view-only week',"Viewing only" in pg.inner_text('#main') and 'Last week' in pg.inner_text('#main'))
    pg.click('nav [data-r="settings"]');pg.wait_for_timeout(200)
    if pg.query_selector('button[data-a="setsub"][data-s=""]'):pg.click('button[data-a="setsub"][data-s=""]');pg.wait_for_timeout(200)
    t=pg.inner_text('#main').lower();ok('Settings: Exercises card sits between General and Workout',t.index('general')<t.index('exercises')<t.index('workout'),t[:200])
    pg.click('button[data-s="exercises"]');pg.wait_for_timeout(300)
    pg.click('button[data-a="exedit"] >> nth=0');pg.wait_for_timeout(300)
    ok('exercise edit screen shows Also known as, no sideways scroll','Also known as' in pg.inner_text('#main') and ov()['sw']<=ov()['cw']+1)
    pg.fill('#exalias','Browser Alias Name');pg.click('button[data-a="aladd"]');pg.wait_for_timeout(300);pg.click('button[data-a="alunlink"]');pg.wait_for_timeout(300)
    ok('Unlink screen opens',"Unlink Browser Alias Name" in pg.inner_text('#main'))
    pg.click('button[data-a="alunlinkx"]') if pg.query_selector('button[data-a="alunlinkx"]') else None
    pg.wait_for_timeout(200)
    pg.click('button[data-a="excancel"]') if pg.query_selector('button[data-a="excancel"]') else None
    pg.wait_for_timeout(200)
    if pg.query_selector('button[data-a="setsub"][data-s=""]'):pg.click('button[data-a="setsub"][data-s=""]');pg.wait_for_timeout(200)
    pg.click('button[data-s="exercises"]');pg.wait_for_timeout(300);pg.click('button[data-a="exnew"]');pg.wait_for_timeout(300)
    ok('Add an exercise form shows warm-up/stretch boxes and Sides, no sideways scroll','id="exwarm"' in pg.content() and 'id="exstretch"' in pg.content() and 'id="exsides"' in pg.content() and ov()['sw']<=ov()['cw']+1)
    pg.fill('#exname','Browser Stretch');pg.check('#exstretch');pg.select_option('#extype','time');pg.select_option('#exsides','sep');pg.click('button[data-a="exsave"]');pg.wait_for_timeout(300)
    ok('a stretch with no muscle is refused on the real page','at least 1 muscle' in pg.inner_text('#main'))
    pg.select_option('#exm0','neck');pg.click('button[data-a="exsave"]');pg.wait_for_timeout(300)
    ok('with a muscle the stretch is saved','Browser Stretch' in pg.inner_text('#main'))
    pg.click('button[data-a="setsub"][data-s=""]');pg.wait_for_timeout(200);pg.click('button[data-s="backup"]');pg.wait_for_timeout(300)
    ok('Backup settings: reminder switch and days field, no sideways scroll','id="bkremind"' in pg.content() and 'id="bkdays"' in pg.content() and ov()['sw']<=ov()['cw']+1)
    pg.fill('#bkdays','10');pg.dispatch_event('#bkdays','change');pg.wait_for_timeout(300)
    ok('days value is saved',pg.evaluate("(k)=>JSON.parse(localStorage.getItem(k)).settings.backupDays",KEY)==10)
    ok('no script errors',not errs,errs);b.close()
f=[x for x in R if not x['pass']];print(json.dumps({'passed':len(R)-len(f),'total':len(R),'failed':f},indent=1))
