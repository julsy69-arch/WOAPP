# Workout Platform

Version: 0.5.59 (tester build, no personal data)

## New in 0.5.59
- Settings > Sign in and sync (new card under Backup, restore, import and export): sign in with Google and the same history, plans and settings follow you to every device you sign in on. Needs the Firebase web settings filled in (see below); the Android wrapper already has them through its native plugins.
- Synced: all settings, plans, stored plans, gear, schedule, body weight and steps, and each finished workout. Newest change wins for each item (one setting group, one plan list, one workout). Deleting a workout leaves a small deleted marker so the other device deletes it too.
- Not synced: a workout in progress (it syncs when you finish it), Health Connect itself (each phone keeps its own), the app's one-time migration markers.
- The first time a device signs in, a safety copy of its data is kept in this browser. If the cloud already has data, settings and plans come from the cloud and workouts from both sides are combined.
- The data is stored in your Firebase project and is readable by you (not end-to-end encrypted). The app still starts and works offline; the Firebase code is loaded only after you sign in once.
- Firebase web setup (once): Firebase console > Project settings > Your apps > Add app > Web. The config for pin-and-plate-lift is already in WEB_CONFIG near the top of the sync section at the end of the app script. Then Authentication > Settings > Authorized domains: add the address the web app is opened from. Google sign-in does not work from a file opened straight from disk; it needs an https address or localhost. Firestore Rules: use firestore.rules from the wrapper zip.
- A hook for the wrapper (window.PPApp.syncGet and syncApply) lets the sync read and apply data.

## Earlier: 0.5.58
- History > Body weight and steps > Daily list: range buttons 7 days, 14 days and 30 days (30 days to start), and an Open the full list button that shows every day on its own card (with its own back button and the same Edit mode). The old Show 30 more button is gone.
- Import history from Excel now lives in Settings > Backup, restore, import and export (next to Export to Excel). The History menu no longer has its own import card. Imported workouts are ordinary saved workouts, so they are inside every backup file and come back with a restore.
- One file box for sheets: the Google Sheets link box is removed. The Excel or CSV file box (and the history import box) now allow Google Sheets in Google Drive, and a picked file with no extension is recognised as Excel or CSV by its contents. Whether Android's Drive picker hands over a Google Sheet this way has to be tried on the phone.

## Earlier: 0.5.57
## New in 0.5.57
- Backup files are named PLifts_MMDDYYYY.json with the date the backup is made (for example PLifts_12292026.json). More backups the same day are PLifts_12292026_1.json, _2 and so on. The app counts the backups it has saved that day, so the count starts again each day and could restart if the app's data is erased or restored. Restore accepts any backup file name.
- History > Lifetime totals: workouts completed, total weight lifted (weight x reps over working sets, in your Settings unit, per-hand exercises counted for both hands), lifetime sets and lifetime reps. Warm-ups are left out and timed sets count as sets with no reps. It updates when you edit past workouts.
- (Replaced in 0.5.58 by the one file box.) Import a workout > Read an Excel or CSV sheet: Google Sheets link box. Paste the link of a sheet shared as Anyone with the link and the app reads it like a file (every tab if Google sends the whole workbook, otherwise the tab named in the link). If Google blocks the download the app says so and you can download the sheet as .xlsx and choose the file instead.
- A neutral hook for the Android wrapper (window.PPApp: read body weight rows, put Health steps and weight into the body list, list saved workouts). It does nothing in a browser.

## Earlier: 0.5.56
- History > Workouts by date > Edit this workout: fix a past workout when you made a mistake logging. Open the day on the calendar, tap Edit this workout, then:
  - change the weight and reps of any set, or the seconds of a timed set;
  - Add a set (it starts as a copy of the last set of that exercise) or Delete this set;
  - Replace exercise: search for another exercise and the sets, weights and reps stay, only the exercise changes (an exercise already in that workout is refused);
  - Delete exercise removes it and all its sets from that workout;
  - change the Date box to move the workout to another day. The start and end times keep their time of day. Future dates are refused.
- Nothing is saved until you tap Save changes and confirm. Deleting a set or an exercise asks first, and Cancel throws all changes away. Answering No at any question changes nothing.
- If the new date already has a workout, the app tells you and asks first. Nothing there is overwritten or moved; both workouts stay on that day.
- Estimated 1RMs, history by exercise, reports and the next-time weight suggestion are recalculated from the corrected sets. No Edited mark is shown.
- A workout always keeps at least one set, so it cannot be saved empty.

## Earlier: 0.5.55
- History > Body weight and steps > Edit: the window that opens when you tap a day now has a Date box. Change the date to move that entry to another day, which also lets you fill in earlier days that were not recorded. The old date is cleared. If the new date already has an entry, the app asks before replacing it. Future dates are refused.
- Steps and the step target saved with an entry move with it.

## Earlier: 0.5.54
- Wrapper: spoken prompts use the phone's own text-to-speech in the Android wrapper. The Android back button steps back through pages and cards until the primary card, then stops (the app does not close).
- Settings > General: Stay Awake keeps the screen from sleeping or locking while the app is open (i tip explains it).
- Equipment > gym page: Smallest weight increment for that gym. It applies to every plate-loaded exercise done there, to typed weights and to plate snapping. At the home gym it replaces the plate list for barbell exercises.
- Add exercise: Sets and Timed fields stay hidden until you choose the type; start-right and rest-between-sides show only for left and right separately; primary muscle boxes appear one at a time; Equipment None reads "None no notes needed" with no note; choosing Other shows a box to type the equipment.
- Edit exercise: the set progression choice "Use the Settings choice" now reads "Setting Preset".
- Skipped and moved workouts: when a later day is performed or skipped, earlier incomplete days this week are marked skipped automatically. In Workouts by date, a day whose workout was moved forward shows an arrow.
- Body weight: one Edit button; with Edit on, tap a day to change or remove it in a pop-up window.

## Earlier: 0.5.53
- Ready for the Android wrapper (Capacitor). Inside the wrapper, Export backup and every other file export (reports, Excel) are written to the phone's cache and opened in the Android share sheet, so you can save them to Drive or Files. In a normal browser nothing changes: files download as before.
- No other app changes. The wrapper project (config, setup steps, Capacitor 8) is a separate ZIP.

## Earlier: 0.5.52
- Settings > Workout: Smallest weight increment. Choose 0.5, 1, 1.25, 2.5 or 5 lb (kg: 0.25, 0.5, 1, 1.25 or 2.5). It is the step the app uses when it raises or lowers a weight, when the plus and minus buttons step the weight, and when it has to guess what a gym can load. Automatic keeps the old behaviour (5 lb, or 2.5 lb with change plates). At home, the plates you list under Equipment still decide what can be loaded, so add small plates there too. Changing the unit clears the choice.
- History: each workout header now shows how long it took (for example 52 min or 1 h 05 min) in the Condensed log and in Workouts by date. Workouts with no end time show nothing.
- History > Body weight and steps (new):
  - Add a weigh-in with a date and weight. One entry per day; saving a date again changes it. Edit and Remove are in the daily list.
  - 7 day average: worked out only on Fridays, from the 7 days Saturday to Friday. It does not change on other days. Every Friday is kept as a weekly record (average, change from the week before, number of weigh-ins). If you skip opening the app on a Friday, that Friday is filled in when you next open it.
  - Graph: daily weights as dots and the Friday averages as a gold line, for 4 weeks, 12 weeks, 26 weeks or all.
  - Steps: turn on Track daily steps and set a daily step target. Each day keeps the target that was set that day and shows met or not met. Friday records add average steps and days the target was met. For now steps are typed in; the entries have a source field ready for the Google Health sync.
  - Weights are stored in lb inside and shown in your unit. Backups include all of it.

## Earlier: 0.5.51
- Workout screen: the buttons are now Skip this exercise for this workout, All exercises, End workout, in that order, and they show from the first warm-up on. Reset today's workout is no longer on the workout screen. It stays on the saved-workout card after you end a workout.
  - Skip this exercise: leaves this exercise out of today's workout only. Sets you already logged are kept, the rest are recorded as skipped, and your plan does not change. On the last exercise it ends and saves the workout.
  - End workout shows even before a set is logged. With nothing logged it asks, then closes without saving anything.
- Plan editor (exercise card):
  - Joint-sensitive is removed.
  - Weight changes is now a label with an i button that opens the explanation.
  - The rest box says what blank means, for example Blank = 90 sec.
  - The Timer section is replaced by a Timed set checkbox under the weight changes note. Checking it hides reps and RIR or RPE and shows seconds per set.
  - Set progression and Sides are together in a Settings box. For left and right exercises the box also has Rest between sides (seconds, blank = no rest). The old Rest between sides checkbox is gone; plans that had it ticked keep resting for the normal rest time until you set a number.
  - The Warm-up ramp checkbox sits before the Settings box.
- Plan screen: each exercise is in its own box with a gold border (2 px). While you edit it, the box is 15 percent lighter than the card around it.

## Earlier: 0.5.50
- Settings > Equipment > Master list: new Add from the machine catalog card. Pick a manufacturer (Life Fitness, Hammer Strength, Cybex, Precor, Matrix Fitness, Technogym, Nautilus, Panatta, Gym80, Body-Solid or Other brand) and a machine. It opens in the add form with the name, exercise and any known specs filled in.
  - Life Fitness has 48 machines with the specs found (Insignia, Axiom, Circuit, Signature cable). Other brands list common selectorized, plate-loaded and cable machines; Precor and Matrix carry the few specs found.
  - Anything the catalog does not know is highlighted. For cable and stack machines you enter the total stack weight and the step between pins as printed on the pins. Leave the lightest weight blank and it becomes one pin.
  - Add-on weights: a machine can have a small add-on plate (for example 5 lb, up to 2 at once). Loadable weights, suggestions and stepping then include the add-ons.
  - Cable stations cover all cable exercises at that gym, and any machine can be used for extra exercises.
- Specs come from public catalog pages and dealer listings and are defaults only. Check them against the pins on the machine.

## Earlier: 0.5.49
- Settings: the build is shown directly under the General heading.
- Settings > Backup, restore and export: new Erase all data card. It deletes everything this app saved in the browser (plan, stored plans and workouts, history, equipment, settings, exercise names, safety copies) and returns the app to its original package. Export a backup first with the button in that card, then type ERASE and tap the erase button.
- Import: weeks stay together and days stay in order (Week 1 Day 1, Week 1 Day 2, Week 1 Day 3, Week 1 Day 4, Week 2 Day 1, and so on).

## Earlier: 0.5.48
- Settings > Workout > Set progression: Standard (default, works exactly as before), Pyramid, or Reverse pyramid. Each plan card can override it.
  - Pyramid: the planned weight is your top set (the last set). Earlier sets build up to it in steps of about 10 percent (you can change the percent), snapped to weights you can load at the gym, never less than one loadable step. Lighter sets add extra reps (default 2 per set).
  - Reverse pyramid: the planned weight is your top set, done first. Each later set drops by about the same percent, with extra reps on the lighter sets.
  - Next session each set is adjusted on its own from its reps and RIR or RPE (double progression). An option lowers a set that was harder than planned even when the reps were in range.
  - The unused Low first, Heavy first and Straight sets labels are removed.
- Import review: every exercise keeps its dropdown, search and status, and now has Edit and Add new exercise buttons. Add opens the normal create form with the imported name filled in, then selects the new exercise for that row. Nothing is saved to your plan until you approve; the imported name is remembered as an alias when you approve. Choosing an exercise for one row also fills other rows with the same name.
- Excel and CSV import: set and rep ranges that Excel stored as dates (12-15 shown as a date) are read as ranges again.
- Multi-week workbooks (such as Bullmastiff): days stacked down a sheet with weeks side by side, across several sheets, import as one stored plan with each week and day kept. The Load column is the starting weight for lifts that have one, RPE6 to RPE8 become a target effort, and the last set of main lifts is noted as as many reps as possible. Fill-in columns (Last Set Rep Count, Next Week Load Increase) are ignored.

## Earlier: 0.5.47
- Settings > Workout: Effort rating when I log a set is now a dropdown: RIR, RPE or None. None hides it everywhere.
- On the workout screen the single RIR buttons are replaced by a minus / value / plus control (with F for a failed rep). It starts at the assumed value (RIR 1 or RPE 9); tap minus or plus to change it.
  - RIR runs 0 to 4+. RPE runs 5 or lower, 6, 7, 7.5, 8, 8.5, 9, 9.5, 10.
- RPE is converted to reps in reserve for weight suggestions using the table in Settings (10 = 0, 9.5 = 0, 9 = 1, 8.5 = 1.5, 8 = 2, 7.5 = 2.5, 7 = 3, 6 = 4, 5 or lower = 5). The exact RPE you tap is saved with the set.
- With RPE chosen, the plan card editor, review tables, last-set line, weight explanations, history, condensed log and Excel export all use RPE. Older RIR data shows as RPE (RIR 2 = RPE 8). Workbooks with an RPE column import as reps in reserve.
- The RPE table is in Settings > Workout (RPE and reps in reserve table).

## Files
- index.html  the whole app
- pdf-js/     PDF reader files (keep this folder next to index.html)

## Hosting (Render static site / GitHub)
Upload index.html and the pdf-js folder to the repository root. This README is not needed on the site.

## Your data
Data is stored in the browser on each device. Move it with Settings > Backup, restore and export. Older backups load fine (RIR on becomes RIR, RIR off becomes None).

## Versions
The version is kept in this file and inside the app. The file is always named index.html.
