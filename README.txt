MICKLEOVER FC SANTOS — MATCHDAY MANAGER v15

Visual update:
- Red and black colour scheme across matchday, squad, history, controls and full-time graphic.
- Primary buttons use red with white text.
- Scorer actions have a deliberate 14px gap and vertical breathing room.
- Removed the diagonal blue accent from the live scoreboard.
- Double substitutions are selected by default; single substitutions remain available.

The v12/v11 match engine, local data format, match history, squad and player-minute tracking are retained.

DEPLOYMENT
Upload all files in this folder to the root of the existing Santos GitHub repository,
replacing the previous versions. Keep existing GitHub Pages branch/folder settings.
Commit message suggestion: Santos v15 red/black refresh and double-sub default.

CACHE
The service worker cache is bumped to santos-matchday-v15 to force the updated app
assets to be fetched by installed PWAs.

DATA
Match and squad history remains in local browser storage under santos-matchday-v1.
Do not clear Safari website data or remove the installed app if you want to preserve
records. Export match history to CSV periodically as a backup.

FEATURE ADDITION
- Individual completed matches can now be deleted from History using a confirmation prompt.
- Deleting one fixture updates local storage and refreshes the History list.

LAYOUT FIXES
- Matchday graphic team labels are constrained to their own score-panel columns to prevent border overlap.
- Removed the duplicate centred opposition label from the live scoreboard; opponent name remains above the opposition score only.
