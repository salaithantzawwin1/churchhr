# Org UI/UX Deep Check & Analysis Plan

- Date: 2027-01-01
- Repo: `salaithantzawwin1/churchhr`
- Branch: `freebuff/a2271234a1cbcf7612a30090` (HEAD `ec578f3`, synced with `origin/main`)
- Live: `https://www.mmgoodnewshr.online` — version `1.28.153`, migration `0050_app_settings.sql`
- Scope: Org section headers + action rows, position modal discard guard, related CSS in `src/styles.ts`, modal logic in `public/app.js`
- Status at file creation: code changed in this check = **none**. This file records findings and the plan.
- Latest update: 2027-01-01 — P1-1, P1-3 (`1.28.154`), P1-2 (`1.28.155`), P1-4 (`1.28.156`), P2-1/P2-2 (`1.28.157`), P2-3 (`1.28.158`), review (`1.28.159`) and Next #2 (`1.28.160`), Next #3 (`1.28.161`) the delete-cancel dirty fix (`1.28.162`) the second review (`1.28.163`) Next #4 (`1.28.164`) its review plus local/live checks (`1.28.165`) done; PR #1 merged and live `1.28.165` verified; phone edit-modal check found the prompt bug, fixed in `1.28.166` and verified on live (Member, Household, Pastor) 2027-01-01; phone 390×844 check of the Position modal and 13 other edit/add/sheet modals on live `1.28.166` found no bug; fresh-eyes review (`1.28.167`) merged the duplicate discard prompt builder into `confirmBox` and its spacing into CSS; live `1.28.166` phone Position modal open → edit → close check: prompt clear of the Save bar in all cases; header button polish in `1.28.168` (compact buttons on Members / Member detail / Reports / Department / Household, quiet red Delete); tablet Member edit scroll fix in `1.28.169` (`vh` fallback before every `dvh` height cap); header actions unified on `.page-head-actions` in `1.28.170` (old `.page-head .actions` CSS override removed); failed modal save keeps the form dirty in `1.28.171` so closing still asks; Members list Position chips fold after two into a `+N` chip with a tooltip in `1.28.172`; on a network failure modal forms now stay open with their values and a retry message instead of navigating away (`1.28.175`) (see Progress Record).

---

## 1. Verification Record (what was checked and how)

### 1.1 Automated checks

| Check | Command | Result |
|---|---|---|
| TypeScript | `npx tsc --noEmit` | exit 0 |
| JS syntax | `node --check public/app.js` | exit 0 |
| Asset digest | `node scripts/asset-version.mjs` | derived `c2ac5f40` = committed `ASSET_V` |
| Tests | `npx vitest run` | **107/107 pass, 13 files** |

### 1.2 Git / deploy state

- `origin/main` = local `HEAD` = `ec578f3` after `git fetch`. Working tree clean; only `artifacts/` (screenshots) untracked.
- Live `/healthz`: `{"ok":true,"version":"1.28.153","migration":"0050_app_settings.sql","db":"ok"}`.
- Live `/login` HTML loads `styles.css?v=20261211-c2ac5f40` and `app.js?v=20261211-c2ac5f40` (matches `ASSET_V`).
- Live CSS (260,855 bytes) contains all 5 new rules (curl + `grep -F`):
  - `.org-section-head:has(> .btn, > form, ...)`
  - `.org-section-actions { ... justify-content: center; }`
  - `.org-main-church .org-section-actions { flex: 1 1 100%; }`
  - `.org-card-actions { ... justify-content: center; ... }`
  - `.org-all-links { ... justify-content: center; }`

### 1.3 Rendered HTML check (local `wrangler dev --local`, port 3002, login `admin`)

Tabs `all`, `main`, `church`, `regional`, `family-groups`, `home-cells` all returned `200`.
Parsed every `.org-section-head` and its **direct children**:

| Tab | Direct children | Rule that applies |
|---|---|---|
| all | `div`, `a.btn` | column + center |
| all | `div`, `a.btn` | column + center |
| all | `div`, `span.org-all-coverage-total` | column + center |
| all | `div` (vacancy summary) | row (title-only, unchanged) |
| all | `div` (quick links) | row (title-only, unchanged) |
| church | `div`, `a.btn` | column + center |
| church | `div`, `a.btn` | column + center |
| family-groups | `div`, `a.btn` | column + center |
| home-cells | `div`, `form.org-gap-filter` | column + center |
| main | `div`, `div.org-section-actions` | column + center (main church 3 buttons) |
| main | `div`, `a.btn` | column + center |
| regional | `div`, `a.btn` | column + center |
| regional | `div` (region team) | row (title-only, unchanged) |
| regional | `div` (unassigned) | row (title-only, unchanged) |

- Totals: **15 heads** — 10 column+center (7 btn, 1 form, 1 actions, 1 coverage total), 5 title-only.
- Title-only heads in `departments.tsx`, `org-settings.tsx`, `vacancies.tsx` have only one child → unchanged.
- Layout HTML has `data-discard-title`, `data-discard-text`, `data-discard-yes` attributes (checked in `/tmp/org-main.html`).
- Local dev server was stopped after the check.

### 1.4 Position modal guard — code review

File: `public/app.js`

- Dirty mark (as of `1.28.160`): `input` / `change` on any form inside the modal body sets `data-dirty="1"` on that form (delegated on the body); `submit` removes it. Before `1.28.160` it was only `[data-position-form]`.
- Close paths: X button, backdrop, Escape all call `requestClose()`.
- `requestClose()`: if clean → `closeModal()`. If dirty → insert inline `.modal-confirm` box, focus **Cancel** (safe default), set `discardArmed = true`.
- Confirm buttons: `[data-discard-no]` removes the box and re-arms; `[data-discard-yes-btn]` closes the modal.
- `setModalHtml()` resets `discardArmed` and re-binds dirty listeners on a re-rendered form (failed save keeps data and active tab).
- i18n keys `modal.discardTitle/Text/Yes` exist in MM/EN/KO; `test/i18n-keys.test.ts` passes.

---

## 2. Findings

Severity: **High** = user-facing break, **Medium** = noticeable UX gap, **Low** = polish / edge case.

### 2.1 UI / CSS

| ID | Severity | Finding | Evidence |
|---|---|---|---|
| UI-1 | Medium | No real browser visual check yet. Preview host needs sign-in; `127.0.0.1` is blocked in the browser tool; no production login. Alignment is confirmed by CSS rules + rendered HTML only. | Tool limits |
| UI-2 | Low | Rules depend on `:has()` (Chrome 105+, Safari 15.4+, Firefox 121+). On older browsers the buttons stay right-aligned. Page does not break. **Fixed in 1.28.157**: the stacked head style now uses the `org-section-head--stack` class instead of `:has()`. | `src/styles.ts`, `src/views/organization.tsx` |
| UI-3 | Low | `:has(> ...)` matches **direct children only**. If a button is later wrapped in a `div`, the center rule silently stops applying. **Fixed in 1.28.157**: a later child `div` in a stacked head now centers its contents. | `src/styles.ts` |
| UI-4 | Low | `.org-section-actions { justify-content: center }` also reaches the vacant-state action group (not inside a section head). Its width is content-fit, so no visible shift is expected — not seen in a browser. | `src/views/organization.tsx` L1015; `src/styles.ts` L1793, L3648 |
| UI-5 | Low | Stacked heads show title **left** and action **centered** (two alignments in one block). This matches the request ("buttons centered"), but it is a deliberate mix. **Decided in P2-2 (1.28.157 branch): keep the title left-aligned.** The hint line under the title is a full sentence and reads better left-aligned; card and section headings elsewhere in the app are left-aligned; only the action row was asked to center. No CSS change. | `src/styles.ts` `.org-section-head--stack` |

### 2.2 UX / interaction

| ID | Severity | Finding | Evidence |
|---|---|---|---|
| UX-1 | Medium | On the position modal the Save bar is `position: sticky; bottom: 0` inside the form. The discard confirm box is appended **after** the form in `.modal-body`. On a short viewport, `scrollIntoView({block:'nearest'})` can leave the confirm box partly behind the sticky Save bar. Needs a phone check. **Confirmed on live Member edit at phone size, then fixed in `1.28.166`**: on long modal forms the form shrinks (`min-height: 0`) and its content overflows; a prompt after the form landed at a mid-scroll position. `1.28.165` scrolled the body to its end, which put the prompt off-screen above; at scroll top the sticky Save bar covered it. Now the prompt is inserted as the first child of the body, above the form, and the body scrolls to top. | `public/app.js` L1647-1677; `src/styles.ts` L656-657, L3247-3252 |
| UX-2 | Low | While the discard confirm is shown, Escape and backdrop click did nothing (`discardArmed` guard returned). **Fixed in 1.28.154**: Escape, backdrop or × now cancels the prompt and returns focus to the form. | `public/app.js` `requestClose` / `closeDiscardConfirm` |
| UX-3 | Low | The confirm box had no `role="alert"`, so screen readers may not announce it. **Fixed in 1.28.154**: `role="alert"` added; focus still moves to Cancel. | `public/app.js` |
| UX-4 | Low | Refreshing or closing the tab while the position form is dirty loses input with no prompt (`beforeunload` guard exists only for `form[data-unsaved-guard]`, not the modal). **Fixed in 1.28.156**: a `beforeunload` listener warns while the position form is dirty. | `public/app.js` `formDirty` / `beforeunload` |
| UX-5 | Low | Phone touch targets for `.btn.sm` are 34px high (project-wide rule). Org head actions use `.btn.sm`. Below the 44px thumb guideline, but consistent with the rest of the app. **Fixed in 1.28.161**: on phones (≤640px) every `.btn.sm` is now 40px, the same as a normal phone button (was head-only in 1.28.158). Two deliberately compact inline controls stay 32px: `.region-holder-row .btn.sm` and `.dept-pos-form .btn.sm`. | `src/styles.ts` phone block |
| UX-6 | Low | Main-church has 3 small buttons in a centered wrap row. At 320px they likely wrap to 2 + 1 rows. Check on device. | `src/views/organization.tsx` L1447-1455; `src/styles.ts` L1796 |
| UX-7 | Low | Gap filter form (`min-width: 190px` label + select) is centered under the home-cells title. Fits 320px width. Check on device. | `src/styles.ts` L2701-2703 |

### 2.3 Good / confirmed behavior

- Title-only heads keep the original row layout (no regressions).
- Department card footer links (`.org-card-actions`) and All-tab quick links (`.org-all-links`) are centered.
- Discard guard: Cancel is focused by default; only Discard closes; failed save keeps data, active tab, and rebinds the guard.
- Modal has focus trap and body scroll lock; the confirm box sits inside `.modal-body`, so it stays inside the focus trap.
- Theme variables and dark mode are used throughout (`.modal-confirm`, `.btn danger`); no hard-coded new colors were added in this work.

### 2.4 Not checked yet

- Real visual/device check (phone + desktop) of all 6 org tabs and the position modal.
- Escape/backdrop behavior while the discard confirm is open.
- Above-the-fold position modal layout at 500–533px height on a real device.
- Screen-reader announcement of the discard confirm.
- `prefers-reduced-motion` handling for modal animation (not reviewed in this pass).

---

## 3. Analysis Plan

### P0 — Human visual check (blocks sign-off)

1. On phone and desktop, open `/organization` tabs: All, Main Church, Church, Regional, Family Groups, Home Cells.
2. Confirm: heads with a button/form/total show the action **centered on its own line under the title**.
3. Confirm: title-only heads (vacancy summary, quick links, region team, unassigned) are unchanged.
4. Confirm: Main Church card three buttons are centered under the title and readable at 320px.
5. Confirm: department card footer links and All-tab quick links are centered.
6. Open a member's Position modal: edit a field → X / backdrop / Esc → confirm appears → Cancel returns to edit; Discard closes. Also test Save fail (invalid value) keeps data and tab.

### P1 — Small fixes after the check (only if the check confirms)

| Task | File | Change | Verify |
|---|---|---|---|
| P1-1 | `public/app.js` | Escape while confirm is open cancels the confirm (remove box, re-arm) instead of doing nothing. **DONE** — also applies to backdrop and ×; focus returns to the form. | Manual: edit → Esc → Esc → form still open and editable |
| P1-2 | `public/app.js`, `src/styles.ts` | If the confirm box hides behind the sticky Save bar, place it above the bar or scroll it to the top of the body. **DONE** — the body scrolls to its end, which unsticks the Save bar and shows the box in full below it; the box gets 14px bottom padding. | Phone check at short viewport (not yet done in a real browser) |
| P1-3 | `public/app.js` | Add `role="alert"` to the confirm box. **DONE** | Screen reader / DOM check |
| P1-4 | `public/app.js` | Optional: add `beforeunload` warning while the position form is dirty. **DONE** — a `beforeunload` listener calls `formDirty()` and asks the browser to confirm. The browser supplies its own message text, so no new i18n key was needed. Submitting the form clears the dirty mark, so a save never prompts. | Refresh or close tab with dirty form shows browser prompt (not yet done in a real browser) |

### P2 — Hardening (optional, do not start without request)

1. Move the head-stack style from `:has()` to an explicit class (`org-section-head--stack`) so old browsers and future markup changes stay safe. **DONE in 1.28.157** — 9 heads in `organization.tsx` carry the class (departments, all-tab main church, regional oversight, coverage, church leadership, main church card, regional, family groups, home cells). The 4 title-only heads and the 3 heads in other views stay unchanged. A later `div` child in a stacked head centers its contents.
2. Decide whether the stacked head title should also center (UI-5) or stay left-aligned. **DONE — decided to keep the title left-aligned** (see UI-5). No CSS change.
3. Consider raising `.btn.sm` height to 40px on phones for head actions only, or keep app-wide consistency. **DONE in 1.28.158** — head actions only at first: on phones (≤640px) `.org-section-head .btn.sm { min-height: 40px; }`. **Superseded by Next #3 (`1.28.161`)**: all `.btn.sm` on phones are now 40px, so the head-only rule was removed. Full 44px was not chosen because it would leave the 40px normal buttons smaller than the small ones.

### P3 — Release loop for every change

1. Run `npx tsc --noEmit`, `node --check public/app.js`, `npx vitest run`.
2. Run `node scripts/asset-version.mjs` and commit the derived `ASSET_V` together with `APP_VERSION` bump.
3. Commit + push to `main` → GitHub Actions deploy.
4. Poll `https://www.mmgoodnewshr.online/healthz` for the new version.
5. Curl the live CSS with the new `styles.css?v=...` and confirm the changed rule is present.

---

## 4. Progress Record

| Date | Version | Work | Files | Checks | Deploy | Notes |
|---|---|---|---|---|---|---|
| 2027-01-01 | `1.28.154` | P1-1: Escape (and backdrop / ×) while the discard confirm is open now cancels the confirm, keeps the form open for editing, and returns focus to the field that had focus before the confirm opened. Added helper `closeDiscardConfirm()`. | `public/app.js` | `tsc` 0; `node --check public/app.js` 0; `asset-version.test.ts` + `asset-links.test.ts` 6/6 | commit `c309ce8`; branch pushed; PR #1 opened to `main` — live deploy starts after the PR is merged | Not verified in a real browser (same tool limits as UI-1) |
| 2027-01-01 | `1.28.154` | P1-3: confirm box gets `role="alert"`. | `public/app.js` | same as above | same as above | Screen reader not tested directly |
| 2027-01-01 | `1.28.175` | Network-failure handling for modal saves: both fetch paths used to fall back to `form.submit()`, which navigated away and could lose the typed values. They now re-enable the Save button, keep the values in place, and show a `Network error. Please try again.` message (`role="alert"`) so the user can retry. | `public/app.js` | `tsc` 0; `node --check public/app.js` 0; `asset-version.test.ts` + `asset-links.test.ts` 6/6 | commit on branch `freebuff/a2271234a1cbcf7612a30090`, pushed; live deploy starts after the merge | `ASSET_V` → `20270101-18f268ff` |
| 2027-01-01 | `1.28.172` | Members list Position column: a member with four roles showed four stacked chips and made the row very tall. `roleBadges` in `members.tsx` now shows the first 2 chips as before and folds the rest into one `+N` chip (`span.badge.position.position-more`) whose `title` and `aria-label` name the hidden positions. The same helper feeds the inline chips under the name at ≤1180px, so those fold too. Local check (1366×768): member with 4 positions shows `Second Leader`, `State Secretary`, `+2` (title `Department Secretary, Church Secretary`), row height 80px (next to 53px single-line rows); clicking a chip still opens the position modal and closing it without edits asks nothing; `+2` is a span and does not navigate. At 1024×768 the inline chips show 2 chips + `+2`. | `src/views/members.tsx` | `tsc` 0; `node --check public/app.js` 0; `asset-version.test.ts` + `asset-links.test.ts` 6/6; local browser check + screenshots at 1366×768 and 1024×768 | commit on branch `freebuff/a2271234a1cbcf7612a30090`, pushed; live deploy starts after the merge | Live is still `1.28.166`; ASSET_V unchanged (view-only change) |
| 2027-01-01 | `1.28.171` | A modal save that failed and re-rendered the form with an error lost the dirty mark (submit clears it), so closing the reopened form did not ask. New `markFormsDirty()` marks every form in the modal body when an error reply replaces the body: called after `setModalHtml(doc)` in both error paths, the ajax settings forms (`data-modal-ajax`, e.g. department edit) and the fetch edit forms (member / household / pastor). Opening a modal fresh is still not dirty. Local browser check (768×1024): Member edit with both names cleared → submit returns "The form has errors: Name is required (Myanmar or English).", typed values kept, form `data-dirty="1"`, × shows the discard prompt (first child, `role="alert"`, fully visible, no bar overlap, focus Cancel), Cancel keeps it open and dirty `1`, Discard closes; Department edit with a spaces-only name → submit returns "Enter a department name." in `.modal-error`, form `data-dirty="1"`, × shows the prompt, Cancel then Discard closes; a fresh Member edit has no dirty mark and closes without a prompt. Local preview POSTs needed an origin rewrite (preview host vs `127.0.0.1:3002`) in the test harness only. Nothing was saved. | `public/app.js` | `tsc` 0; `node --check public/app.js` 0; `asset-version.test.ts` + `asset-links.test.ts` 6/6; local browser check at 768×1024 (both error paths + fresh-open control) | commit on branch `freebuff/a2271234a1cbcf7612a30090`, pushed; live deploy starts after the merge | Live is still `1.28.166` |
| 2027-01-01 | `1.28.170` | Header actions unified: Members list, Member detail, Reports, Department detail (and Household detail, which used `.actions hh-page-actions`) now use the single `page-head-actions` class; inline `style="margin:0"` removed. Old CSS override for `.page-head .actions` deleted (compact size, Delete colours, phone width/flex, primary order, col-chooser position, hh width). Those rules now target `.page-head-actions` only. Phone header buttons get a 40px touch height (`.page-head-actions .btn { min-height: 40px; }` at ≤640px); desktop keeps 34px. Local check: desktop 1366×768 Members / Member detail / Reports / Department detail all have `.page-head-actions` (no `.page-head .actions`), buttons 34px, same padding/font, aligned with h1 top, col-chooser menu right-aligned inside viewport; phone 390×844 same pages full-width row (358px) with 40px buttons and `+ New member` first on Members; `/organization/positions` phone row wraps at 40px with no horizontal overflow. Household detail has no row in the local DB, so its markup was checked by `tsc` only. | `src/views/members.tsx`, `src/views/reports.tsx`, `src/views/departments.tsx`, `src/views/households.tsx`, `src/styles.ts` | `tsc` 0; `node --check public/app.js` 0; `asset-version.test.ts` + `asset-links.test.ts` 6/6; local browser check at 1366×768 and 390×844 | commit on branch `freebuff/a2271234a1cbcf7612a30090`, pushed; live deploy starts after the merge | Live is still `1.28.166` |
| 2027-01-01 | `1.28.169` | Tablet Member edit could not scroll: `.modal-card` capped its height with `min(88dvh, 940px)` only, and the phone / sheet / position caps also used `dvh` with no fallback. On a tablet browser that does not know `dvh` (iPadOS before 15.4, Chrome before 108) the cap is dropped: the card grows to the full 2124px form, the modal body is no longer a scroller (clientH = scrollH), the page under it is locked, and the top of the form is above the screen. Reproduced at 768×1024 with the `dvh` declarations removed: card 2193px (top -585, bottom 1609), max-height `none`, body not scrollable. Fix: a `vh` fallback declaration now comes before every `dvh` one (`.modal-card`, phone `.modal-card`, `.has-position`, `.modal-card.sheet` desktop / phone / short window, nav menu, auth page). Re-test with the same simulation: card 901px (61–963), body 832 clientH vs 2124 scrollH, touch drag scrolled 225px; modern Chrome at 768×1024 and the `dvh` rules are unchanged. | `src/styles.ts` | `tsc` 0; `node --check public/app.js` 0; `asset-version.test.ts` + `asset-links.test.ts` 6/6; local browser check at 768×1024 with a no-`dvh` CSS simulation (before/after) + touch drag | commit on branch `freebuff/a2271234a1cbcf7612a30090`, pushed; live deploy starts after the merge | Live is still `1.28.166`; not checked on a real iPad |
| 2027-01-01 | `1.28.168` | Header buttons on Members list, Member detail, Reports, Department detail and Household detail looked heavy and did not match other pages: those heads use the plain `.actions` row, so their buttons kept the 42px base size while `.page-head-actions` pages use 36px / 13.5px. The header Delete (`outline-danger`) also stood out as a loud red-bordered box beside grey secondary buttons. Fix in CSS only: `.page-head .actions` now shares the compact header size on desktop (min-height 36px, padding 7px 14px, 13.5px, gap 8px; phones keep the 42px base button and full-width row); header `.outline-danger` now uses the secondary fill and neutral border with the danger text colour, and a light red fill on hover, on both `.page-head .actions` and `.page-head-actions` (so Household, Pastor and other detail pages match). Local check at 1366×768: Members header buttons all 36px, 8px gaps, same padding/font, primary last; Member detail row all 36px with Delete neutral fill/border and red label; light and dark themes checked; phone 390×844 keeps 42px full-width buttons with primary first. | `src/styles.ts` | `tsc` 0; `node --check public/app.js` 0; `asset-version.test.ts` + `asset-links.test.ts` 6/6; local browser check + screenshots at 1366×768 and 390×844 | commit on branch `freebuff/a2271234a1cbcf7612a30090`, pushed; live deploy starts after the merge | Live is still `1.28.166`; other `.page-head-actions` pages not opened in the browser |
| 2027-01-01 | `1.28.166` (live) | Phone check (390×844) on live of the Position modal (`/members/54/position`): opened, changed `home_cell_position`, closed four ways — ×, backdrop, Esc, and 390×560 / 390×420 short viewports. Every time the prompt was the first child of the body and `role="alert"`, fully visible at the top (y 237–351 on 844, 95–209 on 560, 78–192 on 420), the top element at its centre and at both buttons was inside the prompt, and it did not overlap the sticky Save bar (bar 621–680 / 479–538 / 356–415; overlap 0px; both buttons clickable above the bar). Focus on Cancel. Cancel kept the form open and dirty `1` with the changed value; Esc then Esc cancelled; Esc then Discard closed the modal. The short Position form does not scroll at these heights (scrollHeight = clientHeight), so the scrolled case was not exercised here. Nothing was saved. No bug found, no code change. | none (plan only) | browser checks on live | live deploy verified | Live `1.28.166` |
| 2027-01-01 | `1.28.167` | Fresh-eyes review of the modal dirty prompt: the discard prompt built its own DOM in `requestClose` with the same parts as the existing `confirmBox` helper. `requestClose` now calls `confirmBox` (new optional `yesAttr` argument, `data-confirm-yes` by default) and only adds `data-discard-confirm`, `role="alert"` and the top placement. The inline paragraph and button-row spacing moved from JS into CSS (`.modal-confirm p`, `.modal-confirm .actions`). No behaviour change. Local browser check at 390×844: member edit discard prompt at y 132–225 (body 110–502, bar 433), `p` margin 4px, `.actions` margin 14px, focus Cancel, Cancel/Esc/Esc/Discard correct; delete confirm modal (Cancel / Yes, delete) margins and Cancel close correct; Position edit modal delete prompt (Cancel / Delete) cancel keeps the form dirty `1`, × then shows the discard prompt at y 132–225 with no bar overlap, Discard closes. | `public/app.js`, `src/styles.ts` | `tsc` 0; `node --check public/app.js` 0; `asset-version.test.ts` + `asset-links.test.ts` 6/6; local browser check at 390×844 | commit on branch `freebuff/a2271234a1cbcf7612a30090`, pushed; live deploy starts after the merge | Live is still `1.28.166` |
| 2027-01-01 | `1.28.166` (live) | Phone check (390×844) on live of the Position form modal and 13 other edit/add modals: Position form (member 54, select changed), Position def edit (role 1, backdrop; role 27, × after a delete-confirm cancel), Department edit/add, Cluster edit, User edit, Role edit, Region edit/add, another option edit (ethnicity), and the region-assign bottom-sheet modal. Every one: a field change set the form dirty, closing showed the prompt as the first child of the body with `role="alert"`, fully visible at the top (y 90–183 up to 296–409, inside the body), the topmost element at its centre was inside the prompt, no overlap with the sticky bar, focus on Cancel. Cancel kept the form open and dirty, Esc then Esc cancelled, Esc then Discard closed the modal. On Position def 27: Delete → prompt, Cancel → dirty stayed `1`, × → discard prompt shown. Nothing was saved. No bug found, no code change. | none (plan only) | browser checks on live | live deploy verified | Live `1.28.166`; PR #4 (plan only) updated |
| 2027-01-01 | `1.28.166` (live) | PR #3 merged (`b1a9f1a`); live `/healthz` 1.28.166 at 07:40:25; assets `20270101-c1ba639b`. Live phone check (390×844) of Member, Household and Pastor edit modals: each opened, one field typed, closed (× or backdrop), and every time the prompt was the first child of the body, `role="alert"`, fully visible at the top (Member y 110–224, Household 132–225, Pastor 132–225), the topmost element at its centre was inside the prompt, no overlap with the Save bar (top 764 / 433 / 436), focus on Cancel. Cancel kept the form open and dirty with the typed value; Esc showed the prompt again; Esc cancelled; Esc then Discard closed the modal. Nothing was saved. | none (plan only) | browser checks on live | live deploy verified | Live `1.28.165` → `1.28.166` |
| 2027-01-01 | `1.28.166` | Phone edit-modal check (live Member edit at 390×844) found a real bug: after clicking ×, the discard prompt was not visible (at body scroll end it sat at y -1351..-1242, off-screen; at scroll top the sticky Save bar covered it, top element at its center was `.actions.form-actions-sticky`). Cause: long modal forms shrink (`min-height: 0`) and overflow, so a prompt after the form sits at a mid-scroll position. Fix: the prompt is now the first child of `.modal-body` (above the form) and the body scrolls to top; CSS `.modal-body > .modal-confirm` is a top banner (border below, 12px gaps). Local re-test on Member edit: prompt visible at y 132–225 inside body 110–502, topmost element at its center is inside the prompt, no overlap with the Save bar (433–502), focus on Cancel; Cancel keeps the form open and dirty, Esc then Esc cancels, Esc then Discard closes. | `public/app.js`, `src/styles.ts` | `tsc` 0; `node --check public/app.js` 0; `asset-version.test.ts` + `asset-links.test.ts` 6/6; local browser check on Member edit at 390×844 | commit on branch `freebuff/a2271234a1cbcf7612a30090`, pushed; PR #3 opened — live deploy starts after merge | Household and Pastor edit modals to test on live after deploy |
| 2027-01-01 | `1.28.165` (live) | PR #1 merged by the user (`a05bcea`). Live check after deploy: `/healthz` 1.28.165, assets `20270101-ffdd6851`, new CSS/JS rules present, old `:has` org-head rule gone. Browser checks on live: org regional heads stacked, sheet modal `sheet` class, 9 `assign-row--dot` rows, Position modal `has-position`, discard prompt `role="alert"` + scroll to end + Save bar clear of the prompt, Escape cancels the prompt and keeps the edit, Discard closes without saving. | none (plan only) | none needed | live deploy verified | Live `1.28.153` → `1.28.165` |
| 2027-01-01 | `1.28.165` | Next #4 review: `has-position` is now set on the modal card only (`setModalHtml`); the body class, its two JS lines and the `.modal-body.has-position` selector are gone; CSS uses `.modal-card.has-position .modal-body`. Local render check (position modal, sheet modal, region-assign rows) and live check done — see section 6. | `public/app.js`, `src/styles.ts` | `tsc` 0; `node --check public/app.js` 0; `asset-version.test.ts` + `asset-links.test.ts` 6/6; browser checks on the local dev server (see section 6) | commit on branch `freebuff/a2271234a1cbcf7612a30090`, pushed to PR #1; live deploy starts after the PR is merged | Live is still `1.28.153`; PR #1 open and clean |
| 2027-01-01 | `1.28.164` | Next #4: `:has()` audit. 7 of 18 rules moved to classes or plain selectors: position sheet (`.modal-card.has-position`, `.modal-body.has-position` set in `setModalHtml`), bottom-sheet modal (`.modal.sheet` set in `openModal`), assign-dot radio hide (`.assign-row--dot` in `org-region-assign.tsx`), checked dot colour (`input:checked + .assign-dot`). 11 state or spacing rules stay (see the audit list in section 6). | `src/styles.ts`, `public/app.js`, `src/views/org-region-assign.tsx` | `tsc` 0; `node --check public/app.js` 0; `asset-version.test.ts` + `asset-links.test.ts` 6/6 | commit on branch `freebuff/a2271234a1cbcf7612a30090`, pushed to PR #1; live deploy starts after the PR is merged | Not checked in a real old browser; sheet and position dialog not viewed in a browser |
| 2027-01-01 | `1.28.163` | PR #1 second review: removed two redundant `discardReturnFocus = null` resets (closeModal and setModalHtml; closeDiscardConfirm already clears it and the next prompt overwrites it). Merged the wrapped-action rule in `styles.ts` into the `.org-section-actions` selector so the flex declarations exist once. No behavior change expected. | `public/app.js`, `src/styles.ts` | `tsc` 0; `node --check public/app.js` 0; `asset-version.test.ts` + `asset-links.test.ts` 6/6 | commit on branch `freebuff/a2271234a1cbcf7612a30090`, pushed to PR #1; live deploy starts after the PR is merged | Not verified in a real browser |
| 2027-01-01 | `1.28.162` | Edit-modal delete confirm: a `form[data-confirm]` submit is not a save, so the delegated submit handler now leaves its dirty mark alone. Cancelling the delete prompt keeps the edit form dirty and closing still asks. Confirming the delete clears the modal's dirty marks first, so the leave prompt does not ask a second time. | `public/app.js` | `tsc` 0; `node --check public/app.js` 0; `asset-version.test.ts` + `asset-links.test.ts` 6/6 | commit on branch `freebuff/a2271234a1cbcf7612a30090`, pushed to PR #1; live deploy starts after the PR is merged | Not verified in a real browser |
| 2027-01-01 | `1.28.161` | Next #3: on phones (≤640px) every `.btn.sm` is now 40px (rows, toolbars, head actions), matching the normal phone button. The head-only rule from 1.28.158 was removed. `.region-holder-row .btn.sm` and `.dept-pos-form .btn.sm` stay 32px as compact inline controls. | `src/styles.ts` | `tsc` 0; `asset-version.test.ts` + `asset-links.test.ts` 6/6 | commit on branch `freebuff/a2271234a1cbcf7612a30090`, pushed to PR #1; live deploy starts after the PR is merged | Not checked on a real phone; table rows may be slightly taller |
| 2027-01-01 | `1.28.160` | Next #2: the discard confirm and the `beforeunload` prompt now cover every form in a modal dialog, not only the Position form. One delegated `input` / `change` listener on the modal body marks the form dirty; a delegated `submit` clears the mark. The removed per-form binding (and `data-dirty-bound`) is gone; the unused `data-position-form` attribute is removed. | `public/app.js`, `src/views/members.tsx` | `tsc` 0; `node --check public/app.js` 0; `asset-version.test.ts` + `asset-links.test.ts` 6/6 | commit on branch `freebuff/a2271234a1cbcf7612a30090`, pushed to PR #1; live deploy starts after the PR is merged | Not verified in a real browser; edit modal prompts not clicked through |
| 2027-01-01 | `1.28.159` | PR #1 review: removed the `discardArmed` flag. The discard prompt in the body is the only "armed" mark, so the flag and its four resets were duplicate state. No behavior change expected: the prompt is added only on a close request with a dirty form, and removed by Cancel, Discard, close or re-render. | `public/app.js` | `tsc` 0; `node --check public/app.js` 0; `asset-version.test.ts` + `asset-links.test.ts` 6/6 | commit on branch `freebuff/a2271234a1cbcf7612a30090`, pushed to PR #1; live deploy starts after the PR is merged | Behavior not re-tested in a browser |
| 2027-01-01 | `1.28.158` | P2-3: on phones (≤640px) the org section head action buttons (`.btn.sm`) now have a 40px minimum height, equal to the normal phone button; other small buttons stay 34px. | `src/styles.ts` | `tsc` 0; `asset-version.test.ts` + `asset-links.test.ts` 6/6 | commit on branch `freebuff/a2271234a1cbcf7612a30090`, pushed to PR #1; live deploy starts after the PR is merged | Not verified on a real phone |
| 2027-01-01 | (no code change; on the `1.28.157` branch) | P2-2: decided the stacked head title stays left-aligned. The centered action row under it stays as requested. Reason: the hint line is a full sentence, other headings in the app are left-aligned, and only the buttons were asked to center. | `docs/org-ui-ux-plan.md` | no code change, no checks needed | commit on branch `freebuff/a2271234a1cbcf7612a30090`, pushed to PR #1 | Decision only; not reviewed in a real browser |
| 2027-01-01 | `1.28.157` | P2-1: stacked org section heads now use the explicit class `org-section-head--stack` instead of `:has()`. CSS rules moved to the class; a later `div` child (a wrapped action) centers too. | `src/styles.ts`, `src/views/organization.tsx` | `tsc` 0; `node --check public/app.js` 0; `asset-version.test.ts` + `asset-links.test.ts` 6/6 | commit on branch `freebuff/a2271234a1cbcf7612a30090`, pushed to PR #1; live deploy starts after the PR is merged | Not verified in a real browser or on an old browser; HTML not re-rendered locally this pass |
| 2027-01-01 | `1.28.156` | P1-4: while the position form has unsaved edits, refreshing or closing the tab now triggers the browser's own leave-site prompt. Save (submit) or Discard clears the dirty mark, so neither prompts. | `public/app.js` | `tsc` 0; `node --check public/app.js` 0; `asset-version.test.ts` + `asset-links.test.ts` 6/6 | commit on branch `freebuff/a2271234a1cbcf7612a30090`, pushed to PR #1; live deploy starts after the PR is merged | Not verified in a real browser |
| 2027-01-01 | `1.28.155` | P1-2: when the discard confirm opens, the modal body scrolls to its end so the prompt shows in full below the sticky Save bar; focus on Cancel no longer scrolls the body back. The prompt gets 14px bottom padding. | `public/app.js`, `src/styles.ts` | `tsc` 0; `node --check public/app.js` 0; `asset-version.test.ts` + `asset-links.test.ts` 6/6 | commit on branch `freebuff/a2271234a1cbcf7612a30090`, pushed to PR #1; live deploy starts after the PR is merged | Not verified in a real browser at a short viewport |

## 5. Check Log

| Date | Action | Result |
|---|---|---|
| 2027-01-01 | Deep check: git sync, live healthz, live assets, tsc, app.js syntax, asset digest, vitest, local render parse (6 tabs), guard code review, UI/UX CSS review | All automated checks pass; live `1.28.153`; 15 heads mapped (10 stacked, 5 title-only); findings recorded above |
| 2027-01-01 | P1-1 + P1-3 fix; `APP_VERSION` → `1.28.154`, `ASSET_V` → `20270101-f6764ad1`; commit `c309ce8`; branch `freebuff/a2271234a1cbcf7612a30090` pushed; PR #1 opened to `main` | tsc 0; app.js syntax 0; asset tests 6/6; PR #1 open, live still `1.28.153` until merge |
| 2027-01-01 | P1-2 fix; `APP_VERSION` → `1.28.155`, `ASSET_V` → `20270101-ac7c7aca`; commit on the same branch, pushed to PR #1 | tsc 0; app.js syntax 0; asset tests 6/6; PR #1 still open, live still `1.28.153` |
| 2027-01-01 | P1-4 fix; `APP_VERSION` → `1.28.156`, `ASSET_V` → `20270101-acee6005`; commit on the same branch, pushed to PR #1 | tsc 0; app.js syntax 0; asset tests 6/6; PR #1 still open, live still `1.28.153` |
| 2027-01-01 | P2-1 fix; `APP_VERSION` → `1.28.157`, `ASSET_V` → `20270101-56704890`; commit on the same branch, pushed to PR #1 | tsc 0; app.js syntax 0; asset tests 6/6; PR #1 still open, live still `1.28.153` |
| 2027-01-01 | P2-2 decision: stacked head title stays left-aligned; plan updated only | No code change; PR #1 still open, live still `1.28.153` |
| 2027-01-01 | P2-3 fix; `APP_VERSION` → `1.28.158`, `ASSET_V` → `20270101-ebe0bd13`; commit on the same branch, pushed to PR #1 | tsc 0; asset tests 6/6; PR #1 still open, live still `1.28.153` |
| 2027-01-01 | PR #1 review: dropped the duplicate `discardArmed` flag in `public/app.js`; `APP_VERSION` → `1.28.159`, `ASSET_V` → `20270101-07ce4bf0`; commit on the same branch, pushed to PR #1 | tsc 0; app.js syntax 0; asset tests 6/6; PR #1 still open, live still `1.28.153` |
| 2027-01-01 | Live 1.28.166 check (390×844): Member edit (member 54, × close), Household edit (household 16, backdrop close), Pastor edit (pastor 7, × close) — text typed in one field, prompt shown, Cancel/Esc/Esc/Discard; nothing saved | All three pass; live `1.28.166` |
| 2027-01-01 | Network-failure handling for modal saves (`1.28.175`); `APP_VERSION` → `1.28.175`, `ASSET_V` → `20270101-18f268ff`; both fetch paths keep values and show a retry message instead of native submit | tsc 0; app.js syntax 0; asset tests 6/6; live still `1.28.166` (pending merge) |
| 2027-01-01 | Members list Position chips fold to 2 + `+N` (`1.28.172`); `APP_VERSION` → `1.28.172` (ASSET_V unchanged, `20270101-ccdb7b7d`); local browser check at 1366×768 and 1024×768; chip opens position modal, closes without prompt when unchanged | tsc 0; app.js syntax 0; asset tests 6/6; 4 roles → 2 chips + `+2` with title/aria; row 80px; tablet inline chips 2 + `+2`; live still `1.28.166` |
| 2027-01-01 | Failed modal save dirty mark (`1.28.171`); `APP_VERSION` → `1.28.171`, `ASSET_V` → `20270101-ccdb7b7d`; local browser check at 768×1024 of Member edit error re-render, Department edit ajax error re-render and fresh-open control | tsc 0; app.js syntax 0; asset tests 6/6; failed save leaves `data-dirty="1"` and × asks; fresh open closes without prompt; nothing saved; live still `1.28.166` |
| 2027-01-01 | Header actions unified on `page-head-actions` (`1.28.170`); `APP_VERSION` → `1.28.170`, `ASSET_V` → `20270101-7cb9e8e3`; local browser check desktop + phone of Members, Member detail, Reports, Department detail and phone `/organization/positions` | tsc 0; app.js syntax 0; asset tests 6/6; no `.page-head .actions` rule or markup left; desktop 34px, phone 40px, no overflow; Household detail not in local DB; live still `1.28.166` |
| 2027-01-01 | Tablet Member edit scroll fix (`1.28.169`); `APP_VERSION` → `1.28.169`, `ASSET_V` → `20270101-0bba9a45`; local check at 768×1024: CSS with all `dvh` declarations removed (old browser) before fallback → card 2193px, body not scrollable; after fallback (only `dvh` removed) → card 901px, body scrollable, touch drag 225px | tsc 0; app.js syntax 0; asset tests 6/6; fallback confirmed, modern `dvh` path unchanged; live still `1.28.166` |
| 2027-01-01 | Header button polish (`1.28.168`); `APP_VERSION` → `1.28.168`, `ASSET_V` → `20270101-3ff50f92`; local browser check of Members list and Member detail header at 1366×768 (dark + light) and Members list at 390×844 | tsc 0; app.js syntax 0; asset tests 6/6; all header buttons 36px with 8px gap; Delete neutral border/fill + red text; phone unchanged (42px, full width, primary first); live still `1.28.166` |
| 2027-01-01 | Live 1.28.166 check (390×844): Position modal opened, select changed, closed by ×, backdrop, Esc, and at 560 / 420 heights — prompt first child, role alert, fully visible, 0px overlap with the sticky Save bar, buttons clickable, focus Cancel, Cancel/Esc/Discard correct; nothing saved | All pass; no bug found; no code change |
| 2027-01-01 | Fresh-eyes simplification (`1.28.167`): `requestClose` uses `confirmBox`; prompt spacing moved to CSS; `APP_VERSION` → `1.28.167`, `ASSET_V` → `20270101-c9c53660`; local browser check at 390×844 of member edit discard prompt, delete confirm modal, and Position edit modal delete cancel + discard prompt | tsc 0; app.js syntax 0; asset tests 6/6; browser checks pass; live still `1.28.166` |
| 2027-01-01 | Live 1.28.166 check (390×844), other modals: Position form (select changed, Esc), Position def 1 edit, Position def 27 edit (Delete → Cancel → dirty 1 → ×), Department edit/add, Cluster edit, User edit, Role edit, Region edit/add, Ethnicity edit, region-assign sheet (row tapped, Esc) — prompt first child, role alert, fully visible, top element inside prompt, bar clear, focus Cancel, Cancel/Esc/Esc/Discard; nothing saved | All pass; no bug found; no code change |
| 2027-01-01 | Phone check of edit modals: live Member edit (390×844) — changed name → × → prompt present but at scroll end rect y -1351..-1242 (not visible); at scroll top, element at prompt center was the sticky `.actions.form-actions-sticky` (prompt hidden behind the bar). Local re-test after fix: prompt first child, scrollTop 0, rect y 132–225, fully visible, top element inside prompt, bar 433–502 clear, Cancel/Esc/Esc/Discard all correct. Household and Pastor edits not testable locally (local DB has no rows) — to test on live after deploy. | Bug found and fixed in `1.28.166` |
| 2027-01-01 | PR #1 merged (`merged: true`, merge commit `a05bcea`); polled `/healthz` → `1.28.165` at 07:28:38; checked `/login` assets and live CSS/JS rules; browser-checked org heads, sheet modal, region-assign rows, Position modal, discard prompt (Esc cancel, Esc again, Discard) | All pass; live `1.28.165` |
| 2027-01-01 | Next #4 review + local/live check; `APP_VERSION` → `1.28.165`, `ASSET_V` → `20270101-ffdd6851`; commit on the same branch, pushed to PR #1 | tsc 0; app.js syntax 0; asset tests 6/6; local browser: position modal `has-position`, sheet modal `sheet`, region assign `assign-row--dot` all pass; live still `1.28.153`, old assets, PR #1 open |
| 2027-01-01 | Next #4 fix; `APP_VERSION` → `1.28.164`, `ASSET_V` → `20270101-680fe753`; commit on the same branch, pushed to PR #1 | tsc 0; app.js syntax 0; asset tests 6/6; 11 `:has()` rules remain; PR #1 still open, live still `1.28.153` |
| 2027-01-01 | Second PR #1 review: dropped two redundant focus-variable resets in `public/app.js` and merged duplicate flex rules in `src/styles.ts`; `APP_VERSION` → `1.28.163`, `ASSET_V` → `20270101-d19d5f4c`; commit on the same branch, pushed to PR #1 | tsc 0; app.js syntax 0; asset tests 6/6; PR #1 still open, live still `1.28.153` |
| 2027-01-01 | Delete-cancel dirty fix; `APP_VERSION` → `1.28.162`, `ASSET_V` → `20270101-09fe1929`; commit on the same branch, pushed to PR #1 | tsc 0; app.js syntax 0; asset tests 6/6; PR #1 still open, live still `1.28.153` |
| 2027-01-01 | Next #3 fix; `APP_VERSION` → `1.28.161`, `ASSET_V` → `20270101-4438a9ad`; commit on the same branch, pushed to PR #1 | tsc 0; asset tests 6/6; PR #1 still open, live still `1.28.153` |
| 2027-01-01 | Next #2 fix; `APP_VERSION` → `1.28.160`, `ASSET_V` → `20270101-b99f2efe`; commit on the same branch, pushed to PR #1 | tsc 0; app.js syntax 0; asset tests 6/6; PR #1 still open, live still `1.28.153` |
| 2027-01-01 | Checked PR #1 and live before starting Next #1 | PR #1 open, `mergeable: true`, head matches branch tip `08a31e9`; live `/healthz` still `1.28.153`; no merge credential in this environment (no `gh`, no token) |

## 6. Next UI/UX Priorities (after this pass)

Ordered by benefit; none of these is started unless the user asks.

| # | Priority | Why it matters | Effort | Status |
|---|---|---|---|---|
| 1 | **Merge PR #1 and do the device check** | Nothing in this pass is live yet; every fix is unseen in a real browser. Merge starts the deploy, then check 6 tabs + Position modal (Esc twice, Cancel, Discard, refresh prompt) on phone and desktop. | none (user merges), then a short manual check | In progress: PR #1 is open and mergeable; agent has no merge credential, so the user must merge it. After that: poll `/healthz` for `1.28.159`, check `/login` loads `app.js?v=20270101-07ce4bf0` and `styles.css?v=20270101-07ce4bf0`, check the live CSS/JS rules. |
| 2 | Extend the unsaved-edit guard to other modal edit forms | The discard confirm and the `beforeunload` prompt cover only the Position form (`data-position-form`). Member, Household, Pastor and similar edit modals lose edits on close without a prompt. | medium: `public/app.js` plus a marker attribute on the forms | **DONE in `1.28.160`**: the dirty mark is delegated on the modal body, so every form in a dialog is covered (position, member, household, pastor, department, cluster, user, role ...). The `data-position-form` marker is no longer read and was removed from `members.tsx`. Follow-up in `1.28.162`: a `form[data-confirm]` submit no longer clears the dirty mark, so cancelling a delete prompt keeps the warning; confirming the delete clears the marks so the leave prompt does not ask twice. Not verified in a real browser. |
| 3 | Phone touch targets app-wide | P2-3 raised only org head actions to 40px. `.btn.sm` in table/list rows is still 34px. | low: one phone CSS rule, but touches many screens | **DONE in `1.28.161`**: on phones (≤640px) `.btn.sm { min-height: 40px; }` now applies to every small button (rows, toolbars, head actions). The earlier head-only rule was removed. Two compact inline controls stay 32px on purpose: `.region-holder-row .btn.sm` and `.dept-pos-form .btn.sm`. 44px was not chosen: it would make small buttons taller than normal 40px buttons. Not checked on a real phone; table rows get slightly taller on phones. |
| 4 | Audit `:has()` rules | 20 `:has(` rules in `src/styles.ts`. Some are cosmetic; some carry real behavior (for example `.modal-card:has(.position-form)`, `.check-chip:has(input:checked)`). Older browsers (below Chrome 105) drop them. | medium: review each rule, move load-bearing ones to classes | **DONE in `1.28.164`**: all 18 rules (plus 2 comment mentions) reviewed. 7 moved to classes or plain sibling selectors (position sheet, bottom-sheet modal, assign dot radio and dot colour); 11 stay (see the audit list below). Not checked in a real old browser. |
| 5 | Real-browser visual check | This whole pass was verified by CSS, HTML parsing and tests only (UI-1). A human look on phone and desktop will find what tests cannot. | low: manual | Not started |
| 6 | Small polish | Short-viewport check of the Position modal (500–533px), `prefers-reduced-motion` on the modal animation, vacant-state `.org-section-actions` (UI-4). | low | Not started |

### Next #4 — `:has()` audit (done in `1.28.164`)

18 rules in `src/styles.ts` use `:has()` (the other 2 grep hits are comments). Moved to classes or plain selectors (7 rules):

| Old rule | New form |
|---|---|
| `.modal-card:has(.position-form)` (3 rules: max-height, head padding, head title) | `.modal-card.has-position`; `setModalHtml` toggles the class from `.position-form` |
| `.modal-body:has(> .position-form form > .actions:last-child)` | `.modal-card.has-position .modal-body` (one class on the card only; `1.28.165`) |
| `.modal:has(.modal-card.sheet)` ×2 (phone bottom sheet, short desktop window) | `.modal.sheet`; `openModal` toggles the class with the card's `sheet` class |
| `.assign-row:has(.assign-dot) input[type="radio"]` | `.assign-row--dot input[type="radio"]`; the class is on the label in `org-region-assign.tsx` |
| `.assign-row:has(input:checked) .assign-dot` | `.assign-row input:checked + .assign-dot` (the dot follows the radio) |

Kept (11 rules) — these react to input state or only soften spacing; on browsers without `:has()` the native checkbox or radio still shows the state and the page stays usable:

- `.check-chip:has(input:checked)` ×2 — selected chip colour; the tick mark still shows.
- `.dept-toggle:has(input:checked)` ×2 — same for the active toggle.
- `.assign-row:has(input:checked)` and `:has(input:focus-visible)` — chosen-row highlight and focus ring; the radio still shows the choice.
- `.modal-body:has(form > .actions:last-child)` ×2 — only removes the bottom padding under a sticky Save bar.
- `.container:has(.tbl-wrap)` ×2 — wider container on table pages; tables still scroll.
- `.report-stats:not(:has(.stat:not(.is-empty)))` — print-only: hides an empty counter row.

### Next #4 review and verification (2027-01-01, `1.28.165`)

Review:
- JS toggle and CSS selector now match one-to-one: `card.classList.toggle("has-position")` is the only toggle, and CSS uses `.modal-card.has-position` (3 rules) plus `.modal-card.has-position .modal-body { padding-bottom: 0; }`. Before this, `bodyEl` also had a `has-position` class that only one rule read; that class and its two JS lines are gone.
- `modal.classList.toggle("sheet")` matches `.modal.sheet` (2 rules); `card.classList.toggle("sheet")` still matches `.modal-card.sheet` (unchanged).
- `.assign-row--dot` is a static class in `org-region-assign.tsx`; no JS re-renders those rows.

Local render check (`npx wrangler dev --port 3002 --local`, browser on the chat preview host, admin login):
- Login note: the POST to `/login` through the preview host was refused by the app's origin check (403 "Bad request (origin)"); this is the local preview proxy, not the app. A session cookie from a local curl login was set in the browser for these checks only.
- Position modal (`/members/4/position?modal=1`): fragment has `.position-form`. Open dialog: `modal` class `modal-card md has-position`, modal element class `modal` (no `sheet`), body class `modal-body`, body padding-bottom `0px`, card max-height `527px`, head padding `5px 20px`. Pass.
- Sheet modal (`/organization/region-assign?...` opened from a `data-modal-size="sheet"` link): modal class `modal sheet`, card class `modal-card sheet`, body has no `has-position`. Pass. Opening the position modal afterwards shows the `sheet` class was removed.
- Region assign rows: local DB had no pastors, so the list was empty at first. One test pastor was added to the local DB: rows render as `label.assign-row.assign-row--dot`; the radio is 1px wide with opacity 0 (hidden by the class rule); clicking the row turns the dot from `rgb(61,80,112)` to `rgb(125,178,255)` (`input:checked + .assign-dot`). The test row was deleted and the dev server stopped after.

Live check before merge (user's logged-in browser tab + curl, 2027-01-01, 07:22):
- `/healthz` = `1.28.153`; `/login` loads `app.js?v=20261211-c2ac5f40` and `styles.css?v=20261211-c2ac5f40` (old).
- PR #1 is still open (`mergeable_state: clean`, not merged), so none of this branch is live yet.
- Live `/organization?tab=regional` in the logged-in tab: 10 section heads, **0** with `org-section-head--stack`, 18 sheet links; live CSS still has the `:has()` rules and none of `org-section-head--stack`, `has-position`, `modal.sheet`, `assign-row--dot`; live JS has no `closeDiscardConfirm`, `markFormDirty` or `has-position`. Live still matches the pre-PR behaviour.

Live check after PR #1 merge (2027-01-01, 07:28):
- PR #1: `merged: true`, `state: closed`; `main` HEAD = merge commit `a05bcea` (contains `3fa14ba`).
- `/healthz` = `1.28.165` (seen at 07:28:38); `/login` loads `styles.css?v=20270101-ffdd6851` and `app.js?v=20270101-ffdd6851`.
- Live CSS has `org-section-head--stack` (6), `has-position` (4), `modal.sheet` (2), `assign-row--dot` (1), and `.btn.sm { min-height: 40px; }` in the phone block; `org-section-head:has` is 0. Live JS has `closeDiscardConfirm`, `markFormDirty`, `has-position`; `data-position-form` is 0.
- Live browser, logged-in tab on `/organization?tab=regional`: 10 section heads, 1 with `--stack`. Sheet modal from a `data-modal-size="sheet"` link: modal class `modal sheet`, card `modal-card sheet`, 9 rows all `assign-row assign-row--dot`, radio 1px wide / opacity 0.
- Live browser on `/members/54`, Position modal: card `modal-card md has-position`, modal `modal`, body padding-bottom `0px`, card max-height `527px`, head padding `5px 20px`.
- Live discard prompt test on that modal (a change event on a select marked the form `data-dirty="1"`, then real Escape key): prompt present with `role="alert"`, focus on Cancel, body scrolled to its end, prompt at y 413–522 inside the body (bottom 522), sticky Save bar at y 350–409 (above the prompt, no overlap), prompt padding-bottom `14px`. Second Escape: prompt gone, modal still open, form still `data-dirty="1"`, focus back on the select, selected value kept. Third Escape then Discard button: modal closed, body empty. Nothing was saved (changes were discarded).

### Dropdown behaviour audit (2027-01-02, `1.28.177`)

Scope: every select and type-to-search dropdown in the project, using the
Church structure "Select church" switcher as the reference (native select,
applies immediately, keyboard friendly).

Changes:
- Reports filter (`/reports`): added `data-auto-submit="1"`, so its Author and
  Status selects apply on change like the other filter toolbars and the
  "Select church" switcher. The date fields and Filter button stay as before.
- Type-to-search pickers (`data-search-picker`, `data-head-picker`):
  pressing Enter with no highlighted row now picks the first visible match
  instead of submitting the form with an empty select. Enter is always
  prevented so an empty search cannot submit the form.
- ArrowUp with no highlighted row now moves to the last visible option
  (ArrowDown still moves to the first).

Checked and already consistent: all filter forms with selects use
`data-auto-submit`; state/region cascade resets dependent selects before the
submit; `data-search-picker`, `data-head-picker`, Administration and row menus
close on Escape/outside click; `initRegionCascade`/`initSearchPicker`/`initHeadPicker`
run again on AJAX modal content.

Browser check (2027-01-02, local `wrangler dev --port 3002 --local`, version `1.28.177`):
- Reports filter (`/reports`, admin session): selecting Status = Submitted fired
  `GET /reports?from=2026-12-27&to=2027-01-02&status=submitted` without pressing
  Filter. Pass.
- `data-search-picker` (Pastors → + New pastor modal, two test pastors
  inserted locally): typed "Beta" with no row highlighted, pressed Enter.
  Selected `Beta Pastor` (value 3), input showed the label, list closed, modal
  stayed open (no form submit). Pass.
- Same picker with no match ("zzzz") + Enter: select stayed empty, modal stayed
  open, no submit. Pass.
- Same picker, empty query + ArrowUp from no highlight: "Beta Pastor" (last
  visible option) became active. Pass.
- `data-head-picker` (Households → + New household modal): filled the first
  member label, pressed Enter. Selected `Kyaw Htike · M003` (value 3), list
  closed, modal stayed open. Pass.
- Test pastors were deleted after the checks; the local dev server was stopped.

### Reports filter `data-remember` fix (2027-01-02, `1.28.178`)

Problem: `data-remember` was on `<form class="filters reports-filter">`, but
`initFilterBoxes` reads it from `details.filter-box`. The reports panel was
therefore never remembered.

Fix: moved `data-remember` to `<details class="filter-box reports-filter-box">`
(the same place as the members filter). `data-auto-submit` stays on the form.

Browser check (local `wrangler dev --port 3002 --local`, version `1.28.178`,
admin session; the preview browser resets to 500px on reload, so desktop was
checked by overriding only the `max-width: 640px` media query in a second page):
- Mobile (500px), no saved value: panel closed on load (`open=false`). Pass.
- Mobile, click open: `open=true`, saved `"0"`; reload stays open. Pass.
- Mobile, click close: `open=false`, saved `"1"`; reload stays closed. Pass.
- Desktop media query false, no saved value: panel open on load (`open=true`). Pass.
- Desktop, close: saved `"1"`; reload stays closed. Pass.

### Button text alignment fix (2027-01-02, `1.28.179`)

Problem: the base `.btn` rule used `display: inline-block` with no text
alignment or vertical centering. An `<a class="btn">` kept the anchor default
`text-align: start` and the inline-block line box sat at the top, while a
`<button class="btn">` kept the browser default centered text. Only
`.page-head-actions .btn` had an inline-flex override, so tabs and section
actions (`+ New household`, `Manage positions`, `Manage departments`,
`Add department`, `Assign a leader`) showed text left/bottom in the box.

Fix: base `.btn` is now `display: inline-flex; align-items: center;
justify-content: center; text-align: center; vertical-align: middle;`. The
duplicate inline-flex declarations on `.page-head-actions .btn` were removed
(that rule keeps only `min-height: 34px`).

Browser check (local `wrangler dev`, version `1.28.179`):
- `/admin/households`: every visible `.btn` (including `+ New household`) has
  text-box center delta 0px horizontally and vertically; display computes to
  flex/inline-flex. Pass.
- `/organization?tab=church`: every visible `.btn` (tabs, `Manage positions`,
  `Manage departments`, etc.) has center delta 0px both axes. Pass.

### UI priorities: 320px spacing, Households hierarchy, searchable church switcher (2027-01-02, `1.28.180`)

1. Very narrow phones (≤360px): tighter header/action/tab spacing.
   - `.page-head` gap 8px / margin 12px; `.page-head-actions` gap 6px;
     header buttons padding 10px / 12.5px; view-toggle buttons 8px / 12px.
   - `.page-toolbar .tabs` gap 6px; tab buttons padding 9px / 12.5px.
   - `.hh-list-actions` gap 6px; its buttons 10px / 12.5px and view-toggle
     buttons 8px / 12px.
2. Households list row hierarchy (list view):
   - Head value is semibold; the other fact values are 80% opacity.
   - Households with 0 members get `is-empty` on the card (faded card, quiet
     outline count pill).
3. Church switcher is now a type-to-search picker using the existing
   `data-search-picker` widget: input with placeholder/no-match/clear labels
   (MM/EN/KR), native select kept for no-JS, choosing a church still
   auto-submits. Picker input styled at the old 44px switcher height.

Browser check (local `wrangler dev`, version `1.28.180`, admin session):
- `/organization?tab=church`: picker ready, select hidden, input shows
  "Hmawbi Church"; typing "In" filtered to "Insein Church"; Enter navigated to
  `/organization?tab=church&church=3` and the input/select updated. At 320px
  the input is 220×44, no document overflow.
- `/admin/households` at 320px: `.hh-list-actions` gap 6px, button 12.5px /
  10px padding, view-toggle 12px, no document overflow. List view with test
  rows: name 14.5px/700, Head value 600, other facts opacity .8, 0-member card
  has `is-empty`; no card/button spills out of the card at 320px.
- 320px tabs: `/organization` tabs gap 6px, 12.5px, no overflow;
  `/admin/options` tabs scroll horizontally inside their strip as before;
  `/members` header actions gap 6px, 12.5px, 10px padding, no overlap or
  viewport overflow.
- Test churches/families/members were removed again after the checks; local
  dev server stopped.

### 320px wrap instead of sideways scroll (2027-01-02, `1.28.181`)

At ≤360px:
- Top navigation no longer scrolls sideways; items wrap.
- `/admin/options` and other `.page-toolbar .tabs` wrap; `.position-tabs` (member position sheet and modal tabs) wrap instead of scrolling.
- `/reports` chip row wraps: `.reports-tabs` and `.reports-quick` get `flex: 0 1 auto; max-width: 100%` and wrap, quick chips use a normal pill radius and no negative margin.
- Modal sticky save bars become `position: static` at ≤360px so they cannot overlap the last fields/buttons when a translated label wraps.

Browser check (local `wrangler dev`, version `1.28.181`, 320px, MM/EN/KR):
- 28 pages × 3 languages: zero page-level horizontal scroll, zero sideways scroll on `.topbar nav` and `.page-toolbar .tabs`, zero overlapping/clipped/off-viewport controls.
- `/reports` in MM/EN/KR: chip row `scrollWidth == clientWidth` (262/262), no overlapping or clipped chips; row wraps (height 192px MM/EN, 148px KR).
- Modals (pastors, departments, clusters, positions, households, users, roles, members) × 3 languages: no overlapping/clipped/off-viewport modal buttons; `.position-tabs` no longer scrolls. Found and fixed: in the Burmese Add User modal, the sticky save bar covered the Generate button at 320px; the static bar removes the overlap.
- `tsc`, `node --check public/app.js`, asset tests 6/6 pass.

### Wrap up to 420px: 360px and 390px check (2027-01-02, `1.28.182`)

The wrap rules from `1.28.181` were limited to ≤360px. A check at 390px found that the top nav (overridden by the ≤900px rule), the `/admin/options` tab strip and the `/reports` quick-range chips still scrolled sideways. The wrap rules (top nav, `.page-toolbar .tabs`, reports chip row, `.position-tabs`, and static modal save bar) now apply up to 420px, so both 360px and 390px wrap like 320px. The ≤360px block keeps only the tighter spacing.

Check (local `wrangler dev`, version `1.28.182`, 360px and 390px, MM/EN/KR):
- 7 pages (home, members, organization, reports, admin options, pastors, admin users) × 2 widths × 3 languages: no page overflow, no sideways scroll on nav / toolbar tabs / reports chip row, no overlapping, clipped or off-viewport controls.
- 8 modal pages × 2 widths × 3 languages: `.position-tabs` wrap without scrolling; no overlapping, clipped or off-viewport modal buttons.
- 320px spot check on `/reports` and the Add User modal (3 languages) still passes.
- `tsc`, `node --check public/app.js`, asset tests 6/6 pass.

### Dashboard redesign: Needs attention strip + mobile order (2027-01-02, `1.28.183`)

- New **Needs attention** strip above the KPI row, with actionable tiles:
  - Incomplete records: distinct active members missing at least one detail (`gaps.members` added in `loadDashboard`), top missing field, links to the filtered member list.
  - Reports to review: pending reports (last 7 days); links to `/reports?status=submitted` when pending > 0.
  - Add a new member: `/members/new`, shown only with `members.create`.
  - Zero states show a green "all clear" tile instead of a link.
- Removed the old standalone Incomplete records card.
- Reordered the dashboard so mobile reads: Needs attention → KPI 2×2 → State/Region → Gender → Age groups → Recently added → Daily reports.
- Daily report counters use a fixed 3-column grid on all widths, so the third tile no longer wraps alone at 360/390px.
- `.dash-cols` no longer stretches paired cards to equal height; sparse cards keep their own height.
- Touch targets: card header links ≥36px (≥44px on ≤640px), recent member links and rank links get padding; health chip is taller.
- Removed the non-interactive `tabindex=0` from `.rank-list`.
- Small text raised to 12px: KPI percentages, rank numbers/percent, donut center label, age M/F counts, health chip.
- New i18n keys in MM/EN/KR for the attention strip.

Browser check (local `wrangler dev`, `1.28.183`, 320/360/390/768/1440px, MM/EN/KR):
- No page horizontal scroll, no card/tile overflow or clipping, no overlapping attention tiles. Attention tiles are 3 columns on desktop and 1 column on ≤760px; 52–59px tall.
- Report tiles share one row and equal width at 320/360/390px.
- Links `/members?missing=family_group&status=active`, `/members/new`, `/reports?status=submitted` all return 200.
- Checks: `tsc`, `node --check public/app.js`, i18n keys + asset tests 10/10, `test/authz.test.ts` 48/48.
- Not exercised with live data: the pending-reports > 0 tile (local data has no pending reports) and an empty-registry dashboard.

### Desktop dashboard: width cap, bento columns, clickable KPIs (2027-01-02, `1.28.184`)

Desktop (≥1181px) only; tablet/mobile layout is unchanged.
- `.container:has(.dash-head)` is capped at 1320px, overriding the wide 1480/1600px table rule so the dashboard does not stretch across a 1600px window.
- The two `.dash-cols` rows became one `.dash-bento`: State/Region + Age groups in the left column, Gender + Recently added in the right column. On ≤1180px the columns flatten (`display: contents`) and keep the original order State → Gender → Age → Recent (two rows on 901–1180px, one column ≤900px), so tablet layout is unchanged.
- KPI cards are now links when the viewer has `members.view`: Total → `/members`, Active/Moved/Inactive → `/members?status=…`. Without permission they stay plain cards, and the hover lift applies only to linked cards.
- Version `1.28.184`.

Browser check (local `wrangler dev`, 1600/1440/1366/1024/820/768/390/320px × MM/EN/KR):
- At ≥1181px: container 1320px centered; State and Age share the left column (14px gap); Gender and Recently added share the right column; no overlap, clipping or sideways scroll.
- 1024px keeps the two-row pairing; 768/390/320 keep the single-column order.
- All 4 KPIs are anchors with the expected hrefs; `/members` and the three status links return 200.
- Light theme checked at 1600/1440/1024; dark theme at 390.
- Checks: `tsc`, `node --check public/app.js`, i18n/asset/authz tests 58/58.

### Dashboard bento: DOM order now matches visual order (2027-01-02, `1.28.185`)

The desktop bento used CSS `order` below 1181px, so keyboard focus and screen readers met the cards as State → Age → Gender → Recently added while the screen showed State → Gender → Age → Recently added.

- The four bento cards are now rendered in a row-major variant (`dash-bento-rows`) and a column-grouped variant (`dash-bento-cols`).
- Phones/tablets (≤1180px) show the row-major variant: DOM, focus and visual order are State → Gender → Age → Recently added (two rows at 901–1180px, one column ≤900px), unchanged visually.
- Desktop (≥1181px) hides the row variant and shows the column variant: left column State + Age, right column Gender + Recently added, unchanged visually.
- The hidden variant uses `display: none` (out of the accessibility tree and tab order); no CSS `order`, no duplicate IDs.
- Version `1.28.185`.

Browser check (local `wrangler dev`, 1600/1440/1366/1024/820/768/390/320px × MM/EN/KR):
- Visible bento cards = 4 at every size; DOM order and focus order equal the expected order; all computed `order` values are `0`.
- Desktop rects unchanged (container 1320px, State/Age left, Gender/Recently added right); tablet rows and mobile stack unchanged; no page overflow or sideways scroll.
- Checks: `tsc`, `node --check public/app.js`, i18n/asset/authz tests 58/58.

### Dashboard desktop rows: Age + Recently added aligned, State matched to Gender (2027-01-02, `1.28.186`)

- Replaced the desktop column bento with one row-major grid again: State / Region + Male / Female on the first row, Age groups + Recently added members on the second. Age and Recently added now start on the same line.
- DOM order is State → Gender → Age → Recently added at every width, so keyboard/screen-reader order still matches the visible order (no duplicate variants, no CSS order).
- Desktop (≥1181px) stretches each row pair to one height, so State / Region matches Male / Female; the region list is vertically centred in the extra space and its footer stays at the bottom.
- Tablet (901–1180px) and mobile (≤900px) keep their previous spacing and card heights; the 1320px desktop container cap and KPI links are unchanged.
- Version `1.28.186`.

Browser check (local `wrangler dev`, 1600/1440/1366/1024/820/768/390/320px × MM/EN/KR, light theme):
- Desktop: State/Gender share top and bottom; Age/Recent share top (14px below row 1); State region list centred with about 53px above and 50px below; container 1320px.
- Tablet rects unchanged; mobile stack unchanged; 4 bento cards, no overlap, no page overflow.
- DOM and focus order = State → Gender → Age → Recent at every size.
- Checks: `tsc`, `node --check public/app.js`, i18n/asset/authz tests 58/58.

### State / Region: compact summary when only one region (2027-01-02, `1.28.187`)

- When only one region has members (`byState.length === 1`), the State / Region card shows a compact summary instead of a full-width rank bar: linked region name, share pill (e.g. 100%), member count, and a slim regional coverage bar (`1 / 15`).
- The old footer is omitted for the single-region case because the summary already carries the count and coverage.
- The compact block is vertically centred in the stretched desktop card, so the extra height next to Male / Female is used evenly; on tablet/mobile the card sizes to the summary.
- Two or more regions keep the unchanged ranked bar list with footer.
- Version `1.28.187`.

Browser check (local `wrangler dev`, 1600/1440/1366/1024/820/768/390/320px × MM/EN/KR, light theme):
- Single-region data: `.state-compact` is rendered and `.rank-list` is absent at every size; no clipping, overlap, card overflow or page overflow.
- Desktop: State card height still equals Male / Female (218px), Age/Recent tops stay aligned at 649px, container 1320px.
- Screenshots checked at 1600 (EN), 1440 (MM), 390 (EN).
- Checks: `tsc`, `node --check public/app.js`, i18n/asset/authz tests 58/58.

### State / Region: multi-region and empty-registry layout check + fixes (2027-01-02, `1.28.188`)

Checked with local test data (restored to the 4-member dataset afterwards):
- Multi-region A: 2 regions (Kachin 4, Kayah 2), total 6, coverage 2 / 15.
- Multi-region B: 7 regions, total 10, coverage 7 / 15; card lists top 5.
- Empty registry: 0 members.

Findings and fixes:
- Empty registry: the card showed "None." at the top with a large blank gap and a footer repeating "0 Members / 0 regions with members". The empty message is now wrapped in `.state-empty` and centred in the spare height; the footer is hidden when there are 0 or 1 regions (it duplicated the single-region summary too). Mobile/tablet empty card is now compact (107–111px high instead of 154px).
- Multi-region desktop: when the State list made the card taller than Male / Female, the stretched Male / Female card left its content at the top with a large blank below. `.donut-wrap { align-content: center; }` at ≥1181px now centres the donut/legend/note block vertically in the stretched card. Tablet/mobile unchanged.
- Rank bars, counts, sorting, top-5 cap and coverage footer behave correctly (bars 4:2 → 2:1; 2 / 15 and 7 / 15).

Browser check (local `wrangler dev`, 1600/1440/1366/1024/820/768/390/320px × MM/EN/KR, light theme):
- 2 regions: 2 rank rows, footer coverage 2 / 15; desktop State = Gender height 218px with list centred; Age/Recent tops equal; no clipping/overflow/overlap.
- 7 regions: 5 rank rows, footer coverage 7 / 15; desktop State = Gender height 311px, Gender content vertically centred; Age/Recent tops equal (742px); no clipping/overflow/overlap.
- 0 members: centred empty message, no footer, no rank rows; desktop State = Gender height 218px; no clipping/overflow/overlap.
- Screenshots checked: 2-region 1600/1024/390 (EN/MM), 7-region 1600/1024/390 (EN/MM), empty 1600/390 (EN/MM).
- Checks: `tsc`, `node --check public/app.js`, i18n/asset/authz tests 58/58.
