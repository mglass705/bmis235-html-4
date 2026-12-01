/*
  entry-builder.js: the journal entry form (account, debit, credit) and the
  checker that compares an entry to the correct one, line by line.
  Used by the Journal Entry Drill and the Bank Rec Builder.
  Author: Matthew Glass (mglass2), BMIS 235 HTML-4 (Path 2)
  Written by Claude Code (AI) at Matthew's direction.
*/
(function () {
  'use strict';
  var U = window.U;

  // Every account the tools use. debitUp = this account goes UP with a debit.
  var ACCOUNTS = {
    'Accounts Payable': { type: 'liability', debitUp: false },
    'Accounts Receivable': { type: 'asset', debitUp: true },
    'Allowance for Doubtful Accounts': { type: 'contra-asset', debitUp: false },
    'Bad Debt Expense': { type: 'expense', debitUp: true },
    'Bank Service Charge Expense': { type: 'expense', debitUp: true },
    'Cash': { type: 'asset', debitUp: true },
    'Cost of Goods Sold': { type: 'expense', debitUp: true },
    'Delivery Expense': { type: 'expense', debitUp: true },
    'Interest Receivable': { type: 'asset', debitUp: true },
    'Interest Revenue': { type: 'revenue', debitUp: false },
    'Inventory': { type: 'asset', debitUp: true },
    'Notes Receivable': { type: 'asset', debitUp: true },
    'Purchases': { type: 'periodic', debitUp: true },
    'Sales Discounts': { type: 'contra-revenue', debitUp: true },
    'Sales Returns and Allowances': { type: 'contra-revenue', debitUp: true },
    'Sales Revenue': { type: 'revenue', debitUp: false }
  };
  var NAMES = Object.keys(ACCOUNTS).sort();
  var TYPE_WORDS = {
    asset: 'an asset', liability: 'a liability', revenue: 'a revenue', expense: 'an expense',
    'contra-asset': 'a contra-asset (it offsets Accounts Receivable)',
    'contra-revenue': 'a contra-revenue (it offsets Sales Revenue)',
    periodic: 'a periodic-system'
  };
  // Messages for accounts that commonly sneak into the wrong entry.
  var GLOBAL_EXTRA = {
    'Purchases': 'Your class uses a <strong>perpetual</strong> system, where inventory purchases go straight into the Inventory account. A Purchases account is only used in a periodic system.'
  };

  function sideWhy(acct, side, dir) {
    var a = ACCOUNTS[acct];
    if (!a) return '';
    return U.esc(acct) + ' is ' + TYPE_WORDS[a.type] + ' account, so it goes up with a ' + (a.debitUp ? 'debit' : 'credit') +
      '. Here it ' + (dir === '+' ? 'goes up' : 'goes down') + ', so it\'s a <strong>' + (side === 'Dr' ? 'debit' : 'credit') + '</strong>.';
  }
  function lineText(l) { return (l.side === 'Dr' ? 'Debit ' : 'Credit ') + U.esc(l.acct) + ' ' + U.money(l.amt); }

  /* ---------- The form ---------- */
  var uid = 0;
  function Builder(host, opts) {
    opts = opts || {};
    var id = 'je' + (++uid);
    host.innerHTML =
      '<div class="je">' +
      '<div class="je-head" aria-hidden="true"><span>Account</span><span>Debit</span><span>Credit</span><span></span></div>' +
      '<div class="je-rows"></div>' +
      '<div class="je-tools"><button type="button" class="btn ghost small je-add">+ Add a line</button>' +
      (opts.allowNoEntry ? '<label class="je-none"><input type="checkbox" id="' + id + '-none"> No journal entry needed</label>' : '') +
      '</div><p class="je-totals" aria-live="polite"></p></div>';
    var rowsEl = U.$('.je-rows', host);
    var addBtn = U.$('.je-add', host);
    var noneBox = opts.allowNoEntry ? U.$('#' + id + '-none', host) : null;
    var totalsEl = U.$('.je-totals', host);

    function options(sel) {
      return '<option value="">Choose an account</option>' + NAMES.map(function (n) {
        return '<option' + (n === sel ? ' selected' : '') + '>' + U.esc(n) + '</option>';
      }).join('');
    }
    function addRow(v) {
      v = v || {};
      var row = document.createElement('div');
      row.className = 'je-row';
      row.innerHTML =
        '<select class="je-acct">' + options(v.acct) + '</select>' +
        '<input class="je-dr" type="text" inputmode="decimal" autocomplete="off" value="' + (v.side === 'Dr' ? v.amt : '') + '" placeholder="Debit">' +
        '<input class="je-cr" type="text" inputmode="decimal" autocomplete="off" value="' + (v.side === 'Cr' ? v.amt : '') + '" placeholder="Credit">' +
        '<button type="button" class="je-del">×</button>';
      rowsEl.appendChild(row);
      U.$('.je-del', row).addEventListener('click', function () {
        if (rowsEl.children.length > 1) { row.remove(); renumber(); totals(); }
      });
      U.$all('input,select', row).forEach(function (x) { x.addEventListener('input', function () { row.classList.remove('ok', 'bad'); totals(); }); });
      renumber();
      return row;
    }
    function renumber() {
      Array.prototype.forEach.call(rowsEl.children, function (row, i) {
        var n = i + 1;
        U.$('.je-acct', row).setAttribute('aria-label', 'Line ' + n + ' account');
        U.$('.je-dr', row).setAttribute('aria-label', 'Line ' + n + ' debit amount');
        U.$('.je-cr', row).setAttribute('aria-label', 'Line ' + n + ' credit amount');
        U.$('.je-del', row).setAttribute('aria-label', 'Remove line ' + n);
      });
    }
    function totals() {
      var dr = 0, cr = 0;
      Array.prototype.forEach.call(rowsEl.children, function (row) {
        var d = U.parseNum(U.$('.je-dr', row).value), c = U.parseNum(U.$('.je-cr', row).value);
        if (d > 0) dr += d;
        if (c > 0) cr += c;
      });
      if (noneBox && noneBox.checked) { totalsEl.textContent = 'No entry selected.'; return; }
      totalsEl.textContent = 'Debits ' + U.money(dr) + ' · Credits ' + U.money(cr) +
        (dr > 0 && U.near(dr, cr) ? ' · balanced' : dr > 0 || cr > 0 ? ' · not balanced yet' : '');
    }
    function setDisabled(off) {
      U.$all('input:not([type=checkbox]),select,.je-del,.je-add', host).forEach(function (x) { x.disabled = off; });
      host.classList.toggle('je-off', off);
    }
    addBtn.addEventListener('click', function () { var r = addRow(); U.$('.je-acct', r).focus(); });
    if (noneBox) noneBox.addEventListener('change', function () { setDisabled(noneBox.checked); totals(); });

    var api = {
      reset: function (n) {
        rowsEl.innerHTML = '';
        for (var i = 0; i < (n || 2); i++) addRow();
        if (noneBox) { noneBox.checked = false; setDisabled(false); }
        totals();
      },
      read: function () {
        var out = { noEntry: !!(noneBox && noneBox.checked), lines: [], errors: [] };
        if (out.noEntry) return out;
        Array.prototype.forEach.call(rowsEl.children, function (row, i) {
          var acct = U.$('.je-acct', row).value;
          var d = U.parseNum(U.$('.je-dr', row).value), c = U.parseNum(U.$('.je-cr', row).value);
          if (!acct && d == null && c == null) return; // empty line, ignore
          var n = 'Line ' + (i + 1) + ': ';
          if (!acct) { out.errors.push(n + 'choose an account.'); return; }
          if (d == null && c == null) { out.errors.push(n + 'type an amount in the Debit or the Credit column.'); return; }
          if (d != null && c != null) { out.errors.push(n + 'put the amount in Debit <em>or</em> Credit, not both.'); return; }
          var v = d != null ? d : c;
          if (isNaN(v) || v <= 0) { out.errors.push(n + 'the amount should be a number above zero, like 1250 or 1,250.'); return; }
          out.lines.push({ acct: acct, side: d != null ? 'Dr' : 'Cr', amt: U.round2(v), row: row });
        });
        if (!out.lines.length && !out.errors.length) out.errors.push('Add at least one line, or check "No journal entry needed" if that\'s your answer.');
        return out;
      },
      fill: function (exp) {
        rowsEl.innerHTML = '';
        if (exp.noEntry) { addRow(); addRow(); if (noneBox) { noneBox.checked = true; setDisabled(true); } }
        else {
          if (noneBox) { noneBox.checked = false; setDisabled(false); }
          exp.lines.forEach(function (l) { addRow(l); });
        }
        totals();
      },
      // Hint helper: put the right accounts in the form, but leave the
      // debit/credit columns and amounts for the student to fill in.
      fillAccounts: function (lines) {
        rowsEl.innerHTML = '';
        if (noneBox) { noneBox.checked = false; setDisabled(false); }
        lines.forEach(function (l) { addRow({ acct: l.acct }); });
        totals();
      },
      mark: function (user, okKeys) {
        user.lines.forEach(function (l) {
          var good = okKeys[l.acct + '|' + l.side];
          l.row.classList.toggle('ok', !!good);
          l.row.classList.toggle('bad', !good);
        });
      },
      focus: function () { var s = U.$('.je-acct', host); if (s) s.focus(); }
    };
    api.reset(opts.lines || 2);
    return api;
  }

  /* ---------- The checker ---------- */
  function group(lines) {
    var g = {};
    lines.forEach(function (l) { var k = l.acct + '|' + l.side; g[k] = U.round2((g[k] || 0) + l.amt); });
    return g;
  }
  function sameEntry(a, b) {
    var ga = group(a), gb = group(b);
    var ka = Object.keys(ga), kb = Object.keys(gb);
    if (ka.length !== kb.length) return false;
    return ka.every(function (k) { return gb[k] != null && U.near(ga[k], gb[k]); });
  }

  // exp: { noEntry, noEntryWhy, lines:[{acct, side, amt, dir, why}], alts:[{lines, note}], amountTraps:{acct:[{value,msg}]}, extraWhy:{acct:msg} }
  function check(exp, user) {
    var res = { okKeys: {} };
    if (user.errors.length) {
      return { kind: 'bad', title: 'Finish the entry first.', html: '<ul class="fb-list">' + user.errors.map(function (e) { return '<li>' + e + '</li>'; }).join('') + '</ul>', okKeys: {}, incomplete: true };
    }
    if (exp.noEntry) {
      if (user.noEntry) return { kind: 'good', title: 'Correct: no entry needed.', html: '<p>' + exp.noEntryWhy + '</p>', okKeys: {} };
      return { kind: 'bad', title: 'Not yet. This one doesn\'t need a journal entry.', html: '<p>' + exp.noEntryWhy + '</p>', okKeys: {} };
    }
    if (user.noEntry) {
      return { kind: 'bad', title: 'Not yet. This one does need a journal entry.', html: '<p>' + (exp.needWhy || 'Something changed in the company\'s accounts here, so it has to be recorded.') + '</p>', okKeys: {} };
    }
    // Accepted, but not the textbook way (for example netting two entries into one).
    for (var a = 0; a < (exp.alts || []).length; a++) {
      if (sameEntry(exp.alts[a].lines, user.lines)) {
        var all = {}; user.lines.forEach(function (l) { all[l.acct + '|' + l.side] = true; });
        return { kind: 'close', title: 'That balances, but it\'s not how your class records it.', html: '<p>' + exp.alts[a].note + '</p>', okKeys: all };
      }
    }
    var ge = group(exp.lines), gu = group(user.lines);
    var items = [], allOk = true;
    Object.keys(ge).forEach(function (k) {
      var parts = k.split('|'), acct = parts[0], side = parts[1], amt = ge[k];
      var line = exp.lines.filter(function (l) { return l.acct === acct && l.side === side; })[0];
      var other = acct + '|' + (side === 'Dr' ? 'Cr' : 'Dr');
      if (gu[k] != null && U.near(gu[k], amt)) {
        res.okKeys[k] = true;
        items.push({ ok: true, text: lineText({ acct: acct, side: side, amt: amt }) });
      } else if (gu[k] != null) {
        allOk = false;
        var trap = ((exp.amountTraps || {})[acct] || []).filter(function (t) { return U.near(t.value, gu[k], 0.01); })[0];
        items.push({ ok: false, text: '<strong>' + U.esc(acct) + '</strong> is on the right side, but the amount should be ' + U.money(amt) + ', not ' + U.money(gu[k]) + '. ' + (trap ? trap.msg : (line.calc || '')) });
      } else if (gu[other] != null && ge[other] == null) {
        allOk = false;
        items.push({ ok: false, text: '<strong>' + U.esc(acct) + '</strong> should be a ' + (side === 'Dr' ? 'debit' : 'credit') + ', not a ' + (side === 'Dr' ? 'credit' : 'debit') + '. ' + sideWhy(acct, side, line.dir) });
      } else {
        allOk = false;
        items.push({ ok: false, text: 'Missing a line for <strong>' + U.esc(acct) + '</strong>. ' + (line.why || '') });
      }
    });
    Object.keys(gu).forEach(function (k) {
      var acct = k.split('|')[0];
      var expHasAcct = Object.keys(ge).some(function (e) { return e.split('|')[0] === acct; });
      if (!expHasAcct) {
        allOk = false;
        var why = (exp.extraWhy || {})[acct] || GLOBAL_EXTRA[acct] || 'This account isn\'t part of this transaction.';
        items.push({ ok: false, text: 'Take out <strong>' + U.esc(acct) + '</strong>. ' + why });
      }
    });
    var dr = U.sum(user.lines.filter(function (l) { return l.side === 'Dr'; }).map(function (l) { return l.amt; }));
    var cr = U.sum(user.lines.filter(function (l) { return l.side === 'Cr'; }).map(function (l) { return l.amt; }));
    if (!U.near(dr, cr)) {
      allOk = false;
      items.push({ ok: false, text: 'Debits (' + U.money(dr) + ') and credits (' + U.money(cr) + ') don\'t match. Every entry has to balance.' });
    }
    var list = '<ul class="fb-list">' + items.map(function (it) {
      return '<li class="' + (it.ok ? 'li-ok' : 'li-bad') + '"><span aria-hidden="true">' + (it.ok ? '✓' : '✗') + '</span> <span class="sr-only">' + (it.ok ? 'Correct: ' : 'Problem: ') + '</span>' + it.text + '</li>';
    }).join('') + '</ul>';
    if (allOk) return { kind: 'good', title: 'Correct!', html: list, okKeys: res.okKeys };
    var nOk = items.filter(function (i) { return i.ok; }).length;
    return { kind: nOk ? 'close' : 'bad', title: nOk ? 'Some of it is right. Fix the lines marked ✗.' : 'Not yet. Here\'s what\'s off:', html: list, okKeys: res.okKeys };
  }

  // Show a correct entry as a small ledger table.
  function entryTable(exp) {
    if (exp.noEntry) return '<p class="answer-entry"><strong>No journal entry.</strong></p>';
    var rows = exp.lines.slice().sort(function (a, b) { return a.side === b.side ? 0 : a.side === 'Dr' ? -1 : 1; });
    // keep the textbook's order if it lists more than one entry (like a recovery)
    if (exp.keepOrder) rows = exp.lines;
    return '<table class="answer-entry"><thead><tr><th scope="col">Account</th><th scope="col">Debit</th><th scope="col">Credit</th></tr></thead><tbody>' +
      rows.map(function (l) {
        return '<tr' + (l.side === 'Cr' ? ' class="cr-row"' : '') + '><td>' + U.esc(l.acct) + '</td><td>' + (l.side === 'Dr' ? U.money(l.amt) : '') + '</td><td>' + (l.side === 'Cr' ? U.money(l.amt) : '') + '</td></tr>';
      }).join('') + '</tbody></table>';
  }

  window.Ledger = { ACCOUNTS: ACCOUNTS, Builder: Builder, check: check, entryTable: entryTable, sideWhy: sideWhy };
})();
