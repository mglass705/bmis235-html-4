/*
  bank-rec.js: the Bank Rec Builder (Chapter 5).
  Step 1: sort each item to the bank side or book side (and add or subtract)
          and watch the two adjusted balances meet.
  Step 2: pick which items need a journal entry (book-side only).
  Step 3: record those entries.
  Author: Matthew Glass (mglass2), BMIS 235 HTML-4 (Path 2)
  Written by Claude Code (AI) at Matthew's direction.
*/
(function () {
  'use strict';
  var U = window.U, Ledger = window.Ledger, m = U.money;

  var TYPES = {
    dit: { hint: 'Ask: did the company already record this deposit in its own books? If it did, the bank is the side that\'s behind. When the bank catches up, does its balance go up or down?',
      side: 'bank', dir: '+', label: 'Deposit in transit', lower: 'deposit in transit',
      text: function (x) { return 'A deposit of ' + m(x) + ' made on the last day of the month doesn\'t appear on the bank statement yet.'; },
      why: 'The company already added this deposit to its books, but the bank hasn\'t processed it yet. The bank balance is missing it, so <strong>add it on the bank side</strong>.' },
    oc: { hint: 'Ask: did the company already subtract this check when it wrote it? If it did, the bank is the side that\'s behind. When the bank pays the check, does its balance go up or down?',
      side: 'bank', dir: '-', label: 'Outstanding check', lower: 'outstanding check',
      text: function (x, n) { return 'Check #' + n + ' for ' + m(x) + ' was written and recorded, but it hasn\'t cleared the bank yet.'; },
      why: 'The company already subtracted this check in its books, but the bank hasn\'t paid it yet. <strong>Subtract it on the bank side</strong>.' },
    nsf: { hint: 'Ask: who just found out about this bounced check, the bank or the company? The bank already took the money back out. Which side still thinks it has this cash?',
      side: 'book', dir: '-', label: 'NSF check', lower: 'NSF check',
      text: function (x) { return 'A customer\'s ' + m(x) + ' check that the company deposited came back marked NSF (not sufficient funds).'; },
      why: 'The company added this check to Cash when it was deposited, but it bounced, so the money never arrived. The company just found out, so <strong>subtract it on the book side</strong>.',
      entry: function (x) { return [{ acct: 'Accounts Receivable', side: 'Dr', amt: x, dir: '+', why: 'The customer still owes this money.' }, { acct: 'Cash', side: 'Cr', amt: x, dir: '-', why: 'The check bounced, so the cash never arrived.' }]; },
      extraWhy: { 'Bad Debt Expense': 'A bounced check isn\'t a bad debt yet. The customer still owes the money.' } },
    sc: { hint: 'Ask: who already knows about this fee? The bank already took it out. Which side still needs to record it, and does a fee make cash go up or down?',
      side: 'book', dir: '-', label: 'Bank service charge', lower: 'bank service charge',
      text: function (x) { return 'The bank statement shows a ' + m(x) + ' monthly service charge.'; },
      why: 'The bank already took this fee out. The company learns about it from the statement, so <strong>subtract it on the book side</strong>.',
      entry: function (x) { return [{ acct: 'Bank Service Charge Expense', side: 'Dr', amt: x, dir: '+', why: 'The fee is a cost of doing business.' }, { acct: 'Cash', side: 'Cr', amt: x, dir: '-', why: 'The bank already took the fee.' }]; },
      extraWhy: { 'Accounts Receivable': 'Nobody owes the company for a bank fee. That\'s the NSF check entry, not this one.' } },
    int: { hint: 'Ask: who already knows about this interest? The bank already added it. Which side still needs to record it, and does interest make cash go up or down?',
      side: 'book', dir: '+', label: 'Interest earned', lower: 'interest earned',
      text: function (x) { return 'The bank statement shows ' + m(x) + ' of interest earned on the account.'; },
      why: 'The bank already added this interest. The company learns about it from the statement, so <strong>add it on the book side</strong>.',
      entry: function (x) { return [{ acct: 'Cash', side: 'Dr', amt: x, dir: '+', why: 'The bank already added the interest.' }, { acct: 'Interest Revenue', side: 'Cr', amt: x, dir: '+', why: 'The company earned it.' }]; } }
  };

  var state = null;
  var els = {
    start: U.$('#br-start'), list: U.$('#br-items'), form: U.$('#br-form'), fb: U.$('#br-feedback'),
    bank: U.$('#br-bank'), book: U.$('#br-book'), meter: U.$('#br-meter'),
    step2: U.$('#step2'), form2: U.$('#br-form2'), list2: U.$('#br-entry-picks'), fb2: U.$('#br-feedback2'),
    step3: U.$('#step3'), entries: U.$('#br-entries'), done: U.$('#br-done'), score: U.$('#br-score')
  };
  var session = { tries: 0, right: 0 };

  function make() {
    var T = U.rnd(3000, 9000, 1);
    var items = [{ type: 'dit', amt: U.rnd(400, 2500, 5) }, { type: 'oc', amt: U.rnd(150, 1800, 5), n: U.rnd(1001, 1999, 1) }];
    if (Math.random() < 0.5) items.push({ type: 'oc', amt: U.rnd(100, 900, 5), n: U.rnd(1001, 1999, 1) });
    var book = U.shuffle(['nsf', 'sc', 'int']).slice(0, U.pick([2, 3]));
    book.forEach(function (t) {
      items.push({ type: t, amt: t === 'nsf' ? U.rnd(120, 900, 5) : t === 'sc' ? U.rnd(10, 60, 5) : U.rnd(6, 90, 1) });
    });
    items = U.shuffle(items).map(function (it, i) { it.id = 'item' + i; return it; });
    var bankBal = T, bookBal = T;
    items.forEach(function (it) {
      var t = TYPES[it.type];
      // Work backward from the true cash balance to the two starting balances.
      if (t.side === 'bank') bankBal += t.dir === '+' ? -it.amt : it.amt;
      else bookBal += t.dir === '+' ? -it.amt : it.amt;
    });
    return { trueCash: T, bankBal: U.round2(bankBal), bookBal: U.round2(bookBal), items: items, checked: false, solved: false };
  }

  function choice(it) {
    var s = U.$('input[name="' + it.id + '-side"]:checked'), d = U.$('input[name="' + it.id + '-dir"]:checked');
    return { side: s ? s.value : null, dir: d ? d.value : null };
  }

  function renderItems() {
    els.start.innerHTML = '<span><strong>Balance per bank statement:</strong> ' + m(state.bankBal) + '</span><span><strong>Cash balance in the company\'s books:</strong> ' + m(state.bookBal) + '</span>';
    els.list.innerHTML = state.items.map(function (it, i) {
      var t = TYPES[it.type];
      return '<li class="br-item" id="' + it.id + '"><p class="br-text"><span class="br-num">' + (i + 1) + '</span> ' + t.text(it.amt, it.n) + '</p>' +
        '<div class="br-choices">' +
        '<fieldset><legend>Which side?</legend>' +
        '<label><input type="radio" name="' + it.id + '-side" value="bank"> Bank</label>' +
        '<label><input type="radio" name="' + it.id + '-side" value="book"> Books</label></fieldset>' +
        '<fieldset><legend>Add or subtract?</legend>' +
        '<label><input type="radio" name="' + it.id + '-dir" value="+"> Add</label>' +
        '<label><input type="radio" name="' + it.id + '-dir" value="-"> Subtract</label></fieldset>' +
        '</div><p class="br-hint-row"><button type="button" class="btn ghost small br-hint-btn" aria-expanded="false">Hint</button></p><p class="br-hint hint" hidden>' + t.hint + '</p>' +
        '<p class="br-why" hidden></p></li>';
    }).join('');
    U.$all('input', els.list).forEach(function (r) { r.addEventListener('change', function () { r.closest('.br-item').classList.remove('ok', 'bad'); drawRecon(); }); });
    U.$all('.br-hint-btn', els.list).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var box = U.$('.br-hint', btn.closest('.br-item'));
        box.hidden = !box.hidden;
        btn.setAttribute('aria-expanded', String(!box.hidden));
        btn.textContent = box.hidden ? 'Hint' : 'Hide hint';
      });
    });
  }

  function drawRecon() {
    function col(sideKey, title, start, startLabel) {
      var adj = start, rows = '';
      state.items.forEach(function (it, i) {
        var c = choice(it);
        if (c.side !== sideKey || !c.dir) return;
        adj += c.dir === '+' ? it.amt : -it.amt;
        rows += '<tr><td>' + (c.dir === '+' ? 'Add' : 'Less') + ': item ' + (i + 1) + ' (' + TYPES[it.type].lower + ')</td><td class="num">' + (c.dir === '+' ? '+' : '−') + m(it.amt).replace('−', '') + '</td></tr>';
      });
      adj = U.round2(adj);
      return { adj: adj, html: '<h3>' + title + '</h3><table class="recon"><tbody><tr><td>' + startLabel + '</td><td class="num">' + m(start) + '</td></tr>' + (rows || '<tr><td class="muted" colspan="2">No items placed here yet</td></tr>') +
        '<tr class="adj"><td>Adjusted balance</td><td class="num">' + m(adj) + '</td></tr></tbody></table>' };
    }
    var b = col('bank', 'Bank side', state.bankBal, 'Balance per bank statement');
    var k = col('book', 'Book side', state.bookBal, 'Balance per books');
    els.bank.innerHTML = b.html;
    els.book.innerHTML = k.html;
    var placed = state.items.every(function (it) { var c = choice(it); return c.side && c.dir; });
    var diff = U.round2(Math.abs(b.adj - k.adj));
    var max = Math.max(b.adj, k.adj, 1);
    els.meter.innerHTML =
      '<div class="bar-row"><span class="bar-label">Bank</span><span class="bar"><span class="bar-fill bank" style="width:' + Math.max(2, b.adj / max * 100) + '%"></span></span><span class="bar-val">' + m(b.adj) + '</span></div>' +
      '<div class="bar-row"><span class="bar-label">Books</span><span class="bar"><span class="bar-fill book" style="width:' + Math.max(2, k.adj / max * 100) + '%"></span></span><span class="bar-val">' + m(k.adj) + '</span></div>' +
      '<p class="meter-text ' + (diff < 0.005 && placed ? 'is-match' : '') + '">' + (diff < 0.005 && placed ? '✓ The adjusted balances match: ' + m(b.adj) + '. That\'s the company\'s true cash balance.' : placed ? 'Off by ' + m(diff) + '. When every item is in the right place, the two adjusted balances will match.' : 'Place every item and watch the two balances move toward each other. Off by ' + m(diff) + ' right now.') + '</p>';
  }

  els.form.addEventListener('submit', function (e) {
    e.preventDefault();
    var missing = state.items.filter(function (it) { var c = choice(it); return !c.side || !c.dir; });
    if (missing.length) {
      U.showFeedback(els.fb, { kind: 'bad', title: 'Place every item first.', html: '<p>Choose a side and add or subtract for item' + (missing.length > 1 ? 's ' : ' ') + missing.map(function (it) { return state.items.indexOf(it) + 1; }).join(', ') + '.</p>' });
      return;
    }
    var allRight = true;
    state.items.forEach(function (it) {
      var t = TYPES[it.type], c = choice(it), li = U.$('#' + it.id), whyEl = U.$('.br-why', li);
      var ok = c.side === t.side && c.dir === t.dir;
      if (!ok) allRight = false;
      li.classList.toggle('ok', ok); li.classList.toggle('bad', !ok);
      var lead = ok ? '✓ ' + t.label + '. ' : c.side !== t.side ? '✗ Wrong side. This is ' + (/^[aeiou]/.test(t.lower) ? 'an ' : 'a ') + t.lower + '. ' : '✗ Right side, wrong direction. ';
      whyEl.innerHTML = lead + t.why;
      whyEl.hidden = false;
    });
    if (!state.checked) {
      state.checked = true;
      U.Store.record('bankrec', 'sort', allRight);
      session.tries++; if (allRight) session.right++;
      els.score.innerHTML = '<strong>This session:</strong> ' + session.right + ' of ' + session.tries + ' reconciliations sorted correctly on the first try.';
    }
    if (allRight) {
      U.showFeedback(els.fb, { kind: 'good', title: 'Balanced!', html: '<p>Every item is on the right side, and both adjusted balances equal ' + m(state.trueCash) + '. On to step 2.</p>' });
      openStep2();
    } else {
      var n = state.items.filter(function (it) { return U.$('#' + it.id).classList.contains('bad'); }).length;
      U.showFeedback(els.fb, { kind: 'close', title: n + ' item' + (n > 1 ? 's need' : ' needs') + ' fixing.', html: '<p>Read the note under each item marked ✗, change your choice, and check again. <strong>Tip:</strong> adjust the side that doesn\'t know about the item yet.</p>' });
    }
  });

  U.$('#br-show').addEventListener('click', function () {
    if (!state.checked) {
      state.checked = true;
      U.Store.record('bankrec', 'sort', false);
      session.tries++;
      els.score.innerHTML = '<strong>This session:</strong> ' + session.right + ' of ' + session.tries + ' reconciliations sorted correctly on the first try.';
    }
    state.items.forEach(function (it) {
      var t = TYPES[it.type];
      U.$('input[name="' + it.id + '-side"][value="' + t.side + '"]').checked = true;
      U.$('input[name="' + it.id + '-dir"][value="' + t.dir + '"]').checked = true;
      var li = U.$('#' + it.id); li.classList.add('ok'); li.classList.remove('bad');
      var whyEl = U.$('.br-why', li); whyEl.innerHTML = t.label + '. ' + t.why; whyEl.hidden = false;
    });
    drawRecon();
    U.showFeedback(els.fb, { kind: 'close', title: 'Here\'s the answer.', html: '<p>Read the note under each item, then try a new reconciliation. This one counts as missed in your practice log.</p>' });
    openStep2();
  });

  function openStep2() {
    els.step2.hidden = false;
    els.list2.innerHTML = state.items.map(function (it, i) {
      return '<li><label><input type="checkbox" value="' + it.id + '"> Item ' + (i + 1) + ': ' + TYPES[it.type].lower + ' (' + m(it.amt) + ')</label></li>';
    }).join('');
    U.clearFeedback(els.fb2);
    els.step3.hidden = true;
  }

  els.form2.addEventListener('submit', function (e) {
    e.preventDefault();
    var picked = U.$all('input:checked', els.list2).map(function (x) { return x.value; });
    var wrong = [];
    state.items.forEach(function (it, i) {
      var needs = TYPES[it.type].side === 'book', got = picked.indexOf(it.id) !== -1;
      if (needs !== got) wrong.push('Item ' + (i + 1) + ' (' + TYPES[it.type].lower + ') ' + (needs ? '<strong>does</strong> need an entry: it\'s a book-side item, so the company\'s Cash account is out of date.' : '<strong>doesn\'t</strong> need an entry: it\'s a bank-side item, and the company\'s books are already right about it.'));
    });
    if (!wrong.length) {
      U.showFeedback(els.fb2, { kind: 'good', title: 'Correct!', html: '<p>Only book-side items get journal entries, because they\'re things the company didn\'t know about until it saw the bank statement.</p>' });
      openStep3();
    } else {
      U.showFeedback(els.fb2, { kind: 'bad', title: 'Not quite.', html: '<ul class="fb-list">' + wrong.map(function (w) { return '<li class="li-bad"><span aria-hidden="true">✗</span> ' + w + '</li>'; }).join('') + '</ul>' });
    }
  });

  function openStep3() {
    els.step3.hidden = false;
    els.done.hidden = true;
    var bookItems = state.items.filter(function (it) { return TYPES[it.type].side === 'book'; });
    els.entries.innerHTML = bookItems.map(function (it) {
      return '<form class="br-entry" id="' + it.id + '-entry" novalidate><h3>' + TYPES[it.type].label + ': ' + m(it.amt) + '</h3><div class="je-host"></div>' +
        '<div class="actions"><button type="submit" class="btn">Check entry</button><button type="button" class="btn ghost br-entry-hint">Hint (1 of 2)</button><button type="button" class="btn ghost br-entry-show">Show answer</button></div>' +
        '<div class="hint" aria-live="polite" hidden></div>' +
        '<div class="feedback" role="status" aria-live="polite"></div></form>';
    }).join('');
    var solved = {};
    bookItems.forEach(function (it) {
      var t = TYPES[it.type], form = U.$('#' + it.id + '-entry'), fb = U.$('.feedback', form);
      var exp = { lines: t.entry(it.amt), extraWhy: t.extraWhy || {} };
      var b = Ledger.Builder(U.$('.je-host', form), { lines: 2 });
      var first = true;
      function finish() {
        solved[it.id] = true;
        if (Object.keys(solved).length === bookItems.length) {
          els.done.innerHTML = '<p class="fb-title">✓ Reconciliation complete.</p><p>After these entries, the Cash account in the books shows ' + m(state.trueCash) + ', the same as the adjusted bank balance. That\'s the point of a bank reconciliation: both sides agree on the true cash balance.</p><p><button type="button" class="btn" id="br-again">Try a new reconciliation</button></p>';
          els.done.hidden = false;
          U.$('#br-again').addEventListener('click', function () { reset(); U.$('#step1-title').focus(); });
        }
      }
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var user = b.read(), r = Ledger.check(exp, user);
        if (r.incomplete) { U.showFeedback(fb, r); return; }
        b.mark(user, r.okKeys);
        if (first) { first = false; U.Store.record('bankrec', 'entry-' + it.type, r.kind === 'good'); }
        if (r.kind === 'good') r.html += '<p>' + (it.type === 'sc' ? 'Your class may call this account Office Expense or Miscellaneous Expense. Use your professor\'s name for it.' : '') + '</p>';
        U.showFeedback(fb, r);
        if (r.kind === 'good') finish();
      });
      var hintLevel = 0, hintBtn = U.$('.br-entry-hint', form), hintBox = U.$('.hint', form);
      hintBtn.addEventListener('click', function () {
        hintLevel++;
        if (hintLevel === 1) {
          hintBox.innerHTML = '<ol class="hint-steps"><li><strong>Which accounts:</strong> ' + U.shuffle(exp.lines.map(function (l) { return l.acct; })).join(' and ') + '.<p><button type="button" class="btn ghost small hint-action">Put these accounts in the form for me</button></p></li></ol>';
          var fillBtn = U.$('.hint-action', hintBox);
          fillBtn.addEventListener('click', function () { b.fillAccounts(U.shuffle(exp.lines)); fillBtn.disabled = true; fillBtn.textContent = 'Accounts added. Now pick Debit or Credit for each.'; });
          hintBtn.textContent = 'Next hint (2 of 2)';
        } else {
          var li = document.createElement('li');
          li.innerHTML = '<strong>Debit or credit?</strong><ul>' + exp.lines.map(function (l) { return '<li>' + l.acct + ' goes <strong>' + (l.dir === '+' ? 'up' : 'down') + '</strong>, so it\'s a <strong>' + (l.side === 'Dr' ? 'debit' : 'credit') + '</strong>. ' + l.why + '</li>'; }).join('') + '</ul>';
          U.$('ol', hintBox).appendChild(li);
          hintBtn.disabled = true; hintBtn.textContent = 'No more hints';
        }
        hintBox.hidden = false;
      });
      U.$('.br-entry-show', form).addEventListener('click', function () {
        if (first) { first = false; U.Store.record('bankrec', 'entry-' + it.type, false); }
        b.fill(exp);
        U.showFeedback(fb, { kind: 'close', title: 'Here\'s the entry.', html: Ledger.entryTable(exp) });
        finish();
      });
    });
  }

  function reset() {
    state = make();
    renderItems();
    drawRecon();
    U.clearFeedback(els.fb);
    els.step2.hidden = true;
    els.step3.hidden = true;
  }
  U.$('#br-new').addEventListener('click', function () { reset(); U.$('#step1-title').focus(); });

  reset();
  window.BankRec = { get state() { return state; }, TYPES: TYPES };
})();
