# Changelog

Semver. Apps pin a tag; a major bump means a consumer may render differently.

## 0.41.240 (2026-12-11)
Folder panel, from KOMPOSITOR: room for an app's action, and a guarded folder is no longer silent.
- `createFolderLibrary(host, { action })`: one button the app owns sits at the foot of the folder column, docked and expanded.
- A folder dropped from under AppData added nothing and said nothing: the browser never answers with a handle for it, and the panel waited for ever. It now waits 1.5 seconds, reads it the older way and shows it as "this visit only"; a handle that was only slow takes that copy's place. A drop with nothing to read says so.

## 0.41.239 (2026-12-11)

- **A news toast is read out** (`interactions/toast.js`, from INCEPTOR's keyboard pass): screen readers often skip a live region that arrives with its words, so the words now also go to a hidden announcer (`[data-toast-say]`) that is already in the page. The visible toast keeps `role="status"` and says `aria-live="off"`, so it is heard once. Errors are unchanged (`role="alert"`). Nothing looks different; an app only has to pull the new file.
- **The Welcome's link descriptions read on hover and focus** (`app/tour.css`): they stayed grey on the app-colour fill, under 3:1; they now take the row's dark ink like the words beside them.
- **A switch row that cannot be used looks it** (`app/app.css`, from INCEPTOR's OpenType switches): `aria-disabled="true"` or `disabled` on the `.vk-switch` (or on the row, where the row is the switch) dims the `.vk-tog-row` to .38, as other disabled controls are. An app drops any local dimming.
- **One canvas timeline** (`.vk-vtimeline`, `app/app.css`): the play button, loop scrub and mute strip over the picture, as PROCESSOR and DIMENSOR draw it; the box that holds it takes `vk-vtimeline-host`, so a pinned toast rises above it. INCEPTOR builds on it; PROCESSOR and DIMENSOR may drop their own strip rules when they next touch them.
- **The folder panel's hint can say an app keeps a copy** (`createFolderLibrary(host, { hint })`, from KOMPOSITOR): "Nothing is copied" stays the default and is wrong for an app that imports what you use.
- **Gradient editor, in a narrow column** (`app/gradient.css`, from INCEPTOR): the end pointers no longer reach 4px past the bar, which made a side panel scroll and fade the right end stop; same drawing. "Stop colour" holds one line at 236px.
- **The colour picker's square is a slider to assistive tech** (`interactions/colour-picker.js`): `role="slider"` described as a 2D slider, in place of `application`, which may not carry the value text it had (axe `aria-allowed-attr`).
- An app test that finds a toast by its words alone can now match two (the hidden announcer holds a copy): look inside `.vk-toast`.

## 0.41.238 (2026-12-11)

- **The folder panel's behaviour** (`interactions/folder-library.js`, new; from PROCESSOR): `createFolderLibraryCore(options)` (no DOM: remembered folders, their states, the capped walk with Stop, the browser fallback, entries and counts) and `createFolderLibrary(host, options)` (the panel on the v0.41.235 styles, thumbnails, keys). Read only; no imports; names prefixed `fl` / `FL_`. An app that offers a drag out of the panel calls `lib.dragged(e.dataTransfer)` in `dragover` and `drop`. A folder with nothing to show says so, a capped one reads "First 20,000 images", the drop zone is labelled, and Hide folders is now a normal-size button (an app that built the head by hand drops `vk-btn--sm`). A stopped reading says it is not whole, a folder the browser refused has its own words, a folder dropped again stays selected, and a large folder adds only the new tiles as it is scrolled. Demo `specimen/folder-library.html`; tested `node test/folder-library.test.mjs`.

## 0.41.237 (2026-12-11)

- **A cut name shows its tip** (`interactions/help.js`): a `data-tip` that only repeats the printed name was never opened, so a name cut off with an ellipsis (a long removable tag) could not be read at all. It now opens when the text is cut; a whole name still opens nothing. An app that vendors `help.js` takes the new copy.

## 0.41.236 (2026-12-11)

- **A slider row with a drive slot** (INCEPTOR pod 2): new `.vk-drive-row`, `.vk-drive`, `.vk-drive__name`: the link button that names what moves a setting, lifted from INCEPTOR's `.in-pchip`. Two changes from it: the source's name may take up to half the row (was 35%), and the setting's own name is kept whole first.
- **Layer card subtitles** (PROCESSOR): `.vk-layer__name small` was `--tx-2`, 4.1:1 on the card. (3.2:1 under the pointer). Now `--tx-2-hi` (at least 4.6:1 at rest and under the pointer, all four apps), white when selected.

## 0.41.235 (2026-12-11)

- **Folder panel** (Patrick 2026-12-10, card `DS-folder-panel-layout`: "List on the left"): the styles and rules for a panel of the person's own folders: `.vk-ab--compact` under the picture, a folder row with its state and remove control (`.vk-ab__folder`), the head with search, size slider, Expand and Hide, and a grid of the files with their names, never tinted. Specimen group Asset browser; rules AGENTS.md "Folder panel"; `node test/folder-panel.test.mjs`. The behaviour (`interactions/folder-library.js`) follows in its own release.

## 0.41.234 (2026-12-10)

- **A popup beside a row** (Patrick, card DS-drive-editor: "Beside the row"; INCEPTOR's drive editor): new `interactions/side-popup.js` (`openSidePopup`) and `.vk-sidepop*`. The colour picker's surface and placement, for the settings of one row; it follows the row and stays on screen. INCEPTOR: add the file to `scripts/sync-design.mjs`.
- The colour picker and the side popup close each other: one popup at a time. An app that vendors `colour-picker.js` takes the new copy together with `side-popup.js`.

## 0.41.233 (2026-12-10)

- **File format badges** (Patrick, card DS-format-badge-set): `formatBadgeSvg(name, ext)` in `icons/menu-icons.js` and `.vk-pick__ic--badge`. One page shape per format with the file's extension in a badge and the existing drawing inside. INCEPTOR: swap the 16px icon span on the OUTPUT tiles for the badge span, passing each format's `ext`.
- **A folder is `open`** (Patrick, card DS-folder-icon: plain folder). The set already had it, so no new icon: the folder panel and its menu rows use `open`.

## 0.41.232 (2026-12-10)

- **Submenu, context menu and a dimmed tool tile** (INCEPTOR; they lived as local `in-` rules): `.vk-menu-sub`, `.vk-menu-more`, `.vk-menu-pop--ctx`, and `aria-disabled="true"` on `.vk-vtools__t` / `__bm` / `__o`. Same look as INCEPTOR draws today, with two differences: the tile dims by colour instead of opacity, so its focus ring stays bright (a tool that is on and unusable still shows it is on); and `.is-left` now also works for a submenu inside a menu bar menu (INCEPTOR's local rule lost to the open-menu rule there). Adopting: drop `.in-sub*`, `.in-menu-sub`, `.in-ctx`'s box rules and the `.vk-vtools__*[aria-disabled]` opacity rule.

## 0.41.231 (2026-12-09)

- **A tick box for the apps** (`.vk-check`, PROCESSOR's "Don't ask again" on the Look-replace confirmation; Patrick asked for the design system's checkbox and dialog pattern): a label around a real checkbox, a flat 16px well that fills with the app colour and a dark tick when on, hover tint, keyboard focus ring on the box, disabled .38; in a dialog it sits between the message and the actions with the dialog's 18px inset. PROCESSOR drops `.ui-check` and `uiConfirmCheck`'s own box at its next re-pin. The web form's `.vs-check` is unchanged.

## 0.41.230 (2026-12-09)

- **An add rail in a column of its own** (INCEPTOR's Canvas tab; Patrick 2026-12-09, cards `DS-add-rail-permanent` and `DS-add-rail-narrow`: a permanent third column, "A: Layers 232, Properties 280"; the fly-out of the 0.41.228 draft is dropped and never shipped). No new class: the existing rail (`.vk-rail-head`, `.vk-rail-item`, `rail-view.js`) sits in a 176px column with the shared window inset on both sides. `AGENTS.md` records the widths and why, the specimen's rail entry shows the 176px column, and `test/rail-column.test.mjs` draws the shared row (icon, name, star) with INCEPTOR's real widest names: every one shows whole at 176px in all four app colours, and "Reference image" is cut at 156px.
- **No version tags on rail rows** (Patrick: "we dont need the tags, just the disabled link is fine"): a row for something not built yet is a disabled row (`aria-disabled="true"`, tip "Coming in a later version.") with no "V1.1" or "LATER" tag. Apps drop the tags when they adopt; `.is-later` stays in the CSS for apps still using it.

## 0.41.229 (2026-12-09)

- **`rig.import()` checks every field of a take it uses** (`motion/rig.js` 0.3.0, take format 2; DIMENSOR backlog 4.143, brief from the motion-engine session): `warm` and `n` come from the rig's loop and duration (one helper shared with `bake()`), and `periodic` is re-derived from the take's own `ends` (the clean move's start and end position and pitch, new) and its base track yaws by bake's own seam test (one shared helper); a take that disagrees is refused. Format 1 takes are refused. No app saves a take.
- **Tests:** `test/rig-import.test.mjs`: the round trip is bit for bit on all 8 rigs, looped and one-shot, at 24 probe times; six planted faults each throw; each guard taken out of a copy of `rig.js` lets its faults through.

## 0.41.228 (2026-12-09)

- **An icon on a choice tile** (`.vk-pick__ic`, `app/app.css`; INCEPTOR's OUTPUT formats, Patrick 2026-12-09): a 16px icon above the tile's name, optional, every tile of a group has one or none. A tile with one is 22px taller.
- **Nine file-format icons** in `icons/menu-icons.js`: `fmtSvg`, `fmtPng`, `fmtLottie`, `fmtDotLottie`, `fmtAnimSvg`, `fmtMp4`, `fmtWebm`, `fmtPngSeq`, `fmtPdf` (menu icons JSON and sheet rebuilt).
- **Tests:** `pick-tiles.test` checks the icon and its drawing (size, place, colour at rest, picked and hovered, dimmed on an unavailable tile, 16 x 16 whatever the svg's own width says) and a group with none; 23 planted breaks. `menu-icons-sync.test`: every icon is the same drawing in `menu-icons.js`, the JSON and the contact sheet (fmtWebm had been left stale in the last two).

## 0.41.227 (2026-12-05)

- **Choice tiles** (`.vk-picks`, `.vk-pick`, `app/app.css`; INCEPTOR audit item 18): a radio group of tiles, a name over a few words, for choices like export formats.
- **Tests:** `reset.test` waits 20s for the reload (a fresh Edge now and then takes over 5s).

## 0.41.226 (2026-12-05)

- **A shared keyboard shortcuts sheet** (`interactions/keys-sheet.js`, `.vk-keys`, `.vk-modal--keys`; INCEPTOR audit item 20): one search, grouped rows, one key column, in a 960px dialog with a Close button under the list. One long line never costs the second column. Each app had built its own.

## 0.41.225 (2026-12-05)

- **A disabled scrub in a locked row dims once** (`app/app.css`; INCEPTOR): inside `.is-locked` it reads the locked 60%, not 60% of 38%. An app can drop its local override.
- **A name's second line on a warned row** (`.vk-layer__name small`, `app/app.css`; QA): cut with "…" like the first.

## 0.41.224 (2026-12-05)

- **A warning on a closed stack row** (`.vk-layer__warn`, `app/app.css`; INCEPTOR): a row whose open settings would show a warning note carries the caution mark while closed, with the note's line as its tip. Clicking it opens the row. The name gives way to it, the row keeps its height, and under the pointer it behaves like any row control.

## 0.41.223 (2026-12-05)

The menu rows that still had an empty icon column, and a Dash toggle that can be read.
- **Six menu icons** (`icons/menu-icons.js`): `surface` and `emitter` for PROCESSOR's Image > Paint surface… and Paint emitter…; `caseUpper`, `caseLower`, `caseTitle`, `caseSentence` for INCEPTOR's Type > Change case rows.
- **Livelink's Connected rows** lead with the app's own tile, from DIMENSOR: `.vk-menu-ic.vk-livelink-tile` (`app/link.css`). On a highlighted row this app's letter takes the row's ink. This app's row and a not-open one are reference rows, `.vk-menu-item.is-static`: now shared, never lit under the pointer or the keyboard. DIMENSOR can drop its two tile rules and its `.is-static` rules.
- **`dash` redrawn** (`icons/inceptor-icons.js`): three heavy dashes, so the Dash toggle's on colour shows at 100%. The Dash effect's rail icon is the same drawing.

## 0.41.222 (2026-12-05)

Two gaps PROCESSOR found taking the shared gradient editor, and two tooltip and test follow-ups from QA.
- **A disabled value scrub:** `.vk-scrub[aria-disabled="true"]` is .38 like every disabled control, with no hover brightening; it keeps the pointer for its why-tip (`app/app.css`). An app can drop its local rule.
- **An app's own gradient blend:** `mountGradientStops` takes `barCss(stops)` and `colourAt(stops, pos)`; either returning nothing leaves the module's sRGB. A caller that passes neither is unchanged.
- **Tooltips with `warm: 0`** (no app sets it): the old tip's deferred close no longer cancels a hover tip waiting to open (`interactions/help.js`).
- `AGENTS.md`: the roll row says what INCEPTOR built, Evolve a button with the die and not a latch.
- Tests: the two new rules and blend hooks with five planted breaks; a check for the same control focused again without a ring; the toast hover check no longer races a busy machine.

## 0.41.221 (2026-12-04)

A tile as a drop target (INCEPTOR: an .svg dragged onto a character's tile). `app/thumbs.css`.
- **`.vk-thumb.is-drop`:** a 2px dashed line just inside the tile, over picture and label, in the app colour (light on a selected tile), on a solid 2px `--bg-0` line; no tint. The app sets it on the one tile that would take the drop.
- **File drops, written down:** a page that takes the file anywhere shows the cursor only; a frame drawn on a canvas gets a solid 2px `--bg-0` line with the dashes on it.

## 0.41.220 (2026-12-04)

A tooltip no longer stays up after focus has moved on (seen in PROCESSOR). `interactions/help.js`; no CSS change.
- **Focus moving to a control that opens no tip closes the old one:** no tip at all, a tip that only repeats the label, or a focus with no ring. A re-rendered control that takes focus back still keeps its tip without a flicker.

## 0.41.219 (2026-12-04)

A drawer in a side column wraps its chips (INCEPTOR's Looks). A rule only: no CSS change.
- **Full names, wrapped 8px under the title line**, where they do not fit one row at the baseline: no sideways scroll, no 3 to 4 letters. A bar under the workspace is as before. The older v0.41.157 line ("never gets a scroll") that contradicted the drawer-bar rule is replaced by a pointer.

## 0.41.218 (2026-12-04)

Icons in a library carry no printed name (Patrick on card `DS-library-names`: "No names on tiles"; design `REQ-DS-library-names-r2`). A rule only: no CSS change.
- **A library of drawings is a grid of the drawings.** The name is in the tile's tip, in the strip under the grid for the selected icon, and in the accessible name. Glyphs, symbols and My library keep their tiles. INCEPTOR: leave the label off the Icons tab, say "name and licence" in the empty strip line, remeasure the grid's row height.

## 0.41.217 (2026-12-04)

Three parts of the asset browser KOMPOSITOR asked for (`notes/DESIGN-REQUEST-asset-browser-three-parts.md`).
- **A lead that is a button** (`<button class="vk-ab__lead">`): no browser button box, the column wide and 28px high, keyboard ring inside. KOMPOSITOR drops its local lines.
- **One form of the Library item:** a `<button class="vk-menu">` set as the menu titles are, `--hover` while the browser is open. At the right end of the bar the word ends on the 22px window margin. KOMPOSITOR drops its reset; INCEPTOR's boxed button becomes this.
- **Empty views in an asset list** run to 60ch (`.vk-ab__msg .vk-empty__body`).

## 0.41.216 (2026-12-03)

A tool's extra settings open in the column and push the tools down (Patrick on review `DS-tool-flyout-r1`: "inline vertically, with the push if possible"; design `REQ-DS-tool-flyout-r2`). Rules and a specimen entry; no new class and no style change.
- **"+n" fold:** the folded controls open under the tile in a nested `.vk-vtools`; where the column has no room they open in the sideways row as before. Closing, keys and the fit rule are in `AGENTS.md` "Tool-column extras".
- **A press below an open push** (a "+n" fold or a tool group's block) closes it on the click, never on press-down, so the press is not lost.
- **INCEPTOR to build:** `foldExtras`, the group close in the tool column, and its local `.in-toolctl__more` rule goes.

## 0.41.215 (2026-12-03)

Drawings for INCEPTOR's menu rows that had an empty icon column (UI audit, item 5). New drawings, **pending Patrick**.
- **`icons/menu-icons.js`:** Align and its six directions, both Distributes, Tidy; Arrange and the four front/back moves; Group, Ungroup; the nine Boolean verbs; Join, Average, Set start point, Offset path, Clean up, Trace; Make symbol, All on this layer, Select same; Font browser, OpenType, Variable axes, Change case; Load audio, Depth, Library, Save Look, Canvas; Help › Welcome (`welcome`, a flag).
- **Four are copies under INCEPTOR's menu names** (the same verb): `cut` (the scissors), `animator` (text animator), `stroke` (outline stroke), `image` (the image source).
- **INCEPTOR:** vendor `menu-icons.js`; in the Boolean menu use `boolTrim`, `boolCrop` and `boolOutline` for Trim, Crop and Outline (their names from the label draw Trim paths, the crop tool and Outline view). Tick rows (Pixel preview, Rulers, Blend) show the tick, not an icon, so they have none.
- `scripts/check-icon-dupes.mjs` allows the four copies by name.

## 0.41.214 (2026-12-03)

One gradient stop editor for the suite (Patrick, card `DS-gradient-stops`: "A: stops under the bar", run to the extents, end pointers aligned to them).
- **`.vk-grad*`** (new, `app/gradient.css`, in `dist/app.css`) and **`interactions/gradient-stops.js`** (`mountGradientStops`): a full-width bar with its stops under it; at 0 and 100% the pointer is upright on the bar's end and the square stops flush with it. Click to add, drag, drag off to remove; `+` / Insert, Delete / Backspace, arrows, Home, End, Enter from the keyboard; a run of presses is one undo step; no key acts while a stop is being dragged; options `alpha` and `fixedEnds`. Rows under it from `.vk-grad__nums` and `.vk-grad__colour`.
- **Apps adopt it** in place of their own (INCEPTOR `.in-clr-grad*`, PROCESSOR `.ramp-*`). For INCEPTOR three things change in behaviour: after a removal the pick goes to the stop before; a run of arrow presses is one undo step; the row labelled Stop is Position.
- Specimen group Colour; `vk-swatch` is now shown there and leaves the pending list.
- **Fixed:** the specimen page did not include `app/colour-picker.css`, so its colour picker has been shown unstyled since v0.41.208 (apps were not affected: `dist/app.css` had it). `check-drift` now fails when an app stylesheet is missing from the specimen.

## 0.41.213 (2026-12-03)

Controls over the picture: two faults found by round 2 of the INCEPTOR audit, and the fold fly-out written down (`REQ-DS-over-picture-r1`).
- **Tool fly-out row** (`.vk-vtools__opts`): tops aligned, so it can hold whole controls of unlike heights; this is the "+n" fold, kept as tiles (Patrick, card `DS-tool-flyout`). An app drops its own rule for it (INCEPTOR `.in-toolctl__more`).
- **`.vk-btn--float`** (new, `app/app.css`): a viewport toolbar button that cannot act keeps its solid fill and dims only its glyph or word; one that is also on (primary, `.is-on` or `aria-pressed`) keeps the accent fill. At .38 it turned see-through and over a white picture read as lit.
- **Value tile** (`.vk-vtools__t--val`): a button tile shows the accent ring on keyboard focus only; `:focus-within` also ringed it after a mouse press. A tile with a native select inside rings when the select does (keyboard, and also a click, which the browser counts as keyboard focus for a select).

## 0.41.212 (2026-12-03)

A chip that cannot act now looks it (`REQ-DS-chip-disabled-r1`).
- **`.vk-chip[aria-disabled="true"]`** and `.vk-chip:disabled` (`app/app.css`): .38, not-allowed cursor, no hover look on plain, selected or group chips. INCEPTOR needs it for motion presets that cannot act; KOMPOSITOR's own copy in `ui/kmp.css` can go.

## 0.41.211 (2026-12-03)

A card you can put away, and INCEPTOR's two font dialog rulings written into the rules (`REQ-DS-card-close-r1`).
- **`.vk-empty__close`, `.vk-empty__foot`** (`app/help.css`, specimen group Panels): a close icon button at the top-right of an empty-state card, and a foot for "Don't show again". Such a card is border-box, so a width the app gives is its outer width; an app's own placement of the card wins; its `.vk-btn-row` is centred when it wraps. INCEPTOR's local rules for both go when it adopts them.
- **AGENTS.md:** "A card you can put away" (what Close and Don't show again mean, and the way back); under "Font project UI", starting a font project from a starter and adding your own licence text.

## 0.41.210 (2026-12-03)

The character grid and the rules INCEPTOR's font work needed written down; the dialog focus trap carries on from a clicked spot (`REQ-DS-char-grid-font-cells-r1`).
- **`.vk-tilegrid--char`** (`app/thumbs.css`): fixed 30px character tiles, as many a line as fit, the character centred in mono under its picture, the shared X while empty, the focus ring drawn inside the tile. Lifted from INCEPTOR's Font project navigator; its local `.in-fcell` rules go when it adopts the class.
- **AGENTS.md:** the character grid and its keys (one Tab stop, arrows); the type metric lines and the advance handle on a font cell (Patrick: "As drawn: five guide lines"); Help > Licences gets a "Software" group, last, for bundled code.
- **`docs/VIEWPORT-HANDLES.md` section 16:** the advance-width handle, a white square with an accent ring.
- **A headed run of licences** (`app/asset-browser.css`): a second `.vk-licences` run whose first child is a `.vk-sub-head` sits 22px under the first run, its rows 6px under the heading.
- **`trapFocus`: a click, then Tab** (`interactions/modal-focus.js`; PROCESSOR, DS-MODAL-WIDE-TRAP). After a click inside a dialog on something that takes no focus (a row's name, an open licence text, the title), Tab and Shift+Tab carry on from the clicked spot, as Edge does with no trap, and wrap at the dialog's ends. They went to the first or last stop. A new copy of the file is all an app needs.
- **AGENTS.md, the Font export dialog:** warnings that do not block move up, under Formats; blockers, failure and progress sit between the scrolling body and the actions (INCEPTOR QA).
- **Specimen:** Character grid (Thumbnails); the Licences Software group (Asset browser).
- **Tests:** `node test/char-grid.test.mjs`, the specimen's own markup in Edge with the repo's fonts, 6 mutants each failing a check; `node test/licence-groups.test.mjs`, the Software group's spacing, 2 mutants; `node test/modal-focus.test.mjs`, now 35 mutants, with 18 clicked spots checked against Edge's own order.

## 0.41.209 (2026-12-02)

A wide dialog and a shared dialog focus trap (PROCESSOR's Help > Licences dialog, PR #596; `REQ-DS-dialog-width-focus-r1`). New: `.vk-modal--wide` in `app/app.css` and `interactions/modal-focus.js`. Nothing changes in an app until it adopts them.
- **`.vk-modal--wide`:** 560px, never wider than 90% of the window; the one width above the default 300 to 440px. PROCESSOR's local `.ui-card.is-wide{width:560px}` is replaced by it.
- **`trapFocus(modalEl, { initial })`** keeps Tab and Shift+Tab inside an open dialog and `release()` puts focus back on the opener. The stops are what Chromium's own Tab order reaches in the dialog: links with an href (PROCESSOR's own trap skipped them), buttons, fields, selects, text areas, summaries, contenteditable, tabindex 0, a scrolling box with nothing focusable inside (an open licence text) and one stop per radio group; it skips disabled (a `fieldset[disabled]` too), tabindex -1, hidden, inert, `visibility:hidden` and a closed `<details>`'s content; an `aria-disabled` button stays in, so its why-tip is reachable. The trap acts only at the ends. Not handled: tabindex above 0, audio and video controls, iframes. A dialog over a dialog: only the newest traps. No imports, names prefixed `mfx` / `MFX_`.
- **AGENTS.md:** the Font project UI (composed-cell editor, Font generator specimen, Font export dialog) is named as three compositions of existing parts (ruling to INCEPTOR, no new class).
- **Specimen:** two entries in Dialogs (A wide dialog; Tab stays inside a dialog).
- **Tests:** `node test/modal-focus.test.mjs`, real Tab presses in Edge and the real CSS, 15 mutants each failing a check.

## 0.41.208 (2026-12-02)

The shared colour picker (`REQ-DS-colour-picker-build-r1`; Patrick 2026-12-02, card `DS-colour-picker-area`: "A square and a hue bar"). New: `app/colour-picker.css` (class family `.vk-cpick*`, in `dist/app.css`) and `interactions/colour-picker.js`. Nothing changes in an app until it adopts it.
- **One picker, parts optional per setting:** the colour area and the hue bar always; an alpha bar, the before and now chips, the hex field, the shared eyedropper (`MENU_ICONS.eyedrop`), a None button and R G B fields as the setting needs. 240px wide, 12px padding, `--bg-2` with `--app-shadow-pop`, fields on `--bg-3`.
- **`mountColourPicker(host, { value, alpha, none, eyedropper, before, rgb, title, onInput, onCommit, onNone })`** returns `{ get, set, setBefore, destroy, el }`; **`openColourPopup(anchor, opts)`** opens it beside the row, never over it (auto prefers the left), closes on Esc and an outside press, and never closes while the eyedropper is open (the stranded-picker bug PROCESSOR found). The maths (`cpkHexToRgb`, `cpkRgbToHex`, `cpkRgbToHsv`, `cpkHsvToRgb`) is exported. No imports, names prefixed `cpk`, so PROCESSOR can paste it flat.
- Gestures: drag the area and the bars (Shift = a tenth as far), arrow keys 1% (hue 1 degree), Shift+arrow 10% (hue 36), hex takes 3 or 6 digits with or without `#`, R G B 0 to 255; a grey keeps its hue.
- **Where it replaces something (the apps' own work, one at a time):** PROCESSOR's `.cp-pop` and its native colour inputs on FX colour params (`76-params.js`) and the motion From and To colours (`74-motion.js`); INCEPTOR's wheel popover (`in-clr-pop`); DIMENSOR's native colour inputs (`src/ui/controls.js`); KOMPOSITOR's Background colours (`ui/background-ui.js`).
- `node test/colour-picker.test.mjs`: the maths round-trips, every part, the gestures, the popup, and the dropper drawing against `MENU_ICONS.eyedrop`, each with a mutant.

## 0.41.207 (2026-12-01)

Four rules INCEPTOR had to re-declare, now shared (the INCEPTOR UI audit, `V3KTR-COWORK/reports/inceptor-audit/AUDIT.md`, items B5 to B8; `REQ-DS-shared-gaps-r1`). No new look: each is the rule INCEPTOR already draws, written once.
- **A disabled menu item never lights on hover:** `.vk-menu-item.is-disabled` on hover (and `.is-hover`) keeps no fill and `--tx-2` text (its icon and shortcut already did); on keyboard focus it shows `--bg-4` with `--tx-1`. It still keeps the pointer so its why-tip shows. Before, the generic hover filled it with the accent while the text stayed grey.
- **A disabled icon toggle:** `.vk-icon-tog[aria-disabled="true"]` is .38, keeps the pointer, and changes neither fill nor colour on hover (a disabled one that is also on keeps its accent).
- **A pressed text tile:** `.vk-vtools__t--val[aria-pressed="true"]` keeps `--tx-0` and shows an accent bar under it (accent text at 9px is 4.0:1 on `--bg-3`).
- **`.vk-vscrub__name`:** the three-letter name above a number tile's value (`--tx-1`, the tile's own 9px mono).
- `node test/shared-gaps.test.mjs`: each rule measured in all four apps' themes, each with a mutant.

## 0.41.206 (2026-11-30)

One INCEPTOR icon (`REQ-DS-glyphs-icon-r1`; asked for by the INCEPTOR build session for the Type menu's "Glyphs…" row, which must not share the Glyph generator's ink blot). Nothing changes in an app that does not map it.
- **`glyphs`** in `icons/inceptor-icons.js`: one character cell, an omega sitting on a baseline inside a square (the cell at 0.6, the omega at full strength, the baseline running out to both sides of the feet at 0.3). It reads as "a font's symbols" and shares nothing with `glyph` (the generator) or `areatype` (a text box with a T).
- At true 14px against all 488 drawings the nearest is `srcobject` 0.608; with half-pixel shifts the worst is 0.581. Ink margins 2.8 on all four sides, 25% box centre 7,7.

## 0.41.205 (2026-11-30)

The eyedropper is redrawn (`REQ-DS-eyedrop-icon-r1`; Patrick: "the current one is reading like a syringe more than an eye dropper"). Same name, same place, one drawing in both files; nothing else changes.
- **`MENU_ICONS.eyedrop` and `INCEPTOR_ICONS.eyedrop`** are a dropper now: a rounded bulb, a ferrule, a glass tube that tapers to a tip, a level mark in the tube and one drop under the tip (the only fill). The old drawing was a blunt barrel with a thin needle, which read as a syringe or a marker.
- Measured at true 14px against all 488 drawings: nearest partner `pen` 0.564 (the old drawing was 0.686 against `pencil`); with half-pixel shifts 0.634. Ink margins 1.7 on all four sides, 25% box centre 7,7.

## 0.41.204 (2026-11-30)

One INCEPTOR rail icon (`REQ-DS-inceptor-rail-icon-glyph-r1`; asked for by the INCEPTOR build session for its new Glyph generator, row `gen-glyph`, between Differential growth and L-system). Nothing changes in an app that does not map it.
- **`glyph`** in `icons/inceptor-icons.js`: a left-right symmetric ink blot (a closed curve with a cleft at the top and the bottom, like a Rorschach blot or a circuit-board glyph) with a trace out of each side ending in a round pad. The blot is at full strength, the traces at 0.6, the pads are dots. Centred in the 24 frame (ink margins 2.1 / 2.1 / 5.5 / 5.5, 25 % box centre 7, 7 at 14px). Against every other drawing at true 14px its nearest partner is 0.606 (the app's `star2`), 0.612 at half a pixel off; the bar is 0.65. The duplicate check is clean and its control fails.
- INCEPTOR maps `gen-glyph` to `glyph` through `SAME_AS` and drops its named placeholder. The stems the generator can make at 45 and 90 degrees are not drawn: at 14px they turned the blot into a face or a jellyfish.

## 0.41.203 (2026-11-30)

The Help menu gets a Licences row (`REQ-DS-help-licences-row-r1`; Patrick answered card `DS-licences-help-row` on 2026-11-30, option A: "Add a Licences row after Terms in every app"). Documentation only: no CSS, no script, no icon.
- **AGENTS.md "T5 Help menu":** the order is now **Guide · Shortcuts · Contact · Privacy · Terms · Licences · About <APP>**, icon `doc` (the same as Terms). The row opens the shared Licences dialog (`.vk-lic`, v0.41.195 to v0.41.201). INCEPTOR keeps its Library route as a second way in; DIMENSOR moves its Licences out of the About submenu to this row; PROCESSOR and KOMPOSITOR add the row.

## 0.41.202 (2026-11-30)

Camera rig 0.2.0 (`REQ-DS-motion-rig-v020`; from the motion-engine session, asked for by DIMENSOR so it can bake camera rigs in a Web Worker). Behaviour only, no CSS, no UI pattern. Nothing changes in an app that does not call the new methods: against v0.1.0, all 8 rigs x 3 moves x looped and one-shot x 501 samples, plus `bound()`, are JSON-identical (24,048 checks, 0 differences).
- **`motion/rig.js` 0.2.0:** new `rig.export()` (the baked take as versioned plain data with one transferable `Float64Array`), `rig.import(take)` and `createRig({ take })` (read it through the same path as a local bake). A take made with other inputs, including an edited profile object, or another take format is refused. The base track is stored as a packed `Float64Array` inside. The doc comment on `rig2d` now lists `shutterLean`. `VERSION` is `0.2.0`; still no imports, no DOM. Copied byte for byte from COWORK `reports/motion-engine/core/rig.js` at commit bc23b5431 (sha256 9d1f0a5886de10c7...).
- **Vendoring:** one new top-level name, `TAKE_V`, so the file now adds 28 (listed in `motion/README.md` and AGENTS.md). PROCESSOR checks its module for it before taking the tag.
- **`test/rig.test.mjs`:** 20 checks (16 + 4: the export/import round-trip on every rig, looped and one-shot, through `structuredClone`; the transferred buffer; refusal of a take made with other inputs; a negative control, a planted fault in the take fails the round-trip). Import path `../motion/rig.js` as in v0.41.184. **`test/rig-take.test.mjs`** (the design repo's own, 3 checks, each with a mutant): an edited profile object of the same name is refused by the profile hash (the 20 did not fail without it, the name check refused the other case first); the rig keeps its own copy of an imported take.
- **`motion/README.md`:** the export/import usage, the end-of-move rule for `bake`, the 28 names, and what import does not check (the engine version, a take's own `n` and `warm`).

## 0.41.201 (2026-11-30)

A link style for Help > Licences (INCEPTOR's p1-ab-licences). Nothing changes in an app that has no link in a licence set.
- **`.vk-lic a`** is `--tx-1`, the name's size (`--fs-row`, so it does not fall back to the page's 16px in a dialog on `<body>`), underlined, with the pointer, and `--tx-0` on hover: the same link as `.vk-store-detail a`. The browser's blue failed axe contrast on the set's `--bg-3` in every row (the Source link in `.vk-lic__head`). INCEPTOR drops its local `.vk-lic__head a` rule on this tag.
- `node test/asset-browser.test.mjs`: the link's colour, size, underline and pointer, 4.5:1 on `--bg-3` in all four app themes, and a mutant (the rule removed).

## 0.41.200 (2026-11-30)

Two small INCEPTOR follow-ups: the empty-state body text and a disabled thumbnail. Nothing changes in an app that uses neither.
- **`.vk-empty__body` is `--tx-2-hi`** (it inherited `--tx-2`, 3.29:1 on a raised ground; INCEPTOR's open-blank prompt failed axe on it). v0.41.145 fixed the other muted texts and missed this one.
- **A disabled thumbnail:** `.vk-thumb[aria-disabled="true"]` and `.vk-thumb--card[aria-disabled="true"]` are dimmed to .38 with no hover wash and a not-allowed cursor; they keep the pointer so a why-tip shows (the rule "A disabled control says why").
- Specimen group "Thumbnails" (rest, selected, disabled; the thumbnail was on the pending list). `node test/empty-thumb.test.mjs`: the colour, the dim, the no-wash and the cursor, and a selected one keeping its selection on hover, each with a mutant.

## 0.41.199 (2026-11-29)

The shared licence label for CC0 is "CC0 1.0" (KOMPOSITOR's shared-module check, M21; asset access alignment). `interactions/licence.js` names every licence with its version ("CC BY 4.0", "OFL 1.1", "Apache 2.0") except CC0, which printed "CC0" although its entry has version 1.0; "CC0 1.0" is the licence's name and what KOMPOSITOR's credits file already writes. The shown or hidden verdicts are unchanged, and the module's wording stays app-neutral for all four apps.
- **The CC0 label** is "CC0 1.0" in the module (the tag and the credit line; CC0 items are not listed in the credits file, they need no credit); the specimen's tag example matches. `node test/licence.test.mjs`: the label checks and a mutant for it.
- **Not changed:** the reason phrases ("a work that adapts", "the work is for personal use", "the item to be used in an edit"). An app that wrote its own nouns adopts the neutral ones.

## 0.41.198 (2026-11-29)

`toast()` takes `pinned` (INCEPTOR's send status, LINK-MOUNT), and the handles test follows the v0.41.155 add-button rule. Nothing changes in an app that does not pass `pinned`.
- **`interactions/toast.js`: `toast(msg, { pinned: true, action })`** is a progress pill for work that is still running: a pulsing `.vk-toast__dot` (`aria-hidden`; at rest under reduced motion), no timer, hover and focus change nothing, Esc does not close it, the action is the compact `.vk-toast__action` button. The app closes it with the returned handle when the work settles, or a new `toast()` replaces it, so one message is on screen. It sits where every toast sits; `.vk-toast--pinned` stays for a pill an app builds and places itself. `app/app.css`: `@media (prefers-reduced-motion:reduce){.vk-toast__dot{animation:none;}}` (the dot pulsed forever before; every app now shows it). `node test/interactions.test.mjs` 38 checks (twelve new), five of them mutants kept in the file: the reduced-motion rule, `aria-hidden` on the dot, the no-timer guard, the Esc guard and the compact action class.
- AGENTS.md "Toasts" and "Livelink": the pinned pill, the send result toast, the not-open toast with an "Open" action and the disabled send row with its why-tip.
- `test/handles.test.mjs` (test only): the section-head add button follows the heading `--sec-head-gap` after it (the v0.41.155 rule), not the right end; it failed against that rule since then. It now fails if the add button is pushed to the right end.

## 0.41.197 (2026-11-27)

INCEPTOR rail icons, batch 7 of 7 (`REQ-DS-inceptor-rail-icons-7-r2`, QA PASS; Patrick approved all eleven on card `DS-inceptor-rail-icons-7`, 2026-11-27). Icons only; no CSS or behaviour change.
- **Eleven rail icons** in `icons/inceptor-icons.js`, keys are the GEN row names in lower case with spaces dropped. Fields as shapes: `branching`, `circlepack`, `differentialgrowth`, `lsystem`, `maze`, `reactiondiffusion`. 2.5D: `drips`, `lightning`, `ripples`, `terrain`, `wireframe`. Same language and 14px measurement as the earlier batches; Branching, L-system, Terrain and Wireframe were redrawn to sit centred in the frame.
- **One mapping:** `branching` is INCEPTOR's "Fractal tree" row (its placeholder key was `tree`).
- Still placeholders in INCEPTOR: Hex grid and Perspective.
- App pins: INCEPTOR bumps `DESIGN_TAG` to v0.41.197 and maps the eleven names (Branching on its Fractal tree row) through its `SAME_AS` aliases; its fallback stays for Hex grid and Perspective.

## 0.41.196 (2026-11-27)

The Welcome tour takes a picture per step (KOMPOSITOR's Sequencer lives on the KOMPOSE screen, the rest of the tour on the EDIT one). Nothing changes in an app that does not name a picture.
- **`interactions/tour.js`: a zone may carry `shot` (and `size`).** A step with `shot` shows its own picture and places the box in that picture's pixels; a step without one shows the shared picture the markup carries, also when it follows a step with its own. Every named picture is loaded and decoded when the tour opens; the picture and the box change together, and on a slow load the words and count change at once while the old picture keeps its old box until the new one is ready (a picture that fails to load does not strand the step), so the box never sits over the wrong picture. Pictures are shown in the stage's fixed 16:9 (stretched otherwise): 1920 x 1080, 2560 x 1440 or 3840 x 2160. The box jumps when the picture changes and still glides for a move inside one picture. `state()` also returns the picture on show. Still one tour, one count, no new markup or CSS.
- `node test/tour.test.mjs`: 50 checks, nine of them mutants of `tour.js` (picture never swapped, box glides across a swap, no preload, own size ignored, a stepless zone keeps the last picture, box moves before a slow picture is ready, a slow picture never arrives, a late picture drags the tour back to its step, a failed picture strands the step), and 404, Back-while-loading and aborted-request cases that must fail.
- AGENTS.md "Welcome and tour": the one-picture-per-tab rule now says how.

## 0.41.195 (2026-11-27)

The asset browser shell as a pullable component, licence tags, the credit line and the Licences dialog (REQ-DS-asset-browser-r1/r2; fonts and licence brief 1.2 to 1.4). Nothing changes in any app until it moves onto the new classes.
- **`app/asset-browser.css`, one class family `.vk-ab*`** (in `dist/app.css`), lifted from KOMPOSITOR's Sounds browser (`.snd-xl*`) and INCEPTOR's Font browser and Library (`.in-fonts*`): the shell (a filters column and the results in two `.vk-frame`s), the head (kind tabs with Collapse, search, preview text, summary), the column header, rows (34px; 44px for a specimen row whose preview is the item in its own typeface; 4px apart; one `--ab-cols` grid for the header and every row), the foot (the selected item, its styles, Use). A selected row and a hovered item in use print `--tx-0` (AA in all four app themes). The font picker is this shell with a Fonts tab; the apps keep their own logic inside it.
- **Licence tags:** `.vk-tag--lic` (neutral) and `.vk-tag--lic.vk-tag--nc` (caution, for a licence that limits use); the word is always printed. **Credit line:** `.vk-store-detail__credit`. **Help ▸ Licences:** `.vk-licences` / `.vk-lic` (a set per row with its tag and a "Licence text" that opens `.vk-lic__text`).
- **The Library menu** is documented in AGENTS.md: one plain item beside the link light, `Mod+Shift+L`, no drop-down, no icon.
- Specimen group "Asset browser" (five entries); `node test/asset-browser.test.mjs` (18 mutants caught, runs on CRLF checkouts).
- KOMPOSITOR's 20px Sounds rows stay local until its adoption REQ moves them to the rule's 34px.

## 0.41.194 (2026-11-27)

Credits that travel between apps (REQ-DS-credits-wire-r1/r2/r3; the asset-alignment session's Livelink credits convention, COWORK `reports/asset-alignment/LIVELINK-CREDITS.md`). Code only: no CSS and nothing on screen changes.
- **`interactions/licence.js` gains three wire helpers.** `cleanCredits(list, { max, maxLen })` makes a credit list from outside (a Livelink message, a sidecar, a saved project) safe to keep: not an array gives `[]`, entries `cleanCredit` rejects are dropped, each string is cut to 500 characters (never inside a surrogate pair), repeats of one provider and id are kept once (the first wins), at most 200 entries (`CREDIT_MAX`, `CREDIT_MAX_LEN`); a `max` or `maxLen` that is not a finite number is the default. `mergeCredits(...lists)` is the union of several lists (arrays only), within the same limits, for items sent on that hold received ones. `creditListed(licence)` is what a sender lists: licences that ask for credit (CC BY, with NC and Share-Alike) and unknown ones, exactly what `creditsText` lists; OFL, MIT, ISC, Apache, CC0, PDM and V3KTR content are not. The rule goes by licence, never by kind of item: a CC BY or CC BY-SA font is listed.
- **`test/licence.test.mjs`:** 14 more mutants, all caught; three mutants whose target text had gone were re-anchored, and `expectFail` now fails the run when a mutation changes nothing (a stale anchor can no longer count as a catch).
- **`font-library/HOSTING.md`** matches the live `fonts.v3ktr.com`: headers are set per object at upload, the CORS shape took on the live bucket, and `Cross-Origin-Resource-Policy` is deliberately unset (a cross-origin-isolated page loads the faces through `FontFace` and `fetch` with CORS; only a no-cors load is blocked).

## 0.41.193 (2026-11-27)

INCEPTOR rail icons, batch 6 of 7 (`REQ-DS-inceptor-rail-icons-6`, QA PASS r3; Patrick approved all thirteen and the Square grid reuse on card `DS-inceptor-rail-icons-6`, 2026-11-27). Icons only; no CSS or behaviour change.
- **Thirteen rail icons** in `icons/inceptor-icons.js`, keys are the GEN Patterns row names in lower case with spaces dropped: `checks`, `dots`, `stripes`, `truchet`, `islamic`, `moire`, `penrose`, `voronoi`, `wallpaper`, `weave`, `distgrid`, `isogrid`, `polar`. Same language and 14px measurement as the earlier batches; `truchet` was redrawn as a ring with four corner arcs, `penrose` and `isogrid` nudged after the QA reviewer's first round.
- **One reuse, no new drawing:** the Square grid row uses the existing `grid` (INCEPTOR's placeholder key was `sqgrid`).
- Still placeholders in INCEPTOR: Hex grid, Perspective and Circle pack.
- App pins: INCEPTOR bumps `DESIGN_TAG` to v0.41.193 and maps the thirteen names plus Square grid through its `SAME_AS` aliases; its fallback stays for the rows not yet drawn.

## 0.41.192 (2026-11-27)

Fonts and licence brief, parts 1.1 and 1.5 (REQ-DS-licence-online-r1/r2, REQ-DS-font-library-r1/r2/r3; Patrick 2026-11-26: one font set and one licence policy for every app). No CSS and nothing on screen changes.
- **`interactions/licence.js`** (no imports, vendors flat): the suite's one licence gate, credit record and credits text, merged from KOMPOSITOR's sounds/licence.js, credits.js and INCEPTOR's library licence gate. A licence is read from an SPDX id or the provider's own words; CC0, PDM, CC BY, MIT, ISC, Apache-2.0, OFL and V3KTR's own content are always shown, CC BY-SA behind Share-alike, NC behind personal use, ND and unknown never. A version nobody stated is never written down; only real versions are read. `creditsText` lists the items that ask for credit (`{ all: true }` lists every item given; an unknown licence is listed). Test: `node test/licence.test.mjs` (24 planted mutants caught).
- **`interactions/online.js`** (no imports): the Ask / On / Off online-search switch, `gatedFetch` (refuses before `fetch`), `noticeFor(providers, { menu })`; the stored key is `vk.online`, an app's old key (KOMPOSITOR's `kmp.online`) is read once through `legacyKeys`.
- **Shared font library build** (`node scripts/build-fonts.mjs --library`, `scripts/build-font-library.mjs`): INCEPTOR's 152 families and DIMENSOR's three extras (Kiwi Soda, Y224, Darktech LDR) as lossless whole-file woff2 (no subsetting; 155 families, 338 faces, 51.2 MB; Roboto Flex and Darktech LDR stay the original TTF), a catalogue (`v3ktr-fonts` v1, with the source hash and google/fonts commit), licence files, NOTICE, CORS files and headers for `fonts.v3ktr.com`. The faces are not in this repo; **the catalogue, NOTICE and 155 licence files are committed at `font-library/v1/`**, hosting steps in `font-library/HOSTING.md`. Tested: `node test/font-library.test.mjs`; `--verify` decodes every face and compares tables, outlines and glyph flags (335 faces, 0 different).
- Not in this release (still to come from the same brief): the font picker, `app/asset-browser.css`, the licence tags and Licences dialog, the Library menu.

## 0.41.191 (2026-11-26)

REQ-DS-specimen-row (asked by INCEPTOR, ruled by its QA reviewer). Documentation only: no CSS, no behaviour.
- **Asset browser shell, Results:** a row that draws the item in its own typeface (INCEPTOR's Font browser) is 44px with a 4px gap instead of 34px or less, and its columns run action, name with a one-line meta, preview, then facets (the preview follows the name instead of leading); the tint tokens, keys and the rest of the Results rule are unchanged. A row that is only text and facets stays 34px or less. INCEPTOR's Font browser already builds it this way.

## 0.41.190 (2026-11-26)

REQ-DS-subhead-size (DIMENSOR asked which sub-heading size is meant). One CSS value change, no new class.
- **`.vk-micro-label`** is 9px with 0.14em letter-spacing, the same as `.vk-sec-sub` (it was 8.5px / 0.16em). Every micro-label is one size: a sub-heading (`.vk-sub-head`), a group's name above a seg or control (DIMENSOR's `choice()`, Relief, Include / How far, its `lbl()` sub-titles), the react block's head and a lane head. `.vk-sub-head` still only adds the gap above and below. **No app code edit:** every app that draws a name with `.vk-micro-label` gets the half pixel, and DIMENSOR's `test/grouplabels.mjs` signature checks (one size, spacing and colour on a column) still hold because the sub-heads and the names above controls change together. One test edit on DIMENSOR's pin: its `--break=oldsub` control (a `.vk-sec-sub` among 8.5px labels) can no longer fail, since `.vk-sec-sub` and a micro-label are now the same size; the control should inject `font-size:8.5px` instead. `.vk-menu-label` (menu group labels) is a different class and stays 8.5px. Test: `node test/sub-head.test.mjs`.

## 0.41.189 (2026-11-26)

INCEPTOR rail icons, batch 5 of 7 (`REQ-DS-inceptor-rail-icons-5`, QA PASS r3; Patrick approved all ten and the Spiral reuse on card `DS-inceptor-rail-icons-5`, 2026-11-26). Icons only; no CSS or behaviour change.
- **Ten rail icons** in `icons/inceptor-icons.js`, keys are the GEN Shapes row names in lower case with spaces dropped: `blob`, `starburst`, `superformula`, `guilloche`, `lissajous`, `waves`, `attractor`, `harmonograph`, `spirograph`, `stringart`. Same language and 14px measurement as the earlier batches; `attractor`, `stringart` and `waves` were redrawn after the QA reviewer's 14px measurements, `attractor` twice (the last form is tolerance-simplified, not thinned).
- **One reuse, no new drawing:** the Spiral row uses the existing `spiral`.
- App pins: INCEPTOR bumps `DESIGN_TAG` to v0.41.189 and maps the ten names plus Spiral through its `SAME_AS` aliases (the GEN rows carry a `gen-` prefix); its fallback stays for the rows not yet drawn.

## 0.41.188 (2026-11-26)

INCEPTOR rail icons, batch 4 of 7 (`REQ-DS-inceptor-rail-icons-4`, QA PASS r3; Patrick approved all twelve and the three reuses on card `DS-inceptor-rail-icons-4`, 2026-11-26). Icons only; no CSS or behaviour change.
- **Twelve rail icons** in `icons/inceptor-icons.js`, keys are the FX rail Style row names in lower case with spaces dropped: `bevelshade`, `castshadow`, `fieldgradient`, `flowlines`, `formhatch`, `glyphswap`, `guillochefill`, `metaball`, `offsetrings`, `outlinestroke`, `scanlines`, `trim`. Same language and 14px measurement as the earlier batches; five were redrawn after the QA reviewer's 14px measurements (`bevelshade`, `metaball`, `offsetrings`, `outlinestroke`, `trim`) and `flowlines` once more.
- **Three reuses, no new drawing:** the Corners row uses `cornerR`, Dash uses `dash` and Text boxes uses `textblock`.
- App pins: INCEPTOR bumps `DESIGN_TAG` to v0.41.188 and maps the twelve names plus the three reuses (Corners operator icon `cornerR`; `dashLine` and `text-boxes` through its aliases); its fallback stays for the rows not yet drawn.

## 0.41.187 (2026-11-26)

INCEPTOR rail icons, batch 3 of 7 (`REQ-DS-inceptor-rail-icons-3`, QA PASS; Patrick approved all eight on card `DS-inceptor-rail-icons-3`, 2026-11-26). Icons only; no CSS or behaviour change.
- **Eight rail icons** in `icons/inceptor-icons.js`, keys are the FX rail Deform row names in lower case with spaces dropped: `depthrelief`, `fieldwarp`, `noisewarp`, `wobble`, `pathonpath`, `puckerbloat`, `surfacewrap`, `textflow`. Same language and 14px measurement as batches 1 and 2; four were redrawn after the QA reviewer's 14px measurements (`noisewarp`, `pathonpath`, `puckerbloat`, `surfacewrap`).
- App pins: INCEPTOR bumps `DESIGN_TAG` to v0.41.187 and maps the eight names; its fallback stays for the rows not yet drawn.

## 0.41.186 (2026-11-26)

DIMENSOR's SVG import dialog (`REQ-DS-dlg-checker`; Patrick chose an automatic ground on card `D-svg2-picture-ground`). CSS and tokens, one new modifier, one dialog fix.
- **`.vk-dlg-preview--checker`:** the preview well becomes a transparency checker for a flat picture: `--checker-a` #777777 and `--checker-b` #8e8e8e in `--checker-cell` (8px) squares (three new tokens). It reads for a near-black logo (4.22 / 5.76) and a white one (4.48 / 3.28) with no brightness measurement, but not for every grey. Contrast with the two squares (`#777777` first, `#8e8e8e` second). Reads, 3.2:1 or more on both: `#000000` to `#2a2a2a` and `#fdfdfd` up. Weak, under 3.2 on at least one: the greys between, for example `#333333` 2.82 / 3.86 and `#eeeeee` 3.86 / 2.82. Lost, under 1.5 on at least one: `#5c5c5c` to `#afafaf` (under 1.5 on both: `#717171` to `#959595`), for example `#838383` 1.18 / 1.16. Not applied to `.is-empty`; the app turns it off for a live 3D view. Not for a photograph or a render.
- **`.vk-modal .vk-scrub`:** a slider in a dialog rests on `--bg-3` (its track was `--bg-2`, the dialog's own ground, so the empty part drew nothing). Applies to every dialog slider.
- Specimen: a new Dialogs entry (near-black, white and mid-grey logos on the checker, with the slider); the existing dialog preview demo now shows its slider track. Test: `node test/dlg-checker.test.mjs`.
- App pins: DIMENSOR adopts the class and drops its local `.vk-dlg-preview--checker` and `.dlg .vk-scrub` rules. **INCEPTOR's Render dialog sliders (Precision, Margin, Pen width, Scale, Loops) have no track of their own, so they get the visible track at its next pin (it pins v0.41.149).** PROCESSOR and KOMPOSITOR have no dialog slider.

## 0.41.185 (2026-11-26)

INCEPTOR rail icons, batch 2 of 7 (`REQ-DS-inceptor-rail-icons-2`, QA PASS r3; Patrick approved all twelve on card `DS-inceptor-rail-icons-2`, 2026-11-26). Icons only; no CSS or behaviour change.
- **Twelve rail icons** in `icons/inceptor-icons.js`, keys are the FX rail Effectors row names in lower case with spaces dropped: `cloth`, `fallandsettle`, `pile`, `repel`, `rope`, `softbody`, `springfollow`, `textanimator`, `textbounce`, `textspin`, `textwave`, `tilt`. Drawn in INCEPTOR's language (24 grid, 1.4 stroke, `currentColor`, tones 1 / 0.6 / 0.3, no fills except small dots) and measured at the rail's real size (14px icons in 24px rows): six were redrawn after the QA reviewer's 14px measurements (`cloth`, `rope`, `softbody`, `textwave`, `fallandsettle`, `tilt`), `cloth` and `softbody` once more.
- App pins: INCEPTOR bumps `DESIGN_TAG` to v0.41.185 and maps the twelve names; its fallback stays for the rows not yet drawn.

## 0.41.184 (2026-11-26)

Camera rig module (`REQ-DS-motion-rig-r1`; asked for by the motion-engine session, option A approved by the lead). A new behaviour file, no CSS, no UI pattern.
- **`motion/rig.js`:** the shared real-camera motion engine, one ES module, no dependencies, no DOM, CPU only, deterministic (seeded mulberry32, 240 Hz by default; the `rate` option changes the take). Rigs: Handheld, Shoulder, Gimbal, Steadicam, Dolly, Crane, Drone, Tripod. Exports `createRig`, `applyToLookAt`, `rig2d`, `RIGS`, `RIG_IDS`, `AXES`, `VERSION` (`0.1.0`) and `hashStr` (a helper used for the seed, not part of the camera API). Mask keys: `x y z pan tilt roll lens`; `rig2d` returns `{ dx, dy, rot, scale, shutterLean }`. Copied byte for byte from the motion-engine staging copy (COWORK `reports/motion-engine/core/rig.js`, sha256 f6a5a7e4debdeb15d70f...); the profile numbers are the proof-page values Patrick approved on 2026-11-26 and the frame comments in `applyToLookAt` are kept (the pivot and re-aim couplings depend on those signs).
- **`test/rig.test.mjs`:** 16 checks (`node --test test/rig.test.mjs`), two are negative controls (the seam check fails without the loop cross-fade; the character check fails when two profiles are swapped). Two changes from the staging test: the import path (`../motion/rig.js`) and the first negative control, which now runs on the periodic `hold` move and asserts the position seam (`s.pos > 1e-4`; 3.6e-11 m with the cross-fade, 1.35e-2 m without it): on the one-shot `walk` move the old condition was already true with the cross-fade on, so it could not fail on what it guards (QA, `REQ-DS-motion-rig-r1`). The motion session's staging copy takes the same change.
- **`motion/README.md`:** the API and frame conventions (the staging copy's README without its "where should it live" proposal).
- **Vendoring:** 27 top-level names (listed in `motion/README.md` and AGENTS.md); DIMENSOR and KOMPOSITOR import it, PROCESSOR checks for clashes before taking the tag. There is no prefixed variant.
- **Pulled like `interactions/scrub.js`:** at a pinned design tag, path `motion/rig.js`; there is no dist copy. Consumers in order: DIMENSOR, then PROCESSOR and KOMPOSITOR.

## 0.41.183 (2026-11-26)

INCEPTOR rail icons, batch 1 of 7 (`REQ-DS-inceptor-rail-icons-1`, QA PASS r3; Patrick approved all nine on card `DS-inceptor-rail-icons-1`, 2026-11-26). Icons and tooling only; no CSS or behaviour change.
- **Nine rail icons** in `icons/inceptor-icons.js`, keys are the row names in lower case so INCEPTOR maps them one for one: Replicate `array`, `blendsteps`, `depthsheets`, `shatter`, `slice`, `typetunnel`; Mask `clipby`, `maskbyfield`, `visibilitybyfield`. Drawn in INCEPTOR's language (24 grid, 1.4 stroke, `currentColor`, tones 1 / 0.6 / 0.3, no fills except small dots) and checked at the rail's real size (14px icons in 24px rows).
- **`scripts/check-icon-dupes.mjs`:** `done~menu:done` joins `SAME_VERB` (the shared `done` is one drawing in every app, v0.41.147), so the real run ends "no duplicate pairs"; the planted-copy control still fails.
- App pins: INCEPTOR bumps `DESIGN_TAG` to v0.41.183 and maps the nine names; its fallback stays for the 72 rows not yet drawn.

## 0.41.182 (2026-11-26)

REQ-DS-dialog-lists r4, the three open items from `VERDICT-DS-dialog-lists-r3` (text and specimen only; no CSS or behaviour change except one tip's wording).
- **Specimen:** the two Linked chips both read "Linked" (the word never changes) and share one owner; a note says the left chip carries the default tip and the right one, whose record has `dragHint: true`, carries the drag tip. The made-up word "Linked, draggable" is gone.
- **Specimen caption** for the pick list with a note now says the note is `--tx-1` on a hovered row.
- **Source not responding** tip is 12 words ("The source is open but not answering. Try again, or check it."), so every badge tip is within the limit. A test now checks every state, with a control that fails on the old 13-word text.
- App pins: no change needed beyond the v0.41.181 re-pin PROCESSOR already owes (`dragHint: true`).

## 0.41.181 (2026-11-26)

- **Dialog lists, QA round 3** (`REQ-DS-dialog-lists-r3`, answering the reviewer's six misses on v0.41.180). (1) The Linked tip is 12 words or fewer: `Linked to <APP>. Drag onto an image slot to copy it there` (12) with the hint, `Linked to <APP>. Updates when you ask` (7) without (card `DS-linked-tip-wording`, recommended option). (2) The drag hint is opt-in (`dragHint: true`), not on by default: PROCESSOR passes it, an app with no drag never says it has one. (3) The note on a hovered row is `--tx-1` (5.8 to 6.3:1 on the four app colours; `--tx-2-hi` was 3.78 to 4.11:1). (4) The specimen shows the Linked badge with its real tips and word counts, and AGENTS.md's Linked-asset badge entry names the hint, the 12-word limit and the opt-in. (5) AGENTS.md says the note is at least 16px from the label (it is). (6) A long pick list goes inside `.vk-modal__body`. Tests: `node test/dialog-lists.test.mjs` (tip at most 12 words, default has no hint, hover contrast on four app colours with a negative control, the note gap). **PROCESSOR re-pins once** and adds `dragHint: true` where it builds its Linked badge; DIMENSOR, KOMPOSITOR and INCEPTOR change nothing.

## 0.41.180 (2026-11-25)

- **Dialog pick list, row note, three actions, drag hint** (PROCESSOR `REQ-DS-dialog-lists-r1`; Patrick's cards `P-link-fx-source-dialog-pattern` and `P-link-fx-source-drag`). (1) `.vk-modal__list`: a list inside a dialog, with its own 18px side padding; `.vk-row` inside it sits on `--bg-3` (one step up from the dialog's `--bg-2`, where the shared row was invisible) hover is a tint over that, and the selected row is the shared selected look (mixed over `--bg-2`: mixed over `--bg-3` the white note measured 4.30:1, under AA). (2) `.vk-row__note`: a short right-aligned note at the end of a row, 11px, `--tx-2-hi`, never wraps, white on the selected row. (3) `.vk-modal__actions` now wraps (`flex-wrap:wrap`), so three actions fit the narrowest dialog; AGENTS.md says the order (way out, alternative, main action last and primary), one size, right-aligned wrap. (4) The Linked badge's tip adds "Drag onto an image slot to copy it there" (an app whose badge is not draggable passes `dragHint:false`). Specimen: "A pick list in a dialog, with a note on each row" and "Three actions in a dialog" (`specimen/catalogue/dialogs.mjs`); test `node test/dialog-lists.test.mjs`. PROCESSOR deletes `.ui-list`, `.ui-row-note` and `.ui-list .vk-row` after re-pinning.

## 0.41.179 (2026-11-20)

- **Removable tags: size rule and tips, text and specimen only** (QA `REQ-DS-removable-tags-r4`). The size line is now the per-line rule that was measured: four tags fit a 424px line only at 101px or less each, three at 137px or less, two up to the 149px cut, so eight tags take 2, 3 or 4 lines (98px each: 2 lines, row 100px; 105px each: 3 lines, 128px; cut names: 4 lines, 156px); the "54px" that was never measured is gone (narrowest 57). The specimen's x buttons carry `data-tip="Remove <name>"` and its disabled Add selected `data-tip` + `data-tip-desc`; AGENTS.md gives the tips as the shared `data-tip` + `data-tip-desc` pair and adds the fourth disabled cause (the effect's own object together with already-listed ones); `test/tags.test.mjs` checks the specimen markup. No CSS rule changed.

## 0.41.178 (2026-11-20)

- **Removable tags: text corrections only** (QA `REQ-DS-removable-tags-r3`, escalated for two wrong claims). The size line now states what was measured (see 0.41.179 for the per-line rule); the disabled Add selected has one tip per cause, each with a reason and a next step; the long-name tip is on the name span `.vk-tags__t`, as built. No CSS rule changed.

## 0.41.177 (2026-11-20)

- **Removable tags** (Patrick 2026-11-20, INCEPTOR's Avoid row: cards DS-removable-tags, -add, -case, -add-label). New `app/tags.css` (`.vk-tags`, `__tag`, `__t`, `__x`, `__more`, `__live`; in `dist/app.css`): flat neutral 22px tags with the name as typed in 12px, the x as the shared 22px row control, "Add selected" a normal button under the tags, a hover guard scoped to a stack row that holds a tag list. New `interactions/tags.js` `mountTags(row, { onRemove })`: click, Enter, Space, Delete or Backspace on an x removes it, focus moves to the next x, else the previous, else the add button, a live region says "Removed Logo". AGENTS.md rule "Removable tags", specimen entry, `test/tags.test.mjs` (15 checks, two negative controls).

## 0.41.176 (2026-11-20)

- **The shared scroll fade works in both directions, automatically** (Patrick 2026-11-20, card DS-horizontal-edge-fade; QA `REQ-DS-horizontal-edge-fade-r2`). `scrollFade()` also sets `data-fade-left` / `data-fade-right` on an element that scrolls sideways (axis read from its `overflow`; a row with `overflow-y:hidden` never fades top or bottom); `app/frames.css` masks with two gradients intersected, only while a fade shows; new `.vk-scroll--x` for a one-row bar that scrolls sideways with no bar (DIMENSOR's Library bar: it deletes its local `.pal-chips` mask and `fade()` and takes this). `scrollFades()` picks up `.vk-scroll--x`. New `test/edge-fade.test.mjs` (19 checks, negative control); `test/frames.test.mjs` now waits for frames instead of fixed 80 ms (it flaked under load). Note for apps: an existing `.vk-scroll` that scrolls sideways now fades left and right too.

## 0.41.175 (2026-11-20)

- **Welcome tour added to the system** (Patrick approved it 2026-11-20: cards DS-welcome-r13, DS-welcome-tour-approve, DS-welcome-highlight-colour). New `app/tour.css` (`.vk-welcome*`, `.vk-tour*`; in `dist/app.css`), new `interactions/tour.js` `mountTour()`, new core tokens `--tour-hi` (lemon #fff04d) and `--tour-hi-glow`, AGENTS.md rule "Welcome and tour", specimen group "Welcome tour", `test/tour.test.mjs` (35 checks, negative control). Each app supplies its own 1920 x 1080 screenshot, part list and one line per part, then adopts it. Mock history `V3KTR-COWORK/reports/welcome-mock/r8` to `r13`; the local file size of the approved mock was 674,160 bytes.

## 0.41.174 (2026-11-20)

- **Every roll / randomise button carries the die, automatically** (Patrick 2026-11-20: "check all roll buttons have a die"; DIMENSOR's Roll scene, Full random and Random hue had none). A `.vk-roll-rand` with no die of its own in its markup now draws the solid die (the same path as `ROLL_DICE_SVG`, a mask in `currentColor`, 13x15) before its label; a button that carries `ROLL_DICE_SVG` keeps that one only (`:has`), so nothing doubles. An app only has to put `.vk-roll-rand` on the button. New `scripts/audit-roll-buttons.mjs <url>` lists roll / random buttons with no die in a running page; `test/roll-die.test.mjs` (9 checks, negative control). AGENTS.md rule added next to the dice rule.

## 0.41.173 (2026-11-20)

- **Blends switch inset** (Patrick 2026-11-20, request eh9zv3rnlqk3jwrxh36f: in a param header row the knob looked tight against the left edge). `.vk-roll-blends__sw` had padding but no `box-sizing`, so its 30x16 track drew 34x20 and the 12px knob sat 2px from the left and right but 4px from the top and bottom. It is now `box-sizing:border-box`: a 30x16 track with the knob 2px from every side, off and on, the same as `.vk-switch`. The Blends tile is 4px narrower. Measured from pixels at 1x and 2x (`V3KTR-COWORK/reports/switch-inset/`).
- Comment only: the rail-head note now says full names with no count on the face (it still said counts).

## 0.41.172 (2026-11-19)

- **Horizontal narrow scrub** `.vk-vscrub--h` (INCEPTOR's zoom % in the bottom viewport toolbar, which had a local override): 26px, icon and number side by side, fill left to right; `interactions/vscrub.js` reads the modifier (drag along x, Left/Right arrows). Specimen entry added.
- **Toolbar numbers updated to INCEPTOR's measurements** (notes only): Minimal one column from a window about 819px tall (collapsed column 350px once the view tools left it); Expanded 576px in two columns (about 839px window), 448px in three (about 711px window); at 1366×768 Expanded scrolls, a trim is Patrick's call. The bottom view row carries no "View" label.

## 0.41.171 (2026-11-18)

- **Toolbar modes: Minimal and Expanded** (Patrick 2026-11-18). Minimal = the v0.41.170 push block (default). Expanded = every tile in labelled groups, flat, neutral, two columns when the stack fits the window else three (`.vk-vtools--expanded`, `.vk-vtools--cols3`, `.vk-vtools__grid`, `.vk-vtools__glabel`). One setting, View › Toolbar, beside View › Workspace. The view controls leave the tool column and become the bottom floating viewport toolbar (existing pattern), in both modes. A docked rail was tried and dropped. Mocks: `V3KTR-COWORK/reports/flyout-mock/rail-r5-compare.png`. Specimen entry added.

## 0.41.170 (2026-11-18)

- **Tool groups open as a solid block that pushes the tiles below down** (Patrick 2026-11-18, card `DS-tool-push`: option 3, "this would need to work for single column too, and have a rule on when it actually goes to two column"). New: `.vk-vtools__t--grp` (group tile with corner mark), `.vk-vtools__block` + `.vk-vtools__bm` (the members, one solid block), `.vk-vtools--cols2` (two columns, the block spans both), tone `--vk-push-tone`. **Removed:** the fly-out list (`.vk-vtools__fly--list`, `.vk-vtools__opts--list`, v0.41.165, held since .168), never shipped in an app. The one-vs-two-column rule is in AGENTS.md (one column only when the largest group fits when open; decided from window height, never on open); its numbers are on card `DS-tool-push-rule`, pending Patrick. Mock and measurements: `reports/flyout-mock/push3.png`. Specimen entry added.

## 0.41.169 (2026-11-18)

- **INCEPTOR icon batch 3 approved by Patrick** (2026-11-18, review card `DS-inceptor-icons-b3-r1`, no note): `closenear` (the Pencil's Close near start) and `symmetric` (the Width tool's Symmetric). INCEPTOR may adopt them. Only `pause` (the Welcome animation's toggle) is still pending. Notes only; no drawing changed.

## 0.41.168 (2026-11-18)

- **The tool fly-out as a list (v0.41.165) is HELD.** Patrick sent a push-down sketch after choosing it; Decisions card `DS-tool-push` compares the two (mock `reports/flyout-mock/push.png`, Shapes with seven members, his three two-column options, his tint note) and replaces the list unless he says otherwise. Nothing is removed; apps wait. Rule text only.

## 0.41.167 (2026-11-18)

- **Approved by Patrick (2026-11-18):** INCEPTOR icon batch 2, all seven (`underline`, `strikethrough`, `lockratio`, `scalestrokes`, `dash`, `invertdepth`, `goinside`; card `DS-inceptor-icons-b2`), and the shared favourite star `fav` / `faved`, with its one exception to "no fills except dots": `faved` stays a solid star (card `DS-faved-solid-star`). INCEPTOR and any app may adopt them now. Batch 3 (`closenear`, `symmetric`) and `pause` are still pending. Notes only; no drawing changed.

## 0.41.166 (2026-11-18)

- **`MENU_ICONS.pause`** (two bars, the twin of `play`): the Welcome animation's Pause / Play toggle. **Pending Patrick** with the Welcome screen (REQ-DS-welcome-r2); apps do not adopt it before.

## 0.41.165 (2026-11-18)

- **Tool fly-out as a list** (Patrick 2026-11-18, card `DS-tool-flyouts`, "B"): `.vk-vtools__fly--list` + `.vk-vtools__opts--list`, a vertical list opening left of its tile on `--bg-4` (one step lighter than the tiles), the opening tile matching, a corner mark on group tiles, `.is-up` near the window bottom. Short value fly-outs are unchanged.
- **A one-time notice** is a news toast plus a remembered flag (PROCESSOR's integrated-graphics notice). Rule text only.

## 0.41.164 (2026-11-18)

- **Flare skip / place, refined** (Patrick on K-flare-override, "Skip and place: both"): both are normal buttons in the actions row under the Flare heading; each starts a pick mode with a pill, Skip stays armed (pressed fill) until Esc, a second press or Done, Place ends after one click; the tool column shows Done while a mode is on; skipped lights get a row toggle to bring them back. Rule text only.

## 0.41.163 (2026-11-18)

- **INCEPTOR icon batch 3** (card `DS-tool-tile-faces`, Patrick 2026-11-18: "A: icons on the on/off tiles"): `closenear` (the Pencil's Close near start) and `symmetric` (the Width tool's Symmetric), the two on/off tool controls with no icon yet (`rubber` and `autoadd` are batch 1). Duplicate check clean, with a control run. **Pending Patrick's approval** (REQ-DS-inceptor-icons-b3-r1); not to be adopted before.

## 0.41.162 (2026-11-18)

- **Roll rows have no tray** (Patrick, INCEPTOR's Generators and FX stack): PROCESSOR's `Reset | [Randomise + latch]` (`.vk-roll-pair`) with further latches as their own `.vk-roll-blends` tiles on a second line; `.vk-roll-group` is deprecated for roll rows.
- **Three answers from existing patterns:** a per-title Look choice (two-option seg, name above), a flare's place a light (the pick mode) and skip a light (a row toggle). Rule text only, plus a deprecation comment.

## 0.41.161 (2026-11-18)

- **Section actions, made explicit** (KOMPOSITOR asked while moving Import… and Expand): every button that acts on or opens a section's content (Add, New, Import…, Expand, Side view, Collapse all, Save) goes in the row under the heading; the heading line carries only the section Reset, after the name. So `--sm` in a section head now means that Reset. Rule text only.

## 0.41.160 (2026-11-18)

- **Section actions** (Patrick 2026-11-18, card `DS-add-action`, "B: labelled buttons under the heading"): a section's add action, and its other actions, are a row of plain labelled `.vk-btn` in `.vk-sec-tools` directly under the heading, the same in every app (KOMPOSITOR's Groups was first). Verb and noun, primary add first, housekeeping last, normal size. `.vk-sec-add` (the icon +) is DEPRECATED for add actions and kept so pinned apps keep working. Supersedes the "two add buttons on a section bar" rule (v0.41.69). `.vk-sec-tools` now has a catalogue entry.

## 0.41.159 (2026-11-18)

QA reviewer's round on INCEPTOR icon batch 2 (`REQ-DS-inceptor-icons-b2-r2`):
- **`invertdepth` redrawn** to show a change: a dome at full, a dashed ghost bowl under it and a reversing arrow beside it (it read as a lens or a struck-through O).
- **`scripts/check-icon-dupes.mjs`:** `--shared fav,faved` also compares new shared icons against every other shared drawing, and `--control` plants a copy of `lock` (as an INCEPTOR icon) and of `eye` (as a new shared icon) and exits 0 only if both fail. The favourite star pair `fav ~ faved` is exempt (the same star, outline and solid).
- **The new icons and `fav` / `faved` are NOT adopted yet:** they wait for Patrick (one rule exception, the solid `faved`). The AGENTS.md note says so.

## 0.41.158 (2026-11-18)

Patrick's answers on card `DS-layer-controls-left`:
- **Stack and layer row controls stay at the row's end** ("B: keep them at the row's end"); the Layers tree's fixed slot is the same. The "waits for his card" notes are gone.
- **The section Reset moves to just after the heading name** ("reset button should move to after name"), 14px after it, like the + and other head tools. `.vk-sec-reset` no longer pushes right.
- **Open, on a Decisions card (`DS-add-action`):** under the left-aligned rule, a heading's add action as a `+` after the heading or a labelled button under it ("Add swatch").

## 0.41.157 (2026-11-18)

INCEPTOR findings (sections 6 and 7 of `V3KTR-COWORK/notes/INCEPTOR-DESIGN-FINDINGS-2026-11-16.md`):
- **`.vk-lockctl`:** mark the lock control and a locked row spares only it; a pressed eye or any other pressed control now dims with the row. Rows with no marker keep the old rule.
- **A disabled seg option in a locked row** is dimmed once (60%), not twice (23%).
- **`.vk-micro-label`** uses `--tx-2-hi`.
- **`.vk-btn--sm` is 22px** (`--row-h-sm`), so a small text tool button ("Side view", the section Reset) lines up with chips and small icon buttons (it rendered 18px).
- **`MENU_ICONS.fav` / `faved`:** the favourite star, outline and solid.
- **Chip name rule:** an abbreviated count keeps the visible text in the accessible name ("Lucide 2.1k, 2,055 items").

## 0.41.156 (2026-11-16)

- **Eyedropper placement decided** (Patrick, card P-e8-eyedropper-place): a `.vk-icon-tog` with `MENU_ICONS.eyedrop` between the hex value and the swatch in a colour row, accent while armed. Rule text only (PROCESSOR v1.19.0 ships it).

## 0.41.155 (2026-11-16)

Patrick 2026-11-16 (INCEPTOR panels card), all apps:
- **No box around a control group.** `.vk-row--stack` (and the react block's seg rows) lose their fill: the name sits on the panel ground above its seg or button group, flush with it, 12 above / 4 below; no hover; the group's buttons rest at `--bg-3`.
- **Left-aligned params.** `.vk-sec-add` no longer pushes to the right: a section's + follows its heading (14px). Head tools follow the heading; the section Reset alone stays at the right end. Layer-row controls wait on card `DS-layer-controls-left`.
- **`.vk-thumb--bleed`** for roll result tiles: the picture covers the tile, no grey ground or inset.

## 0.41.154 (2026-11-16)

- **Placeholder text passes contrast:** `.vk-input::placeholder` uses `--tx-2-hi` (a field is a raised fill; `--tx-2` was 4.10:1). An empty-state word in a picker row ("No template") uses `--tx-2-hi` too (QA reviewer, KOMPOSE story mock).

## 0.41.153 (2026-11-16)

- **A note inline in a panel sits flat:** `.vk-note` inside a `.vk-section`, `.vk-scroll` or `.vk-modal` drops its floating shadow and its 320px cap; `.vk-note--pinned` keeps both (found by the QA reviewer on the KOMPOSE story mock).
- **Layers tree:** a hidden row keeps its eye-off control at full, as a locked row keeps its lock (the QA reviewer's default on r4, which passed).

## 0.41.152 (2026-11-16)

- **A dialog never runs past the window** (DIMENSOR: Import SVG with its preview is 728px, so on a window under ~750px its Import / Cancel row went off-screen). `.vk-modal` is at most the window height less 22px top and bottom. New `.vk-modal__body`: wrap everything between the title and the actions in it (with `.vk-scrollbar` for the house bar) and the body scrolls while the title and the action row stay fixed. A modal without a body scrolls as a whole. Nothing changes for a dialog that fits.

## 0.41.151 (2026-11-16)

- **`MENU_ICONS.eyedrop`**: sample a colour (INCEPTOR's approved `eyedrop` drawing, promoted to the shared set for PROCESSOR's Emit From key colour). `pick` stays the point pick.
- **Colour pick mode written down** under "Pick on the clip": eyedrop icon, a pill naming the step, one click samples the source pixel and ends the mode, Esc cancels. The entry's place in the colour row waits on Patrick (card `P-e8-eyedropper-place`).
- **Labels rule:** a row's trailing icon toggles (react, lock, link, pick) do not count as a second control.

## 0.41.150 (2026-11-16)

- **`installTips({ host })`**: the tip element can live inside the app's landmark instead of `<body>`, so axe stops flagging `region` while a tip is open (INCEPTOR). The host must not set transform, filter or zoom (the tip is fixed). Default unchanged.
- **A locked row no longer dims its `.vk-lock` corner mark** (INCEPTOR's param panel kept a local rule for it).

## 0.41.149 (2026-11-16)

- **Tips show above dialogs.** `.vk-tip` was at z-index 1000 and `.vk-scrim` at 9500, so every tip inside a dialog sat behind its shade (KOMPOSITOR's greyed-out export Subtitles row; sheet `V3KTR-COWORK/reports/kmp-sprint/captions-finish/sheet-r2.png`). The tip is now at 10000, the top layer in every app.
- **Layers tree rule** (Patrick approved r3 on 2026-11-16 with four calls; mock `V3KTR-COWORK/reports/layers-tree-mock/mock-r4.png`): AGENTS.md "Layers tree". INCEPTOR builds it locally (`in-`) until a second app needs it.

## 0.41.148 (2026-11-16)

Patrick's answers of 2026-11-16, all four apps:
- **Section Reset** (card `DS-section-reset`): `.vk-sec-reset`, a small text Reset at the RIGHT end of a section heading (`.vk-btn.vk-btn--sm.vk-sec-reset` in the `.vk-sec-bar`), with the heading kept 22px clear. Only where every setting in the section can be put back, and never beside a Reset | Randomise row.
- **A heading sits closer to what it heads.** "make sure the in params/control headings have more space above than below." The react block's head was 6px from both its owner row and its first row; it is now 12px above and 4px below. Every sub-heading keeps more space above than below (sections: 22 / 6).
- **Rail filter chips use full names with counts** by default, shortened to 3 letters only where space forces it ("it is actually preferred unless there are space limitations"). The drawer bar keeps its 3–4 letter chips: that is the space case.
- **Sound FX colours approved** (card `DS-sx-three-colours`, "Yes, as on the sheet"): Reverse fuchsia, Sub drop `#6f8fd6`, Tick the light grey. No longer provisional.
- **Labels rule, three more cases** (questions from the lead and INCEPTOR): a seg turned into a label + dropdown row only to keep its label beside it goes BACK to a seg with its name above (`.vk-row--stack`); a tick box's own text, a seg's option text and a unit suffix are part of the control, not inline labels.

## 0.41.147 (2026-11-16)

- **`MENU_ICONS.done`**, a check for the Done tile that leaves a viewport tool (`.vk-vtools__t--done`, first in the column). DIMENSOR drew it with `cursor` and KOMPOSITOR with a local check; both move to this one. Found by the QA reviewer on KOMPOSITOR's viewport controls.
- **Narrow scrub text fixed:** Shift makes a drag or a wheel step fine; Shift+Up/Down moves 10% of the range, as every slider's keyboard does. `vscrub.js` already did this; only the AGENTS.md wording was wrong. No code change.

## 0.41.146 (2026-11-16)

- **The label rule and the button sizes, written down** (Patrick 2026-11-16, narrowed after he pointed at the sheets). A small label BESIDE a button group or seg on the same row is a miss: the group's name goes above it. A row with its name in the left cell and ONE control on the right (select, field, number, swatch, a value, a single button) and a slider with its name inside are fine. Button size follows function: large only for Render, Export and Roll; a property latch (Underline, Strikethrough, Lock ratio, Scale strokes, Flip) is an icon toggle, not a text button. Rules in AGENTS.md "Labels and button sizes".
- `.vk-row--stack` now also takes a `.vk-btn-row` (a group of toggles or buttons) under its label, and its `.vk-row__label` takes the whole first line.

## 0.41.145 (2026-11-16)

- **INCEPTOR findings, batch 2: rule fixes in shared classes** (no visible change beyond contrast and heights): `--tx-2-hi` (#a8a8a8) for muted text on raised grounds (menu keys and labels 3.29 → 4.78:1, `.vk-hint`, `.vk-sec-sub`, the wheel labels); disabled menu rows keep the pointer; the tip is hidden at rest and its description is at 90 %; a locked row no longer dims its own lock; `--row-h-sm` 22px and `.vk-btn--sm.vk-btn--ic` at 22px; `.vk-row--stack`; segs on a filled row rest at `--bg-4`; `.vk-btn-row--fit` breaks only with a roll group; `.vk-sec-add[aria-disabled]`.
- **Behaviour:** `bindNav` `min` / `max`; `vfly` `face`; `keyLabel` `Control` = the real Control key; `scrub.js` `isResetKey`.
- **Test:** `test/interactions.test.mjs`'s hover-hold toast now lasts 1500 ms (it was flaky at 250 ms under load).

## 0.41.144 (2026-11-16)

- **The specimen is live at design.v3ktr.com, key-locked** (Patrick, cards `DS-specimen-address` and `DS-specimen-deploy-step`): worker `v3ktr-design`, `deploy/specimen/`, `scripts/publish-specimen.mjs`. Checked: without the link, `/`, `/specimen/`, `/fonts/fonts.css` and a wrong key all return 404 with `noindex`; with it, 200. Every release now ends with `node scripts/publish-specimen.mjs` (AGENTS.md).

## 0.41.143 (2026-11-16)

- **Three more Sound FX types** (Patrick added Reverse, Sub drop and Tick, via KOMPOSITOR): `--sx-reverse` (the Effectors fuchsia), `--sx-subdrop` (`#6f8fd6`, a deep blue, the one new colour), `--sx-tick` (the light text grey), and `.vk-tag--sx[data-sx="reverse"|"subdrop"|"tick"]`. The colours are provisional until Patrick looks (card `DS-sx-three-colours`, sheet `V3KTR-COWORK/reports/sx-types-ten/sheet.png`).

## 0.41.142 (2026-11-16)

- **A diamond is a keyframe in every app; a round dot means "something drives this setting"** (Patrick, Decisions card `DS-diamond-means-key`). AGENTS.md rule; `docs/KEYFRAMES-DRAFT.md` records it. INCEPTOR's "driven" mark is the `link` icon from now on.
- **Dialog preview** (Patrick picked option A of DIMENSOR's import mock, card `DS-dialog-3d-preview`): `.vk-dlg-preview` (190px, on the canvas well, holds a live view; `.is-empty`) and `.vk-dlg-preview__hint` ("Drag to turn"); pair it with `.vk-canvas-nav` when it turns. AGENTS.md rule; catalogue entry in a new Dialogs group.

## 0.41.141 (2026-11-16)

- **Lattice and cage points** (DIMENSOR CAGE1 asked which shape a cage corner takes): `docs/VIEWPORT-HANDLES.md` §8 now says a lattice corner is a **diamond** and every other control point a circle, as §3's sharp and smooth points; the square stays the camera aim target's (§13). The same holds for path nodes in a vector editor (INCEPTOR). This corrects a design-session relay that had called a corner a square.
- `interactions/link-badge.js` `NAMES` gains `inceptor` (asked by PROCESSOR), so it agrees with `LINK_APPS`. No visible change: the upper-case fallback already said INCEPTOR.

## 0.41.140 (2026-11-16)

- **INCEPTOR icons batch 1, round 3: the Pen tool** (Patrick on the Review Inbox card: "only one, the pen tool. it might be better to have it close to the pencil tool but utilising the ink spot end for the pen"). The pen takes the pencil's diagonal barrel and ends in a nib with its ink spot and slit; under it a curved stroke where the pencil has a straight one. The other 41 icons are accepted and unchanged.
- **A disabled seg option** (asked by DIMENSOR): `.vk-seg button:disabled` / `.is-disabled` (38%, no pointer) and `[aria-disabled="true"]` (38%, keeps the pointer so the tip can say why), the same two forms as `.vk-btn`.

## 0.41.139 (2026-11-16)

- **Roll glyph, round 2** (QA reviewer, `VERDICT-DS-lane-roll-r1`; still pending Patrick): the three bars now have round ends like the hit bar and sit on whole pixels at 1× (3px bars, 2px apart, in a 15 × 12 box). A roll is derived from a run of hits, so it has **no selected state and takes no pointer** (the bracket-like ring is gone). Where it goes: the Reactions list's Rolls row (which borrowed the hit bar), and the start of a roll's stretch in the lane's Rolls sub-row; on a one-row lane a roll stays a stretch only.
- `test/lane.test.mjs` now measures the roll's clip path: exactly three 3px bars and two 2px gaps (a triangle fails), no ring, no pointer. `docs/MUSIC-LANE-REACTIONS.md` says eight marker shapes.

## 0.41.138 (2026-11-16)

- **Dates corrected:** entries 0.41.125 to 0.41.137, three AGENTS.md rules, one `app.css` comment and the INCEPTOR icon file header were dated 2026-11-17; the day was 2026-11-16. No behaviour change.
- **Docs:** `docs/MUSIC-LANE-REACTIONS.md` status says shipped (it still said proposal). `docs/KEYFRAMES-DRAFT.md` records DIMENSOR's KEY1 mockups and their recommendations (10px key, no Hold glyph, a three-state row control, key marks never clipped), and that a key set by the person's own edit is the person's, not the machine's. Still a draft.

## 0.41.137 (2026-11-16)

- **A button row that tightens before it wraps** (INCEPTOR reviewer follow-up: the seven-control roll row dropped Revert to a second line in a 460px panel): `.vk-btn-row--fit`. Under 500px the buttons and latches lose side padding, under 450px more, so INCEPTOR's roll row (497px) fits on one line down to 409px. Narrower, it wraps as a unit: everything after the roll group moves to the second line together. Measured sheets `V3KTR-COWORK/reports/roll-row-fit/before.png` / `after.png`. A row without the modifier is unchanged.

## 0.41.136 (2026-11-16)

- **Roll glyph on the Music lane** (asked by KOMPOSITOR; pending Patrick via `REQ-DS-lane-roll-r1`): `.vk-lane__mark[data-kind="roll"]`, three bars (the hit bar said three times), 14 × 12, a solid set-A shape like the others.
- **Catalogue: Timeline and sound group**: music lane and its glyphs, Sound FX on a clip (pin, fades, ducking line), and the sound library row (type tag + `.vk-pin` on a 20px mini waveform: the existing pin works in a small box unchanged). Seven classes leave `pending.json` (58 left).

## 0.41.135 (2026-11-16)

- **INCEPTOR icons batch 1, round 2** (QA reviewer, `VERDICT-DS-inceptor-icons-r1`): 13 of the 42 redrawn. Misses: `polygon` (was INCEPTOR's iso cube; now a flat-top hexagon with corner dots and one radius), `efAlign` (read as align-left; now needles turning along a flow line), `pathtype` / `autoadd` and `curvature` / `rubber` (same at 14px; pathtype is a T on a wave, autoadd a path end with a plus, rubber a curve with a dashed preview). Also `efColour` (palette), `efVis` (an eye fading out), `eyedrop`, `efSnap`, `efSpring`, and three the new check found: `efRand` (was the dice), `outline` (was the compound-path squares), `efStep`.
- **`scripts/check-icon-dupes.mjs`**: renders every icon at 14px and reports look-alike pairs (Pearson correlation of the blurred ink maps) inside the INCEPTOR set, against the menu set, and with `--against <app icons.js>` against an app's own drawings. Run it before filing an icon batch. It catches same-drawing clashes; it does not catch two different drawings that merely read alike, or a wrong meaning.

## 0.41.134 (2026-11-16)

- **Rail view width rule clarified** (DIMENSOR QA): the labels view is 192px but never narrower than the icons rail, so where the icons rail is wider (DIMENSOR's 4-column 206px above 1920px) both views share that width and the canvas edge does not move when the view flips. Rule text only (AGENTS.md, catalogue note); no CSS change, the apps own the rail width.

## 0.41.133 (2026-11-16)

- **Canvas navigation, shared** (asked by INCEPTOR; three app copies): `interactions/canvas-nav.js` (`bindNav`, `wheelFactor`, `stepZoom`, `zoomAt`, `ZOOM_MIN/MAX`) and `.vk-canvas-nav` (+ `.is-panning`) cursor rule; the maths is KOMPOSITOR's, which is PROCESSOR's. AGENTS.md rule, catalogue entry, `test/canvas-nav.test.mjs`.

## 0.41.132 (2026-11-16)

- **Link light is P · K · D · I** (Patrick approved): `LINK_APPS` in `interactions/link-light.js` gains `inceptor / I / INCEPTOR`; `app/link.css` colours the I mark in the cobalt; `app/link-badge.css` adds the `inceptor` badge owner. Every app's top bar shows the fourth mark when it pulls this tag.

## 0.41.131 (2026-11-16)

- **INCEPTOR logo width** (found by INCEPTOR): `themes/themes.css` gets `[data-app="inceptor"] { --brand-logo-w:113.5px; }` (21.05 high × 151/28). Without it the shared `.vk-brand-logo` had width 0 under INCEPTOR and rendered invisible.

## 0.41.130 (2026-11-16)

- **Rail scroll hint**, shared (PROCESSOR's `.rail-scrollhint`, wanted by DIMENSOR): `.vk-rail-scrollhint` (+ `[hidden]`, `.is-end`) and `interactions/rail-scrollhint.js` `railScrollHint(hint, scroller)`; AGENTS.md rule; catalogue entry.

## 0.41.129 (2026-11-16)

- **INCEPTOR logo and app icon** (Patrick supplied `brand/logo-v3ktr-inceptor.svg`): the logo joins the specimen's app logos (XML prolog and DOCTYPE stripped when inlined); `brand/icons/icon-inceptor.svg` + 32 / 180 / 512 PNG built by `scripts/build-icons.mjs` (dark I on the cobalt `#4d9bff` tile, same recipe as P / K / D).

## 0.41.128 (2026-11-16)

- **Component catalogue started** (Patrick 2026-11-16: catalogue the full library): specimen gets a Components tab built from `specimen/catalogue/*.mjs` (one entry per component: live demo, tag it arrived in, link to its rule). First group: rails and viewport tools (rail view switch, tool column + fly-out, react toggle, canvas well, pick dots / measure line). `check-drift` now has a coverage gate: a styled base `.vk-` class with no specimen entry fails unless it is on the shrinking `specimen/catalogue/pending.json` (65 of 121 pending).

## 0.41.127 (2026-11-16)

- **Canvas well** (asked by INCEPTOR; the rule had been copied into three apps): token `--canvas-well` (#1d1d1d on the default ground), `.vk-canvas-well` (well colour + the V3KTR tile at 38px, centred), tile embedded as `--canvas-tile` and kept as `brand/canvas-tile.png` (byte-identical to the three app copies). Apps drop their local copies.

## 0.41.126 (2026-11-16)

- **INCEPTOR icons, batch 1** (Patrick: two-tone like everywhere else): `icons/inceptor-icons.js` (`INCEPTOR_ICONS`, `inceptorIconSvg`) redraws the tools row (select to corner, 33) and the Effector family (efTrans to efSnap, 9) in the menu-icon language with construction at 0.6 / 0.3. Names match INCEPTOR's `IC` keys. Sheet `V3KTR-COWORK/reports/inceptor-icons-1/sheet.png`; panels, FX families and generators follow.

## 0.41.125 (2026-11-16)

- **DIMENSOR requests:** `.vk-react-wrap` + `.vk-react-ctl` (the react toggle inside a slider row, replacing the apps' local `dm-react-*` / `k-react-*`); `.vk-rail-item.is-disabled` / `[aria-disabled]` (dimmed, no hover); a normal `.vk-btn` inside a `.vk-row` now rests at `--bg-4` instead of the row's own `--bg-3`, so Pick 3 / Pick 1 / Pick 2 read as buttons.

## 0.41.124 (2026-11-16)

- **Rail view switch + filter chips** (Patrick picked the mock): `.vk-rail-head` / `.vk-rail-chips` head row, `.vk-rail-item` icon + label rows (`.is-later` dims, `__star` in `--depth`, `.vk-tag` right), `[data-group][hidden]`; `interactions/rail-view.js` (`railView(root, {app, defaultView, icons, onChange})`, remembered as `v3ktr-<app>-railView`); icons `railicons` / `raillabels`.

## 0.41.123 (2026-11-16)

- **Pick on the clip** (Patrick approved the DIMENSOR MATCH3 mock): `.vk-vp-dot` (+ `.is-hover` / `.is-picked`) for tracked points and `.vk-vp-measure` for the two-point dashed line, both SVG overlay marks in `app/app.css`; new `pick` icon (cursor arrow over points) in `icons/menu-icons.js`. Row buttons stay normal-size `.vk-btn`.

## 0.41.122 (2026-11-14)

- **INCEPTOR app theme** (fourth app, vector FX + motion; name and colour locked by Patrick 2026-11-14): cobalt `--inceptor #4d9bff` (ground 5.71, panel 5.02, dark ink on it 6.04), hover `#7ab4ff`, dim `#355885`, light-ground ink `#1b6dcd` (4.64 on #f4f4f4). Secondary by the locked halfway recipe: `--inceptor-2 #b9c3fe`, hover `#cbd2fe`, dim `#656a84`. `[data-app="inceptor"]` sets the full accent family. Not yet: an INCEPTOR logo file and `--brand-logo-w`, and a fourth letter in the link light (P·K·D), which are Patrick's calls.

## 0.41.121 (2026-11-14)

- **DIMENSOR rail icons** (requested by DIMENSOR for VFIELD2): `hex` (hex prism, Shapes group), `vfield`, `grid3d`, `hexfield` (new Graphic group) added to `icons/menu-icons.js`. 24 grid, 1.4 stroke, secondary strokes at 0.6 / 0.3; sheet `V3KTR-COWORK/reports/dimensor-hex-icons/sheet.png`. Replace the provisional drawings in DIMENSOR's `src/ui/icons.js`.

## 0.41.120 (2026-11-13)

- Removed the dead `.vk-vtools__t--val>select` rule (PROCESSOR moved to the fly-out).

## 0.41.119 (2026-11-13)

- Tile fly-out for tool-column pickers (Patrick: tiles folding out to the left): `.vk-vtools__fly`, `.vk-vtools__opts`, `.vk-vtools__o`, `interactions/vfly.js`. Replaces the transparent native select on `.vk-vtools__t--val` (its select rule stays one version while apps move over).

## 0.41.118 (2026-11-13)

- `.vk-clip-fade`: the wedge is now a light 20% white fill with a 1px slope edge (the dark wedge vanished on dark clips); `.vk-duck` sits 2px in from the clip edge with a dark halo so it no longer reads as an outline.

## 0.41.117 (2026-11-13)

- Sound FX patterns (KOMPOSITOR mock sfx-mock): `.vk-pin` anchor pin, `.vk-clip-fade--in/--out` + `.vk-clip-fh` fade corners and handles, `.vk-duck` ducking line (secondary colour), `.vk-tag--sx[data-sx]` type tag (clickable as a button), tokens `--sx-whoosh/hit/riser/braam/drone/glitch/other`. SX rows use the existing track rows, name colour `--type-slate`.

## 0.41.116 (2026-11-13)

- `.vk-vtools__t--val`: value tile with a transparent native select over it (PROCESSOR render scale). Documented the Fit/100% tile paired under a `.vk-vscrub` (existing `frame` / `actual` icons, no new class).

## 0.41.115 (2026-11-13)

- Menu icons `viewOver`, `viewChannel`, `viewResult` (PROCESSOR paint-mode view switch: mask over image, mask only, final result). Sheet first, redraw and re-tag if Patrick asks.

## 0.41.114 (2026-11-13)

- `.vk-react`: a row holding a `.vk-seg` (KOMPOSITOR's Feel) grows and puts the seg on its own line under the label. Moved in from KOMPOSITOR's local rule.

## 0.41.113 (2026-11-13)

- `.vk-react` loses its box (Patrick, KOMPOSITOR's Look Strength screenshot): no background, no inset, no padding. REACT is a micro heading, its rows are ordinary full-width rows aligned with the rest of the panel, so the Amount scrub's track shows again. MUSIC-LANE-REACTIONS.md updated.

## 0.41.112 (2026-11-13)

- `.vk-vscrub` (renamed from `.vk-vtools__s`): the narrow vertical scrub as a general pattern for viewport toolbars and tool columns, plus `interactions/vscrub.js` (drag, wheel, arrows; minimal gestures, Patrick). `.is-drag` and `aria-disabled` states. Not for side panels or workspace tabs.

## 0.41.111 (2026-11-13)

- Menu icons `pull`, `push`, `radius`, `strength` (viewport tool tiles) and `pinch`, `grab` (cloth sim brush), for DIMENSOR. Sheet first, redraw and re-tag if Patrick asks.

## 0.41.110 (2026-11-13)

- New pattern, Patrick's pick (option B of the tool-controls mock): `.vk-vtools` stacks an active viewport tool's controls on top of the right viewport toolbar, above a `.vk-vtools__sep` and the standard tools. Tiles `.vk-vtools__t` (`--done`), vertical scrub tiles `.vk-vtools__s`. For DIMENSOR's Fabric brush and PROCESSOR's paint mode.
- New `.vk-brush-ring` (`.is-on`, `--alt` dashed): the brush cursor, moved here from PROCESSOR `.paint-ring` / DIMENSOR `.fab-ring`.

## 0.41.109 (2026-11-13)

- `.vs-fxtile` is top-aligned (`align-content:start`): icon and name share the first line, so tiles of different heights in a row line up. Patrick, from the site preview.

## 0.41.108 (2026-11-13)

- `data-group="patterns"` maps to `--type-fuchsia`: PROCESSOR's Patterns group colour (Patrick 2026-11-01, already in its rail), now on the site too.

## 0.41.107 (2026-11-13)

- `.vs-fxtile` with no `.vs-fxtile__ic` is a single column (was: the name fell into the 28px icon column).

## 0.41.106 (2026-11-13)

- Site FX grid (`.vs-fxgroup` > `.vs-group-title` + `.vs-fxgrid` > `.vs-fxtile`) for the app pages: icon + name + one line, group colour on title and icon only. Patrick approved the mock `V3KTR-COWORK/reports/site-fx-grid/mock.png`.
- `data-group` now also maps DIMENSOR's nine groups (deform, displace, remesh, instance, effector, volume, break, output, simulate) to the colours its rail already uses.

## 0.41.105 (2026-11-12)

- Rule only (AGENTS.md): the drawer bar's Show / Hide button is icon-only (tip + aria-label carry the words), freeing room for the abbreviated chips at 1280px. Patrick's pick. No CSS change.

## 0.41.104 (2026-11-11)

- Rule only (AGENTS.md): drawer-bar chips are 3 to 4 letter abbreviations with the full name and count in the tip. Patrick's call on DIMENSOR's Library bar overflow; no CSS change.

## 0.41.103 (2026-11-11)

- New icon `printer` (`MENU_ICONS.printer`): a hotend nozzle over three stacked bead lines, for DIMENSOR's Printed FX tile (Output group). Sheet: `V3KTR-COWORK/reports/printer-icon/sheet.png`.

## 0.41.102 (2026-11-11)

- New icon `flame` (`MENU_ICONS.flame`): one licking flame, tip curling right, with a lighter inner flame, for DIMENSOR's Flames tile (Atmosphere group). Sheet: `V3KTR-COWORK/reports/flame-icon/sheet.png`.

## 0.41.101 (2026-11-08)

- New icon `alien` (`MENU_ICONS.alien`): two bumps of different heights rising from a rippled disc, for DIMENSOR's Alien Surface ground (was sharing `water`). Sheet: `V3KTR-COWORK/reports/alien-icon/sheet.png`.
- `.vk-btn-row[hidden]{display:none}` joins the [hidden]-trap list, so `hidden` on a button row hides it.

## 0.41.100 (2026-11-07)

- New icon `physics` in `icons/menu-icons.js` (`MENU_ICONS.physics`): a tilted block falling toward a ground line with a resting block, same 24 grid / 1.4 stroke / per-shape opacity as the FX icons. For DIMENSOR's Physics FX (Simulate group, `--type-violet`); replaces the cube placeholder. Sheet: `V3KTR-COWORK/reports/physics-icon/sheet.png`.

## 0.41.99 (2026-11-06)

- No text selection in the app shell: `html,body{user-select:none}` (Patrick: it was occasionally annoying, never needed). Re-enabled on `input`, `textarea`, `[contenteditable]`, `.vk-input`, `.vk-input--inline`, and on anything with the new opt-in `.vk-copyable` (use it for an error detail or a version string). Double-click on a scrub or label no longer highlights; drag-and-drop and canvas pointer events are untouched. Apps drop any local `user-select:none` they added for this.

## 0.41.98 (2026-11-05)

- Disabled row control: `.vk-row__ctl[aria-disabled="true"]` (row or `.vk-layer` action icon) is dimmed to 40%, default cursor, and gets no hover tint (the row keeps its own hover). Use `aria-disabled`, not `:disabled`, so the tip still opens; say why in `data-tip-desc`. From DIMENSOR CAM5 (Use current view while a Camera is unlocked); apps drop local `.is-off` copies.

## 0.41.97 (2026-11-05)

- `.vk-wheel-hint span` never breaks inside: write the hint as `<span>Drag puck</span> · <span>double-click resets</span> · <span>Shift = fine</span>` so "double-click" stays whole.

## 0.41.96 (2026-11-04)

- Colour wheels fit narrow panels (KOMPOSITOR inspector content is 290px): `.vk-wheel-row` is a size container; wheel size is `min(100px, (row - 12px) / 3)` (drop any inline `--wheel-size`); at 340px or less the label stacks name over value and the Lum scrub shows its value alone (name in `data-tip`); the hint balances over two lines.

## 0.41.95 (2026-11-04)

- Colour wheels: `.vk-wheel-row` / `.vk-wheel-col` / `.vk-wheel-label` / `.vk-wheel` / `.vk-wheel__puck` / `.vk-wheel-hint` and `interactions/colour-wheel.js` (`bindColourWheel`). Rule in AGENTS.md.

## 0.41.94 (2026-11-04)

- `.vk-btn[aria-disabled="true"]` no longer lights up on hover (it keeps its tip but looks inert).

## 0.41.93 (2026-11-04)

- Icons `speaker` and `muted` (menu-icons.js); `.vk-mute`: the mute toggle square (twin of `.vk-play`, pressed = muted = solid app colour). Patrick 2026-11-04, from PROCESSOR W4.7 (video audio mutable). Include-audio row is the existing tog-row + switch.

## 0.41.92 (2026-11-02)

- `interactions/toast.js`: the toast region honours `--vp-bars-extra` like `.vk-toast--pinned` (v0.41.83), so a toast or progress message sits above a visible timeline instead of over it. From DIMENSOR (Patrick 2026-11-02). Apps re-copy `toast.js` and set `--vp-bars-extra:1` on the toast host while the timeline shows.

## 0.41.91 (2026-11-02)

- `.vk-num` (+ `__in`, `__step`, `__btn`): the number field with a flush right step column replacing the browser spinner. Patrick 2026-11-02.

## 0.41.90 (2026-11-02)

- `.vk-select--tool` / `.vk-cs--tool`: the toolbar select (26px, bg-3). Compact picker field and swatch were declined by Patrick and stay local.

## 0.41.89 (2026-11-02)

- Fix for v0.41.88: the fill rule also covers the themed select `.vk-cs` (its trigger is the visible control, now the lighter grey too). New `.vk-row--ctl`: a label + control row keeps the bg-3 control look (the later selectable-row rule had overridden it). From PROCESSOR's audit.

## 0.41.88 (2026-11-02)

- `.vk-select` in a `.vk-row` fills the row (full height, flush right, `margin-right:-9px`); `.vk-select` grey one step lighter (`--bg-2`/`--bg-3` midpoint). Patrick 2026-11-02, from PROCESSOR.

## 0.41.87 (2026-11-02)

- Normal `.vk-btn` and `.vk-seg button` side padding 14px to 9px, matching the field text indent (`.vk-row` / `.vk-tog-row` / `.vk-scrub`). Each button is 10px narrower. Patrick 2026-11-02 (from DIMENSOR Render panel).

## 0.41.86 (2026-11-02)

- Normal `.vk-btn` and `.vk-seg button` are row-height (26px, was about 30px) with the label centred. Lg, sm, compact, bare unchanged. Visible change in PROCESSOR and KOMPOSITOR (about 4px shorter); Patrick approved (2026-11-02, DIMENSOR "odd padding").

## 0.41.85 (2026-11-02)

- `.vk-seg--ctl`: a seg as tall as `.vk-btn--sm` / `.vk-chip` (22px) for a row that mixes them. Plain `.vk-seg--sm` stays 18px. From DIMENSOR.

## 0.41.84 (2026-11-02)

- `.vk-store-detail a`: link style (`--tx-1`, underlined). AGENTS.md Online asset browser notes: one-line cards, badge beats the selected tick, placement stays app-local. From DIMENSOR.

## 0.41.83 (2026-11-02)

- `.vk-toast--pinned` honours `--vp-bars-extra` (default 0): set it to 1 while a viewport timeline is visible and the pinned pill rises one bar step above it. From PROCESSOR (Patrick 2026-11-02).

## 0.41.82 (2026-11-02)

- `interactions/toast.js`: the toast action button is normal size (was `vk-btn--sm`), per the small-only-in-section-head-tools rule. Apps re-copy `toast.js`.

## 0.41.81 (2026-11-02)

- `.vk-play` has no margin: the timeline row owns spacing (2px flex gap), as PROCESSOR and DIMENSOR already do.

## 0.41.80 (2026-11-02)

- `.vk-play`: the timeline play button (solid row-height square, `--bg-2`, hover `--bg-3`, 11px ▶/❚❚), replacing PROCESSOR's and DIMENSOR's local `.vt-play`. Rule in AGENTS.md.
- AGENTS.md: normal button size is the default; `--sm` only in section-head tools (already pushed, d0df3cc).

## 0.41.79 (2026-11-02)
- `.vk-chip__n` (app) and `.vs-chip__n` (site, site layer 0.3.1): the count inside a filter chip, in the chip's own colour, bold, 6px gap (8px on the site), tabular digits. Replaces KOMPOSITOR's local `.media-count` (opacity .6, 2.6:1 resting / 3:1 filled, below 4.5:1). Rules in AGENTS.md: zero stays shown, 1.2k abbreviation, aria-label with the count, filters over a list only. Mock V3KTR-COWORK/reports/chip-counts-mock, Patrick approved.

## 0.41.78 (2026-10-31)
- Desktop-only: `--hdl-hit-touch` and `HANDLE.hitTouch` removed (no app used them; the 24px hit area stays).

## 0.41.77 (2026-10-31)
- Desktop-only: `interactions/help.js` loses its touch long-press for tips (`longPress` option, pointermove/up/click/contextmenu touch handlers). Mouse, pen and keyboard behaviour is unchanged; `test/help.test.mjs` drops its 5 touch checks (35 pass). `HANDLE.hitTouch` stays for now (token-tested; removal is a separate step).

## 0.41.76 (2026-10-31)
- `.vk-icon-num`: numbered icon tile, a 9px mono digit inset 2px in the top-right corner of a `.vk-seg` button, in the icon colour (DIMENSOR saved cameras; Patrick chose it over the overlapping badge). The button gets right padding automatically.

## 0.41.75 (2026-10-30)
- `.vk-tile__cap` / `.vk-tile__name` / `.vk-tile__meta`: media tile caption with tight line boxes and 6px top and bottom padding, so grid gaps look equal both ways (KOMPOSITOR, Patrick). `.vk-row--auto`: a `.vk-row` that grows to its content (min the standard row height), replacing local height overrides.

## 0.41.74 (2026-10-30)
- `.vk-sec-tools` is now a LABELLED toolbar: plain `.vk-btn` text buttons (Add group, Expand all, Collapse all, Remove group) in the style of the Reset / Randomise row, not icon-only `.vk-icon-tog` (Patrick). The `expandAll` / `collapseAll` icons stay available.

## 0.41.73 (2026-10-30)
- `.vk-drop--sm`: compact `.vk-drop` (48px) for the empty-group drop box under a group row; lit by the existing `.is-over`. (KOMPOSITOR Media groups, Patrick.)

## 0.41.72 (2026-10-30)
- Media groups, round 2 (KOMPOSITOR, Patrick): menu icons `expandAll` / `collapseAll`; `.vk-sec-tools` (icon toolbar under a section head); `.vk-reveal` (shows on hover/focus of its row or tile: the group bin, a tile remove); `.vk-tile.is-selected` (multi-select outline + tint); `.vk-drag-badge` (count on a multi-drag ghost); `.vk-gpal` (eight-colour picker, 18px squares). `.vk-gridkids` no longer indents (no indent under an open group; for rows, omit `.vk-layer--indent`).

## 0.41.71 (2026-10-30)
- `.vk-gridkids`: a tile grid under an expanded group row, for Media groups in grid view (Patrick: the Media panel keeps its grid view; a group's media need not be single rows). 18px in like `.vk-layer--indent`; `--tile` sets the column width.

## 0.41.70 (2026-10-30)
- Media groups (KOMPOSITOR, Patrick approved the mock): `.vk-gdot` (12px group colour square), `.vk-gtags` / `.vk-gtags--top` (colour strip on a tile or clip, one segment per group, `--gcol` on each `<i>`), `.vk-layer.is-drop` (dashed drop target). A group is an ordinary stack row (`.vk-layer` + `.vk-layer__disc` + `.vk-layer--indent` children); its options panel is existing controls.

## 0.41.69 (2026-10-30)
- `.vk-sec-add`: two or more on one `.vk-sec-bar` now sit together at the right (6px gap); only the first visible one keeps `margin-left:auto`. One button is unchanged. (DIMENSOR Cameras bar: + camera, + Multiplane.)

## 0.41.68 (2026-10-29)
- `dist/desktop-only.html`: browser line now "the latest desktop Chrome or Edge" (no Safari; only what the apps are tested on).

## 0.41.67 (2026-10-29)
- `.vk-fullpage` (+ `__in`, `__logo`, `__list`, `__row`): whole-window notice shell, and `dist/desktop-only.html` (built by `scripts/build-desktop-only.mjs`), the shared "needs a desktop" gate page for PROCESSOR / KOMPOSITOR / DIMENSOR and v3ktr.com/desktop. One self-contained file (CSS, fonts, logos inlined), noindex, app chosen by `?app=` or a `<app>.` hostname, no "continue anyway" link, Copy link copies the app URL.

## 0.41.66 (2026-10-29)
- Online asset browser parts (DIMENSOR Library, mock approved by Patrick): `.vk-card-state` (+ `--online` ring, `--device` dot, `--loading` with `--p` progress ring), `.vk-meter`, `.vk-store-detail`, `.vk-store-foot`, `.vk-store-pop` with `.vk-store-row` parts. The Online switch is a plain `.vk-seg`. `.vk-layer--indent-2` comment reworded (DIMENSOR now stops at two levels).

## 0.41.65 (2026-10-29)
- `.vk-layer__disc`: the stack group expand/collapse button, bigger (22px hit area, 7px chevron, was 14x18 with an 11px glyph; Patrick: too tiny). Empty `<button aria-expanded>`; the chevron turns down when expanded. Row height unchanged.

## 0.41.64 (2026-10-29)
- `.vk-layer--indent` (18px) and `.vk-layer--indent-2` (36px): the two stack-row indent levels, promoted from DIMENSOR's local `.vk-slot-child` / `--2` rules (MPC1 planes under a camera under the Cameras group).

## 0.41.63 (2026-10-29)
- 12 menu/tile icons for DIMENSOR (TXTS1, MPC1; Patrick-approved features): `textpath` (letters following a curve), `textblock` (a box of wrapped lines), `multiplane` (a camera with stacked planes) and the nine plane sources `srccolour`, `srcgradient`, `srcimage`, `srcvideo`, `srcbars`, `srcplasma`, `srcchecker`, `srcstars`, `srcobject`. Same 24 grid, 1.4 stroke, no fills; sources share a plane frame. Line icons only: the rendered tile thumbnails stay with the thumbnail system.

## 0.41.62 (2026-10-29)
- `.vk-lane-row__head` is a fixed 24px tall, so heads can be stacked in a separate head column (1px gap) beside a scrolled `.vk-lane-rows` whose rows have no head (KOMPOSITOR timeline). Unchanged inside a row.

## 0.41.61 (2026-10-29)
- Music lane marker glyphs are now all solid (Patrick chose set A from the sample sheet): offbeat circle, hit 5 x 14 rounded bar, drop and build 14 x 12 triangles, break an 11px square, inout a 14px half-arrow; no brackets or hairlines. Accent diamond unchanged.
- New **`.vk-lane-rows` / `.vk-lane-row` / `.vk-lane-row__head`**: sub-rows for a busy track (Accents, Hits, Drops/Breaks/Builds, Rolls, Intro/Outro), a 72px head on `--bg-2` with a label or icon, the lane filling the rest; a row with no markers is `hidden`. Test: lane 14 checks.

## 0.41.60 — 2026-10-28

- **Icon + label button: `.vk-btn--ic` (DIMENSOR LIB1, Show / Hide library).** `<button class="vk-btn vk-btn--sm vk-btn--ic"><span class="vk-menu-ic">…14px icon…</span>Show library</button>`: inline flex, 6px gap, the icon in the label's colour (follows hover); on `--sm` the padding is 3px 10px. Replaces DIMENSOR's local rule. Tested: `test/btnic.test.mjs` (6 checks, with a negative control).

## 0.41.59 — 2026-10-28

- **A click hides a tip; a disabled control says why (Patrick 2026-10-28, KOMPOSITOR UI walk: "Hide on click", "Use these tips", "probably one for the design system too").** `interactions/help.js`: a press on a control hides its tip and it stays hidden until the pointer leaves that control's rectangle, even when the app re-renders the control under the pointer (Play becoming Pause fired a fresh pointerover on a new element and warm mode showed the old tip at once); the next hover shows it again. `test/help.test.mjs` 40 checks (the click case failed before the fix). New `.vk-btn[aria-disabled="true"]` (38% opacity, not-allowed cursor, keeps the pointer so the tip can show; the app guards the click). AGENTS.md "A disabled control says why": the tip is data-tip = the name, data-tip-desc = the reason and what to do ("Select a clip first.").

## 0.41.58 — 2026-10-27

- **The Music lane, the Reactions pieces and the react icon (Patrick 2026-10-27, "Approve as is", for KOMPOSITOR's music-reactive edits; `docs/MUSIC-LANE-REACTIONS.md`).** New classes: `.vk-lane` (a 24px lane under an audio clip), `.vk-lane__mark[data-kind="accent|offbeat|hit|break|drop|build|inout"]` (a positioned event marker: `--x` as a 0 to 1 fraction, a 24px hit area, glyph shapes drawn in CSS, so no inline SVG is needed; detected = the secondary, `.is-hand` = the accent, `.is-selected` = white with an accent ring, hover = the hover colour), `.vk-lane__span` (a break or build span, `--x` and `--w` fractions, a 12% tint) and `.vk-react` (the REACT disclosure block under a param row: indented 12px, `--bg-2`). New icon `react` (a waveform ending in a dot, two-tone). The Reactions list and the instrument filter need nothing new: they are `.vk-row`, `.vk-select`, `.vk-scrub`, `.vk-seg` and `.vk-chip` as in the doc. **Reactions are OFF by default** (Patrick): the amounts in the mockup are the Style defaults once switched on, and accent cuts are opt-in. `test/lane.test.mjs` (12 checks).

## 0.41.57 — 2026-10-26

- **New icon: `mobius`, for DIMENSOR's Möbius Deform tile (Patrick 2026-10-26: "they are fine, lock them in").** A ring with a twist where the strands cross on the right: the outer front strand at full tone, the inner and crossing strands at 0.6, a short cross-stroke at 0.3. Two-tone, 24 grid. It is the "mob_E" version from the sheet sent with v0.41.56 (the other, "mob_D", had no visible crossing); at 14px it reads as a twisted ring more than as a ribbon, the limit at that size. `stereographic` (v0.41.56) stays. `test/handles.test.mjs` checks the icon exists.

## 0.41.56 — 2026-10-26

- **New icon: `stereographic`, for DIMENSOR's Stereographic Deform tile.** A sphere with its pole dot on top, five rays fanning from the pole down to a ground plane (the rays at 0.6, the plane at 0.3, the sphere and pole at full tone). It reads as "a sphere projected onto a plane"; at 14px it is closer to a lamp over a floor than to a textbook diagram, which is the limit of this idea at 24 px. Two-tone, 24 grid. `mobius` is NOT drawn yet: five versions (a ring with an inner stroke, a drawn twist, a computed ribbon edge) did not read as a Möbius band at 24 px, so DIMENSOR keeps `torus` for that tile until Patrick draws one or chooses a direction. `test/handles.test.mjs` checks the icon exists.

## 0.41.55 — 2026-10-26

- **New icon: `cables`, for DIMENSOR's Cables Output FX tile (catenary cables hung between points of a shape).** Three cables sagging between two anchor dots at different depths: the shallow one at full tone, the middle at 0.6, the deepest at 0.3. Two-tone, 24 grid. A version with a third, middle anchor read as a crown and was rejected. `test/handles.test.mjs` checks it exists.

## 0.41.54 — 2026-10-26

- **New icon: `anamorph`, for DIMENSOR's Anamorph FX tile (an object scattered in depth so it reads whole from one camera).** An eye point on the left with three rays fanning out and one fragment on each ray, **growing with distance** (the far, large fragment at full tone, the middle at 0.6, the near small one at 0.6, the rays at 0.3) so it reads as "scattered in depth, whole from here". Two-tone, 24 grid. Tried a version with all fragments at full tone (lost the depth) and one with solid fragments (heavy at 14px). `test/handles.test.mjs` checks it exists.

## 0.41.53 — 2026-10-25

- **New icon: `isolines`, for DIMENSOR's Isolines Output FX tile (topographic contour lines over a mesh).** Three nested contour rings of an off-centre hill, outer 0.3 / middle 0.6 / inner 1, rings closer on the steep (upper right) side so it reads as a map hill and not a target. Two-tone, 24 grid, no `rings` or `terrain` clash in the shared set. `test/handles.test.mjs` checks it exists.

## 0.41.52 — 2026-10-25

- **New icon: `curve`, for DIMENSOR's Curves rail tile (generated maths curves: Lorenz, Lissajous, Hilbert).** A Lissajous 3:2 trajectory drawn as one stroke split into three arcs at 1 / 0.6 / 0.3, the newest part strongest and the oldest fading (a trail), no points: it reads as a generated curve and apart from `path` (a drawn curve with end points). Two-tone, 24 grid. Candidates tried: infinity-style loops (read as the infinity sign), a 3:4 Lissajous (too busy at 14px), a trefoil (read as a propeller). `test/handles.test.mjs` checks the icon exists.

## 0.41.51 — 2026-10-25

- **Fix: the `[hidden]` attribute on shared classes that set `display` (found by DIMENSOR on `.vk-vp-pill`).** `display:inline-block` (or flex) in a class beats the browser's `[hidden]{display:none}`, so a hidden element still showed. `.vk-vp-pill`, `.vk-sec-add`, `.vk-sec-bar`, `.vk-roll-pair`, `.vk-roll-blends`, `.vk-roll-rand`, `.vk-btn-col` and `.vk-tag` now each carry `[hidden]{display:none}`. Rule in AGENTS.md: a new shared class that sets `display` adds its own `[hidden]` rule. `test/handles.test.mjs` +1 check (a hidden pill is not displayed; fails on v0.41.50).

## 0.41.50 — 2026-10-25

- **New: `.vk-vp-pill`, the viewport readout pill as DOM (from DIMENSOR's PATH1 `.path-pill`; PROCESSOR's `.crop-dims` is the same box).** Accent fill, `--on-accent` text, mono 10px / 600, 2px 6px, `white-space:nowrap`, `pointer-events:none`; the app positions it. For "Ground", "Height 1.41", "Aim: Logo", an angle. `docs/VIEWPORT-HANDLES.md`'s readout pills are this. Nothing changes until an app adopts it. Covered in `test/handles.test.mjs`.

## 0.41.49 — 2026-10-25

- **Spacing rule for a sub-heading inside a section (Patrick 2026-10-25, found by DIMENSOR).** New token `--sub-head-gap` (22px). `.vk-sec-sub` and the new `.vk-sub-head` (put it on a `.vk-micro-label` that acts as a sub-heading): 22px above, 6px to its control, wherever it sits (including the first child of a row wrapper); none directly after a section title (the title's 14px holds); a `.vk-seg` straight after it drops its own 19px margin. **Visible change on pinning for `.vk-sec-sub`: it was 18px padding above and 11px below, now 22px above and 6px below** (PROCESSOR's panels). `test/subhead.test.mjs` (8 checks). AGENTS.md "Panel sections" has the rule.

## 0.41.48 — 2026-10-25

- **New: `.vk-progress`, one progress bar for all three apps (KOMPOSITOR, from its four local bars).** A track and a fill driven by `--p` (no inline width on a child), the fill the secondary colour (`--accent-2`, time and the machine). Heights: 4px, `--thin` 2px, `--thick` 8px (PROCESSOR's `.rs-bar` 7 to 8px and DIMENSOR's 3px `.render-progress__bar` map to these). `--overlay` has no track and pins to a container's bottom edge for a tile; `--at` stacks a second one above it. The width transition (.1s linear) switches off under `prefers-reduced-motion`. Documented: `role="progressbar"`, `aria-valuemin="0"`, `aria-valuemax="100"`, `aria-valuenow` (omitted when indeterminate), an `aria-label`; the app updates `--p` and `aria-valuenow` together. `test/progress.test.mjs` (10 checks).

## 0.41.47 — 2026-10-25

- **A secondary colour per app (Patrick 2026-10-25: "half way is great, lock it in"; `docs/SECONDARY-COLOUR.md`).** `themes/themes.css`: PROCESSOR `#74ddcf`, KOMPOSITOR `#f8b787`, DIMENSOR `#ecb0eb` (halfway between each accent's tonal and analogous +35° partners), each with hover and dim, mapped per `data-app` as `--accent-2`, `--accent-2-hover`, `--accent-2-dim` and `--accent-2-tint` (12% over `--bg-3`). New classes: `.vk-tag--live`, `.vk-tag--new` (hover colour as text on the tint, 5.4 to 6.2:1), `.vk-playhead`, `.vk-marker`, `.vk-series--2`, `.vk-live`. **One visible change on pinning: `.vk-toast__dot` (the progress dot on the pinned pill) now uses the secondary.** Rule (AGENTS.md "Secondary colour"): the accent is for the person's choices; the secondary is for what time and the machine are doing, under 5% of any screen, never a button fill, never an error colour, never on the site. `test/secondary.test.mjs` (24 checks: per app the tokens, the placements, and that primary buttons and toggles-on stay the accent).

## 0.41.46 — 2026-10-25

- **Viewport handles and camera items (Patrick 2026-10-25: "the handles and cameras look good, go ahead", via DIMENSOR; spec `docs/VIEWPORT-HANDLES.md`).** Tokens `--hdl-size` 10px, `--hdl-hot` 12px, `--hdl-tan` 7px, `--hdl-hit` 24px, `--hdl-hit-touch` 32px, `--hdl-curve` 2px, `--hdl-aux` 1px, `--hdl-halo`. New `interactions/handles.js`: `HANDLE` (the same numbers) and `handleColours(el)` (accent, hover, on-accent, white, read from the tokens) for an overlay drawn in WebGPU / three.js. New classes: `.vk-layer.is-current` (the ONE current item of a list of alternatives, e.g. the active camera: its icon tile fills solid accent; `.is-active` stays the selected tint) and `.vk-sec-bar` + `.vk-sec-add` (a section head with a 22px add button at its right end, the shared "add an item to this list" head). Seven new menu icons, two-tone: `path`, `smooth`, `sharp`, `bezier`, `close`, `camera`, `add`. Nothing changes in an app until it adopts them. `test/handles.test.mjs` (14 checks: tokens match `HANDLE`, the current tile fills, a non-current one does not, the add button is 22 × 22 at the head's end, the icons exist).

## 0.41.45 — 2026-10-25

- **Hug rule: what is and is not a button; and the roll die survives an app's icon rule (KOMPOSITOR, 2026-10-25).** AGENTS.md: the hug rule is about buttons; drop zones, selectable list rows, tiles in a grid and a segmented control or tab strip that fills its row may fill their row or cell; a button in a fixed column still hugs and sits at the start of its cell. CSS: `.vk-roll-rand > .vk-roll-rand__dice` (specificity 0,2,0) so an app's `.vk-btn > svg{12px}` no longer squashes the 13x15 die. Tested in Edge with such a rule present, with a negative control against v0.41.44.

## 0.41.44 — 2026-10-25

- **New: `.vk-toast__action`, a control on a toast / progress pill (Patrick 2026-10-25, via PROCESSOR).** The pinned toast (`.depth-status`, the Livelink pull progress pill) is `pointer-events:none`, so a button inside it could not be clicked; `.vk-toast__action{pointer-events:auto;margin-left:4px}` fixes it. Pattern: `<button class="vk-btn vk-btn--compact vk-toast__action">Stop</button>` at the right end, one action at most. `interactions/toast.js` (Undo-style action) is unchanged. AGENTS.md notes it. PROCESSOR swaps its local `.ds-stop` rule on pinning.

## 0.41.43 — 2026-10-25

- **`MENU_ICONS.dice` is Patrick's own line die (Patrick 2026-10-25).** For every roll / random use that is NOT a larger Randomise / roll button (stack layers, icon toggles, menus, tabs): his drawing (`assets/dice-lines.svg`, an isometric cube drawn as outline, inner edges and pips, each its own path), replacing my v0.41.34 outline die. It is a filled-shape drawing (no stroke) fitted to the 24 grid (17 × 19, centred), two-tone with the inner edges at 0.6; pips are slightly smaller than before, the isometric tilt makes it read as a die at 14px. Same key `dice`, so every app that maps a roll control to it picks it up on pinning. The solid die (`ROLL_DICE_SVG`) stays for the larger Randomise / roll buttons.

## 0.41.42 — 2026-10-24

- **Rules: text is left-aligned; buttons hug their text (Patrick 2026-10-24, via DIMENSOR).** AGENTS.md: most text is left-aligned (centre only where the thing is centred, e.g. `.vk-empty`); a button is its text plus its own padding, never `width:100%` / `flex:1` / stretched to match a neighbour's width. New `.vk-btn-col`: a stack of buttons, column, `align-items:flex-start`, 6px apart, each its own width (DIMENSOR's Render head: Render · Standard / Render · Draft / Render loop…). Audit of the shared CSS: no shared button class stretches its width, and the only centred text is `.vk-empty`, so nothing else changes. The v0.41.35 row stretch is HEIGHT only and stays.

## 0.41.41 — 2026-10-24

- **Process rule (Patrick 2026-10-24): consult the design system before building any UI; if it has no pattern, ask him.** New top section of AGENTS.md "Before you build any UI" (look up, use what exists, no pattern means stop and ask, name the shared classes in the report) and `scripts/find-pattern.mjs <word>`, which searches the shared classes, their comments, AGENTS.md, the icon sets and the docs, and prints "NO HIT: ask Patrick" when the system has nothing. Documentation and a script only; no CSS change.

## 0.41.40 — 2026-10-24

- **Rule: only the param tool row's Randomise is slim (Patrick 2026-10-24).** `.vk-btn--compact` Randomise belongs to the Reset | Randomise + Blends row; every other roll / random button (KOMPOSITOR's Roll, DIMENSOR's Roll scene and the head Randomise buttons, Poly Roll, FX Explorer Roll) is a normal-size `.vk-btn.vk-roll-rand`. Documentation and a CSS comment only; `.vk-roll-rand` already worked at any size (checked: normal, primary and compact side by side, sheet `V3KTR-COWORK/reports/param-tools/roll-sizes.png`).

## 0.41.39 — 2026-10-24

- **Tool row: the signed-off layout replaces v0.41.38's tray (Patrick 2026-10-24, via PROCESSOR).** `Reset | [Randomise + Blends]`: Randomise is a normal compact button (same size and `--bg-3` as Reset) with the solid die, Blends touches it with no gap in the lighter `--bg-4` grey (hover mixes toward the text colour) with the switch inside; **no tray around the pair**. `.vk-roll-group--tray` is removed (nobody had adopted it); the pair is `.vk-roll-pair`. Rule in AGENTS.md: the solid die (`ROLL_DICE_SVG`) is only for the larger Randomise / roll BUTTONS in every app (KOMPOSITOR's Roll included); the outline `MENU_ICONS.dice` stays for stack layers, toggles, menus and everywhere else. Apps adopt it as a pattern (PROCESSOR, KOMPOSITOR, DIMENSOR).

## 0.41.38 — 2026-10-24

- **New: the tool row, version 4 (Patrick 2026-10-24, from PROCESSOR; every app adopts it).** `Reset | [dice Randomise | Blends switch]`: `.vk-roll-group--tray` (the lighter `--bg-4` tray, items stretched), `.vk-roll-rand` + `.vk-roll-rand__dice` (the Randomise button with Patrick's own solid die, 13×15), `.vk-roll-blends` + `.vk-roll-blends__sw` (a labelled switch, on when `aria-checked="true"` or `.is-on`). Randomise always rolls the optional features, so the `+Features` toggle is gone and Blends is the only latch. The die is `ROLL_DICE_SVG` in the new `icons/roll-dice.js` (filled `currentColor`; source `assets/dice.svg`). It is NOT the menu icon: `MENU_ICONS.dice` (the outline iso die, v0.41.34) stays the roll icon for toggles and menus. PROCESSOR swaps its local `.param-tools .roll-*` rules for these once it pins. Nothing changes in an app until it adopts the classes.

## 0.41.37 — 2026-10-24

- **Fix: the repeated-tip rule did not collapse whitespace** (found by KOMPOSITOR). `norm` in `interactions/help.js` was `/s+/g` (the backslash was lost), so it squeezed runs of the letter "s" instead of whitespace: equal strings still matched, but a label with a line break or a double space never matched its tip, so the tip showed anyway. Now `/s+/g`. `test/help.test.mjs` +1 check (a label that wraps across whitespace; fails on v0.41.36).

## 0.41.36 — 2026-10-24

- **A tip never repeats the name printed on its control (Patrick 2026-10-24, via PROCESSOR).** `installTips()` (`interactions/help.js`) skips any control whose `data-tip` equals its visible text and that has no `data-tip-desc` and no `data-tip-key` (a tile named "Zigzag" no longer shows a "Zigzag" tip); an icon-only control keeps its name tip. Rule in AGENTS.md. `test/help.test.mjs` +2 checks (36), the new label check fails on v0.41.35. Apps may drop `data-tip` from labelled tiles (PROCESSOR already did). Same release: `.vk-tilegrid:not(:last-child){margin-bottom:var(--sec-head-gap)}`, 14px below a tile grid before the controls that follow (PROCESSOR's local rule, folded in).

## 0.41.35 — 2026-10-24

- **Rule: anything on a row is the same height (Patrick 2026-10-24, from DIMENSOR).** `.vk-btn-row` now uses `align-items:stretch` (was `center`), so a `.vk-roll-group` (Randomise + modifiers in a tray with 3px padding, which stands taller than a plain button) and a `.vk-btn` beside it share one height. Found in DIMENSOR's FX Stack header (Clear all was shorter than the Randomise tray); DIMENSOR had patched it locally in `src/proto.css` and can drop that rule on pinning. AGENTS.md states the rule for every app. Anything that must NOT stretch sits outside a `.vk-btn-row`.

## 0.41.34 — 2026-10-24

- **The roll / random icon is now an isometric cube die (Patrick 2026-10-24, "New 1, lock and load").** `dice` in `icons/menu-icons.js` (the shared roll / randomise / re-roll verb) changes from the flat square die to the iso cube: hexagon outline, inner edges at 0.6, one pip on top, two on the left face, four (2x2) on the right, every pip inset from its face edges so it reads at 14px. Same key, so every app that already maps a roll control to `dice` picks it up on pinning this tag; it replaces the flat die only, and no labelled-button pattern is added (apps decide whether a Roll / Randomise button gets the icon). Drawn in `V3KTR-COWORK/reports/dice/`.

## 0.41.33 — 2026-10-24

- **Tiles as buttons, and a tile that fails to load (from PROCESSOR's tile foundation, #430).** `button.vk-thumb` resets the browser's button styling (no border or padding, transparent, inherited font and colour, left-aligned) so a picker tile can be a real `<button>` (it takes focus and arrow keys) and look exactly like a div tile; the shared `:focus-visible` ring still shows. Documented rule for a tile whose picture fails to load: it keeps the `.is-empty` X and the tile stays operable through its label, `aria-label` and `data-tip`. PROCESSOR drops its local copy of the reset when it pins this.

## 0.41.32 — 2026-10-24

- **Icon and thumbnail system: the shared tile CSS (Patrick 2026-10-24, "lock and load", from `docs/ICONS-AND-THUMBNAILS.md`).** New in `app/thumbs.css`: `.vk-tilegrid` (+ `--s` / `--m` / `--l`), a grid of picker tiles whose sizes are minimums (52 / 78 / 108px) that fill the row evenly with a 6px gap (6 / 4 / 3 across at the standard 356px content width), the S size showing its name as a tip only; `.vk-thumb--sq` / `--wide` / `--video` for the picture shape (1:1, 4:3, 16:9); `.vk-thumb--true-colour` for tiles whose colour is the content (no hover wash and no selected colour-blend on the picture, the solid label and the check carry the state). Rule for when to use tiles: a selector with 4–12 options that look visibly different at 84px; otherwise a text segmented control or a select, and 13+ is the Library. Nothing changes in an app until it adopts the classes. Rendering rules for the thumbnails themselves (bevelled-cube test figure, `#3a3a3a` floor, per-selector grid, tile preview scale, never loose interpretation) are in the doc; apps render their own thumbnails.

## 0.41.31 — 2026-10-23

- **New: `.vk-btn--compact`**, the middle button size (Patrick 2026-10-23, via PROCESSOR). 10px text, 5×8 padding, 22px tall, for a tool row in a side panel: Reset / Randomise / +Features / +Blends and similar. Measured in a 272px tray: the standard button row needs 323px (75px over), `.vk-btn--compact` fits, `.vk-btn--sm` fits but is a 16px footnote size. Nothing changes until an app adopts it.
- **Docs: `.vk-scroll > .vk-section{padding:0}`** strips the side and end padding of any `.vk-section` that is a DIRECT child of a `.vk-scroll`, by design (the scroll area supplies the inset, so sections inside don't double it). A panel whose sections are direct children and still wants their own padding (PROCESSOR's #params found this on v0.41.30: headers flush to the edge) must scope its own rule above the shared one, as PROCESSOR did with `.params.vk-scroll > .param-section.vk-section`. AGENTS.md "Workspace frames".

## 0.41.30 — 2026-10-21

- **Fix: a white square where a vertical and a horizontal house scrollbar meet** (found by KOMPOSITOR adopting v0.41.29: its EDIT timeline scrolls on both axes). With the webkit rules now live, the unstyled `::-webkit-scrollbar-corner` showed as the browser's white; it is `transparent` now. Same release: the horizontal bar was inheriting the vertical bar's left gap (and had no height rule); it now has `height:15px` and a 6px TOP gap (`:vertical` / `:horizontal` thumb states), so both axes read the same. Verified in Edge 155 on a box that scrolls both ways: corner pixel is the ground colour, not white; the check fails on v0.41.29.

## 0.41.29 — 2026-10-21

- **The house scrollbar: one square bar in all three apps, with a gap to the content (Patrick 2026-10-21, from the 2026-10-14 sheet).** `.vk-scroll`/`.vk-scrollbar` now render the square `--bg-4` thumb on a transparent track, 15px wide with a 6px transparent left border on the thumb, so the bar never touches the content and only takes room when it is shown. **Bug fixed with it:** the shared rules set `scrollbar-width:thin` next to the `::-webkit-scrollbar` rules, and in Chromium any `scrollbar-width` other than auto switches the webkit rules off, so KOMPOSITOR and DIMENSOR were showing the browser's standard thin bar (rounded thumb, arrow caps) while PROCESSOR showed the square one (found by PROCESSOR). The standard properties are now behind `@supports not selector(::-webkit-scrollbar)` (Firefox only). Verified in Edge 155: scrollbar width 15px, thumb gap 6px, `scrollbar-width` computes to auto; the check fails on the v0.41.28 bundle (10px thin bar). **Visible change in KOMPOSITOR and DIMENSOR** (thin → square) and a gap in PROCESSOR: each apps puts a before/after on its bump; a local `scrollbar-width` anywhere (KOMPOSITOR's `.tl-body`) overrides this and should go.

## 0.41.28 — 2026-10-15

- **Fix: a tip could open over the control it describes.** `.vk-tip` is `position:fixed` with auto width, so after a tip was parked near the right viewport edge the next tip's box shrank to the space left of the stale `left`; `place()` measured that narrow width, moved the box left, and the description then grew back over a right-docked rail (found by DIMENSOR on its FX rail via PC2 M406: the Twist tile's tip opened 46px into the rail). `.vk-tip{width:max-content}`. Reproduced in a harness (58px of overlap before, 0 after; the check fails on the previous bundle).
- **New chip state: `.vk-chip--group.is-kept`** (from DIMENSOR's One Roll, H4): a group chip used as an include toggle whose part is locked elsewhere. Unlit: dashed outline; lit: a 3px `--bg-1` bar along the bottom edge. Two rules, no new tokens.
- Not adopted yet from the same H4 doc: the colour-scheme wheel and the palette role strip stay DIMENSOR-local until a second app needs them (the same rule as every other promotion).
- Docs: a `.vk-scrim` must be appended to `body`, outside any ancestor with CSS `zoom` (PROCESSOR's Interface scale) — a fixed element inside a zoomed ancestor is zoomed in Chromium. AGENTS.md "Dialogs".

## 0.41.27 — 2026-10-14

- **New: keyboard focus on a menu row (`.vk-menu-item:focus-visible`) looks hovered** — accent fill, `--on-accent` text, shortcut and icon inherit, no ring. A menu's focused row is its highlighted row, as in a native menu. From PROCESSOR's `.mi:focus-visible` (found while migrating its menus onto `.vk-menu*`); KOMPOSITOR's Livelink menu already moves focus onto rows and was showing the generic 2px ring instead. Verified by computed style, with the previous bundle as the negative control.

## 0.41.26 — 2026-10-09

- **Fix: a selected option in the custom select (`.vk-cs__opt.is-sel`) is now a solid accent row** with `--on-accent` text, and hover on it swaps to `--hover` (the `.vk-btn.is-on:hover` pattern). It was accent text, a v0.2.0 copy of PROCESSOR's `.cs-opt.sel` that predated "selected = solid fill" (2026-10-08). PROCESSOR moved to the fill in PR #366 and found the shared rule behind it while migrating its selects (PR #394). It also matches the native `.vk-select option:checked`, which was already solid.
- **New: `.vk-select:focus` / `.is-focus`** uses the same field tint as `.vk-input` (accent at `--tint-field` over `--bg-3`). The shared select had no focus state; PROCESSOR had one locally.
- **Unchanged on purpose: `.vk-cs__list` stays `--bg-3`.** That is the v0.21.0 flat decision (a pop-up is one step lighter than what it opens over), and `.vk-menu-pop` uses the same value in every app, PROCESSOR's own `.menu-pop` included. PROCESSOR's `#262626` list is the drift: it moves to the system value when it drops its override, with a before/after sheet.

## 0.41.25 — 2026-10-09

- **Docs: PROCESSOR's button migration complete; corrected a stale size reference.** PROCESSOR's remaining local 5×10 buttons (Resize/Crop/GPU-recovery, paint/depth tools) moved onto the shared `.vk-btn` at 8×14 (v0.754–v0.758). One deliberate exception recorded: the top bar's buttons stay 5×10 (Patrick's pick — 8×14 nearly fills the 36px bar), "panel tools only" get the bigger size. `app/INVENTORY.md` — a v0.3.0 extraction snapshot whose "Regular 5×10" table had gone stale and could be misread as current — now carries an explicit historical notice pointing at `app/app.css`/AGENTS.md instead. AGENTS.md "PROCESSOR spacing pass". No CSS change.

## 0.41.24 — 2026-10-09

- **Fix: clicking a menu label or popup row selected its text.** Found by Patrick in KOMPOSITOR and DIMENSOR (not PROCESSOR, but the shared CSS never had this either way — a gap, not a PROCESSOR-only override to copy). `.vk-menubar,.vk-menu-pop{user-select:none;}` covers both the top-level labels and the popup's rows/labels/shortcuts in one rule. Verified by computed style on both `.vk-menu` and `.vk-menu-item`.

## 0.41.23 — 2026-10-09

- **Fix: hovering a rest-state `.vk-chip--group` turned it generic aqua instead of brightening its own group colour.** Found by PROCESSOR's new `test/vk-migration-identity.mjs` (computed-style + pixel diff). Cause: `.vk-chip:hover` is two classes on `:hover` (0,2,0), which outranked the plain `.vk-chip--group` colour rule (0,1,0), so the generic hover colour won before the group's own `brightness(1.25)` filter had the right base colour to brighten. Fixed by re-asserting the group colour at equal specificity to `.vk-chip:hover`, excluding `.is-on` (already correct, unaffected).
- **Fix: `.vk-chip.is-active` had no `:hover` rule at all**, so hovering a selected chip fell through to the generic `.vk-chip:hover` and lost its fill. Added `.vk-chip.is-active:hover`, matching the `.vk-btn.is-on:hover` pattern (swap fill to `--hover`, keep `--on-accent` ink).

## 0.41.22 — 2026-10-09

- **Correction to v0.41.20/.21: the square-block rule is a new "left-side tab" pattern, NOT a rule for PROCESSOR's/DIMENSOR's FX rails.** Patrick, the same day: he'd been reviewing KOMPOSITOR specifically, whose rail is large icon TILES that work as tabs (switching a content section), a different widget from PROCESSOR's and DIMENSOR's FX rails (which add an effect to a stack, not switch a section). KOMPOSITOR's tile rail gets the solid square fill and becomes the standard for this **left-side tab** pattern — for any app that builds a similar large-tile section-switcher, not retroactively for an FX-add rail. PROCESSOR's and DIMENSOR's FX rails are UNCHANGED and need no work from v0.41.20/.21 at all — "should stay how they were." AGENTS.md "Flat, not outlined".

## 0.41.21 — 2026-10-09

- **Docs: PROCESSOR's rail is n/a for the square-block rule (v0.41.20).** Confirmed with PROCESSOR: each `.rail-btn` adds an effect to the stack, nothing is ever selected, and it draws no active-state line — the rule doesn't apply until a selectable rail item exists. Noted in AGENTS.md "Flat, not outlined" so it doesn't get re-flagged by a future audit. `.ws-tab` (FX EDIT / EXPLORER / MOTION) is confirmed a text tab, not a rail, and correctly keeps its underline.

## 0.41.20 — 2026-10-09

- **Docs: rail buttons removed from "keeps its line" exceptions.** Patrick's call on KOMPOSITOR's review, shared across all three apps: a rail's active item is a solid SQUARE background block (icon and label centred in it), not the left-edge line it drew before. DIMENSOR's `.rail-btn.is-on` already does this and is the reference; PROCESSOR and KOMPOSITOR both still draw the line and need to switch. No single shared `.rail-btn` class exists yet (each app builds its own rail), so this is documented in AGENTS.md "Flat, not outlined" as the rule to build to, not shipped as a pullable class.

## 0.41.19 — 2026-10-09

- **Docs: DIMENSOR-only exception to the full-bleed viewport rule.** Patrick's call was specifically for DIMENSOR ("probably just dimensor, the others are fine right now"), not a family-wide reversal — PROCESSOR's canvas stays full-bleed as before. Recorded DIMENSOR VM1's measured numbers (canvas margin, top-bar and status-bar centring, at 1600×900) in AGENTS.md "Window margin". No CSS change here — this is DIMENSOR's own local layout, not a shared rule.

## 0.41.18 — 2026-10-09

- **New shared class: `.vk-scrollbar`, the house scrollbar alone.** From KOMPOSITOR's scroll-area audit: its font-browser modal list, export-dialog credits box and transition-inspector list were all showing the browser-default bar, because `.vk-scroll` bundles the bar with a `--pad` margin and fade vars that are wrong inside a modal or a dialog's inner scroll. `.vk-scrollbar` is just the bar (thin, `--bg-4` thumb, transparent track, both engines) — `.vk-scroll` now shares the same declaration rather than duplicating it. AGENTS.md "Workspace frames".
- **Fix: a locked row's lock icon was nearly invisible when the row is also selected.** Found by DIMENSOR adopting v0.41.17's revert: `.vk-row__ctl[aria-pressed="true"]`'s `color:var(--accent)` is accent-on-accent-tint on a selected row's 42% background. Same fix the row already uses for its other greys: `.vk-row.is-selected .vk-row__ctl[aria-pressed="true"]` / `.vk-layer.is-active ...` now swap to `var(--tx-0)`.

## 0.41.17 — 2026-10-09

- **Reverted: icon-toggle solid fill (v0.41.14).** Patrick, the next morning: PROCESSOR's original text-colour-only treatment was the one he wanted kept — for every icon toggle v0.41.14 touched (lock, dice, pace/link, solo, the viewport Controls toggle), not just lock icons specifically. `.vk-row__ctl[aria-pressed="true"]` and `.vk-icon-tog[aria-pressed="true"]`/`.is-on` are now `color:var(--accent)` again, no background fill. The locked-row dimming (v0.41.16) and `.vk-lock`-always-top-right (v0.41.14) are unaffected — only the icon-toggle fill itself was reversed. AGENTS.md "Chips are one colour".

## 0.41.16 — 2026-10-09

- **New shared pattern: a locked row.** Generalised from PROCESSOR's locked-row design (Patrick's decision, PR #370): `.vk-row.is-locked`/`.vk-layer.is-locked` dims every direct child to 60% except the lock control (`.vk-row__ctl[aria-pressed="true"]`), which stays full strength since it's the release control. Opacity is set on each child individually, never on the row itself — a parent's opacity caps the whole subtree, so a child's own `opacity:1` can't undo it (PROCESSOR verified this before the rule was generalised). AGENTS.md "Chips are one colour".

## 0.41.15 — 2026-10-09

- **Docs: a specificity trap when adopting v0.41.14's row-control fill.** DIMENSOR found it adopting `.vk-row__ctl[aria-pressed="true"]`: a local reset on the same control (e.g. `.vk-layer .act{background:none}`) can sit at equal specificity and load later, silently cancelling both the new fill AND the pre-existing hover tint. Fixed locally in DIMENSOR with `:where(...)`; documented in AGENTS.md "Chips are one colour" as a heads-up for any app with its own reset on a row-control button. No CSS change here.

## 0.41.14 — 2026-10-09

- **New shared pattern: solid fill for latching icon-only toggles.** Patrick's decision on the design-audit batch — KOMPOSITOR (lane lock/dice/pace/link), DIMENSOR (FX lock) and PROCESSOR (iso/lock/solo, viewport Controls toggle) had each built this as text-colour-only. Two new rules: `.vk-row__ctl[aria-pressed="true"]` for a latching icon inside a row (eye/lock/mute), and a new standalone class `.vk-icon-tog` (24px square, icon only) for a toolbar/rail toggle, both filling solid like every other selected state. Explicitly applies even to a toggle that's on by default (PROCESSOR's viewport Controls) — a permanent accent block there is a "should this default on" question, not an exception to the fill rule.
- **`.vk-lock` is always top-right.** Patrick's decision, after KOMPOSITOR shipped a provisional left-edge placement for a full-width lane-head row — one position everywhere, no shape-specific exception. No CSS change (the rule was already top-right); KOMPOSITOR to move its lane-head lock to match.

## 0.41.13 — 2026-10-08

- **New shared class: `.rail-scroll`, promoted from local code into `app/frames.css`.** From DIMENSOR's design-audit follow-up: DIMENSOR and PROCESSOR had each already built the identical icon-only-rail scrollbar pattern locally (`--pad` inset via margin, the same fade variables, scrollbar hidden on both engines) — AGENTS.md's "Workspace frames" rule even named both local copies by name already. This generalises what had already converged rather than inventing something new. AGENTS.md "Workspace frames".

## 0.41.12 — 2026-10-08

- **`--app-danger-ink` moved from `app/app.css` to `tokens.css` (core).** PROCESSOR pulls tokens.css but not app.css (it's the source of that layer, not a consumer), so it had no way to reach the correctly-tuned red-tinted near-black ink for a danger-fill button and was falling back to the generic `--on-status`. Same value (`#1a0606`), just reachable from the core token file now. From tonight's design-audit follow-up with PROCESSOR.

## 0.41.11 — 2026-10-08

- **Fix: `.vk-roll-group .vk-tog+.vk-tog` seam overlap was stale.** Found in the first design-system conformance audit (2026-10-08): `-1px` dated from before the 2px ROOMIER toggle outline (v0.21.0) and was never bumped, so two adjacent roll-group toggles showed a 1px seam. PROCESSOR's own local copy already had the correct `-2px`. No markup change; purely the shared rule catching up to what it should already match.

## 0.41.10 — 2026-10-08

- **New shared pattern: `.vk-thumb__pic.is-empty` / `.vk-thumb.is-empty`, an X on a blank thumbnail.** Lifted from PROCESSOR's Looks grid (PR #363, their own local rule) into `app/thumbs.css`, generalised off `.look-card`. From Patrick's mockup: four strokes that stop 7% short of the corners and leave a gap at the centre, darker than the resting tile (`--bg-1` on `--bg-3`), drawn through an SVG mask so the colour stays a token. Clear `.is-empty` the moment a real picture loads — a deliberate "nothing here yet" state, distinct from the broken-image `<img>` fix (v0.41.7), which is about never reaching this state by accident. AGENTS.md "Flat, not outlined".

## 0.41.9 — 2026-10-08

- **Shared toggle-button fill.** `.vk-btn[aria-pressed="true"]` now fills solid (same rule `.vk-btn.is-on` already had), so a plain button toggled via `aria-pressed` gets the shared fill with no extra class needed. From KOMPOSITOR's selected-state audit, approved by Patrick — apps stop writing a local equivalent of `.is-on` just to style a toggle button.
- **New shared pattern: `.vk-lock`, a locked/pinned marker.** From KOMPOSITOR's sequencer steps (an outline marker, local and one-off) — generalised as a shared small corner mark. It is a PERSISTENT FLAG on an item, not a selection state: never a fill, never the `.is-active`/`.is-selected` rules, so it can sit on an item that's also selected without colliding with that fill. Toggle with `.is-locked` or `[data-locked="true"]` on the item that owns the marker. AGENTS.md "Chips are one colour" (cross-referenced) / new entry.

## 0.41.8 — 2026-10-08

- **Real fix for the hover-tip-killed-by-a-stale-blur bug** (v0.41.5 was defensive only, unconfirmed). KOMPOSITOR traced it: `focusout`'s guard (`blurEl !== target`) let a blur from a control with no `data-tip` through whenever no tip was currently showing (`null !== null` is false), arming a 150 ms timer unrelated to any tip; that timer's `hide()` unconditionally wipes the shared hover-delay timer, silently killing an unrelated hover that started inside that window (trace: pointerover at 57 ms, hover timer armed, killed by the stale blur's `hide()` at ~133 ms). Fixed: a focusout with no tipped control can never arm the timer. `test/help.test.mjs` now has a real negative control for this (34 checks; confirmed it fails without the one-line fix, on the exact reported sequence). AGENTS.md "T1 tips".

## 0.41.7 — 2026-10-08

- **Thumbnails are a pullable file.** `.vk-thumb*` moved from `app/app.css` into its own `app/thumbs.css` (PROCESSOR's request, so it can pull files without the whole bundle), in `dist/app.css` after `app/status.css`. The rule set is unchanged apart from one deliberate fix: **`.vk-thumb__label`'s font-size was never pinned**, so every app inherited a different size by accident; it's now 9px / 0.03em / 6px 5px padding, PROCESSOR's own values (the reference app). `scripts/build-specimen.mjs` also picked up `app/status.css` and `app/thumbs.css`, which it had been missing since their own releases.
- **Docs: never leave a thumbnail `<img>` src-less.** PROCESSOR traced the Looks-grid outline Patrick flagged to an empty tile's `<img>` having no `src` — Chromium draws its own broken-image frame, which no CSS class reaches, so a static read of the rules found nothing wrong. Set a transparent placeholder until the real thumbnail is ready. AGENTS.md "Flat, not outlined".

## 0.41.6 — 2026-10-08

- Docs: the solid-fill-when-selected rule has an exception, named by PROCESSOR's audit — a colour swatch, gradient stop or preset whose own fill IS the content stays an outline/handle on selection; a solid accent fill would hide the colour being chosen. AGENTS.md "Chips are one colour". No CSS change.

## 0.41.5 — 2026-10-08

- **Defensive hardening, not a confirmed fix:** KOMPOSITOR reported that a hover tip opened just after a Tab-away could be closed by the earlier control's deferred blur. `show()`'s existing `cancelBlur()` should already prevent this (any new tip cancels the pending timer for the old one), and a built test for the described sequence passed identically with and without a guard added for it — so no new test was added (an unfalsifiable test isn't shipped), but the deferred-hide callback now also checks it's still closing the element it was scheduled for, in case the real cause turns out to be something this happens to cover. If it recurs, the exact event order from KOMPOSITOR's probe is needed.

## 0.41.4 — 2026-10-08

- **Chip fix: selected is now a solid fill, everywhere.** `.vk-chip.is-active` was only tinting the border and background grey (`--accent-dim` border, `--bg-3` fill) instead of filling solid like `.vk-chip--group.is-on` already correctly does. Found from screenshots of KOMPOSITOR's filter chips (Sounds browser, caption styles, Formats) reading as outlined rather than selected. Fixed to match the group variant: `background:var(--accent);color:var(--on-accent)`. No markup change needed in any app — this is a shared CSS rule, so every app's `.vk-chip.is-active` fixes itself on the next pull.

## 0.41.3 — 2026-10-08

- Docs: "Asset browser shell" pattern, generalised from KOMPOSITOR's shipped Sounds browser (the reference, not a guess) — the expand-over-the-workspace frame shape, filters column, dense results list, licence handling, and that a cut-down category (DIMENSOR's Fonts) is a smaller version of the same shape, not a different one. Not yet a pullable component: one real implementation isn't enough to generalise the CSS from. AGENTS.md. No CSS or JS change.

## 0.41.2 — 2026-10-08

- **Tip fix, round 2** (KOMPOSITOR's probe showed the first fix in v0.41.1 wasn't enough — 5/5 runs still bad, including one with no scroll at all). Two changes: (1) while a keyboard-focus-shown tip's control is still genuinely focused, a scroll **repositions** it instead of hiding it, removing the race with the scroll listener entirely rather than guessing a safe time window. (2) A real `focusout` now defers 150 ms before hiding: a scrolling list that re-renders its rows can detach and re-insert the focused element, firing a genuine blur even though the user never moved away, and the re-render's own refocus can take up to ~120 ms to land (per KOMPOSITOR's probe). If a focusin arrives first, the deferred hide is cancelled with no flicker. `interactions/help.js`. `test/help.test.mjs`: 33 checks (was 28); the blur-defer check counts actual hide transitions with a MutationObserver, because "is it shown again afterwards" can't distinguish a flicker from staying open — both negative controls (always-hide-on-scroll, immediate-hide-on-blur) fail it.

## 0.41.1 — 2026-10-08

- **Tip fix** (found by KOMPOSITOR): a keyboard-focus tip was dismissed by the scroll its own focus caused — focusing a control inside a scroll area scrolls it a few px into view, and the scroll listener hid the tip 10-80 ms after it showed. A scroll within 150 ms of a keyboard-focus-shown tip is now ignored; a later, real scroll still dismisses it. `interactions/help.js`. `test/help.test.mjs`: 28 checks (was 21), with a negative control (reverting the fix fails the new check).

## 0.41.0 — 2026-10-08

- **Reset to defaults** (Patrick's idea): a File menu row that clears an app's remembered INTERFACE preferences — Helper Text, Workspace side, interface scale, and the like — never saved projects, Looks or the library. `interactions/reset.js`: `interfaceKeys` / `resetInterface`, finding every `v3ktr-<app>-*` key automatically plus named legacy keys. A new shared preference must use that prefix. One confirm step (`.vk-modal--danger`), Cancel focused by default. `test/reset.test.mjs`: 5 checks, with a negative control.

## 0.40.1 — 2026-10-08

- **Style icons**: one per KOMPOSE Style (Music video, Trailer, Car film, Dream, Montage, Hype reel, Slow cinema, Night drive), for the Sequence inspector's Style grid. Same language as menu icons (24 grid, 1.4 stroke, currentColor). `icons/style-icons.js` + `.json`, built by `scripts/build-style-icons.mjs`. AGENTS.md "Style icons".

## 0.40.0 — 2026-10-08

- **Scrollbars** (Patrick: "I think we had removed them, I think some have returned"): `.vk-scroll` now carries a house scrollbar, thin with a styled thumb, instead of each app inventing its own — PROCESSOR had one scrollbar style, DIMENSOR another, KOMPOSITOR a third that also (wrongly) put a visible bar on its icon rail, which PROCESSOR and DIMENSOR both hide. The rule: `.vk-scroll` (a content area) always shows the house bar; an icon-only rail (`.rail-scroll`, app-local) always hides its own. AGENTS.md "Workspace frames".

## 0.39.2 — 2026-10-08

- Docs: KOMPOSITOR's exception to the top/status-bar mirror (Patrick, direct): where a full-width row already sits between the viewport and the status bar (its timeline), the status bar stays a full-width bottom row on Left too, rather than pulled in under the viewport. AGENTS.md "Workspace align". No CSS or JS change.

## 0.39.1 — 2026-10-08

- Docs: Patrick's calls from PROCESSOR's workspace-align sheet, rolled out to every app. On Left, the top bar and the status bar move WITH THE CANVAS, not with the rail/panels — a true mirror, not just the rail swapping sides. AGENTS.md "Workspace align" has PROCESSOR's grid shape and the list of insets/exceptions it had to re-check on Left. No CSS or JS change: this is app-side grid work, documented so DIMENSOR and KOMPOSITOR build the same shape.

## 0.39.0 — 2026-10-08

- **Workspace align** (Patrick's idea): `interactions/layout.js` `workspaceAlign('<app>')`, same shape as `helperText()`. Default 'right' (every app's layout today, unchanged); `.set('left')` / `.toggle()` mirrors the workspace, sets `<html data-ws-align="left">`, remembered per app. The mirrored grid is each app's own CSS, documented in AGENTS.md "Workspace align". `test/layout.test.mjs`: 6 checks, with a negative control.
- **View → Interface group**: Helper Text, Workspace (the two rows above) and icon-only buttons now live together under one "Interface" label in the View menu, not loose. Icon-only is scoped (AGENTS.md "View → Interface group") but parked, not built.

## 0.38.2 — 2026-10-08

- Docs: the status bar's 4px top pad assumes the bar sizes itself from its content; an app whose grid fixes the row's own height (PROCESSOR: a 22px row plus --frame-bottom) should zero it locally. Found by PROCESSOR v0.726.0, Patrick's OK on the sheet. AGENTS.md "Status bar". No CSS change: this is the right default for a self-sizing bar.

## 0.38.1 — 2026-10-08

- Two fixes from PROCESSOR's adoption: an EMPTY child (its fps readout, blank at rest by design) was drawing a stray dot with nothing after it — `.vk-status>:empty{display:none}` takes it out of the flow, the same as the display:none/DOM-removal gotcha. The fixed `height:28px` clipped under the Window margin rule (`--frame-bottom`); it's gone, replaced by padding that includes `var(--frame-bottom, 4px)`, so the row grows with the window margin where an app has it and keeps the old look where it doesn't. `test/status.test.mjs`: 9 checks; both fixes have a negative control.

## 0.38.0 — 2026-10-08

- **Status bar dot separators** (Patrick: an idea for the design system). `.vk-status`: its direct children get a dot between them automatically (CSS only, no per-item markup), the same dot as the Livelink menu's. Apps adopt it by renaming their bar's class from `.status`. CSS `app/status.css` (pullable; in `dist/app.css`). `test/status.test.mjs`: 5 checks, including the display:none vs DOM-removal gotcha the file's own comment warns about.

## 0.37.1 — 2026-10-08

- `splitGrip`: no tooltip on the grip (Patrick: the tip showed, then hung where it opened while the line was dragged away). The grip keeps its `aria-label` and separator role. `test/frames.test.mjs` checks there is no tip.

## 0.37.0 — 2026-10-08

- **Window margin** rule (Patrick 2026-10-08): all UI 22px (`--pad`) from every window edge, a textured viewport alone full-bleed. AGENTS.md "Window margin". First shipped in PROCESSOR v0.723.0.
- **Split grip on horizontal lines:** `splitGrip` takes its axis from the separator (`--t`/`--b` → drags up/down, ↑/↓, `row-resize`, an up/down icon, `aria-orientation="horizontal"`), `min`/`max` may be functions, and it returns `update()` to refresh the aria values after a window resize. Patrick: height grips are fine; width grips only on his word. `test/frames.test.mjs` 49 checks (7 new for the horizontal grip).

## 0.36.1 — 2026-10-08

- Fixes from PROCESSOR's adoption: `split-grip.js`'s top-level `ICON` collided with PROCESSOR's own when vendored flat (the page threw at load); renamed `GRIP_ICON`, and `scroll-fade.js`'s `EPS` → `FADE_EPS`. The `.vk-scroll` mask now applies only while a fade shows, so an area at rest has no clip or stacking context. AGENTS.md "Workspace frames" records Patrick's exceptions: no separator against a textured viewport (PROCESSOR's canvas), and no resize grip where a panel needs a minimum width (PROCESSOR's stacks; the other apps not yet analysed).

## 0.36.0 — 2026-10-08

- **Workspace frames** (Patrick's mockup, 2026-10-08): `app/frames.css` + `interactions/scroll-fade.js` + `interactions/split-grip.js`. A frame's scroll area sits `--pad` in from every edge, so content never scrolls into a separator; frame separators sit on the frame edge, inset `--pad` along their length, touching nothing; scroll areas fade at an edge with more past it (top once scrolled, bottom while there is more); optional resize grip on a vertical separator (separator-colour square, ground-colour icon). New tokens `--scroll-fade` (= `--pad`) and `--grip` (18px). Rule: AGENTS.md "Workspace frames". Tested: `node test/frames.test.mjs` (42 checks, the mockup's three-column layout, with a negative control). Additive: nothing existing renders differently until an app adopts the classes.

## 0.35.8 — 2026-10-08

- New FX-group colour, `--type-fuchsia` `#d47dba`, for DIMENSOR's Effectors rail group (Random / Noise / Step / Image / Target effectors that act on Instance copies). It had been borrowing Instance's rose provisionally. Chosen to sit ΔE 22 from rose, close to rust's existing 21.3: a related sibling, not a clash. Passes 4.5:1 on the ground and on panels (5.71 / 5.02).

## 0.35.7 — 2026-10-07

- Docs: switching Update policy to Live pulls a version already waiting at once, the same as a new arrival under Live. Audited and confirmed matching in PROCESSOR, KOMPOSITOR and DIMENSOR's shipped Livelink menus; written into AGENTS.md "Linked-asset badge" as it was undocumented. No visual or token change.

## 0.35.6 — 2026-10-07

- Site: `.vs-card` (the Looks grid) gets more vertical breathing room — card-to-card gap 28px → 40px, media-to-body gap 12px → 16px, and the title now carries an 8px bottom margin so it doesn't sit flush against its tags (Patrick, site-v2).

## 0.35.5 — 2026-10-06

- Docs: the "Sent as files" rule now records what PROCESSOR shipped (v0.690.0): owner from the file's asset chunk, shown with the link off, survives reload and Save/Open Project, and becomes Linked on a live arrival. "Update available" for a re-dropped newer export is not built in any app yet. AGENTS.md "Linked-asset badge". No visual or token change.

## 0.35.4 — 2026-10-06

- Docs: a send row that falls back to files with the link off is labelled with its save form, "Save stage files…" (KOMPOSITOR's stage row), and the same pattern for other save fallbacks. AGENTS.md "Livelink". No visual or token change.

## 0.35.3 — 2026-10-06

- Docs: the Livelink rules are in AGENTS.md, including the link-off behaviour Patrick approved for DIMENSOR (Send to ▸ stays visible with the link off, because it falls back to saving files; LINKED ASSETS hides; LINK and CONNECTED stay). No visual or token change.

## 0.35.2 — 2026-10-06

- Version lines: `tokens.css` and `app/app.css` headers were not bumped at 0.34.0, 0.34.1, 0.35.0 or 0.35.1, so `design:pull` in KOMPOSITOR refused the pin (dist/app.css "does not carry its own version line"). Both headers now read v0.35.2, the bundle and specimen are rebuilt, and `check-drift` fails when a header differs from the newest CHANGELOG version. No visual change.
- Livelink's `sync` icon and the reviewed wording ("Sent as files", "connected") are in this release (they were in 0.35.0/0.35.1 but not pullable without the header).

## 0.35.1 — 2026-10-06

- Livelink wording (the content session's review, applied): state "File" is now **"Sent as files"** (tip "This asset came in as files, not as a live link."). Source closed and Source not responding have the reviewed tips. Apps are **"connected"** in the light's tips ("KOMPOSITOR is connected. Switch to KOMPOSITOR."); assets stay "Linked". The menu's Go to source, Update now, Update policy and Freeze rows carry their reviewed tips. Tests updated: 23 badge, 10 light, 26 interactions.

## 0.35.0 — 2026-10-06

- Menu icon `sync` (two arrows) for Update policy in the Live link menu (CONNECTIVITY W4.6). Live link's other actions already had icons: Go to source = link, Update now = down, Send to = send, Freeze = freeze, Import/Export stay in File. No other change.

## 0.34.1 — 2026-10-06

- Tooling: `scripts/check-drift.mjs` normalises line endings before comparing. On Windows (git autocrlf) the working copy is CRLF and the committed bundles are LF, so the check reported a stale bundle and five "not whole" files that were only line endings. No CSS changed.

## 0.34.0 — 2026-10-05

- **Link badge: a `file` state** (Patrick 2026-10-05, from KOMPOSITOR: a depth asset that arrived as dropped files said "Linked", which is meant for live links). A record with `via: 'file'` that is otherwise linked now reads **"File"** with a grey document mark (never the chain) and the line "Dropped as files from <APP>. Drop a newer export to update." Backward compatible: a new state only. A record without `via`, or with `via: 'link'`, is unchanged; Update available, Source closed, Source not responding and Frozen still win over File. `interactions/link-badge.js` (`badgeOf`, `BADGE_ICONS.doc`), `app/link-badge.css` (`.vk-lnk[data-state="file"]`, neutral like closed), `test/link-badge.test.mjs`.

## 0.33.2 — 2026-10-04

- Tooling: `scripts/check-drift.mjs` (`node scripts/check-drift.mjs`). Exits 1 when a pullable app file isn't whole in `dist/app.css`, when `dist/app.css` or the specimen is stale against its sources, when a surface loads Google Fonts, or when a `vk-` class named by `interactions/` has no rule in `app/`. Hook-only classes (`vk-toast-region`, the `vk-tip-` id prefix) are allowlisted with the reason. Negative controls: renaming a class the modules use fails it; a stale bundle fails it. No visual change.

## 0.33.1 — 2026-10-03

- Specimen page: loads the self-hosted fonts (it still pulled Google Fonts, breaking the no-outside-request rule); shows the panel sections (v0.32.0), the linked-asset badge (v0.28.0) and the link light (v0.26.0), and renders every pullable app file (help, link, side view, link badge, sections) so the page shows what an app gets. No token or component changed.

## 0.33.0 — 2026-10-03

- **Self-hosted fonts** (connectivity session, from KOMPOSITOR K21: the apps and the engine core's glyph FX loaded JetBrains Mono from Google Fonts): `fonts/fonts.css` + 18 woff2 files (288 KB with licences). JetBrains Mono 400/500/600/700 and Manrope 400–800, latin + latin-ext with @fontsource 5.3.0's unicode ranges, `font-display: swap`, SIL OFL 1.1 licences beside them. Families are named as in tokens.css, so swapping the Google `<link>` for `fonts/fonts.css` changes nothing else. One visible difference: mono 700 (link light, badge, section labels) is now the real bold; PROCESSOR's Google URL stopped at 600, so the browser was synthesising it. Built by `scripts/build-fonts.mjs` from a DIMENSOR checkout's @fontsource. `test/fonts.test.mjs`: 5 checks with every request off the test server blocked; a broken path for one weight fails it.

## 0.32.0 — 2026-10-03

- **Panel sections: no lines** (Patrick, after a mockup of inset and thinner variants: "lets ditch the sub dividers, when there are lots it creates noise"). Space alone groups sections now: 22px at the sides and the panel's ends, a new token `--sec-gap` (1.5 × `--pad`, 33px) from a section's last control to the next title, and 14px from title to controls. These are the numbers of the line-free option he first picked. Replaces v0.31.x's 22px padding with a 2px `--line` between sections (44px gap). `test/sections.test.mjs`: 5 checks; v0.31's lines and v0.31's padding each fail it. Main workspace dividers are unchanged (2px).

## 0.31.1 — 2026-10-03

- Panel sections moved into their own pullable file, `app/sections.css` (like help / link / side-view / link-badge), at PROCESSOR's request: it pulls files rather than the bundle and was mirroring the rules. `dist/app.css` has the same rule set as v0.31.0 (240 rules, compared), so there's no visual change.

## 0.31.0 — 2026-10-03

- **Panel sections** (Patrick: "make sure the ui spacing is consistent, particularly the before and after section titles"; he picked KOMPOSITOR's rhythm with its lines over a line-free variant): `.vk-section` with new tokens `--sec-pad` (= `--pad`, 22px) and `--sec-head-gap` (14px). Each section is padded 22px with a 2px `--line` between sections, and its title sits 14px above its first control. Before this, PROCESSOR and DIMENSOR put a title 12px under the section above and 14px over its own controls, so titles read as belonging to the wrong section. `.vk-sec-label` outside a section keeps its old margins until each app moves to sections. `test/sections.test.mjs`: 4 checks; with the title's margin left out it fails (a 34px top).

## 0.30.0 — 2026-10-03

- **Step icons retired** (Patrick: "we don't need these now, we have progressed the design on these"). Removed `brand/icons/steps/`, `icons/step-icons.js` + `.json` and `scripts/build-step-icons.mjs`; they stay in git history (v0.17.0–v0.29.1). v0.29.0 had shared them with the apps on a misread of Patrick's approval, which was for the favicons. No app had placed them; KOMPOSITOR had vendored the module and drops it. The site never used them (it has the animated step scenes).
- The P · K · D favicons (v0.29.0) stay.

## 0.29.1 — 2026-10-03

- Docs only: the step icons are for the apps. The site doesn't use them (Patrick chose animated step scenes on /processor, 2026-10-01; found by the site-v2 session). Corrected in brand/README.md, AGENTS.md and the step-icons module header. No asset changed.

## 0.29.0 — 2026-10-03

- **App favicons are now the link light's tiles** (Patrick): a dark P / K / D on the app's colour, replacing the V. `brand/icons/icon-{processor,kompositor,dimensor}.svg` + PNG 32 / 180 / 512. The letter is JetBrains Mono Bold cut to outlines (borrowed opentype.js + @fontsource from DIMENSOR at build time; the icons need no font), cap height 60 % of the tile so it reads in a 16px tab. The site icon (V3) is unchanged. The before/after sheet went to Patrick.
- **Step icons approved for every surface** (Patrick; trial since v0.17.0): `icons/step-icons.js` (`STEP_ICONS`, `stepIconSvg(name, size, { decorative })`) + `.json`, generated with the SVGs by `scripts/build-step-icons.mjs`. The moving parts are classes in the module (ids in the files), so an app can show one twice. The SVG files are unchanged.

## 0.28.1 — 2026-10-03

- Linked-asset badge: `interactions/link-badge.js` imports nothing now (found by KOMPOSITOR K27). It imported `../icons/menu-icons.js`, which broke apps that vendor the design files flat. Its three marks are inlined as `BADGE_ICONS`, and the test checks they still match menu-icons' link / unlink / lock (19 checks; an edited mark fails). No visual change.

## 0.28.0 — 2026-10-03

- **Linked-asset badge** (CONNECTIVITY.md W4.5), lifted from KOMPOSITOR K25 and generalised: `interactions/link-badge.js` (`badgeOf`, `linkBadge`, `linkBadgeHtml`, `linkBadgeMenu`, `NOT_RESPONDING_MS`) + `app/link-badge.css` (pullable; in `dist/app.css`). Always the chain + a word, with the chain in the OWNER app's colour via `data-owner` (K25 hard-coded `--dimensor`). Five states: Linked · Update available (the one solid button) · Source not responding (new: the protocol's 30 s silence, caution yellow) · Source closed · Frozen. The actions are in a menu: Go to source · Update now · Update policy · Freeze. Grey states keep a `--tx-1` word, because `--tx-2` on `--bg-3` measures 3.3:1.
- Menu icons: + `link`, `unlink` (K25's chain paths).
- `test/link-badge.test.mjs`: 17 checks, including the owner colour, the click wiring (a badge click never reaches its row), state precedence, the menu, and 4.5:1 for every word. Negative control: the hard-coded `--dimensor` icon colour fails the owner check.

## 0.27.1 — 2026-10-03

- Side view: the block is drawn BEHIND the plate (found by PROCESSOR, whose Auto box often spans 5–87 % of the levels): a 16 % tint of the app colour (24 % while dragging) first, the plate's density on top, then the two ends as solid handles. Before, a 40 % fill on top hid the depth it sits in. `test/side-view.test.mjs` now checks the plate still reads grey under the block (16 checks); the v0.27.0 code fails it.

## 0.27.0 — 2026-10-03

The depth side view, shared (CONNECTIVITY.md W1.5; DEPTH-BOX.md §6; asked for by the connectivity session once KOMPOSITOR K24 merged at 47bc101).
- New `interactions/side-view.js`, lifted from KOMPOSITOR's ui/side-view.js as built (no app imports): the plate as a depth density seen from the side, the box as a block in the app colour, drag to move, drag an end to change thickness about the centre, Shift = a tenth, ← → / ↑ ↓ keys, double-click or Home back to auto, an update during a drag ignored. Its wording is now options (`label`, `tip`, `tipDesc`, `emptyText`) so PROCESSOR (Image ▸ Depth custom box) and DIMENSOR (box modes) can say it their way; `toRange` / `fromRange` convert a placement to and from a near/far pair. Class `vk-side-view`, CSS in its own pullable `app/side-view.css`.
- It stays the optional Adjust: it draws and drags a placement and never decides it.
- `test/side-view.test.mjs`: 15 checks in Edge with a real mouse; dropping Shift-fine makes it fail.

## 0.26.1 — 2026-10-03

- `.vk-link` moves to its own file, `app/link.css`, so PROCESSOR (which pulls files, not the bundle) can pull the link light without carrying a copy, the same way as `app/help.css`. `dist/app.css` includes it; its rule set is unchanged.

## 0.26.0 — 2026-10-03

The link light, one pattern for all three apps (brief from the PC1 connectivity session; CONNECTIVITY.md W2.3 + W4.5). DIMENSOR built its own (a dot, a word, linked names); PROCESSOR and KOMPOSITOR need one.
- New `interactions/link-light.js` (`mountLinkLight`, `update({ state, peers })`) and `.vk-link` in the app layer. Three marks P · K · D in a fixed order: this app in its own colour; a linked app as a solid tile in its colour (a button: switch to it); an app that isn't open as a grey letter; no link reads as not open, with the reason in the tip.
- Every mark carries a tip (`data-tip`, for installTips) and an aria-label with the word. All pass 4.5:1 against the top bar (lowest 4.66).
- `test/link-light.test.mjs`: 10 checks in Edge, plus a sheet of every state in all three apps; a linked mark that isn't a button makes it fail.
- Later (W1.5): the depth side-view Adjust panel waits for KOMPOSITOR's first version (M119 / K24).

## 0.25.2 — 2026-10-03

From DIMENSOR adopting v0.25.1.
- Toasts: `setToastHost(el)` / `{ host }` centres the toast above the viewport bars of the canvas area. It was fixed to the whole window, 291 px off the canvas centre in DIMENSOR, contradicting its own comment. Without a host it still falls back to the window.
- Menu: `aria-checked` and `aria-disabled` now follow a check mark or a disabled class that changes WHILE the menu is open (the observer watched only the title's class). The rule that a check with a `data-*` attribute makes a row a `menuitemcheckbox` is now in the code comment and AGENTS.md.
- AGENTS.md: a shown toast catches the pointer where it sits.
- `test/interactions.test.mjs`: 26 checks (clicks the page before Tab; live aria-checked; host centring). Watching only the title makes it fail.

## 0.25.1 — 2026-10-03

- Tip **warm mode** (asked for by the content session, from PROCESSOR's FX rail): once a tip has opened, the next control's tip opens at once, so scanning a row of tiles doesn't wait 400 ms on each; it cools after 500 ms with the pointer off every tip target (`installTips({ warm })`, 0 = off). Keyboard focus and long-press are unchanged. `test/help.test.mjs` now 24 checks; with warm mode off it fails.

## 0.25.0 — 2026-10-03

The three gaps the PROCESSOR session found while adopting the help pattern.
- New `interactions/menu.js`: `installMenubar()`, the WAI-ARIA menubar keyboard (arrows, Home/End, Enter/Space, Esc, roving tabindex, aria-expanded/-checked/-disabled, handled keys stop), lifted from PROCESSOR v0.617.0 (its test/menubar-keys.mjs 33/33) and made generic: defaults are the shared `vk-` classes, and an app passes its own names and open class.
- New `interactions/toast.js`: `toast()`, the behaviour behind `.vk-toast`: the "What happened. What to do." template (`{ what, todo }`), one at a time, `role=status` / `role=alert`, held while hovered or focused, Esc closes, an optional action button. New `.vk-toast--error` (a red tint).
- The tip and help components move to their own file, `app/help.css`, so PROCESSOR (which pulls tokens, not the bundle) can pull them; `dist/app.css` includes it after `app/app.css`, and its rule set is unchanged (210 rules before and after).
- `test/interactions.test.mjs`: 23 checks in Edge (menu + toast); breaking the wrap-around makes it fail.

## 0.24.0 — 2026-10-02

In-app help, step 1 of the approved help pattern (V3KTR-PROJEKT/strategy/HELP-PATTERN.md; Patrick, 2026-10-02: "whole pattern, all 3 apps"; the default UI gains no visual complexity).
- New `interactions/help.js`: `installTips()` (the shared `.vk-tip` behaviour: ~400 ms hover, immediately on keyboard focus, a 500 ms touch long-press that doesn't also press, closes on leave / blur / tap elsewhere / Esc, `aria-describedby` while open, placement by `data-tip-side` with flip-to-fit), `helperText(app)` (View → Helper Text, off by default, remembered per app, `<html data-helper-text="on">`) and `keyLabel()` (platform key hints).
- New app-layer components: `.vk-param-desc` (hidden unless Helper Text is on), `.vk-hint`, `.vk-empty` (+ `__title`, `__body`); `.vk-tip kbd` for the key hint; no tip transition under reduced motion.
- AGENTS.md "Help and copy": the tiers, the alert template ("What happened. What to do."), the Help menu (Guide · Shortcuts · Contact · Privacy · Terms · About <APP>), the Helper Text toggle, key hints and voice, pointing to MESSAGING.md §5–§6.
- Default view unchanged: the existing components render pixel-identical to 0.23.1 (0 differing pixels). `test/help.test.mjs`: 21 checks in Edge; a 100 ms hover delay or a 100 ms long-press makes it fail.

## 0.23.1 — 2026-10-02

- `snap()` puts angle detents at every 45° OF THE VALUE when the param gives `min`/`max` in degrees. Before, it used 1/8 of the range, which is 45° only for a 360° range: on DIMENSOR's Twist (−720…720) that was 180°, on Tilt (−90…90) 22.5° (found by the DIMENSOR session). Without `min`/`max` nothing changes: the 0..1 fraction is a full turn, PROCESSOR's case. Tests: 45° detents on six ranges, and 0..360 in degrees matching PROCESSOR (5174 checks; 90° detents make it fail).

## 0.23.0 — 2026-10-02

Slider behaviour is shared (Patrick: "holding shift while scrubbing a slider input does a fine control. and any sliders that have an angle or centre type value can have the snapping feature").
- New `interactions/scrub.js`: `fineDrag` (Shift = a tenth of the pointer's movement; Shift at the press starts from the current value; release resumes 1:1), `snap` (detents every 45° for `angle` params, at the centre for `mid` params; pull 1.4% of the range; off while Shift is held or keyboard-stepping) and `keyStep` (arrow = one displayed unit, Shift+arrow = 10%).
- A port of PROCESSOR's fineDrag / snapAngle / snapMid, which stays the reference. `test/scrub.test.mjs` checks `snap` against PROCESSOR's functions at 1001 points in both modes (4018 checks; a wider pull radius makes it fail).
- Today: PROCESSOR already behaves this way. DIMENSOR's sliders had Shift only on the arrow keys (a tenth of a step, the opposite of PROCESSOR's Shift+arrow) and no detents; KOMPOSITOR has no sliders yet.

## 0.22.0 — 2026-10-02

Patrick's follow-ups on the flat states.
- Selected rows are a 42% tint (`--tint-sel`, was 26%; his option C). Everything on a selected row is `--tx-0`, secondary text and icons included: `--tx-1`/`--tx-2` fail on the tint. White measures 4.86:1 (PROCESSOR), 6.62 (KOMPOSITOR), 6.73 (DIMENSOR).
- Hover hand-off for controls inside a row (`.vk-row__ctl`): on the control, the row drops back to rest and the control takes the row's hover tint; on a selected row the control previews in the solid app colour.
- Thumbnail cards are one unit: picture and label meet with no gap, the label sits on `--bg-2` at rest, and its text is centred on its capitals (`text-box: trim-both cap alphabetic`).

## 0.21.2 — 2026-10-02

Two of Patrick's notes on the flat states.
- Drop zones: the diagonal stripes are the colour of the ground the zone sits on (`--drop-ground`, default `--bg-1`), cut into the `--bg-2` panel, instead of lighter lines ("make the brighter lines the same colour as the background under it").
- Thumbnail cards: the whole card carries hover and selection. New `.vk-thumb--card` with `.vk-thumb__pic` and `.vk-thumb__label`: hover washes the picture and tints the label; selected blends the picture and makes the label SOLID app colour with dark text, so selection reads on a picture that is already the app colour.

## 0.21.1 — 2026-10-02

- `.vk-drop` no longer sets type: it forced mono capitals onto every line inside a drop zone, so KOMPOSITOR's secondary line wrapped in a 288px panel (found by the KOMPOSITOR session). The type moves to an opt-in `.vk-drop__label`.

## 0.21.0 — 2026-10-02

Flat states instead of outlines (Patrick: "im bigger on solid or flatter styles… the app colour as a full overlay instead of a hover outline"). From the outline audit (173 rules across the three apps and this layer, 15 patterns) and his review of it.
- New core tokens: `--tint-hover` 12% (hovered row), `--tint-sel` 26% (selected row), `--tint-ctrl` 28% (hovered toggle), `--tint-field` 18% (field being typed in), `--thumb-wash` .32 (hovered thumbnail). Text on every tint measured in all three app colours: lowest 5.79:1 (white on a hovered toggle, PROCESSOR).
- `.vk-tog`: off is a `--bg-3` fill (was a 2px `--ctrl-edge` outline on transparent); hover is the `--tint-ctrl` tint with white text (was an outline + text in `--hover`).
- `.vk-menu-pop` and `.vk-cs__list`: `--bg-3`, no keyline; a hovered `.vk-menu-item` fills with the app colour, dark text and shortcut (was `--bg-4` + app-colour text).
- `.vk-input`: no keyline; hover `--bg-4`; focus tints toward the app colour (was an `--accent-dim` border). Keyboard focus keeps its ring (an exception).
- `.vk-modal`, `.vk-toast`, `.vk-note`: no keyline (`.vk-note` moves to `--bg-3`); a danger modal's title is a solid red band (was a red outline).
- `.vk-layer`: hover and active are tints; the 2px accent edge bar goes.
- New: `.vk-row`, `.vk-thumb` (+ `__chk`), `.vk-tag`, `.vk-note--warn` (+ `.vk-note__ic` for the warning icon), `.vk-drop`, `.vk-swatch`.
- Every border that went keeps its space as `transparent`: measured, every existing component is the same size as in 0.20.0.
- Unchanged by decision: chips, tabs and rail buttons, keyboard focus, on-canvas handles and guides, dividers.
- One tint was lowered to pass 4.5:1: `.vk-tag` is an 8% tint (amber text on 20% measures 3.84:1).

## 0.20.0 — 2026-10-02

The menu icons are shared (KOMPOSITOR is the third app with the set; PROCESSOR v0.585.0 said it moves here then).
- `icons/menu-icons.js` (ESM: `MENU_ICONS`, `menuIconSvg(name, size = 14)`) is the source; `scripts/build-menu-icons.mjs` writes `icons/menu-icons.json` for single-file builds and `icons/menu-icons.html`, a contact sheet.
- 51 icons: PROCESSOR's 31 and KOMPOSITOR's 24 (its new freeze, reverse, snap, markin, markout, zoomin, zoomout, actual) plus DIMENSOR's generic verbs (cursor, dice, eye, eyeOff, paste, play, unlock …). Merged by name with no conflicts: every name shared between apps had the same path. Aliases share a drawing: compare = split, rotcw = rotate, fliph = flip, pan = move, undo = reset. DIMENSOR's object and FX concept icons stay in DIMENSOR.
- App layer: `.vk-menu-ic` (a 14px column shared with `.vk-menu-check`, `--tx-2` at rest, the row colour on hover), 9px to the label, the shortcut 18px clear. This is the row the three apps already draw.

## 0.19.0 — 2026-10-02

File starts at the same x in every app (Patrick: "this will avoid any shudder if cycling through the apps").
- New core token `--brand-slot` 142.35px: the widest app logo (KOMPOSITOR 128.35px) + 14px. `.vk-brand` uses it instead of its own logo + 14px.
- File's left edge is 166.35px in all three (22 padding + 142.35 + 2 gap). It was PROCESSOR 159, DIMENSOR 151.5, KOMPOSITOR 166.35 under 0.18.0. PROCESSOR's name is now followed by 23.4px more space before File, DIMENSOR's by 30.9px more.

## 0.18.0 — 2026-10-02

The app top bar is shared (Patrick: "the logo and file menus will need to be brought into line in terms of size, position and spacing").
- Measured before: PROCESSOR and DIMENSOR already matched to half a pixel (same hand-copied rules). KOMPOSITOR differed: bar padding 12px (others 22), logo 22px high at top 7px (others 21.05 at 10.61, so its name sat higher and larger than the menu text), 18px + 4px after the logo (others 14 + 2), menu words 28px apart with no padding (others 14px padding + 2px gap), document name centred (others follow the menus).
- New core tokens `--bar-h` 36px, `--brand-logo-h` 21.05px, `--brand-logo-top` 10.61px (the derivation is in tokens.css), and per-app `--brand-logo-w` in themes.css (PROCESSOR 120.95, KOMPOSITOR 128.35, DIMENSOR 113.45).
- New app-layer classes `.vk-topbar`, `.vk-brand`, `.vk-brand-logo` (masked element via `--brand-logo-url`, or the inline SVG), `.vk-doc`. PROCESSOR's bar is the reference; `.vk-menu` is unchanged.

## 0.17.0 — 2026-10-01

Step icons, a TRIAL (Patrick: "we will see how they look. we dont need to include them if they dont work").
- `brand/icons/steps/{bring,depth,stack,out}.svg` for the site's "How it works" steps: square pixels on a 12×12 grid, `currentColor`, neutral (no app colour), drawn for 48px (a 4px pixel).
- Each moving part is its own `<g id>` so the site can animate it with CSS; the file as written is the rest frame and reads on its own with motion off. bring: `frame`, `tile` (drops in). depth: `layer-1` (front, solid), `layer-2`, `layer-3` (each draws only what the layer in front leaves visible, so they can start stacked and split). stack: `die`, `face-3` (rest), `face-1` and `face-5` (hidden at rest; swap faces to roll). out: `frame`, `tile` (half out of the open side), `arrow` (a pixel chevron).
- Generated by `scripts/build-step-icons.mjs` from ASCII grids; edit there, not the SVGs.

## 0.16.2 — 2026-10-01

- Paragraphs inside `.vs-form` / `.vs-signup` (hints, error notes) have no margin, whatever prose they sit in. On /contact, `.vs-article p` was adding 16px under the topic hint (44px to the next label instead of 28). Found by site-v2.

## 0.16.1 — 2026-10-01

Fix to 0.16.0: the label gap is measured to the visible control, and it is 14px (found by site-v2).
- Patrick's "first" gap was the tick-box legend, and to the eye that was 14px: an 8px margin plus the 6px the 20px box sits below the top of its 32px row. 0.16.0 measured to the row, so fields got 8px and the boxes still looked 14px.
- `--site-label-gap` is now 14px (field labels: `.vs-form__group`, `.vs-signup`). The legend's margin subtracts the row's slack, `calc(gap - (row - box) / 2)` = 8px, so the box is 14px below it too. New `--site-check-box` 20px and `--site-check-row` 32px make that sum explicit.
- Groups stay 28px apart, measured to what you see: a tick-box group in a `.vs-form` pulls the next group up by the same 6px, so the last box → next label is 28px like field → next label.

## 0.16.0 — 2026-10-01

Form spacing (Patrick: "consistent spacing after the label and before the control … use the first as the rule. And the space between form elements a little larger").
- New site tokens `--site-label-gap: 8px` (label or legend to its control) and `--site-form-gap: 28px` (between the groups of a `.vs-form`, was 20px).
- `.vs-form__group`, `.vs-choices > legend` and `.vs-signup` all use `--site-label-gap`. `.vs-signup` was 10px, so a single sign-up's label sits 2px closer to its field.

## 0.15.0 — 2026-10-01

Select arrow (Patrick: "spacing the carat to match the padding of the text").
- `.vs-field select` draws its own arrow, a solid ▾ in the signal colour (the app's dropdown mark), with its right edge 16px inside the outer edge, the same as the text on the left. Measured: text 17px from the left edge, arrow 17px from the right, at rest and focused (the arrow is positioned from the border box, so it doesn't move when the border thickens). The browser's arrow sat 6px from the edge (9px focused).
- The select's text now lines up with the other fields: 17px in, where the browser's own select padding put it at 21px.
- Browser autofill no longer paints fields blue-grey: an autofilled field keeps the ground colour and white text.

## 0.14.0 — 2026-10-01

Tick boxes (requested by site-v2 for the "Hear it first" sign-up: one box per list).
- New `.vs-choices` (fieldset) + `.vs-check` (label + checkbox). Square 20px box in the field rule: 2px white outline; checked = white fill with a dark tick (like a selected chip); hover = the hover grey; keyboard focus = 2px ring 3px out; disabled 40%. Row 32px, label in body text.
- Invalid group: `aria-invalid="true"` or `.is-error` on the fieldset turns every box outline red; pair it with `.vs-signup__note.is-error`.
- Neutral in every context (added to the form reset), so it stays white inside an app card.

## 0.13.0 — 2026-10-01

Viewport toolbars sit higher (Patrick: "the height of the single toolbar away further", all apps).
- New core tokens `--vp-bar-bottom: 50px` (the bottom floating toolbar; apps had 14px) and `--vp-bar-step: 36px` (each bar stacked above it; apps had the timeline at 50px, now 86px).
- `.vk-toast--pinned` follows them (54px → 90px), so it still clears the bottom bar.

## 0.12.0 — 2026-10-01

Fields are white and thicken on focus (Patrick, option B).
- `.vs-field` input, textarea and select: 2px white border at rest (was 2px grey `--ctrl-edge`), 5px while focused (the border is the focus indicator; no separate ring). Padding drops by 3px on focus so the text doesn't move. Error stays a red border. Inside forms the white holds in app sections too (forms are neutral).
- New `.vs-form` / `.vs-form__group` / `.vs-form__label` for forms with several fields: one column, left-aligned, label above, note under its field, one button at the end. Added to the neutral-form reset.
- Textarea: 140px minimum, vertical resize.
- A form's submit button is now solid (white fill, dark ink, hover grey), automatically for any submit button in `.vs-signup` / `.vs-form`; it was a white outline, which read as another field next to white fields. Stays white inside app sections.

## 0.11.0 — 2026-10-01
Site layer renders differently: app-card buttons.
- **Inside `[data-app]`, the outline `.vs-btn` takes the app colour** (Patrick): a card's buttons share one colour, e.g. an aqua "How it works" outline next to the solid aqua "Open Processor". Was white in every context (v0.4.2). Hover = the app's hover colour.
- Buttons inside a form stay neutral (forms are neutral in every context, Patrick-confirmed).

## 0.10.5 — 2026-10-01
Site layer renders differently: nav.
- `.vs-nav` collapses into the menu below **1100px** (was 860px), and tightens its link gap to 24px from 1100 to 1279px. With five links the bar overflowed sideways between 861 and 1099px.
- `.vs-verdict` keeps its ink as a `<p>` inside a `.vs-panel` (`.vs-panel p` had turned it grey on green).

## 0.10.4 — 2026-10-01
- **Workspace separators are 2px in every app** (Patrick): `--stroke` in `--line`; new `.vk-sep` / `.vk-sep--v` in the app layer. Shipped in PROCESSOR v0.578.0.
- PROCESSOR now pulls its tokens from this repo (v0.577.0, pinned to v0.10.3 in its design.json), pixel-identical.

## 0.10.3 — 2026-09-30
- The sign-up success note is white wherever the form sits (Patrick); inside a `.vs-panel` the panel's paragraph rule had turned it grey. The error note stays the status red.

## 0.10.2 — 2026-09-30
- **Forms are neutral in every context** (Patrick): `.vs-signup` / `.vs-field` reset `--site-signal`, `-hover` and `-ink` to the neutral site values, so inside `[data-app]` the focus border, focus ring and submit button are white, not the app colour (KOMPOSITOR's mandarin read as a danger state). The error red is unchanged.

## 0.10.1 — 2026-09-30
- Site focus rings no longer use core `--focus-ring` (it resolves to PROCESSOR's aqua outside `[data-app]`): the email input and card media ring in `--site-signal` (white on a neutral page, the app's colour in an app section).
- Error state: `.vs-field input[aria-invalid="true"]` takes the error red on its border and focus ring, so the field matches its note.
- `.vs-field input` text is always white (`--tx-0`); inside `[data-app]` it had taken the app colour.

## 0.10.0 — 2026-09-30
Consumers render differently: the danger red.
- **Status colours LOCKED** (Patrick): ready `#00e540`, caution `#f9c200`, blocked `#ff5e7e`.
- **`--danger` is the status red**: `#ff5b5b` → `#ff5e7e`, `--danger-dim` `#7a2a2a` → `#7a2d3c`. One red everywhere; it sits ΔE 35 from KOMPOSITOR's mandarin (the old one was 17). Shipped in PROCESSOR v0.575.0.
- Site: `--site-error-ink` is now `var(--status-blocked)` (was `#ff9b8a`): form error notes use the same red.

## 0.9.1 — 2026-09-30
- `.vs-verdict` works as a link and inside article prose: dark ink and no underline for `a.vs-verdict` (the prose link rule outranked it: white, underlined ink on the fill), `<strong>` and inner links inherit the ink, hover = brightness, focus ring in the state colour.
- `.vs-verdict` weight 700 → 500 (it's a sentence); `<strong>` and links inside are 700.

## 0.9.0 — 2026-09-30
Adds status. Nothing existing changes.
- **Status tokens (PROPOSED, awaiting Patrick; names stable):** `--status-ready #00e540`, `--status-caution #f9c200`, `--status-blocked #ff5e7e`, `--on-status #1c1c1c`. Each passes 4.5:1 as small text on the ground and panels and as a fill under dark ink, and stays clear of the app and FX-group colours.
- **Site:** `[data-status="ready|caution|blocked"]`, `.vs-verdict` (filled strip; neutral panel with no state), `.vs-status` (coloured word), `.vs-status__icon`.
- **Status icons:** `brand/status/` check / warning / error / close: Patrick's pixel icons from the v1 site, `currentColor`.

## 0.8.0 — 2026-09-30
Adds assets; no CSS changes.
- `brand/social/`: Instagram, X, YouTube, Bluesky, Facebook, TikTok from Simple Icons v16.33.0 (CC0), `currentColor`. Approved by Patrick. Each mark remains its owner's trademark: neutral colour only, no distortion. Notes in `brand/README.md`.

## 0.7.4 — 2026-09-30
- `.vs-callout` gets 48px above it (Patrick: the lede → callout gap is the standard); none when it's the first child of its container.

## 0.7.3 — 2026-09-30
Site layer renders differently: footer.
- Footer (Patrick): link groups sit together after the logo, columns sized to content (`auto` ×4, `justify-content: start`, column gap `clamp(40px, 5vw, 80px)`); two columns under 900px with the brand full width. Was four fractional columns across the full width.
- `.vs-callout + .vs-tiers` gets 16px (they touched).

## 0.7.2 — 2026-09-30
- **FX group contexts:** `[data-group="adjust|degrade|distort|colour|signal|glitch|type|light|depth"]` sets `--gcol` (themes/themes.css, in both bundles). The group → colour map now lives in one place.
- **FX-family titles** (Patrick): `.vs-group-title` / `.vk-group-title` colour a family's title, effect names or effect-page title in its group colour. The second exception to the neutral site, after group chips.
- AGENTS.md: "chips are one colour" and "family titles take the family colour" (Patrick).

## 0.7.1 — 2026-09-30
- Icon PNGs are RGBA (were RGB; Next's .ico pipeline refuses RGB). Pixels unchanged.
- Site: `.vs-tags > li.vs-chip--group` takes the group colour (the tags rule outranked `.vs-chip--group`).
- AGENTS.md: the FX group → colour token map, so every consumer maps groups the same way.

## 0.7.0 — 2026-09-30
Consumers render differently: FX-group colours, chip centring, app focus ring.
- **FX-group colours LOCKED** (Patrick): all nine pass 4.5:1 as small text on panels. Six lifted in lightness only: amber `#b58d4c`, rust `#cd7f6e`, rose `#c67f93`, sage `#7b9c76`, teal `#6b9ca1`, slate `#8c94a3`, violet `#a386cb`. **Depth is lime `#b1e800`**: it no longer reuses PROCESSOR's aqua. Shipped in PROCESSOR v0.573.0.
- **FX-group chips use their group colour** (the one exception to the neutral site): app `.vk-chip--group` and new site `.vs-chip--group`, both via `--gcol`. Rest = border and text in the group colour; selected = filled with dark ink.
- **Chip labels centred**: `text-box: trim-both cap alphabetic` with `(1lh − 0.73em)/2` added back, so heights are unchanged; `.vs-beta` takes a 1px padding shift.
- **Focus ring in app themes**: `--focus-ring` resolved to aqua everywhere (a custom property resolves `var()` where it's declared). Each `[data-app]` now restates it, so the ring is the app's colour.
- **Icons**: `brand/icons/` website V3 (white on the ground), app V (dark ink on the app colour); SVG + PNG 32/180/512.

## 0.6.0 — 2026-09-30
Adds brand assets; no CSS changes for consumers.
- `brand/`: Patrick's logos. Master (wordmark + DIMENSIONAL FX), solo wordmark, and the PROCESSOR / KOMPOSITOR / DIMENSOR logos. All `fill: currentColor`; `brand/colour/` has the app logos with their locked colours baked in. Originals untouched in `brand/source/`.
- Rule: an app uses its app logo file, never the wordmark plus separate text. The master and solo marks are neutral. `brand/README.md`, AGENTS.md.
- Specimen: a Logos tab.

## 0.5.0 — 2026-09-30
**App colours locked** (Patrick). Consumers may render differently.
- PROCESSOR `#00e5a0`, KOMPOSITOR `#ff6a43`, DIMENSOR `#bb6fff`, each with hover, dim and a light-ground ink: tokens `--processor*`, `--kompositor*`, `--dimensor*` in `themes/themes.css`, which is now part of `dist/app.css` and `dist/site.css`. `data-app="…"` switches `--accent` / `--hover` / `--on-accent` / `--accent-ink`.
- DIMENSOR violet `#9d64ff` → `#bb6fff`: it failed 4.5:1 as small text (4.37 on the ground, 3.84 on panels). The hue moved slightly warmer to keep its intensity (OKLCH chroma 0.210 vs 0.220); it now passes 5.24 / 4.61, and dark text on it 5.54. The separate small-text violet is no longer needed.
- All three pass 4.5:1 as small text on the ground, wells and panels, and as a fill under dark text; each light-ground ink passes on #f4f4f4 and #fff.
- Site: `[data-app="kompositor"]` / `"dimensor"` sections now get their colours from the bundle (before, the bundle had no themes, so they fell back to aqua).

## 0.4.2 — 2026-09-30
Site layer renders differently: states.
- **One state system for every site button, link and pill** (Patrick): rest, hover (#cfcfcf), focus (2px ring in the element's own colour, 3px out), pressed (hover colour, 1px down), selected (filled / 2px bar), disabled (40%, no hover). One colour per element in every state.
- White outline buttons stay white-family inside app sections too; only `.vs-btn--signal` uses the app colour.
- Fixed mixed colours: filter chips, the beta pill (border, text and dot) and the video play button were a grey outline around differently coloured text. The focus ring was aqua everywhere, including neutral pages.
- Specimen: a state matrix, neutral and inside `[data-app="processor"]`.

## 0.4.1 — 2026-09-30
Site layer renders differently: outline buttons.
- **One colour per button** (Patrick): an outline button's border and text always match. `.vs-btn` is white (border + text); `.vs-btn--signal` is the signal colour (border + text), i.e. the app colour inside `[data-app]`. Hover moves border and text together. Before, inside an app section the text turned aqua while the border stayed grey.

## 0.4.0 — 2026-09-30
Consumers may render differently: the app layer takes PROCESSOR's new spacing.
- **App layer follows PROCESSOR v0.571.0 (Patrick's spacing pass):** buttons 8/14, `.vk-seg` gap 3 / margin 19, rows 26px and 3px apart, section heads 12/14, menus 14, layers 8 + 3. Core `--pad` 12 → 22, `--row-h` 28 → 26.
- Baselines: `baselines/processor` (v0.570.0 before), `baselines/processor-after` (v0.571.0), `baselines/compare` (before/after sheet), `baselines/fit` (1280 and 2375 wide).

## 0.3.0 — 2026-09-30
Consumers may render differently: square corners, a neutral site layer, underlined site links.
- Core: `--ctrl-edge #757575` (control outline, 3:1) and `--stroke 2px`. Site outline rule: buttons 5px, chips/tags/fields 2px. App layer: `.vk-tog`/`.vk-chip` 2px `--ctrl-edge`, roomier (settled); lands in the PROCESSOR spacing pass.
- **Core `--radius` 2px → 0: square corners everywhere** (Patrick 2026-09-30). PROCESSOR never applied the 2px, so the apps don't change.
- Site: every text link underlined by default (hover 2px); control outlines `--site-stroke` 3px in `#757575` (3:1, was 1px `#595959` at 2.3:1); input focus ring restored; `.vs-site a` reset lowered to `:where()` so link and button classes apply. Gradient callouts parked.
- Site layer is **neutral** (Patrick 2026-09-30): white only for links/buttons/active states; headings #b3b3b3, body #a3a3a3, muted #939393; `--site-signal` family replaces `--accent` on the site; `[data-app]` switches it to the app's colour. `--site-signal-ink` is now the ground (site v2's #04120d retires).
- Site callouts: app-coloured words on app pages (`[data-app]` + `<em>`); `.vs-spectrum` / `.vs-spectrum-bar` parked. `.vs-outline` dropped (hard to read).
- Themes (exploration): current picks KOMPOSITOR hot mandarin #ff6a43, DIMENSOR violet #9d64ff.

## 0.2.0 — 2026-09-29
- Layers: core (`tokens.css`) + app layer (`app/app.css`, 31 `vk-` components from PROCESSOR) + site layer (`site/site.css`, 38 `vs-` components and `--site-*` tokens from site v2). Rules in AGENTS.md.
- `dist/app.css` and `dist/site.css`: one pull per consumer.
- Specimen page built from the repo (`scripts/build-specimen.mjs`).
- Open decisions listed in AGENTS.md; values marked PROPOSED in the layers are not settled.

## 0.1.1 — 2026-09-29
- Foreground settled: `--tx-0 #f4f4f4`, neutral grey family (Patrick). No value changes from 0.1.0; site v2 drops `#f4f6f8`, `#c9cdd3`, `#a0a6ae`.

## 0.1.0 — 2026-09-29
- First extraction from PROCESSOR `index.html :root` (origin/main 4f170b9). Token names kept identical to PROCESSOR.
- Hover aqua settled: `--hover #3dffc2` (Patrick, 2026-09-29). Site v2's `#3bf0b8` retires.
- Added `--sans`, `--fs-*`, `--head-*`, `--row-h`, `--focus-ring` / `--focus-offset` (values taken from PROCESSOR rules, not new).
- App layout sizes (`--rail-w`, `--side-w`) stay in PROCESSOR; they're not shared.
- Open at the time: `--tx-0` neutral vs cool (settled in 0.1.1).
