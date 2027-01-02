/* Client-side enhancements: theme toggle, language switch links, password strength meter, edit-in-modal, delete confirm modal. */
(function () {
  // Password strength meter — attaches to any input[data-strength]. Scores
  // length + character classes + penalties for repeats/common sequences and
  // renders a 4-bar meter with a label from the input's data-labels attribute.
  var COMMON_CHUNKS = ["password", "123456", "qwerty", "abc123", "letmein", "admin", "welcome", "church", "password1", "iloveyou", "sunshine", "princess", "football", "monkey", "dragon"];
  function scorePassword(v) {
    if (!v) return { score: -1, ratio: 0, label: null, cls: "" };
    var score = 0;
    if (v.length >= 8) score++;
    if (v.length >= 12) score++;
    var classes = 0;
    if (/[a-z]/.test(v)) classes++;
    if (/[A-Z]/.test(v)) classes++;
    if (/[0-9]/.test(v)) classes++;
    if (/[^A-Za-z0-9]/.test(v)) classes++;
    score += classes >= 3 ? 1 : 0;          // variety bonus
    if (classes === 1 && v.length < 20) score = Math.max(0, score - 1); // single class is weak
    var lower = v.toLowerCase();
    for (var i = 0; i < COMMON_CHUNKS.length; i++) {
      if (lower.indexOf(COMMON_CHUNKS[i]) !== -1) { score = 0; break; }
    }
    if (/^(.)\\1+$/.test(v)) score = 0;      // all same char
    if (/(0123|1234|2345|3456|4567|5678|6789|abcd|bcde|cdef|qwer|asdf|zxcv)/.test(lower)) score = Math.min(score, 1);
    score = Math.max(0, Math.min(4, score));  // 0..4 -> 4 bars (3 filled max)
    var bars = Math.max(1, Math.min(4, score));
    return { score: score, ratio: bars / 4, label: null, cls: "s" + bars };
  }
  function attachStrength(input) {
    var wrap = input.closest(".field") || input.parentNode;
    var meter = document.createElement("div");
    meter.className = "pw-strength";
    var labels = [];
    var raw = input.getAttribute("data-labels") || "";
    try { labels = JSON.parse(raw); } catch (e) { labels = raw ? raw.split(",") : []; }
    meter.innerHTML = '<div class="pw-bars"><span></span><span></span><span></span><span></span></div>' +
      '<span class="pw-label"></span>';
    // A field may reserve a spot for the meter (the account form puts it beside
    // Generate); otherwise it goes under the input as before.
    var slot = wrap.querySelector("[data-strength-slot]");
    (slot || wrap).appendChild(meter);
    var labelsEl = meter.querySelector(".pw-label");
    function update() {
      var r = scorePassword(input.value);
      meter.className = "pw-strength" + (r.cls ? " " + r.cls : "");
      var txt = input.value ? (labels[r.score] || "") : "";
      labelsEl.textContent = txt;
    }
    input.addEventListener("input", update);
    update();
  }
  function initStrengthMeters(root) {
    Array.prototype.forEach.call((root || document).querySelectorAll("input[data-strength]"), attachStrength);
  }
  initStrengthMeters(document);

  // Password visibility toggle (login form): flips the input type and keeps
  // the button's label/pressed state in sync for screen readers.
  // Administration dropdown: close it on outside click or Escape, so it does
  // not stay open while the page is used elsewhere.
  (function initAdminMenus() {
    var menus = Array.prototype.slice.call(document.querySelectorAll("details.nav-admin"));
    if (!menus.length) return;
    var narrow = window.matchMedia ? window.matchMedia("(max-width: 1180px)") : null;

    function menuFor(d) { return d.querySelector(".nav-menu"); }
    function clearPosition(d) {
      var menu = menuFor(d);
      if (!menu) return;
      menu.style.position = "";
      menu.style.top = "";
      menu.style.left = "";
      menu.style.right = "";
      menu.style.width = "";
      menu.style.minWidth = "";
      menu.style.maxHeight = "";
      menu.style.overflowY = "";
    }
    // Height, at every width: the wide layout is positioned by CSS but still
    // needs to stop at the bottom of the window, and the exact space depends on
    // where the summary sits (topbar height, zoom, wrapped rows).
    function fit(d) {
      if (!d.open) return;
      var summary = d.querySelector("summary");
      var menu = menuFor(d);
      if (!summary || !menu) return;
      var r = summary.getBoundingClientRect();
      menu.style.maxHeight = Math.max(120, window.innerHeight - r.bottom - 18) + "px";
      menu.style.overflowY = "auto";
    }
    function position(d) {
      if (!narrow || !narrow.matches || !d.open) return;
      var summary = d.querySelector("summary");
      var menu = menuFor(d);
      if (!summary || !menu) return;
      var r = summary.getBoundingClientRect();
      var width = Math.min(320, window.innerWidth - 20);
      var left = Math.max(10, Math.min(r.left, window.innerWidth - width - 10));
      menu.style.position = "fixed";
      menu.style.top = Math.round(r.bottom + 6) + "px";
      menu.style.left = Math.round(left) + "px";
      menu.style.right = "auto";
      menu.style.width = Math.round(width) + "px";
      menu.style.minWidth = "0";
      fit(d);
    }

    menus.forEach(function (d) {
      d.addEventListener("toggle", function () {
        if (d.open) {
          position(d);
          fit(d);
        } else if (narrow && !narrow.matches) {
          clearPosition(d);
        }
      });
    });
    document.addEventListener("click", function (e) {
      menus.forEach(function (d) {
        if (d.open && !d.contains(e.target)) d.open = false;
      });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      menus.forEach(function (d) {
        if (!d.open) return;
        d.open = false;
        var summary = d.querySelector("summary");
        if (summary) summary.focus();
      });
    });
    if (narrow) {
      var onChange = function () {
        menus.forEach(function (d) {
          if (narrow.matches) position(d);
          else clearPosition(d);
        });
      };
      if (narrow.addEventListener) narrow.addEventListener("change", onChange);
      else if (narrow.addListener) narrow.addListener(onChange);
    }
    window.addEventListener("resize", function () {
      menus.forEach(function (d) {
        position(d);
        fit(d);
      });
    });
    window.addEventListener("scroll", function () {
      menus.forEach(function (d) { if (d.open) d.open = false; });
    }, { passive: true });
  })();

  // Row overflow menus on the member list (Assign / Delete live inside):
  // close on an outside click or Escape, like the Administration dropdown.
  // Reports filter chips: Mine/Team and the quick ranges fill the same form
  // and submit it, so the active status/author/scope filters stay in place.
  // The Mine/Team buttons are native submit buttons, so the form still
  // works without this script; only the quick ranges need it. One delegated
  // listener handles both groups, plus Enter on a focused chip.
  (function initReportsFilter() {
    function formFor(el) { return el && el.closest ? el.closest("form.reports-filter") : null; }
    function submit(form) {
      if (form.requestSubmit) form.requestSubmit();
      else form.submit();
    }
    function applyScope(btn) {
      var form = formFor(btn);
      if (!form) return;
      // The button is a native submit button carrying name="scope"; submitting
      // the form activates that same button, so one scope value goes out.
      if (form.requestSubmit) form.requestSubmit(btn);
      else submit(form);
    }
    function applyRange(btn) {
      var form = formFor(btn);
      if (!form) return;
      var from = form.querySelector('[name="from"]');
      var to = form.querySelector('[name="to"]');
      if (from) from.value = btn.getAttribute("data-from") || "";
      if (to) to.value = btn.getAttribute("data-to") || "";
      submit(form);
    }
    document.addEventListener("click", function (e) {
      var scopeBtn = e.target.closest ? e.target.closest("[data-reports-scope]") : null;
      if (scopeBtn) { applyScope(scopeBtn); return; }
      var rangeBtn = e.target.closest ? e.target.closest("[data-reports-range]") : null;
      if (rangeBtn) applyRange(rangeBtn);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Enter") return;
      var scopeBtn = e.target.closest ? e.target.closest("[data-reports-scope]") : null;
      if (scopeBtn) { e.preventDefault(); applyScope(scopeBtn); }
    });
  })();

  (function initRowMenus() {
    // A menu near the bottom of the screen would open below the fold and
    // the user would have to scroll to reach its last actions. Open it
    // upward (or clamp it into view) whenever the below position would run
    // past the viewport edge, so every item stays on screen.
    function placeMenu(details) {
      var list = details.querySelector(".row-menu-list");
      if (!list) return;
      list.classList.remove("menu-up");
      list.style.maxHeight = "";
      list.style.overflowY = "";
      var trigger = details.getBoundingClientRect();
      var menu = list.getBoundingClientRect();
      var margin = 8;
      var vh = window.innerHeight || document.documentElement.clientHeight;
      var vw = window.innerWidth || document.documentElement.clientWidth;
      if (menu.bottom > vh - margin && menu.height > 0) {
        // Not enough room below: try above the trigger instead.
        var aboveTop = trigger.top - menu.height - 6;
        if (aboveTop >= margin) list.classList.add("menu-up");
        else if (vh - margin * 2 > 0) {
          list.style.maxHeight = (vh - margin * 2) + "px";
          list.style.overflowY = "auto";
        }
      }
      menu = list.getBoundingClientRect();
      if (menu.right > vw - margin) {
        var shift = menu.right - (vw - margin);
        var cur = parseFloat(window.getComputedStyle(list).right) || 0;
        list.style.right = (cur + shift) + "px";
      } else if (menu.left < margin) {
        var shiftL = margin - menu.left;
        var curL = parseFloat(window.getComputedStyle(list).right) || 0;
        list.style.right = Math.max(0, curL - shiftL) + "px";
      }
    }
    document.addEventListener("click", function (e) {
      document.querySelectorAll("details.row-menu[open]").forEach(function (d) {
        if (!d.contains(e.target)) d.open = false;
      });
      var summary = e.target.closest ? e.target.closest("details.row-menu > summary") : null;
      if (summary) {
        var details = summary.closest("details.row-menu");
        // The native toggle runs after this handler; place on the next frame.
        if (details) window.requestAnimationFrame(function () { placeMenu(details); });
      }
    });
    document.addEventListener("toggle", function (e) {
      var d = e.target;
      if (d && d.classList && d.classList.contains("row-menu") && d.open) placeMenu(d);
    }, true);
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      document.querySelectorAll("details.row-menu[open]").forEach(function (d) {
        d.open = false;
        var summary = d.querySelector("summary");
        if (summary) summary.focus();
      });
    });
  })();

  // Caps Lock warning under password fields. The browser only exposes the
  // Caps Lock state on keyboard events, so sync it while typing and hide it
  // again when the field loses focus.
  (function initCapsLockHints() {
    function sync(e) {
      var input = e.target;
      if (!input || input.tagName !== "INPUT" || !input.closest(".pw-wrap")) return;
      var on = false;
      try { on = !!(e.getModifierState && e.getModifierState("CapsLock")); } catch (err) { on = false; }
      var field = input.closest(".field") || input.parentNode;
      var hint = field && field.querySelector(".caps-hint");
      if (hint) hint.hidden = !on;
    }
    document.addEventListener("keydown", sync, true);
    document.addEventListener("keyup", sync, true);
    document.addEventListener("focusout", function (e) {
      var input = e.target;
      if (!input || input.tagName !== "INPUT" || !input.closest(".pw-wrap")) return;
      var field = input.closest(".field") || input.parentNode;
      var hint = field && field.querySelector(".caps-hint");
      if (hint) hint.hidden = true;
    }, true);
  })();

  document.addEventListener("click", function (e) {
    var btn = e.target && e.target.closest ? e.target.closest("[data-pw-toggle]") : null;
    if (!btn) return;
    var wrap = btn.closest(".pw-wrap");
    var input = wrap && wrap.querySelector("input");
    if (!input) return;
    var show = input.type === "password";
    input.type = show ? "text" : "password";
    btn.setAttribute("aria-pressed", show ? "true" : "false");
    var label = btn.getAttribute(show ? "data-label-hide" : "data-label-show");
    if (label) btn.setAttribute("aria-label", label);
    input.focus();
  });

  // "Generate" beside a password field: a random password that satisfies the
  // policy (length plus four character classes), shown in the field so the admin
  // can copy it before handing the account over.
  document.addEventListener("click", function (e) {
    var btn = e.target && e.target.closest ? e.target.closest("[data-gen-password]") : null;
    if (!btn) return;
    var input = document.getElementById(btn.getAttribute("data-gen-password"));
    if (!input) return;
    e.preventDefault();
    var groups = ["ABCDEFGHJKLMNPQRSTUVWXYZ", "abcdefghijkmnopqrstuvwxyz", "23456789", "!@#$%&*"];
    var seed = new Uint32Array(16);
    (window.crypto || window.msCrypto).getRandomValues(seed);
    var chars = groups.map(function (g, i) { return g[seed[i] % g.length]; });
    var all = groups.join("");
    for (var i = chars.length; i < 14; i++) chars.push(all[seed[i] % all.length]);
    for (var j = chars.length - 1; j > 0; j--) {
      var k = seed[j] % (j + 1);
      var t = chars[j]; chars[j] = chars[k]; chars[k] = t;
    }
    input.value = chars.join("");
    input.dispatchEvent(new Event("input", { bubbles: true }));
    // Tick "must change password": a generated password is a handover, not a keeper.
    var mustChange = document.querySelector('input[name="must_change"]');
    if (mustChange) mustChange.checked = true;
    // Reveal it through the field's own show/hide control so it can be copied.
    var toggle = input.closest(".pw-wrap") && input.closest(".pw-wrap").querySelector("[data-pw-toggle]");
    if (toggle && toggle.getAttribute("aria-pressed") !== "true") toggle.click();
  });

  // Copy a value the server shows only once (a temporary password) and say so
  // on the button, so the admin knows the clipboard took it.
  document.addEventListener("click", function (e) {
    var btn = e.target && e.target.closest ? e.target.closest("[data-copy-text]") : null;
    if (!btn) return;
    e.preventDefault();
    var text = btn.getAttribute("data-copy-text") || "";
    var done = btn.getAttribute("data-copy-done") || "Copied";
    var label = btn.textContent;
    var status = document.querySelector("[data-copy-status]");
    var timer = null;
    var feedback = function (message) {
      btn.textContent = message;
      if (status) status.textContent = message;
      clearTimeout(timer);
      timer = setTimeout(function () {
        btn.textContent = label;
        if (status) status.textContent = "";
      }, 2000);
    };
    // Older browsers (and non-secure origins) have no Clipboard API; a hidden
    // textarea plus execCommand still copies on every platform the app targets.
    var fallback = function () {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.top = "-1000px";
      document.body.appendChild(area);
      area.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
      document.body.removeChild(area);
      if (ok) return feedback(done);
      // Still make it copyable by hand: select the value that is on screen.
      var value = document.querySelector(".temp-pw");
      if (value && window.getSelection && document.createRange) {
        var range = document.createRange();
        range.selectNodeContents(value);
        window.getSelection().removeAllRanges();
        window.getSelection().addRange(range);
      }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { feedback(done); }, fallback);
    } else {
      fallback();
    }
  });

  // Members list bulk actions: checkboxes fill the hidden ids field and show
  // the floating bulk bar; the header checkbox toggles the page.
  (function initBulkBar() {
    var form = document.getElementById("bulk-form");
    if (!form) return;
    var idsField = document.getElementById("bulk-ids");
    var bar = document.getElementById("bulk-bar");
    var countEl = document.getElementById("bulk-count");
    var checkAll = document.getElementById("bulk-check-all");
    var boxes = Array.prototype.slice.call(document.querySelectorAll("input.bulk-check"));
    function sync() {
      var sel = boxes.filter(function (b) { return b.checked; }).map(function (b) { return b.value; });
      if (idsField) idsField.value = sel.join(",");
      if (bar) bar.style.display = sel.length ? "flex" : "none";
      if (countEl) {
        var tpl = (bar && bar.getAttribute("data-selected-label")) || "{{n}} selected";
        countEl.textContent = tpl.replace("{{n}}", sel.length);
      }
      if (checkAll && boxes.length) checkAll.checked = sel.length === boxes.length;
    }
    boxes.forEach(function (b) { b.addEventListener("change", sync); });
    var clearBtn = form.querySelector("[data-bulk-clear]");
    if (clearBtn) clearBtn.addEventListener("click", function () {
      boxes.forEach(function (b) { b.checked = false; });
      sync();
    });
    if (checkAll) checkAll.addEventListener("change", function () {
      boxes.forEach(function (b) { b.checked = checkAll.checked; });
      sync();
    });
    sync();
  })();

  // Idle auto-logout — after data-idle-seconds without any user activity
  // (click/key/scroll) anywhere, redirect to /logout?auto=1. The server also
  // caps the session, so a stale client cannot outlive the real timeout.
  // Deliberately NOT listening to mousemove: sub-pixel jitter from a resting
  // mouse or an idle driver keeps resetting the timer forever, so the tab
  // never logs out. Only deliberate input (click/key/touch/scroll/wheel)
  // counts as activity. While the tab is hidden the countdown is paused and
  // resumed/checked on return, since browsers throttle background timers.
  (function initIdleLogout() {
    var secs = parseInt(document.body.getAttribute("data-idle-seconds") || "0", 10);
    if (!secs || secs < 30) secs = 0;
    var last = Date.now();
    var timer = null;
    function logout() {
      if (timer) clearTimeout(timer);
      timer = null;
      // The login page shows the "logged out after inactivity" warning when it
      // sees this marker, then deletes it. A cookie survives the redirect.
      try {
        document.cookie = "logout_reason=idle; Path=/; Max-Age=60; SameSite=Lax" +
          (location.protocol === "https:" ? "; Secure" : "");
      } catch (e) {}
      location.assign("/logout?auto=1");
    }
    function arm() {
      if (timer) clearTimeout(timer);
      if (!secs) return;
      timer = setTimeout(logout, secs * 1000);
    }
    // The delay is an administrator setting, so the saved value replaces the
    // one the page rendered with. Ignores anything under half a minute.
    function applySeconds(next) {
      var n = parseInt(next, 10);
      if (!n || n < 30) return;
      secs = n;
      last = Date.now();
      arm();
    }
    function activity() {
      last = Date.now();
      if (!document.hidden) arm();
    }
    if (typeof document.addEventListener === "function") {
      ["click", "keydown", "scroll", "wheel", "touchstart"].forEach(function (evt) {
        document.addEventListener(evt, activity, { passive: true });
      });
      document.addEventListener("visibilitychange", function () {
        if (!document.hidden) {
          // Just came back: any activity before the idle window closed resets it.
          if (!secs || Date.now() - last < secs * 1000) arm();
          else logout();
        }
      });
    }
    arm();
    if (window.fetch) {
      try {
        fetch("/session-config", { headers: { accept: "application/json" }, credentials: "same-origin" })
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (cfg) { if (cfg) applySeconds(cfg.idleSeconds); })
          .catch(function () {});
      } catch (e) {}
    }
  })();

  // Manual dark/light toggle — dark is the product default, and the explicit
  // choice is persisted so every page opens in the same theme.
  var themeBtn = document.querySelector(".theme-toggle");
  if (themeBtn) {
    var t = null;
    try { t = localStorage.getItem("theme"); } catch (e) {}
    var eff = t === "light" ? "light" : "dark";
    var title = themeBtn.getAttribute(eff === "dark" ? "data-to-light" : "data-to-dark");
    if (title) themeBtn.setAttribute("title", title);
    themeBtn.addEventListener("click", function () {
      var cur = document.documentElement.getAttribute("data-theme") || eff;
      var next = cur === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      var nt = themeBtn.getAttribute(next === "dark" ? "data-to-light" : "data-to-dark");
      if (nt) themeBtn.setAttribute("title", nt);
      try { localStorage.setItem("theme", next); } catch (e) {}
    });
  }

  // Preserve current query params on language switch links
  var links = document.querySelectorAll(".langswitch a");
  if (links.length) {
    var params = new URLSearchParams(window.location.search);
    links.forEach(function (a) {
      var to = a.getAttribute("href").replace("?", "").split("=")[1];
      params.set("lang", to);
      a.setAttribute("href", window.location.pathname + "?" + params.toString());
    });
  }

  // State/Region cascade: Township / Home Cell / Group dropdowns only show
  // options that belong to the selected state (no data-region = all states).
  // Chained pickers (data-parent-filter) additionally narrow by the selected
  // parent option: Home Cell under Township, Family Group under Home Cell.
  function applyRegionFilters(form, keepSelection) {
    var regionSel = form.querySelector("select[data-region-select]");
    if (!regionSel) return;
    var region = regionSel.value;
    var filtered = form.querySelectorAll("select[data-region-filter]");
    Array.prototype.forEach.call(filtered, function (sel) {
      var current = sel.value;
      var matched = false;
      Array.prototype.forEach.call(sel.options, function (o) {
        if (!o.value) return; // blank "choose" option always stays
        var r = o.getAttribute("data-region");
        // On load, keep the saved selection visible even if its region differs;
        // on a state change, hide it so the value gets reset below.
        var show = !r || !region || r === region || (o.value === current && !keepSelection);
        o.hidden = !show;
        if (show && o.value === current) matched = true;
      });
      // Reset a selection that no longer belongs to the chosen state.
      if (keepSelection && current && !matched) sel.value = "";
    });
    applyParentFilters(form, keepSelection);
    syncClusterHints(form);
  }

  /** Narrow data-parent-filter selects by the currently visible parent selection,
   * while respecting the state filter so region-hidden options stay hidden. */
  function applyParentFilters(form, keepSelection) {
    var regionSel = form.querySelector("select[data-region-select]");
    var region = regionSel ? regionSel.value : "";
    Array.prototype.forEach.call(form.querySelectorAll("select[data-parent-filter]"), function (sel) {
      var parentType = sel.getAttribute("data-parent-filter");
      var parentSel = form.querySelector('select[name="' + parentType + '"]');
      var parentId = parentSel ? parentSel.value : "";
      var current = sel.value;
      var matched = false;
      Array.prototype.forEach.call(sel.options, function (o) {
        if (!o.value) return;
        var p = o.getAttribute("data-parent");
        var r = o.getAttribute("data-region");
        // State filter: data-region="" = all states. Parent filter: data-parent=""
        // = unassigned -> always visible; otherwise matches the picked parent.
        var regionOk = !r || !region || r === region;
        var parentOk = !p || !parentId || p === parentId;
        var show = regionOk && parentOk;
        o.hidden = !show;
        if (show && o.value === current) matched = true;
      });
      if (keepSelection && current && !matched) sel.value = "";
    });
    syncClusterHints(form);
  }

  /** A Home Cell belongs to at most one supervision cluster, and that cluster is
   * not picked per member: the form shows it as read-only text under the field,
   * taken from a data-cluster attribute on the chosen option. A cell without a
   * cluster, or no cell at all, shows nothing. */
  function syncClusterHints(root) {
    Array.prototype.forEach.call((root || document).querySelectorAll("[data-cluster-hint]"), function (hint) {
      var sel = hint.parentNode && hint.parentNode.querySelector('select[name="home_cell_id"]');
      if (!sel) return;
      var picked = sel.options[sel.selectedIndex];
      var name = picked && picked.value ? picked.getAttribute("data-cluster") || "" : "";
      var label = hint.getAttribute("data-label") || "";
      hint.textContent = name ? label + ": " + name : "";
      hint.hidden = !name;
    });
  }

  /** A chained parent (Township under a Home Cell, Home Cell under a Family Group)
   * belongs to one state, so picking it moves the state picker to that state:
   * the two can never describe different states. Blank parent or all-states
   * parent (no data-region) leaves the state picker alone. */
  function pinRegionFromParent(form) {
    var regionSel = form.querySelector("select[data-region-select]");
    var parentSel = form.querySelector("select[data-parent-region]");
    if (!regionSel || !parentSel || regionSel.disabled) return;
    var picked = parentSel.options[parentSel.selectedIndex];
    var region = picked ? picked.getAttribute("data-region") : "";
    if (region && regionSel.value !== region) regionSel.value = region;
    applyRegionFilters(form, true);
  }

  function initRegionCascade(root) {
    Array.prototype.forEach.call(root.querySelectorAll("select[data-region-select]"), function (regionSel) {
      var form = regionSel.form;
      if (!form || form.getAttribute("data-cascade")) return;
      form.setAttribute("data-cascade", "1");
      applyRegionFilters(form, false);
      regionSel.addEventListener("change", function () { applyRegionFilters(form, true); });
      var parentPick = form.querySelector("select[data-parent-region]");
      if (parentPick) parentPick.addEventListener("change", function () { pinRegionFromParent(form); });
      // Chained pickers re-filter when their parent changes.
      var township = form.querySelector('select[name="township"]');
      if (township) township.addEventListener("change", function () { applyParentFilters(form, true); });
      var cell = form.querySelector('select[name="home_cell_id"]');
      if (cell) cell.addEventListener("change", function () { applyParentFilters(form, true); });
    });
  }
  initRegionCascade(document);
  syncClusterHints(document);
  // The modal form is inserted after load, and a cell can be picked (or reset by
  // the state cascade) at any time, so follow the change from the top.
  document.addEventListener("change", function (e) {
    var el = e.target;
    if (el && el.tagName === "SELECT" && el.name === "home_cell_id") syncClusterHints(document);
  });

  // Member-list scope (Home Cell) chips follow the State scope ticks: a cell is
  // only offered for the states this account may see. A cell that is already
  // ticked stays visible, so saving never drops an existing limit unnoticed.
  function applyCellStateScope(form) {
    var scope = form.querySelector("[data-cell-scope]");
    if (!scope) return;
    var picked = {};
    var any = false;
    Array.prototype.forEach.call(form.querySelectorAll('input[name="states"]'), function (b) {
      if (b.checked) { picked[b.value] = true; any = true; }
    });
    var allStates = form.querySelector('input[name="all_states"]');
    var showAll = !any || (allStates && allStates.checked);
    var shown = 0;
    Array.prototype.forEach.call(scope.querySelectorAll("label[data-state]"), function (lbl) {
      var st = lbl.getAttribute("data-state");
      var box = lbl.querySelector('input[type="checkbox"]');
      var show = showAll || !st || st === "0" || picked[st] === true || (box && box.checked);
      lbl.hidden = !show;
      if (show) shown++;
    });
    var empty = form.querySelector("[data-cell-scope-empty]");
    if (empty) empty.hidden = shown > 0;
  }

  function initCellStateScope(root) {
    Array.prototype.forEach.call(root.querySelectorAll("form"), function (form) {
      if (!form.querySelector("[data-cell-scope]") || form.getAttribute("data-cell-scope-init")) return;
      form.setAttribute("data-cell-scope-init", "1");
      applyCellStateScope(form);
      Array.prototype.forEach.call(
        form.querySelectorAll('input[name="states"], input[name="all_states"]'),
        function (b) { b.addEventListener("change", function () { applyCellStateScope(form); }); },
      );
    });
  }
  initCellStateScope(document);

  // User modal: the Permissions pane is a preview of the ticked roles, so it
  // follows the role chips instead of waiting for a save. Each chip carries the
  // permissions of its role (data-role-perms); the pane lists every permission
  // and marks the ones the union grants, naming the roles that grant them.
  function applyUserPermPreview(form) {
    var preview = form.querySelector("[data-perm-preview]");
    if (!preview) return;
    var byPerm = {};
    var granted = 0;
    Array.prototype.forEach.call(form.querySelectorAll('input[name="roles"]'), function (b) {
      if (!b.checked) return;
      var roleName = b.getAttribute("data-role-name") || "";
      (b.getAttribute("data-role-perms") || "").split(/\s+/).forEach(function (p) {
        if (!p) return;
        if (!byPerm[p]) { byPerm[p] = []; granted++; }
        if (roleName && byPerm[p].indexOf(roleName) === -1) byPerm[p].push(roleName);
      });
    });
    // options.manage implies every structures.* permission (canManageStructure),
    // so those must read as granted, naming the role that carries options.manage.
    var viaLabel = preview.getAttribute("data-perm-via") || "";
    var implied = {};
    var optionsRoles = byPerm["options.manage"] || [];
    if (optionsRoles.length) {
      Array.prototype.forEach.call(preview.querySelectorAll("[data-perm-row]"), function (row) {
        var p = row.getAttribute("data-perm-row");
        if (p.indexOf("structures.") === 0 && !byPerm[p]) implied[p] = optionsRoles;
      });
    }
    Array.prototype.forEach.call(preview.querySelectorAll("[data-perm-row]"), function (row) {
      var p = row.getAttribute("data-perm-row");
      var names = byPerm[p] || [];
      var through = implied[p] || [];
      var on = names.length > 0 || through.length > 0;
      row.classList.toggle("is-on", on);
      row.classList.toggle("is-off", !on);
      var mark = row.querySelector(".perm-mark");
      if (mark) mark.textContent = on ? "✓" : "–";
      var label = row.querySelector("[data-perm-by]");
      if (label) {
        label.textContent = names.length > 0 ? names.join(", ")
          : through.length > 0 ? through.join(", ") + " · " + viaLabel : "";
      }
    });
    var count = form.querySelector("[data-perm-count]");
    if (count) {
      count.textContent = (granted + Object.keys(implied).length)
        + "/" + preview.querySelectorAll("[data-perm-row]").length;
    }
  }

  // New account: the password tooltip only promises a forced change while
  // "Require password change on login" is ticked, so it follows that box.
  function initMustChangeTip(root) {
    Array.prototype.forEach.call(root.querySelectorAll("form[data-user-form]"), function (form) {
      var box = form.querySelector('input[name="must_change"]');
      var tip = form.querySelector(".field-tip[data-tip-on]");
      if (!box || !tip || tip.getAttribute("data-tip-bound")) return;
      tip.setAttribute("data-tip-bound", "1");
      function apply() {
        var text = box.checked ? tip.getAttribute("data-tip-on") : tip.getAttribute("data-tip-off");
        if (!text) return;
        tip.setAttribute("data-tip", text);
        var btn = tip.querySelector(".field-tip-btn");
        if (btn) {
          btn.setAttribute("aria-label", text);
          btn.setAttribute("title", text);
        }
      }
      box.addEventListener("change", apply);
      apply();
    });
  }
  initMustChangeTip(document);

  function initUserPermPreview(root) {
    Array.prototype.forEach.call(root.querySelectorAll("form[data-user-form]"), function (form) {
      if (form.getAttribute("data-perm-init")) return;
      form.setAttribute("data-perm-init", "1");
      applyUserPermPreview(form);
      form.addEventListener("change", function (e) {
        var el = e.target;
        if (el && el.name === "roles") applyUserPermPreview(form);
      });
    });
  }
  initUserPermPreview(document);

  // Household head picker: the native select stays as the no-JS fallback, but
  // when JS runs it becomes a type-to-search combobox. Picking a head copies
  // that member's placement (state, township, home cell, group, family group)
  // into the new household form and fills the household name with theirs. The
  // server repeats the placement fallback on submit.
  function initHeadPicker(root) {
    Array.prototype.forEach.call(root.querySelectorAll("[data-head-picker]"), function (picker) {
      if (picker.getAttribute("data-head-bound")) return;
      picker.setAttribute("data-head-bound", "1");
      var sel = picker.querySelector("select[data-head-select]");
      var search = picker.querySelector("[data-head-search]");
      var clear = picker.querySelector("[data-head-clear]");
      if (!sel || !search) return;

      var list = document.createElement("div");
      list.className = "head-list";
      list.setAttribute("role", "listbox");
      list.hidden = true;
      list.addEventListener("mousedown", function (e) { e.preventDefault(); });
      var noMatch = document.createElement("div");
      noMatch.className = "head-empty";
      noMatch.textContent = picker.getAttribute("data-no-match") || "No matching member";
      noMatch.hidden = true;

      var items = [];
      Array.prototype.forEach.call(sel.options, function (opt) {
        if (!opt.value) return;
        var item = document.createElement("button");
        item.type = "button";
        item.className = "head-option";
        item.setAttribute("role", "option");
        item.textContent = opt.textContent;
        item._opt = opt;
        item.addEventListener("click", function () { choose(opt); });
        list.appendChild(item);
        items.push(item);
      });
      list.appendChild(noMatch);
      picker.appendChild(list);
      picker.classList.add("is-ready");

      function labelOf(opt) { return (opt && opt.textContent || "").trim(); }
      function open() {
        filter();
        list.hidden = false;
        search.setAttribute("aria-expanded", "true");
      }
      function close() {
        list.hidden = true;
        search.setAttribute("aria-expanded", "false");
        items.forEach(function (b) { b.classList.remove("active"); });
      }
      function filter() {
        var q = search.value.trim().toLowerCase();
        var shown = 0;
        items.forEach(function (b) {
          var match = !q || b.textContent.toLowerCase().indexOf(q) > -1;
          var visible = match && shown < 60;
          b.hidden = !visible;
          if (visible) shown++;
          b.classList.toggle("selected", b._opt.value === sel.value);
        });
        noMatch.hidden = shown > 0;
      }
      function choose(opt) {
        sel.value = opt.value;
        sel.dispatchEvent(new Event("change", { bubbles: true }));
        search.value = labelOf(opt);
        if (clear) clear.hidden = false;
        close();
      }
      function resetSelection() {
        sel.value = "";
        var form = sel.form;
        if (!form) return;
        var nameInput = form.querySelector('input[name="name"]');
        var prev = form.getAttribute("data-head-name");
        if (nameInput && prev && nameInput.value === prev) nameInput.value = "";
        form.removeAttribute("data-head-name");
      }

      // Placement + household name follow the picked head.
      sel.addEventListener("change", function () {
        var opt = sel.options[sel.selectedIndex];
        var form = sel.form;
        if (!form) return;
        if (!opt || !opt.value) {
          resetSelection();
          return;
        }
        function pick(name, attr) {
          var el = form.querySelector('select[name="' + name + '"]');
          var val = opt.getAttribute(attr);
          if (!el || !val) return;
          el.value = val;
          // Re-run the cascades so dependent options become visible.
          el.dispatchEvent(new Event("change", { bubbles: true }));
        }
        pick("region_id", "data-region");
        pick("township", "data-township");
        pick("home_cell_id", "data-home-cell");
        pick("group_id", "data-group");
        pick("family_group_id", "data-family-group");

        // Contact details travel with the picked head so the household form is
        // complete before it is submitted.
        function fill(name, attr) {
          var el = form.querySelector('[name="' + name + '"]');
          if (el) el.value = opt.getAttribute(attr) || "";
        }
        fill("phone", "data-phone");
        fill("address", "data-address");

        var nameInput = form.querySelector('input[name="name"]');
        var headName = opt.getAttribute("data-name") || "";
        var prev = form.getAttribute("data-head-name") || "";
        if (nameInput && headName && (!nameInput.value.trim() || nameInput.value === prev)) {
          nameInput.value = headName;
          form.setAttribute("data-head-name", headName);
        }
      });

      search.addEventListener("focus", open);
      search.addEventListener("input", function () {
        var current = sel.options[sel.selectedIndex];
        if (sel.value && (!current || search.value.trim() !== labelOf(current))) {
          resetSelection();
          if (clear) clear.hidden = false;
        }
        if (clear) clear.hidden = !search.value;
        open();
      });
      search.addEventListener("blur", function () {
        setTimeout(function () {
          close();
          // Typing without picking an option must not leave a value-looking
          // search string next to an empty native select.
          if (!sel.value && search.value.trim()) {
            search.value = "";
            if (clear) clear.hidden = true;
          }
        }, 120);
      });
      search.addEventListener("keydown", function (e) {
        if (e.key === "Escape") { close(); return; }
        if (e.key === "Enter") {
          e.preventDefault();
          var active = list.querySelector(".head-option.active");
          if (!active) active = items.filter(function (b) { return !b.hidden; })[0];
          if (active) active.click();
          return;
        }
        if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
        e.preventDefault();
        var visible = items.filter(function (b) { return !b.hidden; });
        if (!visible.length) return;
        var current = visible.indexOf(list.querySelector(".head-option.active"));
        var next = e.key === "ArrowDown" ? Math.min(current + 1, visible.length - 1) : (current < 0 ? visible.length - 1 : Math.max(current - 1, 0));
        items.forEach(function (b) { b.classList.remove("active"); });
        visible[next].classList.add("active");
        visible[next].scrollIntoView({ block: "nearest" });
      });
      if (clear) clear.addEventListener("click", function () {
        search.value = "";
        resetSelection();
        clear.hidden = true;
        close();
        search.focus();
      });

      // Preselected head (e.g. arrived from a member page).
      var initial = sel.options[sel.selectedIndex];
      if (initial && initial.value) {
        search.value = labelOf(initial);
        if (clear) clear.hidden = false;
      }
    });
  }
  initHeadPicker(document);

  // Generic type-to-search select. Unlike the household head picker it only
  // writes the native select value; it never copies placement or contact data
  // into sibling fields.
  // Assign dialog: picking a member who already holds a church position warns
  // that saving moves that role, before the form is submitted.
  function initAssignWarn(root) {
    var warn = root.querySelector("[data-assign-warn]");
    if (!warn) return;
    var radios = root.querySelectorAll('input[name="member_id"]');
    var update = function () {
      var checked = root.querySelector('input[name="member_id"]:checked');
      var msg = checked ? checked.getAttribute("data-warn") || "" : "";
      warn.textContent = msg;
      warn.hidden = !msg;
    };
    Array.prototype.forEach.call(radios, function (radio) {
      radio.addEventListener("change", update);
    });
    update();
  }

  // In-dialog list filter: typing narrows a rendered radio list without a round
  // trip, which keeps the assign dialog usable on a church with many members.
  function initListFilter(root) {
    Array.prototype.forEach.call(root.querySelectorAll("[data-filter-list]"), function (input) {
      if (input.getAttribute("data-filter-bound")) return;
      input.setAttribute("data-filter-bound", "1");
      var list = root.querySelector(input.getAttribute("data-filter-list"));
      if (!list) return;
      input.addEventListener("input", function () {
        var q = input.value.trim().toLowerCase();
        Array.prototype.forEach.call(list.querySelectorAll("[data-name]"), function (row) {
          row.hidden = !!q && row.getAttribute("data-name").toLowerCase().indexOf(q) < 0;
        });
      });
    });
  }

  function initSearchPicker(root) {
    Array.prototype.forEach.call(root.querySelectorAll("[data-search-picker]"), function (picker) {
      if (picker.getAttribute("data-search-bound")) return;
      picker.setAttribute("data-search-bound", "1");
      var sel = picker.querySelector("select[data-search-select]");
      var search = picker.querySelector("input[data-search-input]");
      var clear = picker.querySelector("[data-search-clear]");
      if (!sel || !search) return;

      var list = document.createElement("div");
      list.className = "head-list";
      list.setAttribute("role", "listbox");
      list.hidden = true;
      list.addEventListener("mousedown", function (e) { e.preventDefault(); });
      var noMatch = document.createElement("div");
      noMatch.className = "head-empty";
      noMatch.textContent = picker.getAttribute("data-no-match") || "No matching option";
      noMatch.hidden = true;

      var items = [];
      Array.prototype.forEach.call(sel.options, function (opt) {
        if (!opt.value) return;
        var item = document.createElement("button");
        item.type = "button";
        item.className = "head-option";
        item.setAttribute("role", "option");
        item.textContent = opt.textContent;
        item._opt = opt;
        item.addEventListener("click", function () { choose(opt); });
        list.appendChild(item);
        items.push(item);
      });
      list.appendChild(noMatch);
      picker.appendChild(list);
      picker.classList.add("is-ready");

      function labelOf(opt) { return (opt && opt.textContent || "").trim(); }
      function open() { filter(); list.hidden = false; search.setAttribute("aria-expanded", "true"); }
      function close() {
        list.hidden = true;
        search.setAttribute("aria-expanded", "false");
        items.forEach(function (b) { b.classList.remove("active"); });
      }
      function filter() {
        var q = search.value.trim().toLowerCase();
        var shown = 0;
        items.forEach(function (b) {
          var available = !b._opt.hidden;
          var match = available && (!q || b.textContent.toLowerCase().indexOf(q) > -1);
          var visible = match && shown < 80;
          b.hidden = !visible;
          if (visible) shown++;
          b.classList.toggle("selected", b._opt.value === sel.value);
        });
        noMatch.hidden = shown > 0;
      }
      function syncText() {
        var opt = sel.options[sel.selectedIndex];
        search.value = opt && opt.value ? labelOf(opt) : "";
        if (clear) clear.hidden = !search.value;
      }
      function choose(opt) {
        sel.value = opt.value;
        sel.dispatchEvent(new Event("change", { bubbles: true }));
        syncText();
        close();
      }
      function clearSelection() {
        sel.value = "";
        sel.dispatchEvent(new Event("change", { bubbles: true }));
        search.value = "";
        if (clear) clear.hidden = true;
      }

      search.addEventListener("focus", open);
      search.addEventListener("input", function () {
        var current = sel.options[sel.selectedIndex];
        if (sel.value && (!current || search.value.trim() !== labelOf(current))) {
          sel.value = "";
        }
        if (clear) clear.hidden = !search.value;
        open();
      });
      search.addEventListener("blur", function () {
        setTimeout(function () {
          close();
          // Typing without picking an option must not leave a value-looking
          // search string next to an empty native select.
          if (!sel.value && search.value.trim()) {
            search.value = "";
            if (clear) clear.hidden = true;
          }
        }, 120);
      });
      search.addEventListener("keydown", function (e) {
        if (e.key === "Escape") { close(); return; }
        if (e.key === "Enter") {
          e.preventDefault();
          var active = list.querySelector(".head-option.active");
          if (!active) active = items.filter(function (b) { return !b.hidden; })[0];
          if (active) active.click();
          return;
        }
        if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
        e.preventDefault();
        var visible = items.filter(function (b) { return !b.hidden; });
        if (!visible.length) return;
        var current = visible.indexOf(list.querySelector(".head-option.active"));
        var next = e.key === "ArrowDown" ? Math.min(current + 1, visible.length - 1) : (current < 0 ? visible.length - 1 : Math.max(current - 1, 0));
        items.forEach(function (b) { b.classList.remove("active"); });
        visible[next].classList.add("active");
        visible[next].scrollIntoView({ block: "nearest" });
      });
      if (clear) clear.addEventListener("click", function () {
        clearSelection();
        close();
        search.focus();
      });
      sel.addEventListener("change", function () {
        var opt = sel.options[sel.selectedIndex];
        search.value = opt && opt.value ? labelOf(opt) : search.value;
        if (clear) clear.hidden = !sel.value;
      });
      // The region cascade may clear this select when the state changes; keep
      // the visible search text in step with the real value.
      var form = sel.form;
      var region = form && form.querySelector("select[data-region-select]");
      if (region) region.addEventListener("change", function () { setTimeout(syncText, 0); });

      var initial = sel.options[sel.selectedIndex];
      if (initial && initial.value) syncText();
      else if (clear) clear.hidden = true;
    });
  }
  initSearchPicker(document);

  // Type-ahead for the household "Add existing member" page. The server already
  // renders the full result list for ?q=, so typing just fetches that page and
  // drops its result block under the field. This keeps every result form,
  // relationship choice and translated label identical to the no-JS page.
  (function initHouseholdMemberSearch() {
    var wrap = document.querySelector("[data-live-search]");
    if (!wrap) return;
    var form = wrap.querySelector("form.hh-pick-search");
    var input = wrap.querySelector("[data-live-search-input]");
    var panel = wrap.querySelector(".hh-live-results");
    var msg = wrap.querySelector("[data-live-search-msg]");
    var items = wrap.querySelector("[data-live-search-items]");
    if (!form || !input || !panel || !msg || !items) return;
    if (!window.fetch || !window.DOMParser || !window.URL || !window.AbortController) return;

    var timer = null;
    var controller = null;
    var seq = 0;
    var active = -1;
    var searching = wrap.getAttribute("data-searching") || "Searching…";
    var failed = wrap.getAttribute("data-search-error") || "Could not search members.";
    items.setAttribute("role", "listbox");
    var label = wrap.querySelector("label .lbl");
    if (label) items.setAttribute("aria-label", label.textContent.trim());

    function rows() {
      return items.querySelectorAll(".hh-pick");
    }
    function expanded(open) {
      input.setAttribute("aria-expanded", open ? "true" : "false");
    }
    function setActive(index) {
      var nodes = rows();
      if (!nodes.length) { active = -1; return; }
      if (index < 0) index = nodes.length - 1;
      if (index >= nodes.length) index = 0;
      for (var i = 0; i < nodes.length; i++) {
        var on = i === index;
        nodes[i].classList.toggle("is-active", on);
        nodes[i].setAttribute("aria-selected", on ? "true" : "false");
      }
      active = index;
      input.setAttribute("aria-activedescendant", nodes[index].id);
      nodes[index].scrollIntoView({ block: "nearest" });
    }
    function clearActive() {
      active = -1;
      input.removeAttribute("aria-activedescendant");
      Array.prototype.forEach.call(rows(), function (row) {
        row.classList.remove("is-active");
        row.setAttribute("aria-selected", "false");
      });
    }
    function prepareResults() {
      Array.prototype.forEach.call(rows(), function (row, i) {
        row.id = "hh-live-option-" + i;
        row.setAttribute("role", "option");
        row.setAttribute("aria-selected", "false");
      });
      clearActive();
    }
    function choose(row) {
      if (!row) return;
      // Enter on a highlighted result performs that row's Add/Move action with
      // the relationship already selected in the row.
      var button = row.querySelector('form.hh-pick-actions button[type="submit"]');
      if (button) button.click();
    }
    function close() {
      if (timer) { clearTimeout(timer); timer = null; }
      if (controller) { controller.abort(); controller = null; }
      seq++;
      panel.hidden = true;
      panel.removeAttribute("aria-busy");
      msg.hidden = true;
      msg.textContent = "";
      items.innerHTML = "";
      clearActive();
      expanded(false);
    }
    function open() {
      panel.hidden = false;
      expanded(true);
    }
    function showMessage(text) {
      msg.textContent = text;
      msg.hidden = false;
      items.innerHTML = "";
      clearActive();
      open();
    }
    function load(q) {
      var target = new URL(form.getAttribute("action") || location.pathname, location.href);
      target.searchParams.set("q", q);
      var mine = ++seq;
      if (controller) controller.abort();
      controller = new AbortController();
      panel.setAttribute("aria-busy", "true");
      showMessage(searching);
      fetch(target.toString(), {
        credentials: "same-origin",
        cache: "no-store",
        headers: { "Accept": "text/html" },
        signal: controller.signal,
      })
        .then(function (r) {
          if (!r.ok) throw new Error("http " + r.status);
          return r.text();
        })
        .then(function (html) {
          if (mine !== seq) return;
          var doc = new DOMParser().parseFromString(html, "text/html");
          var results = doc.querySelector("[data-hh-results]");
          if (!results) throw new Error("no results");
          msg.hidden = true;
          msg.textContent = "";
          items.innerHTML = results.innerHTML;
          prepareResults();
          panel.removeAttribute("aria-busy");
          open();
        })
        .catch(function (e) {
          if (mine !== seq || (e && e.name === "AbortError")) return;
          panel.removeAttribute("aria-busy");
          showMessage(failed);
        });
    }
    function schedule() {
      var q = input.value.trim();
      if (!q) { close(); return; }
      // Stop an older request from painting results for a previous query.
      if (controller) { controller.abort(); controller = null; seq++; }
      if (timer) clearTimeout(timer);
      timer = setTimeout(function () { timer = null; load(q); }, 220);
    }

    input.addEventListener("input", schedule);
    input.addEventListener("search", schedule);
    input.addEventListener("focus", function () {
      if (input.value.trim() && panel.hidden) schedule();
    });
    input.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !panel.hidden) { e.preventDefault(); close(); return; }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        var nodes = rows();
        if (!nodes.length) return;
        e.preventDefault();
        if (panel.hidden) open();
        if (e.key === "ArrowDown") setActive(active < 0 ? 0 : active + 1);
        else setActive(active < 0 ? nodes.length - 1 : active - 1);
        return;
      }
      if (e.key === "Home" || e.key === "End") {
        var all = rows();
        if (!all.length || panel.hidden) return;
        e.preventDefault();
        setActive(e.key === "Home" ? 0 : all.length - 1);
        return;
      }
      if (e.key === "Enter" && active >= 0 && !panel.hidden) {
        var row = rows()[active];
        if (row) { e.preventDefault(); choose(row); }
      }
    });
    form.addEventListener("submit", close);
    document.addEventListener("click", function (e) {
      if (!panel.hidden && !wrap.contains(e.target)) close();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !panel.hidden) { close(); input.focus(); }
    });
  })();

  // Member profile photo: centre-crop the chosen image, resize it to 500×500
  // and encode WebP at quality 0.85 before the form submits.
  // The branding screen mirrors the chosen mark into its login preview.
  function syncBrandMark(src) {
    Array.prototype.forEach.call(document.querySelectorAll("[data-brand-preview-img]"), function (node) {
      node.src = src || "/logo.png";
    });
  }

  function initPhotoInputs(root) {
    Array.prototype.forEach.call(root.querySelectorAll("[data-photo-field]"), function (field) {
      var input = field.querySelector("[data-photo-input]");
      var hidden = field.querySelector("[data-photo-data]");
      var img = field.querySelector("[data-photo-img]");
      var fallback = field.querySelector("[data-photo-fallback]");
      var remove = field.querySelector("[data-photo-remove]");
      var status = field.querySelector("[data-photo-status]");
      if (!input || !hidden) return;
      var initial = field.getAttribute("data-initial") || "?";
      function setStatus(text, bad) {
        if (!status) return;
        status.textContent = text || "";
        status.className = "photo-status" + (bad ? " bad" : "");
      }
      function showFallback() {
        if (img) { img.hidden = true; img.removeAttribute("src"); }
        if (fallback) { fallback.hidden = false; fallback.textContent = initial; }
        syncBrandMark("");
      }
      function showImage(url) {
        if (img) { img.src = url; img.hidden = false; }
        if (fallback) fallback.hidden = true;
        syncBrandMark(url);
      }
      input.addEventListener("change", function () {
        var file = input.files && input.files[0];
        if (!file) return;
        var errorText = field.getAttribute("data-error") || "Could not process this image.";
        if (file.type.indexOf("image/") !== 0) { setStatus(errorText, true); return; }
        setStatus(field.getAttribute("data-processing") || "Processing…", false);
        var objectUrl = URL.createObjectURL(file);
        var source = new Image();
        source.onload = function () {
          var side = Math.min(source.naturalWidth, source.naturalHeight);
          var sx = (source.naturalWidth - side) / 2;
          var sy = (source.naturalHeight - side) / 2;
          var canvas = document.createElement("canvas");
          canvas.width = 500;
          canvas.height = 500;
          var ctx = canvas.getContext("2d");
          if (!ctx) { URL.revokeObjectURL(objectUrl); setStatus(errorText, true); return; }
          ctx.drawImage(source, sx, sy, side, side, 0, 0, 500, 500);
          URL.revokeObjectURL(objectUrl);
          canvas.toBlob(function (blob) {
            if (!blob || blob.type !== "image/webp") { setStatus(errorText, true); return; }
            var reader = new FileReader();
            reader.onload = function () {
              hidden.value = String(reader.result || "");
              showImage(hidden.value);
              if (remove) remove.checked = false;
              setStatus(field.getAttribute("data-ready") || "Ready", false);
            };
            reader.onerror = function () { setStatus(errorText, true); };
            reader.readAsDataURL(blob);
          }, "image/webp", 0.85);
        };
        source.onerror = function () {
          URL.revokeObjectURL(objectUrl);
          setStatus(errorText, true);
        };
        source.src = objectUrl;
      });
      if (remove) remove.addEventListener("change", function () {
        if (!remove.checked) return;
        hidden.value = "";
        input.value = "";
        showFallback();
        setStatus("", false);
      });
    });
  }
  initPhotoInputs(document);
  // Login branding: the preview name follows the name field as it is typed.
  (function initBrandPreview() {
    var input = document.querySelector("[data-brand-name-input]");
    var target = document.querySelector("[data-brand-preview-name]");
    if (!input || !target) return;
    var fallback = input.getAttribute("data-fallback") || "";
    function update() { target.textContent = (input.value || "").trim() || fallback; }
    input.addEventListener("input", update);
    update();
  })();



  // Member list column chooser: each checkbox shows/hides the matching th+td
  // (data-col) and the choice persists in localStorage so it survives reloads.
  (function initColChooser() {
    var table = document.querySelector("table.list-tbl");
    var chooser = document.querySelector(".col-chooser");
    if (!table || !chooser) return;
    var KEY = "member-cols";
    var DEFAULT_OFF = { group: 1, fellowship: 1, sector: 1 };
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) {}
    var boxes = chooser.querySelectorAll("input[data-col]");
    function apply() {
      var off = {};
      Array.prototype.forEach.call(boxes, function (b) {
        off[b.getAttribute("data-col")] = !b.checked;
      });
      Array.prototype.forEach.call(table.querySelectorAll("[data-col]"), function (cell) {
        cell.style.display = off[cell.getAttribute("data-col")] ? "none" : "";
      });
      // On narrow screens the role is repeated as a chip under the member's
      // name; it belongs to the same column, so switching Position off in the
      // chooser must remove that chip as well.
      table.setAttribute("data-inline-role", off.role ? "off" : "on");
      var st = {};
      Array.prototype.forEach.call(boxes, function (b) {
        st[b.getAttribute("data-col")] = b.checked;
      });
      try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
    }
    Array.prototype.forEach.call(boxes, function (b) {
      var k = b.getAttribute("data-col");
      // Restore the saved choice when there is one; otherwise the markup default
      // (everything except ID and the usually-empty columns) applies.
      b.checked = saved[k] === undefined ? (k !== "id" && !DEFAULT_OFF[k]) : !!saved[k];
      b.addEventListener("change", apply);
    });
    apply();
    // Match the rest of the page: clicking outside a popover dismisses it.
    var details = chooser.querySelector("details");
    document.addEventListener("click", function (e) {
      if (details && details.open && !chooser.contains(e.target)) details.open = false;
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && details && details.open) details.open = false;
    });
  })();

  // Collapsible filter panels: open on desktop, collapsed on phones — unless a
  // filter is already narrowing the list, in which case the panel stays open so
  // the chosen values remain visible. A panel marked data-remember keeps the
  // fold the user chose at every width, so a laptop can put the grid away too.
  (function initFilterBoxes() {
    var boxes = document.querySelectorAll("details.filter-box");
    if (!boxes.length) return;
    var mq = window.matchMedia("(max-width: 640px)");
    var KEY = "filterPanelCollapsed";
    Array.prototype.forEach.call(boxes, function (d) {
      var remember = d.hasAttribute("data-remember");
      var saved = null;
      if (remember) {
        try { saved = window.localStorage.getItem(KEY); } catch (e) { /* private mode */ }
      }
      if (saved === "1") d.open = false;
      else if (saved === "0") d.open = true;
      else if (mq.matches && !d.querySelector(".filter-count")) d.open = false;
      if (remember) {
        // Setting open above fires toggle too, so the page's own default must
        // not be stored as if the user had chosen it.
        var quiet = true;
        window.setTimeout(function () { quiet = false; }, 0);
        d.addEventListener("toggle", function () {
          if (quiet) return;
          saved = d.open ? "0" : "1";
          try { window.localStorage.setItem(KEY, saved); } catch (e) { /* ignore */ }
        });
      }
      mq.addEventListener("change", function () {
        if (!mq.matches && saved !== "1") d.open = true;
      });
    });
  })();

  // Auto-apply filter toolbars: choosing any select submits the GET form so the
  // results update without a separate Filter button. The timeout lets the
  // state/region cascade reset dependent selections before submitting.
  (function initAutoSubmit() {
    Array.prototype.forEach.call(document.querySelectorAll("form[data-auto-submit]"), function (form) {
      form.addEventListener("change", function (e) {
        var el = e.target;
        if (!el || el.tagName !== "SELECT") return;
        window.setTimeout(function () {
          if (form.requestSubmit) form.requestSubmit();
          else form.submit();
        }, 0);
      });
    });
  })();

  // "Swipe sideways" is only true while a table is wider than its scroller: on a
  // phone the secondary columns are hidden and nothing scrolls, so the hint is
  // wrong there and just takes up space.
  (function initScrollHints() {
    function sync() {
      Array.prototype.forEach.call(document.querySelectorAll(".scroll-hint"), function (hint) {
        var wrap = hint.nextElementSibling;
        if (!wrap || !wrap.classList.contains("tbl-wrap")) return;
        hint.style.display = wrap.scrollWidth > wrap.clientWidth + 1 ? "" : "none";
      });
    }
    sync();
    window.addEventListener("resize", sync);
  })();

  // Card/list preference for collection pages. Both views use the same server
  // markup; the choice is stored locally so it survives navigation.
  (function initCollectionViews() {
    var grids = document.querySelectorAll("[data-view-grid]");
    Array.prototype.forEach.call(document.querySelectorAll("[data-view-switch]"), function (toggle) {
      var buttons = toggle.querySelectorAll("[data-view]");
      var key = toggle.getAttribute("data-view-key") || "collection";
      var saved = "card";
      try { if (localStorage.getItem("view:" + key) === "list") saved = "list"; } catch (e) {}
      function apply(view, persist) {
        var list = view === "list";
        Array.prototype.forEach.call(grids, function (grid) {
          grid.classList.toggle("is-list", list);
        });
        Array.prototype.forEach.call(buttons, function (b) {
          b.setAttribute("aria-pressed", b.getAttribute("data-view") === view ? "true" : "false");
        });
        if (persist) {
          try { localStorage.setItem("view:" + key, view); } catch (e) {}
        }
      }
      Array.prototype.forEach.call(buttons, function (b) {
        b.addEventListener("click", function () { apply(b.getAttribute("data-view"), true); });
      });
      apply(saved, false);
    });
  })();

  // Department role depends on a chosen department; keep the second select
  // disabled until there is a department to attach the role to.
  function initDepartmentPosition(root) {
    Array.prototype.forEach.call(root.querySelectorAll("[data-dept-position]"), function (scope) {
      if (scope.getAttribute("data-dept-bound")) return;
      scope.setAttribute("data-dept-bound", "1");
      var dept = scope.querySelector('select[name="department_id"]');
      var pos = scope.querySelector('select[name="department_position"]');
      if (!dept || !pos) return;
      function sync() {
        var hasDepartment = Boolean(dept.value);
        pos.disabled = !hasDepartment;
        if (!hasDepartment) pos.value = "";
      }
      dept.addEventListener("change", sync);
      sync();
    });
  }
  initDepartmentPosition(document);

  // A church-wide role belongs to one Regional Church, so its position select
  // waits for a church: the server rejects a role that has no church to sit in.
  function initChurchPosition(root) {
    Array.prototype.forEach.call(root.querySelectorAll("[data-church-position]"), function (scope) {
      if (scope.getAttribute("data-church-bound")) return;
      scope.setAttribute("data-church-bound", "1");
      var church = scope.querySelector('select[name="church_id"]');
      var pos = scope.querySelector('select[name="church_position"]');
      if (!church || !pos) return;
      function sync(clear) {
        var hasChurch = Boolean(church.value);
        pos.disabled = !hasChurch;
        if (!hasChurch && clear) pos.value = "";
      }
      church.addEventListener("change", function () { sync(true); });
      // Not cleared on load: an existing role keeps its value until the user
      // changes the church themselves.
      sync(false);
    });
  }
  initChurchPosition(document);

  // Tabbed forms (e.g. Assign position). Without JS every pane stays visible
  // and usable; this only hides the panes that are not selected.
  function initTabs(root) {
    Array.prototype.forEach.call(root.querySelectorAll("[data-tabs]"), function (bar) {
      if (bar.getAttribute("data-tabs-bound")) return;
      bar.setAttribute("data-tabs-bound", "1");
      // The bar can sit in a row of its own (the position sheet keeps an info
      // dot beside it), so panes are looked up from the form the bar belongs to
      // rather than its immediate parent; without a form the parent still wraps
      // both the bar and its panes.
      var wrap = bar.closest("form") || bar.parentNode;
      var buttons = bar.querySelectorAll("[data-tab-target]");
      var panes = wrap.querySelectorAll("[data-tab-pane]");
      if (!buttons.length) return;
      function show(key) {
        Array.prototype.forEach.call(buttons, function (b) {
          var on = b.getAttribute("data-tab-target") === key;
          b.classList.toggle("active", on);
          b.setAttribute("aria-selected", on ? "true" : "false");
          b.setAttribute("tabindex", on ? "0" : "-1");
        });
        Array.prototype.forEach.call(panes, function (p) {
          p.hidden = p.getAttribute("data-tab-pane") !== key;
        });
      }
      // The position form keeps its active tab in the hidden `tab` field, so a
      // validation error comes back on the pane the user was editing instead
      // of jumping to the first one.
      function syncTab(key) {
        var hidden = bar.parentNode && bar.parentNode.querySelector('input[name="tab"]');
        if (hidden) hidden.value = key;
      }
      Array.prototype.forEach.call(buttons, function (b, i) {
        b.addEventListener("click", function () { var k = b.getAttribute("data-tab-target"); show(k); syncTab(k); });
        b.addEventListener("keydown", function (e) {
          if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
          e.preventDefault();
          var next = buttons[(i + (e.key === "ArrowRight" ? 1 : buttons.length - 1)) % buttons.length];
          next.focus();
          var k = next.getAttribute("data-tab-target");
          show(k); syncTab(k);
        });
      });
      var initial = bar.querySelector("[data-tab-target].active") || buttons[0];
      show(initial.getAttribute("data-tab-target"));
    });
  }
  initTabs(document);

  // The position dialog's identity strip keeps its role chips on one line and
  // scrolls them sideways when the sheet is narrow. A fade on the right edge
  // says there is more to see, and it goes away once the last chip is in view.
  // A row belongs to one dialog opening, so the resize listener is shared by
  // all of them and rows whose dialog is gone are dropped: one listener per
  // row would pile up on the window every time the dialog opens.
  var chipRows = [];
  function updateChipRow(row) {
    var hidden = row.scrollWidth - row.clientWidth > 2;
    var left = row.scrollWidth - row.clientWidth - Math.ceil(row.scrollLeft);
    row.classList.toggle("is-scrollable", hidden);
    row.classList.toggle("at-end", hidden && left <= 2);
  }
  function refreshChipRows() {
    chipRows = chipRows.filter(function (row) { return row.isConnected; });
    chipRows.forEach(updateChipRow);
  }
  window.addEventListener("resize", refreshChipRows);
  function initRoleChips(root) {
    Array.prototype.forEach.call(root.querySelectorAll(".position-role-chips"), function (row) {
      if (row.getAttribute("data-chips-bound")) return;
      row.setAttribute("data-chips-bound", "1");
      chipRows.push(row);
      row.addEventListener("scroll", function () { updateChipRow(row); }, { passive: true });
      updateChipRow(row);
    });
    refreshChipRows();
  }
  initRoleChips(document);

  // A one-time password page is the response to a POST. Aim its history entry
  // at the list, so refreshing reloads the list (a GET) instead of resubmitting
  // the form and issuing a second password.
  Array.prototype.forEach.call(document.querySelectorAll("[data-reset-result]"), function (el) {
    var target = el.getAttribute("data-reset-result");
    if (!target || !window.history || !window.history.replaceState) return;
    if (location.pathname + location.search === target) return;
    try { window.history.replaceState(null, "", target); } catch (err) { /* keep the POST address */ }
  });

  var modal = document.getElementById("app-modal");
  if (!modal) return;
  var card = modal.querySelector(".modal-card");
  var titleEl = document.getElementById("app-modal-title");
  var bodyEl = document.getElementById("app-modal-body");
  var lastFocus = null;
  var pendingForm = null;
  var discardReturnFocus = null;

  // True when the user changed a field in an open dialog form but has not
  // saved: the close paths then ask first, instead of losing the work silently.
  // Every form in the modal counts (position, member, household, pastor ...).
  // Submit (save, plain or ajax) clears the mark, so a successful save still
  // closes without a prompt and a failed save that re-renders with an error
  // stays editable.
  function formDirty() {
    return !!bodyEl.querySelector('form[data-dirty="1"]');
  }
  // Any edit in a modal form marks it dirty. Delegated on the body, so every
  // form a dialog shows is covered with no per-form binding.
  function markFormDirty(e) {
    var form = e.target && e.target.form;
    if (form && form.tagName === 'FORM') form.setAttribute('data-dirty', '1');
  }
  // A failed save that re-renders the form with an error keeps what the user
  // typed, so the fresh form counts as unsaved too: closing still asks.
  function markFormsDirty() {
    Array.prototype.forEach.call(bodyEl.querySelectorAll('form'), function (form) {
      form.setAttribute('data-dirty', '1');
    });
  }
  // A failed fetch (offline / bad network) leaves the typed values in place;
  // re-enable Save and tell the user to retry instead of navigating away.
  function showNetworkError(button) {
    if (button) button.disabled = false;
    var err = bodyEl.querySelector('.modal-error');
    if (!err) {
      err = document.createElement('div');
      err.className = 'modal-error';
      err.setAttribute('role', 'alert');
      bodyEl.insertBefore(err, bodyEl.firstChild);
    }
    err.textContent = 'Network error. Please try again.';
  }
  bodyEl.addEventListener('input', markFormDirty);
  bodyEl.addEventListener('change', markFormDirty);
  bodyEl.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form || form.tagName !== 'FORM') return;
    // A delete prompt is not a save: if the user cancels it, the form stays
    // dirty, so closing still asks. A confirmed delete leaves the page.
    if (form.hasAttribute('data-confirm')) return;
    form.removeAttribute('data-dirty');
  });
  // Modal forms live inside the dialog, not among the page forms the unsaved
  // guards watch, so they get their own reload / tab-close prompt while they
  // have unsaved edits. The browser shows its own message text.
  window.addEventListener('beforeunload', function (e) {
    if (!formDirty()) return;
    e.preventDefault();
    e.returnValue = '';
  });
  function closeDiscardConfirm() {
    var box = bodyEl.querySelector('[data-discard-confirm]');
    if (box) box.remove();
    var back = discardReturnFocus;
    discardReturnFocus = null;
    if (back && back.isConnected && back.focus) back.focus();
  }
  function requestClose() {
    if (!formDirty()) { closeModal(); return; }
    // A second close request while the prompt is up cancels the prompt and
    // leaves the form open for editing. The prompt in the body is the armed
    // mark, so no separate flag is needed.
    if (bodyEl.querySelector('[data-discard-confirm]')) {
      closeDiscardConfirm();
      return;
    }
    discardReturnFocus = document.activeElement;
    var text = modal.getAttribute('data-discard-text') || 'Unsaved changes will be lost.';
    var yes = modal.getAttribute('data-discard-yes') || 'Discard';
    var box = confirmBox(text, yes, 'data-discard-no', modal.getAttribute('data-cancel'), 'data-discard-yes-btn');
    box.setAttribute('data-discard-confirm', '1');
    box.setAttribute('role', 'alert');
    // The prompt goes at the top of the scrolling body, above the form: a long
    // form overflows under a sticky Save bar, so a prompt placed after the
    // form lands off-screen or behind that bar.
    bodyEl.insertBefore(box, bodyEl.firstChild);
    bodyEl.scrollTop = 0;
    box.querySelector('[data-discard-no]').focus({ preventScroll: true });
  }

  function openModal(title, size) {
    closeDatePicker();
    lastFocus = document.activeElement;
    titleEl.textContent = title || "";
    card.classList.toggle("sm", size === "sm");
    card.classList.toggle("md", size === "md");
    // A sheet keeps its 520px column on desktop and sits on the bottom edge on
    // a phone; the other sizes stay centred everywhere.
    card.classList.toggle("sheet", size === "sheet");
    modal.classList.toggle("sheet", size === "sheet");
    card.classList.remove("has-position");
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeModal() {
    closeDatePicker();
    modal.hidden = true;
    bodyEl.innerHTML = "";
    pendingForm = null;
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
    lastFocus = null;
  }
  // A Home Cell role saved from the structure card re-renders only the cluster
  // card it belongs to: the structure and its fill counts update in place and
  // the page keeps its scroll position.
  function refreshClusterCard(key) {
    var clusterCard = document.querySelector('details[data-cluster-key="' + key + '"]');
    if (!clusterCard || !clusterCard.parentNode) {
      closeModal();
      location.assign("/organization?tab=home-cells");
      return;
    }
    fetch(location.pathname + location.search, { headers: { "X-Requested-With": "modal" } })
      .then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.text(); })
      .then(function (html) {
        var doc = new DOMParser().parseFromString(html, "text/html");
        var fresh = doc.querySelector('details[data-cluster-key="' + key + '"]');
        if (!fresh) { location.assign("/organization?tab=home-cells"); return; }
        fresh.setAttribute("open", "");
        var next = document.importNode(fresh, true);
        clusterCard.parentNode.replaceChild(next, clusterCard);
        closeModal();
        var saved = next.querySelector("#home-cell-panel");
        if (saved) {
          saved.setAttribute("tabindex", "-1");
          saved.focus({ preventScroll: true });
        }
      })
      .catch(function () { location.assign("/organization?tab=home-cells"); });
  }

  modal.addEventListener("click", function (e) {
    var el = e.target;
    if (!el || !el.closest) return;
    if (el.closest("[data-discard-yes-btn]")) { closeModal(); return; }
    if (el.closest("[data-discard-no]")) { closeDiscardConfirm(); return; }
    if (el.closest("[data-close]")) requestClose();
  });
  // Priority steppers are rendered inside the modal body, so one delegated
  // listener covers every sheet. The buttons step the native number input, so
  // typing, arrow keys and form submission keep working unchanged.
  document.addEventListener("click", function (e) {
    var btn = e.target && e.target.closest ? e.target.closest(".stepper-btn[data-step]") : null;
    if (!btn) return;
    var stepper = btn.closest(".priority-stepper");
    var input = stepper ? stepper.querySelector('input[type="number"]') : null;
    if (!input) return;
    e.preventDefault();
    if (Number(btn.getAttribute("data-step")) > 0) input.stepUp(); else input.stepDown();
    input.dispatchEvent(new Event("change", { bubbles: true }));
  });
  document.addEventListener("keydown", function (e) {
    if (modal.hidden) return;
    if (e.key === "Escape") { requestClose(); return; }
    if (e.key !== "Tab") return;
    // Keep keyboard focus inside the dialog while it is open.
    var items = card.querySelectorAll('a[href], button:not([disabled]), input:not([type="hidden"]), select, textarea, [tabindex]:not([tabindex="-1"])');
    if (!items.length) return;
    var first = items[0];
    var last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  function flashUrl(key) {
    var u = new URL(location.href);
    u.searchParams.delete("err");
    u.searchParams.set("ok", key);
    return u.toString();
  }

  // Double-submit guard: once a form is on its way, the button that sent it
  // stops accepting clicks so a slow response cannot create the record twice.
  // Uses a class (never `disabled`) so the button's value still posts, and it
  // re-arms itself in case the navigation never happens.
  document.addEventListener("submit", function (e) {
    var form = e.target;
    if (!form || form.tagName !== "FORM") return;
    if (String(form.method || "get").toLowerCase() !== "post") return;
    var event = e;
    window.setTimeout(function () {
      if (event.defaultPrevented) return;
      var btn = event.submitter || form.querySelector('button[type="submit"], input[type="submit"]');
      if (!btn || btn.classList.contains("is-submitting")) return;
      btn.classList.add("is-submitting");
      btn.setAttribute("aria-busy", "true");
      window.setTimeout(function () {
        btn.classList.remove("is-submitting");
        btn.removeAttribute("aria-busy");
      }, 8000);
    }, 0);
  }, false);

  // Date fields: the Flowbite datepicker renders an inline calendar, so one is
  // mounted per field and shown under it on focus. The native input stays
  // visible and in the form, so its yyyy-mm-dd value, required flag, min/max
  // limits, change events and no-JS submission behave exactly as before.
  // One calendar popover at a time for the whole page: the popover lives on
  // <body>, so keeping this state inside initDatePickers() (called again for
  // every modal) left a calendar floating over the page after the dialog it
  // belonged to closed.
  var dpPop = null;
  var dpInput = null;
  function closeDatePicker() {
    if (dpPop) dpPop.hidden = true;
    dpPop = null;
    dpInput = null;
  }

  function initDatePickers(root) {
    if (typeof window.Datepicker !== "function") return;
    function pad(n) { return (n < 10 ? "0" : "") + n; }
    function iso(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
    function parseValue(value) {
      var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || "");
      return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
    }
    // "Today" must agree with the server, which dates reports in Myanmar time
    // (UTC+6:30); a browser in another timezone can otherwise pick tomorrow.
    function yangonToday() {
      var now = new Date();
      return new Date(now.getTime() + now.getTimezoneOffset() * 60000 + 6.5 * 3600000);
    }
    // The visible area, which on a phone is smaller than the window while the
    // soft keyboard is open; a calendar placed against innerHeight then sits
    // behind the keyboard and looks dead.
    function viewHeight() {
      return (window.visualViewport && window.visualViewport.height) || window.innerHeight;
    }
    function viewTop() {
      return (window.visualViewport && window.visualViewport.offsetTop) || 0;
    }
    function place() {
      if (!dpPop || !dpInput) return;
      var rect = dpInput.getBoundingClientRect();
      var width = dpPop.offsetWidth;
      var height = dpPop.offsetHeight;
      var viewW = (window.visualViewport && window.visualViewport.width) || window.innerWidth;
      var viewH = viewHeight();
      var offsetTop = viewTop();
      var left = Math.max(8, Math.min(rect.left, viewW - width - 8));
      var top = rect.bottom + 6;
      // Flip above the field when there is no room below it, then keep the
      // calendar inside the visible area.
      if (top + height > offsetTop + viewH - 8) {
        top = Math.max(offsetTop + 8, Math.min(rect.top - height - 6, offsetTop + viewH - height - 8));
      }
      dpPop.style.left = left + "px";
      dpPop.style.top = top + "px";
      // A calendar taller than the space left (a small phone in landscape)
      // scrolls inside itself instead of running off the screen.
      dpPop.style.maxHeight = Math.max(200, viewH - 16) + "px";
    }
    function setValue(input, date) {
      input.value = date ? iso(date) : "";
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
      var form = input.form;
      if (date && form && form.hasAttribute("data-auto-submit")) {
        window.setTimeout(function () {
          if (form.requestSubmit) form.requestSubmit();
          else form.submit();
        }, 0);
      }
    }

    if (!initDatePickers.bound) {
      initDatePickers.bound = true;
      document.addEventListener("click", function (e) {
        if (!dpPop) return;
        if (e.target === dpInput) return;
        // Picking a year or a month re-renders the calendar, which detaches the
        // clicked cell before the event reaches the document: contains() would
        // then report "outside" and close the calendar the moment a year is
        // chosen. composedPath() is recorded at dispatch, so it still names the
        // calendar the click started in.
        var path = e.composedPath ? e.composedPath() : null;
        if (path ? path.indexOf(dpPop) > -1 : dpPop.contains(e.target)) return;
        closeDatePicker();
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && dpPop) closeDatePicker();
      });
      window.addEventListener("resize", place);
      // The popover is placed against the viewport, so keep it attached to its
      // field while the page (or a dialog body) scrolls under it.
      window.addEventListener("scroll", function () { if (dpPop) place(); }, true);
      // The soft keyboard opening, or a phone toolbar collapsing, resizes the
      // visual viewport without a window resize on iOS.
      if (window.visualViewport) {
        window.visualViewport.addEventListener("resize", function () { if (dpPop) place(); });
        window.visualViewport.addEventListener("scroll", function () { if (dpPop) place(); });
      }
      // Web fonts and late images move the form under the calendar after it has
      // been placed; settle it once the page has finished loading.
      window.addEventListener("load", function () { if (dpPop) place(); });
      if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
        document.fonts.ready.then(function () { if (dpPop) place(); });
      }
    }

    // Text date fields carry data-datepicker: they keep the same ISO value the
    // native control produced, but show it as yyyy-mm-dd instead of the
    // browser's locale order (an English browser drew every date as MM/DD/YYYY).
    Array.prototype.forEach.call(root.querySelectorAll('input[type="date"], input[data-datepicker]'), function (input) {
      if (input.getAttribute("data-dp-ready")) return;
      input.setAttribute("data-dp-ready", "1");
      input.classList.add("dp-input");

      var pop = document.createElement("div");
      pop.className = "dp-pop";
      pop.hidden = true;
      document.body.appendChild(pop);
      var dp = new window.Datepicker(pop, {
        dateFormat: "yyyy-mm-dd",
        todayHighlight: true,
        maxDate: parseValue(input.getAttribute("max")),
        minDate: parseValue(input.getAttribute("min")),
      });

      // setDate() re-renders the calendar and fires its own changeDate. While
      // we are only syncing the calendar with the field's value that is not a
      // user pick: treating it as one would rewrite the input and, on a
      // data-auto-submit filter, submit the page the moment a field is opened.
      var syncing = false;

      pop.addEventListener("changeDate", function (e) {
        if (syncing) return;
        var date = e.detail && e.detail.date;
        if (!date) return;
        setValue(input, date);
        closeDatePicker();
      });

      // A grey day belongs to the month before or after the one on screen.
      // Tapping it means "that date", not "flip the calendar", so choose it
      // directly; outside min/max the calendar keeps its own month flip.
      pop.addEventListener("click", function (e) {
        var cell = e.target && e.target.closest ? e.target.closest(".datepicker-cell.day") : null;
        if (!cell || cell.classList.contains("disabled")) return;
        var step = cell.classList.contains("next") ? 1 : cell.classList.contains("prev") ? -1 : 0;
        if (!step) return;
        var view = dp.picker && dp.picker.viewDate;
        var day = parseInt(cell.textContent, 10);
        if (!view || !day) return;
        var date = new Date(view.getFullYear(), view.getMonth() + step, day);
        var min = parseValue(input.getAttribute("min"));
        var max = parseValue(input.getAttribute("max"));
        if ((min && date < min) || (max && date > max)) return;
        e.preventDefault();
        e.stopPropagation();
        setValue(input, date);
        closeDatePicker();
      }, true);

      function show() {
        dp.setOptions({
          maxDate: parseValue(input.getAttribute("max")),
          minDate: parseValue(input.getAttribute("min")),
        });
        var current = parseValue(input.value);
        syncing = true;
        try {
          if (current) dp.setDate(current, { render: true });
          else dp.setDate({ clear: true, render: true });
        } finally { syncing = false; }
        // Set the open state after setDate: rendering the calendar can fire its
        // own changeDate, and closing must not leave a visible popover behind.
        if (dpPop && dpPop !== pop) dpPop.hidden = true;
        dpPop = pop;
        dpInput = input;
        pop.hidden = false;
        place();
        // Re-place once the browser has reflowed anything that shifted while
        // the calendar was being built (a hint line, a wrapped label).
        window.setTimeout(function () { if (dpPop === pop) place(); }, 250);
      }
      input.addEventListener("focus", show);
      // Picking a date closes the calendar but leaves the field focused, so a
      // second click fires no focus event; open it again from the click too.
      input.addEventListener("click", function () { if (dpPop !== pop) show(); });
      input.addEventListener("input", function () {
        if (dpPop !== pop) return;
        var current = parseValue(input.value);
        if (!current) return;
        syncing = true;
        try { dp.setDate(current, { render: true }); } finally { syncing = false; }
      });

      // Optional "Today" shortcut, for dates that usually mean now (a daily
      // report) rather than a birth date. The label travels on the input so it
      // stays translated.
      if (input.hasAttribute("data-today")) {
        var todayBtn = document.createElement("button");
        todayBtn.type = "button";
        todayBtn.className = "btn secondary dp-today";
        todayBtn.textContent = input.getAttribute("data-today-label") || "Today";
        todayBtn.addEventListener("click", function () {
          var today = yangonToday();
          var min = parseValue(input.getAttribute("min"));
          var max = parseValue(input.getAttribute("max"));
          if ((min && today < min) || (max && today > max)) return;
          setValue(input, today);
        });
        input.parentNode.insertBefore(todayBtn, input.nextSibling);
      }
    });
  }
  initDatePickers(document);

  // Confirm prompt built from DOM nodes rather than an HTML string: the text
  // comes from a data-confirm attribute, and one day that attribute will carry
  // a record name, so it must never be able to parse as markup. Used for the
  // delete prompt and for the unsaved-changes prompt of modal forms.
  function confirmBox(text, yesLabel, dismissAttr, cancelLabel, yesAttr) {
    var box = document.createElement("div");
    box.className = "modal-confirm";
    var p = document.createElement("p");
    p.textContent = text;
    var actions = document.createElement("div");
    actions.className = "actions";
    var no = document.createElement("button");
    no.type = "button";
    no.className = "btn secondary";
    no.setAttribute(dismissAttr, "1");
    no.textContent = cancelLabel || "Cancel";
    var yes = document.createElement("button");
    yes.type = "button";
    yes.className = "btn danger";
    yes.setAttribute(yesAttr || "data-confirm-yes", "1");
    yes.textContent = yesLabel;
    actions.appendChild(no);
    actions.appendChild(yes);
    box.appendChild(p);
    box.appendChild(actions);
    return box;
  }

  // Delete confirm modal (replaces window.confirm for data-confirm forms)
  document.addEventListener("submit", function (e) {
    var f = e.target;
    if (!f || !f.getAttribute || !f.getAttribute("data-confirm")) return;
    e.preventDefault();
    pendingForm = f;
    var text = f.getAttribute("data-confirm");
    var yesLabel = f.getAttribute("data-confirm-yes") || modal.getAttribute("data-yes") || "OK";
    // A form inside the modal (e.g. deleting the record being edited) keeps
    // its place: replacing the body would detach it and submit() would do
    // nothing. Show the prompt under it with the form hidden instead.
    if (bodyEl.contains(f)) {
      // A delete form can be hidden from the start (its Delete button lives in
      // the main form footer); remember that so Cancel restores the right state.
      f.setAttribute("data-confirm-was-hidden", f.hidden ? "1" : "0");
      f.hidden = true;
      var box = confirmBox(text, yesLabel, "data-confirm-no", modal.getAttribute("data-cancel"));
      // A row's own delete form sits in a list of holders: put the question
      // straight under that row. Appending it to the end of the dialog left the
      // question below the form footer, under buttons that do not answer it.
      var row = f.closest(".region-holder-row");
      if (row && row.parentNode && bodyEl.contains(row)) row.parentNode.insertBefore(box, row.nextSibling);
      else bodyEl.appendChild(box);
      if (box.scrollIntoView) box.scrollIntoView({ block: "nearest" });
      // Focus the safe choice, not the destructive one.
      var inlineNo = box.querySelector("[data-confirm-no]");
      if (inlineNo) inlineNo.focus();
      return;
    }
    openModal(f.getAttribute("data-confirm-title") || modal.getAttribute("data-confirm-title") || "", "sm");
    bodyEl.innerHTML = "";
    bodyEl.appendChild(confirmBox(text, yesLabel, "data-close", modal.getAttribute("data-cancel")));
    var no = bodyEl.querySelector("[data-close]");
    if (no) no.focus();
  });

  function setModalHtml(doc) {
    bodyEl.innerHTML = "";
    // A re-rendered form (validation error, or edit after add) starts at the
    // top so the error summary is not left scrolled out of view.
    bodyEl.scrollTop = 0;
    Array.prototype.forEach.call(doc.body.children, function (n) {
      bodyEl.appendChild(document.importNode(n, true));
    });
    // The compact position sheet is styled by this class instead of :has(),
    // so browsers without :has() keep the same dialog.
    card.classList.toggle("has-position", !!bodyEl.querySelector(".position-form"));
    initRegionCascade(bodyEl);
    initCellStateScope(bodyEl);
    initMustChangeTip(bodyEl);
    initUserPermPreview(bodyEl);
    initDatePickers(bodyEl);
    initHeadPicker(bodyEl);
    initSearchPicker(bodyEl);
    initListFilter(bodyEl);
    initAssignWarn(bodyEl);
    initDepartmentPosition(bodyEl);
    initChurchPosition(bodyEl);
    initTabs(bodyEl);
    initRoleChips(bodyEl);
    initPhotoInputs(bodyEl);
    initStrengthMeters(bodyEl);
  }

  // Open-in-modal: any link with class js-edit-modal (edit forms) or js-add-modal (add forms)
  document.addEventListener("click", function (e) {
    var link = e.target && e.target.closest ? e.target.closest("a.js-add-modal, a.js-edit-modal") : null;
    if (!link) return;
    e.preventDefault();
    var href = link.getAttribute("href");
    if (!href) return;
    var url = href + (href.indexOf("?") > -1 ? "&" : "?") + "modal=1";
    openModal(link.getAttribute("data-modal-title") || "", link.getAttribute("data-modal-size") || "");
    bodyEl.innerHTML = '<p class="muted">' + (modal.getAttribute("data-loading") || "…") + "</p>";
    fetch(url, { headers: { "X-Requested-With": "modal" } })
      .then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.text(); })
      .then(function (html) {
        var doc = new DOMParser().parseFromString(html, "text/html");
        // Read-only panels (for example a role's assigned members) opt out of
        // the form requirement with data-modal-static instead of a dummy form.
        if (!doc.querySelector("form") && !doc.querySelector("[data-modal-static]")) throw new Error("no form");
        setModalHtml(doc);
        var first = bodyEl.querySelector("input:not([type=hidden]), select, textarea");
        if (first) first.focus();
      })
      .catch(function () { location.href = href; });
  });

  // Confirm / cancel buttons of the delete prompt
  bodyEl.addEventListener("click", function (e) {
    var el = e.target;
    if (!el || !el.closest) return;
    var no = el.closest("[data-confirm-no]");
    if (no) {
      var box = no.closest(".modal-confirm");
      if (box) box.remove();
      if (pendingForm) {
        pendingForm.hidden = pendingForm.getAttribute("data-confirm-was-hidden") === "1";
        pendingForm.removeAttribute("data-confirm-was-hidden");
        pendingForm = null;
      }
      return;
    }
    var b = el.closest("[data-confirm-yes]");
    if (!b || !pendingForm) return;
    var f = pendingForm;
    pendingForm = null;
    // The user confirmed the delete: drop unsaved-edit marks so the leave
    // prompt does not ask a second time.
    Array.prototype.forEach.call(bodyEl.querySelectorAll("form[data-dirty]"), function (x) {
      x.removeAttribute("data-dirty");
    });
    f.submit();
  });

  // Submit the edit form inside the modal via fetch
  bodyEl.addEventListener("submit", function (e) {
    var form = e.target;
    if (!form || form.tagName !== "FORM") return;
    // Settings forms keep the dialog open when the server rejects the input:
    // the reply is the form again with an error line; a valid save returns
    // only the address to land on so the list reloads with its flash.
    if (form.hasAttribute("data-modal-ajax")) {
      e.preventDefault();
      var ajaxBtn = form.querySelector('button[type="submit"]');
      if (ajaxBtn) ajaxBtn.disabled = true;
      fetch(form.getAttribute("action") || location.href, {
        method: "POST",
        body: new FormData(form),
        headers: { "X-Requested-With": "modal" },
      })
        .then(function (r) {
          if (r.ok && (r.headers.get("content-type") || "").indexOf("application/json") > -1) {
            return r.json().then(function (data) {
              if (data && data.refreshCluster) { refreshClusterCard(data.refreshCluster); return; }
              if (data && data.redirect) location.assign(data.redirect);
              else location.reload();
            });
          }
          return r.text().then(function (html) {
            var doc = new DOMParser().parseFromString(html, "text/html");
            if (!doc.querySelector("form")) {
              if (ajaxBtn) ajaxBtn.disabled = false;
              form.submit();
              return;
            }
            setModalHtml(doc);
            markFormsDirty();
            var alertEl = bodyEl.querySelector(".modal-error");
            var first = bodyEl.querySelector("input:not([type=hidden]), select, textarea");
            if (alertEl) { alertEl.setAttribute("tabindex", "-1"); alertEl.focus(); }
            else if (first) first.focus();
          });
        })
        .catch(function () { showNetworkError(ajaxBtn); });
      return;
    }
    // Settings forms submit natively so the server redirect (and its ok/err
    // flash) replaces the page; confirm-marked forms are handled below.
    if (form.hasAttribute("data-plain-submit") || form.hasAttribute("data-confirm")) return;
    e.preventDefault();
    var btn = form.querySelector('button[type="submit"]');
    if (btn) btn.disabled = true;
    fetch(form.getAttribute("action") || location.href, {
      method: "POST",
      body: new FormData(form),
      headers: { "X-Requested-With": "modal" },
    })
      .then(function (r) {
        if (r.ok) {
          // Server may tell us where to land (e.g. household detail after
          // create); honor it, else refresh with the flash key as before.
          var redirect = r.headers.get("X-Redirect-To");
          if (redirect) { location.assign(redirect); return; }
          location.assign(flashUrl(form.getAttribute("data-flash-ok") || "member-updated"));
          return;
        }
        return r.text().then(function (html) {
          var doc = new DOMParser().parseFromString(html, "text/html");
          if (doc.querySelector("form")) {
            setModalHtml(doc);
            markFormsDirty();
            var first = bodyEl.querySelector("input:not([type=hidden]), select, textarea");
            if (first) first.focus();
          } else bodyEl.textContent = "Error";
        });
      })
      .catch(function () { showNetworkError(btn); });
  });

  // Long forms (daily reports) ask before a reload or tab close discards
  // unsaved input; submitting the form clears the guard first.
  (function initUnsavedGuards() {
    Array.prototype.forEach.call(document.querySelectorAll("form[data-unsaved-guard]"), function (form) {
      var dirty = false;
      form.addEventListener("input", function () { dirty = true; });
      form.addEventListener("change", function () { dirty = true; });
      form.addEventListener("submit", function () { dirty = false; });
      window.addEventListener("beforeunload", function (e) {
        if (!dirty) return;
        e.preventDefault();
        e.returnValue = "";
      });
    });
  })();

  // Enlarged member-photo preview on hover. Works for member photos and for
  // name links that expose a data-photo-preview URL (Home Cell role names);
  // fixed positioning keeps it outside table scroll containers and it is
  // skipped on touch/coarse pointers.
  (function initPhotoPreview() {
    if (!window.matchMedia || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    var box = document.createElement("div");
    box.className = "photo-preview-float";
    box.setAttribute("aria-hidden", "true");
    var big = document.createElement("img");
    big.alt = "";
    box.appendChild(big);
    document.body.appendChild(box);
    var active = null;
    var photoSelector = 'img[src*="/photo"], [data-photo-preview]';

    function place(x, y) {
      var size = box.offsetWidth || 240;
      var gap = 18;
      var margin = 12;
      var left = x + gap;
      if (left + size > window.innerWidth - margin) left = x - size - gap;
      left = Math.max(margin, Math.min(left, window.innerWidth - size - margin));
      var top = y - size / 2;
      top = Math.max(margin, Math.min(top, window.innerHeight - size - margin));
      box.style.left = Math.round(left) + "px";
      box.style.top = Math.round(top) + "px";
    }

    function show(source, url, x, y) {
      if (active === source) return;
      if (active) active.classList.remove("photo-previewing");
      active = source;
      big.src = url;
      active.classList.add("photo-previewing");
      place(x, y);
      box.classList.add("on");
    }

    function hide() {
      if (active) active.classList.remove("photo-previewing");
      active = null;
      box.classList.remove("on");
    }

    document.addEventListener("pointerover", function (e) {
      if (e.pointerType && e.pointerType !== "mouse") return;
      var target = e.target && e.target.closest ? e.target.closest(photoSelector) : null;
      if (!target) return;
      var url = target.tagName === "IMG"
        ? (target.currentSrc || target.src)
        : target.getAttribute("data-photo-preview");
      if (!url) return;
      show(target, url, e.clientX, e.clientY);
    });

    document.addEventListener("pointermove", function (e) {
      if (active && e.pointerType === "mouse") place(e.clientX, e.clientY);
    });

    document.addEventListener("pointerout", function (e) {
      if (!active || e.target !== active) return;
      var to = e.relatedTarget;
      if (to && to.closest && to.closest(photoSelector)) return;
      hide();
    });

    window.addEventListener("scroll", hide, { passive: true });
  })();

  // Touch has no hover, so a tap opens a full-screen photo preview. Member-list
  // thumbnails sit next to the name link, not inside it, so this does not take
  // away navigation. Linked photos are left alone.
  (function initPhotoLightbox() {
    if (!window.matchMedia || !window.matchMedia("(pointer: coarse)").matches) return;
    var box = document.createElement("div");
    box.className = "photo-lightbox";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "Photo preview");

    var close = document.createElement("button");
    close.type = "button";
    close.className = "photo-lightbox-close";
    close.setAttribute("aria-label", "Close photo preview");
    close.textContent = "\u00d7";

    var big = document.createElement("img");
    big.alt = "";
    box.appendChild(close);
    box.appendChild(big);
    document.body.appendChild(box);

    var lastFocus = null;

    function open(source) {
      lastFocus = document.activeElement;
      big.src = source.currentSrc || source.src;
      box.classList.add("on");
      document.body.classList.add("photo-lightbox-open");
      close.focus();
    }

    function dismiss() {
      box.classList.remove("on");
      document.body.classList.remove("photo-lightbox-open");
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
      lastFocus = null;
    }

    document.addEventListener("click", function (e) {
      var target = e.target;
      if (!target || !target.closest) return;
      if (target.closest(".photo-lightbox")) return;
      var img = target.closest('img[src*="/photo"]');
      if (!img || img.closest("a")) return;
      e.preventDefault();
      open(img);
    });

    box.addEventListener("click", function (e) {
      if (e.target === box || e.target === close) dismiss();
    });

    document.addEventListener("keydown", function (e) {
      if (!box.classList.contains("on")) return;
      if (e.key === "Escape") dismiss();
      if (e.key === "Tab") { e.preventDefault(); close.focus(); }
    });
  })();

  // Swipeable tab strip (Options page): bring the active tab into view so a
  // deep-linked tab (?type=...) is not hidden off the right edge on phones.
  (function revealActiveTab() {
    var strip = document.querySelector(".page-toolbar .tabs");
    if (!strip || strip.scrollWidth <= strip.clientWidth) return;
    var active = strip.querySelector('[aria-current="page"]');
    if (!active) return;
    var s = strip.getBoundingClientRect();
    var a = active.getBoundingClientRect();
    if (a.left < s.left || a.right > s.right) {
      strip.scrollLeft += a.left - s.left - (s.width - a.width) / 2;
    }
  })();

  // Organization avatars fall back to the person's initial when a photo cannot
  // be loaded, rather than leaving an empty circle.
  document.querySelectorAll('.org-avatar img').forEach(function (img) {
    img.addEventListener('error', function () {
      if (img.parentElement) img.parentElement.classList.add('no-photo');
    });
  });

  // Confirmation banners are transient: fade them out, then drop the flash key
  // from the URL so a reload does not replay an old "saved" message.
  (function initFlash() {
    var flash = document.querySelector(".flash");
    if (!flash) return;
    // A flash that carries data-persist (the idle-logout warning) stays until
    // the visitor acts on it, so it must not fade or drop its query here.
    if (flash.hasAttribute("data-persist")) return;
    try {
      var url = new URL(location.href);
      if (url.searchParams.has("ok") || url.searchParams.has("err")) {
        url.searchParams.delete("ok");
        url.searchParams.delete("err");
        history.replaceState(null, "", url.pathname + url.search + url.hash);
      }
    } catch (e) { /* older browser: keep the query, the message still fades */ }
    setTimeout(function () {
      flash.classList.add("flash-out");
      setTimeout(function () { if (flash.parentNode) flash.parentNode.removeChild(flash); }, 400);
    }, 5000);
  })();

  // Sticky section headings must clear the real topbar height: on a narrow
  // phone the nav wraps to three rows, so a hardcoded offset hid the heading.
  (function syncStickyTop() {
    var topbar = document.querySelector(".topbar");
    if (!topbar) return;
    function update() {
      var h = Math.ceil(topbar.getBoundingClientRect().height) + 2;
      document.documentElement.style.setProperty("--sticky-top", h + "px");
    }
    update();
    window.addEventListener("resize", update);
    window.addEventListener("load", update);
  })();

  // Home Cell structure reads one cluster at a time: opening a card collapses the
  // others, so two half-filled structures are never side by side. The cluster
  // holding the chosen Home Cell is pinned open so the selection never loses its
  // structure. Capture phase, because `toggle` does not bubble and cards are
  // replaced after a save.
  document.addEventListener("click", function (e) {
    var summary = e.target && e.target.closest ? e.target.closest("summary") : null;
    if (!summary) return;
    var card = summary.parentElement;
    if (card && card.classList.contains("org-flow-cluster") && card.classList.contains("is-active")) {
      e.preventDefault();
    }
  }, true);
  document.addEventListener("toggle", function (e) {
    var el = e.target;
    if (!el || el.tagName !== "DETAILS") return;
    if (!el.classList) return;
    // Regions & Churches behaves the same way, without a pinned card: one
    // region open at a time keeps the long team and church lists readable.
    if (el.classList.contains("org-region-group")) {
      if (!el.open) return;
      Array.prototype.forEach.call(document.querySelectorAll("details.org-region-group[open]"), function (other) {
        if (other !== el) other.open = false;
      });
      return;
    }
    if (!el.classList.contains("org-flow-cluster")) return;
    var pinned = el.classList.contains("is-active");
    if (!el.open) {
      // Clicking the chosen cluster's header must not hide its structure.
      if (pinned) el.open = true;
      return;
    }
    Array.prototype.forEach.call(document.querySelectorAll("details.org-flow-cluster[open]"), function (other) {
      if (other !== el && !other.classList.contains("is-active")) other.open = false;
    });
  }, true);

  // Pages are rendered on the server, so a click waits for the next response.
  // Show a slim progress bar immediately and warm the destination on hover so
  // moving between pages feels instant instead of dead.
  var progress = null;
  function showProgress() {
    if (!progress) {
      progress = document.createElement("div");
      progress.className = "nav-progress";
      progress.setAttribute("aria-hidden", "true");
      document.body.appendChild(progress);
    }
    progress.classList.add("is-on");
    document.documentElement.classList.add("is-navigating");
  }
  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest ? e.target.closest("a") : null;
    if (!a || a.target || a.hasAttribute("download") || (a.origin && a.origin !== location.origin)) return;
    var href = a.getAttribute("href") || "";
    if (!href || href.charAt(0) === "#" || /^(mailto|tel|javascript):/i.test(href)) return;
    showProgress();
  });
  var prefetched = {};
  function prefetch(href) {
    if (prefetched[href] || href.charAt(0) !== "/") return;
    if (Object.keys(prefetched).length >= 12) return;
    prefetched[href] = true;
    var l = document.createElement("link");
    l.rel = "prefetch";
    l.as = "document";
    l.href = href;
    document.head.appendChild(l);
  }
  // A phone should open on the report, not on a tall review form: the pending
  // review panel ships open for desktop reviewers and folds to its summary on
  // small screens, where one tap opens it again.
  if (window.matchMedia && window.matchMedia("(max-width: 640px)").matches) {
    Array.prototype.forEach.call(document.querySelectorAll("[data-collapse-on-phone]"), function (d) {
      d.open = false;
    });
  }

  // Report print buttons: one tap opens the browser dialog, where the @media
  // print rules strip the navigation, filters and action buttons.
  Array.prototype.forEach.call(document.querySelectorAll("[data-print]"), function (btn) {
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      window.print();
    });
  });

  // Chromium pre-renders links from the Speculation-Rules response header, so
  // the plain document prefetch is only the fallback for other browsers.
  var speculationRules = !!(window.HTMLScriptElement && HTMLScriptElement.supports
    && HTMLScriptElement.supports("speculationrules"));
  document.addEventListener("pointerover", function (e) {
    if (speculationRules) return;
    var a = e.target && e.target.closest ? e.target.closest("a[href^='/']") : null;
    if (!a || a.target || (a.origin && a.origin !== location.origin)) return;
    prefetch(a.getAttribute("href"));
  }, { passive: true });
  window.addEventListener("pageshow", function () {
    if (progress) progress.classList.remove("is-on");
    document.documentElement.classList.remove("is-navigating");
  });
})();
