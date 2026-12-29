"""Run:  python check_master.py <path to Workout_Report_Master folder>   (needs Pillow and fontTools, as the master does).
Compares the app's report data (report-check.json from report-test.js) with the Python report master's own analysis."""
import json,sys,os
master=sys.argv[1] if len(sys.argv)>1 else 'Workout_Report_Master'
sys.path.insert(0,master);os.chdir(master)
import report
data=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'report-check.json')))
bad=0
for d in data:
    try:
        m=report.analyze(d['input'])
    except Exception as e:
        print(d['date'],'MASTER REFUSED:',e);bad+=1;continue
    js=d['js'];ranked=[g['id'] for g in js['ranked']]
    checks={'ranked order':ranked==m['ranked_groups'],
     'colors':{g['id']:g['color'] for g in js['ranked']}==m['group_colors'],
     'sets/reps/steps per group':all(m['totals'][g['id']]['sets']==g['sets'] and m['totals'][g['id']]['reps']==g['reps'] and m['totals'][g['id']]['steps']==g['steps'] for g in js['ranked']),
     'summary':js['summary']['exercise_count']==m['summary']['exercise_count'] and js['summary']['working_sets']==m['summary']['working_sets'] and js['summary']['lifting_reps']==m['summary']['lifting_reps'] and js['summary']['steps']==m['summary']['steps'],
     'composite scores':all(abs(m['composite_scores'][g['id']]-g['score'])<1e-4 for g in js['ranked'])}
    print(d['date'],'ALL MATCH' if all(checks.values()) else 'MISMATCH '+str([k for k,v in checks.items() if not v]),'| groups',len(ranked))
    bad+=0 if all(checks.values()) else 1
sys.exit(1 if bad else 0)
