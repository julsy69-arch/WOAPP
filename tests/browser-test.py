# Real-browser checks. Needs: pip install playwright && playwright install chromium
# Run from the tests folder:  python3 browser-test.py   (APP_FILE env var optional)
import json,os,re,glob,sys,pathlib
from playwright.sync_api import sync_playwright
HERE=pathlib.Path(__file__).resolve().parent;ROOT=HERE.parent
APP=os.environ.get('APP_FILE') or sorted(glob.glob(str(ROOT/'workout-platform-05[0-9][0-9].html')))[-1]
KEY='workout-platform-05-t14';D=HERE/'data'
R=[]
def ok(n,c,d=''):R.append({'name':n,'pass':bool(c),'detail':'' if c else str(d)[:400]})
def goimp(pg):
    pg.reload();pg.wait_for_timeout(1200);pg.click('nav [data-r="plan"]');pg.click('button[data-s="load"]');pg.click('button[data-s="import"]');pg.wait_for_timeout(300)
def pdfin(pg):return [i for i in pg.query_selector_all('input[type=file]') if 'pdf' in (i.get_attribute('accept') or '').lower()][0]
with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':360,'height':800},has_touch=True);pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(pathlib.Path(APP).as_uri());pg.wait_for_timeout(2500);ok('loads without script errors',not errs,errs)
    for lab,(w,h) in {'Fold7 closed':(360,800),'Fold7 open':(884,1104),'Fold7 open landscape':(1104,884)}.items():
        pg.set_viewport_size({'width':w,'height':h});bad=[]
        for t in ['now','plan','history','settings']:
            pg.click('nav [data-r="%s"]'%t);pg.wait_for_timeout(200);o=pg.evaluate("()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth})")
            if o['sw']>o['cw']+1:bad.append((t,o))
        ok(lab+': no sideways scrolling on the four tabs',not bad,bad)
    pg.set_viewport_size({'width':360,'height':800});goimp(pg)
    ok('import screen has no Google Sheets note card','Google Sheets must be downloaded first' not in pg.inner_text('#main'))
    for fn,exp in [('boostyourbenchpress.pdf','read 5 workouts, 30 rows'),('6weekleanmass.pdf','read 4 workouts, 27 rows')]:
        goimp(pg);pdfin(pg).set_input_files(str(D/fn));pg.wait_for_timeout(9000);ok('PDF '+fn+': '+exp,exp in pg.inner_text('#main'),pg.inner_text('#main')[-250:])
    pg.click('button[data-a="impreview"]');pg.wait_for_timeout(2500) if False else pg.wait_for_timeout(500)
    goimp(pg);pdfin(pg).set_input_files(str(D/'boostyourbenchpress.pdf'));pg.wait_for_timeout(9000);pg.click('button[data-a="impreview"]');pg.wait_for_timeout(600);t=pg.inner_text('#main')
    ok('Review draft shows Day 1 to Day 5 and the flagged Plank',('Day 1' in t) and ('Day 5' in t) and ('Plank' in t),t[:300])
    goimp(pg);xi=[i for i in pg.query_selector_all('input[type=file]') if 'xlsx' in (i.get_attribute('accept') or '')][0];xi.set_input_files(str(D/'sheets'/'My Plan.gsheet'));pg.wait_for_timeout(1200)
    ok('Google Drive shortcut file gives a clear message','Google Drive shortcut' in pg.inner_text('#main'))
    pg.evaluate("(k)=>localStorage.setItem(k,'{broken')",KEY);pg.reload();pg.wait_for_timeout(1800)
    ok('corrupt saved data: last good copy restored with a message','last good copy' in pg.inner_text('#main') and pg.evaluate("(k)=>localStorage.getItem(k+'-unreadable-1')",KEY)=='{broken')
    ok('no script errors in the whole run',not errs,errs);b.close()
f=[x for x in R if not x['pass']];print(json.dumps({'passed':len(R)-len(f),'total':len(R),'failed':f},indent=1))
