# Workout Platform

Version: 0.5.45 (tester build, no personal data)

## New in 0.5.45
- Condensed log opens on today's date every time (a day with no saved workout says so; the date picker and arrows still work).
- Settings > Equipment: the replacement setting has a third choice, Off. The workout starts with the planned exercises and no equipment check.
- Settings > Workout: Automatically suggest weight increase (on by default). Off = the next set suggests the same weight as the last set. Weight decreases after a missed set still apply.
- Settings > Workout: Ask for RIR when I log a set (on by default). Off hides RIR everywhere (log buttons, plan RIR fields and targets, review tables, history and condensed log, Excel export columns). Weight suggestions then use reps only, as if every set landed on the plan target. RIR already logged is kept.

## Files
- index.html  the whole app
- pdf-js/     PDF reader files (keep this folder next to index.html)

## Hosting (Render static site / GitHub)
Upload index.html and the pdf-js folder to the repository root. This README is not needed on the site.

## Your data
Data is stored in the browser on each device. Move it with Settings > Backup, restore and export. Older backups load fine; the new settings start turned on.

## Versions
The version is kept in this file and inside the app. The file is always named index.html.
