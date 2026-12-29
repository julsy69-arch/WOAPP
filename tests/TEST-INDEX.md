# Workout Platform test pack (build 0.5.38)

Put the `tests` folder next to the newest `workout-platform-05xx.html` and its `pdf-js` folder. For the upgrade test also put `workout-platform-0517-trial14.html` and `workout-platform-0519-trial14.html` beside the app (otherwise those checks are skipped and say so).

Run all Node suites:  `node run-all.js`   (Node 20+; writes test-results.json; also runs everything listed in extra-suites.json)
Real browser:         `python3 browser-test.py` and `python3 browser-0538.py`   (needs `pip install playwright` and `playwright install chromium`)
Another build:        set APP_FILE=/path/to/app.html

| File | What it covers | Checks |
|---|---|---|
| screen-test.js | Screens render, navigation, workout runs | 25 |
| report-test.js | Report data and Jpeg preflight for imported days | 21 |
| new-tests.js | Plan, equipment, maps, library, archive, setup features | 24 |
| reader-test.mjs | PDF reader on the 4 sample PDFs; timed cells read as timers | 14 |
| sheet-test.mjs | Excel/CSV reader layouts, bad files, Drive shortcut, time cells | 23 |
| main-test.js | Reset, stale workout, skip, warm-up, spoken prompt, backup, corrupt-data recovery, themes, guide links | 29 |
| migration-test.js | Saves from 0.5.17 and 0.5.19 upgrade without loss (skipped if those builds are missing) | 2-6 |
| timed-sets-test.js | Timed sets in a workout: start, auto log, rest, auto restart, pause on exercise change | 22 |
| review-ui-test.js | Import review cards, numbering, status pills, summary | 8 |
| restore-test.js | Backup restore clears a workout in progress, safety copy, message | 7 |
| v038-test.js (new) | Timer in imports and plan editor, condensed history, 1000 lb Club, All exercises page | 38 |
| browser-test.py | Real Chromium: Fold7 sizes, PDF import, shortcut message, corrupt data | 11 |
| browser-0538.py (new) | Real Chromium: timer import end to end, condensed log taps, club switch, All exercises search typing | 20 |

## Adding tests
New feature tests go in a new file that prints the same JSON as the others (`passed`, `total`, `failed`). List it in `extra-suites.json`, e.g. `[["my-test","node",["my-test.js"]]]`.

| v044-test.js | Clean tester build: no personal data in the file or a fresh start; a backup from a build with your data restores fully (set PERSONAL_APP to that build, otherwise that part is skipped) | 12 |
| v051-test.js | Workout buttons (Skip this exercise, All exercises, End workout; no Reset), skip and end with nothing logged, plan editor changes (no Joint-sensitive, tip, rest default, Timed set, Settings box, rest between sides), exercise boxes | 29 |
| v052-test.js | Smallest weight increment setting, workout duration in the history headers, body weight list, Friday 7 day average records, graph, steps and target options, backup | 47 |
| v053-test.js | Wrapper-ready file saving: backup and exports go through Capacitor Filesystem and Share inside the wrapper, normal download in a browser | 6 |
| v054-test.js | 0.5.54: wrapper voice and back button, Stay Awake, smallest increment per gym, Add exercise form, skipped and moved workouts, body weight Edit mode | 65 |
| v055-test.js | 0.5.55 (web app only): body weight Edit window Date box, moving an entry, confirm before replacing, future date refused, steps and target travel with the entry | 12 |
| v056-test.js | 0.5.56 (web app only): edit a saved workout from Workouts by date: weight and reps, add and delete sets, replace and delete an exercise, change the date, confirm before saving, confirm before deleting, both workouts kept on a shared day, future date refused, kg weights, next-time weight follows the correction | 38 |
| v057-test.js | 0.5.57 (web app only): backup file name PLifts_MMDDYYYY with _1, _2, lifetime totals, Google Sheets link import, host hook for Health sync | 28 |
| v053-test.js (updated) | Wrapper-ready file saving; the backup file name check now expects the PLifts_MMDDYYYY name | 6 |
| v058-test.js | 0.5.58 (web app only): daily list 7/14/30 day buttons and full list card, Import history in Settings, one file box (Google Sheets allowed, files without an extension, link box gone) | 23 |
| v057-test.js (updated) | Link box checks removed | 22 |
| v040-test.mjs (updated) | Import history button now checked in Settings, not History | 47 |
| v059-test.js | Sign-in sync: decision logic (new, changed, deleted, both changed, first sync), the app's sync hooks, apply and delete, nothing applied during a workout | 22 |
