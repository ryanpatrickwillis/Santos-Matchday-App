MICKLEOVER FC SANTOS — MATCHDAY MANAGER v19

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


VERSION 16 – CONTRIBUTOR GRAPHIC FIX
- Final match graphic now includes every player recorded as a scorer or assister. It no longer truncates the list at five contributors.
- The contributions panel and canvas height expand to fit the full list, and the Player of the Match card moves below it.
- Existing match history, event recording, squad data, double substitutions, and clock behaviour are unchanged.


VERSION 17 – SAVED MATCH GRAPHICS
- Completed match graphics are stored in each local match-history record as a compressed JPEG data URL.
- History shows a saved graphic preview and a REBUILD GRAPHIC action.
- Rebuild regenerates the image from stored match events, score, opposition, POTM and player-name snapshot, then replaces the saved history image.
- Match records snapshot player names so historic contributions remain correctly labelled if the squad is edited later.
- The graphic waits for the club badge to load before it is saved.
- Existing history deletion, CSV export, match controls and design remain in place.
- Match data and saved images remain local to this browser/device.


VERSION 18 – MATCH GRAPHIC LAYOUT UPDATE
- Full-time graphic score separator changed to a hyphen.
- Home team label simplified to SANTOS.
- Player of the Match card moved directly below the score section, before player contributions.
- Player contributions remain dynamically sized for every scorer and assister, including own-goal summary.
- Saved match-history graphics and rebuild-from-history functionality retained.
- Existing match controls, substitutions, squad, clock, history deletion and CSV export retained.


VERSION 19 – EA FC STYLE MATCH GRAPHIC
- New full-time graphic: red/black kit stripes, gold piping, angled score panel, gold Player of the Match card and ranked contribution rows.
- Club badge is drawn in the header. Headline font is Anton (anton.ttf, SIL Open Font Licence, see anton-licence.txt).
- Every scorer and assister is shown; tested with 11 players. Image height grows with the list.
- History now stores a smaller preview image, and removes the oldest previews if browser storage fills up.
- Use REBUILD GRAPHIC in History to apply the new design to past matches.
- Cache bumped to santos-matchday-v19. Upload ALL files, including anton.ttf, to the repository root.


VERSION 20
- Removed goals and assists from the Player of the Match card. Cache bumped to santos-matchday-v20.

VERSION 21
- Removed the shield from the Player of the Match card. Cache bumped to santos-matchday-v21.

VERSION 22
- Updating Santos no longer clears the offline cache of other apps on the same web address. Cache bumped to santos-matchday-v22.

VERSION 23
- The live match is saved continuously and restored after a crash or restart. New DISCARD MATCH button.
- Own goals are no longer listed on the match graphic (they still count in the score).
- Rebuild Graphic is blocked while a match is in progress.
- Cache bumped to santos-matchday-v23.


VERSION 24 – GOAL EDITING AND NO PLAYER OF THE MATCH
- Goal scorer stays highlighted on the assist step and can be changed before the assist is chosen.
- Player of the Match list now has a 'No Player of the Match' option. The graphic then leaves out the gold card and moves the contributions up; History and CSV show 'None awarded'.
- Cache bumped to santos-matchday-v24.
