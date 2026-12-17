# Workout Platform

Version: 0.5.47 (tester build, no personal data)

## New in 0.5.47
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
