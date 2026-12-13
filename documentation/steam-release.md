# Windows desktop and Steam release record

This is a release preparation record, not a certification that the game is ready to sell. No Steam account, AppID, store page, depot or public release is created by these scripts. The proposed price is a publisher decision in Steamworks; no regional price is embedded in the program.

## Desktop build

Install the development dependencies `electron` and `@electron/packager`, then run:

```powershell
pnpm test
pnpm run build
node scripts/package-desktop.mjs
```

The portable Windows x64 output is `release/desktop/Wildfire-win32-x64/Wildfire.exe`. Distribute that complete directory, not the executable alone. Electron supplies its own Chromium and Node runtime; the player does not need a Node installation, PowerShell launcher, localhost server or external browser to play. The first developer build can need network access to obtain the matching Electron runtime. Keep the installed Electron version current and rebuild after security updates.

For a development launch after building, run `pnpm exec electron electron/main.mjs`. The main process serves only bundled allowlisted files under the fixed origin `hotel://app/index.html`. The renderer runs in a sandbox with context isolation and without Node integration. New windows and in-app navigation are denied; only well-formed HTTPS links initiated from the trusted game document may open in the system browser. Permissions are denied. The browser edition still uses its normal web storage and server workflow.

After packaging, run `node scripts/desktop-review.mjs` on Windows to test the actual `release/desktop/Wildfire-win32-x64/Wildfire.exe`. An alternate executable path can be supplied as its first argument. The script writes `review/desktop-review.json` and screenshots under `review/desktop/`; its disposable profiles are retained under `.tmp/desktop-review-*` for diagnosis. It never loads the player's ordinary progress. The opt-in environment variable `WILDFIRE_REVIEW_USER_DATA` selects an absolute pre-created profile directory; it is unset during normal play.

The review uses Playwright's documented experimental [Electron automation API](https://playwright.dev/docs/api/class-electron), with the real packaged executable, renderer bridge and filesystem. It checks native isolation, English initial UI, every manifest image decoding, independent actor motion, UI-driven fund changes and movement, durable save/restart, damaged-primary backup recovery, preservation of unreadable progress on close, visible blocked-write errors and external-navigation policy. The main-process `shell.openExternal` function and native error dialog are intercepted only within the test so no real external browser or blocking OS dialog opens. This instrumentation and the automation debugging arguments differ from an ordinary player launch. A successful report does not replace a separate manual double-click launch, clean-machine testing, Steam installation testing or sustained playtesting.

## Native saves

The desktop bridge exposes exactly `window.desktopHotel.readSave()` and `window.desktopHotel.writeSave(raw)`. Neither method accepts a path. The renderer must await the initial read before rendering a playable new game and call the write method from its normal save routine. A failed read must be reported to the player; do not silently overwrite unreadable progress with a new game. Recovered backups should be identified in the save message. Keep browser storage as a browser-only fallback, not a replacement for failed native saves.

The main process uses Electron's `userData` directory and the fixed filenames `saves/hotel.json` and `saves/hotel.backup.json`. The concrete location depends on the Windows account and packaged application identity; game updates must retain that identity. Only valid engine saves of at most 3,000,000 UTF-8 bytes are accepted. Writes are serialized, written and synced to a same-directory temporary file, then renamed. Before replacing a valid primary, the previous valid version is written as the backup. Corrupt files are preserved while reading and a valid backup can be recovered. This protects normal interrupted writes; it cannot promise recovery from disk failure or every power-loss/filesystem condition.

Closing the window also attempts a bounded final snapshot of the existing `window.hotel.snapshot()` diagnostic API and flushes queued writes. This supplements action and periodic autosaves. It does not replace them; a process crash may prevent the final snapshot. Import/export remains useful for manual portability. No Steam Cloud or account sync is implemented.

## Required executable verification

Record the exact executable version, Electron version, Windows version, screen resolution, test date and result. `build-report.json` intentionally marks `humanTested` and `steamReady` false; packaging alone must never change those to true.

- Start the portable folder on a clean Windows account with no Node or developer tools installed, including an installation path containing spaces and non-ASCII characters. Disconnect the network and confirm all playable art and literary scenes load.
- Start, close and reopen the same game; verify funds, furniture positions, literary progress, inventory and current player position persist. Test an update that replaces the game directory while keeping the same application identity.
- Create two valid saves, damage the primary, reopen and verify explicit backup recovery. Make the save directory unwritable and confirm a visible failure and a usable export. Preserve original files during this exercise.
- Test keyboard and touch movement cancellation, window focus changes, reading pause, new game, import and all 34 journeys. Observe independent NPC and dog movement, safe furniture edits, dog following around obstacles, and the sleeping bear frames. Runtime NPC positions currently reset after a full reload; decide whether that is acceptable before promising durable character positions.
- Confirm every scene source can be approached and recorded through the actual UI; complete each route's work and return to the hotel. Automated content tests alone do not establish enjoyable pacing or literary quality.
- Verify no unexpected external window or privileged file access is possible. Check HTTPS attribution links, import/export dialogs, system audio behavior, minimum screen size and text readability. Exercise both default and reduced-motion settings.
- Repeat with the exact package uploaded to a private Steam testing branch, not only a development web server.

## Steam submission remains pending

- The publisher must create or select the Steamworks application and AppID, complete onboarding, configure the Windows depot and launch option pointing at `Wildfire.exe`, and test installation and updates through Steam. No placeholder AppID is shipped. Steam achievements, overlay integration, Cloud, controller support and Steam Deck compatibility are not implemented or claimed.
- Complete the store page with accurate screenshots captured from the playable build, a trailer, supported language and input details, system requirements and suitable store/library artwork. Establish minimum requirements through measurements on real target hardware.
- Complete the Content Survey accurately, including pre-generated AI artwork and any other AI contribution that applies. Maintain an asset provenance register, generator/tool terms, and human review notes. Review every literary adaptation, quotation, translation, character and referenced edition for the rights required in the intended markets. Source material being old does not automatically clear a modern translation or illustration.
- Resolve all blocking and high-priority system, visual and literary review findings. Obtain human English editorial review and extended player testing appropriate to a paid game, including accessibility and balancing. Agent review is a useful additional check, not proof that the commercial product is complete.
- Submit the store presence and playable build for Valve's review, address its feedback, then choose release timing and prices in Steamworks. The review and launch steps require the publisher; scripts here do not publish anything.

## API and policy references

The desktop implementation was checked against official [Electron security guidance](https://www.electronjs.org/docs/latest/tutorial/security), [protocol documentation](https://www.electronjs.org/docs/latest/api/protocol), and [Packager options](https://electron.github.io/packager/main/interfaces/Options.html). Publisher review tasks follow the current [Steam review process](https://partner.steamgames.com/doc/store/review_process) and [Steam Content Survey](https://partner.steamgames.com/doc/gettingstarted/contentsurvey). Recheck those documents before an actual submission because platform requirements can change.
