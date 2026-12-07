# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.2.1] - 2026-12-07

### Fixed

- Restoring a backup now counts reptiles and records separately, so a backup with one reptile and several records no longer reads "1 reptile and 3 record". A backup with only preferences now says it will keep your reptiles and records, instead of warning that it will replace them.
- Restoring a backup with preferences no longer resets your label print settings, such as paper size, which backups don't include.
- Restoring a backup uses much less memory when you already have many photos and documents, so it is less likely to be cut short on phones with little memory.
- A reptile with a feeding schedule that has never been fed now shows as overdue once its schedule has passed since you added it, on its card, in the list and on its profile, matching the feeding reminder. Before, it read "Never fed" with no warning however long it had been.
- On iPhone, deleting a reptile or removing its photo now also deletes the photo file after an app update. Before, a photo saved before the update stayed on the phone and kept using space.
- The app no longer asks for notification permission out of the blue, such as right after it opens or after restoring a backup. It now asks when you turn on a reminder, or when you save a reptile with one on.

## [1.2.0] - 2026-12-04

### Added

- The About screen now links to the website, to a GitHub page for reporting issues, to the source repository, and to the privacy policy and terms. It also notes the app is open source under the MIT license.
- Birthday notifications. Every reptile with a known birth date gets a notification at the daily reminder time on its birthday, and tapping it opens the reptile. On by default, with a toggle in Settings, and it never asks for notification permission.

### Changed

- On Android, every number, date and heading now renders in the app's own fonts — Space Mono for data and Solway for headings — the same as on iPhone. A quirk in Android's font loader made them silently fall back to the system font wherever a bold weight was requested alongside them.
- On Android, the time on record forms now follows the app's language instead of the device's, the same as on iPhone. If the two differ, the clock can switch between 12-hour and 24-hour.
- Recent activity on Android now lists up to 20 records, the same as on iPhone.
- On Android, the weight trend chart now spaces weigh-ins evenly, the same as on iPhone, instead of by the time between them.
- On Android, the weight trend chart now shows date and weight guides, the same as on iPhone.
- On iPhone, long reminder lists now load as you scroll, 60 at a time, the same as on Android. A section appears once its first reminder is loaded.

### Fixed

- On Android, scrolling an activity or reminder list no longer freezes when your finger lands on a row and swipes at an angle. A deliberate horizontal swipe still reveals the edit and delete actions.
- On Android, choosing a species suggestion now leaves the cursor at the end of the name instead of where it was before.
- On Android, TalkBack now says what Cancel and Save do on every record form, naming the reptile the record is for.
- On Android, the boxes on a reptile's page are now all the same height and stay that way when a longer translated label wraps onto two lines.
- On Android, the stat boxes and the food suggestion list no longer lose their border around the rounded corners.
- Attaching several documents to a health record no longer drops all of them when one file is too large or unsupported. The others are attached and the problem file is reported. Picking the same file twice attaches it once.
- On Android, a replaced reptile photo now shows straight away on the card, the list and the profile, and empty screens show their icon and read their button to TalkBack.
- Changing the app language now updates the dates in a reptile's recent activity right away. Before, records already on screen could keep showing dates in the previous language.
- On Android, restoring a backup no longer fails at random with "Could not restore this backup" when your reptiles already have photos. Exporting a backup and saving a document now also wait until the file is fully written.
- On Android, Back no longer leaves the backup screen while a backup or restore is still running.
- The reptile form on iPhone now says when the name is missing, and on Android editing a reptile uses edit wording and TalkBack tells the reminder switches apart.
- When a document can't be read, or the file picker or camera fails to open, the health and document forms now say so. Before, an unreadable file was reported as an unsupported type and a failed picker showed nothing.
- On Android, empty screens for search, reminders, documents, filtered history and a missing reptile now show their icon. TalkBack reads "Back" on the history and documents screens, names each document with its kind and size, reads "More actions" for a document's menu and "Print" for the label's print button. The top bar icons on a reptile's profile and its documents now grow with the system font size, like the rest of the app.

## [1.1.0] - 2026-11-17

### Added

- You can now log a regurgitation and link it to the meal it followed, either from Health or from the feeding itself. Medical records are now called Health, and the feeding shows when it was brought up.

### Changed

- The cards in the add record sheet are now square, with their icon and text centered.

## [1.0.0] - 2026-11-07

### Fixed

- On iOS 27, saving an activity while a text field was still active no longer closes the app. The activity was saved either way; now the app stays open.

## [0.8.0] - 2026-11-06

### Added

- On Android, reminders can now arrive at the exact time you set, even in battery saver. A card on Reminders and a row in Settings let you allow it. The card goes away once allowed, or when you dismiss it. Without it, reminders work as before.

### Changed

- Activity history now stays fast and smooth even with thousands of records, and its filter chips stay pinned at the top while you scroll. On Android, that screen's top bar no longer changes shade as you scroll.
- The reptile list's single-column view is now called Cards, to match Grid and List. Nothing moves; it is the same large photo card, just a clearer name.
- Menu items now say Edit and Delete, with no repeated noun. The screen reader still names what is being edited or deleted.
- Upgraded the engine the app runs on (Expo SDK 58 with React Native 0.88). Nothing about how ReptiKeep looks or works has changed; this keeps the app current with the underlying platform so future fixes and features stay easy to ship.

## [0.7.1] - 2026-09-30

### Fixed

- On Android, typing in Notes and other text fields on activity forms, Settings, documents and labels no longer hides your text behind the keyboard.

## [0.7.0] - 2026-09-28

### Added

- You can now print an enclosure label for any reptile, with a QR code and its name, species and dates. Scanning the code with your phone opens that reptile in the app, or straight to logging a new activity for it.

## [0.6.2] - 2026-09-25

### Fixed

- On iPhone, the search field was a solid panel that clashed with the translucent close button sitting right beside it. Both now use the same material.
- On iPhone, changing a reptile's picture left the old one on screen everywhere until you closed and reopened the app. The new picture now shows up as soon as you save, and after restoring a backup too.

## [0.6.1] - 2026-09-16

### Fixed

- The app wouldn't open at all on the newest iPhone software, closing immediately on launch. It now starts normally.
- Opening a link to ReptiKeep while the app was fully closed dropped you on the reptile list instead of the screen the link pointed at. Links now take you where they should, whether the app was open or not.
- The Save button in the add and edit sheets was almost unreadable in dark mode on iPhone, both while it was waiting for a name and once it was ready to tap. Its label is now legible in both states.
- Accent-coloured text and icons — the selected tab, "See all" rows, the range filter's Clear button — were too faint against the page to read comfortably. They're darker now, on both Android and iPhone.
- On Android, you couldn't tell whether a date range filter was switched on, because the icon looked the same either way. An active filter now sits in a filled badge.
- Editing a food type after picking a suggestion (say, fixing a typo) wouldn't bring the suggestion list back — you had to tap away and back in first. It now updates live as you keep typing, on both Android and iPhone.

## [0.6.0] - 2026-09-13

### Added

- Logging a feeding now suggests food types you've used before for that reptile, ranked by how often you've picked them. Tap one to fill it in, or keep typing to narrow the list down, on both Android and iPhone.

### Fixed

- Exporting or restoring a backup no longer leaves the app looking frozen. A message now explains that your reptiles, records and photos are being packed or replaced, and the screen waits until it finishes, on both Android and iPhone.

## [0.5.1] - 2026-09-11

### Fixed

- Tapping a Reminders row's circle again after already marking it done today logged a second, duplicate record instead of doing nothing. It now tells you the reptile's feeding, water change or cleaning is already logged for today, on both Android and iPhone.
- On Android, tapping directly on a switch in the reptile edit screen (like "Known birth date") didn't do anything — only tapping its label did. Tapping the switch itself now works too.
- On Android, swiping an activity row to edit or delete it left a sliver of the page background showing at the screen edge and turned the row a stuck gray until you let go. Swiping now fills the screen edge to edge and the row stays its normal color throughout the gesture.
- On Android, a reptile's birth date and acquired date boxes could end up different heights when one had more to say than the other, leaving one box with an awkward gap. They now always match.

## [0.5.0] - 2026-09-02

### Added

- **Android, in progress** — ReptiKeep now runs on Android. It is built in the platform's own vocabulary rather than ported from the iPhone: a Material top app bar, a floating add button, Material list rows, and the system back gesture. The warm palette, the slab-serif names and the monospaced numbers are the same on both phones.
- **Adding and editing a reptile now works on Android**, as a full-screen page rather than a sheet, the way Android opens a new contact. A close button, the title and Save sit together in the header; the photo is a round well you tap; the name, species, sex, dates, schedules and logging defaults use Material's own fields, menus and date picker. Species suggestions fill in the common and scientific name as you type.
- **A reptile's detail screen now works on Android.** Stats, the weight trend chart and recent activity sit together the way they do on iPhone. Swipe a record left or right to edit or delete it, filter the history by type, or narrow it to a date range. Feeding, shed, waste, weight, habitat and medical each get their own Material form, and documents attach and preview the same way.
- **Settings now works on Android.** Logging defaults, the daily reminder time, the water change and enclosure cleaning schedules, and the app language are all set from Material's own rows, switches, menus and time picker. A care routine takes a frequency, or "Custom" with the number of days in between.
- **Backup & restore now works on Android.** Export the whole collection or a chosen set of reptiles — with or without preferences — to a file you can share, and restore one back after a confirmation of what it contains. "Reset app data" lives under its own advanced options, as on iPhone.
- **The About screen now works on Android**, with the app version and a link to the repository.
- **Reminders now works on Android.** Overdue, due today and upcoming sit in their own sections. Swipe a row to open its schedule or turn off just that routine, or tap the circle to mark it done without leaving the list. A card asks once for notification permission and rebuilds the day's alarms the moment you turn it on.
- The **Reptiles tab, adding and editing a reptile, Settings, Backup & restore, About, a reptile's detail screen and Reminders now all work on Android** — the full app, not a preview.
- Reminder notifications on Android arrive under their own **"Care reminders"** channel, so you can change their sound, importance or mute them from Android's notification settings without silencing anything else.
- An Android app icon, including the monochrome version Android 13 and later use when you turn on themed icons.

### Changed

- The Android Reptiles screen sits closer to Material's own patterns. The screen title shares one line with the menu button instead of stacking above it. List view gives each reptile its own rounded row, grouped into a single block the way Android groups settings. Cards fade more smoothly over a photo, and a reptile without one no longer leaves a gap in the middle of the card.
- TalkBack reads a row in list view as one reptile, giving the name, species, sex and feeding status together instead of stopping on each piece in turn.
- Nothing changes on iPhone. The iOS screens were moved so the two platforms can sit side by side, but they look and behave exactly as they did in 0.4.0.
- Android will not copy app data into Google's automatic cloud backup. Your records stay on the device and in the backup files you export yourself.

### Fixed

- Replacing a reptile's photo no longer shows the old picture until you restart the app. The image cache now notices the new file immediately.
- Choosing a custom care schedule with no valid number of days no longer saves a broken interval that never reminded you. The picker keeps "Custom" selected and marks the days field until the number is valid.
- Opening a document link to one that no longer exists said the whole reptile had been removed. It now says the document itself is unavailable, on both Android and iPhone.
- TalkBack now reads Android's reptile cards, add button, activity rows, filter chips, feeding and reminder switches, and schedule menus as one announcement each, with what tapping them does, instead of stopping on each piece separately or staying silent.
- The date-range summary on a reptile's Android history screen no longer overlaps the "Clear" button at large text sizes; it drops to its own line instead.
- Tapping certain rows in Android Settings — the Language menu, or the Frozen prey switch — could jump to a reptile's detail page instead, with the menu still open on top of it. Android had confused the two screens' underlying views. Fixed wherever the same mix-up could happen, not just Settings.
- Date pickers on iPhone always showed month and day names in English, even with the app set to Portuguese. They now follow the app's own language.
- On Android, tapping a date field only opened its calendar picker if you hit the small icon exactly; tapping anywhere else on the field did nothing. The whole field now opens it.

## [0.4.0] - 2026-08-19

### Added

- **Enclosure cleaning** — habitat records now track a cleaning separately from a water change, so a round where you do both is still one record. Log it under the reptile's ＋ menu → Habitat, where "Water changed" and "Enclosure cleaned" are independent switches.
- Enclosure cleaning schedule, with its own reminders. Set one cadence for the whole collection under Settings → Enclosure cleaning schedule, or give a reptile its own in its profile. Off until you turn it on.
- "Last clean" on the reptile's detail screen, beside the last water change, and a "Cleaning overdue" badge on the Reptiles list next to the feeding and water ones.
- **Medical records** — log vet visits, care and treatment with a required summary, optional notes and the date and time they happened. Medical records appear in the reptile's activity timeline but never create reminders.
- Attach multiple PDFs or photos to a medical record. Linked files also appear under the reptile's Documents area as medical documents, can be previewed and edited there, and are removed with the medical record after confirmation.
- **Filter the timeline by type** — a row of chips above a reptile's activity, one for each kind of record that reptile actually has. Tap Feed to see only feedings, tap it again or All for everything. "See all" keeps the filter and opens the full history for just that type.
- **Filter the full activity history** — the Activities screen now carries the same type chips as the reptile's detail screen, and a date range in its toolbar: the last 7 days, 30 days, 3 months or year, or a custom From/To range you pick yourself. An active range sits above the list with the number of records inside it, and Clear puts everything back.
- Log a record without leaving the Activities screen — the ＋ in its toolbar opens the same record picker as the reptile's detail screen, and what you save appears in the list you were already reading.
- **Weight trend chart** — a reptile's detail screen now plots its last eight weigh-ins, dated along the bottom, with the change since the first of them at the top. It appears once there are two weigh-ins to compare, and says "last 8" when the reptile has more history than the chart shows.

### Changed

- The Reminders tab lists one row per routine, so a reptile that needs both fresh water and a clean enclosure appears twice, each with its own icon, due date and done button. Marking one done leaves the other alone, and muting one routine keeps the other.
- Tapping a reminder opens the habitat form already set to that routine, so saving logs the work you were reminded about.
- The day's notification covers both routines in one message, a line each.
- A routine that has never been logged now counts as overdue from the day you added the reptile, so the Reptiles list, the reptile's detail screen and the Reminders tab always agree on what is due.
- Habitat records logged before this update say nothing either way about cleaning, so their detail screen leaves that line out rather than claiming the enclosure was not cleaned.
- Backups are now schema version 4 to include medical records and their linked documents. Backups from schema versions 1–3 still restore as before, but a backup made now will not restore on 0.3.0 or older.
- Habitat records are now moss green wherever they appear — the timeline, the record picker and the reminder rows.
- A reptile's detail screen shows the 20 most recent records instead of 8, so a weekly feeder sees months of history before reaching "See all".
- The Reptiles tab scrolls and switches between single-column, grid and list views without the lag and freezes that large collections caused before.
- Arriving at the full history from "See all" no longer renames the screen after the record type. The title stays "Activities" and the type shows as a selected chip, so you can widen or change the filter without going back.
- Settings was reorganized: language and a shortcut to Backup & restore now share a General section, the reminder time sits near the top, and the Advanced settings section is gone. "Reset app data" moved to the Backup & restore screen, under its own advanced options.

### Fixed

- A reptile with a water change schedule and nothing logged yet showed up as overdue on the Reminders tab while its card and detail screen said only "No water change logged". All three now agree.
- At larger text sizes the icon on an overdue badge ran into the first character of its label, so "16 days overdue" read as "6 days overdue". The icon now grows with the text instead of staying a fixed width.
- A backup from a large collection refused to restore, reporting that the archive exceeded safety limits. Your records now get their own size ceiling, separate from the one that guards individual attachments.
- The confirmation shown before restoring left medical records out of its record count, so a backup looked smaller than it was. The restore itself was never affected.
- Tapping the circle on a Reminders row to mark a routine done left the row in place until you left the screen and came back. The Reminders tab, the Reptiles list and the detail screens now update the moment you mark something done.

## [0.3.0] - 2026-08-06

### Added

- Documents: keep invoices, certificates of authenticity, origin papers and permits with the reptile they belong to. Attach a PDF or a photo from Files, your photo library or the camera, give it a title, type and issue date, and find it later under the reptile's ⋯ menu → Documents.
- Document preview: open an attachment in the app, zoom into a scanned page, flip through a multi-page PDF, and share it out through the usual share sheet.
- Documents in backups: exports now carry your attachments alongside reptiles, records and photos. Backups made by earlier versions still restore as before.

### Fixed

- Changing the photo of a reptile that already had one failed to save. The new photo now replaces the old one.

## [0.2.0] - 2026-08-05

### Added

- **Backup and restore** — export your whole collection (reptiles, activity records, schedules, settings and photos) to a single file you can save or share, and import it back on the same or another device. Restoring replaces the data currently on the device. Available under Settings → Backup and restore.

## [0.1.1] - 2026-08-05

### Changed

- Reptile photos are now converted to WebP and resized before being stored, so a collection with photos takes up considerably less space on device.

## [0.1.0] - 2026-08-04

### Added

- **Reptile profiles** — name, species, sex, photo, birth date and the date you acquired the animal.
- **Activity logging** — feedings, weigh-ins, sheds, waste and habitat upkeep, each with notes and a backdatable date, because nobody logs a feeding while holding the snake.
- **Per-animal timeline** — every record in one history, with feeding status (fed on time, overdue, or no data yet) and weight trend.
- **Care schedules** — feeding and habitat intervals that adapt to how you actually log, per reptile.
- **Reminders tab** — everything due and overdue across the collection, with optional daily notifications.
- **Search** across reptiles and their records.
- **Logging defaults** — meal measure, frozen or fresh prey, weight unit and waste type, set globally and overridable per reptile.
- **English and Brazilian Portuguese**, following the device language by default.
- **Light and dark mode**, Dynamic Type support throughout.
- **About screen** with the app version and a link to the repository.
- **Reset app data** in Settings, which permanently clears every reptile and record on the device.

[Unreleased]: https://github.com/karlprieb/reptikeep/compare/1.2.1...HEAD
[1.2.1]: https://github.com/karlprieb/reptikeep/compare/1.2.0...1.2.1
[1.2.0]: https://github.com/karlprieb/reptikeep/compare/1.1.0...1.2.0
[1.1.0]: https://github.com/karlprieb/reptikeep/compare/1.0.0...1.1.0
[1.0.0]: https://github.com/karlprieb/reptikeep/compare/0.8.0...1.0.0
[0.8.0]: https://github.com/karlprieb/reptikeep/compare/0.7.1...0.8.0
[0.7.1]: https://github.com/karlprieb/reptikeep/compare/0.7.0...0.7.1
[0.7.0]: https://github.com/karlprieb/reptikeep/compare/0.6.2...0.7.0
[0.6.2]: https://github.com/karlprieb/reptikeep/compare/0.6.1...0.6.2
[0.6.1]: https://github.com/karlprieb/reptikeep/compare/0.6.0...0.6.1
[0.6.0]: https://github.com/karlprieb/reptikeep/compare/0.5.1...0.6.0
[0.5.1]: https://github.com/karlprieb/reptikeep/compare/0.5.0...0.5.1
[0.5.0]: https://github.com/karlprieb/reptikeep/compare/0.4.0...0.5.0
[0.4.0]: https://github.com/karlprieb/reptikeep/compare/0.3.0...0.4.0
[0.3.0]: https://github.com/karlprieb/reptikeep/compare/0.2.0...0.3.0
[0.2.0]: https://github.com/karlprieb/reptikeep/compare/0.1.0...0.2.0
[0.1.1]: https://github.com/karlprieb/reptikeep/compare/0.1.0...349df00
[0.1.0]: https://github.com/karlprieb/reptikeep/releases/tag/0.1.0
