# Workout Platform

Version: 0.5.46 (tester build, no personal data)

## New in 0.5.46
- Warm-ups and stretches now run like normal exercises, one at a time. Warm-ups are prompted when the workout starts; stretches after the last exercise.
  - Tap Done to move on, or Skip this one. Skip all warm-ups / Skip all stretches are also there.
  - No weight, reps or rest timers. The voice announces each finished item and names the next one.
  - Timed stretches start when you tap Start timer. After one side the app says to switch sides and waits for you to tap Start for the next side or set.
  - Rest between sides is no longer used for stretches: the tap-to-start prompt replaces it.
- Fix for taps landing on the wrong button on the Now screen: taps in the half second after the app redraws itself (for example when a rest or timer ends) are ignored, and the screen keeps the button you were looking at in place.

## Files
- index.html  the whole app
- pdf-js/     PDF reader files (keep this folder next to index.html)

## Hosting (Render static site / GitHub)
Upload index.html and the pdf-js folder to the repository root. This README is not needed on the site.

## Your data
Data is stored in the browser on each device. Move it with Settings > Backup, restore and export. Older backups load fine.

## Versions
The version is kept in this file and inside the app. The file is always named index.html.
