SANTOS MATCHDAY — INSTALL / HOSTING NOTES

This is a standalone Progressive Web App (PWA) for personal use on your iPhone.
It works offline after the first successful visit and stores squad/match history in
the browser's local storage on that device.

FILES
- index.html: app shell
- app.js: match logic and local data storage
- manifest.webmanifest: install metadata
- sw.js: offline cache
- santos-badge.jpg: Mickleover FC Santos badge

TO MAKE IT ACCESSIBLE EVERY SATURDAY
1. Publish the contents of this folder to a static HTTPS host (GitHub Pages is one option).
2. Open the resulting HTTPS website in Safari on your iPhone.
3. Tap Share -> Add to Home Screen -> Add.
4. Launch it from the Santos Matchday icon. Open it once while online so offline files cache.

IMPORTANT
- This build is personal/local: match data is stored only in the browser on this iPhone.
- Do not clear Safari website data or remove the home-screen app if you want to preserve
  its local match history. Export match history to CSV periodically as a backup.
- The PWA must be hosted on HTTPS for service-worker/offline and home-screen installation.
- iOS may pause background JavaScript while the app is not visible. The match clock
  recalculates from wall-clock timestamps when you return, so it catches up accurately.


VERSION 2 UI UPDATES
- Live playing-time totals are visible on the match screen.
- Santos goal entry uses large tap buttons for the four current outfielders,
  plus Own Goal; assists use the same four buttons plus None.
- End Period button supports half-time/full-time or Q1/half-time/Q3/full-time.
- Match date and kick-off time can be entered before starting.
- Opponent name is shown in the live scoreboard.
- Increased live screen spacing and touch target sizes.
