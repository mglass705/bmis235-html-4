/*
  common.js: shared helpers for every page of the ACCT 260 Study Lab.
  Author: Matthew Glass (mglass2), BMIS 235 HTML-4 (Path 2)
  Written by Claude Code (AI) at Matthew's direction.
*/
(function () {
  'use strict';
  var U = {};

  U.$ = function (sel, root) { return (root || document).querySelector(sel); };
  U.$all = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  // Random whole numbers (or steps like 50, 100) between min and max.
  U.rnd = function (min, max, step) {
    step = step || 1;
    var n = Math.floor((max - min) / step + 1e-9) + 1;
    return U.round2(min + step * Math.floor(Math.random() * n));
  };
  U.pick = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };
  U.shuffle = function (arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  };
  U.round2 = function (n) { return Math.round((n + (n >= 0 ? 1e-9 : -1e-9)) * 100) / 100; };
  U.near = function (a, b, tol) { return Math.abs(a - b) <= (tol == null ? 0.005 : tol); };
  U.sum = function (arr) { return arr.reduce(function (s, x) { return s + x; }, 0); };

  // $1,234 or $1,234.50
  U.money = function (n) {
    var neg = n < 0;
    n = Math.abs(U.round2(n));
    var cents = Math.round(n * 100) % 100 !== 0;
    return (neg ? '−' : '') + '$' + n.toLocaleString('en-US', { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: 2 });
  };

  // Read what someone typed: "$1,200", "1200.00", "45%". Returns null if empty, NaN if not a number.
  U.parseNum = function (s) {
    s = String(s == null ? '' : s).trim().replace(/[−–]/g, '-').replace(/[$,\s%]/g, '');
    if (s === '') return null;
    if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return NaN;
    return parseFloat(s);
  };

  U.esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  // Feedback box: kind is good | close | bad
  U.showFeedback = function (el, r) {
    var icon = r.kind === 'good' ? '✓' : r.kind === 'close' ? '≈' : '✗';
    el.className = el.className.replace(/\s*is-\w+/g, '') + ' is-' + r.kind;
    el.innerHTML = '<p class="fb-title"><span aria-hidden="true">' + icon + '</span> ' + r.title + '</p>' + (r.html || '');
  };
  U.clearFeedback = function (el) {
    el.className = el.className.replace(/\s*is-\w+/g, '');
    el.innerHTML = '';
  };

  U.today = function () {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  };

  // Practice log, saved only in this browser on this device.
  // Counts whether each problem was right on the FIRST try.
  // Internal storage name. It still says 261 (an early typo) on purpose: renaming it would erase practice already saved.
  var KEY = 'acct261-study-lab-v1';
  U.Store = {
    load: function () {
      try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
    },
    save: function (d) {
      try { localStorage.setItem(KEY, JSON.stringify(d)); return true; } catch (e) { return false; }
    },
    record: function (tool, itemId, right) {
      var d = U.Store.load();
      d.items = d.items || {};
      d.days = d.days || {};
      var k = tool + ':' + itemId;
      var it = d.items[k] = d.items[k] || { tries: 0, right: 0 };
      it.tries++; if (right) it.right++;
      var day = d.days[U.today()] = d.days[U.today()] || {};
      var t = day[tool] = day[tool] || { tries: 0, right: 0 };
      t.tries++; if (right) t.right++;
      U.Store.save(d);
    },
    reset: function () { try { localStorage.removeItem(KEY); } catch (e) { /* storage blocked */ } }
  };

  U.TOOLS = { drill: 'Journal Entry Drill', inventory: 'Inventory Cost Flow', bankrec: 'Bank Rec Builder' };
  U.reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  window.U = U;
})();
