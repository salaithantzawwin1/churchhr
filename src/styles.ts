/** Single-file stylesheet served at /styles.css (no bundler needed). */

/* Geometry and rhythm are theme-independent on purpose: a card, a dialog and a
   table frame all read from the same scale, so the two themes cannot drift. */
const SHARED_VARS = `
    --radius-xs: 6px; --radius-sm: 8px; --radius: 12px; --radius-lg: 16px;
    --space-1: 4px; --space-2: 8px; --space-3: 12px; --space-4: 16px;
    --space-5: 20px; --space-6: 24px; --space-7: 32px;
    --card-pad-y: var(--space-5); --card-pad-x: var(--space-6);
    --card-gap: var(--space-5);
  `;

/* Dark palette, defined once and emitted under both the OS-preference media query
   (no-JS fallback) and the explicit [data-theme] attribute (user toggle). */
const DARK_VARS = `
    /* Surfaces step up from the page: bg → surface (cards) → surface-2 (rows,
       chips) → surface-3 (inset wells). --card stays as the card-surface alias. */
    --bg: #0d1727; --surface: #16223a; --surface-2: #1b2a45; --surface-3: #111d30;
    --card: var(--surface);
    --ink: #edf2fb; --muted: #94a3b8;
    --hairline: #22314a;
    /* Chart detail: the connector rail, the empty-slot dot and the ring around
       a node card sit on different backgrounds per theme, so they get tokens. */
    --connector: #2f4260; --vacant-dot: #fbbf24; --node-ring: rgba(255,255,255,.09);
    --line: #2a3a55; --line-strong: #3d5070; --brand: #2563eb; --brand-ink: #ffffff;
    --link: #7db2ff;
    --ok-bg: #123123; --ok-ink: #86efac; --err-bg: #3b171d; --err-ink: #fda4af;
    --warn-bg: #38280f; --warn-ink: #fcd34d;
    --male: #60a5fa; --female: #f472b6; --unknown: #94a3b8;
    --th-bg: #1b2538; --row-hover: var(--surface-2);   /* row/tab hover uses the raised surface */
    --chip-bg: #22314b; --chip-brand-bg: #1d335c;
    --chip-purple-bg: #34284f; --chip-purple-ink: #c4b5fd;
    --track: #26344d; --sep: #60708c;
    --btn2-bg: #1e2b40; --btn2-hover: #28384f;
    --field-bg: #0e1726; --count-bg: rgba(237,242,251,.13);
    --elev-1: 0 1px 2px rgba(0,0,0,.28);
    --hover-shadow: 0 10px 28px rgba(0,0,0,.32);
  `;

const LIGHT_VARS = `
    --bg: #eef2f8; --surface: #ffffff; --surface-2: #f7f9fd; --surface-3: #f1f5fa;
    --card: var(--surface);
    --ink: #182134; --muted: #64748b;
    --hairline: #e8edf5;
    --connector: #d2dbe9; --vacant-dot: #b45309; --node-ring: rgba(15,23,42,.07);
    --line: #e2e8f0; --line-strong: #cbd5e1; --brand: #2563eb; --brand-ink: #ffffff;
    --link: #1d4ed8;
    --ok-bg: #e7f6ec; --ok-ink: #14683a; --err-bg: #fdecec; --err-ink: #a11b1b;
    --warn-bg: #fff4e0; --warn-ink: #8a5300;
    --male: #2563eb; --female: #db2777; --unknown: #64748b;
    --th-bg: #f8fafc; --row-hover: var(--surface-2);
    --chip-bg: #eef2f7; --chip-brand-bg: #e8efff;
    --chip-purple-bg: #f1e9fb; --chip-purple-ink: #6d3fb4;
    --track: #eef1f6; --sep: #94a3b8;
    --btn2-bg: #eef2f7; --btn2-hover: #e2e8f0;
    --field-bg: #ffffff; --count-bg: rgba(24,33,52,.08);
    --elev-1: 0 1px 2px rgba(15,23,42,.06);
    --hover-shadow: 0 10px 26px rgba(15,23,42,.10);
  `;

export const CSS = `
:root {
  color-scheme: dark;
  ${SHARED_VARS}
  ${DARK_VARS}
}
/* The product ships dark-first; the header toggle stores an explicit light choice. */
:root[data-theme="light"] {
  color-scheme: light;
  ${LIGHT_VARS}
}
* { box-sizing: border-box; }
body {
  margin: 0; background: var(--bg); color: var(--ink);
  font-family: "Noto Sans Myanmar", "Padauk", "Myanmar Text", "Noto Sans KR", "Segoe UI", system-ui, sans-serif;
  font-size: 15px; line-height: 1.6;
}
/* Sticky rows must clear the site topbar (two rows on a phone). */
:root { --sticky-top: 64px; }
a { color: var(--link); }
/* Manual theme toggle (topbar): moon icon while light, sun while dark —
   appearance driven purely by the effective theme so no extra JS state. */
.topbar .theme-toggle {
  display: inline-flex; align-items: center; justify-content: center;
  width: 32px; height: 32px; min-height: 32px; padding: 0;
  border: 1px solid var(--line); border-radius: 999px;
  background: transparent; color: var(--ink); cursor: pointer; flex: none;
}
.topbar .theme-toggle:hover { background: var(--surface-2); }
.topbar .theme-toggle svg { width: 14px; height: 14px; display: block; }
.topbar .theme-toggle .ico-sun { display: none; }
.topbar .theme-toggle .ico-moon { display: inline-block; }
:root[data-theme="dark"] .topbar .theme-toggle .ico-sun { display: inline-block; }
:root[data-theme="dark"] .topbar .theme-toggle .ico-moon { display: none; }
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) .topbar .theme-toggle .ico-sun { display: inline-block; }
  :root:not([data-theme="light"]) .topbar .theme-toggle .ico-moon { display: none; }
}
.topbar {
  background: var(--surface); color: var(--ink);
  border-bottom: 1px solid var(--hairline);
  display: flex; flex-wrap: wrap; align-items: center; gap: 14px;
  padding: 10px 18px;
  position: sticky; top: 0; z-index: 20;
  box-shadow: var(--elev-1);
}
.topbar .brand { font-weight: 700; text-decoration: none; color: inherit; white-space: nowrap;
  display: inline-flex; align-items: center; gap: 10px; }
.topbar .brand img { width: 34px; height: 34px; border-radius: var(--radius-sm); background: #fff; padding: 3px; display: block; }
.topbar .langswitch { display: inline-flex; align-items: center; gap: 2px; font-size: 13px;
  border: 1px solid var(--line); border-radius: 999px; padding: 2px 4px; }
.topbar .langswitch a { color: var(--muted); text-decoration: none; padding: 2px 9px; border-radius: 999px; opacity: .9; }
.topbar .langswitch a:hover { opacity: 1; background: var(--surface-2); color: var(--ink); }
.topbar .langswitch a.on { background: var(--chip-brand-bg); color: var(--link); opacity: 1; font-weight: 700; }
.topbar nav { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; flex: 1; }
.topbar nav a, .topbar nav .sep {
  color: var(--ink); text-decoration: none; padding: 5px 9px; border-radius: var(--radius-xs); opacity: .82;
}
.topbar nav a:hover { background: var(--surface-2); opacity: 1; color: var(--ink); }
.topbar nav .sep { opacity: .35; padding: 5px 2px; }
/* Administration: one dropdown at every width. On narrow screens app.js keeps
   the menu in fixed coordinates so the nav's row cannot clip it. */
.nav-admin { position: relative; display: block; }
.nav-admin > summary {
  display: flex; align-items: center; gap: 6px; cursor: pointer; list-style: none;
  color: var(--ink); padding: 6px 11px; border-radius: var(--radius-sm);
  font-size: 14.5px; line-height: 1.9; opacity: .88; white-space: nowrap;
}
.nav-admin > summary::-webkit-details-marker { display: none; }
.nav-admin > summary:hover { opacity: 1; background: var(--surface-2); }
.nav-admin[open] > summary { background: var(--surface-2); opacity: 1; }
.nav-admin.active > summary { background: var(--chip-brand-bg); color: var(--link); opacity: 1; font-weight: 600; }
.nav-admin .chev { font-size: 10px; line-height: 1; transition: transform .15s ease; }
.nav-admin[open] .chev { transform: rotate(180deg); }
.nav-admin .nav-menu {
  position: absolute; top: calc(100% + 6px); right: 0; z-index: 30;
  min-width: 200px; padding: 6px; display: flex; flex-direction: column; gap: 2px;
  background: var(--card); border: 1px solid var(--line); border-radius: var(--radius);
  box-shadow: 0 14px 34px rgba(2, 8, 23, .25);
  /* Fallback cap for the wide layout without JS; app.js measures the real
     space below the trigger so the menu only scrolls when it must. */
  max-height: calc(100vh - 70px); max-height: calc(100dvh - 70px); overflow-y: auto; overscroll-behavior: contain;
}
.topbar nav .nav-menu a { color: var(--ink); opacity: 1; padding: 8px 10px; border-radius: var(--radius-sm); font-size: 14px; line-height: 1.9; text-decoration: none; }
.topbar nav .nav-menu a:hover { background: var(--chip-bg); color: var(--ink); }
.topbar nav .nav-menu a.active { background: var(--chip-brand-bg); color: var(--link); font-weight: 600; }
/* Administration menu: one column of labelled sections on a narrow screen,
   two columns on a wide one, so the long page list stays short on screen. */
.nav-menu-group { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.nav-menu-group + .nav-menu-group {
  border-top: 1px solid var(--line); margin-top: 4px; padding-top: 4px;
}
.nav-menu-label {
  padding: 6px 10px 3px;
  color: var(--muted); font-size: 10.5px; font-weight: 700;
  letter-spacing: .06em; text-transform: uppercase;
}
.nav-menu-group .nav-menu-label:first-child { padding-top: 4px; }
@media (min-width: 1181px) {
  .nav-admin .nav-menu.nav-menu-cols {
    display: grid; grid-template-columns: repeat(2, minmax(190px, max-content));
    gap: 4px 18px; min-width: 430px;
  }
  .nav-menu-cols .nav-menu-group + .nav-menu-group {
    border-top: 0; margin-top: 0; padding-top: 0;
  }
}
.topbar .who { display: flex; align-items: center; gap: 8px; font-size: 13px; }
.topbar .who form { margin: 0; }
.container { max-width: 1100px; margin: 22px auto; padding: 0 16px; }
.footer { text-align: center; color: var(--muted); font-size: 12.5px; padding: 26px 10px 34px; }
.card {
  background: var(--card); border: 1px solid var(--hairline); border-radius: var(--radius-lg);
  padding: var(--card-pad-y) var(--card-pad-x); margin-bottom: var(--card-gap);
  box-shadow: var(--elev-1);
}
.card h1, .card h2 { margin: 0 0 12px; font-size: 19px; }
.card h2 { font-size: 16px; }
.page-head { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; justify-content: space-between; margin-bottom: 14px; }
.page-head h1 { margin: 0; font-size: 21px; }
/* Toolbar: tab pills with count badges. The page's primary action lives in the
   page head (top right), keeping this row to the tabs alone. */
/* Breadcrumb above a detail title: without this it sat flush against the h1. */
.breadcrumb {
  display: flex; flex-wrap: wrap; align-items: center; gap: 2px 6px;
  margin: 0 0 12px; font-size: 12.5px; line-height: 1.6;
}
.breadcrumb a { color: var(--muted); text-decoration: none; }
.breadcrumb a:hover { color: var(--link); text-decoration: underline; }
.breadcrumb > span { color: var(--line-strong); }
.page-head .member-head { align-items: flex-start; }
.page-head .member-head h1 { margin: 0 0 3px; }
/* A long Myanmar name has no spaces to break on; it must wrap inside the head
   instead of squeezing the avatar or pushing the actions out of view. */
.page-head h1.member-title { min-width: 0; overflow-wrap: anywhere; line-height: 1.35; }
.page-head h1.member-title .member-avatar-head { flex: none; }
.page-toolbar { display: flex; flex-wrap: wrap; gap: 10px 14px; align-items: center; margin-bottom: 14px; }
.page-toolbar .tabs { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
/* The options page has many tab pills: tablets wrap them onto a second row so
   every tab stays visible, while a phone keeps one swipeable row. */
@media (max-width: 640px) {
  .page-toolbar .tabs {
    flex-wrap: nowrap; overflow-x: auto; -webkit-overflow-scrolling: touch;
    scrollbar-width: none; padding-bottom: 2px;
  }
  .page-toolbar .tabs::-webkit-scrollbar { display: none; }
  .page-toolbar .tabs .btn { flex: 0 0 auto; }
  .page-toolbar .tabs .tab-off { display: none; }
  /* Pages with only a handful of tabs ask for wrapping, so no tab sits hidden
     past the right edge of a swipeable row. */
  .page-toolbar .tabs.tabs-wrap { flex-wrap: wrap; overflow-x: visible; }
}
.page-actions { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
.page-toolbar .count {
  display: inline-block; min-width: 20px; margin-left: 6px; padding: 0 6px;
  border-radius: 999px; font-size: 11.5px; line-height: 16px; text-align: center;
  background: var(--count-bg); color: var(--ink); font-weight: 600;
}
.btn:not(.secondary) .count { background: rgba(255,255,255,.28); color: #fff; }
.field-hint { display: block; margin-top: 4px; font-size: 12.5px; line-height: 1.45; font-weight: 400; color: var(--muted); }
th.num, td.num { text-align: right; }
td.empty-state { text-align: center; padding: 30px 12px; color: var(--muted); }
td.empty-state .small { margin-top: 4px; }
.flash {
  padding: 10px 14px; border-radius: var(--radius-sm); margin-bottom: 14px;
  transition: opacity .35s ease, transform .35s ease;
}
.flash-out { opacity: 0; transform: translateY(-4px); }
@media (prefers-reduced-motion: reduce) {
  .flash, .flash-out { transition: none; transform: none; }
}
.flash.ok { background: var(--ok-bg); color: var(--ok-ink); }
.flash.err { background: var(--err-bg); color: var(--err-ink); }
.flash.warn { background: var(--warn-bg); color: var(--warn-ink); }
table { width: 100%; border-collapse: collapse; background: var(--card); }
.tbl-wrap { overflow-x: auto; border: 1px solid var(--hairline); border-radius: var(--radius-lg); background: var(--card); }
th, td { text-align: left; padding: 9px 12px; border-bottom: 1px solid var(--line); font-size: 14px; vertical-align: top; font-variant-numeric: tabular-nums; }
th { background: var(--th-bg); font-weight: 600; white-space: nowrap; }
/* Sortable list headers: the whole label is the link; arrow marks the active sort. */
th .th-sort { color: inherit; text-decoration: none; }
th .th-sort:hover { text-decoration: underline; }
th.sorted { color: var(--link); }
th .sort-ind { font-size: 11px; }
/* Wide tables (member list has 14 columns): keep short values on one line so a
   row's height is driven by the name column, not by township/status labels
   wrapping mid-syllable. Long text columns opt out via .cell-wrap. */
.list-tbl td { white-space: nowrap; }
.list-tbl td.cell-wrap { white-space: normal; }
/* Admin tables keep their Edit/Delete buttons on one line; on phones the
   self-edit note is allowed to wrap inside the pinned action column. */
.admin-tbl .row-actions { white-space: nowrap; }
/* A full name is one value: keep it on one line and let the wrapper scroll
   rather than stack the words into a column of syllables. */
.admin-tbl .cell-name { white-space: nowrap; }
tr:last-child td { border-bottom: 0; }
tbody tr:hover { background: var(--row-hover); }
.muted { color: var(--muted); }
.small { font-size: 13px; }
.btn {
  display: inline-flex; align-items: center; justify-content: center; text-align: center;
  border: 1px solid transparent; border-radius: var(--radius-sm); cursor: pointer;
  background: var(--brand); color: #fff; padding: 9px 16px; font-size: 14px;
  font-family: inherit; text-decoration: none;
  line-height: 1.35; min-height: 40px; vertical-align: middle;
}
.btn:hover { filter: brightness(1.08); }
/* Date fields (app.js): the Flowbite calendar opens under the field, so the
   native indicator would only be a second, cramped picker. */
.filters label.range-field { flex: 1 1 250px; min-width: 214px; max-width: 320px; }
.dp-today {
  display: block; margin: 6px 0 0 auto; height: 32px; min-height: 32px;
  padding: 0 11px; font-size: 12.5px; white-space: nowrap;
}
@media (max-width: 640px) {
  .dp-today { min-height: 40px; height: 40px; }
}
/* Sent forms lock their button until the response arrives (app.js). */
.btn.is-submitting { pointer-events: none; opacity: .65; }
.btn.secondary { background: var(--btn2-bg); color: var(--ink); border: 1px solid var(--line); }
.btn.secondary:hover { filter: none; background: var(--btn2-hover); }
.btn.danger { background: #b42318; }
.btn.danger:hover { filter: brightness(1.1); }
.btn:disabled { opacity: .45; cursor: not-allowed; }
.btn:disabled:hover { filter: none; }
.btn.sm { padding: 5px 10px; font-size: 13px; min-height: 0; }
.btn .dim { opacity: .78; font-weight: 400; }
.btn.full { width: 100%; text-align: center; }
:focus-visible { outline: 2px solid #7aa7e0; outline-offset: 2px; }
.topbar :focus-visible { outline-color: var(--link); }
.form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 14px 18px; }
.form-grid > .span-2 { grid-column: 1 / -1; }
.photo-field { display: flex; align-items: flex-start; gap: 16px; padding: 0 0 16px; margin: 0 0 16px; border-bottom: 1px solid var(--line); }
.photo-preview { flex: none; width: 96px; height: 96px; border-radius: 50%; overflow: hidden; display: grid; place-items: center; background: var(--chip-bg); color: var(--muted); font-size: 32px; font-weight: 700; border: 1px solid var(--line); }
.photo-preview img { width: 100%; height: 100%; object-fit: cover; display: block; }
.photo-preview img[hidden] { display: none; }
.photo-preview [data-photo-fallback] { line-height: 1; }
.photo-controls { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 6px; }
.photo-controls > .lbl { color: var(--ink); font-weight: 600; }
.photo-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.photo-pick { position: relative; overflow: hidden; cursor: pointer; }
.photo-pick input[type=file] { position: absolute; inset: 0; width: 100%; height: 100%; padding: 0; border: 0; opacity: 0; cursor: pointer; }
.photo-status { margin: 0; min-height: 17px; font-size: 12.5px; color: var(--muted); }
.photo-status.bad { color: var(--err-ink); }
.head-picker { position: relative; }
.head-picker [data-head-search], .head-picker .head-clear { display: none; }
.head-picker [data-search-input], .head-picker [data-search-clear] { display: none; }
.head-picker.is-ready [data-head-search],
.head-picker.is-ready [data-search-input] { display: block; padding-right: 34px; }
.head-picker.is-ready select[data-head-select],
.head-picker.is-ready select[data-search-select] { display: none; }
.head-picker.is-ready [data-search-clear]:not([hidden]) { display: grid; }
.head-picker .head-clear {
  position: absolute; right: 6px; top: 50%; transform: translateY(-50%);
  width: 26px; height: 26px; padding: 0; border: 0; border-radius: 50%;
  background: var(--btn2-bg); color: var(--muted); font-size: 17px; line-height: 1;
  cursor: pointer; place-items: center;
}
.head-picker.is-ready .head-clear:not([hidden]) { display: grid; }
.head-list {
  position: absolute; z-index: 40; left: 0; right: 0; top: calc(100% + 4px);
  max-height: 260px; overflow: auto; padding: 4px; background: var(--card);
  border: 1px solid var(--line-strong); border-radius: var(--radius); box-shadow: var(--hover-shadow);
}
.head-list[hidden] { display: none; }
.head-option {
  display: block; width: 100%; padding: 8px 10px; border: 0; border-radius: var(--radius-sm);
  background: transparent; color: var(--ink); font: inherit; text-align: left; cursor: pointer;
}
.head-option:hover, .head-option.active { background: var(--chip-brand-bg); }
.head-option.selected { font-weight: 600; }
.head-option[hidden] { display: none; }
.head-picker [data-head-search]::-webkit-search-cancel-button { -webkit-appearance: none; appearance: none; display: none; }
.head-empty { padding: 10px; color: var(--muted); font-size: 13px; }
.head-empty[hidden] { display: none; }
.member-avatar-head { display: inline-grid; place-items: center; width: 46px; height: 46px; margin-right: 10px; border-radius: 50%; overflow: hidden; vertical-align: middle; background: var(--chip-brand-bg); color: var(--brand); font-size: 20px; font-weight: 700; box-shadow: 0 0 0 1px var(--line); }
.member-head { display: flex; align-items: center; gap: 14px; }
.member-avatar { display: grid; place-items: center; width: 82px; height: 82px; border-radius: 50%; overflow: hidden; background: var(--chip-brand-bg); color: var(--brand); font-size: 28px; font-weight: 700; box-shadow: 0 0 0 1px var(--line); flex: 0 0 auto; }
.member-avatar img { width: 100%; height: 100%; object-fit: cover; display: block; }
.member-avatar-head img { width: 100%; height: 100%; object-fit: cover; display: block; }
.list-avatar { width: 28px; height: 28px; margin-right: 8px; border-radius: 50%; object-fit: cover; vertical-align: middle; box-shadow: 0 0 0 1px var(--line); }
@media (max-width: 560px) {
  .photo-field { flex-direction: column; align-items: center; text-align: center; }
  .photo-actions { justify-content: center; }
}
input[type=checkbox], input[type=radio] { accent-color: var(--brand); }
/* Bulk selection boxes: the native control rendered as a pale filled square on
   the dark theme, which read as "already selected". Draw an explicit empty box
   and a visible tick so the state is unambiguous at a glance. */
#bulk-check-all,
input[type=checkbox].bulk-check {
  appearance: none; -webkit-appearance: none;
  width: 18px; height: 18px; min-width: 18px; margin: 0; padding: 0;
  display: inline-grid; place-content: center; cursor: pointer;
  border: 1.5px solid var(--line-strong); border-radius: 5px;
  background: var(--card);
  transition: background .12s ease, border-color .12s ease;
}
#bulk-check-all::before,
input[type=checkbox].bulk-check::before {
  content: ""; width: 11px; height: 11px; transform: scale(0);
  transition: transform .12s ease;
  clip-path: polygon(14% 44%, 0 65%, 50% 100%, 100% 16%, 84% 0%, 45% 62%);
  background: #fff;
}
#bulk-check-all:checked,
input[type=checkbox].bulk-check:checked { background: var(--brand); border-color: var(--brand); }
#bulk-check-all:checked::before,
input[type=checkbox].bulk-check:checked::before { transform: scale(1); }
#bulk-check-all:focus-visible,
input[type=checkbox].bulk-check:focus-visible { outline: 2px solid var(--link); outline-offset: 2px; }
label.field { display: block; font-size: 13.5px; color: var(--muted); }
label.field span.lbl { display: block; margin-bottom: 4px; color: var(--ink); font-weight: 600; }
label.field .hint { font-weight: 400; color: var(--muted); }
.field { display: block; font-size: 13.5px; color: var(--muted); }
.field > label.lbl { display: block; margin-bottom: 4px; color: var(--ink); font-weight: 600; }
input[type=text], input[type=search], input[type=password], input[type=date],
input[type=email], input[type=tel], input[type=url],
input[type=number], input[type=file], select, textarea {
  width: 100%; padding: 9px 10px; border: 1px solid var(--line); border-radius: var(--radius-sm);
  font: inherit; background: var(--field-bg); color: var(--ink);
}
/* Uniform control height everywhere (forms + filters): Chromium sizes a bare
   select ~10px taller than a text input, and date inputs have their own
   intrinsic height, so fields in one .form-grid row end up uneven. A fixed
   height with vertical centering keeps inputs, selects and date pickers equal. */
input[type=text], input[type=search], input[type=password], input[type=date],
input[type=email], input[type=tel], input[type=url],
input[type=number], select {
  height: 40px; padding: 0 10px; box-sizing: border-box; vertical-align: middle;
}
input[type=file] { padding: 6px 10px; }
input[type=file]::file-selector-button {
  height: 28px; margin: 0 10px 0 0; padding: 0 10px; border: none; border-radius: var(--radius-xs);
  background: var(--btn2-bg); color: var(--ink); border: 1px solid var(--line); font: inherit; font-size: 13px;
}
input:focus, select:focus, textarea:focus { outline: 2px solid #bcd2f0; border-color: var(--brand); }
textarea { min-height: 84px; resize: vertical; }
.actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 16px; align-items: center; }
/* Button rows often wrap a button in a bare <form> (delete/confirm). A block-level
   form inherits the UA margin-bottom, which stretches the flex row and knocks the
   button out of alignment — reset it and let the button size itself. */
.actions form { display: inline-flex; margin: 0; align-items: center; }
/* In table cells, inline buttons sit on the text baseline, which tall Myanmar
   line boxes push down; top-align them so buttons in a row share one line. */
.tbl-wrap td .btn.sm { vertical-align: top; }
.filters { display: flex; flex-wrap: wrap; gap: 10px; align-items: end; margin-bottom: 14px; }
/* Uniform filter cells: grow to fill the row, capped so the last line does not
   stretch one lonely field across the full width. */
.filters label.field { flex: 1 1 170px; min-width: 150px; max-width: 300px; }
/* One fixed control height so inputs, selects and buttons on the same line
   never disagree (Chromium renders a bare select ~10px taller than an input). */
/* Kept for the filters row: same fixed height as the global form rule above. */
.filters input, .filters select { height: 40px; padding: 0 10px; }
.filters .actions { margin-left: auto; }
/* Reports: Filter sits next to the last field. Pushed to the far right it read
   as detached from the form it submits. */
.reports-filter-box .filters .actions { margin-left: 0; }
.badge { display: inline-block; padding: 2px 9px; border-radius: 999px; font-size: 12.5px; background: var(--chip-bg); }
.badge.active { background: var(--ok-bg); color: var(--ok-ink); }
.badge.moved { background: var(--warn-bg); color: var(--warn-ink); }
.badge.inactive { background: var(--err-bg); color: var(--err-ink); }
/* ---------- login: branded split card ---------- */
/* Centre the card in the space between the top bar and the footer. */
body.auth-page { min-height: 100vh; min-height: 100dvh; display: flex; flex-direction: column; }
body.auth-page .container {
  flex: 1 0 auto; width: 100%; max-width: 1100px; margin: 0 auto;
  padding: 28px 16px; display: flex; align-items: center; justify-content: center;
}
body.auth-page .footer { padding-top: 0; }
.auth-wrap { width: 100%; max-width: 940px; margin: 0 auto; }
.auth-card {
  display: grid; grid-template-columns: .92fr 1.08fr; background: var(--card);
  border: 1px solid var(--line); border-radius: 20px; overflow: hidden;
  box-shadow: 0 24px 60px rgba(16, 40, 74, .16);
}
/* Brand panel: compact logo row, one short welcome line and a quiet footer.
   No feature list, so nothing has to wrap inside the narrow column. */
.auth-aside {
  position: relative; overflow: hidden; color: #fff; padding: 36px 34px;
  display: flex; flex-direction: column; justify-content: space-between; gap: 26px; text-align: left;
  min-height: 470px;
  background:
    radial-gradient(circle at 18% 18%, rgba(96, 165, 250, .38), transparent 34%),
    linear-gradient(160deg, #1d4ed8 0%, #143d70 46%, #0a1f3d 100%);
}
.auth-aside::before {
  content: ""; position: absolute; inset: 0; pointer-events: none;
  background:
    radial-gradient(circle at 82% 8%, rgba(255,255,255,.14), transparent 40%),
    repeating-linear-gradient(115deg, rgba(255,255,255,.05) 0 1px, transparent 1px 22px),
    linear-gradient(rgba(255,255,255,.035) 1px, transparent 1px) 0 0 / 100% 52px;
  mask-image: linear-gradient(to bottom, #000 0%, rgba(0,0,0,.35) 70%, transparent 100%);
}
.auth-aside::after {
  content: ""; position: absolute; right: -110px; bottom: -130px; width: 320px; height: 320px;
  border-radius: 50%; background: rgba(255,255,255,.055); pointer-events: none;
  box-shadow: 0 0 0 42px rgba(255,255,255,.022), 0 0 0 92px rgba(255,255,255,.014);
}
.auth-brand { position: relative; z-index: 1; display: flex; align-items: center; gap: 16px; min-width: 0; }
.auth-brand-text { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.auth-brand-name {
  font-size: 15px; font-weight: 700; letter-spacing: -.005em; line-height: 1.35;
  color: #fff;
}
.auth-brand-sub {
  color: rgba(219, 234, 254, .78); font-size: 10.5px; font-weight: 600;
  letter-spacing: .11em; line-height: 1.4; text-transform: uppercase;
}
.auth-mark {
  width: 148px; height: 148px; border-radius: 32px; background: #fff; padding: 11px; flex: none;
  object-fit: contain;
  box-shadow: 0 18px 38px rgba(2, 8, 23, .38), 0 0 0 7px rgba(255,255,255,.09);
}
.auth-welcome { position: relative; z-index: 1; margin: auto 0; }
.auth-eyebrow {
  display: inline-flex; align-items: center; gap: 8px; margin-bottom: 12px;
  color: rgba(191, 219, 254, .92); font-size: 10.5px; font-weight: 700;
  letter-spacing: .16em; text-transform: uppercase;
}
.auth-eyebrow::before {
  content: ""; width: 22px; height: 2px; border-radius: 2px; background: #93c5fd;
}
.auth-aside h1 { margin: 0; font-size: 32px; line-height: 1.2; letter-spacing: -.02em; }
.auth-lead { margin: 12px 0 0; max-width: 310px; color: rgba(226, 239, 255, .8); font-size: 14.5px; line-height: 1.7; }
.auth-aside-foot {
  position: relative; z-index: 1; margin: 0; padding-top: 16px;
  border-top: 1px solid rgba(255,255,255,.16);
  color: rgba(219, 234, 254, .62); font-size: 11.5px; letter-spacing: .05em;
}
/* Myanmar glyphs need extra leading in the brand column. */
html[lang="my"] .auth-aside h1 { line-height: 1.7; }
html[lang="my"] .auth-lead { line-height: 1.9; }
html[lang="my"] .auth-brand-name { line-height: 1.6; }
.auth-main { padding: 42px 40px 36px; display: flex; flex-direction: column; justify-content: center; }
.auth-main h2 { margin: 0 0 4px; font-size: 24px; letter-spacing: -.015em; }
.auth-sub { margin: 0 0 20px; line-height: 1.5; }
.auth-main form { margin-top: 2px; }
.auth-main .actions { margin-top: 18px; }
/* Password visibility toggle: the button sits inside the field, so the input
   keeps its normal width and focus ring; only the right padding grows. */
.pw-wrap { position: relative; display: block; }
.pw-wrap input { padding-right: 44px; }
.pw-toggle {
  position: absolute; right: 5px; top: 50%; transform: translateY(-50%);
  width: 32px; height: 32px; padding: 0; border: 0; border-radius: var(--radius-sm);
  background: transparent; color: var(--muted); cursor: pointer;
  display: inline-flex; align-items: center; justify-content: center;
}
.pw-toggle:hover { background: var(--chip-bg); color: var(--ink); }
/* An admin password field next to its Generate button; the button drops below
   the field on a phone so neither is squeezed. */
.pw-row { display: flex; align-items: flex-start; gap: 8px; }
.pw-row .pw-wrap { flex: 1 1 auto; min-width: 0; }
.pw-row .btn { flex: none; white-space: nowrap; }
@media (max-width: 480px) {
  .pw-row { flex-wrap: wrap; }
  .pw-row .btn { width: 100%; }
}
.pw-toggle svg { width: 17px; height: 17px; display: block; }
.pw-toggle .ico-eye-off { display: none; }
.pw-toggle[aria-pressed="true"] .ico-eye { display: none; }
.pw-toggle[aria-pressed="true"] .ico-eye-off { display: block; }
.caps-hint {
  display: block; margin-top: 6px; padding: 5px 9px; border-radius: var(--radius-sm);
  background: var(--warn-bg); color: var(--warn-ink); font-size: 12px; font-weight: 600;
}
.caps-hint[hidden] { display: none; }
.auth-secure { display: flex; align-items: center; justify-content: center; text-align: center; gap: 6px; margin: 18px 0 0; font-size: 12px; color: var(--muted); }
.auth-remember {
  display: flex; align-items: flex-start; gap: 9px; margin: 16px 0 0;
  font-size: 13px; cursor: pointer;
}
.auth-remember input { width: auto; margin: 2px 0 0; flex: none; }
.auth-remember-text { display: flex; flex-direction: column; gap: 1px; line-height: 1.45; }
.auth-remember-text small { color: var(--muted); font-size: 11.5px; }
.auth-remember-note { margin: 6px 0 0; }
.auth-secure svg { width: 13px; height: 13px; flex: none; }
.auth-card + * { margin-top: 18px; }
@media (max-width: 820px) {
  body.auth-page .container { padding: 16px 12px; }
  .auth-card { grid-template-columns: 1fr; }
  /* Phones get a centred brand hero: logo, name, a quiet line and the welcome
     copy as one block, instead of a left-aligned strip beside the form. */
  .auth-aside { padding: 22px 20px 24px; gap: 16px; min-height: 0; }
  .auth-aside h1 { font-size: 23px; }
  .auth-main { padding: 22px 20px 24px; }
  .auth-main h2 { font-size: 22px; }
  .auth-sub { margin-bottom: 16px; font-size: 13px; }
  /* Touch-friendly fields: 46px tall and 16px text also stops iOS from
     zooming the page when the username field receives focus. */
  .auth-main input[type=text], .auth-main input[type=password] {
    height: 46px; padding: 0 12px; font-size: 16px;
  }
  .auth-main .pw-wrap input { padding-right: 46px; }
  .auth-main label.field span.lbl,
  .auth-main .field > label.lbl { margin-bottom: 6px; font-size: 12.5px; }
  .auth-main form .field { margin-top: 14px; }
  .auth-main .auth-remember { margin-top: 16px; }
  .auth-main .actions { margin-top: 16px; }
  .auth-main .actions .btn { min-height: 48px; font-size: 15px; }
  .auth-secure { margin-top: 16px; }
  .auth-mark { width: 96px; height: 96px; border-radius: 23px; padding: 8px; }
  .auth-brand { flex-direction: column; align-items: center; text-align: center; gap: 9px; }
  .auth-brand-text { align-items: center; gap: 2px; }
  .auth-brand-name { display: block; font-size: 13.5px; line-height: 1.4; }
  .auth-brand-sub { font-size: 9.5px; letter-spacing: .1em; }
  .auth-welcome { text-align: center; }
  .auth-eyebrow { justify-content: center; margin-bottom: 8px; font-size: 9.5px; letter-spacing: .13em; }
  .auth-eyebrow::after { content: ""; width: 22px; height: 2px; border-radius: 2px; background: #93c5fd; }
  .auth-aside-foot { display: none; }
  .auth-lead { max-width: 300px; margin: 7px auto 0; font-size: 13px; }
}
@media (max-width: 420px) {
  .auth-main { padding: 20px 18px 22px; }
  .auth-main h2 { font-size: 20.5px; }
  .auth-aside { padding: 18px; }
  .auth-mark { width: 88px; height: 88px; border-radius: 21px; padding: 7px; }
  .auth-card { border-radius: var(--radius-lg); }
}
/* ---------- dashboard / KPI stat cards ---------- */
.stat-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(158px, 1fr)); gap: var(--space-3); }
/* ---------- member list column chooser ---------- */
.col-chooser { position: relative; display: inline-block; margin-bottom: 10px; }
.col-chooser summary { list-style: none; }
.col-chooser summary::-webkit-details-marker { display: none; }
.col-menu {
  position: absolute; z-index: 40; top: calc(100% + 6px); left: 0; min-width: 330px;
  background: var(--card); border: 1px solid var(--line); border-radius: var(--radius);
  padding: 10px 14px; display: grid; grid-template-columns: repeat(2, minmax(140px, 1fr));
  gap: 6px 16px; box-shadow: var(--hover-shadow);
}
.col-menu label { display: flex; align-items: center; gap: 7px; font-size: 13.5px; color: var(--ink); white-space: nowrap; cursor: pointer; }
.col-menu input { width: auto; }
.stat {
  background: var(--card); border: 1px solid var(--hairline); border-radius: var(--radius-lg);
  padding: var(--space-5) var(--space-6); display: flex; flex-direction: column; gap: var(--space-2);
}
.stat:hover { border-color: var(--line-strong); box-shadow: var(--hover-shadow); }
@media (prefers-reduced-motion: no-preference) {
  .stat { transition: border-color .15s ease, box-shadow .15s ease, transform .15s ease; }
  .stat:hover { transform: translateY(-2px); }
}
.stat .n { font-size: 27px; font-weight: 700; line-height: 1.15; letter-spacing: -.02em; font-variant-numeric: tabular-nums; }
.stat .n .sep { color: var(--sep); font-weight: 400; padding: 0 2px; }
.stat .t { color: var(--muted); font-size: 13px; line-height: 1.45; }
.stat .t .rng { font-size: 12px; opacity: .85; }
.stat .sub { display: flex; flex-wrap: wrap; gap: 4px 8px; font-size: 12.5px; color: var(--muted); font-variant-numeric: tabular-nums; }
.stat .ico { width: 30px; height: 30px; border-radius: var(--radius-sm); flex: none; display: inline-flex; align-items: center; justify-content: center; background: var(--chip-bg); color: var(--link); }
.stat .ico svg { width: 16px; height: 16px; }
.stat .ico.brand { background: var(--chip-brand-bg); color: var(--link); }
.stat .ico.ok { background: var(--ok-bg); color: var(--ok-ink); }
.stat .ico.warn { background: var(--warn-bg); color: var(--warn-ink); }
.stat .ico.err { background: var(--err-bg); color: var(--err-ink); }
.stat .ico.purple { background: var(--chip-purple-bg); color: var(--chip-purple-ink); }
/* male/female proportion bar (gender + age-group cards) */
.splitbar { display: flex; height: 6px; border-radius: 999px; overflow: hidden; background: var(--track); }
.splitbar .m { background: var(--male); }
.splitbar .f { background: var(--female); }
.gm { color: var(--male); }
.gf { color: var(--female); }
/* state/region count bars (dashboard table) */
.hbar-track { height: 8px; background: var(--track); border-radius: 999px; overflow: hidden; }
.hbar { height: 100%; border-radius: 999px; background: var(--link); }
th.bar-col { width: 42%; }
.matrix td, .matrix th { text-align: center; }
.matrix td:first-child, .matrix th:first-child { text-align: left; }
.err-list { color: var(--err-ink); margin: 6px 0; padding-left: 18px; }
/* ---------- modals ---------- */
/* Read out by screen readers, but not given a line of its own. */
.sr-only {
  position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
  overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0;
}
.modal { position: fixed; inset: 0; z-index: 60; display: flex; align-items: center; justify-content: center; padding: 22px; }
.modal[hidden] { display: none; }
.modal-backdrop { position: absolute; inset: 0; background: rgba(15,23,42,.55); }
/* max-height has a vh fallback first: tablets on older iPadOS / Chrome (< 108)
   do not know dvh, and without a cap the dialog grows past the screen and its
   body never becomes a scroller. */
.modal-card { position: relative; background: var(--card); border-radius: var(--radius-lg); width: min(720px, 100%); max-height: min(88vh, 940px); max-height: min(88dvh, 940px); display: flex; flex-direction: column; box-shadow: 0 24px 70px rgba(2,8,23,.35); }
.modal-card.sm { width: min(440px, 100%); }
.modal-card.md { width: min(620px, 100%); }
.modal-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 15px 20px; border-bottom: 1px solid var(--line); }
.modal-head h3 { margin: 0; font-size: 17px; }
.modal-x { background: none; border: 0; font-size: 24px; line-height: 1; cursor: pointer; color: var(--muted); border-radius: var(--radius-sm); font-family: inherit;
  /* A real hit area for thumbs: the × glyph stays the same size. */
  display: grid; place-items: center; min-width: 40px; min-height: 40px; padding: 0; }
.modal-x:hover { background: var(--chip-bg); color: var(--ink); }
.modal-body { padding: 18px 20px; overflow-y: auto; display: flex; flex-direction: column; }
.modal-body .card { margin-bottom: 14px; }
/* Modal forms share one rhythm: fields stack with a steady gap, section
   headings group related choices, and the submit bar sticks to the bottom. */
/* A flex column's children keep a content-sized minimum by default, which
   kept this form taller than the dialog and pushed its inner lists under the
   pinned action bar. Allowing the form to shrink lets a scrollable list
   such as the assign dialog's candidate list take the space that is left. */
.modal-body form { display: flex; flex-direction: column; gap: 14px; flex: 1 1 auto; min-height: 0; }
.modal-body form .form-grid { gap: 14px 16px; }
.modal-body form > .actions { margin-top: 0; }
.modal-body form > .actions:last-child {
  position: sticky; bottom: -18px; z-index: 1; margin-top: auto;
  margin-left: -20px; margin-right: -20px; margin-bottom: -18px; padding: 12px 20px 16px;
  background: var(--card); border-top: 1px solid var(--line);
  justify-content: flex-end;
}
/* Cancel sits left of the primary action in the sticky bar. */
.modal-body form > .actions:last-child .btn.secondary { order: -1; }
/* Delete on the left, Save on the right, in one footer row. */
.modal-body form > .actions.modal-actions-split { justify-content: space-between; }
.form-section { margin: 0; padding: 0; border: 0; min-width: 0; }
.form-section + .form-section { margin-top: 2px; }
.form-section legend {
  padding: 0; margin-bottom: 8px; font-size: 13.5px;
  font-weight: 600; color: var(--ink);
}
/* Pastor profile editor: a compact portrait strip above grouped fieldsets, so
   the long profile reads as three short sections instead of one flat column. */
.pastor-photo-field { padding-bottom: 14px; margin-bottom: 0; }
.pastor-photo-field .photo-preview { width: 80px; height: 80px; font-size: 26px; }
.pastor-photo-field .hint { max-width: 52ch; font-size: 12.5px; }
.pastor-section { padding-top: 14px; border-top: 1px dashed var(--line); }
.pastor-section:first-of-type { padding-top: 0; border-top: 0; }
.pastor-section legend {
  display: flex; align-items: center; width: 100%; padding: 0;
  margin-bottom: 10px; font-size: 11.5px; font-weight: 700;
  letter-spacing: .06em; text-transform: uppercase; color: var(--muted);
}
.pastor-section legend::after {
  content: ""; flex: 1; height: 1px; margin-left: 10px; background: var(--line);
}
.req { color: var(--err-ink); }
.check-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(158px, 1fr)); gap: 8px; }
.check-chip {
  display: flex; align-items: center; gap: 8px; min-width: 0;
  padding: 8px 10px; border: 1px solid var(--line); border-radius: var(--radius-sm);
  background: var(--field-bg); color: var(--ink); font-size: 13.5px;
  line-height: 1.45; cursor: pointer;
  transition: border-color .12s ease, background-color .12s ease;
}
.check-chip:hover { border-color: var(--line-strong); background: var(--btn2-hover); }
.check-chip:has(input:checked) { border-color: var(--brand); background: var(--chip-brand-bg); }
/* Chips the account form hides when their state is out of scope. */
.check-chip[hidden] { display: none; }
.hint[hidden] { display: none; }
.check-chip input { accent-color: var(--brand); margin: 0; flex: none; }
.check-chip span { overflow-wrap: anywhere; }
.check-chip-all { margin-bottom: 8px; }

@media (prefers-reduced-motion: no-preference) {
  .modal-card { animation: modalIn .16s ease-out; }
  @keyframes modalIn { from { transform: translateY(10px); opacity: .55; } }
}
/* ---------- responsive: small laptop / tablet (≤900px) ---------- */
@media (max-width: 900px) {
  :root { --sticky-top: 112px; }
  .topbar { padding: 8px 12px; gap: 8px 10px; }
  .topbar .brand { font-size: 14.5px; min-width: 0; }
  .topbar .brand-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
  .topbar .brand img { width: 28px; height: 28px; flex: none; }
  .topbar nav { order: 3; flex-basis: 100%; flex-wrap: nowrap; overflow-x: auto; -webkit-overflow-scrolling: touch;
    scrollbar-width: none; }
  .topbar nav::-webkit-scrollbar { display: none; }
  .topbar nav a, .topbar nav .sep { white-space: nowrap; }
  .container { margin: 16px auto; }
  .form-grid { grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); }
}
/* ---------- responsive: large desktop (≥1200px) ---------- */
@media (min-width: 1200px) {
  /* 1600px so the 14-column member list fits without horizontal scrolling.
     Breakpoint lowered from 1400px: common 1366px laptops were stuck with the
     1100px container and wide dead margins either side of the table. Cells
     tighten a little so all columns fit inside a 1366px viewport. */
  /* Use the whole desktop width: only a small gutter stays beside the
     content, so wide panels and 14-column tables fit without dead margins. */
  .container {
    max-width: none;
    padding-left: clamp(20px, 2.4vw, 56px);
    padding-right: clamp(20px, 2.4vw, 56px);
  }
  .list-tbl th, .list-tbl td { padding: 8px 5px; font-size: 13px; }
  .list-tbl td:nth-child(2) { max-width: 210px; overflow: hidden; text-overflow: ellipsis; }
  /* Long double-word headers wrap instead of widening the whole table. */
  .list-tbl th[data-col="sector"] { max-width: 100px; }
  .list-tbl th[data-col="sector"] .th-sort { white-space: normal; }
}
/* ---------- responsive: phones (≤640px) ---------- */
@media (max-width: 640px) {
  body { font-size: 14px; }
  .container { margin-top: 12px; padding: 0 10px; }
  .card { padding: 14px; border-radius: var(--radius-sm); }
  .page-head h1 { font-size: 18px; }
  .page-head-actions { width: 100%; margin: 0; }
  .page-head-actions .btn { flex: 1 1 auto; text-align: center; }
  .page-actions { width: 100%; }
  .page-actions .btn { flex: 1 1 auto; text-align: center; }
  .filters { gap: 8px; }
  .filters label.field { flex: 1 1 46%; min-width: 0; max-width: none; }
  .filters .actions { width: 100%; margin-top: 2px; }
  .filters .actions .btn { flex: 1; }
  th, td { padding: 8px 10px; font-size: 13px; }
  table.list-tbl { min-width: 760px; }
  .tbl-wrap { -webkit-overflow-scrolling: touch; }
  /* Keep cell content on one line inside the horizontal scroller — wrapping a
     name one syllable per line is unreadable. Scoped to the member list: on
     admin tables (users, roles) nowrap made long descriptions and permission
     badges push the action buttons far off-screen. */
  .list-tbl td:not(.empty-state) { white-space: nowrap; }
  .list-tbl td.cell-wrap { white-space: normal; }
  .list-tbl td:nth-child(2) { min-width: 130px; }
  /* Admin tables (users, roles) keep compact rows and pin their action
     column to the right, so Edit/Delete is reachable without a long swipe. */
  .admin-tbl th, .admin-tbl td { white-space: nowrap; }
  .admin-tbl th:last-child, .admin-tbl td:last-child {
    position: sticky; right: 0; z-index: 2; background: var(--card);
    box-shadow: -8px 0 10px -8px rgba(16,24,40,.28);
  }
  .admin-tbl thead th:last-child { background: var(--th-bg); z-index: 3; }
  .admin-tbl tbody tr:hover td:last-child { background: var(--row-hover); }
  /* A centred empty-state cell sits in the middle of a wide table, which is
     off-screen when the table scrolls; keep its message at the visible edge. */
  .tbl-wrap td.empty-state { text-align: left; }
  .form-grid { grid-template-columns: 1fr; gap: 12px; }
  .btn { min-height: 40px; }
  .actions { gap: 8px; }
  /* Modal forms on a phone: a tighter rhythm keeps a four-field option sheet
     (label, state, township, church) plus its action bar in one view instead of
     scrolling behind the sticky buttons. */
  .modal-body form { gap: 11px; }
  .modal-body form .form-grid { gap: 11px 12px; }
  .modal-body .field-hint { margin-top: 3px; font-size: 12px; }
  /* "Type — Add new" is long enough to wrap in a phone sheet; a slightly
     smaller heading keeps it on one line and gives the fields the space. */
  .modal-head h3 { font-size: 15.5px; line-height: 1.35; }
  .stat { padding: 12px 13px; gap: 6px; }
  .stat .n { font-size: 22px; }
  .stat .ico { width: 26px; height: 26px; }
  .stat .ico svg { width: 14px; height: 14px; }
  .modal { padding: 10px; align-items: center; }
  /* Content-sized sheets on phones: a short form no longer leaves a mostly
     empty full-height panel, and tall ones still scroll inside the viewport. */
  .modal-card { width: 100%; height: auto; max-height: calc(100vh - 20px); max-height: calc(100dvh - 20px); border-radius: var(--radius); }
  .modal-head { position: sticky; top: 0; background: var(--card); z-index: 2; }
  /* Keep the sheet inside the viewport even when the underlying scrollbar removal
     relayouts the page (iOS Safari body-lock quirk). */
  .modal-card { max-width: calc(100vw - 20px); }
  .topbar .theme-toggle { width: 34px; min-height: 34px; }
  .topbar .theme-toggle svg { width: 15px; height: 15px; }
}
@media (max-width: 400px) {
  .filters label.field { flex: 1 1 100%; }
}
/* Password strength meter under a password input (public/app.js fills bars). */
.pw-strength {
  display: flex; align-items: center; gap: 8px; margin-top: 6px;
}
.pw-strength .pw-bars {
  display: flex; gap: 3px; flex: 0 0 auto;
}
.pw-strength .pw-bars span {
  width: 26px; height: 5px; border-radius: 3px;
  background: var(--line, #e4e7ec); transition: background .15s ease;
}
.pw-strength.s1 .pw-bars span:nth-child(-n+1) { background: var(--err-ink, #a11b1b); }
.pw-strength.s2 .pw-bars span:nth-child(-n+2) { background: var(--warn-ink, #8a5300); }
.pw-strength.s3 .pw-bars span:nth-child(-n+3) { background: var(--ok-ink, #14683a); }
.pw-strength.s4 .pw-bars span { background: var(--ok-ink, #14683a); }
.pw-strength .pw-label {
  font-size: 12px; color: var(--muted, #667085); line-height: 1.2; min-width: 0;
}

/* ============================================================
   UI refresh — hierarchy, mobile ergonomics and dark-mode polish.
   These rules refine the base styles above; keep tokens at :root.
   ============================================================ */
/* Let native widgets (scrollbars, date pickers, checkboxes) follow the theme. */
:root { color-scheme: light; }
:root[data-theme="dark"] { color-scheme: dark; }
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) { color-scheme: dark; }
}
* { scrollbar-color: var(--line-strong) transparent; scrollbar-width: thin; }

/* Keyboard users can jump the header/nav. Hidden until focused. */
.skip-link {
  position: absolute; left: 12px; top: -60px; z-index: 100;
  background: var(--card); color: var(--ink); padding: 9px 14px;
  border-radius: var(--radius-sm); border: 1px solid var(--line-strong); font-weight: 600;
  text-decoration: none; transition: top .15s ease;
}
.skip-link:focus { top: 12px; }

/* ---------- topbar ---------- */
.topbar { padding: 9px 18px; gap: 8px 14px; }
.topbar nav { gap: 2px; }
.topbar nav a { padding: 6px 11px; border-radius: var(--radius-sm); font-size: 14.5px; line-height: 1.9; opacity: .88; }
.topbar nav a:hover { opacity: 1; background: rgba(255,255,255,.12); }
.topbar nav a.active { background: rgba(255,255,255,.2); opacity: 1; font-weight: 600; }
.topbar .who { gap: 10px; }
.topbar .who-link {
  color: var(--ink); text-decoration: none; font-weight: 600;
  padding: 4px 7px; border-radius: var(--radius-sm); max-width: 140px;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.topbar .who-link:hover { background: var(--surface-2); }
.topbar .who form .btn {
  background: var(--btn2-bg); border: 1px solid var(--line);
  color: var(--ink); min-height: 34px; padding: 5px 12px;
}
.topbar .who form .btn:hover { background: var(--btn2-hover); filter: none; }
.topbar .langswitch a { min-height: 36px; display: inline-flex; align-items: center; }
/* A phone cannot fit the theme button, three languages, the name and Sign Out
   on one line; tighten the gaps and cut the name short rather than let the
   topbar make the whole page scroll sideways. */
@media (max-width: 560px) {
  .topbar .who { gap: 6px; }
  .topbar .who-link { max-width: 88px; padding: 4px; }
  .topbar .langswitch a { padding: 0 5px; }
}
.topbar .who-link { display: inline-flex; align-items: center; min-height: 36px; }

/* Between tablet and desktop the nav needs its own row; keeping it inline
   would wrap a few items under the brand and leave an awkward gap. */
@media (max-width: 1100px) {
  /* The wordmark is most of the brand's width; dropping the text keeps the
     primary nav on the same row as the account controls, so the header stays
     one line on ~1024px laptops instead of splitting in two. */
  .topbar .brand-name { display: none; }
}
@media (max-width: 900px) {
  .topbar nav {
    order: 3; flex-basis: 100%; flex-wrap: nowrap; overflow-x: auto;
    -webkit-overflow-scrolling: touch; scrollbar-width: none;
  }
  .topbar nav::-webkit-scrollbar { display: none; }
  .topbar .who { margin-left: auto; }
}

/* ---------- page/card polish ---------- */
.page-head { margin-bottom: 16px; }
.page-head h1 { font-size: 22px; letter-spacing: -.01em; }
.page-head .count-pill {
  display: inline-block; vertical-align: middle; margin-left: 8px; padding: 1px 9px;
  border-radius: 999px; background: var(--chip-bg); color: var(--muted);
  font-size: 12.5px; font-weight: 600; letter-spacing: 0;
}
.btn:not(.secondary):not(.danger):not(.outline-danger) { box-shadow: 0 1px 2px rgba(16,24,40,.12); }
.btn.outline-danger {
  background: transparent; color: #b42318; border: 1px solid #e6b4b0;
}
.btn.outline-danger:hover { background: var(--err-bg); filter: none; }
:root[data-theme="dark"] .btn.outline-danger { color: var(--err-ink); border-color: #6b3134; }
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) .btn.outline-danger { color: var(--err-ink); border-color: #6b3134; }
}

/* ---------- collapsible filter panel (mobile) ---------- */
.filter-box { margin-bottom: 14px; }
/* Filter panel toggle. Phones fold every panel; the members list folds at every
   width too (see .members-filter-box), so the same row opens and closes the grid
   on a laptop. Panels that hide it here stay permanently open on wide screens. */
.filter-box > summary {
  display: none; align-items: center; justify-content: space-between; gap: 10px;
  list-style: none; cursor: pointer; padding: 11px 14px;
  background: var(--card); border: 1px solid var(--line); border-radius: var(--radius);
  font-weight: 600; font-size: 14px; color: var(--ink);
}
.filter-box > summary::-webkit-details-marker { display: none; }
.filter-box > summary .chev { transition: transform .15s ease; color: var(--muted); }
/* A closed panel that still narrows the list shows what is applied, so the
   badge alone is not the only clue. */
.filter-box.has-filters > summary { border-color: var(--brand); }
.filter-peek {
  display: none; margin-left: auto; min-width: 0; max-width: 58%;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  color: var(--muted); font-size: 12.5px; font-weight: 500;
}
.filter-box:not([open]) > summary .filter-peek { display: block; }
.filter-box[open] > summary { border-bottom-left-radius: 0; border-bottom-right-radius: 0; border-bottom-color: transparent; }
.filter-box[open] > summary .chev { transform: rotate(180deg); }
.filter-box > form.filters { margin-bottom: 0; }
.members-filter-box > summary { display: flex; }
.members-filter-box[open] > form.members-filter {
  border-top: 0; border-radius: 0 0 var(--radius) var(--radius);
}

/* ---------- table: scroll affordance + sticky identity ---------- */
.scroll-hint { display: none; }
@media (max-width: 1180px) {
  .topbar { padding: 8px 12px; }
  .topbar nav { padding-right: 18px; }
  .list-tbl th:first-child, .list-tbl td:first-child {
    position: sticky; left: 0; z-index: 3; background: var(--card);
  }
  .list-tbl th[data-col="name"], .list-tbl td[data-col="name"] {
    position: sticky; left: 28px; z-index: 2; background: var(--card);
    box-shadow: 8px 0 10px -8px rgba(16,24,40,.28);
  }
  .list-tbl thead th:first-child, .list-tbl thead th[data-col="name"] { background: var(--th-bg); z-index: 5; }
  .list-tbl tbody tr:hover td:first-child, .list-tbl tbody tr:hover td[data-col="name"] { background: var(--row-hover); }
  .scroll-hint {
    display: flex; align-items: center; gap: 6px; margin: 2px 0 8px;
    color: var(--muted); font-size: 12.5px;
  }
}

/* ---------- floating bulk action bar ---------- */
#bulk-bar {
  position: fixed; left: 50%; bottom: 16px; transform: translateX(-50%);
  z-index: 45; width: min(760px, calc(100% - 24px));
  padding: 12px 16px; margin: 0; border-radius: var(--radius);
  box-shadow: 0 14px 34px rgba(2,8,23,.3);
}
#bulk-bar .bulk-count { font-weight: 700; white-space: nowrap; }
#bulk-bar select { flex: 1 1 170px; min-width: 0; }
#bulk-bar .btn { flex: none; }
@media (max-width: 640px) {
  #bulk-bar { bottom: 10px; width: calc(100% - 16px); padding: 10px 12px; gap: 8px; }
  #bulk-bar select { flex: 1 1 100%; }
  #bulk-bar .btn { flex: 1 1 100%; }
  /* Every panel gets the toggle on a phone (the other rules live at the base,
     hidden on wide screens). */
  .filter-box > summary { display: flex; }
  .filter-box > form.filters { border-top-left-radius: 0; border-top-right-radius: 0; }
  .filter-box > form.filters .actions { margin-top: 4px; }
  .who-link { max-width: 70px; }
  .topbar .who form .btn { white-space: nowrap; padding: 0 10px; }
  .page-head-actions .primary-action { order: -1; }
  .dash-kpis { gap: 10px; }
  .kpi { padding: 13px 13px 12px; border-radius: var(--radius); }
  .kpi .k-num { font-size: 25px; }
  .dc-foot { font-size: 12px; }
}

/* ---------- member detail sections ---------- */
.detail-card { margin-bottom: 18px; }
.detail-card h2 { margin: 0 0 4px; }
.detail-grid {
  display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 0 24px;
}
.detail-item { padding: 10px 0; border-bottom: 1px solid var(--line); min-width: 0; }
.detail-item:last-child { border-bottom: 0; }
.detail-item .k {
  display: block; font-size: 12px; font-weight: 600; color: var(--muted);
  text-transform: uppercase; letter-spacing: .04em; margin-bottom: 2px;
}
.detail-item .v { font-size: 14.5px; overflow-wrap: anywhere; }
.detail-item .v.empty { color: var(--muted); }
/* Daily reports keep the writer's line breaks without rendering HTML. */
.report-body { white-space: pre-wrap; overflow-wrap: anywhere; line-height: 1.6; font-size: 14.5px; }
/* Edit history: one row per save, with old → new for short fields. */
.edit-hist { list-style: none; margin: 0; padding: 0; display: grid; gap: 12px; }
.edit-hist > li { border-top: 1px solid var(--line); padding-top: 10px; }
.edit-hist > li:first-child { border-top: 0; padding-top: 0; }
.edit-meta { font-size: 12.5px; color: var(--muted); margin-bottom: 6px; }
.edit-changes { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
.edit-change { display: flex; flex-wrap: wrap; gap: 6px; align-items: baseline; font-size: 14px; }
.edit-change .k { font-size: 12px; font-weight: 600; color: var(--muted); text-transform: uppercase; letter-spacing: .04em; min-width: 90px; }
.edit-old { color: var(--muted); text-decoration: line-through; overflow-wrap: anywhere; }
.edit-new { font-weight: 600; overflow-wrap: anywhere; }
.edit-arrow { color: var(--muted); }
.edit-diff { border: 1px solid var(--line); border-radius: var(--radius-sm); padding: 8px 10px; }
.edit-diff summary { cursor: pointer; font-weight: 600; font-size: 13.5px; }
.edit-pair { margin-top: 6px; }
.edit-pair .k { display: block; font-size: 11.5px; color: var(--muted); text-transform: uppercase; letter-spacing: .04em; }
.edit-pair .report-body { font-size: 13.5px; }
/* Dashboard daily-report summary: three compact counters above the state table. */
.rep-sum { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin-bottom: 12px; }
.rep-sum > div { background: var(--chip-bg); border-radius: var(--radius); padding: 10px 12px; }
.rep-sum .n { font-size: 22px; font-weight: 700; line-height: 1.15; }
.rep-sum .t { font-size: 12.5px; color: var(--muted); }
.rep-sum .ok .n { color: var(--ok-ink); }
.rep-sum .warn .n { color: var(--warn-ink); }

/* ---------- empty state ---------- */
td.empty-state { padding: 38px 16px; }
td.empty-state strong { font-size: 15px; color: var(--ink); }
td.empty-state .small { margin-top: 4px; }

/* ---------- dashboard: card layout ---------- */
.page-sub { margin: 2px 0 0; color: var(--muted); font-size: 13.5px; }
/* Deploy/schema status chip (dashboard footer now; links to /healthz). */
.health-chip {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 5px 10px; border-radius: 999px; border: 1px solid transparent;
  font-size: 12px; font-weight: 600; line-height: 1.6; white-space: nowrap;
  text-decoration: none;
}
.dash-foot { margin-top: 6px; }
.health-chip.ok { background: var(--ok-bg); color: var(--ok-ink); }
.health-chip.err { background: var(--err-bg); color: var(--err-ink); }
.health-chip:hover { filter: brightness(1.04); }
.health-chip .hc-dot { width: 7px; height: 7px; border-radius: 50%; background: currentColor; flex: none; }
.health-chip .hc-ver { font-weight: 400; opacity: .78; font-variant-numeric: tabular-nums; }

/* Needs attention: actionable tiles above the KPI row. */
.attention-strip { margin: 0 0 14px; }
.attention-title { margin: 0 0 8px; font-size: 15px; }
.attention-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 10px; }
.attention-tile {
  display: flex; align-items: center; gap: 10px; min-width: 0; min-height: 56px;
  box-sizing: border-box; padding: 11px 12px;
  border: 1px solid var(--line); border-radius: var(--radius);
  background: var(--card); color: var(--ink); text-decoration: none;
}
a.attention-tile:hover { border-color: var(--line-strong); background: var(--chip-bg); }
a.attention-tile:focus-visible { outline: 2px solid var(--brand); outline-offset: 1px; }
.attention-tile .at-ico {
  width: 32px; height: 32px; border-radius: var(--radius-sm); flex: none;
  display: inline-flex; align-items: center; justify-content: center;
  background: var(--chip-bg); color: var(--muted);
}
.attention-tile .at-ico .ico { display: inline-flex; align-items: center; justify-content: center; }
.attention-tile .at-ico svg { width: 17px; height: 17px; }
.attention-tile.warn .at-ico { background: var(--warn-bg); color: var(--warn-ink); }
.attention-tile.info .at-ico,
.attention-tile.add .at-ico { background: var(--chip-brand-bg); color: var(--link); }
.attention-tile.ok .at-ico { background: var(--ok-bg); color: var(--ok-ink); }
.attention-tile .at-body { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
.attention-tile .at-title { font-size: 13px; font-weight: 600; line-height: 1.35; }
.attention-tile .at-meta { font-size: 12px; color: var(--muted); line-height: 1.35; overflow-wrap: anywhere; }
.attention-tile .at-n { flex: none; font-size: 20px; font-weight: 700; line-height: 1; font-variant-numeric: tabular-nums; }
.attention-tile .at-arrow { flex: none; color: var(--link); font-size: 14px; }
.attention-tile.ok .at-n { color: var(--ok-ink); }
.attention-tile.warn .at-n { color: var(--warn-ink); }

/* Compact filter toolbar shared by the dashboard and the members list. Selects
   auto-submit and the active choices are echoed as removable chips below. */
.dash-head { align-items: flex-start; gap: 12px 24px; margin-bottom: 10px; }
.dash-head-title { flex: 1 1 240px; min-width: 0; }
.filter-toolbar-box { margin: 0 0 12px; }
.dash-head .filter-toolbar-box { margin: 0; flex: 0 1 auto; max-width: 100%; }
.filter-toolbar { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; margin: 0; }
.filter-toolbar select {
  /* Wide enough for the longest option label ("All departments"); at 150px it
     was clipped to "All departmen" on desktop. */
  width: 172px; max-width: 100%; height: 36px; padding: 0 28px 0 10px;
  font-size: 13.5px; border-radius: var(--radius-sm);
}
.filter-toolbar input[type="search"] {
  width: 240px; max-width: 100%; height: 36px; padding: 0 10px;
  font-size: 13.5px; border-radius: var(--radius-sm);
}
.filter-clear {
  padding: 6px 4px; font-size: 13px; color: var(--muted);
  text-decoration: none; white-space: nowrap;
}
.filter-clear:hover { color: var(--ink); text-decoration: underline; }
/* Member filters: the flex row left the last selects on a ragged second line.
   A uniform grid gives every control the same column width and a tidy edge. */
.members-filter {
  display: grid; gap: 8px; align-items: center;
  /* Search takes the first line, the eight dropdowns fill two even rows. */
  grid-template-columns: repeat(4, minmax(0, 1fr));
  padding: 12px;
  background: var(--card); border: 1px solid var(--hairline);
  border-radius: var(--radius);
}
.members-filter input, .members-filter select { width: 100%; }
/* Beats the 240px search field of the dashboard toolbar. */
/* A search field the width of the whole panel reads as a text area, so it takes
   half the row and the dropdowns fill the rest. */
.filter-toolbar.members-filter input[type="search"] { width: 100%; grid-column: span 2; }
/* One cell, so the link lands in the free slot of the last row instead of
   starting a new one and re-opening the empty band under the panel. */
.members-filter .filter-clear { grid-column: auto; justify-self: start; align-self: center; }
@media (max-width: 900px) {
  .members-filter { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .filter-toolbar.members-filter input[type="search"],
  .members-filter .filter-clear { grid-column: 1 / -1; }
}
@media (max-width: 640px) {
  .members-filter { padding: 10px; }
  .filter-box[open] > form.members-filter {
    border-top: 0; border-radius: 0 0 var(--radius) var(--radius);
  }
}
/* Myanmar labels are roughly twice as wide as Korean ones, so on a phone the
   two-column grid cuts "အားလုံး" off five of the nine dropdowns. Below 480px
   they take the full panel width instead, one control per row. */
@media (max-width: 480px) {
  html[lang="my"] .members-filter { grid-template-columns: minmax(0, 1fr); }
}
/* Table options sit with the other list actions instead of floating under the
   filters. */
.page-head-actions .col-chooser { margin: 0; }
.page-head-actions .col-menu { left: auto; right: 0; }
/* Quick ranges are a secondary shortcut, so they stay a compact row of pills
   rather than competing with the primary actions above them. */
.quick-ranges { display: flex; flex-wrap: wrap; gap: 4px; margin: 0 0 12px; }
.quick-chip {
  display: inline-flex; align-items: center; min-height: 30px; padding: 3px 11px;
  border: 1px solid var(--line); border-radius: 999px; background: var(--card);
  color: var(--muted); font-size: 12.5px; font-weight: 600; text-decoration: none;
}
.quick-chip.active { color: var(--link); }
.quick-chip:hover { border-color: var(--muted); text-decoration: none; }
.quick-chip.active { border-color: var(--link); background: var(--accent-soft, #e8f0fb); color: var(--link); }
/* Reports: scope tabs and quick ranges sit on one joined chip row inside the
   single filter panel, so every filter choice reads as one button group. */
.reports-filter .reports-chip-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; flex: 1 1 100%; margin: 0; }
.reports-filter .reports-tabs { display: flex; flex-wrap: wrap; gap: 0; align-items: center; margin: 0; }
.reports-filter .reports-tabs .btn { border-radius: 0; margin-left: -1px; }
.reports-filter .reports-tabs .btn:first-child { border-radius: 999px 0 0 999px; margin-left: 0; }
.reports-filter .reports-tabs .btn:last-child { border-radius: 0 999px 999px 0; }
.reports-filter .reports-quick { display: flex; flex-wrap: wrap; gap: 0; margin: 0; }
.reports-filter .reports-quick .quick-chip { border-radius: 0; margin-left: -1px; font-family: inherit; cursor: pointer; }
.reports-filter .reports-quick .quick-chip:first-child { border-radius: 999px 0 0 999px; }
.reports-filter .reports-quick .quick-chip:last-child { border-radius: 0 999px 999px 0; }
/* Away from the panel, the same chips keep their separate pill shape. */
.quick-ranges .quick-chip { border-radius: 999px; }
.reports-filter .quick-chip:focus-visible { outline: 2px solid var(--link); outline-offset: 2px; }
/* At phone width the row is wider than the panel, so it stays on one line
   and scrolls sideways instead of breaking into two lines. */
@media (max-width: 640px) {
  .reports-filter .reports-chip-row {
    flex-wrap: nowrap; overflow-x: auto; overflow-y: hidden;
    padding-bottom: 2px; scrollbar-width: thin;
  }
  .reports-filter .reports-tabs,
  .reports-filter .reports-quick { flex: none; flex-wrap: nowrap; }
  .reports-filter .reports-tabs .btn,
  .reports-filter .reports-quick .quick-chip { flex: none; white-space: nowrap; }
}
.filter-chips { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin: -2px 0 12px; }
.filter-chip {
  display: inline-flex; align-items: center; gap: 6px; padding: 3px 10px 4px;
  border: 1px solid var(--line); border-radius: 999px; background: var(--chip-bg);
  color: var(--ink); font-size: 12.5px; font-weight: 600; line-height: 1.9;
  text-decoration: none;
}
.filter-chip:hover { border-color: var(--muted); }
.filter-chip .chip-x { color: var(--muted); font-size: 15px; line-height: 1; }
.filter-chip:hover .chip-x { color: var(--err-ink); }
.filter-clear-all { margin-left: 2px; font-size: 12.5px; color: var(--muted); }
.filter-clear-all:hover { color: var(--ink); }
.filter-count {
  display: inline-flex; align-items: center; justify-content: center;
  min-width: 18px; height: 18px; margin-left: 6px; padding: 0 5px;
  border-radius: 999px; background: var(--link); color: #fff;
  font-size: 11px; font-weight: 700;
}
@media (max-width: 640px) {
  /* On phones the toolbar collapses behind the "Filters" summary. */
  .dash-head { align-items: stretch; }
  .dash-head .filter-toolbar-box { flex: 1 1 100%; }
  .filter-toolbar {
    display: grid; grid-template-columns: 1fr 1fr; gap: 8px; padding: 12px;
    background: var(--card); border: 1px solid var(--line); border-top: 0;
    border-radius: 0 0 12px 12px;
  }
  .filter-toolbar select, .filter-toolbar input[type="search"] { width: 100%; height: 40px; }
  .filter-toolbar input[type="search"] { grid-column: 1 / -1; }
  .filter-clear { grid-column: 1 / -1; text-align: left; }
}
@media (max-width: 400px) {
  /* Two columns still fit a 360px phone; one column made the panel taller than
     the list it filters. The date picker keeps a full row of its own. */
  .filter-toolbar { grid-template-columns: 1fr 1fr; }
  .filter-toolbar .dp { grid-column: 1 / -1; max-width: none; }
}
@media (max-width: 340px) {
  .filter-toolbar { grid-template-columns: 1fr; }
}
.dash-kpis { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; margin-bottom: 14px; }
.kpi {
  position: relative; overflow: hidden; background: var(--card);
  border: 1px solid var(--line); border-radius: var(--radius-lg); padding: 12px 14px 11px;
  display: flex; flex-direction: column; gap: 6px; --accent: var(--link);
}
.kpi::before { content: ""; position: absolute; inset: 0 0 auto; height: 3px; background: var(--accent); opacity: .85; }
.kpi.ok { --accent: var(--ok-ink); }
.kpi.warn { --accent: var(--warn-ink); }
.kpi.err { --accent: var(--err-ink); }
.kpi .k-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.kpi .ico {
  width: 30px; height: 30px; border-radius: var(--radius); flex: none;
  display: inline-flex; align-items: center; justify-content: center;
  background: var(--chip-bg); color: var(--accent);
}
.kpi .ico svg { width: 17px; height: 17px; }
.kpi.ok .ico { background: var(--ok-bg); }
.kpi.warn .ico { background: var(--warn-bg); }
.kpi.err .ico { background: var(--err-bg); }
.kpi .k-pct {
  font-size: 12px; font-weight: 600; color: var(--muted); white-space: nowrap;
  background: var(--chip-bg); border-radius: 999px; padding: 2px 8px;
  max-width: 60%; overflow: hidden; text-overflow: ellipsis;
}
.kpi .k-num { font-size: 25px; font-weight: 700; line-height: 1.05; letter-spacing: -.02em; font-variant-numeric: tabular-nums; }
.kpi .k-lbl { color: var(--muted); font-size: 12.5px; line-height: 1.35; }
.kpi .k-bar { height: 5px; border-radius: 999px; background: var(--track); overflow: hidden; margin-top: auto; }
.kpi .k-bar span { display: block; height: 100%; border-radius: 999px; background: var(--accent); }
/* hero (total) card: same dark surface as the rest of the dashboard,
   with the blue accent line carrying the emphasis. */
.kpi.hero {
  --accent: var(--link);
  border-color: var(--line); color: var(--ink);
  background: var(--card);
  box-shadow: 0 1px 2px rgba(2,6,18,.14);
}
.kpi.hero::before { background: var(--link); opacity: .85; }
.kpi.hero .ico { background: var(--chip-brand-bg); color: var(--link); }
.kpi.hero .k-pct { background: var(--chip-bg); color: var(--ink); font-weight: 600; }
.kpi.hero .k-lbl { color: var(--muted); }
a.kpi { color: inherit; text-decoration: none; }
a.kpi:focus-visible { outline: 2px solid var(--brand); outline-offset: 2px; }
@media (prefers-reduced-motion: no-preference) {
  .kpi { transition: border-color .15s ease, box-shadow .15s ease, transform .15s ease; }
  a.kpi:hover { transform: translateY(-2px); border-color: var(--line-strong); box-shadow: var(--hover-shadow); }
  a.kpi.hero:hover { box-shadow: var(--hover-shadow); }
}

/* Dashboard cards share one row-major grid: State + Gender on the first row,
   Age groups + Recently added on the second. DOM order matches the visible
   order at every width (no CSS order property). On desktop each row pair
   stretches to one height, so State/Region lines up with Male / Female and
   Age groups starts on the same row as Recently added. Tablet and mobile keep
   their own spacing. */
.dash-bento { display: grid; grid-template-columns: 1.55fr 1fr; gap: 14px; align-items: start; margin-bottom: 14px; }
@media (min-width: 1181px) {
  .dash-bento { align-items: stretch; }
  .dash-bento .dash-state .rank-list { flex: 1 1 auto; justify-content: center; }
  .dash-bento .dash-gender .donut-wrap { align-content: center; }
}
.dash-card { margin: 0; padding: 16px 18px; border-radius: var(--radius-lg); display: flex; flex-direction: column; min-width: 0; }
/* The reports card sits directly under the incomplete-records card, outside the
   .dash-cols grid. Without its own top margin the two borders touched and the
   section read as one panel; every other dashboard block keeps a 14px gutter. */
.dash-card.rep-card { margin: 14px 0; }
.dash-card .dc-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 12px; }
.dash-card .dc-head h2 { margin: 0; font-size: 15px; }
.dash-card .dc-head a {
  display: inline-flex; align-items: center; min-height: 36px; padding: 0 4px; margin: -8px -4px;
  font-size: 12.5px; text-decoration: none; white-space: nowrap;
}

/* No members yet: centre the short message in the card's spare height. */
.state-empty {
  flex: 1 1 auto; display: flex; align-items: center; justify-content: center;
  text-align: center; padding: 8px 0;
}
.state-empty p { margin: 0; }

/* One-region state card: a compact summary instead of a full-width bar. */
.state-compact {
  flex: 1 1 auto; min-width: 0; padding: 2px 0;
  display: flex; flex-direction: column; justify-content: center; gap: 14px;
}
.state-compact .sc-main {
  display: flex; align-items: baseline; justify-content: space-between;
  gap: 8px 14px; flex-wrap: wrap; min-width: 0;
}
.state-compact .sc-region { display: flex; align-items: baseline; gap: 10px; flex-wrap: wrap; min-width: 0; }
.state-compact .sc-name {
  font-size: 16px; font-weight: 600; line-height: 1.4;
  color: var(--ink); text-decoration: none; overflow-wrap: anywhere;
}
a.sc-name { color: var(--link); }
a.sc-name:hover { text-decoration: underline; }
a.sc-name:focus-visible { outline: 2px solid var(--brand); outline-offset: 2px; border-radius: 2px; }
.state-compact .sc-share {
  font-size: 12px; font-weight: 600; color: var(--link);
  background: var(--chip-brand-bg); border-radius: 999px; padding: 2px 8px;
  font-variant-numeric: tabular-nums;
}
.state-compact .sc-count { display: flex; align-items: baseline; gap: 6px; font-size: 12.5px; color: var(--muted); }
.state-compact .sc-count b {
  font-size: 25px; font-weight: 700; line-height: 1; color: var(--ink);
  font-variant-numeric: tabular-nums;
}
.state-compact .sc-cov { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.state-compact .sc-cov-head {
  display: flex; align-items: baseline; justify-content: space-between; gap: 10px;
  font-size: 12px; color: var(--muted);
}
.state-compact .sc-cov-head b { color: var(--ink); font-variant-numeric: tabular-nums; }
.state-compact .sc-bar { height: 6px; border-radius: 999px; background: var(--track); overflow: hidden; }
.state-compact .sc-bar span { display: block; height: 100%; border-radius: 999px; background: linear-gradient(90deg, var(--link), var(--brand)); }

/* ranked state/region list: the five busiest regions; /regions has the rest. */
.rank-list {
  list-style: none; margin: 0; padding: 0 6px 0 0; display: flex; flex-direction: column; gap: 11px;
}
.rank-list:focus-visible { outline: 2px solid var(--link); outline-offset: 4px; border-radius: var(--radius-xs); }
.dc-foot {
  display: flex; align-items: baseline; justify-content: space-between; flex-wrap: wrap;
  gap: 4px 10px; margin-top: auto; padding-top: 12px; border-top: 1px solid var(--line);
  font-size: 12.5px; color: var(--muted);
}
.dc-foot b { color: var(--ink); font-variant-numeric: tabular-nums; }
/* Regional coverage: a slim footer read-out, not a nested mini-card. */
.dc-cov { display: inline-flex; align-items: center; gap: 8px; min-width: 0; }
.dc-cov-track {
  width: 64px; height: 5px; flex: none; border-radius: 999px;
  background: var(--track); overflow: hidden;
}
.dc-cov-track > span { display: block; height: 100%; border-radius: 999px; background: var(--link); }
.dc-cov b { color: var(--ink); font-variant-numeric: tabular-nums; }

/* full state/region breakdown page */
.region-panel { padding: 16px 18px; border-radius: var(--radius-lg); }
.region-panel-head {
  display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap;
  gap: 10px 18px; margin-bottom: 14px;
}
.region-total { font-size: 13px; color: var(--muted); }
.region-total b { margin-right: 4px; font-size: 22px; color: var(--ink); font-variant-numeric: tabular-nums; }
.region-cov { display: flex; align-items: center; gap: 8px; font-size: 12.5px; color: var(--muted); }
.region-cov b { color: var(--ink); font-variant-numeric: tabular-nums; }
.region-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 10px; }
.region-tile {
  display: flex; flex-direction: column; gap: 7px; min-width: 0;
  padding: 10px 12px; border: 1px solid var(--line); border-radius: var(--radius);
  background: var(--card); color: var(--ink); text-decoration: none;
}
.region-tile:hover { border-color: var(--line-strong); background: var(--chip-bg); }
.rt-top { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
.rt-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 13.5px; font-weight: 500; }
.rt-n { flex: none; font-size: 15px; font-weight: 700; font-variant-numeric: tabular-nums; }
.rt-bar { height: 5px; border-radius: 999px; background: var(--track); overflow: hidden; }
.rt-bar span { display: block; height: 100%; border-radius: 999px; background: linear-gradient(90deg, var(--link), var(--brand)); }
.rt-pct { font-size: 11.5px; color: var(--muted); font-variant-numeric: tabular-nums; }
.region-tile.is-empty { color: var(--muted); }
.region-tile.is-empty .rt-bar { opacity: .5; }
@media (max-width: 640px) {
  .region-grid { grid-template-columns: 1fr 1fr; }
  .region-tile { padding: 9px 10px; }
}
@media (max-width: 400px) {
  .region-grid { grid-template-columns: 1fr; }
}
.rank-row { display: grid; grid-template-columns: 16px minmax(0, 1fr); gap: 10px; align-items: start; }
.rank-row .rk { color: var(--muted); font-size: 12px; line-height: 1.5; text-align: right; font-variant-numeric: tabular-nums; }
.rank-row .rn { min-width: 0; display: flex; flex-direction: column; gap: 5px; }
.rank-row .vals { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; font-size: 13.5px; }
.rank-row .vals b { font-weight: 500; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.rank-row .vals .rv { color: var(--ink); font-size: 13px; font-weight: 600; font-variant-numeric: tabular-nums; flex: none; }
.rank-row .vals .rp { color: var(--muted); font-weight: 400; font-size: 12px; }
.rank-row .vals b a { display: inline-block; padding: 5px 0; margin: -5px 0; }
.rk-bar { height: 6px; border-radius: 999px; background: var(--track); overflow: hidden; }
.rk-bar span { display: block; height: 100%; border-radius: 999px; background: linear-gradient(90deg, var(--link), var(--brand)); }

/* gender donut + legend */
/* Donut, legend and the family-group note share one row, so the height the note
   used to take as a footer strip goes to the circle instead. */
.donut-wrap { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; flex: 1 1 auto; }
.donut {
  width: 148px; height: 148px; border-radius: 50%; flex: none;
  display: grid; place-items: center; position: relative;
}
.donut::after { content: ""; position: absolute; inset: 17px; border-radius: 50%; background: var(--card); }
.donut .d-center { position: relative; z-index: 1; text-align: center; line-height: 1.2; }
.donut .d-center b { display: block; font-size: 25px; font-variant-numeric: tabular-nums; }
.donut .d-center span { font-size: 12px; color: var(--muted); }
.legend { display: flex; flex-direction: column; gap: 9px; font-size: 13px; flex: 0 1 auto; min-width: 124px; }
.legend .lg { display: grid; grid-template-columns: 9px 1fr auto auto; gap: 8px; align-items: center; }
.legend .dot { width: 9px; height: 9px; border-radius: 50%; }
.legend .dot.m { background: var(--male); }
.legend .dot.f { background: var(--female); }
.legend .dot.u { background: var(--unknown); }
.legend .lg b { font-variant-numeric: tabular-nums; }
.legend .lg-pct { color: var(--muted); font-size: 12px; font-variant-numeric: tabular-nums; min-width: 38px; text-align: right; }
.dash-note {
  display: flex; align-items: center; gap: 9px; flex: 1 1 120px; min-width: 0;
  color: inherit; text-decoration: none; border-radius: var(--radius-sm);
  /* The count is a drill-down; the whole note is the hit area. */
  padding-left: 14px; border-left: 1px solid var(--line); font-size: 12.5px; line-height: 1.35;
}
.dash-note > div { min-width: 0; }
a.dash-note:hover b, a.dash-note:focus-visible b { color: var(--link); }
a.dash-note:focus-visible { outline: 2px solid var(--brand); outline-offset: 1px; }
.dash-note .ico { width: 32px; height: 32px; border-radius: var(--radius-sm); flex: none; display: inline-flex; align-items: center; justify-content: center; background: var(--chip-purple-bg); color: var(--chip-purple-ink); }
.dash-note .ico svg { width: 16px; height: 16px; }

/* incomplete member records */
.gap-card .dc-head { flex-wrap: wrap; }
.gap-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
.gap-tile {
  display: flex; flex-direction: column; gap: 2px; padding: 9px 12px;
  border: 1px solid var(--line); border-radius: var(--radius-sm);
  color: inherit; text-decoration: none;
}
.gap-n { font-size: 20px; font-weight: 600; font-variant-numeric: tabular-nums; }
.gap-l { font-size: 12px; color: var(--muted); }
a.gap-tile:hover { border-color: var(--brand); }
a.gap-tile:hover .gap-l { color: var(--link); }
a.gap-tile:focus-visible { outline: 2px solid var(--brand); outline-offset: 1px; }
@media (max-width: 760px) {
  .gap-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

/* The 7-day reports table does not fit a phone: the number columns scrolled out
   of view behind the state name. On narrow screens each row becomes a line of
   labelled values instead of a horizontally scrolling table. */
@media (max-width: 640px) {
  .rep-tbl-wrap { border: 0; border-radius: 0; background: transparent; overflow: visible; }
  table.list-tbl.dash-rep-tbl { min-width: 0; border: 0; background: transparent; }
  .dash-rep-tbl thead { display: none; }
  .dash-rep-tbl tbody { display: block; }
  .dash-rep-tbl tr {
    /* Fixed three-up metric row: flex wrapped "Pending review" onto its own
       line at phone widths even when it would have fitted. */
    display: grid; grid-template-columns: repeat(3, minmax(0, 1fr));
    align-items: baseline; gap: 4px 10px;
    padding: 10px 2px; border-bottom: 1px solid var(--line);
  }
  .dash-rep-tbl tr:last-child { border-bottom: 0; padding-bottom: 0; }
  /* Two classes + element outrank the shared .list-tbl padding further down. */
  table.list-tbl.dash-rep-tbl td { padding: 0; border: 0; white-space: normal; font-size: 13px; vertical-align: baseline; }
  table.list-tbl.dash-rep-tbl td.dash-rep-state { grid-column: 1 / -1; font-weight: 600; }
  table.list-tbl.dash-rep-tbl td.num { display: inline-flex; align-items: baseline; gap: 6px; text-align: left; }
  table.list-tbl.dash-rep-tbl td.num::before {
    content: attr(data-label); color: var(--muted); font-size: 11.5px; font-weight: 500;
  }
}

/* age-group distribution */
.age-list { display: flex; flex-direction: column; gap: 12px; }
/* Says what the bar length means: each bar is measured against the biggest age
   group, while the two colours split that group into male/female. */
.age-scale { margin: -4px 0 12px; }
.age-row .a-top { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; font-size: 13.5px; margin-bottom: 5px; }
.age-row .a-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.age-row .a-rng { color: var(--muted); font-size: 12px; }
.age-row .a-val { font-weight: 600; font-variant-numeric: tabular-nums; flex: none; }
.age-row .a-bar { display: flex; height: 8px; border-radius: 999px; overflow: hidden; background: var(--track); }
.age-row .a-bar .m { background: var(--male); height: 100%; }
.age-row .a-bar .f { background: var(--female); height: 100%; }
.age-row .a-sub { display: flex; gap: 10px; margin-top: 4px; font-size: 12px; font-variant-numeric: tabular-nums; }
/* Dot markers tie each count to the colour it has inside the bar above. */
.age-row .a-sub .gm::before, .age-row .a-sub .gf::before {
  content: ""; display: inline-block; width: 7px; height: 7px; border-radius: 50%;
  margin-right: 4px; vertical-align: 1px;
}
.age-row .a-sub .gm::before { background: var(--male); }
.age-row .a-sub .gf::before { background: var(--female); }
/* Age group rows double as a drill-down into the member list. */
.age-row-link {
  display: block; color: inherit; text-decoration: none; padding: 5px 7px; margin: -5px -7px;
  border-radius: var(--radius-sm);
}
@media (prefers-reduced-motion: no-preference) {
  .age-row-link { transition: background .15s ease; }
}
.age-row-link:hover { background: var(--chip-bg); }
.age-row-link:hover .a-name { color: var(--link); }
.age-row-link:focus-visible { outline: 2px solid var(--brand); outline-offset: 1px; }

/* recent members list */
.recent-list { list-style: none; margin: 0; padding: 0; }
.recent-list li { display: flex; align-items: center; gap: 10px; padding: 9px 0; border-bottom: 1px solid var(--line); }
.recent-list li:last-child { border-bottom: 0; padding-bottom: 0; }
.recent-list .avatar {
  width: 32px; height: 32px; border-radius: 50%; flex: none; overflow: hidden;
  display: grid; place-items: center; font-size: 13px; font-weight: 700;
  background: var(--chip-brand-bg); color: var(--link);
}
.recent-list .avatar img, .hh-avatar img { width: 100%; height: 100%; object-fit: cover; display: block; }
.recent-list .rn {
  min-width: 0; display: flex; flex-direction: column; line-height: 1.6;
}
.recent-list .rn a, .recent-list .rn > span:first-child {
  display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  /* Myanmar stacked marks need a taller line box than Latin text or they clip. */
  line-height: 2.2;
}
.recent-list .rn a { padding: 5px 0; margin: -5px 0; }

@media (max-width: 900px) {
  .dash-bento { grid-template-columns: 1fr; }
  .donut-wrap { justify-content: center; }
}
@media (max-width: 640px) {
  .dash-members { display: none; }
  .dash-card .dc-head a { min-height: 44px; margin: -12px -4px; }
  .rep-sum { gap: 6px; }
  .rep-sum > div { padding: 8px 9px; }
  .rep-sum .n { font-size: 19px; }
  .rep-sum .t { font-size: 12px; line-height: 1.3; }
}
@media (max-width: 760px) {
  .dash-kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .attention-grid { grid-template-columns: 1fr; }
  .attention-tile { min-height: 52px; }
}
@media (max-width: 560px) {
  .kpi .k-num { font-size: 26px; }
  .donut { width: 116px; height: 116px; }
  .donut::after { inset: 14px; }
  .donut .d-center b { font-size: 20px; }
  /* A phone is too narrow for one row, so the note drops to its own line. */
  .dash-note { flex: 1 1 100%; padding: 10px 0 0; border-left: 0; border-top: 1px solid var(--line); font-size: 13px; }
}
/* ---------- phones/tablets: whole nav visible, no sideways scrolling ---------- */
@media (max-width: 1180px) {
  /* The nav gets its own full-width row (see above); let it wrap instead of
     scrolling so the Administration dropdown is never pushed out of view. */
  .topbar nav {
    flex-wrap: wrap; overflow: visible; padding-right: 0; gap: 2px;
    -webkit-mask-image: none; mask-image: none;
  }
  .topbar nav a { padding: 5px 8px; }
}
@media (max-width: 640px) {
  .nav-admin .nav-menu { min-width: 180px; }
  /* Phone nav: keep the five primary links on one row and put the admin group
     on its own clearly-labelled row below them. */
  .topbar nav { column-gap: 1px; }
  /* The "|" separators only add line breaks once the links wrap. */
  .topbar nav .sep { display: none; }
  .topbar nav a { padding: 5px 6px; font-size: 13px; line-height: 1.6; }
  /* Logo only: the language switch now has three options, so the brand text
     would push the controls past the viewport on a phone. */
  .topbar .brand-name { display: none; }
  .topbar .brand img { width: 30px; height: 30px; }
  .topbar .who { gap: 6px; margin-left: auto; }
  .topbar .langswitch { font-size: 12px; }
  .topbar .langswitch a { padding: 2px 6px; min-height: 28px; }
}
/* ---------- household member picker: search existing members ---------- */
.hh-pick-search-wrap { position: relative; }
.hh-pick-search { display: flex; gap: 8px; align-items: flex-end; }
.hh-pick-search label.field { flex: 1 1 auto; min-width: 0; margin: 0; }
.hh-pick-search .btn { flex: none; }
.hh-live-results {
  position: absolute; left: 0; right: 0; top: calc(100% + 6px); z-index: 50;
  max-height: min(62vh, 440px); overflow-y: auto; overscroll-behavior: contain;
  padding: 6px; background: var(--card); border: 1px solid var(--line-strong);
  border-radius: var(--radius); box-shadow: 0 18px 40px rgba(2, 8, 23, .2);
}
.hh-live-msg { margin: 8px 6px; }
.hh-live-results .hh-pick { margin-bottom: 8px; }
.hh-live-results .hh-pick:last-child { margin-bottom: 0; }
.hh-live-results .hh-empty.card {
  margin: 0; padding: 18px 10px; border: 0; background: transparent; box-shadow: none;
}
.hh-pick {
  display: flex; flex-wrap: wrap; gap: 10px 14px; align-items: center;
  justify-content: space-between; padding: 12px 14px; margin-bottom: 10px;
  border: 1px solid var(--line); border-radius: var(--radius); background: var(--card);
}
.hh-pick-main { flex: 1 1 230px; min-width: 0; }
.hh-pick.is-active {
  border-color: var(--brand);
  box-shadow: 0 0 0 2px var(--chip-brand-bg);
}
.hh-pick-name { font-weight: 600; }
.hh-pick-meta { color: var(--muted); font-size: 12.5px; line-height: 1.5; }
.hh-pick-actions { display: flex; gap: 8px; align-items: center; margin: 0; }
.hh-pick-actions select { min-width: 132px; }
@media (max-width: 640px) {
  .hh-pick-search { flex-wrap: wrap; }
  .hh-pick-search .btn { width: 100%; }
  .hh-pick-actions { width: 100%; }
  .hh-pick-actions select { flex: 1; min-width: 0; }
}

/* ---------- households: responsive cards, detail panels, member roster ---------- */
.back-link { display: inline-flex; align-items: center; min-height: 36px; margin: 0 0 2px; color: var(--muted); font-size: 13px; text-decoration: none; }
.back-link:hover { color: var(--link); text-decoration: underline; }
.hh-list-actions { gap: 8px; }
.hh-view-toggle {
  display: inline-flex; gap: 2px; padding: 3px;
  background: var(--card); border: 1px solid var(--line); border-radius: var(--radius-sm);
}
.hh-view-toggle button {
  display: inline-flex; align-items: center; gap: 5px; min-height: 36px;
  padding: 4px 9px; border: 0; border-radius: var(--radius-xs);
  background: transparent; color: var(--muted);
  font: inherit; font-size: 12.5px; font-weight: 600; white-space: nowrap; cursor: pointer;
}
.hh-view-toggle button:hover { color: var(--ink); background: var(--btn2-hover); }
.hh-view-toggle button[aria-pressed="true"] { color: var(--link); background: var(--chip-brand-bg); }
.hh-view-toggle svg { width: 14px; height: 14px; flex: none; }
.hh-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 14px; margin-bottom: 18px; }
/* List view reuses the card markup: a wide row with identity, facts and actions.
   The preference is stored by app.js, so no server round-trip is needed. */
.hh-grid.is-list { grid-template-columns: 1fr; gap: 9px; }
.hh-grid.is-list .hh-card {
  display: grid; grid-template-columns: minmax(170px, 1.15fr) minmax(0, 2.2fr) auto;
  align-items: center; gap: 10px 16px; padding: 10px 12px;
}
.hh-grid.is-list .hh-card-head { gap: 9px; }
.hh-grid.is-list .hh-avatar { width: 32px; height: 32px; border-radius: var(--radius-sm); }
.hh-grid.is-list .hh-avatar svg { width: 17px; height: 17px; }
.hh-grid.is-list .hh-card-title a { font-size: 14.5px; }
.hh-grid.is-list .hh-facts { grid-template-columns: repeat(auto-fit, minmax(88px, 1fr)); gap: 6px 12px; }
.hh-grid.is-list .hh-fact-label { font-size: 10.5px; }
.hh-grid.is-list .hh-fact-value {
  font-size: 12.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
/* Row hierarchy: the head is the second most important value after the
   household name; the other facts stay quieter. */
.hh-grid.is-list .hh-fact:first-child .hh-fact-value { font-weight: 600; color: var(--ink); }
.hh-grid.is-list .hh-fact:not(:first-child) .hh-fact-value { opacity: .8; }
.hh-card.is-empty { opacity: .78; }
.hh-card.is-empty .hh-count { color: var(--muted); background: transparent; box-shadow: inset 0 0 0 1px var(--line); }
.hh-grid.is-list .hh-card-actions { margin: 0; padding: 0; flex-wrap: nowrap; justify-content: flex-end; gap: 6px; }
.hh-grid.is-list .hh-card-actions .btn { flex: 0 0 auto; }
.hh-grid.is-list .hh-card-actions form { flex: 0 0 auto; }
.hh-grid.is-list .hh-card-actions form .btn { width: auto; }
@media (max-width: 1180px) {
  .hh-grid.is-list .hh-card { grid-template-columns: minmax(0, 1fr) auto; }
  .hh-grid.is-list .hh-card-head { grid-column: 1; }
  .hh-grid.is-list .hh-card-actions { grid-column: 2; grid-row: 1; align-self: center; }
  .hh-grid.is-list .hh-facts {
    grid-column: 1 / -1; padding-top: 8px; border-top: 1px dashed var(--line);
  }
}
.hh-card {
  display: flex; flex-direction: column; gap: 12px; min-width: 0; padding: 15px 16px;
  background: var(--card); border: 1px solid var(--line); border-radius: var(--radius);
  transition: border-color .15s ease, box-shadow .15s ease;
}
.hh-card:hover { border-color: var(--line-strong); box-shadow: var(--hover-shadow); }
.hh-card-head { display: flex; align-items: center; gap: 10px; min-width: 0; }
.hh-avatar {
  width: 38px; height: 38px; border-radius: var(--radius); flex: none; overflow: hidden;
  display: inline-flex; align-items: center; justify-content: center;
  background: var(--chip-brand-bg); color: var(--link); font-weight: 700;
}
.hh-avatar svg { width: 20px; height: 20px; display: block; }
.hh-avatar img { width: 100%; height: 100%; object-fit: cover; }
/* Family photo on the household detail card. Every stored photo is a 500×500
   square (the browser centre-crops before upload), so a square frame shows the
   whole picture for a portrait, a group or a landscape shot alike; contain keeps
   an unexpected shape uncropped inside the frame. */
.hh-summary { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; align-items: start; }
.hh-summary.has-photo { grid-template-columns: 216px minmax(0, 1fr); }
.hh-photo {
  display: block; width: 100%; aspect-ratio: 1 / 1; object-fit: contain;
  background: var(--chip-bg); border: 1px solid var(--line);
  border-radius: var(--radius);
}
.hh-photo-field .photo-preview { border-radius: var(--radius); }
/* Household detail → the trail for this household (who changed what, when). */
.activity-list { list-style: none; margin: 0; padding: 0; }
.activity-list li {
  display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 10px;
  padding: 8px 0; border-top: 1px dashed var(--line); font-size: 13px;
}
.activity-list li:first-child { border-top: 0; }
.activity-when { flex: none; color: var(--muted); font-size: 12px; font-variant-numeric: tabular-nums; }
.activity-what { font-weight: 600; }
.activity-summary { color: var(--muted); overflow-wrap: anywhere; }
.activity-who { margin-left: auto; color: var(--muted); font-size: 12px; }
/* A record id is a short number: give its filter less width than a search box. */
.filters label.field.audit-id-filter { flex: 0 1 130px; min-width: 110px; max-width: 150px; }

/* In a modal the picker has to earn its height: a smaller preview and no
   paragraph of guidance, since the status line still reports the result. */
.modal-body .hh-photo-field { gap: 12px; padding-bottom: 12px; margin-bottom: 12px; }
.modal-body .hh-photo-field .photo-preview { width: 68px; height: 68px; font-size: 24px; }
.modal-body .hh-photo-field .hint { display: none; }
@media (max-width: 720px) {
  .hh-summary.has-photo { grid-template-columns: 1fr; }
  .hh-photo { max-width: 260px; margin: 0 auto; }
}
.hh-card-name {
  display: block; color: var(--ink); font-size: 16px; font-weight: 600;
  line-height: 1.45; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.hh-avatar.sm { width: 32px; height: 32px; border-radius: 50%; font-size: 13px; }
.hh-avatar.lg { width: 52px; height: 52px; border-radius: var(--radius-lg); margin: 0 auto 10px; }
.hh-card-title { flex: 1; min-width: 0; }
.hh-card-title a {
  display: block; color: var(--ink); font-size: 16px; font-weight: 600;
  line-height: 1.45; text-decoration: none;
  /* Household names stay on one line; very long ones end in an ellipsis and
     the full name is in the link's title attribute. */
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.hh-card-title a:hover { color: var(--link); text-decoration: underline; }
.hh-card-meta { display: flex; align-items: center; gap: 8px; margin-top: 2px; min-width: 0; }
.hh-card-meta .muted { line-height: 1.4; }
.hh-count {
  flex: none; display: inline-flex; align-items: baseline; gap: 3px;
  padding: 2px 9px; border-radius: 999px; background: var(--chip-bg);
  color: var(--ink); font-size: 11.5px; white-space: nowrap;
}
.hh-count b { font-size: 13.5px; font-variant-numeric: tabular-nums; }
.hh-facts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px 14px; }
.hh-fact { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.hh-fact.wide { grid-column: 1 / -1; }
.hh-fact-label { color: var(--muted); font-size: 11.5px; line-height: 1.4; }
.hh-fact-value { font-size: 13.5px; line-height: 1.5; overflow-wrap: anywhere; }
.hh-fact-value a { color: var(--link); text-decoration: none; }
.hh-fact-value a:hover { text-decoration: underline; }
.hh-card-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: auto; padding-top: 2px; }
.hh-card-actions .btn { flex: 1 1 auto; min-width: 0; text-align: center; }
.hh-card-actions form { display: flex; flex: 1 1 auto; min-width: 0; margin: 0; }
.hh-card-actions form .btn { width: 100%; }
.cluster-card-v2 .cluster-cell-strip,
.regional-card-v2 .regional-attached {
  border-top: 1px dashed var(--line); background: transparent;
  padding: 9px 0 0;
}
.cluster-card-v2 .cluster-empty-line,
.regional-card-v2 .regional-attached-empty { margin: 0; padding: 1px 0 0; border-top: 0; }
.cluster-card-v2.is-inactive,
.regional-card-v2.is-inactive,
.pastor-card-v2.is-inactive { opacity: .72; }
.hh-grid.is-list .cluster-card-v2 .hh-card-actions,
.hh-grid.is-list .regional-card-v2 .hh-card-actions,
.hh-grid.is-list .pastor-card-v2 .hh-card-actions {
  grid-column: 3; grid-row: 1; align-self: center; justify-content: flex-end;
  margin: 0; padding: 0;
}
.hh-grid.is-list .cluster-card-v2 .cluster-cell-strip,
.hh-grid.is-list .regional-card-v2 .regional-attached { grid-column: 1 / -1; }
@media (max-width: 1180px) {
  .hh-grid.is-list .cluster-card-v2 .hh-card-actions,
  .hh-grid.is-list .regional-card-v2 .hh-card-actions,
  .hh-grid.is-list .pastor-card-v2 .hh-card-actions { grid-column: 2; grid-row: 1; }
}
.hh-empty {
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 2px; padding: 34px 20px; margin-bottom: 18px; text-align: center;
}
.hh-empty h2 { margin: 0 0 4px; }
.hh-empty-sm { padding: 22px 16px; }
.hh-empty-sm .hh-avatar { display: none; }
.hh-detail-grid { display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); gap: 16px; }
.hh-detail-grid .card { height: 100%; margin-bottom: 0; }
.hh-panel h2 { margin-bottom: 12px; }
/* Same rhythm as every other card: the page gap, not a one-off 16px. */
.hh-members-panel { margin-top: var(--card-gap); }
.section-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 12px; }
.section-head h2 { display: flex; align-items: center; gap: 7px; margin: 0; }
.hh-member-list { display: flex; flex-direction: column; gap: 8px; }
.hh-member {
  display: flex; align-items: center; gap: 10px; min-width: 0;
  padding: 9px 11px; border: 1px solid var(--line); border-radius: var(--radius);
  background: var(--card);
}
.hh-member-main { flex: 1 1 140px; min-width: 0; }
.hh-member-main a { color: var(--ink); font-weight: 600; text-decoration: none; overflow-wrap: anywhere; }
.hh-member-main a:hover { color: var(--link); text-decoration: underline; }
.hh-member-main .small { line-height: 1.5; }
.hh-rel {
  flex: none; padding: 2px 9px; border-radius: 999px;
  background: var(--chip-bg); color: var(--ink); font-size: 12px; white-space: nowrap;
}
.hh-member-actions { display: flex; align-items: center; gap: 6px; margin-left: auto; }
.hh-member-actions form { margin: 0; }
@media (max-width: 760px) {
  .hh-grid { grid-template-columns: 1fr; }
  .hh-detail-grid { grid-template-columns: 1fr; }
}
@media (max-width: 640px) {
  .hh-card { padding: 14px; }
  .hh-facts { gap: 8px 12px; }
  .hh-list-actions { justify-content: space-between; }
  .hh-view-toggle button { min-height: 36px; }
  .hh-grid.is-list .hh-card { padding: 12px; }
  .hh-grid.is-list .hh-facts { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .page-head-actions.hh-page-actions { width: auto; }
  .hh-page-actions .btn { flex: 0 0 auto; min-height: 34px; padding: 5px 14px; }
  .hh-member { flex-wrap: wrap; }
  .hh-member-actions { width: 100%; margin-left: 0; }
  .hh-member-actions .btn { flex: 1; }
}
/* ---------- organization structure ---------- */
.org-stats { margin: 0 0 18px; }
.org-church { display: grid; gap: 14px; }
.org-state { padding: 18px 20px; }
.org-state-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
.org-state-head h2 { margin: 0 0 2px; }
.org-state-head p { margin: 0 0 12px; }
/* Home Cells group State/Region → Church → Township. */
.org-church-block { margin-top: var(--space-3); }
.org-church-block-head {
  display: flex; align-items: baseline; justify-content: space-between;
  gap: 10px; padding: 6px 0;
}
.org-church-block-head h3 { margin: 0; font-size: 14px; color: var(--ink); }
.org-township { border-top: 1px solid var(--line); }
.org-township > summary {
  display: flex; align-items: center; gap: 10px; min-height: 46px;
  cursor: pointer; list-style: none; font-weight: 600;
}
.org-township > summary::-webkit-details-marker { display: none; }
.org-township > summary .chev { margin-left: auto; color: var(--muted); }
.org-township-name { font-size: 14px; }
.org-cell-list { display: grid; gap: 2px; padding: 0 0 12px; }
.org-cell-row {
  display: grid; grid-template-columns: minmax(150px, 1.3fr) minmax(120px, 1fr) auto;
  align-items: center; gap: 10px 14px; padding: 9px 10px;
  border-radius: var(--radius-sm); background: var(--row-alt, rgba(15,23,42,.025));
}
.org-cell-name { display: flex; align-items: center; gap: 7px; min-width: 0; }
.org-cell-name a { color: var(--link); font-weight: 600; text-decoration: none; overflow-wrap: anywhere; }
.org-cell-name a:hover { text-decoration: underline; }
.org-code {
  flex: none; padding: 1px 7px; border-radius: 999px; background: var(--chip-bg);
  color: var(--muted); font-size: 11px; white-space: nowrap;
}
.org-cell-leader { display: flex; align-items: center; gap: 7px; min-width: 0; font-size: 13px; }
.org-role-label { flex: none; color: var(--muted); font-size: 11.5px; }
.org-row-counts { display: flex; align-items: baseline; gap: 10px; justify-content: flex-end; }
.org-cell-count { color: var(--muted); font-size: 12.5px; white-space: nowrap; text-decoration: none; }
.org-cell-count:hover { color: var(--link); text-decoration: underline; }
.org-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 14px; }
.org-card { display: flex; flex-direction: column; gap: 12px; min-width: 0; padding: 16px; }
.org-empty { text-align: center; padding: 34px 20px; }
.org-empty h2 { margin-top: 0; }
.org-empty-small { padding: 20px; }
.org-section-head {
  display: flex; align-items: flex-start; justify-content: space-between;
  gap: 12px; flex-wrap: wrap; margin-bottom: 14px;
}
/* Section heads whose second item is a button, a filter form, an action row
   or a total carry the class org-section-head--stack from the markup: the
   title stays on its own line and the action row centers under it, instead of
   hugging the right edge. An explicit class works in browsers without :has()
   and keeps working when the markup changes. Title-only heads are unchanged. */
.org-section-head--stack {
  flex-direction: column; align-items: stretch;
}
.org-section-head--stack > .btn,
.org-section-head--stack > form,
.org-section-head--stack > .org-all-coverage-total {
  align-self: center;
}
.org-section-head h2 { margin: 0 0 2px; }
.org-section-head p { margin: 0; }
.org-lead-grid {
  display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 10px;
}
.org-lead {
  display: flex; flex-direction: column; gap: 3px; padding: 10px 12px;
  border: 1px solid var(--line); border-radius: var(--radius); background: var(--row-alt, rgba(15,23,42,.025));
}
.org-lead a { color: var(--ink); font-weight: 600; text-decoration: none; overflow-wrap: anywhere; }
.org-lead a:hover { color: var(--link); text-decoration: underline; }
.org-lead-role { color: var(--muted); font-size: 11.5px; }
.org-lead.org-vacant { border-style: dashed; }
.org-departments { margin: 0 0 18px; }
.org-dept-grid { margin-top: 0; }
/* A later div in a stacked head (if markup wraps an action) centers the same
   way as .org-section-actions, instead of falling back to the left edge. */
.org-section-actions,
.org-section-head--stack > div:not(:first-child) { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; justify-content: center; }
/* Org main church card: the three header actions take the full head width
   on their own row and center (see .org-section-actions). */
.org-main-church .org-section-actions { flex: 1 1 100%; }
.org-card-actions { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 12px; margin-top: auto; padding-top: 8px; }
.org-card-actions .org-card-link { margin-top: 0; padding-top: 0; }
/* Collapsible section head, not a form control: the boxed bar read as an empty
   input field, so the label is a heading with its chevron beside it and the rule
   underneath carries the grouping. */
.org-collapse { border: 0; border-radius: 0; background: transparent; overflow: visible; }
.org-collapse-summary {
  display: flex; align-items: center; justify-content: flex-start; gap: 7px;
  min-height: 40px; padding: 4px 2px; cursor: pointer; list-style: none;
  font-size: 15px; font-weight: 600; color: var(--ink);
  border-bottom: 1px solid var(--line);
}
.org-collapse-summary:hover { color: var(--link); }
.org-collapse-summary:focus-visible { outline: 2px solid var(--brand); outline-offset: 2px; border-radius: var(--radius-xs); }
.org-collapse-summary::-webkit-details-marker { display: none; }
.org-collapse-summary .chev { font-size: 10px; color: var(--muted); transition: transform .15s ease; }
.org-collapse[open] > .org-collapse-summary .chev { transform: rotate(180deg); }
.org-collapse-body { padding: 12px 2px 0; }
.org-collapse-hint { font-weight: 400; color: var(--muted); font-size: 12.5px; }
.org-main-church .org-collapse { margin-top: 16px; }
/* All overview: summary cards stay compact and every number links to the detail
   tab that owns it. */
.org-all { display: grid; gap: 16px; }
.org-all-main { padding: 20px; }
.org-all-main-facts { display: flex; flex-wrap: wrap; gap: 7px 18px; align-items: baseline; font-size: 13px; }
.org-all-main-facts b { color: var(--ink); font-size: 15px; }
.org-all-main-lead { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 9px; margin-top: 12px; }
.org-all-main-person { display: flex; align-items: center; gap: 6px; min-width: 0; }
.org-all-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; align-items: start; }
.org-all-panel { padding: 18px 20px; }
.org-all-panel > .org-section-head { margin-bottom: 12px; }
.org-all-panel > .btn { margin-top: 12px; }
.org-all-list { display: grid; gap: 8px; }
.org-all-row {
  display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center;
  gap: 8px 16px; padding: 10px 12px; border: 1px solid var(--line);
  border-radius: var(--radius-sm); background: var(--card);
}
.org-all-row-main { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.org-all-row-title { color: var(--link); font-weight: 600; text-decoration: none; overflow-wrap: anywhere; }
.org-all-row-title:hover { text-decoration: underline; }
.org-all-row-team { display: flex; align-items: center; gap: 7px; min-width: 0; font-size: 12.5px; }
.org-all-row-team > span:last-child { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.org-all-coverage-total { color: var(--ink); font-size: 22px; font-weight: 700; }
.org-all-coverage-list { gap: 7px; }
.org-all-coverage-row {
  display: grid; grid-template-columns: minmax(120px, 1.4fr) minmax(60px, 1fr) auto;
  align-items: center; gap: 8px;
}
.org-all-coverage-name { min-width: 0; font-size: 12.5px; line-height: 1.3; overflow-wrap: anywhere; }
.org-all-coverage-none { margin: 8px 0 0; }
/* Cells outside every church sit apart from the ranked churches, above the
   note, with a dashed rule so the reader never reads it as another church. */
.org-all-coverage-unassigned {
  margin-top: 3px; padding-top: 9px; border-top: 1px dashed var(--line);
}
.org-all-coverage-unassigned .org-all-coverage-name { color: var(--muted); font-style: italic; }
@media (min-width: 641px) and (max-width: 1100px) {
  .org-all-stats { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
.org-all-progress {
  width: 100%; height: 7px; appearance: none; border: 0; border-radius: 999px;
  overflow: hidden; background: var(--line); color: var(--brand);
}
.org-all-progress::-webkit-progress-bar { background: var(--line); border-radius: 999px; }
.org-all-progress::-webkit-progress-value { background: var(--brand); border-radius: 999px; }
.org-all-progress::-moz-progress-bar { background: var(--brand); border-radius: 999px; }
.org-all-vacancy-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
.org-all-vacancy {
  display: flex; flex-direction: column; gap: 3px; padding: 12px 14px;
  border: 1px solid var(--line); border-radius: var(--radius);
  background: var(--surface-2); color: var(--ink); text-decoration: none;
}
.org-all-vacancy:hover { border-color: var(--brand); }
.org-all-vacancy-n { font-size: 24px; font-weight: 700; line-height: 1.1; }
.org-all-links { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
@media (max-width: 900px) {
  .org-all-grid { grid-template-columns: 1fr; }
  .org-all-vacancy-grid { grid-template-columns: 1fr; }
  .org-all-row { grid-template-columns: 1fr; }
  .org-all-row-team { justify-content: flex-start; }
}
@media (max-width: 380px) {
  .org-all-coverage-row { grid-template-columns: minmax(0, 1fr) auto; }
  .org-all-coverage-row .org-all-progress { grid-column: 1 / -1; grid-row: 2; }
}
/* Main Church sits under its region: keep the regional team visible above the
   church chart instead of making the reader jump to Regions & Churches. */
.org-main-region {
  margin: 0 0 16px; padding: 11px 14px;
  border: 1px solid var(--line); border-radius: var(--radius);
  background: var(--surface-2);
}
.org-main-region-head {
  display: flex; align-items: center; justify-content: space-between;
  flex-wrap: wrap; gap: 4px 10px; margin-bottom: 8px;
}
.org-main-region-team {
  display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 7px 14px;
}
.org-main-region-role { min-width: 0; }
.org-main-region-role .org-mini-role { display: block; margin-bottom: 3px; }
.org-main-region-holders { display: flex; flex-wrap: wrap; gap: 4px 8px; }
.org-main-cells .org-collapse-body { padding-bottom: 4px; }
.org-main-township + .org-main-township { margin-top: 8px; }
.org-region-groups { display: grid; gap: 16px; }
.org-region-group-head {
  display: flex; align-items: baseline; justify-content: space-between; gap: 10px;
  margin: 0 0 10px; padding-bottom: 8px; border-bottom: 1px solid var(--line);
}
.org-region-group-head h3 { margin: 0; font-size: 16px; }
.org-region-team { margin-bottom: 12px; }
.org-region-team-grid { display: flex; flex-wrap: wrap; gap: 10px; }
.org-region-role {
  display: flex; flex-direction: column; gap: 6px; min-width: 190px; flex: 1 1 220px;
  padding: 10px 11px; border: 1px solid var(--line); border-radius: var(--radius);
  background: var(--card);
}
.org-region-role.org-vacant { background: var(--chip-muted-bg, transparent); }
.org-region-holders { display: grid; gap: 6px; }
.org-region-holder { display: flex; align-items: flex-start; gap: 7px; min-width: 0; }
/* A name and its priority stack instead of sharing one narrow line: Burmese
   glyphs are tall, and squeezing the two inline pushed the wrapped name down
   onto the "Add leader" button under the card. */
.org-person { display: flex; flex-direction: column; gap: 1px; min-width: 0; line-height: 1.5; }
.org-person > a, .org-person > span { overflow-wrap: anywhere; }
.org-person-meta { color: var(--muted); font-size: 13px; line-height: 1.45; }
/* A dashed outline reads as "this slot is empty, add someone" instead of a
   solid button that stretched the full card width and looked like a field. */
/* A vacant slot that can take a leader is one dashed card you click: the empty
   state is the action, so the card no longer holds a second dashed button.
   A filled card gets a quiet text link at its foot instead. */
.org-region-role-add {
  justify-content: space-between; gap: 8px;
  border: 1px dashed var(--line-strong);
  color: var(--muted); text-decoration: none;
  transition: border-color .12s ease, background-color .12s ease, color .12s ease;
}
.org-region-role-add:hover, .org-region-role-add:focus-visible {
  border-color: var(--link); background: var(--chip-brand-bg); color: var(--link);
}
/* A tinted pill so an empty slot reads as something to press, not as a card
   that failed to load its leader. */
.org-region-add-label {
  display: inline-flex; align-items: center; gap: 6px; margin-top: auto;
  align-self: flex-start; padding: 4px 10px; border-radius: 999px;
  background: var(--chip-brand-bg); color: var(--link);
  font-size: 12.5px; font-weight: 600; line-height: 1.4;
}
.org-region-role-add:hover .org-region-add-label { text-decoration: underline; }
.org-region-add { margin-top: auto; padding-top: 6px; }
.org-mini-person { display: inline-flex; align-items: center; gap: 5px; margin-right: 8px; min-width: 0; max-width: 100%; flex-wrap: wrap; }
.org-mini-person a { overflow-wrap: anywhere; }
.org-node-extra { display: grid; gap: 5px; margin: 4px 0 8px 18px; }
.org-node-extra-person { display: flex; align-items: center; gap: 4px 6px; flex-wrap: wrap; line-height: 1.5; }
.org-node-extra-person a { overflow-wrap: anywhere; }
.region-holder-list { display: grid; gap: 8px; margin: 0; }
.region-holder-empty { margin: 0; }
.region-holder-row {
  display: flex; align-items: center; flex-wrap: wrap; gap: 8px 10px;
  padding: 10px 12px; border: 1px solid var(--line); border-radius: 10px;
  background: var(--surface-2);
  transition: border-color .15s ease;
}
.region-holder-row:hover { border-color: var(--line-strong); }
.region-holder-name { flex: 1 1 110px; min-width: 0; overflow-wrap: anywhere; font-size: 13.5px; }
/* The controls keep their own width so they stay on one line; the name is what
   shrinks (and the row wraps them below it only on a narrow dialog). */
.region-holder-actions { display: flex; align-items: center; flex-wrap: nowrap; gap: 8px; margin-left: auto; flex: 0 0 auto; }
.region-holder-row form { margin: 0; flex: 0 0 auto; }
/* .modal-body form stacks children in a column; here the stepper and its Save
   are one control row that submits together. */
.region-holder-row form.region-holder-priority {
  display: flex; flex-direction: row; align-items: center; gap: 8px;
  flex-wrap: nowrap; min-height: 0;
}
.region-holder-row .btn.sm { height: 32px; min-height: 32px; padding: 0 12px; }
.region-holder-priority-field .muted { font-size: 11.5px; }
.org-dept-card { gap: 10px; }
/* Position assignment modal: a compact identity summary followed by three
   clearly numbered role areas. */
.position-hero {
  display: flex; align-items: flex-start; gap: 11px; margin-bottom: 10px;
  padding: 12px 13px; border: 1px solid var(--line); border-radius: var(--radius);
  background: linear-gradient(135deg, var(--chip-brand-bg), transparent 78%);
}
.position-avatar {
  width: 38px; height: 38px; flex: none; display: grid; place-items: center;
  border-radius: 50%; background: var(--card); color: var(--link);
  font-size: 16px; font-weight: 700; box-shadow: inset 0 0 0 1px var(--line);
}
.position-hero-main { flex: 1; min-width: 0; }
.position-hero-title { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 10px; }
.position-hero-title h4 { margin: 0; font-size: 14px; line-height: 1.4; overflow-wrap: anywhere; }
.position-hero-home { color: var(--muted); font-size: 12px; }
.position-hero-home strong { color: var(--ink); font-weight: 600; }
.position-hero-profile { color: var(--link); font-size: 12px; font-weight: 600; text-decoration: none; }
.position-hero-profile:hover { text-decoration: underline; }
.position-hero-link {
  display: inline-flex; align-items: center; gap: 4px; margin-top: 4px;
  color: var(--link); font-size: 12px; font-weight: 600; text-decoration: none;
}
.position-hero-link:hover { text-decoration: underline; }
.position-role-chips { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 6px; }
.position-role-chips .badge { font-size: 11.5px; }
.position-section {
  margin: 0 0 11px; padding: 12px 13px;
  border: 1px solid var(--line); border-radius: var(--radius); background: var(--field-bg);
}
.position-section-head { display: flex; align-items: flex-start; gap: 9px; margin-bottom: 10px; }
.position-section h3 { margin: 1px 0 0; font-size: 13px; }
.position-section-head .hint { margin: 2px 0 0; font-size: 12.5px; line-height: 1.5; }
.position-section .field { margin-bottom: 0; }
.position-section .form-grid { margin-top: 0; }
.position-section select:disabled { opacity: .55; cursor: not-allowed; }
.position-notice {
  padding: 9px 11px; border-radius: var(--radius-sm);
  background: var(--warn-bg); color: var(--warn-ink); font-size: 12.5px; line-height: 1.6;
}
.position-notice p { margin: 0 0 8px; }
.position-notice .btn { background: var(--card); color: var(--ink); border: 1px solid var(--line); }
.position-scope { margin: 0 0 10px; font-size: 12.5px; color: var(--muted); }
.position-scope strong { color: var(--ink); }

/* Tabbed assignment form: one swipeable row on phones, wrapping on desktop. */
.position-tabs {
  display: flex; gap: 4px; margin: 0 0 12px; padding: 4px;
  border: 1px solid var(--line); border-radius: var(--radius); background: var(--field-bg);
  overflow-x: auto; -webkit-overflow-scrolling: touch; scrollbar-width: none;
}
.position-tabs::-webkit-scrollbar { display: none; }
.position-tab {
  flex: 1 1 auto; min-width: max-content; padding: 8px 10px;
  border: 0; border-radius: var(--radius-sm); background: transparent;
  color: var(--muted); font: inherit; font-size: 12.5px; font-weight: 600;
  white-space: nowrap; cursor: pointer;
}
.position-tab:hover { color: var(--ink); background: var(--chip-bg); }
.position-tab.active { background: var(--card); color: var(--link); box-shadow: 0 1px 3px rgba(2, 8, 23, .12); }
.position-tab:focus-visible { outline: 2px solid var(--link); outline-offset: 1px; }
.position-panes [data-tab-pane][hidden] { display: none; }
@media (min-width: 720px) { .position-tab { flex: 1 1 0; } }
/* Settings editors use the same tab bar at the top of a modal sheet. */
.modal-form-tabs { margin: 0 0 16px; }
.modal-form-panes { min-width: 0; }
.modal-form-pane[hidden] { display: none; }
.modal-form-pane .cluster-section-head { margin-bottom: 10px; }
@media (max-width: 640px) {
  /* The two tabs are the only way through the account sheet on a phone, so
     give them a full-height target instead of the desktop 36px pill. */
  .modal-form-tabs .position-tab { padding: 12px 10px; }
}
/* A legend-wide tooltip for rules that are read once. */
.tip {
  display: inline-flex; align-items: center; justify-content: center;
  width: 17px; height: 17px; margin-left: 7px; border-radius: 50%;
  border: 1px solid var(--line-strong); color: var(--muted);
  font-size: 11px; font-weight: 700; font-style: normal; line-height: 1; cursor: help;
}
.tip:hover, .tip:focus-visible { color: var(--ink); border-color: var(--ink); }
/* Account form: two short tabbed panes keep the sheet narrow and the Save bar
   in view; sections inside a pane keep a small gap of their own. */
.user-form .form-section + .form-section { margin-top: 14px; }
.user-form .field > .hint { margin: 4px 0 0; }
/* The modal body is a flex column, so the tab bar must not be squeezed to a
   sliver: let it and the panes keep their natural height and scroll the sheet. */
.user-form > .position-tabs, .user-form > .modal-form-panes { flex: none; }
.modal-form-pane .cluster-cell-groups { margin-top: 0; }
/* Permissions pane: a read-only answer to "what may this account do,
   project-wide?", so every permission is one dense row and the roles that
   grant it are named behind it. A blank row reads as plainly as a granted one. */
.perm-summary { display: flex; flex-wrap: wrap; gap: 4px 14px; margin: 0 0 10px; font-size: 12.5px; }
.perm-summary-item { display: inline-flex; gap: 5px; min-width: 0; }
.perm-summary-key { color: var(--muted); }
.perm-summary-item strong { font-weight: 700; overflow-wrap: anywhere; }
.perm-groups-compact { display: grid; gap: 10px; }
.perm-list-rows { display: grid; gap: 2px; }
.perm-row {
  display: grid; grid-template-columns: 12px minmax(0, 1fr) auto; align-items: baseline;
  gap: 2px 8px; padding: 3px 7px; border-radius: var(--radius-sm);
  font-size: 12.5px; line-height: 1.45;
}
.perm-row.is-on { background: var(--chip-brand-bg); }
.perm-row.is-off { color: var(--muted); }
.perm-mark { font-weight: 700; }
.perm-row.is-on .perm-mark { color: var(--link); }
.perm-name { overflow-wrap: anywhere; }
.perm-code { font-size: 11px; color: var(--muted); }
.perm-by { grid-column: 2 / -1; font-size: 11px; color: var(--muted); }
.perm-row.is-off .perm-by { display: none; }
@media (max-width: 640px) { .perm-code { display: none; } }
/* The account sheet has short fields but four sections; inside the modal it
   tightens its gaps, chips and hints so the Save bar stays in view on a laptop. */
.modal-body .user-form.compact-form .modal-form-tabs { margin-bottom: 12px; }
.modal-body .user-form.compact-form .form-section + .form-section { margin-top: 10px; }
.modal-body .user-form.compact-form .form-section legend { margin-bottom: 6px; font-size: 12.5px; }
.modal-body .user-form.compact-form .hint { margin: 3px 0 0; font-size: 11.5px; }
.modal-body .user-form.compact-form .check-grid { gap: 6px; }
.modal-body .user-form.compact-form .check-chip { padding: 5px 8px; gap: 6px; font-size: 12.5px; }
/* The password field shares the Account grid row with Language. At half width an
   input and the Generate button cannot share a line, so the input takes the row
   and the strength meter sits beside Generate underneath it. */
.modal-body .user-form .pw-field .pw-wrap { flex: 1 1 100%; }
.modal-body .user-form .pw-field .pw-row { flex-wrap: wrap; }
.modal-body .user-form .pw-field .pw-actions { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; width: 100%; }
.modal-body .user-form .pw-field .pw-actions .btn { width: auto; }
.modal-body .user-form .pw-field .pw-strength-slot { flex: 1 1 auto; min-width: 0; }
.modal-body .user-form .pw-field .pw-strength { margin-top: 0; }
.modal-body .user-form .pw-field .pw-strength .pw-bars span { width: 16px; }
/* A rule that belongs to a field label: an info dot whose text appears on hover
   and on keyboard focus, so the rule stays reachable without a permanent line
   of hint text pushing the sheet taller. */
.lbl-row { display: inline-flex; align-items: center; gap: 6px; margin-bottom: 6px; min-width: 0; }
.lbl-row .lbl { margin-bottom: 0; }
.field-tip { position: relative; display: inline-flex; flex: none; }
.field-tip-btn {
  width: 16px; height: 16px; padding: 0; border-radius: 50%;
  border: 1px solid var(--line-strong); background: var(--field-bg);
  color: var(--muted); font: inherit; font-size: 10px; font-weight: 700; line-height: 1;
  display: grid; place-items: center; cursor: help;
}
.field-tip-btn:hover, .field-tip-btn:focus-visible { color: var(--ink); border-color: var(--link); }
.field-tip::after {
  /* Anchored to the icon's right edge so a bubble in the right-hand column grows
     leftwards: centred, it would overflow the sheet and add a scrollbar. */
  content: attr(data-tip); position: absolute; right: 0; left: auto; bottom: calc(100% + 6px);
  z-index: 6; width: max-content; max-width: min(240px, 62vw); padding: 7px 9px;
  border-radius: var(--radius-sm); background: var(--ink); color: var(--card);
  font-size: 11.5px; font-weight: 500; line-height: 1.45; text-align: left;
  opacity: 0; visibility: hidden; pointer-events: none; transition: opacity .12s ease;
}
.field-tip:hover::after, .field-tip:focus-within::after { opacity: 1; visibility: visible; }
/* Collection-page intros ride in a hover/focus dot beside the heading instead of
   a permanent subtitle line. From 1100px up the bubble opens to the right of
   the dot into the empty header band, clear of the tab/action row underneath;
   the heading anchors it so its hidden box can never widen the page. Narrower
   layouts have no such band (the dot sits ~20px above the tab row), so there the
   text becomes a header-width panel in the flow: it pushes the next row down
   instead of covering it, and still cannot overflow sideways. */
.page-head h1 { position: relative; }
.page-tip { position: static; display: inline-flex; margin-left: 8px; vertical-align: 2px; }
.page-tip-text {
  position: absolute; left: calc(100% + 10px); top: 50%; transform: translateY(-50%);
  z-index: 6; width: max-content; max-width: 340px; padding: 7px 9px;
  border-radius: var(--radius-sm); background: var(--ink); color: var(--card);
  font-size: 12px; font-weight: 500; line-height: 1.45; text-align: left;
  opacity: 0; visibility: hidden; pointer-events: none; transition: opacity .12s ease;
}
.page-tip:hover .page-tip-text, .page-tip:focus-within .page-tip-text { opacity: 1; visibility: visible; }
@media (max-width: 1099px) {
  .page-tip { display: inline; }
  .page-tip-text {
    position: static; transform: none; display: none;
    width: auto; max-width: none; margin: 8px 0 0; padding: 8px 10px;
    opacity: 1; visibility: visible; pointer-events: auto; transition: none;
  }
  .page-tip:focus-within .page-tip-text { display: block; }
}
/* A dot in a field's label anchors its bubble to the field instead of to the
   16px dot: a bubble sized against the dot runs off the sheet's left edge on a
   phone, while a field-width panel fits the narrowest layout there is. */
.pw-field { position: relative; }
.pw-field .field-tip { position: static; }
.pw-field .field-tip::after {
  left: 0; right: 0; width: auto; max-width: none; bottom: calc(100% + 4px);
}
.pastor-picker { margin-top: 0; }
.pastor-picker [data-search-input] { background: var(--card); }

/* ---------- organization settings (positions / regional churches) ---------- */
.page-head-actions { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
/* A delete form in the header must not knock its button out of line with the
   neighbouring links: the form is only a wrapper, the button carries the size. */
.page-head-actions form { display: inline-flex; align-items: stretch; margin: 0; }
.page-head-actions form .btn { height: 100%; }
/* Pastor detail: one soft hero holding the portrait, name and the facts that
   identify the record, with the action buttons aligned as one row beside it. */
.pastor-head {
  padding: 16px 18px; border: 1px solid var(--hairline); border-radius: var(--radius-lg);
  background: var(--surface-3); box-shadow: var(--elev-1); align-items: center;
}
.pastor-head-main { flex: 1 1 320px; min-width: 0; gap: 14px; }
.pastor-avatar { width: 76px; height: 76px; font-size: 26px; }
.pastor-head-text { min-width: 0; }
.pastor-head-text h1 { margin: 0 0 7px; font-size: 24px; overflow-wrap: anywhere; }
.pastor-tags { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.pastor-tag {
  display: inline-flex; align-items: center; padding: 2px 9px;
  border: 1px solid var(--line); border-radius: 999px; background: var(--card);
  color: var(--muted); font-size: 12px; line-height: 1.7;
}

/* Pastor children card: the Hope School count is the number the church tracks,
   so it gets its own chips above the table. */
.child-stats { display: flex; flex-wrap: wrap; gap: 8px; margin: 10px 0 12px; }
.child-stats .pastor-tag strong { color: var(--ink); font-weight: 700; }
.child-table td { vertical-align: top; }
.child-table .badge { white-space: nowrap; }
.child-parents { margin: 0 0 12px; }
.pastor-actions { gap: 8px; }
.pastor-actions .btn { min-width: 86px; }
.pastor-actions form.pastor-delete { display: flex; }
.pastor-actions form.pastor-delete .btn { width: 100%; }
@media (max-width: 640px) {
  .pastor-head { padding: 14px; }
  .pastor-avatar { width: 60px; height: 60px; font-size: 21px; }
  .pastor-head-text h1 { font-size: 20px; }
  .pastor-actions { width: 100%; }
  .pastor-actions .btn, .pastor-actions form { flex: 1 1 auto; }
}
.regional-cells-form .regional-cells-head { display: flex; flex-wrap: wrap; gap: 4px 10px; align-items: baseline; margin-bottom: 8px; }
.check-grid { display: flex; flex-wrap: wrap; gap: 6px; }
.check-chip {
  display: inline-flex; align-items: center; gap: 6px; padding: 5px 9px;
  border: 1px solid var(--line); border-radius: 999px; background: var(--card);
  font-size: 12.5px; cursor: pointer;
}
.check-chip:has(input:checked) { border-color: var(--link); background: var(--chip-brand-bg); color: var(--link); }
.check-chip input { width: auto; margin: 0; }
/* A Home Cell that still belongs to a sibling church: naming the church makes
   the move obvious before the sheet is saved. */
.check-chip-owner { display: block; color: var(--muted); font-size: 10.5px; font-style: italic; line-height: 1.35; }
/* Administration option lists (Home Cell, Home Cell supervision) as cards. */
.opt-card-v2.is-inactive { opacity: .72; }
.opt-card-v2 .hh-card-actions .btn { min-height: 32px; }
.opt-card-v2 .hh-card-actions form .btn { min-height: 32px; }

/* ---------- position + regional settings screens ---------- */
.tab-count { margin-left: 6px; font-size: 11.5px; opacity: .75; }
.role-list, .regional-list { display: grid; gap: 12px; }
.role-card, .regional-card { padding: 16px 18px; }
.role-card.is-inactive, .regional-card.is-inactive { opacity: .72; }
.role-card-head, .regional-card-head {
  display: flex; align-items: flex-start; justify-content: space-between; gap: 10px;
}
.role-card-text h3 { margin: 0 0 3px; font-size: 16px; overflow-wrap: anywhere; }
.role-card-meta {
  display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 8px;
  margin: 0; font-size: 12.5px; color: var(--muted);
}
.role-card-meta code { font-size: 12px; }
.regional-card-head h3 { margin: 0 0 3px; font-size: 17px; overflow-wrap: anywhere; }
.regional-card-head p { margin: 0; }

.role-card-actions { display: flex; align-items: center; flex-wrap: wrap; justify-content: flex-end; gap: 8px; }
.position-holders-modal { display: flex; flex-direction: column; gap: 12px; }
/* "View" on a role card: same reading order as the department page — a short
   head, then one labelled table of the people holding the role. */
.ph-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
.ph-head-text { min-width: 0; }
.ph-title { margin: 0 0 3px; font-size: 16px; overflow-wrap: anywhere; }
.ph-count {
  flex: none; padding: 1px 10px; border-radius: 999px; background: var(--chip-bg);
  color: var(--muted); font-size: 12.5px; font-weight: 700; font-variant-numeric: tabular-nums;
}
.ph-search { width: 100%; height: 38px; }
.ph-wrap { border: 1px solid var(--hairline); border-radius: var(--radius); background: var(--card); }
.ph-tbl { width: 100%; min-width: 0; }
.ph-tbl th, .ph-tbl td { padding: 9px 10px; font-size: 13px; vertical-align: middle; }
.ph-tbl th {
  font-size: 10.5px; letter-spacing: .04em; text-transform: uppercase;
  color: var(--muted); font-weight: 700;
}
.ph-tbl td { border-top: 1px solid var(--hairline); }
.ph-tbl tbody tr:first-child td { border-top: 0; }
.ph-person { display: inline-flex; align-items: center; gap: 9px; min-width: 0; }
.ph-avatar {
  display: inline-grid; place-items: center; flex: none; width: 30px; height: 30px;
  border-radius: 50%; background: var(--chip-brand-bg); color: var(--brand);
  font-size: 12px; font-weight: 700;
}
.ph-person-text { display: flex; flex-direction: column; min-width: 0; line-height: 1.35; }
.ph-person-text a {
  color: var(--ink); font-weight: 600; text-decoration: none; overflow-wrap: anywhere;
}
.ph-person-text a:hover { color: var(--link); text-decoration: underline; }
.ph-tbl .row-actions-cell { width: 1%; white-space: nowrap; text-align: right; }
/* The members-table phone rule forces 760px; this dialog-sized table must fit
   its column instead of scrolling sideways. */
table.list-tbl.ph-tbl { min-width: 0; }
.ph-tbl td:not(.empty-state) { white-space: normal; }
.ph-meta { display: none; }
/* The dialog can be narrower than the three columns; fold church and context
   under the name instead of making the reader swipe a table sideways. */
@media (max-width: 640px) {
  .ph-tbl .ph-col { display: none; }
  .ph-meta { display: block; }
  .ph-tbl th, .ph-tbl td { padding: 8px; }
}

.position-holder-remove { margin: 0; display: inline-flex; }
.position-holder-remove .btn { min-height: 30px; padding: 3px 10px; }
.position-holders-modal .empty-state { margin: 6px 0 0; text-align: center; }
.role-card-actions .btn { white-space: nowrap; }

/* Modal sheets for the settings screens: body copy between forms, a quiet
   danger section that is not a sticky action bar, and inline error text. */
.modal-note { margin: 2px 0 0; }
/* A blocked delete keeps the greyed button and its reason on one row: the
   explanation stays visible without adding a second band to the dialog. */
.cluster-modal-foot .modal-delete-blocked { margin: 0; gap: 8px 12px; justify-content: flex-start; }
.cluster-modal-foot .modal-delete-blocked .btn { flex: 0 0 auto; }
.cluster-modal-foot .modal-delete-blocked .modal-note { margin: 0; flex: 1 1 200px; min-width: 0; }
.modal-confirm { margin-top: 4px; padding-top: 14px; border-top: 1px dashed var(--line); }
.modal-confirm p { margin: 0 0 4px; }
.modal-confirm .actions { margin-top: 14px; }
/* The discard prompt is the first child of the body, above the form, so a
   long form and its sticky Save bar cannot hide it. */
.modal-body > .modal-confirm {
  margin: 0 0 12px; padding: 0 0 12px;
  border-top: 0; border-bottom: 1px dashed var(--line);
}
/* A remove prompt inserted under the holder row it belongs to: it spans the
   list row instead of splitting the holder grid into an extra column. */
.region-holder-list .modal-confirm { grid-column: 1 / -1; margin-top: 0; padding-top: 10px; }
/* Confirm buttons line up with the form footers: Cancel left, action right. */
.modal-confirm .actions, .modal-body > .actions { justify-content: flex-end; }
/* Role editor: permissions grouped by area, two balanced columns from 700px so
   the sixteen checkboxes read as a short list instead of one long column. */
.perm-groups { margin-top: 8px; }
.perm-group { break-inside: avoid; margin-bottom: 12px; }
.perm-group-label { margin: 0 0 4px; font-size: 11px; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; color: var(--muted); }
.perm-list { display: grid; gap: 6px; }
@media (min-width: 700px) { .perm-groups { columns: 2; column-gap: 24px; } }
.modal-error {
  margin: 0 0 12px; padding: 10px 12px; border-radius: var(--radius-sm);
  background: var(--err-bg, #fdecec); color: var(--err-ink); font-size: 13px;
}
.modal-body .regional-cells-form {
  padding-top: 14px; border-top: 1px dashed var(--line);
}
.modal-body .regional-cells-form .regional-cells-head { margin-bottom: 4px; }
.modal-body form.modal-danger {
  flex: 0 0 auto; margin-top: 4px; padding-top: 14px;
  border-top: 1px dashed var(--line);
}
/* The delete form can be present only as a submit target for the footer
   button; the modal form display rule must not reveal its empty border. */
.modal-body form[hidden] { display: none; }
.modal-body form.modal-danger > .actions {
  position: static; margin: 0; padding: 0; border: 0; background: none;
  justify-content: flex-start;
}

.role-card-text { min-width: 0; }
.role-card-actions { flex-wrap: nowrap; }

.settings-filters { margin-top: 12px; }
.settings-filters input[type="search"] { flex: 1 1 240px; min-width: 0; max-width: 360px; }
.settings-filters select { flex: 0 1 180px; }
.settings-filters .actions { margin-left: 0; }
.settings-filters .btn { min-height: 40px; }
/* Church switcher: the selected church, its state and leadership progress live
   in one compact strip above the chart. Selecting a church applies immediately. */
.org-church-switcher {
  display: flex; flex-wrap: wrap; align-items: center; gap: 12px 18px;
  margin: 0 0 18px; padding: 12px 14px;
  border: 1px solid var(--hairline); border-radius: var(--radius);
  background: var(--surface-3);
}
.org-church-switcher form { margin: 0; flex: 0 1 340px; min-width: 220px; }
.org-church-control { display: block; min-width: 0; }
.org-church-kicker {
  display: block; margin: 0 0 4px; color: var(--muted);
  font-size: 11px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase;
}
.org-church-control select,
.org-church-control [data-search-input] {
  height: 44px; font-size: 15px; font-weight: 600; background: var(--field-bg);
}
.org-church-control [data-search-input] { width: 100%; }
.org-church-picker .head-list { z-index: 45; }
.org-church-facts { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-left: auto; }
.org-church-fact {
  display: inline-flex; align-items: baseline; gap: 4px;
  padding: 5px 10px; border-radius: 999px; border: 1px solid var(--line);
  background: var(--card); color: var(--muted); font-size: 12.5px; white-space: nowrap;
}
.org-church-fact b { color: var(--ink); font-size: 13px; font-variant-numeric: tabular-nums; }
.org-church-state { border-color: transparent; background: var(--chip-brand-bg); color: var(--link); font-weight: 600; }
@media (max-width: 640px) {
  .org-church-switcher form { flex-basis: 100%; }
  .org-church-facts { margin-left: 0; }
}
/* Position rows are short records; keep the list dense and easy to scan. */
.role-list { gap: 8px; }
/* Positions: card view tiles the roles, list view keeps one dense row. Both
   render the same markup; app.js only flips the is-list class. */
.role-list[data-view-grid] { grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 14px; }
.role-list .role-card {
  display: flex; flex-direction: column; gap: 12px; min-width: 0; padding: 16px 18px;
}
.role-list .role-card-head { display: block; }
.role-card-title { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.role-list .role-card-text h3 { margin: 0; font-size: 16px; line-height: 1.3; }
.role-list .role-card-meta { margin: 8px 0 0; gap: 6px; }
.role-list .role-card-meta code {
  padding: 2px 8px; border-radius: 999px; background: var(--field-bg);
  color: var(--ink); font-size: 11.5px;
}
.role-chip {
  padding: 2px 8px; border-radius: 999px; border: 1px solid var(--line);
  color: var(--muted); font-size: 11.5px; font-variant-numeric: tabular-nums;
}
.role-chip.church {
  border-color: transparent; background: var(--chip-brand-bg);
  color: var(--link); font-weight: 600;
}
/* The action row sits on the card floor, so tiles of different heights still
   read as one grid instead of leaving their button floating mid-card. */
.role-list .role-card-actions {
  margin-top: auto; padding-top: 12px; border-top: 1px solid var(--hairline);
  justify-content: flex-end; flex-wrap: nowrap;
}
.role-list .role-card-actions .btn { flex: 0 0 auto; }
/* List view: identity and chips share one line, actions stay on the right. */
.role-list.is-list { grid-template-columns: 1fr; gap: 8px; }
.role-list.is-list .role-card { flex-direction: row; align-items: center; gap: 12px; padding: 10px 14px; }
.role-list.is-list .role-card-head { flex: 1 1 auto; display: block; }
.role-list.is-list .role-card-text { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 12px; }
.role-list.is-list .role-card-title { gap: 8px; }
.role-list.is-list .role-card-text h3 { font-size: 15px; }
.role-list.is-list .role-card-meta { margin: 0; }
.role-list.is-list .role-card-actions { margin: 0; padding: 0; border: 0; flex: 0 0 auto; }
/* Header actions read as one row: same height for every control, the view
   switch as one segmented pill, and the primary action left to stand out. */
.page-head-actions { gap: 8px; align-items: center; }
.page-head-actions .btn { min-height: 36px; padding: 7px 14px; font-size: 13.5px; }
/* A Delete in the header is a quiet danger action: it matches the secondary
   buttons beside it (same fill, neutral border) and turns red on hover. */
.page-head-actions .btn.outline-danger {
  background: var(--btn2-bg); color: var(--err-ink); border-color: var(--line-strong);
}
.page-head-actions .btn.outline-danger:hover { background: var(--err-bg); filter: none; }
.page-head-actions .btn.js-add-modal:not(.secondary) { font-weight: 600; }
.page-head-actions .hh-view-toggle { flex: none; padding: 2px; }
.page-head-actions .hh-view-toggle button { min-height: 36px; padding: 4px 10px; }
@media (max-width: 640px) {
  .role-list.is-list .role-card { flex-direction: column; align-items: stretch; gap: 10px; }
}
.role-card { padding: 12px 16px; transition: border-color .12s ease, box-shadow .12s ease; }
.role-card:hover { border-color: var(--line-strong); box-shadow: 0 3px 10px rgba(2, 8, 23, .06); }
.role-card-head { align-items: center; }
.role-card-text h3 { font-size: 15.5px; }
.role-card-meta code {
  padding: 1px 6px; border-radius: var(--radius-xs);
  background: var(--field-bg); color: var(--ink);
}

@media (max-width: 640px) {
  .role-card, .regional-card { padding: 14px 16px; }
  .role-card-actions .btn { min-height: 36px; padding: 5px 12px; }
  .settings-filters {
    display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center;
    gap: 8px; margin-top: 10px;
  }
  .settings-filters input[type="search"] { grid-column: 1 / -1; width: 100%; max-width: none; }
  .settings-filters select { width: 100%; }
  /* The action cell sits in the narrow 1fr column of the two-column grid, which
     squeezed a Myanmar label into three stacked lines. Give it its own row. */
  .settings-filters .actions {
    grid-column: 1 / -1; margin: 0; display: flex; align-items: center; gap: 10px;
  }
  .settings-filters .actions .btn { width: auto; flex: 1 1 auto; white-space: nowrap; }
}

.regional-attached { display: grid; gap: 6px; margin-top: 10px; }
/* Home Cell list on a church card: a disclosure row that starts closed. */
details.regional-attached { display: block; }
.regional-attached > summary {
  display: flex; align-items: center; gap: 7px;
  cursor: pointer; list-style: none;
  font-size: 12.5px; font-weight: 600; color: var(--ink);
}
.regional-attached > summary::-webkit-details-marker { display: none; }
.regional-attached > summary:hover { color: var(--link); }
.regional-attached > summary .chev { color: var(--muted); font-size: 11px; transition: transform .15s ease; }
.regional-attached[open] > summary .chev { transform: rotate(180deg); }
.regional-attached-count {
  padding: 1px 7px; border-radius: 999px; background: var(--chip-bg);
  color: var(--muted); font-size: 11.5px; font-weight: 600;
}
.regional-attached-body { display: grid; gap: 6px; margin-top: 8px; }
.regional-attached-empty { margin: 8px 0 0; }
.regional-township-line { display: flex; flex-wrap: wrap; align-items: baseline; gap: 5px 8px; font-size: 12.5px; }
.regional-township-line .town { font-weight: 600; }
.regional-cell-chip {
  display: inline-block; padding: 3px 9px; border-radius: 999px;
  background: var(--chip-bg); color: inherit; font-size: 12px; text-decoration: none;
}
.regional-cell-chip:hover { background: var(--chip-brand-bg); color: var(--link); }
.regional-cell-groups { display: grid; gap: 12px; margin-top: 4px; }
.regional-candidate-group h4 {
  margin: 0 0 6px; font-size: 11.5px; font-weight: 700; letter-spacing: .02em;
  text-transform: uppercase; color: var(--muted);
}

/* Supervision clusters use a compact row: the cluster, its pastor and the
   actions share one line, while the attached cells sit on a quiet strip below.
   This keeps a one-cluster list from turning into a mostly-empty wide card. */
.pastor-list { display: grid; gap: 10px; }
.pastor-card { padding: 0; overflow: hidden; }
.pastor-card.is-inactive { opacity: .72; }
.pastor-main {
  display: grid; grid-template-columns: auto minmax(0, 1.5fr) auto;
  align-items: center; gap: 8px 16px; padding: 13px 18px;
}
.pastor-avatar {
  display: grid; place-items: center; width: 52px; height: 52px; border-radius: 50%;
  overflow: hidden; background: var(--chip-brand-bg); color: var(--brand);
  font-size: 20px; font-weight: 700; box-shadow: 0 0 0 1px var(--line);
}
.pastor-avatar img { width: 100%; height: 100%; object-fit: cover; display: block; }
.pastor-title { min-width: 0; }
.pastor-title h3 { margin: 0 0 2px; font-size: 16.5px; overflow-wrap: anywhere; }
.pastor-title p { margin: 0; }
.pastor-phone { display: flex; flex-direction: column; gap: 1px; min-width: 0; font-size: 13.5px; }
.pastor-actions { justify-content: flex-end; }
.cluster-list { display: grid; gap: 10px; }
.cluster-card { padding: 0; overflow: hidden; }
.cluster-card.is-inactive { opacity: .72; }
.cluster-card-main {
  display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(170px, 1fr) auto;
  gap: 8px 20px; align-items: center; padding: 13px 18px;
}
.cluster-card-title { min-width: 0; }
.cluster-card-title h3 { margin: 0 0 2px; font-size: 16.5px; overflow-wrap: anywhere; }
.cluster-card-title p { margin: 0; }
.cluster-card-pastor { display: flex; flex-direction: column; gap: 1px; min-width: 0; font-size: 13.5px; }
.cluster-kicker {
  font-size: 10.5px; font-weight: 700; letter-spacing: .06em;
  text-transform: uppercase; color: var(--muted);
}
.cluster-card-actions { justify-content: flex-end; }
.cluster-cell-strip {
  display: grid; gap: 5px; padding: 9px 18px 10px;
  border-top: 1px solid var(--line); background: var(--field-bg);
}
.cluster-township-line { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 7px; font-size: 12.5px; }
.cluster-township-line .town { font-weight: 600; }
.cluster-empty-line { margin: 0; padding: 9px 18px 11px; border-top: 1px solid var(--line); }

/* Cluster editor: one form and one Save. The Home Cell picker is a bounded
   grid of township columns, so a state with many cells scrolls inside its own
   panel instead of stretching the dialog. */
.modal-body .cluster-main-form > .actions:last-child {
  /* A little air under the primary button: flush with the sheet's bottom edge
     the Add button read as if it had been clipped by the dialog. */
  position: static; margin: 0; padding: 12px 0 6px; border: 0;
  border-top: 1px dashed var(--line); background: none; justify-content: flex-end;
}
.modal-body .cluster-main-form { flex: 0 0 auto; gap: 14px; margin-bottom: 0; }
.modal-body .cluster-main-form .form-grid { gap: 12px 16px; }
/* Compact editors: New church, New department, New cluster and Add pastor are a
   handful of short fields, so their dialogs open one step narrower than the
   default sheet (data-modal-size="md") and the spacing is trimmed to keep the
   whole form on screen. The primary button keeps the field height and gets a
   steady width instead of hugging a three-letter label. */
.modal-body .compact-form { gap: 12px; }
.modal-body .compact-form .form-grid { gap: 10px 14px; }
.modal-body .compact-form .field .lbl { margin-bottom: 3px; }
.modal-body .compact-form > .actions:last-child { padding-top: 10px; }
.modal-body .compact-form > .actions:last-child .btn:not(.secondary):not(.outline-danger) { min-width: 92px; }
/* The form already closes its footer with one dashed divider, so the delete row
   underneath must not draw a second one. */
.modal-body .cluster-main-form + .cluster-modal-foot { border-top: 0; }
.cluster-main-form .dept-toggle { width: fit-content; min-width: 190px; }
.cluster-main-form .modal-form-panes { padding-top: 2px; }
.cluster-main-form .cluster-cell-groups { box-shadow: inset 0 1px 2px rgba(2, 8, 23, .04); }
.cluster-cells-section { display: grid; gap: 10px; padding-top: 10px; border-top: 1px dashed var(--line); }
.cluster-cells-section .modal-error { margin: 0; }
.cluster-section-head { display: grid; gap: 2px; }
.cluster-section-title { display: flex; align-items: center; gap: 8px; }
.cluster-section-title strong { font-size: 14px; }
.cluster-section-head p { margin: 0; }
.cluster-cell-groups {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 8px; max-height: 240px; overflow-y: auto; overscroll-behavior: contain;
  padding: 8px; border: 1px solid var(--line); border-radius: var(--radius); background: var(--field-bg);
}
.cluster-cell-group {
  min-width: 0; padding: 8px 9px; border: 1px solid var(--line);
  border-radius: var(--radius-sm); background: var(--card);
}
.cluster-cell-group h4 {
  margin: 0 0 6px; font-size: 11px; font-weight: 700; letter-spacing: .03em;
  text-transform: uppercase; color: var(--muted); overflow-wrap: anywhere;
}
.cluster-cell-group .check-grid {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); gap: 5px;
}
.cluster-cell-group .check-chip { padding: 5px 7px; border-radius: var(--radius-sm); font-size: 12px; gap: 6px; }
.cluster-modal-foot { margin-top: 10px; padding-top: 10px; border-top: 1px dashed var(--line); }
.modal-body .cluster-modal-foot form.modal-danger { margin: 0; padding: 0; border: 0; }
.modal-body .cluster-modal-foot form.modal-danger > .actions { margin: 0; padding: 0; border: 0; }

@media (max-width: 640px) {
  .pastor-main { grid-template-columns: auto minmax(0, 1fr); align-items: start; padding: 12px 14px; }
  .pastor-actions { grid-column: 1 / -1; justify-content: flex-start; }
  .pastor-phone { grid-column: 1 / -1; flex-direction: row; align-items: baseline; gap: 6px; }
  .pastor-actions { align-self: start; }
  .cluster-card-main { grid-template-columns: minmax(0, 1fr) auto; align-items: start; padding: 12px 14px; }
  .cluster-card-pastor { grid-column: 1 / -1; flex-direction: row; align-items: baseline; gap: 6px; }
  .cluster-card-actions { align-self: start; }
  .cluster-cell-strip { padding: 8px 14px 10px; }
  .cluster-empty-line { padding: 8px 14px 10px; }
  .cluster-cell-groups { grid-template-columns: 1fr; max-height: 220px; }
}

/* ---------- supervision + regional cards on the organization page ---------- */
.org-supervision { margin: 8px 0 4px; padding: 9px 11px; border-radius: var(--radius-sm); background: var(--field-bg); border: 1px dashed var(--line); }
.org-supervision-title { display: block; margin-bottom: 6px; font-size: 12px; font-weight: 700; letter-spacing: .02em; text-transform: uppercase; color: var(--muted); }
.org-supervision .org-mini-list { margin: 0; }
.org-unassigned { margin-top: 4px; }

/* townships inside a regional church card */
.org-regional-township { padding-top: 10px; border-top: 1px dashed var(--line); }
.org-regional-township-head { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
.org-regional-township-head .org-township-name { font-weight: 700; }
.org-regional-township .org-supervision { margin: 8px 0 6px; }

/* ---------- position change history ---------- */
.badge.warn { background: var(--warn-bg); color: var(--warn-ink); }
.history-list { display: grid; gap: 10px; }
.history-item { padding: 14px 16px; }
.history-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; font-size: 12px; color: var(--muted); }
.history-main { display: flex; flex-wrap: wrap; align-items: baseline; gap: 8px; margin-top: 6px; }
.history-main strong { font-size: 15px; overflow-wrap: anywhere; }
.history-main code { font-size: 12px; }
.history-detail { margin: 6px 0 0; font-size: 13px; }
.history-changes { margin: 8px 0 0; padding: 0; list-style: none; display: grid; gap: 3px; font-size: 12.5px; }
.history-changes li { display: flex; flex-wrap: wrap; gap: 6px; align-items: baseline; }
.history-changes .org-role-label { min-width: 96px; }
.history-old { color: var(--muted); text-decoration: line-through; }

/* ---------- vacancy report ---------- */
.vacancy-progress { padding: 14px 16px; margin-bottom: 16px; }
.vacancy-progress-head { display: flex; justify-content: space-between; margin-bottom: 6px; font-size: 13px; }
.vacancy-bar { height: 8px; border-radius: 999px; background: var(--field-bg); overflow: hidden; }
.vacancy-bar > span { display: block; height: 100%; background: var(--brand); border-radius: inherit; }
.vacancy-group { margin-bottom: 16px; }
.vacancy-rows { display: grid; gap: 4px; }
.vacancy-row { padding: 12px 0; border-top: 1px solid var(--line); }
.vacancy-row:first-child { border-top: 0; padding-top: 4px; }
.vacancy-row-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
.vacancy-row-head h3 { margin: 0 0 2px; font-size: 15px; overflow-wrap: anywhere; }
.vacancy-row-head p { margin: 0; }
.vacancy-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
.vacancy-chip { display: inline-block; padding: 3px 9px; border-radius: 999px; border: 1px solid var(--line); background: var(--warn-bg); color: var(--warn-ink); font-size: 12px; }
.vacancy-foot { margin-top: 6px; }

.dept-add { margin-bottom: 18px; padding: 18px 20px; }
.dept-add h2 { margin: 0 0 2px; }
.dept-list { display: grid; gap: 14px; }
.dept-row { padding: 16px 18px; }
.dept-row-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
.dept-row-head h3 { margin: 0 0 2px; font-size: 16px; }
.dept-row-head p { margin: 0; }
.dept-roles { display: grid; gap: 4px; margin: 10px 0; }
.dept-card-v2 .dept-roles { margin: 0; padding-top: 9px; border-top: 1px dashed var(--line); }
.dept-card-v2.is-inactive { opacity: .72; }
/* Department list view: identity, facts, roles and actions read as one row. */
.hh-grid.is-list .dept-card-v2 {
  grid-template-columns: minmax(190px, 1.1fr) minmax(0, 1.5fr) minmax(0, 1.7fr) auto;
  align-items: center;
}
.hh-grid.is-list .dept-card-v2 .hh-card-head { grid-column: 1; }
.hh-grid.is-list .dept-card-v2 .hh-facts {
  grid-column: 2; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 2px 14px;
}
.hh-grid.is-list .dept-card-v2 .dept-roles { grid-column: 3; padding-top: 0; border-top: 0; }
.hh-grid.is-list .dept-card-v2 .hh-card-actions {
  grid-column: 4; grid-row: 1; align-self: center; margin: 0; padding: 0; flex-wrap: nowrap;
}
@media (max-width: 1180px) {
  .hh-grid.is-list .dept-card-v2 { grid-template-columns: minmax(0, 1fr) auto; }
  .hh-grid.is-list .dept-card-v2 .hh-facts,
  .hh-grid.is-list .dept-card-v2 .dept-roles { grid-column: 1 / -1; }
  .hh-grid.is-list .dept-card-v2 .hh-card-actions { grid-column: 2; grid-row: 1; }
}
.dept-roles > div { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
.dept-roles dt { color: var(--muted); font-size: 12px; }
.dept-roles dd { margin: 0; font-size: 13px; font-weight: 600; text-align: right; overflow-wrap: anywhere; }
.dept-fields { gap: 10px 14px; }
.dept-active { display: flex; align-items: center; gap: 8px; align-self: end; min-height: 38px; font-size: 13px; }
.dept-active input { width: auto; }
.dept-inactive { opacity: .75; }
.dept-row .actions { margin-top: 12px; }
/* ---------- organization chart ---------- */
.org-chart { margin-bottom: var(--card-gap); padding: var(--card-pad-y) var(--card-pad-x) var(--space-6); overflow: hidden; overflow: clip; }

/* Home Cell hierarchy: supervisor team, then cell leaders, grouped by state
   and by cluster (or township when a cell has no cluster). */
/* Full leadership flow on Home Cell Structure: church-wide leaders flow down
   into state/cluster supervisor teams and their Home Cell leader nodes. */
.org-flow { padding-bottom: 18px; }
/* Below the card row width the tree stacks and there is nothing to join to,
   so the stem waits for the wide layout. */
.org-flow-line { display: none; width: 2px; height: 18px; margin: 0 auto; background: var(--connector); border-radius: 2px; }
.org-flow-state { margin-top: 6px; }
.org-flow-state + .org-flow-state { margin-top: 20px; padding-top: 20px; border-top: 1px dashed var(--line); }
.org-flow-state-head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: center; gap: 5px 12px; margin-bottom: 16px; text-align: center; }
.org-flow-state-name { padding: 5px 16px; border-radius: 999px; background: var(--chip-brand-bg); color: var(--link); font-weight: 700; font-size: 15px; }
.org-flow-clusters { display: flex; flex-direction: column; gap: 12px; scroll-margin-top: var(--sticky-top); }
/* Home Cell chooser inside a cluster: buttons on wide screens, a dropdown on
   phones, so only the chosen cell's structure is open at a time. */
.hc-cells { display: grid; gap: 10px; padding-top: 14px; position: relative; }
.hc-cells-buttons { display: none; flex-wrap: wrap; gap: 8px; }
.hc-cell-btn {
  display: flex; flex-direction: column; gap: 1px; min-width: 160px;
  padding: 8px 12px; border: 1px solid var(--line); border-radius: var(--radius);
  color: inherit; text-decoration: none; font-size: 13px;
}
.hc-cell-btn-name { font-weight: 600; color: var(--link); }
.hc-cell-btn-meta { font-size: 12px; color: var(--muted); }
.hc-cell-btn-fill .org-fill-track { width: 40px; height: 4px; }
a.hc-cell-btn:hover { border-color: var(--brand); }
a.hc-cell-btn.is-active { border-color: var(--brand); background: var(--chip-brand-bg); }
a.hc-cell-btn:focus-visible { outline: 2px solid var(--brand); outline-offset: 1px; }
/* Gap filter above the Home Cell chart: pick the cells that need attention. */
.org-gap-filter { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 8px; }
.org-gap-filter-label { display: grid; gap: 3px; min-width: 190px; }
.org-gap-filter-label select { width: 100%; }
.org-gap-count { color: var(--muted); font-size: 12px; white-space: nowrap; padding-bottom: 8px; }
/* Fill summary: one compact bar plus count per cluster card and per cell button,
   so the staffing level is readable without opening each structure. */
.org-fill { display: inline-flex; align-items: center; gap: 7px; flex: none; }
.org-fill-track { display: block; width: 52px; height: 5px; border-radius: 999px; background: var(--field-bg); overflow: hidden; }
.org-fill-bar { display: block; height: 100%; border-radius: 999px; background: var(--brand); }
.org-fill-bar.is-full { background: var(--ok-ink); }
.org-fill-text { color: var(--muted); font-size: 12px; white-space: nowrap; }
.org-fill-text b { color: var(--ink); font-weight: 700; }
.hc-cell-btn-fill { display: flex; align-items: center; gap: 6px; margin-top: 2px; color: var(--muted); font-size: 12px; }
.hc-cell-btn-fill b { color: var(--ink); font-weight: 700; }
.hc-cell-btn-fill-text { white-space: nowrap; }
/* A vacant role row is the action: it opens the assign dialog for this cell. */
.org-tree-action { color: inherit; text-decoration: none; cursor: pointer; position: relative; padding-right: 30px; }
.org-tree-action::after {
  content: "→"; position: absolute; right: 10px; top: 50%; transform: translateY(-50%);
  color: var(--muted); font-size: 13px; transition: transform .15s ease, color .15s ease;
}
.org-tree-action:hover { border-color: var(--link); background: var(--chip-brand-bg); }
.org-tree-action:hover::after, .org-tree-action:focus-visible::after {
  color: var(--link); transform: translateY(-50%) translateX(2px);
}
.org-tree-action:focus-visible { outline: 2px solid var(--link); outline-offset: 2px; }
.hc-cell-select-label { display: grid; gap: 4px; max-width: 340px; }
.hc-cell-select-label select { width: 100%; }
@media (min-width: 961px) {
  /* The Home Cell cards hang from the team on the same bus-and-stem
     connectors: one stem out of the structure, a bus between the cards and a
     stem down into each one, so the whole card reads as one hierarchy. */
  .org-flow-line { display: block; }
  .hc-cells { padding-top: 0; }
  .hc-cells-buttons {
    display: flex; align-items: flex-start; justify-content: center;
    gap: 22px; padding-top: 28px; position: relative;
  }
  .hc-cells-buttons::before {
    content: ""; position: absolute; top: 0; left: 50%; margin-left: -1px;
    width: 2px; height: 14px; background: var(--connector); border-radius: 2px;
  }
  .hc-cell-branch { position: relative; }
  .hc-cell-branch::before {
    content: ""; position: absolute; top: -14px; left: 50%; margin-left: -1px;
    width: 2px; height: 14px; background: var(--connector); border-radius: 2px;
  }
  .hc-cell-branch::after {
    content: ""; position: absolute; top: -14px; height: 2px; left: -11px; right: -11px;
    background: var(--connector); border-radius: 2px;
  }
  .hc-cell-branch:first-child::after { left: 50%; }
  .hc-cell-branch:last-child::after { right: 50%; }
  .hc-cell-branch:only-child::after { display: none; }
  .hc-cells-select { display: none; }
}
/* The chosen Home Cell's structure, drawn inside its own cluster card so the
   chosen card stays open and picking another cell swaps it in place. */
.org-cell-panel {
  margin-top: 16px; padding: 14px 16px 16px;
  border: 1px solid var(--line); border-radius: var(--radius);
  background: var(--card); scroll-margin-top: 84px;
}
.org-cell-panel-head { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 12px; }
.org-cell-panel-title { min-width: 0; }
.org-cell-panel-title h3 {
  display: flex; flex-wrap: wrap; align-items: center; gap: 8px;
  margin: 3px 0 4px; font-size: 17px; line-height: 1.35; overflow-wrap: anywhere;
}
.org-cell-panel-path { margin: 0; color: var(--muted); font-size: 12px; line-height: 1.55; overflow-wrap: anywhere; }
.org-cell-panel-close {
  display: inline-flex; align-items: center; gap: 6px; flex: none;
  padding: 4px 10px; border: 1px solid var(--line); border-radius: 999px;
  background: var(--card); color: var(--muted); font-size: 12px; font-weight: 600;
  text-decoration: none;
}
.org-cell-panel-close:hover { color: var(--ink); border-color: var(--line-strong, var(--line)); }
.org-cell-panel-close:focus-visible { outline: 2px solid var(--link); outline-offset: 2px; }
.org-cell-panel-facts {
  display: flex; flex-wrap: wrap; align-items: baseline; gap: 8px 18px;
  margin: 12px 0 14px; padding: 9px 0;
  border-top: 1px solid var(--line); border-bottom: 1px solid var(--line);
  color: var(--muted); font-size: 12.5px;
}
.org-cell-fact b { color: var(--ink); font-size: 14px; }
.org-cell-panel-members { margin-left: auto; color: var(--link); font-weight: 600; text-decoration: none; }
.org-cell-panel-members:hover { text-decoration: underline; }
.org-cell-panel-body { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(200px, 1fr); gap: 22px; align-items: start; }
.org-cell-panel-body h4 {
  margin: 0 0 8px; color: var(--muted); font-size: 11px; font-weight: 700;
  letter-spacing: .05em; text-transform: uppercase;
}
.org-cell-panel-side { min-width: 0; padding-left: 20px; border-left: 1px solid var(--line); }
@media (max-width: 960px) {
  .org-cell-panel-body { grid-template-columns: 1fr; }
  .org-cell-panel-side { padding-left: 0; border-left: 0; padding-top: 14px; border-top: 1px solid var(--line); }
}
/* Position tree: one column with connector lines, so the chain from the Home
   Cell leader down to each assistant role reads as one hierarchy. */
.org-tree, .org-tree-kids { list-style: none; margin: 0; padding: 0; }
.org-tree { display: grid; gap: 6px; max-width: 560px; }
.org-tree-kids {
  display: grid; gap: 6px; margin: 6px 0 0 9px; padding-left: 14px;
  border-left: 2px solid var(--connector);
}
.org-tree-node { position: relative; }
.org-tree-kids > .org-tree-node::before {
  content: ""; position: absolute; top: 17px; left: -16px; width: 16px; height: 2px;
  background: var(--connector); border-radius: 2px;
}
.org-tree-role {
  display: flex; flex-direction: column; gap: 1px; min-width: 0;
  padding: 6px 10px; border: 1px solid var(--line); border-radius: var(--radius-sm);
  background: var(--row-alt, rgba(15,23,42,.025)); font-size: 12.5px; line-height: 1.45;
}
.org-tree-role .org-role-label { font-size: 12px; font-weight: 650; letter-spacing: .04em; text-transform: uppercase; }
.org-tree-role a { color: var(--ink); font-weight: 600; text-decoration: none; overflow-wrap: anywhere; }
.org-tree-role a:hover { color: var(--link); text-decoration: underline; }
.org-tree-node.is-lead > .org-tree-role { border-color: var(--brand); background: var(--chip-brand-bg); }
.org-tree-node.is-vacant > .org-tree-role { border-style: dashed; }
.org-tree-node.is-vacant > .org-tree-role .muted::before {
  content: ""; display: inline-block; width: 6px; height: 6px; margin-right: 6px;
  border-radius: 50%; background: var(--vacant-dot); vertical-align: middle;
}
.org-family-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 2px; }
.org-family-list > li {
  display: flex; align-items: baseline; justify-content: space-between; gap: 10px;
  padding: 6px 0; border-bottom: 1px dashed var(--line); font-size: 13px;
}
.org-family-list > li:last-child { border-bottom: 0; }
.org-family-name {
  display: inline-flex; align-items: baseline; gap: 6px; min-width: 0;
  color: var(--ink); font-weight: 600; text-decoration: none; overflow-wrap: anywhere;
}
.org-family-name:hover { color: var(--link); text-decoration: underline; }
@media (prefers-reduced-motion: no-preference) {
  .org-cell-panel { animation: cellPanelIn .34s cubic-bezier(.2, .7, .3, 1) both; }
  @keyframes cellPanelIn {
    from { opacity: 0; transform: translateY(-8px); }
    to { opacity: 1; transform: none; }
  }
}
.org-flow-cluster { min-width: 0; padding: 14px; border: 1px solid var(--line); border-radius: var(--radius); background: var(--row-alt, rgba(15,23,42,.025)); }
.org-flow-cluster > summary { list-style: none; cursor: pointer; }
.org-flow-cluster > summary::-webkit-details-marker { display: none; }
.org-flow-cluster-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; margin-bottom: 0; }
.org-flow-cluster-head:hover .org-flow-cluster-name { color: var(--link); }
.org-flow-cluster-title { display: flex; flex-direction: column; min-width: 0; }
.org-flow-cluster-name { margin: 2px 0 0; font-size: 15px; font-weight: 700; line-height: 1.4; overflow-wrap: anywhere; }
.org-flow-cluster-meta { display: flex; align-items: center; gap: 8px; flex: none; }
.org-flow-chev { color: var(--muted); font-size: 12px; line-height: 1; transition: transform .15s ease; }
/* On a phone the meta row (bar, counts, chevron) used to squeeze the cluster
   name into a 56px column: give the name its own line and the meta the next. */
@media (max-width: 420px) {
  .org-flow-cluster-head { flex-wrap: wrap; position: relative; padding-right: 18px; }
  .org-flow-cluster-title { flex: 1 1 100%; }
  .org-flow-cluster-meta { flex: 1 1 100%; flex-wrap: wrap; justify-content: flex-start; row-gap: 4px; }
  .org-flow-cluster-meta .muted { white-space: nowrap; }
  /* Keep the chevron in the card corner instead of letting it wrap alone
     below the role/cell counts on a narrow phone. */
  .org-flow-chev { position: absolute; top: 8px; right: 2px; }
}
.org-flow-cluster[open] .org-flow-chev { transform: rotate(180deg); }
/* Clusters are a single-column accordion: every card has the full width, so
   opening one never leaves a half-empty grid row beside it. */
.org-flow-cluster[open] > summary {
  position: sticky; top: var(--sticky-top); z-index: 4;
  margin: -6px -6px 0; padding: 6px;
  background: var(--card);
  border-bottom: 1px solid var(--line);
  border-radius: var(--radius) var(--radius) 0 0;
}
.org-flow-back {
  display: inline-flex; align-items: center; gap: 5px;
  margin: 4px 0 2px; padding: 2px 0;
  color: var(--muted); font-size: 12.5px; font-weight: 600; text-decoration: none;
}
.org-flow-back:hover { color: var(--link); text-decoration: underline; }
/* The card holding the chosen Home Cell keeps a brand edge, so it is obvious
   which cluster the open structure belongs to. */
.org-flow-cluster.is-active { border-color: var(--brand); box-shadow: inset 0 0 0 1px var(--chip-brand-bg); }
@media (prefers-reduced-motion: no-preference) {
  .org-flow-cluster[open] .org-flow-cluster-body { animation: clusterOpen .28s ease-out both; }
  @keyframes clusterOpen {
    from { opacity: 0; transform: translateY(-8px); }
    to { opacity: 1; transform: none; }
  }
}
.org-flow-cluster-body { padding-top: 6px; }
/* Cluster hierarchy: the pastor sits above the team, the supervisor under the
   pastor and the assistant roles under the supervisor. The connectors are the
   leadership tree's branches (org-branch-kids): a parent drops a stem into a
   bus and every child hangs off that bus. */
.org-flow-tree { width: 100%; }
.org-flow-pastor { display: flex; justify-content: center; }
.org-flow-team .org-node { width: 168px; min-width: 140px; padding: 8px 5px; }
.org-flow-team .org-node-lead { width: 190px; }
@media (max-width: 760px) {
  .org-flow-team .org-node { width: 190px; }
  .org-flow-team .org-node-lead { width: 205px; }
}
@media (max-width: 520px) {
  .org-flow-team { flex-wrap: wrap; justify-content: center; }
  .org-flow-team > .org-branch { width: 100%; }
  .org-flow-team .org-node,
  .org-flow-team .org-node-lead { width: 100%; max-width: none; flex-direction: row; justify-content: flex-start; text-align: left; gap: 10px; }
  .org-flow-team .org-node .org-node-role { order: 1; }
  .org-flow-team .org-node .org-node-name { order: 2; margin-left: auto; text-align: right; }
  .org-flow-team .org-node-name .muted { white-space: nowrap; }
  /* A wrapped row cannot draw one straight bus, so the stems go with it. */
  .org-flow-team::before, .org-flow-team > .org-branch::before, .org-flow-team > .org-branch::after {
    display: none;
  }
}
@media (max-width: 360px) {
  /* The vacant avatar takes the width the role name needs on a small phone. */
  .org-flow-team .org-node .org-avatar { display: none; }
  .org-flow-team .org-node { padding: 8px 10px; }
}
.position-subsection { margin: 0 0 12px; padding: 10px 11px; border: 1px dashed var(--line); border-radius: var(--radius-sm); background: var(--card); }
.position-subsection h4 { margin: 0 0 3px; font-size: 13px; }
.position-subsection-title { display: flex; align-items: center; gap: 6px; }
.position-subsection .form-grid { margin-top: 8px; }
.page-head-actions { align-items: stretch; }
.page-head-actions .btn { min-height: 34px; }
/* Phones: header action buttons keep the 40px touch height, like small buttons. */
@media (max-width: 640px) {
  .page-head-actions .btn { min-height: 40px; }
}
.org-page-head { align-items: flex-start; }
.org-page-head .page-head-actions { flex: 1 1 100%; width: 100%; justify-content: flex-start; gap: 6px; flex-wrap: nowrap; }
.org-page-head .page-head-actions .btn { padding: 6px 9px; font-size: 12.5px; }
@media (max-width: 700px) {
  .org-page-head .page-head-actions { flex-wrap: wrap; }
}
@media (max-width: 640px) {
}

.org-node {
  position: relative; display: flex; flex-direction: column; align-items: center; gap: 6px;
  width: 208px; min-width: 160px; padding: 16px 14px 14px; text-align: center;
  background: var(--card); border: 1px solid var(--hairline);
  border-radius: calc(var(--radius) + 4px);
  box-shadow: 0 0 0 1px var(--node-ring), var(--elev-1);
}
.org-node-lead {
  width: 248px;
  box-shadow: inset 0 3px 0 var(--brand), 0 0 0 1px var(--node-ring), var(--elev-1);
}
/* Vacant slots read as an outline; filled ones are solid cards. */
.org-node-vacant { border-style: dashed; background: transparent; box-shadow: none; }
/* Leadership tree: any depth. The parent drops a short stem into a bus that runs
   between its children's centres, and every child hangs from that bus. */
.org-forest {
  display: flex; flex-wrap: wrap; justify-content: center; align-items: flex-start;
  gap: var(--space-7);
  padding: var(--space-5) var(--space-2) var(--space-4);
}
.org-branch { display: flex; flex-direction: column; align-items: center; position: relative; }
.org-branch-kids {
  display: flex; align-items: flex-start; justify-content: center;
  gap: 22px; padding-top: 28px; position: relative;
}
.org-branch-kids::before {
  content: ""; position: absolute; top: 0; left: 50%; margin-left: -1px;
  width: 2px; height: 14px; background: var(--connector); border-radius: 2px;
}
.org-branch-kids > .org-branch { position: relative; }
.org-branch-kids > .org-branch::before {
  content: ""; position: absolute; top: -14px; left: 50%; margin-left: -1px;
  width: 2px; height: 14px; background: var(--connector); border-radius: 2px;
}
.org-branch-kids > .org-branch::after {
  content: ""; position: absolute; top: -14px; height: 2px; left: -11px; right: -11px;
  background: var(--connector); border-radius: 2px;
}
.org-branch-kids > .org-branch:first-child::after { left: 50%; }
.org-branch-kids > .org-branch:last-child::after { right: 50%; }
.org-branch-kids > .org-branch:only-child::after { display: none; }
@media (max-width: 760px) {
  .org-forest { padding: var(--space-4) var(--space-2); gap: var(--space-5); }
  .org-branch-kids {
    flex-direction: column; align-items: flex-start; gap: 14px;
    padding: 16px 0 0 16px;
  }
  .org-branch-kids::before { height: 16px; }
  .org-branch-kids > .org-branch { align-items: flex-start; }
  .org-branch-kids > .org-branch::before,
  .org-branch-kids > .org-branch::after { display: none; }
  .org-node, .org-node-lead { width: min(260px, 100%); }
}

/* A vacant node is the place to act: the whole card opens the assign dialog. */
.org-node-action {
  color: inherit; text-decoration: none; cursor: pointer;
  transition: border-color .12s ease, box-shadow .12s ease, transform .12s ease;
}
.org-node-action:hover {
  border-color: var(--link); box-shadow: 0 0 0 1px var(--node-ring), var(--hover-shadow);
  transform: translateY(-1px);
}
.org-node-action:focus-visible { outline: 2px solid var(--link); outline-offset: 3px; }
.org-node-lead { width: 240px; }
.org-node-role {
  color: var(--muted); font-size: 12px; font-weight: 650; letter-spacing: .04em;
  line-height: 1.45; text-transform: uppercase;
}
.org-node-name {
  font-size: 15.5px; font-weight: 650; line-height: 1.5;
  letter-spacing: .01em; overflow-wrap: anywhere;
}
.org-node-name a { color: var(--ink); text-decoration: none; }
.org-node-name a:hover { color: var(--link); text-decoration: underline; }
.org-node-vacant { opacity: .88; }
/* Vacancy marker: a dot plus the word, never colour alone. */
.org-node-vacant .org-node-name .muted::before {
  content: ""; display: inline-block; width: 6px; height: 6px; margin-right: 6px;
  border-radius: 50%; background: var(--vacant-dot); vertical-align: middle;
}
.org-avatar {
  display: inline-grid; place-items: center; flex: none; border-radius: 50%; overflow: hidden;
  background: var(--chip-brand-bg); color: var(--brand); font-weight: 700;
  box-shadow: 0 0 0 2px var(--card), 0 0 0 4px var(--line);
}
.org-avatar img { width: 100%; height: 100%; object-fit: cover; display: block; }
.org-avatar.lg { width: 88px; height: 88px; font-size: 30px; }
.org-avatar.md { width: 62px; height: 62px; font-size: 22px; }
.org-avatar.sm { width: 38px; height: 38px; font-size: 14px; box-shadow: 0 0 0 1px var(--card), 0 0 0 2px var(--line); }
/* Photo could not load: fall back to the initial rather than an empty circle. */
.org-avatar.no-photo img { display: none; }
.org-avatar.no-photo::before { content: attr(data-initial); }
.org-avatar.vacant {
  color: var(--muted); background: var(--surface-3);
  box-shadow: 0 0 0 2px var(--card), 0 0 0 4px var(--node-ring);
}
.org-dept-card { gap: 11px; }
.org-dept-head { display: flex; align-items: center; gap: 12px; min-width: 0; }
.org-dept-title { min-width: 0; }
.org-dept-title h3 { margin: 0 0 2px; font-size: 16px; line-height: 1.35; overflow-wrap: anywhere; }
.org-dept-title h3 a { color: var(--ink); text-decoration: none; }
.org-dept-title h3 a:hover { color: var(--link); text-decoration: underline; }
.org-dept-lead { display: flex; flex-direction: column; gap: 3px; padding: 9px 0 0; border-top: 1px solid var(--line); font-size: 13.5px; font-weight: 600; line-height: 1.6; }
.org-dept-lead .org-node-role { line-height: 1.4; }
.org-dept-lead a { color: var(--ink); text-decoration: none; }
.org-dept-lead a:hover { color: var(--link); text-decoration: underline; }
.org-mini-list { display: grid; gap: 7px; }
.org-mini { display: flex; align-items: center; gap: 9px; min-width: 0; font-size: 12.5px; }
.org-mini > div { display: flex; flex-direction: column; min-width: 0; }
.org-mini-role { color: var(--muted); font-size: 10.5px; line-height: 1.4; }
.org-mini a { color: var(--ink); text-decoration: none; overflow-wrap: anywhere; }
.org-mini a:hover { color: var(--link); text-decoration: underline; }
.org-mini.org-vacant { opacity: .72; }
.org-card-link { margin-top: auto; padding-top: 8px; color: var(--link); font-size: 12.5px; font-weight: 600; text-decoration: none; }
.org-card-link:hover { text-decoration: underline; }
.org-cell-lead { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; padding: 9px 0 0; border-top: 1px solid var(--line); font-size: 13.5px; font-weight: 600; }
.org-cell-lead a { color: var(--ink); text-decoration: none; }
.org-cell-lead a:hover { color: var(--link); text-decoration: underline; }
.org-cell-row .org-avatar { margin-right: 2px; }
.dept-detail-leaders { margin-bottom: 16px; padding: 18px 20px; }
.dept-leader { align-items: center; text-align: center; }
.dept-leader a { color: var(--ink); font-weight: 600; text-decoration: none; }
.dept-leader a:hover { color: var(--link); text-decoration: underline; }
.dept-members-card { padding: 18px 20px; }
.dept-members-head {
  display: flex; align-items: flex-start; justify-content: space-between;
  gap: 12px 18px; flex-wrap: wrap; margin-bottom: 12px;
}
.dept-members-head > div:first-child { flex: 1 1 280px; min-width: 0; }
.dept-members-card h2 { margin: 0 0 2px; }
.dept-members-card p { margin: 0; }
.dept-members-count { display: flex; align-items: baseline; gap: 5px; }
.dept-members-count strong { font-size: 28px; line-height: 1; color: var(--brand); }
.dept-members-count span { color: var(--muted); font-size: 12px; }
.dept-members-tbl { min-width: 620px; }
.dept-members-tbl th { white-space: nowrap; }
.dept-members-tbl td { white-space: nowrap; }
.dept-members-tbl td:nth-child(2) { width: 76px; }
.dept-members-tbl td:nth-child(5) { white-space: normal; min-width: 300px; }
.dept-members-tbl a { color: var(--link); font-weight: 600; text-decoration: none; }
.dept-members-tbl a:hover { text-decoration: underline; }
.dept-member-filters { margin: 0 0 14px; gap: 8px; }
.dept-member-filters input[type="search"] { flex: 1 1 220px; max-width: 340px; }
.dept-member-filters select { flex: 0 1 240px; min-width: 132px; }
.dept-member-filters .dept-filter-clear { margin-left: auto; font-size: 12.5px; white-space: nowrap; }
/* Inline role picker: a compact select and one Assign button in the position
   cell, so a department head can be set without leaving the member table. */
.dept-pos-form { display: flex; align-items: center; gap: 6px; margin: 0; min-width: 0; }
.dept-pos-form select {
  height: 32px; min-height: 32px; padding: 0 8px; font-size: 12.5px;
  max-width: 214px; min-width: 0;
}
.dept-pos-form .btn.sm { min-height: 32px; padding: 4px 9px; white-space: nowrap; }
.dept-members-foot { margin: 10px 0 0; font-size: 12.5px; }
.dept-members-foot a { color: var(--link); text-decoration: none; font-weight: 600; }
.dept-members-foot a:hover { text-decoration: underline; }
.dept-card-church {
  display: inline-flex; align-items: center; padding: 1px 8px;
  border: 1px solid var(--line); border-radius: 999px;
  color: var(--muted); font-size: 11.5px; line-height: 1.7;
}
/* Position editor church checkboxes: one chip per church, no dropdown. */
.position-church-field { min-width: 0; }
.position-church-field > .lbl {
  display: block; margin-bottom: 4px; color: var(--ink); font-weight: 600;
}
.position-church-grid { display: flex; flex-wrap: wrap; gap: 6px; }
.position-church-grid .check-chip { padding: 6px 10px; font-size: 13px; }
/* Department editor: names first, then a short order/status row, so the dialog
   reads top-down instead of scattering one small number field into the grid. */
.dept-form { gap: 16px; }
.dept-form-note { margin: -2px 0 0; }
.dept-meta {
  display: grid; grid-template-columns: minmax(120px, 160px) minmax(0, 1fr);
  gap: 12px; align-items: end;
}
.dept-toggle {
  display: flex; align-items: center; gap: 10px; min-width: 0; min-height: 40px;
  padding: 8px 12px; border: 1px solid var(--line); border-radius: var(--radius-sm);
  background: var(--field-bg); color: var(--ink); font-size: 13.5px; cursor: pointer;
  transition: border-color .12s ease, background-color .12s ease;
}
.dept-toggle:hover { border-color: var(--line-strong); }
.dept-toggle:has(input:checked) { border-color: var(--brand); background: var(--chip-brand-bg); }
.dept-toggle input { width: 17px; height: 17px; flex: none; margin: 0; accent-color: var(--brand); }
.dept-toggle-text { font-weight: 600; }
.dept-toggle:has(input:checked) .dept-toggle-text { color: var(--link); }
@media (max-width: 760px) {
  .org-chart { padding: 16px 14px 20px; }
  .org-avatar.lg { width: 76px; height: 76px; font-size: 26px; }
  .org-avatar.md { width: 54px; height: 54px; font-size: 19px; }
}
@media (max-width: 520px) {
  .org-node-lead { width: 100%; flex-direction: column; text-align: center; }
  .org-node-lead .org-node-name { margin-left: 0; text-align: center; }
}
@media (max-width: 640px) {
  .dept-meta { grid-template-columns: 1fr; }
  .dept-members-card { padding: 15px 14px; }
  .dept-member-filters input[type="search"],
  .dept-member-filters select { flex: 1 1 100%; max-width: none; }
  .dept-member-filters .dept-filter-clear { margin-left: 0; }
  /* Phones get one compact card per member instead of a sideways table. */
  .dept-members-card .tbl-wrap { overflow: visible; }
  .dept-members-tbl { display: block; min-width: 0; }
  .dept-members-tbl thead { display: none; }
  .dept-members-tbl tbody { display: grid; gap: 10px; }
  .dept-members-tbl tr {
    display: grid; gap: 4px; padding: 12px 13px;
    border: 1px solid var(--line); border-radius: 12px; background: var(--card);
  }
  .dept-members-tbl td {
    display: grid; grid-template-columns: 96px minmax(0, 1fr); gap: 8px;
    align-items: center; padding: 0; border: 0; white-space: normal; min-width: 0;
  }
  .dept-members-tbl td::before {
    content: attr(data-label); color: var(--muted);
    font-size: 10.5px; font-weight: 600; letter-spacing: .015em; text-transform: uppercase;
    white-space: nowrap;
  }
  .dept-members-tbl td:first-child {
    display: block; padding-bottom: 7px; margin-bottom: 3px;
    border-bottom: 1px solid var(--hairline); font-size: 15.5px;
  }
  .dept-members-tbl td:first-child::before { display: none; }
  .dept-members-tbl td:nth-child(5) { min-width: 0; }
  .dept-members-tbl td.empty-state { display: block; text-align: center; padding: 10px 0; }
  .dept-members-tbl td.empty-state::before { display: none; }
  .dept-pos-form { width: 100%; align-items: stretch; }
  .dept-pos-form select { flex: 1 1 auto; min-width: 0; }
  .dept-add, .dept-row { padding: 14px 16px; }
  .org-lead-grid { grid-template-columns: 1fr 1fr; }
  .dept-row .form-grid { grid-template-columns: 1fr; }
  .dept-active { align-self: start; }
}
.member-role-inline { display: none; }
/* The member list needs about 1180px for every column. Below that the role was
   pushed behind a horizontal swipe (and below 900px it was hidden outright),
   which left tablet/laptop widths with no visible position at all. Until the
   full table fits, the position chip moves under the member's name, so it is
   always on screen and clickable. */
@media (max-width: 1180px) {
  .list-tbl :is(th, td)[data-col="role"] { display: none; }
  .member-role-inline { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; margin-top: 4px; }
  .member-role-inline .position-edit { margin-left: 0; }
}
/* The chip under the name repeats the Position column, so it follows the column
   chooser: with Position switched off, the chip goes away too. */
.members-tbl[data-inline-role="off"] .member-role-inline { display: none; }
/* The position sheet has one layout at every height: the body scrolls as a
   whole and the Save bar is pinned to its bottom edge. No extra padding is
   reserved below the bar: the bar is the last item in the form's flow, so at
   the end of the scroll the last field already sits above it, and easing the
   field higher is what left an empty band under the bar. */
/* The stack above the fields stays compact so that, even in a 500px-high
   window, every tab shows its first field without scrolling: the sheet takes
   almost the full height, the title bar loses its air, and the identity strip,
   the hint and the tab bar tighten up. The role chips run on one line and
   scroll sideways instead of wrapping to three, which was the tallest part. */
.modal-card.has-position { max-height: calc(100vh - 8px); max-height: calc(100dvh - 8px); }
.modal-card.has-position .modal-head { padding: 5px 20px; }
.modal-card.has-position .modal-head h3 { font-size: 16px; }
.position-form .position-hero { padding: 7px 12px; margin-bottom: 6px; gap: 8px; }
.position-form .position-role-chips {
  flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; margin-top: 4px; gap: 4px;
  padding-right: 22px;
}
.position-form .position-role-chips .badge { white-space: nowrap; }
/* A wide sheet has the height to spare, so there the chips wrap and every role
   stays on screen; the sideways row is only for narrow sheets. */
@media (min-width: 1200px) { .position-form .position-role-chips { flex-wrap: wrap; overflow-x: visible; padding-right: 0; } }
/* A chip cut off at the right edge reads as a bug, so the row fades out where
   more chips wait; app.js drops the fade once the row is scrolled to its end. */
.position-form .position-role-chips.is-scrollable:not(.at-end) {
  -webkit-mask-image: linear-gradient(90deg, #000 calc(100% - 44px), transparent);
  mask-image: linear-gradient(90deg, #000 calc(100% - 44px), transparent);
}
.position-form .position-role-chips::-webkit-scrollbar { display: none; }
/* The sheet's one-line rule lives behind an info dot beside the area tabs, so
   it costs no line of its own above them. */
.position-form .position-tabs-row { display: flex; align-items: center; gap: 6px; margin-bottom: 5px; }
.position-form .position-tabs-row .position-tabs { flex: 1 1 auto; min-width: 0; margin-bottom: 0; }
/* A dot in a heading opens one panel above the block it belongs to. Anchored to
   the 16px dot the bubble grew sideways across the words it explains, and on a
   phone it ran past the sheet's edge. */
.position-form .field-tip { position: static; }
.position-form .position-tabs-row,
.position-form .position-subsection-title,
.position-form .position-section-head { position: relative; }
.position-form .field-tip::after { left: 0; right: 0; width: auto; max-width: none; }
.position-form .position-tabs { margin-bottom: 5px; padding: 2px; }
.position-form .position-tab { padding: 6px 10px; }
.position-form .position-section { padding: 9px 11px; }
.position-form .position-section-head { margin-bottom: 5px; }
.position-form .position-notice { padding: 5px 8px; font-size: 11.5px; }
.position-form .position-notice p { margin: 0 0 5px; }
.position-cell { white-space: nowrap; }
.position-cell .position-edit { margin-left: 4px; font-size: 12px; }
/* Laptop widths squeeze this column, and a badge that broke its own name
   ("Home Cell / Leader") made that row three lines tall while its neighbours
   used two. The badge stays whole; the Change link moves to its own line. */
.position-cell .badge { white-space: nowrap; padding-left: 8px; padding-right: 8px; }
.position-member { margin: 0 0 10px; font-size: 15px; }
.position-form .actions { margin-top: 14px; }
/* The position sheet's form sits inside .position-form, so the rule that drops
   the body's bottom padding under a sticky bar (it only matches a form that is
   a direct child of the body) never applied here: 22px of card colour stayed
   below the Save bar and made the footer look twice its height. The bar is the
   last item in the form's flow, so the body reserves no space under it at any
   width: the old phone overhang only lined the bar up while the body scrolled,
   and a sheet too short to scroll showed a strip of card colour beneath it. */
.modal-card.has-position .modal-body { padding-bottom: 0; }
/* The sheet's form is nested, so the rule that clears the form's own bottom
   margin under a sticky bar (it only matches a form that is a direct child of
   the body) missed it: the margin pushed the wrapper past the bar and left a
   strip of card colour under it once the body's padding was gone. */
.modal-body .position-form > form { margin-bottom: 0; }
/* The sheet tightens everything above the fields, so its Save bar is trimmed to
   match: the Save button keeps its field height, the band around it loses the
   extra air. */
.modal-body .position-form form > .actions:last-child {
  padding-top: 8px; padding-bottom: 8px; margin-bottom: 0; bottom: 0;
}
.badge.position { background: var(--chip-brand-bg); color: var(--link); }
/* The role chip opens the position dialog itself, so it carries the link and
   needs its own affordance instead of the removed Change text beside it. */
.position-edit-badge { text-decoration: none; cursor: pointer; }
.position-edit-badge:hover { box-shadow: inset 0 0 0 1px var(--link); }
.position-edit-badge:focus-visible { outline: 2px solid var(--link); outline-offset: 2px; }
@media (max-width: 760px) {
  .org-grid { grid-template-columns: 1fr; }
  .org-cell-row { grid-template-columns: 1fr auto; }
  .org-cell-leader { grid-column: 1 / -1; grid-row: 2; }
  .org-cell-count { grid-column: 2; grid-row: 1; }
}
@media (max-width: 640px) {
  .org-state { padding: 14px 16px; }
  .org-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .org-card { padding: 14px; }
  .quick-ranges { margin-bottom: 10px; }
  .quick-chip { min-height: 34px; padding: 5px 12px; }
}

/* ---------- reports: phone layout ---------- */
/* Five table columns are hard to scan on a phone, so each report becomes a
   card with labelled facts. Desktop keeps the compact table. */
@media (max-width: 640px) {
  .reports-filter-box { margin-bottom: 10px; }
  .reports-filter-box > form.filters {
    padding: 12px; margin: 0; background: var(--card);
    border: 1px solid var(--line); border-top: 0;
    border-radius: 0 0 12px 12px;
  }
  .reports-filter-box > form.filters .actions { margin-top: 0; }
  .reports-filter-box > form.filters input,
  .reports-filter-box > form.filters .actions .btn { min-height: 44px; }
  .reports-filter-box > form.filters select { min-height: 44px; }
  .reports-filter .reports-tabs .btn { min-height: 44px; }
  .reports-filter .reports-quick .quick-chip { min-height: 44px; justify-content: center; padding-left: 10px; padding-right: 10px; }
  .reports-filter-box > summary .range {
    margin-left: 4px; color: var(--muted); font-size: 12.5px; font-weight: 500;
  }

  .reports-wrap { border: 0; border-radius: 0; background: transparent; overflow: visible; }
  table.list-tbl.reports-tbl { min-width: 0; border: 0; background: transparent; }
  .reports-tbl thead { display: none; }
  .reports-tbl tbody { display: grid; gap: 10px; }
  .reports-tbl tr {
    display: block; padding: 12px 14px; background: var(--card);
    border: 1px solid var(--line); border-radius: var(--radius);
    box-shadow: 0 1px 2px rgba(16,24,40,.04);
  }
  .reports-tbl td {
    display: flex; align-items: baseline; justify-content: space-between;
    gap: 14px; padding: 3px 0; border: 0; white-space: normal;
    text-align: right; font-size: 13px; overflow-wrap: anywhere;
  }
  .reports-tbl td::before {
    content: attr(data-label); flex: none; text-align: left;
    color: var(--muted); font-size: 12px; font-weight: 600;
  }
  /* The first-column sticky treatment is only for wide member tables. */
  .reports-tbl td:first-child { position: static; background: transparent; box-shadow: none; }
  .reports-tbl td.report-date, .reports-tbl td.report-title { display: block; padding: 0; text-align: left; }
  .reports-tbl td.report-date::before, .reports-tbl td.report-title::before { display: none; }
  .reports-tbl td.report-date { color: var(--muted); font-size: 12px; }
  .reports-tbl td.report-title { margin: 2px 0 8px; font-size: 15.5px; font-weight: 600; line-height: 1.45; }
  .reports-tbl td.report-title a { color: var(--link); text-decoration: none; }
  .reports-tbl td.report-title a:hover { color: var(--link); text-decoration: underline; }
  .reports-tbl td.report-status { margin-top: 7px; padding-top: 8px; border-top: 1px dashed var(--line); }
  .reports-tbl tr.empty-row { padding: 0; background: transparent; border: 0; box-shadow: none; }
  .reports-tbl tr.empty-row td {
    display: block; padding: 30px 16px; text-align: center;
    background: var(--card); border: 1px solid var(--line); border-radius: var(--radius);
  }
  .reports-tbl tr.empty-row td::before { display: none; }
  .empty-action { margin-top: 12px; }

  /* Keep form controls comfortable to tap. The action row stays in the normal
     flow: a sticky bar covered the Township/title fields while the long form
     was being filled on a phone. */
  .report-form input, .report-form select { min-height: 44px; }
  .report-form-actions {
    margin-top: 18px; padding: 10px; background: var(--card);
    border: 1px solid var(--line); border-radius: var(--radius);
  }
  .report-form-actions .btn { flex: 1 1 0; min-height: 44px; }
}

/* On narrow phones the five English nav labels no longer fit at 13px. Keep
   the primary row intact, compact the report range chips so they do not leave
   one chip stranded, and drop the long generated Home Cell code from the row. */
@media (max-width: 420px) {
  .topbar nav { column-gap: 0; }
  .topbar nav a { padding: 5px 4px; font-size: 12px; }
  .quick-ranges { gap: 4px; }
  .quick-chip { padding: 5px 9px; font-size: 11.5px; }
  .org-code { display: none; }
}

/* On tablets and phones app.js places the menu with viewport coordinates, so
   neither the scrolling nav nor its mask can clip it. */
@media (max-width: 1180px) {
  .nav-admin .nav-menu {
    position: fixed; top: 0; left: 0; right: auto; z-index: 90; min-width: 0;
  }
}

/* On phones the Administration row sits below the five primary links. */
@media (max-width: 640px) {
  .nav-admin {
    display: block; flex-basis: 100%; order: 20;
    /* No left rule: this row starts on its own line, so the divider only read
       as a stray mark beside the label. */
    margin: 3px 0 0;
  }
  /* Members is a primary destination: it stays on the same row as the other
     links, so only Administration gets its own labelled row. */
  .nav-admin.nav-members {
    flex-basis: auto; order: 0; margin: 0; padding-left: 0; border-left: 0;
  }
  .nav-admin > summary { display: inline-flex; padding: 4px 6px; font-size: 12px; line-height: 1.6; }
  .nav-admin .chev { font-size: 9px; }
}

/* ---------- touch photo lightbox ---------- */
.photo-lightbox {
  position: fixed; inset: 0; z-index: 120; display: none; place-items: center;
  padding: 18px; background: rgba(2, 8, 23, .78);
}
.photo-lightbox.on { display: grid; }
.photo-lightbox img {
  display: block; max-width: 100%; max-height: calc(100vh - 96px);
  width: auto; height: auto; border-radius: var(--radius); background: var(--card);
  box-shadow: 0 22px 54px rgba(2, 8, 23, .4);
}
.photo-lightbox-close {
  position: absolute; top: max(12px, env(safe-area-inset-top)); right: 12px;
  display: grid; place-items: center; width: 44px; height: 44px;
  border: 1px solid rgba(255,255,255,.45); border-radius: 999px;
  background: rgba(0,0,0,.35); color: #fff; font-size: 26px; line-height: 1;
  cursor: pointer;
}
body.photo-lightbox-open { overflow: hidden; }

/* ---------- hover preview for member photos ---------- */
.photo-preview-float {
  position: fixed; left: 0; top: 0; z-index: 90;
  width: 240px; height: 240px; overflow: hidden; pointer-events: none;
  background: var(--card); border: 3px solid var(--card); border-radius: 18px;
  box-shadow: 0 0 0 1px var(--line), 0 22px 54px rgba(2, 8, 23, .3);
  opacity: 0; transform: scale(.92);
  transition: opacity .14s ease, transform .14s ease;
}
.photo-preview-float.on { opacity: 1; transform: scale(1); }
.photo-preview-float img { display: block; width: 100%; height: 100%; object-fit: cover; }
img.photo-previewing { outline: 2px solid var(--brand); outline-offset: 2px; }
@media (hover: none), (pointer: coarse) {
  .photo-preview-float { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .photo-preview-float { transition: none; }
}

/* ---------- product-wide visual language ----------
   Shared finish for every page: deep navy surfaces, a blue gradient header,
   larger page titles and calmer, roomier cards. Component styles above still
   own their layout; this layer only unifies colour, radius, spacing and type. */
body { background: var(--bg); }
::selection { background: rgba(37,99,235,.4); color: var(--ink); }
.topbar {
  min-height: 64px; padding: 10px 22px; gap: 18px;
  background: var(--surface); border-bottom: 1px solid var(--hairline);
  box-shadow: var(--elev-1);
}
.topbar .brand { gap: 11px; }
.topbar .brand img { width: 36px; height: 36px; border-radius: var(--radius-sm); }
.topbar .brand-name { font-size: 16.5px; font-weight: 800; letter-spacing: -.015em; }
.topbar nav { gap: 3px; }
.topbar nav a, .topbar nav .nav-admin > summary {
  padding: 8px 14px; border-radius: var(--radius-sm); font-size: 14.5px; font-weight: 500;
}
/* Active nav reads as a brand-accent pill on the surface header, not as a
   lighter patch of a blue bar. */
.topbar nav a.active, .topbar nav a:hover.active {
  background: var(--chip-brand-bg); color: var(--link); font-weight: 600;
  box-shadow: inset 0 0 0 1px var(--line); opacity: 1;
}
.topbar .who { gap: 10px; }
.container { max-width: 1320px; margin: 28px auto 8px; padding: 0 24px; }
/* Wide desktops: use the room for card grids, while tables get a little more
   width so the 14-column member list stops hugging the middle of the screen. */
@media (min-width: 1280px) {
  .container { max-width: 1480px; }
  .container:has(.tbl-wrap) { max-width: 1600px; }
}
/* Desktop dashboard: cap the page so KPI cards and bars do not stretch across
   a 1600px window; tablets keep their existing width. */
@media (min-width: 1181px) {
  .container:has(.dash-head) { max-width: 1320px; }
}
/* 1280–1400px laptops: the member list's role column held several badge rows
   on one line and made the table wider than the viewport. Let those badges
   wrap and tighten the cell gutters so all columns fit without a horizontal
   scrollbar, while keeping the sticky-name behaviour for narrower screens. */
@media (min-width: 1181px) and (max-width: 1500px) {
  .list-tbl th, .list-tbl td { padding: 8px 4px; font-size: 12.5px; }
  .list-tbl th[data-col="role"],
  .list-tbl td[data-col="role"] { width: 185px; max-width: 185px; }
  .list-tbl td[data-col="role"] { white-space: normal; }
  .list-tbl td[data-col="role"] .position-edit { white-space: nowrap; }
  .list-tbl td[data-col="name"] { max-width: 190px; overflow: hidden; text-overflow: ellipsis; }
  .list-tbl td[data-col="group"],
  .list-tbl td[data-col="familyGroup"],
  .list-tbl td[data-col="fellowship"],
  .list-tbl td[data-col="sector"] { white-space: normal; overflow-wrap: anywhere; }
}
/* Very wide desktops (≥1760px): a fixed 1560px cap put wide dead margins back
   beside the content. Use the full width like 1280/1366 laptops; the 1200px
   block's clamp padding keeps a small gutter, capped at 56px per side. */
@media (min-width: 1760px) {
  .container, .container:has(.tbl-wrap) { max-width: none; }
}
/* 1181–1440px laptops (1280 and 1366 are the common sizes): the header ran
   out of room by about 90px, so "Administration" dropped to a second row and
   left an empty strip beside it. Trim the bar's padding, gaps and label sizes
   a little instead, so every nav item stays on one line. */
@media (min-width: 1181px) and (max-width: 1440px) {
  .topbar { padding-left: 16px; padding-right: 16px; gap: 12px; }
  .topbar .brand { gap: 9px; }
  .topbar .brand img { width: 30px; height: 30px; }
  .topbar .brand-name { font-size: 15px; }
  .topbar nav { gap: 1px; }
  .topbar nav a, .topbar nav .nav-admin > summary { padding: 8px 9px; font-size: 14px; }
  .topbar .who { gap: 7px; }
  .topbar .langswitch a { padding: 0 6px; }
}
.page-head { align-items: flex-start; gap: 16px; margin-bottom: 20px; }
.page-head h1 { font-size: 30px; font-weight: 800; letter-spacing: -.035em; line-height: 1.24; }
.page-head h1 .count-pill { margin-left: 10px; font-size: 12px; font-weight: 700; vertical-align: middle; }
.page-sub { margin-top: 5px; font-size: 14px; line-height: 1.6; }
.page-head-actions { gap: 10px; align-items: center; }
.card h1 { font-size: 24px; }
.card h2 { font-size: 17px; }
/* A lone count does not need a tall tile: keep every stat strip (structure
   pages, settings, pastors, vacancies) as one compact row of numbers. */
.stat-grid { gap: 12px; }
.stat { min-height: 0; padding: 13px 16px; gap: 3px; }
.stat .n { font-size: 25px; font-weight: 700; letter-spacing: -.02em; }
.stat .t { font-size: 12.5px; line-height: 1.35; }
.hh-grid { gap: 16px; }
.hh-card {
  padding: 18px 20px; border-radius: var(--radius-lg); gap: 14px;
  background: linear-gradient(180deg, rgba(255,255,255,.02), transparent 46%), var(--card);
}
.hh-card-name, .hh-card-title a { font-size: 17px; font-weight: 700; }
.hh-avatar { border-radius: var(--radius); }
.btn {
  border-radius: var(--radius-sm); padding: 9px 18px; font-weight: 600; letter-spacing: .005em;
  min-height: 42px;
}
.btn.sm { min-height: 34px; padding: 6px 12px; font-size: 13px; }
/* Compact icon actions for dense list rows: label stays in title/aria-label. */
.row-actions-cell { width: 1%; white-space: nowrap; }
.row-icon-actions { display: inline-flex; align-items: center; gap: 6px; }
.row-icon-actions form { display: inline-flex; margin: 0; }
/* Row overflow menu on the member list: the quiet ⋯ trigger keeps a row to
   one primary action, while Assign and Delete wait inside the menu. The menu
   opens below the row so a delete confirm cannot be clipped by the wrapper. */
.row-menu { position: relative; display: inline-block; }
.row-menu > summary { list-style: none; }
.row-menu > summary::-webkit-details-marker { display: none; }
.row-menu-btn { user-select: none; }
.row-menu-list {
  position: absolute; z-index: 45; top: calc(100% + 6px); right: 0;
  min-width: 180px; padding: 6px; display: flex; flex-direction: column; gap: 2px;
  background: var(--card); border: 1px solid var(--line); border-radius: var(--radius);
  box-shadow: 0 14px 34px rgba(2, 8, 23, .25);
}
/* Opened upward when the row sits near the bottom of the screen (see
   initRowMenus in app.js); the menu stays inside the viewport either way. */
.row-menu-list.menu-up { top: auto; bottom: calc(100% + 6px); }
.row-menu-list a, .row-menu-list button {
  display: flex; align-items: center; min-height: 38px; padding: 7px 10px;
  border: 0; border-radius: var(--radius-sm); background: transparent;
  color: var(--ink); font: inherit; font-size: 13.5px; text-align: left;
  text-decoration: none; white-space: nowrap; cursor: pointer;
}
.row-menu-list a:hover { background: var(--chip-bg); }
.row-menu-list form { display: block; margin: 0; }
.row-menu-list form button { width: 100%; color: var(--err-ink); }
.row-menu-list form button:hover { background: var(--err-bg); }
/* Duplicate warning for administrators: a small amber badge beside the row
   actions, so a row that looks like another record is easy to spot. */
.dup-badge {
  display: inline-flex; align-items: center; justify-content: center;
  width: 22px; height: 22px; border-radius: 999px; flex: none;
  background: var(--warn-bg); color: var(--warn-ink);
  font-size: 13px; font-weight: 800; line-height: 1; text-decoration: none;
  box-shadow: inset 0 0 0 1px var(--warn-ink);
}
.dup-badge:hover { text-decoration: none; }
.btn.icon-btn {
  width: 36px; min-width: 36px; height: 36px; min-height: 36px; padding: 0;
  display: inline-flex; align-items: center; justify-content: center;
}
.btn.icon-btn svg { width: 16px; height: 16px; display: block; }
.hh-card-actions .row-icon-actions { flex: 0 0 auto; }
.hh-card-actions .row-icon-actions .btn.icon-btn { flex: 0 0 36px; }
.hh-card-actions .row-icon-actions form { flex: 0 0 auto; }
@media (max-width: 640px) {
  /* Small buttons (list rows, toolbars, head actions) take the normal phone
     height for thumbs; the 44px icon buttons below are the same idea. */
  .btn.sm { min-height: 40px; }
  .btn.icon-btn { width: 44px; min-width: 44px; height: 44px; min-height: 44px; }
  .row-icon-actions { gap: 8px; }
  .hh-card-actions .row-icon-actions .btn.icon-btn { flex: 0 0 44px; }
  .hh-member-actions .btn.icon-btn { flex: 0 0 44px; width: 44px; }
}
.btn:not(.secondary):not(.danger):not(.outline-danger) {
  background: linear-gradient(180deg, #3478f6, var(--brand));
  box-shadow: 0 2px 7px rgba(37,99,235,.28);
}
.btn.secondary { border-color: var(--line-strong); }
input[type=text], input[type=search], input[type=password], input[type=date],
input[type=email], input[type=tel], input[type=url],
input[type=number], input[type=file], select, textarea {
  border-radius: var(--radius-sm);
}
input[type=text], input[type=search], input[type=password], input[type=date],
input[type=email], input[type=tel], input[type=url],
input[type=number], select { height: 42px; }
input:focus, select:focus, textarea:focus {
  outline: 3px solid rgba(37,99,235,.22); border-color: #4f8bf7;
}
.filters { gap: 12px; margin-bottom: 18px; }
.filters input, .filters select { height: 42px; }
th, td { padding: 11px 14px; }
th { font-size: 13px; }
.modal-backdrop { background: rgba(2,6,18,.78); }
.modal-card { border: 1px solid var(--hairline); }
.modal-head { padding: 18px 24px; }
.modal-head h3 { font-size: 19px; font-weight: 700; }
.modal-body { padding: 22px 24px; }
.modal-body form > .actions:last-child {
  margin-left: -24px; margin-right: -24px; margin-bottom: 0; bottom: 0; padding: 14px 24px;
}
/* The bar sits on the card's bottom edge at every width. The -22px margins it
   used on phones only lined up while the body scrolled, so a sheet shorter than
   the viewport kept a strip of card colour under the bar; the body now reserves
   no space under it and the bar's own bottom padding is the air the button
   needs. Matched on any form that ends in the bar, not only one that is a
   direct child: the position sheet wraps its form in .position-form. */
.modal-body:has(form > .actions:last-child) { padding-bottom: 0; }
.modal-body:has(form > .actions:last-child) form:has(> .actions:last-child) { margin-bottom: 0; }
/* The compact editors (New church, New cluster) close with a plain row rather
   than the sticky bar, so the padding-bottom removed above would leave their Add
   button against the card's bottom edge at every width. */
.modal-body .cluster-main-form > .actions:last-child { padding-bottom: 18px; }
/* Desktop: a three-field form should not be mostly chrome. The header and the
   sticky bar are trimmed. Phones keep the roomier values above so the touch
   targets stay large. */
@media (min-width: 761px) {
  .modal-head { padding: 13px 24px; }
  .modal-head h3 { font-size: 17px; line-height: 1.3; }
  .modal-body form > .actions:last-child { padding: 10px 24px; }
}
.flash { border-radius: var(--radius); }
.footer { padding: 30px 16px 38px; font-size: 12.5px; }
@media (max-width: 760px) {
  .topbar { padding: 8px 12px; gap: 8px; }
  .topbar nav {
    /* Wraps onto a second line here: a sideways scroll with a hidden scrollbar
       pushed "Administration" (and the active pill) off screen. */
    order: 3; flex: 1 1 100%; flex-wrap: wrap; overflow: visible;
    padding: 2px 0; row-gap: 2px;
  }
  .topbar nav::-webkit-scrollbar { display: none; }
  .topbar nav a, .topbar nav .nav-admin > summary {
    padding: 6px 10px; font-size: 13.5px; white-space: nowrap;
  }
  .topbar .brand img { width: 32px; height: 32px; }
  .topbar .who { margin-left: auto; gap: 6px; }
  .container { margin-top: 22px; padding: 0 16px; }
  .page-head h1 { font-size: 25px; }
  .card { padding: 18px 18px; }
  .stat { padding: 18px 20px; min-height: 108px; }
  .stat .n { font-size: 31px; }
  /* Match the body's real 22px/24px padding: the fixed 18px insets left a
     strip of card colour down both sides of the phone save bar. The bar is
     already flush at every width, so only the touch-sized padding changes. */
  .modal-body form > .actions:last-child { padding: 13px 24px; }
}
/* ---------- label typography per language ----------
   Uppercase and letter-spacing are Latin-only devices: they destroy Myanmar
   syllable clusters (the base font shapes them as one unit) and Korean has no
   case at all, so tracked micro-labels are kept for English UI only. */
/* ---------- vacant leadership: compact state + assign dialog ----------
   A chart of empty boxes says nothing, so an all-vacant church collapses to
   one prompt that names the problem and opens the assign dialog. */
.org-vacant-state {
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
  gap: var(--space-3) var(--space-5);
  padding: var(--space-4) var(--space-5);
  border: 1px dashed var(--line); border-radius: var(--radius);
  background: var(--surface-3);
}
.org-vacant-state h3 { margin: 0 0 2px; font-size: 15px; }
.org-vacant-state p { margin: 0; }
.org-vacant-count {
  display: inline-flex; align-items: center; gap: 6px;
  color: var(--muted); font-size: 12.5px; font-variant-numeric: tabular-nums;
}
.org-vacant-count::before {
  content: ""; width: 6px; height: 6px; border-radius: 50%; background: var(--vacant-dot);
}

/* Assign-leader dialog: a filter over a scrollable radio list of this
   church's members, so one church never renders the whole registry. The dialog
   is short by nature, so its header, filter and priority row each stay a single
   line tall and the list gets everything left over. */
.modal-body form.assign-form { gap: 10px; }
.assign-hero { align-items: center; gap: 9px; padding: 8px 11px; margin-bottom: 0; }
.assign-hero .position-avatar { width: 30px; height: 30px; font-size: 14px; }
.assign-hero-line { display: flex; flex-wrap: wrap; align-items: baseline; gap: 1px 8px; min-width: 0; }
.assign-hero-role { font-size: 13.5px; line-height: 1.35; color: var(--ink); overflow-wrap: anywhere; }
/* The scope line sits beside the role, so it stays a size that the Myanmar
   region names can still be shaped legibly at. */
.assign-hero .position-hero-home { font-size: 13px; line-height: 1.6; }
.assign-search { margin-bottom: 0; }

/* The region sheet keeps a 520px column on desktop (the church dialog's 620px
   is wider than these short, one-line controls need). Its body takes the height
   left by the header, so the sticky action bar sits below the candidate list
   instead of covering it while the dialog is still short. */
.modal-card.sheet {
  width: min(520px, 100%); height: min(640px, calc(100vh - 40px)); height: min(640px, calc(100dvh - 40px));
  /* The sticky footer paints to the card's edges, so without this the bottom
     corners come out square over the sheet's radius. */
  overflow: hidden;
}
.modal-card.sheet .modal-body { flex: 1 1 auto; min-height: 0; }

/* ---------- region add-leader sheet ----------
   The post's scope and the priority rule sit in one tinted band instead of the
   larger profile hero the church dialog carries; this dialog is about a team,
   not one person. */
.assign-info {
  display: flex; align-items: flex-start; gap: 10px; padding: 12px; margin-bottom: 14px;
  border: 1px solid var(--line); border-radius: 10px;
  background: linear-gradient(145deg, var(--chip-brand-bg), var(--surface));
}
.assign-info-icon {
  flex: none; display: grid; place-items: center; width: 28px; height: 28px;
  border-radius: 50%; background: var(--chip-brand-bg); color: var(--link);
}
.assign-info-icon svg { width: 16px; height: 16px; }
.assign-info-body { min-width: 0; }
.assign-info-line { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 8px; }
.assign-info-line strong { font-size: 13.5px; color: var(--ink); overflow-wrap: anywhere; }
.assign-info-line > span { color: var(--muted); font-size: 13px; }
.assign-info-line > span strong { font-size: 13px; color: var(--ink); }
.assign-info p { margin: 3px 0 0; color: var(--muted); font-size: 11.5px; line-height: 1.5; }
/* Latin-only micro-label: the per-language rule below drops the tracking for
   Myanmar and Korean, where uppercase cannot help. */
.assign-section-title {
  display: flex; align-items: center; gap: 6px; margin: 0 0 2px;
  color: var(--muted); font-size: 11px; font-weight: 700;
  letter-spacing: .07em; text-transform: uppercase;
}
.assign-count {
  display: inline-flex; align-items: center; justify-content: center;
  min-width: 16px; height: 16px; padding: 0 5px; border-radius: 999px;
  background: var(--chip-bg); color: var(--muted);
  font-size: 10px; font-weight: 600; line-height: 1; font-variant-numeric: tabular-nums;
  letter-spacing: 0; text-transform: none;
}
/* The team card sits between the info band and the form, which have no gap of
   their own, so it carries the spacing on both sides. */
.modal-body > .region-holder-list { margin-bottom: 14px; }
.assign-dot { flex: none; width: 8px; height: 8px; border-radius: 50%; background: var(--line-strong); }
.assign-dot.is-holder { background: var(--link); }

/* Priority stepper: a label box, a bare number and two buttons in one 32px
   control. The buttons drive the native input's stepUp()/stepDown(), so the
   value still works with a keyboard, a spinner-free phone keypad and the form.
   .priority-value is deliberately deep enough to beat the global input height. */
.priority-stepper {
  display: flex; align-items: stretch; height: 32px; overflow: hidden;
  border: 1px solid var(--line); border-radius: 8px; background: var(--field-bg);
  transition: border-color .2s ease, box-shadow .2s ease;
}
.priority-stepper:focus-within {
  border-color: var(--link);
  box-shadow: 0 0 0 2px var(--chip-brand-bg);
}
.priority-stepper-label {
  display: flex; align-items: center; padding: 0 10px;
  border-right: 1px solid var(--line); background: var(--surface-3);
  color: var(--muted); font-size: 10.5px; font-weight: 600;
  letter-spacing: .05em; text-transform: uppercase; white-space: nowrap;
}
.priority-stepper-controls { display: flex; align-items: center; }
.stepper-btn {
  display: grid; place-items: center; width: 22px; height: 100%;
  padding: 0; border: 0; background: transparent; color: var(--muted); cursor: pointer;
  transition: background .15s ease, color .15s ease;
}
.stepper-btn:hover { background: var(--surface-2); color: var(--ink); }
.stepper-btn:active { background: var(--line); }
.stepper-btn svg { width: 11px; height: 11px; }
.priority-stepper input.priority-value {
  width: 30px; height: 100%; padding: 0; border: 0; border-radius: 0;
  background: transparent; box-shadow: none;
  color: var(--ink); font-size: 13px; font-weight: 600; text-align: center;
  font-variant-numeric: tabular-nums;
  appearance: textfield; -moz-appearance: textfield;
}
.priority-stepper input.priority-value::-webkit-outer-spin-button,
.priority-stepper input.priority-value::-webkit-inner-spin-button {
  -webkit-appearance: none; margin: 0;
}
.priority-stepper input.priority-value:focus { outline: none; border: 0; box-shadow: none; }

/* Candidate rows: a status dot and the church badge carry the same reading as
   the current-team row. The radio stays in the DOM for selection and the
   keyboard; only its chrome is hidden. */
.assign-row--dot input[type="radio"] {
  position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none;
}
.assign-badge {
  margin-left: auto; max-width: 45%; padding: 2px 7px; border-radius: 4px;
  background: var(--chip-bg); color: var(--muted); font-size: 11px;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.assign-row input:checked + .assign-dot { background: var(--link); }

.assign-footer-priority { display: inline-flex; align-items: center; gap: 6px; }
.assign-footer-priority .field-tip::after { left: 0; right: auto; }
@media (max-width: 640px) {
  .assign-footer-priority .field-tip::after {
    left: auto; right: 0; bottom: calc(100% + 6px); width: max-content; max-width: 240px;
  }
}
/* Phones: the team card stacks so the priority, Save and Delete share one full
   row, and the dialog becomes a bottom sheet. */
@media (max-width: 480px) {
  .modal.sheet { align-items: flex-end; padding: 0; }
  .modal-card.sheet {
    width: 100%; max-width: 100%; height: auto;
    max-height: calc(100vh - 10px); max-height: calc(100dvh - 10px); border-radius: 14px 14px 0 0;
  }
  .region-holder-row { flex-direction: column; align-items: stretch; }
  .region-holder-actions { width: 100%; margin-left: 0; }
  .region-holder-actions form.region-holder-priority { flex: 1 1 auto; }
  .region-holder-actions .priority-stepper { flex: 1 1 auto; }
  .region-holder-actions .priority-stepper-controls { flex: 1; }
  .region-holder-actions .priority-stepper input.priority-value { flex: 1; width: auto; }
  .assign-actions.assign-actions { flex-direction: column; align-items: stretch; }
  .assign-footer-priority, .assign-footer-priority .priority-stepper { width: 100%; }
  .assign-footer-priority .priority-stepper-controls { flex: 1; }
  .assign-footer-priority .priority-stepper input.priority-value { flex: 1; width: auto; }
  .assign-actions-buttons { width: 100%; }
  .assign-actions-buttons .btn { flex: 1; }
  .region-holder-row .btn.sm { flex: 0 0 auto; }
}
/* Short windows: at 530px tall the sheet is 466px, the band and the spacing
   push the candidate list under the sticky footer, and nothing of the list is
   reachable without scrolling. The band drops its explanatory line, the row
   padding and gaps tighten, and the sheet takes the window height so two to
   three candidates stay above the footer. */
@media (max-height: 640px) {
  .modal-card.sheet .modal-head { padding: 8px 18px; }
  .modal-card.sheet .modal-head h3 { font-size: 16px; }
  .modal-card.sheet .modal-body { padding: 8px 14px 0; }
  .modal-card.sheet .assign-info { padding: 6px 9px; margin-bottom: 6px; gap: 8px; }
  .modal-card.sheet .assign-info p { display: none; }
  .modal-card.sheet .assign-info-icon { width: 22px; height: 22px; }
  .modal-card.sheet .assign-info-icon svg { width: 13px; height: 13px; }
  .modal-card.sheet .assign-info-line strong { font-size: 12.5px; }
  .modal-card.sheet .assign-section-title { margin: 0; font-size: 10.5px; }
  .modal-card.sheet .region-holder-list { gap: 4px; margin-bottom: 6px; }
  .modal-card.sheet .region-holder-row { padding: 5px 9px; }
  .modal-card.sheet form.assign-form { gap: 6px; }
  .modal-card.sheet .assign-search input { height: 32px; }
  .modal-card.sheet .assign-hint { display: none; }
  .modal-card.sheet .assign-list { min-height: 146px; padding: 6px; }
  /* The sticky bar's negative margins are cut for the 20px body padding; the
     compact padding here would leave a 6px overhang and a sideways scrollbar. */
  .modal-card.sheet .modal-body form > .actions:last-child {
    margin-left: -14px; margin-right: -14px; margin-bottom: 0; bottom: 0;
    padding: 7px 14px;
  }
}
/* The global 88dvh cap costs a short desktop window ~60px it needs for the
   list; on a phone the sheet is bottom-anchored and sizes to its content. */
@media (max-height: 640px) and (min-width: 481px) {
  .modal.sheet { padding: 8px; }
  .modal-card.sheet { height: calc(100vh - 16px); height: calc(100dvh - 16px); max-height: none; }
}

/* Light theme: --muted is tuned for the white page and falls to 4.1-4.4:1 on
   the tinted band, the inset stepper label and the chips, which is under AA for
   this small text; those labels take a darker slate instead. */
:root[data-theme="light"] :is(
  .assign-info p, .assign-info-line > span, .assign-section-title,
  .assign-count, .priority-stepper-label, .assign-badge, .assign-hint
) { color: #475569; }

/* The priority of the person being added sits in the footer beside Save. The
   current-team rows above already show each holder's own priority, so a second
   full-width Priority field in the body read as the same control twice; the
   rule that used to sit under it is now an info dot on the label. */
.modal-body form > .actions.assign-actions { justify-content: space-between; }
.assign-priority-inline { display: inline-flex; align-items: center; gap: 8px; }
.assign-priority-inline .lbl-row { margin-bottom: 0; }
/* Matches the compact Priority label inside each current-team row, so the two
   priority controls no longer read as different sizes. */
.assign-priority-inline .lbl { margin: 0; font-size: 12.5px; }
.assign-priority-inline input[type="number"] {
  width: 58px; height: 32px; padding: 0 4px; text-align: center;
  font-variant-numeric: tabular-nums;
}
/* The dot sits at the sheet's left edge in this footer, so its bubble grows
   rightwards; the default right-anchored bubble ran off the sheet and was
   clipped by the scrolling body. */
.assign-priority-inline { position: relative; }
.assign-priority-inline .field-tip::after { left: 0; right: auto; }
/* On a phone the dot is far enough right that even a rightward bubble reaches
   past the sheet and adds a horizontal scrollbar to the body. There the bubble
   takes the width of the priority control instead of a fixed 240px. */
@media (max-width: 640px) {
  .assign-priority-inline .field-tip { position: static; }
  .assign-priority-inline .field-tip::after {
    left: 0; right: 0; width: auto; max-width: none; bottom: calc(100% + 6px);
  }
}
.assign-actions-buttons { display: inline-flex; align-items: center; gap: 10px; margin-left: auto; }
/* flex-shrink alone collapsed this to a 17px strip in the taller region
   dialog, leaving the candidates invisible; the list keeps a usable height and
   only then scrolls, with rows pinned to the top. */
.assign-list {
  display: grid; gap: 4px; flex: 1 1 auto; min-height: 120px; max-height: 300px;
  align-content: start; overflow-y: auto; overscroll-behavior: contain;
  /* Keep the scrollbar in its own gutter so it never covers a row's church
     name, and only appears once the list actually scrolls. */
  scrollbar-gutter: stable; scrollbar-width: thin;
  padding: var(--space-2); border: 1px solid var(--line); border-radius: var(--radius);
  background: var(--surface-3);
}
.assign-row {
  display: flex; align-items: center; gap: var(--space-3);
  padding: 8px 10px; border: 1px solid transparent; border-radius: var(--radius-sm);
  background: var(--card); cursor: pointer;
  transition: border-color .12s ease, background .12s ease;
}
.assign-row:hover { border-color: var(--line-strong); background: var(--surface-2); }
.assign-row input { margin: 0; }
/* The chosen candidate keeps the same highlight as the current holder, so the
   list answers "who am I about to add?" before Save is pressed. */
.assign-row:has(input:checked) { border-color: var(--link); background: var(--surface-2); }
.assign-row:has(input:focus-visible) { outline: 2px solid var(--link); outline-offset: -2px; }
.assign-row.is-current { border-color: var(--link); }
.assign-text { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.assign-name { font-weight: 600; min-width: 0; overflow-wrap: anywhere; }
.assign-meta {
  margin-left: auto; color: var(--muted); font-size: 12.5px; white-space: nowrap;
  /* A long Myanmar church name gives way to the person's name instead of
     widening the row. */
  max-width: 45%; overflow: hidden; text-overflow: ellipsis;
}
.assign-empty { padding: var(--space-4); text-align: center; color: var(--muted); }
.assign-hint { margin: 0; color: var(--muted); font-size: 11.5px; }
/* One "clear the post" row, so it must not inherit the candidate list's floor:
   a 120px box holding a single option read as an empty panel. */
.assign-list-clear { margin-top: var(--space-2); min-height: 0; }

/* Nested roles in the Home Cell and Department charts: children hang off their
   parent on a connector rail, the same reading as the church tree — each child
   gets a stem from the rail so it visibly attaches to its parent. */
.org-role-kids {
  margin-left: 12px; padding-left: 10px;
  border-left: 2px solid var(--connector);
  display: grid; gap: 2px;
}
.org-role-kids > * { position: relative; }
.org-role-kids > *::before {
  content: ""; position: absolute; top: 15px; left: -12px; width: 12px; height: 2px;
  background: var(--connector); border-radius: 2px;
}
.org-role-branch { display: grid; gap: 2px; }
.org-role-kids .org-mini { margin-top: 0; }
/* Replace notice: shown in the row that owns the conflict and repeated under the
   list once that member is selected, so the consequence is visible at Save time. */
.assign-row-note { color: var(--warn-ink); font-size: 12px; line-height: 1.5; }
.assign-warn {
  margin: var(--space-3) 0 0; padding: 9px 11px; border-radius: var(--radius-sm);
  background: var(--warn-bg); color: var(--warn-ink); font-size: 12.5px; line-height: 1.6;
}
.assign-warn[hidden] { display: none; }
/* The all-vacant prompt still lists its slots, so the structure never disappears. */
.org-vacant-roles {
  display: flex; flex-wrap: wrap; gap: 6px; margin: 10px 0 0; padding: 0; list-style: none;
}
.org-vacant-roles li {
  padding: 3px 10px; border: 1px dashed var(--line); border-radius: 999px;
  color: var(--muted); font-size: 12px;
}

:not(:lang(en)) :is(
  .org-node-role, .org-church-kicker, .org-supervision-title, .nav-menu-label,
  .pastor-section legend, .detail-item .k, .edit-change .k, .edit-pair .k,
  .regional-candidate-group h4, .cluster-kicker, .cluster-cell-group h4,
  .assign-section-title, .priority-stepper-label
) { text-transform: none; letter-spacing: 0; }

/* ---------- members list on a phone ----------
   Fifteen columns are unreadable on a phone and force a long sideways scroll,
   so the secondary columns step aside and the list keeps the columns that
   identify a member and tell you what you came for: name, age, home cell, status
   and the row actions. Wider screens (and the column chooser) still show them. */
@media (max-width: 900px) {
  .list-tbl :is(th, td):is(
    [data-col="id"], [data-col="phone"], [data-col="state"], [data-col="township"],
    [data-col="marital"], [data-col="role"], [data-col="group"],
    [data-col="familyGroup"], [data-col="fellowship"], [data-col="sector"]
  ) { display: none; }
  /* The remaining columns fit, so drop the forced scroll width. */
  table.list-tbl.members-tbl { min-width: 0; }
}
@media (max-width: 520px) {
  .list-tbl :is(th, td):is([data-col="gender"]) { display: none; }
  .list-tbl :is(th, td) { padding: 10px 10px; }
  .list-tbl td[data-col="name"] { max-width: none; }
  /* Three columns left, so they have to wrap instead of forcing a sideways
     swipe: the name may take two lines and the badge may break after the word. */
  .members-tbl :is(th, td) { padding: 9px 8px; }
  .members-tbl td[data-col="name"],
  .members-tbl td[data-col="status"] { white-space: normal; overflow-wrap: anywhere; }
  .members-tbl td:nth-child(2) { min-width: 0; }
  .members-tbl .row-icon-actions { gap: 4px; }
  /* Role badges and their Change link turn a two-line row into six lines on a
     phone; roles are on the member page, which the row already links to. */
  .members-tbl .member-role-inline { display: none; }
  .members-tbl td[data-col="status"] .badge { white-space: nowrap; }
  /* Delete stays behind the ⋯ menu on a phone too, so a thumb cannot hit it
     by accident while the row is being tapped for Edit. */
  .members-tbl .row-icon-actions .row-menu-list form { display: block; }
}
@media (max-width: 380px) {
  .members-tbl :is(th, td)[data-col="age"] { display: none; }
  .members-tbl .list-avatar { display: none; }
}
/* Touch targets: the header pills and the "View all" links were sized for a
   mouse pointer; on a phone they are the smallest things on the screen. */
@media (max-width: 640px) {
  .topbar .langswitch a { min-height: 36px; padding: 2px 11px; }
  .topbar .who-link { display: inline-flex; align-items: center; min-height: 36px; }
  .dc-head a { display: inline-flex; align-items: center; min-height: 34px; padding: 0 2px; }
  .members-tbl input[type="checkbox"],
  .bulk-check-all { width: 18px; height: 18px; }
  /* Row selection is the one control people tap repeatedly in the list. */
  .members-tbl input[type="checkbox"].bulk-check { width: 24px; height: 24px; min-width: 24px; }
  .members-tbl input[type="checkbox"].bulk-check::before { width: 14px; height: 14px; }
}
@media (max-width: 380px) {
  /* The account block (language pills, username, Sign out) must still fit on a
     320px screen; the taller touch targets pushed it 8px past the edge. */
  .topbar .langswitch a { padding: 2px 7px; min-height: 30px; }
  .topbar .who { gap: 4px; }
  .topbar .who-link { max-width: 72px; padding: 4px 4px; }
  .topbar .who form .btn { padding: 5px 8px; }
}
@media (max-width: 400px) {
  .members-tbl .list-avatar { display: none; }
  .members-tbl td[data-col="age"], .members-tbl th[data-col="age"] { padding-left: 4px; padding-right: 4px; }
}
/* ---------- audit log ----------
   One row per change: when, who, what, device/IP, and the raw request behind
   it. On a phone each row becomes a labelled card. */
/* The audit filters hold seven controls plus the actions. They sit on the same
   card-and-grid pattern as the member filters: five even columns, the search
   spanning two of them, and the buttons filling the tail of the second row, so
   no field is narrower than its neighbours and no band of empty space is left. */
.audit-filter {
  display: grid; gap: 10px 12px; align-items: end;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  padding: 14px 16px; margin-bottom: 0;
  background: var(--card); border: 1px solid var(--hairline);
  border-radius: var(--radius);
}
.audit-filter > .field { flex: none; min-width: 0; max-width: none; margin: 0; }
.audit-filter .field > input, .audit-filter .field > select {
  width: 100%; max-width: none; height: 40px;
}
.audit-filter .audit-q { grid-column: span 2; }
.audit-filter .actions {
  grid-column: span 2; margin: 0; display: flex; align-items: center;
  gap: 10px; justify-content: flex-end;
}
@media (max-width: 900px) {
  .audit-filter { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .audit-filter .audit-q, .audit-filter .actions { grid-column: 1 / -1; }
}
@media (max-width: 640px) {
  .audit-filter { padding: 12px; }
  /* The panel is collapsible behind its summary at this width, so it tucks
     under the summary instead of rounding its own top corners. */
  .filter-box[open] > form.audit-filter { border-top: 0; border-radius: 0 0 var(--radius) var(--radius); }
}
.audit-tbl td { vertical-align: top; }
.audit-when { white-space: nowrap; font-variant-numeric: tabular-nums; color: var(--muted); font-size: 12.5px; }
.audit-user { font-weight: 600; white-space: nowrap; }
.audit-action { font-weight: 600; }
.audit-action.is-warn { color: var(--err-ink); }
.audit-entity {
  margin-left: 6px; padding: 1px 7px; border-radius: 999px;
  background: var(--chip-bg); color: var(--muted); font-size: 11.5px;
}
/* A record with a detail page: the chip is the way into it. */
a.audit-entity.is-link { color: var(--link); text-decoration: none; }
a.audit-entity.is-link:hover { background: var(--chip-brand-bg); text-decoration: underline; }
.audit-summary { display: block; margin-top: 2px; }
.audit-device { font-size: 12.5px; color: var(--muted); white-space: nowrap; }
.audit-ip { display: block; font-size: 11.5px; }
.audit-detail details > summary { cursor: pointer; color: var(--ink); font-size: 12.5px;
  /* Rows are opened by tapping this line; 12px text left it 27px tall. */
  display: list-item; min-height: 36px; padding: 6px 0;
  /* The change line is long (old → new values); keep it inside the cell. */
  white-space: normal; overflow-wrap: anywhere; }
.audit-detail details > summary:hover { color: var(--link); }
.audit-detail details > summary.is-empty { color: var(--muted); }
.audit-ua { margin-top: 6px; font-size: 11.5px; line-height: 1.55; color: var(--muted); overflow-wrap: anywhere; }
@media (max-width: 900px) {
  .audit-wrap { overflow: visible; border: 0; background: transparent; }
  /* Beats the shared "table.list-tbl { min-width: 760px }" phone rule. */
  table.list-tbl.audit-tbl { display: block; min-width: 0; border: 0; background: transparent; }
  .audit-tbl thead { display: none; }
  .audit-tbl tbody { display: grid; gap: 10px; grid-template-columns: minmax(0, 1fr); }
  .audit-tbl tr {
    display: block; padding: 12px 14px; background: var(--card);
    border: 1px solid var(--line); border-radius: var(--radius);
  }
  .audit-tbl td {
    display: flex; align-items: baseline; justify-content: space-between; gap: 14px;
    padding: 3px 0; border: 0; text-align: right; white-space: normal; font-size: 13px;
    overflow-wrap: anywhere;
  }
  .audit-tbl td::before {
    content: attr(data-label); flex: none; text-align: left;
    color: var(--muted); font-size: 12px; font-weight: 600;
  }
  .audit-tbl td.audit-action-cell, .audit-tbl td.audit-detail { display: block; text-align: left; }
  .audit-tbl td.audit-action-cell::before, .audit-tbl td.audit-detail::before { display: none; }
  .audit-tbl td.audit-when { justify-content: flex-start; }
  /* Device + IP are nowrap in the table; on a 320px phone they pushed the
     card past the screen edge. Let them break instead. */
  .audit-tbl td.audit-device { white-space: normal; min-width: 0; }
  /* The IP must stay on one line (it is short); the device text wraps. */
  .audit-tbl .audit-ip { white-space: nowrap; }
}

/* ---------- township short codes ----------
   Four columns, one of them an input. The input sat past the right edge on a
   phone, so below 900px each township becomes a labelled card with a
   full-width field instead of a sideways-scrolling table. */
.codes-tbl td { vertical-align: middle; }
.codes-tbl td input { max-width: 120px; }
@media (max-width: 900px) {
  .codes-wrap { overflow: visible; border: 0; background: transparent; }
  table.list-tbl.codes-tbl { display: block; min-width: 0; border: 0; background: transparent; }
  .codes-tbl thead { display: none; }
  .codes-tbl tbody { display: grid; gap: 10px; grid-template-columns: minmax(0, 1fr); }
  .codes-tbl tr {
    display: block; padding: 12px 14px; background: var(--card);
    border: 1px solid var(--line); border-radius: var(--radius);
  }
  .codes-tbl td {
    display: flex; align-items: center; justify-content: space-between; gap: 14px;
    padding: 3px 0; border: 0; text-align: right; white-space: normal; font-size: 13px;
    overflow-wrap: anywhere;
  }
  .codes-tbl td::before {
    content: attr(data-label); flex: none; text-align: left;
    color: var(--muted); font-size: 12px; font-weight: 600;
  }
  .codes-tbl td.codes-input-cell { display: block; padding-top: 8px; }
  .codes-tbl td.codes-input-cell::before { display: block; margin-bottom: 4px; }
  .codes-tbl td input { max-width: none; width: 100%; }
}

/* ---------- pastor ministry history (timeline) ---------- */
.history-head {
  display: flex; align-items: center; justify-content: space-between;
  gap: 12px; flex-wrap: wrap; margin-bottom: 4px;
}
.history-head h2 { margin: 0; }
.timeline { list-style: none; margin: 14px 0 0; padding: 0; }
.timeline-item {
  position: relative; display: grid; grid-template-columns: 132px minmax(0, 1fr);
  gap: 6px 16px; padding: 0 0 16px 18px; border-left: 2px solid var(--line);
}
.timeline-item:last-child { padding-bottom: 2px; }
.timeline-item::before {
  content: ""; position: absolute; left: -6px; top: 5px; width: 10px; height: 10px;
  border-radius: 50%; background: var(--card); border: 2px solid var(--line-strong);
}
.timeline-item.is-current::before { border-color: var(--link); background: var(--link); }
.timeline-years {
  font-weight: 700; font-size: 13.5px; color: var(--ink);
  font-variant-numeric: tabular-nums; white-space: nowrap;
}
.timeline-role { font-weight: 600; overflow-wrap: anywhere; }
.timeline-church { font-weight: 500; color: var(--muted); }
.timeline-meta { margin-top: 2px; color: var(--muted); font-size: 12.5px; }
.timeline-notes { margin: 6px 0 0; font-size: 13px; white-space: pre-wrap; overflow-wrap: anywhere; }
.timeline-actions { display: flex; gap: 8px; margin-top: 8px; flex-wrap: wrap; }
@media (max-width: 560px) {
  .timeline-item { grid-template-columns: minmax(0, 1fr); }
  .timeline-item { padding-left: 16px; }
}

/* Report detail head: the status chip and the who/when/where line sit under the
   title, so the facts grid is free to hold only the report's timestamps. */
.report-head-main { min-width: 0; }
.report-head h1 { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; }
.report-head h1 .badge { font-size: 12px; font-weight: 600; padding: 3px 10px; }
.report-byline { margin: 6px 0 0; font-size: 13px; color: var(--muted); overflow-wrap: anywhere; }
/* Three fixed columns turn six facts into two clean rows (the auto-fit grid
   left STATUS alone on a second row) and drop the per-item dividers that ended
   at different lengths instead of closing the row. */
.detail-grid.report-facts { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0 24px; }
.detail-grid.report-facts .detail-item { border-bottom: 0; padding: 6px 0 12px; }
.report-tz { margin: 2px 0 0; }
@media (max-width: 760px) {
  .detail-grid.report-facts { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 480px) {
  .detail-grid.report-facts { grid-template-columns: 1fr; }
  .report-head h1 { font-size: 19px; }
  /* Four header buttons do not fit one 390px row: pair them two-by-two with
     full-width tap targets instead of squeezing the labels. Growing lets an
     odd button count (a submitted report hides Edit) fill the last row alone. */
  .report-head .actions { gap: 8px; }
  .report-head .actions .btn,
  .report-head .actions form { flex: 1 1 calc(50% - 4px); min-width: 0; }
  .report-head .actions form .btn { width: 100%; }
  .report-head .actions .btn { min-height: 44px; padding: 9px 10px; font-size: 13.5px; }
}

/* ---------- report detail: counters, document, review panel ---------- */
.report-stats { margin-bottom: var(--card-gap); }
.report-stats .stat .n { font-size: 24px; }
.report-stats .stat .n.is-empty { color: var(--muted); font-weight: 500; }
/* The four narrative fields read as one document: one card, section headings
   and a hairline between sections instead of four boxes with their own padding. */
.report-doc .report-section + .report-section {
  margin-top: 18px; padding-top: 16px; border-top: 1px solid var(--line);
}
.report-doc .report-section h2 { margin: 0 0 8px; }
.report-doc .report-section h3 { margin: 0 0 6px; font-size: 14px; font-weight: 700; color: var(--ink); }
.report-doc .report-body { max-width: 68ch; font-size: 15.5px; line-height: 1.7; }
/* Pending review is a disclosure: open on desktop, folded on phones. */
.review-panel > summary { display: flex; align-items: center; gap: 8px; cursor: pointer; list-style: none; }
.review-panel > summary::-webkit-details-marker { display: none; }
.review-panel > summary .review-title { font-size: 17px; font-weight: 700; }
.review-panel > summary::after { content: "▾"; color: var(--muted); font-size: 11px; }
.review-panel[open] > summary::after { content: "▴"; }
.review-panel[open] > summary { margin-bottom: 8px; }
/* Finished review: who, when and the note they left. */
.review-meta { margin: 0 0 8px; font-size: 13px; color: var(--muted); }
.review-meta strong { color: var(--ink); font-weight: 600; }
.review-done .report-body { max-width: 68ch; }
.review-update { margin-top: 12px; }
.review-update > summary { cursor: pointer; font-size: 13.5px; color: var(--link); }
.review-update[open] > summary { margin-bottom: 10px; }

/* ---------- reports: review flag, drafts ---------- */
.review-flag {
  display: inline-flex; align-items: center; gap: 6px; margin: 0 0 12px;
  padding: 8px 14px; border-radius: 999px;
  background: var(--warn-bg); color: var(--warn-ink);
  font-size: 13px; text-decoration: none; border: 1px solid transparent;
}
.review-flag:hover { border-color: var(--warn-ink); }
.review-flag.is-on { background: var(--card); border-color: var(--warn-ink); }
.draft-banner {
  display: flex; align-items: center; justify-content: space-between;
  gap: 14px; flex-wrap: wrap;
}
.draft-banner p { margin: 3px 0 0; }
.report-draft-hint { margin-top: 8px; }
@media (max-width: 640px) {
  .report-form-actions { flex-wrap: wrap; }
  .report-form-actions .btn { flex: 1 1 44%; }
}

/* ---------- administration: login branding ---------- */
.brand-form { max-width: 720px; }
.brand-form h2 { margin: 0 0 3px; }
.brand-form .form-grid { margin-top: 16px; }
.brand-photo-field {
  margin-top: 18px; padding-top: 16px; border-top: 1px dashed var(--line);
}
.brand-form .actions { margin-top: 18px; }

/* Long member/report forms run several screens on a phone, so the primary save
   action follows the viewport instead of living at the very bottom. */
.form-actions-sticky {
  position: sticky; bottom: 0; z-index: 6;
  display: flex; flex-wrap: wrap; gap: 10px; align-items: center;
  justify-content: flex-end;
  margin-top: 18px; padding: 11px var(--card-pad-x);
  background: var(--card); border-top: 1px solid var(--hairline);
}
/* On a wide screen the buttons sat flush against the card edge, which the fields
   above do not do. A phone has less room, so it gets a smaller inset and the
   buttons lose some side padding to keep the row on one line. In the modal the
   bar sets its own inset. */
@media (max-width: 640px) {
  .form-actions-sticky { padding-left: 12px; padding-right: 12px; }
}
/* The supervision cluster of the chosen Home Cell: read-only, so it reads as a
   quiet line under the select rather than as another field. */
.cluster-hint { margin-top: 2px; }
.cluster-hint::before { content: "◦ "; opacity: .6; }
/* Report form has three actions; when they wrap on a phone keep the rows
   right-aligned so the primary never sits alone on the left. */
.report-form-actions { justify-content: flex-end; }
@media (max-width: 640px) {
  .form-actions-sticky { padding-bottom: max(11px, env(safe-area-inset-bottom)); }
  /* Size each button to its label: splitting the row 50/50 made the longer
     primary wrap onto two or three lines. They only stack when they must, and a
     button alone on the second row keeps its own width (a growing one would
     stretch across the bar). */
  .form-actions-sticky .btn {
    flex: 0 1 auto; white-space: nowrap;
    padding-left: 12px; padding-right: 12px;
  }
}

/* ---------- member + admin lists: phone cards ---------- */
/* Long tables (members, users, roles) become labelled cards on phones so no
   list depends on a horizontal swipe. Column labels come from data-label. */
@media (max-width: 640px) {
  .members-scroll-hint, .admin-scroll-hint { display: none; }
  table.members-tbl, table.admin-tbl {
    display: block; min-width: 0; border: 0; background: transparent;
  }
  .members-tbl thead, .admin-tbl thead { display: none; }
  .members-tbl tbody, .admin-tbl tbody { display: grid; gap: 10px; }
  .members-tbl tbody tr, .admin-tbl tbody tr {
    position: relative; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr));
    /* dense: a full-width field never leaves a hole beside the field before it. */
    grid-auto-flow: row dense;
    gap: 7px 12px; padding: 12px 13px; background: var(--card);
    border: 1px solid var(--line); border-radius: 12px; overflow: hidden;
  }
  .members-tbl tbody td, .admin-tbl tbody td {
    display: block; padding: 0; border: 0; white-space: normal;
    min-width: 0; max-width: none; overflow: visible; text-overflow: clip;
    font-size: 13px; overflow-wrap: anywhere;
  }
  .members-tbl tbody td::before, .admin-tbl tbody td::before {
    content: attr(data-label); display: block; margin-bottom: 1px;
    color: var(--muted); font-size: 10px; font-weight: 700;
    letter-spacing: .035em; text-transform: uppercase;
  }
  .members-tbl td[data-col="name"] {
    position: static; left: auto; z-index: auto; background: transparent; box-shadow: none;
    grid-column: 1 / -1; max-width: none; overflow: visible;
    /* Leaves room for the checkbox and the two icon actions in the top corner:
       48px of icons plus a 6px gap, measured from the card's content edge. */
    padding: 0 108px 8px 0; margin-bottom: 2px;
    border-bottom: 1px solid var(--hairline);
    font-size: 15.5px; white-space: normal;
  }
  .members-tbl td[data-col="name"]::before { display: none; }
  .members-tbl tbody td:first-child {
    position: absolute; top: 11px; left: auto; right: 12px; width: 24px !important;
    height: 24px; padding: 0; z-index: 1;
  }
  .members-tbl tbody td:first-child::before { display: none; }
  /* The card has room for the role again, so it gets its own row instead of
     the compact chip beside the name. */
  .members-tbl tbody td[data-col="role"] { display: block; grid-column: 1 / -1; }
  /* The cards stack, so phone and township fit again; on a phone those are the
     two fields people look a member up by. */
  .members-tbl tbody :is(td)[data-col="phone"],
  .members-tbl tbody :is(td)[data-col="township"] {
    display: block; white-space: normal; overflow-wrap: anywhere;
  }
  /* Home cell is one of the facts you scan for on a phone, so it keeps its own
     full-width line instead of being hidden below 520px. */
  .members-tbl tbody td[data-col="homeCell"] { grid-column: 1 / -1; }
  .members-tbl .member-role-inline { display: none; }
  .admin-tbl tbody td.row-actions-cell {
    grid-column: 1 / -1; display: flex; justify-content: flex-end; width: auto;
    position: static; z-index: auto; background: transparent; box-shadow: none;
    padding-top: 5px; margin-top: 2px; border-top: 1px solid var(--hairline);
  }
  /* Member cards put the edit action beside the row checkbox: a full-width
     action line under every card was mostly empty space. Delete stays on the
     member page, which has its own Delete button. */
  .members-tbl tbody td.row-actions-cell {
    position: absolute; top: 6px; right: 40px; left: auto; width: auto;
    display: flex; align-items: center; justify-content: flex-end;
    padding: 0; margin: 0; border: 0; box-shadow: none; z-index: 1;
    background: transparent;
  }
  .members-tbl tbody td.row-actions-cell .row-menu-list form { display: block; }
  .members-tbl tbody td.row-actions-cell .btn.icon-btn {
    width: 34px; min-width: 34px; height: 34px; min-height: 34px;
  }
  .members-tbl tbody td.row-actions-cell::before,
  .admin-tbl tbody td.row-actions-cell::before { display: none; }
  .members-tbl tbody td.empty-state, .admin-tbl tbody td.empty-state {
    grid-column: 1 / -1; display: block; padding: 12px 0; text-align: center;
  }
  .members-tbl tbody td.empty-state::before,
  .admin-tbl tbody td.empty-state::before { display: none; }
  .admin-tbl .row-icon-actions { margin-left: auto; }
}

/* Login branding: the form and a live copy of the sign-in brand panel. */
.brand-layout {
  display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 400px);
  gap: 18px; align-items: start;
}
.brand-layout .brand-form { margin: 0; }
.brand-preview-col { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
.brand-preview-col h2 { margin: 0; font-size: 15px; }
.brand-preview-col .muted { margin: 2px 0 0; line-height: 1.6; }
.brand-preview {
  min-height: 0; border-radius: 18px; padding: 22px 20px; gap: 18px;
  border: 1px solid var(--line); overflow: hidden;
}
.brand-preview .auth-mark { width: 88px; height: 88px; border-radius: 22px; padding: 7px; }
.brand-preview-title { margin: 0; font-size: 22px; font-weight: 700; line-height: 1.25; letter-spacing: -.02em; color: #fff; }
.brand-preview .auth-lead { font-size: 13px; margin-top: 8px; }
.brand-preview .auth-aside-foot { font-size: 10.5px; padding-top: 12px; }
.dp-pop { position: fixed; z-index: 60; }
.dp-pop[hidden] { display: none; }
.dp-pop .datepicker { display: block; }
@media (max-width: 900px) {
  .brand-layout { grid-template-columns: minmax(0, 1fr); }
}

.dp-pop .datepicker-picker {
  background: var(--surface); color: var(--ink); border: 1px solid var(--line);
  border-radius: 14px; overflow: hidden; min-width: 264px;
  box-shadow: 0 24px 54px rgba(2, 8, 23, .45); font-size: 13px;
}
.dp-pop .datepicker-main { padding: 6px; }
.dp-pop .datepicker-controls button {
  background: transparent; border: 0; color: var(--ink);
  border-radius: 9px; height: 30px; padding: 0 9px; font-size: 13px; font-weight: 600;
  cursor: pointer;
}
.dp-pop .datepicker-controls button:hover { background: var(--surface-2); }
.dp-pop .datepicker-controls button:focus-visible { outline: 2px solid var(--brand); outline-offset: 1px; }
.dp-pop .datepicker-controls button[disabled] { opacity: .4; cursor: default; }
.dp-pop .datepicker-view .dow { color: var(--muted); font-size: 11px; font-weight: 600; height: 28px; line-height: 28px; }
.dp-pop .datepicker-cell { color: var(--ink); height: 32px; line-height: 32px; border-radius: 9px; font-size: 13px; }
.dp-pop .datepicker-cell:hover,
.dp-pop .datepicker-cell.focused { background: var(--surface-2); color: var(--ink); }
.dp-pop .datepicker-cell.prev, .dp-pop .datepicker-cell.next { color: var(--muted); opacity: .7; }
.dp-pop .datepicker-cell.today { box-shadow: inset 0 0 0 1px var(--line-strong); font-weight: 700; }
.dp-pop .datepicker-cell.today:not(.selected) { background: transparent; color: var(--ink); }
.dp-pop .datepicker-cell.selected, .dp-pop .datepicker-cell.selected:hover {
  background: var(--brand); color: var(--brand-ink); font-weight: 700; box-shadow: none;
}
.dp-pop .datepicker-cell.disabled { opacity: .3; }
/* The calendar opens from the field itself, so the native trigger is hidden;
   the input keeps its value format, keyboard entry and validation. */
.dp-input::-webkit-calendar-picker-indicator { opacity: 0; width: 0; height: 0; margin: 0; }

/* iOS Safari zooms the whole page when a focused field's text is under 16px, so
   every form on a phone jumped as soon as you tapped it. Phone-sized screens get
   16px fields; desktop keeps the tighter 13.5-15px sizes. Attribute selectors in
   the :not() list raise specificity above the per-page font rules. */
@media (max-width: 640px) {
  /* :is() keeps the attribute-selector weight for selects and textareas too,
     so the per-page .filters select rules cannot pull them back under 16px. */
  :is(input, select, textarea):not([type="checkbox"]):not([type="radio"]):not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="range"]):not([type="color"]) { font-size: 16px; }
}


/* ---------- native selects ---------- */
/* The platform drew its own grey arrow on a dark field, at a size and offset
   that disagreed with every other control. One chevron, drawn once, keeps the
   filter bars and the church switcher looking like the rest of the form. */
select:not([multiple]) {
  appearance: none; -webkit-appearance: none;
  padding-right: 32px; cursor: pointer;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath fill='none' stroke='%237d8ca4' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round' d='M1 1.5 6 6.5l5-5'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 11px center;
  background-size: 12px 8px;
}
select:not([multiple]):hover { border-color: var(--line-strong); }
select:not([multiple]):disabled { opacity: .6; cursor: not-allowed; }
select option { background: var(--surface-2); color: var(--ink); }
/* Compact select inside a department row keeps its width for the name. */
.dept-pos-form select { padding-right: 22px; background-position: right 6px center; background-size: 9px 6px; }
.org-church-control select { background-color: var(--field-bg); }

/* ---------- organization: regions & churches ---------- */
/* One state/region per fold: a long list of open charts pushed the next state
   far below the fold, so each card starts collapsed except the first. */
.org-region-group {
  border: 1px solid var(--line); border-radius: var(--radius);
  background: var(--card); overflow: hidden; overflow: clip;
}
.org-region-group > summary {
  display: flex; align-items: center; flex-wrap: wrap; gap: 4px 12px;
  min-height: 54px; padding: 12px 16px; cursor: pointer; list-style: none;
  background: var(--surface-3);
}
.org-region-group > summary::-webkit-details-marker { display: none; }
.org-region-group > summary:hover { background: var(--surface-2); }
/* The open region's team and church cards are tall; keep its heading in view
   below the site topbar while scrolling through them. */
.org-region-group[open] > summary {
  position: sticky; top: var(--sticky-top); z-index: 4;
  border-bottom: 1px solid var(--line);
}
.org-region-group-head h3 { margin: 0; font-size: 16px; }
.org-region-group-meta { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 8px; margin-left: auto; }
.org-region-chev { color: var(--muted); font-size: 11px; transition: transform .15s ease; }
.org-region-group[open] > summary .org-region-chev { transform: rotate(180deg); }
.org-region-group-body { padding: 14px 16px 16px; border-top: 1px solid var(--line); }
/* The team used to be its own card; inside the folded state card a second
   frame read as a box in a box, so it flattens into the body. */
.org-region-group-body .org-region-team {
  margin: 0 0 14px; padding: 0; border: 0; background: transparent; box-shadow: none;
}
.org-dot { color: var(--muted); }

/* ---------- organization: family groups ---------- */
.fg-search { margin-bottom: 14px; }
.fg-total { display: flex; flex-wrap: wrap; gap: 4px 16px; margin: 0 0 12px; color: var(--muted); font-size: 12.5px; }
.fg-total b { color: var(--ink); font-variant-numeric: tabular-nums; }
.fg-groups { display: grid; gap: 12px; }
.fg-group { padding: 0; overflow: hidden; }
.fg-group-head {
  display: flex; align-items: baseline; justify-content: space-between; gap: 10px;
  padding: 13px 16px; border-bottom: 1px solid var(--line); background: var(--surface-3);
}
.fg-group-head h3 { margin: 0; font-size: 16px; }
.fg-rows { display: grid; }
/* The whole row is the link: the counts used to be the only target and sat far
   from the name on a wide screen. */
.fg-row {
  display: grid; grid-template-columns: minmax(170px, 1.2fr) minmax(140px, 1fr) auto;
  align-items: center; gap: 6px 14px; padding: 11px 16px;
  border-top: 1px solid var(--line); color: inherit; text-decoration: none;
}
.fg-rows .fg-row:first-child { border-top: 0; }
.fg-row:hover { background: var(--row-alt, rgba(15,23,42,.04)); }
.fg-row-name { display: flex; align-items: center; gap: 8px; min-width: 0; }
.fg-label { color: var(--link); font-weight: 600; overflow-wrap: anywhere; }
.fg-row:hover .fg-label { text-decoration: underline; }
.fg-row-cell { color: var(--muted); font-size: 12.5px; overflow-wrap: anywhere; }
.fg-row-counts { display: flex; align-items: center; gap: 6px; justify-self: end; }
.fg-chip {
  display: inline-flex; align-items: baseline; gap: 4px; padding: 2px 9px;
  border: 1px solid var(--line); border-radius: 999px;
  color: var(--muted); font-size: 12px; white-space: nowrap;
}
.fg-chip b { color: var(--ink); font-variant-numeric: tabular-nums; }
.fg-go { color: var(--muted); font-size: 12px; }
.fg-row:hover .fg-go { color: var(--link); }
@media (max-width: 700px) {
  .fg-row { grid-template-columns: 1fr; }
  .fg-row-counts { justify-self: start; }
  .org-region-group-meta { margin-left: 0; width: 100%; }
}

/* Navigation feedback: a slim bar at the top while the next server-rendered
   page is loading, plus a progress cursor so a click never feels ignored. */
.nav-progress { position: fixed; top: 0; left: 0; right: 0; height: 2px; z-index: 90; opacity: 0; transition: opacity .12s ease; pointer-events: none; }
.nav-progress.is-on { opacity: 1; }
.nav-progress.is-on::before { content: ""; display: block; height: 100%; width: 40%; border-radius: 0 2px 2px 0; background: var(--brand); animation: nav-progress-slide 1.1s ease-in-out infinite; }
html.is-navigating, html.is-navigating body { cursor: progress; }
@keyframes nav-progress-slide { 0% { transform: translateX(-45%); } 100% { transform: translateX(285%); } }
@media (prefers-reduced-motion: reduce) { .nav-progress.is-on::before { animation: none; width: 100%; } }

/* Hope School children report: one table card, the totals above it. */
.report-group { padding: 0; overflow: hidden; }
.report-table { width: 100%; border-collapse: collapse; font-size: 13px; }
.report-table th {
  padding: 8px 12px; border-bottom: 1px solid var(--line);
  color: var(--muted); font-size: 11.5px; font-weight: 600;
  text-align: left; white-space: nowrap;
}
.report-table td { padding: 9px 12px; border-bottom: 1px solid var(--line); vertical-align: top; }
.report-table tbody tr:last-child td { border-bottom: 0; }
.report-table .num { width: 44px; text-align: right; color: var(--muted); font-variant-numeric: tabular-nums; }
.report-table .nowrap { white-space: nowrap; }
.report-parents a { display: block; color: var(--link); font-weight: 600; text-decoration: none; overflow-wrap: anywhere; }
.report-parents a:hover { text-decoration: underline; }
.report-parents span { display: block; }
.print-only { display: none; }

/* Printing a report: drop the app chrome so the sheet starts with the table,
   and flip the dark theme tokens to ink on white. */
@media print {
  .topbar, .footer, .filters, .page-head-actions, .print-hide, .nav-progress, .scroll-hint,
  .pagination, .modal { display: none !important; }
  .print-only { display: block; }
  html, body { background: #fff !important; color: #111 !important; }
  :root {
    --bg: #fff; --surface: #fff; --surface-2: #fff; --surface-3: #fff;
    --ink: #111; --muted: #555; --line: #c9c9c9; --link: #111; --th-bg: #f1f1f1;
  }
  .container { max-width: none; padding: 0; }
  .card { box-shadow: none; border-color: #ccc; }
  .tbl-wrap { overflow: visible !important; }
  .report-table { font-size: 11px; }
  .report-table thead { display: table-header-group; }
  .report-table tr { break-inside: avoid; }
  .badge, .badge.active, .badge.inactive { background: none !important; border: 1px solid #999; color: #111 !important; }
  .pastor-tag { border: 1px solid #999; color: #111; background: none; }
  .report-group { border: 1px solid #ccc; }
  a { color: #111; text-decoration: none; }
  .print-meta { margin: 0 0 10px; color: #333; font-size: 12px; }
}

/* Education card on a member page + the parent-type matrix on the report. */
.edu-table td { vertical-align: middle; }
.report-matrix-card { padding: 12px 16px 4px; }
.report-matrix-card h2 { margin: 0 0 8px; font-size: 15px; }
.report-matrix th, .report-matrix td { padding: 8px 12px; }
.report-matrix td.num, .report-matrix th.num { text-align: right; }
.report-total-row td { border-top: 1px solid var(--line-strong); }

/* Household member row: the child's current class and school, kept short so it
   never pushes the relationship label off a phone. */
.hh-edu {
  display: inline-flex; align-items: center; padding: 1px 8px;
  border: 1px solid var(--line); border-radius: 999px;
  color: var(--muted); font-size: 11.5px; white-space: nowrap;
}
@media print {
  .report-doc .report-body { max-width: none; }
  .report-doc .report-section + .report-section { border-top: 1px solid #ccc; }
  /* Keep a heading with its prose and never split one section across sheets. */
  .report-doc .report-section { break-inside: avoid; }
  .report-doc h2, .report-doc h3 { break-after: avoid; }
  /* A sheet carries the report, not the app: the review form is screen-only,
     and a counter row with nothing but em dashes drops out of the print. */
  .review-panel, .review-update { display: none !important; }
  .report-stats, .report-stats .stat { break-inside: avoid; }
  .report-stats .stat.is-empty { display: none; }
  .report-stats:not(:has(.stat:not(.is-empty))) { display: none !important; }
  .hh-edu { border-color: #999; color: #111; }
  .report-matrix-card { border: 1px solid #ccc; }
}

/* "Member" chip beside a pastor child's name: a small link to the member record
   so the two rows are visibly the same person. */
.child-member-tag { margin-left: 6px; font-size: 11.5px; text-decoration: none; }
.child-member-tag:hover { border-color: var(--link); color: var(--link); }

/* Suggested member match under a pastor child's name: the hint plus one button. */
.child-link-suggest {
  display: flex; align-items: center; flex-wrap: wrap; gap: 4px 8px;
  margin-top: 6px; padding: 4px 0 0;
}
.child-link-suggest .btn { padding: 2px 10px; font-size: 11.5px; }

/* Member list: the school in the latest recorded year, grade and year beneath. */
.school-cell .school-meta { display: block; margin-top: 2px; }

/* Temporary password shown once after an admin reset: monospaced, with a Copy
   button beside it that wraps under the value on a narrow phone. */
.temp-pw-row { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin: 10px 0 8px; }
@media (max-width: 420px) { .temp-pw-row .btn { flex: 1 1 100%; } }
.temp-pw {
  margin: 0; padding: 12px 14px; max-width: 32ch;
  border: 1px dashed var(--line-strong); border-radius: var(--radius);
  background: var(--field-bg); font-size: 18px; line-height: 1.5;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  letter-spacing: .04em; overflow-wrap: anywhere; user-select: all;
}
/* The row action names what it does, so it never needs a hidden label. */
.admin-tbl .row-reset-form .btn { white-space: nowrap; }

/* Phones: the topbar controls and primary links should use the available width
   instead of stacking into four tall rows. The signed-in name is deliberately
   ellipsized rather than cut at an arbitrary character. */
@media (max-width: 560px) {
  .topbar { padding: 8px 10px; gap: 6px 8px; }
  .topbar .brand img { width: 30px; height: 30px; }
  .topbar .who { gap: 4px; margin-left: auto; }
  .topbar .langswitch { font-size: 11px; padding: 2px; }
  .topbar .langswitch a { padding: 2px 4px; min-height: 30px; }
  .topbar .who-link {
    display: block; flex: 0 0 auto; max-width: 82px; padding: 5px 2px; line-height: 1.4;
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }
  .topbar .who form .btn { min-height: 30px; padding: 4px 8px; font-size: 12px; }
  .topbar nav { row-gap: 1px; }
  .topbar nav a, .topbar nav .nav-admin > summary { padding: 5px 7px; font-size: 12.5px; }
}
@media (max-width: 360px) {
  .topbar .who-link { max-width: 56px; }
}

/* Phones/tablets (≤900px): the header was 127px tall because a later block
   wrapped the nav onto two rows, and every control was only ~30px tall.
   Keep the nav on one swipeable row instead (app.js positions the open
   dropdown with fixed coordinates, so the scrolling row cannot clip it)
   and give every header control a 44px touch target. This block sits last
   so it wins over the smaller padding/height rules above. */
@media (max-width: 900px) {
  :root { --sticky-top: 84px; }
  .topbar { padding: 6px 12px; gap: 6px 10px; min-height: 0; }
  /* The brand takes the rest of the first row, so the account controls sit
     beside it instead of wrapping under it and costing a third row. On a
     360px screen the row stays tight: the name is already ellipsized. */
  .topbar .brand { min-height: 44px; flex: 1 1 auto; min-width: 0; }
  .topbar .theme-toggle { width: 44px; height: 44px; min-height: 44px; }
  .topbar .langswitch { padding: 0 2px; }
  .topbar .langswitch a {
    min-height: 44px; padding: 0 10px;
    display: inline-flex; align-items: center;
  }
  /* The account block's content is ~408px wide, wider than a phone row, so
     it wrapped under the brand and cost a third row. Let it shrink instead:
     the name ellipsizes (min-width: 0) while every control keeps its 44px
     height. */
  .topbar .who {
    flex: 0 1 auto; min-width: 0; margin-left: auto; gap: 6px;
    /* Line breaking uses each item's hypothetical size (its flex base size,
       clamped by min/max width) BEFORE any shrinking, so a ~400px account
       block wrapped under the brand even though it could shrink to fit.
       Clamping it to the row minus the brand keeps it on the first line;
       the name then ellipsizes. */
    max-width: calc(100% - 48px);
    /* .who is a flex item of the topbar and a flex container itself; a
       nowrap row of theme button + language + name + sign-out exceeds a
       phone row, so let the block shrink and the name ellipsizes. */
    flex-wrap: nowrap;
  }
  .topbar .langswitch { flex: none; height: 44px; box-sizing: border-box; }
  .topbar .who-link {
    min-height: 44px; padding: 0 4px;
    display: inline-flex; align-items: center;
    flex: 0 1 auto; min-width: 0;
  }
  .topbar .who form .btn {
    min-height: 44px; padding: 0 12px;
    display: inline-flex; align-items: center;
  }
  .topbar .who form { flex: none; }
  .topbar nav {
    order: 3; flex-basis: 100%;
    flex-wrap: nowrap; overflow-x: auto; overflow-y: hidden;
    -webkit-overflow-scrolling: touch; scrollbar-width: none;
    padding: 0 2px 2px;
  }
  .topbar nav::-webkit-scrollbar { display: none; }
  .topbar nav > * { flex: none; }
  .topbar nav .sep { display: none; }
  .topbar nav a, .topbar nav .nav-admin > summary {
    min-height: 44px; padding: 10px 12px;
    display: inline-flex; align-items: center;
    font-size: 14px; line-height: 1.2; white-space: nowrap;
  }
  .topbar nav .nav-menu a {
    min-height: 44px; padding: 10px 12px;
    display: flex; align-items: center;
  }
}
/* Very narrow phones (≤360px): the 44px touch targets above leave no room
   for the name, which shrinks to an 8px sliver while Sign Out spills past
   the right edge. Trade a little height for width: the name ellipsizes to
   a readable stub instead of vanishing, and the row fits the viewport. */
@media (max-width: 360px) {
  .topbar .theme-toggle { width: 36px; height: 36px; min-height: 36px; }
  .topbar .langswitch { height: 36px; font-size: 11px; }
  .topbar .langswitch a { min-height: 36px; padding: 0 6px; }
  .topbar .who-link { max-width: 64px; flex: 0 1 auto; min-width: 0; }
  .topbar .who form .btn { min-height: 36px; padding: 0 9px; }
  .topbar .brand { min-height: 36px; }
}
/* Very narrow phones (≤360px): tighten header, action and tab spacing so the
   buttons stay readable and do not crowd each other at 320px. */
@media (max-width: 360px) {
  .page-head { gap: 8px; margin-bottom: 12px; }
  .page-head-actions { gap: 6px; }
  .page-head-actions .btn { padding-left: 10px; padding-right: 10px; font-size: 12.5px; }
  .page-head-actions .hh-view-toggle { padding: 2px; }
  .page-head-actions .hh-view-toggle button { padding-left: 8px; padding-right: 8px; font-size: 12px; }
  .page-toolbar .tabs { gap: 6px; }
  .page-toolbar .tabs .btn { padding-left: 9px; padding-right: 9px; font-size: 12.5px; }
  .org-page-head .page-head-actions .btn { padding-left: 8px; padding-right: 8px; }
  .hh-list-actions { gap: 6px; }
  .hh-list-actions .btn { padding-left: 10px; padding-right: 10px; font-size: 12.5px; }
  .hh-list-actions .hh-view-toggle button { padding-left: 8px; padding-right: 8px; font-size: 12px; }
}
/* Phones up to 420px: these rows wrap instead of scrolling sideways — the top
   nav, the reports range chips, the options tab strip and any position/modal
   tab strip. The sticky save bar stays in the flow so it cannot cover the last
   fields when a translated label wraps. */
@media (max-width: 420px) {
  .topbar nav { flex-wrap: wrap; overflow-x: visible; overflow-y: visible; }
  .page-toolbar .tabs { flex-wrap: wrap; overflow-x: visible; }
  .reports-filter .reports-chip-row { flex-wrap: wrap; overflow: visible; }
  .reports-filter .reports-tabs,
  .reports-filter .reports-quick {
    flex: 0 1 auto; min-width: 0; max-width: 100%; flex-wrap: wrap;
  }
  .reports-filter .reports-quick { gap: 6px; }
  .reports-filter .reports-quick .quick-chip {
    margin-left: 0; border-radius: 999px;
  }
  .position-tabs { flex-wrap: wrap; overflow-x: visible; }
  .position-tab { flex: 1 1 auto; min-width: 0; white-space: normal; }
  .modal-body form > .actions:last-child,
  .modal-card.sheet .modal-body form > .actions:last-child {
    position: static;
  }
}
`; // end of stylesheet