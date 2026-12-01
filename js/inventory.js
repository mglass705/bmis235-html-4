/*
  inventory.js: the Inventory Cost Flow tool (Chapter 7).
  "See it": squares show which units' costs go to cost of goods sold vs.
  ending inventory under each method. "Practice it": calculate them yourself.
  Author: Matthew Glass (mglass2), BMIS 235 HTML-4 (Path 2)
  Written by Claude Code (AI) at Matthew's direction.
*/
(function () {
  'use strict';
  var U = window.U, IM = window.InvMath, m = U.money;
  var UNITS_PER_SQUARE = 5;

  // soldFrom (optional): units sold from each batch, shown as an extra column (used by a practice hint).
  function dataTable(sc, showSpecific, soldFrom) {
    var r0 = IM.compute(sc, 'fifo');
    var html = '<div class="table-scroll"><table class="data-table"><caption class="sr-only">Inventory available for sale</caption><thead><tr><th scope="col">Batch</th><th scope="col">Units</th><th scope="col">Cost per unit</th><th scope="col">Total cost</th>' + (soldFrom ? '<th scope="col" class="hint-col">Units sold</th>' : '') + '</tr></thead><tbody>' +
      sc.batches.map(function (b, i) {
        return '<tr><th scope="row"><span class="swatch b' + i + '" aria-hidden="true"></span>' + b.label + '</th><td>' + b.units + '</td><td>' + m(b.cost) + '</td><td>' + m(b.units * b.cost) + '</td>' + (soldFrom ? '<td class="hint-col">' + soldFrom[i] + '</td>' : '') + '</tr>';
      }).join('') +
      '<tr class="total"><th scope="row">Goods available for sale</th><td>' + r0.unitsAvail + '</td><td></td><td>' + m(r0.cga) + '</td>' + (soldFrom ? '<td class="hint-col">' + sc.sold + '</td>' : '') + '</tr></tbody></table></div>' +
      '<p class="sold-line"><strong>Units sold: ' + sc.sold + '</strong> at ' + m(sc.price) + ' each (sales of ' + m(sc.sold * sc.price) + ').</p>';
    if (showSpecific) {
      html += '<p class="sold-line">For specific identification, the units sold were: ' + sc.batches.map(function (b, i) {
        return sc.specific[i] + ' from ' + b.label.charAt(0).toLowerCase() + b.label.slice(1);
      }).join(', ') + '.</p>';
    }
    return html;
  }

  function squares(n, sold, cls) {
    var out = '';
    for (var k = 0; k < n; k++) out += '<span class="sq ' + cls + (k < sold ? ' sold' : '') + '"></span>';
    return out;
  }

  function visual(sc, method) {
    var r = IM.compute(sc, method);
    var html = '<p class="legend"><span class="sq b0 sold" aria-hidden="true"></span> Sold: cost goes to <strong>cost of goods sold</strong> &nbsp; <span class="sq b0" aria-hidden="true"></span> Still on hand: <strong>ending inventory</strong> &nbsp; <span class="muted">(each square = ' + UNITS_PER_SQUARE + ' units)</span></p>';
    if (method === 'avg') {
      html += sc.batches.map(function (b, i) {
        return '<div class="layer pooled-src"><div class="layer-label"><span>' + b.label + '</span><span class="muted">' + b.units + ' × ' + m(b.cost) + '</span></div><div class="squares" aria-hidden="true">' + squares(b.units / UNITS_PER_SQUARE, 0, 'b' + i) + '</div></div>';
      }).join('');
      html += '<div class="layer pooled"><div class="layer-label"><span><strong>All units averaged together</strong></span><span>' + r.unitsAvail + ' units at ' + m(r.avg) + ' each</span></div>' +
        '<div class="squares" aria-hidden="true">' + squares(r.unitsAvail / UNITS_PER_SQUARE, sc.sold / UNITS_PER_SQUARE, 'bavg') + '</div>' +
        '<p class="layer-note">Sold ' + sc.sold + ' → cost of goods sold · Kept ' + (r.unitsAvail - sc.sold) + ' → ending inventory</p></div>';
    } else {
      html += sc.batches.map(function (b, i) {
        var s = r.soldFrom[i];
        return '<div class="layer"><div class="layer-label"><span>' + b.label + '</span><span class="muted">' + b.units + ' × ' + m(b.cost) + '</span></div>' +
          '<div class="squares" aria-hidden="true">' + squares(b.units / UNITS_PER_SQUARE, s / UNITS_PER_SQUARE, 'b' + i) + '</div>' +
          '<p class="layer-note">Sold ' + s + ' → cost of goods sold · Kept ' + (b.units - s) + ' → ending inventory</p></div>';
      }).join('');
    }
    var order = { fifo: 'FIFO (first in, first out) sells the <strong>oldest</strong> units first, starting from beginning inventory.',
                  lifo: 'LIFO (last in, first out) sells the <strong>newest</strong> units first, starting from the latest purchase.',
                  avg: 'Weighted average blends every unit into one <strong>average cost</strong>, then uses it for both the units sold and the units left.',
                  spec: 'Specific identification uses the <strong>actual units</strong> that were sold, each at its own batch\'s cost.' }[method];
    return '<p class="method-rule">' + order + '</p>' + html;
  }

  function mathHtml(sc, method) {
    var r = IM.compute(sc, method);
    var lines = [];
    if (method === 'avg') lines.push('Average cost per unit = ' + m(r.cga) + ' ÷ ' + r.unitsAvail + ' units = <strong>' + m(r.avg) + '</strong> (rounded to the cent)');
    lines.push('Cost of goods sold = ' + IM.partsText(r.cogsParts) + ' = <strong>' + m(r.cogs) + '</strong>');
    lines.push('Ending inventory = ' + (method === 'avg' ? m(r.cga) + ' − ' + m(r.cogs) : IM.partsText(r.eiParts)) + ' = <strong>' + m(r.ei) + '</strong>');
    lines.push('Check: ' + m(r.cogs) + ' + ' + m(r.ei) + ' = ' + m(U.round2(r.cogs + r.ei)) + ', the cost of goods available ✓');
    return '<ul class="math-lines">' + lines.map(function (l) { return '<li>' + l + '</li>'; }).join('') + '</ul>';
  }

  function compareHtml(sc, method) {
    var rs = IM.METHODS.map(function (k) { return IM.compute(sc, k); });
    var sales = sc.sold * sc.price;
    return '<div class="table-scroll"><table class="data-table compare"><caption class="sr-only">All four methods compared</caption><thead><tr><th scope="col">Method</th><th scope="col">Cost of goods sold</th><th scope="col">Ending inventory</th><th scope="col">Gross profit<br><span class="muted">(sales ' + m(sales) + ' − COGS)</span></th></tr></thead><tbody>' +
      rs.map(function (r) {
        return '<tr' + (r.method === method ? ' class="current"' : '') + '><th scope="row">' + IM.NAMES[r.method] + (r.method === method ? ' <span class="sr-only">(shown above)</span>' : '') + '</th><td>' + m(r.cogs) + '</td><td>' + m(r.ei) + '</td><td>' + m(r.gp) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  function insight(sc) {
    var f = IM.compute(sc, 'fifo'), l = IM.compute(sc, 'lifo');
    var rising = f.cogs < l.cogs;
    var low = rising ? 'FIFO' : 'LIFO', high = rising ? 'LIFO' : 'FIFO';
    return 'Unit costs are <strong>' + (rising ? 'rising' : 'falling') + '</strong> here, so the ' + (rising ? 'oldest units are the cheapest' : 'newest units are the cheapest') + '. ' +
      low + ' gives the <strong>lowest cost of goods sold</strong>, the highest ending inventory, and the highest gross profit. ' +
      high + ' gives the highest cost of goods sold, the lowest ending inventory, and the lowest gross profit. Weighted average lands in between. ' +
      'Operating expenses don\'t depend on the inventory method, so <strong>income before tax</strong> moves by exactly the same amount as gross profit.';
  }

  /* ---------- See it ---------- */
  var see = { sc: null, method: 'fifo' };
  var seeData = U.$('#see-data'), seeVisual = U.$('#see-visual'), seeMath = U.$('#see-math'), seeCompare = U.$('#see-compare'), seeInsight = U.$('#see-insight');
  function trendNow() { var t = U.$('input[name="trend"]:checked'); return t ? t.value : 'rising'; }
  function drawSee() {
    seeData.innerHTML = dataTable(see.sc, see.method === 'spec');
    seeVisual.innerHTML = visual(see.sc, see.method);
    seeMath.innerHTML = mathHtml(see.sc, see.method);
    seeCompare.innerHTML = compareHtml(see.sc, see.method);
    seeInsight.innerHTML = insight(see.sc);
  }
  function newSee() { see.sc = IM.make(trendNow()); drawSee(); }
  U.$all('input[name="method"]').forEach(function (r) { r.addEventListener('change', function () { see.method = r.value; drawSee(); }); });
  U.$all('input[name="trend"]').forEach(function (r) { r.addEventListener('change', newSee); });
  U.$('#see-new').addEventListener('click', newSee);

  /* ---------- Practice it ---------- */
  var tryEls = { data: U.$('#try-data'), ask: U.$('#try-ask'), form: U.$('#try-form'), cogs: U.$('#try-cogs'), ei: U.$('#try-ei'),
    fb: U.$('#try-feedback'), explain: U.$('#try-explain'), hint: U.$('#try-hint-box'), score: U.$('#try-score') };
  var tryState = { sc: null, method: null, checked: false, hints: 0, tries: 0, right: 0 };
  var HINTS = {
    fifo: ['FIFO = first in, first out. The units sold are the <strong>oldest</strong> ones: start with beginning inventory and work forward.'],
    lifo: ['LIFO = last in, first out. The units sold are the <strong>newest</strong> ones: start with the latest purchase and work backward.'],
    avg: ['Find the average cost per unit first: total cost of goods available ÷ total units available. Round it to the cent, then multiply by the units sold.'],
    spec: ['Use the exact units listed as sold from each batch, each at that batch\'s cost.']
  };
  // Step-by-step hints (added after classmate testing): each one goes a step further.
  function practiceHints() {
    var sc = tryState.sc, method = tryState.method, r = IM.compute(sc, method);
    var list = [{ title: 'The rule', html: HINTS[method][0] }];
    if (method === 'avg') {
      list.push({ title: 'Find the average', html: 'The cost of goods available is ' + m(r.cga) + ' for ' + r.unitsAvail + ' units. Divide to get the average cost per unit, and round it to the cent.' });
      list.push({ title: 'Set it up', html: 'Cost of goods sold = ' + sc.sold + ' units \u00d7 (average cost) = <strong>?</strong><br>Ending inventory = ' + m(r.cga) + ' \u2212 cost of goods sold = <strong>?</strong>' });
    } else {
      list.push({ title: 'Which units are sold', html: 'Look at the new <strong>Units sold</strong> column in the table above: it shows how many units ' + (method === 'spec' ? 'were sold' : IM.NAMES[method] + ' counts as sold') + ' from each batch.',
        run: function () { tryEls.data.innerHTML = dataTable(sc, method === 'spec', r.soldFrom); } });
      list.push({ title: 'Set it up', html: 'Cost of goods sold = ' + IM.partsText(r.cogsParts) + ' = <strong>?</strong><br>Ending inventory = ' + m(r.cga) + ' (cost of goods available) \u2212 cost of goods sold = <strong>?</strong>' });
    }
    return list;
  }
  function hintButtonText() {
    var n = tryState.hintList.length;
    return tryState.hints >= n ? 'No more hints' : tryState.hints === 0 ? 'Hint (1 of ' + n + ')' : 'Next hint (' + (tryState.hints + 1) + ' of ' + n + ')';
  }

  function newTry() {
    tryState.sc = IM.make(U.pick(['rising', 'falling']));
    tryState.method = U.pick(IM.METHODS);
    tryState.checked = false; tryState.hints = 0;
    tryEls.data.innerHTML = dataTable(tryState.sc, tryState.method === 'spec');
    tryEls.ask.innerHTML = 'Using <strong>' + IM.NAMES[tryState.method] + '</strong> (periodic), find cost of goods sold and ending inventory.' + (tryState.method === 'avg' ? ' Round the average cost per unit to the cent.' : '');
    tryEls.cogs.value = ''; tryEls.ei.value = '';
    U.clearFeedback(tryEls.fb);
    tryEls.explain.hidden = true; tryEls.explain.innerHTML = '';
    tryEls.hint.hidden = true; tryEls.hint.innerHTML = '';
    tryState.hintList = practiceHints();
    U.$('#try-hint').disabled = false;
    U.$('#try-hint').textContent = hintButtonText();
  }

  function judge(value, want, which, r) {
    var tol = tryState.method === 'avg' ? 1 : 0.5;
    var label = which === 'cogs' ? 'Cost of goods sold' : 'Ending inventory';
    if (U.near(value, want, tol) || (which === 'ei' && r.eiAlt != null && U.near(value, r.eiAlt, tol))) return { ok: true, text: label + ': ' + m(value) + ' ✓' };
    var msg = null;
    IM.METHODS.forEach(function (k) {
      if (msg || k === tryState.method) return;
      var x = IM.compute(tryState.sc, k);
      if (U.near(value, which === 'cogs' ? x.cogs : x.ei, tol)) msg = 'That\'s the <strong>' + IM.NAMES[k] + '</strong> number. ' + HINTS[tryState.method][0];
    });
    if (!msg && U.near(value, which === 'cogs' ? r.ei : r.cogs, tol)) msg = 'That\'s the number for ' + (which === 'cogs' ? 'ending inventory' : 'cost of goods sold') + '. Looks like the two are swapped.';
    if (!msg && U.near(value, r.cga, tol)) msg = 'That\'s the cost of <em>all</em> goods available. Split it into what was sold and what\'s left.';
    return { ok: false, text: label + ': not ' + m(value) + '. ' + (msg || 'Check which units count as sold under ' + IM.NAMES[tryState.method] + '.') };
  }

  function showTryAnswer() {
    var sc = tryState.sc, method = tryState.method;
    tryEls.explain.innerHTML = '<h3>The math</h3>' + mathHtml(sc, method) +
      '<p><button type="button" class="btn ghost small" id="try-to-see">Show this problem in the diagram above</button></p>';
    tryEls.explain.hidden = false;
    U.$('#try-to-see').addEventListener('click', function () {
      see.sc = sc; see.method = method;
      U.$all('input[name="method"]').forEach(function (r) { r.checked = r.value === method; });
      U.$all('input[name="trend"]').forEach(function (r) { r.checked = r.value === sc.trend; });
      drawSee();
      U.$('#see-title').scrollIntoView({ behavior: U.reduceMotion ? 'auto' : 'smooth', block: 'start' });
      U.$('#see-title').focus();
    });
  }

  function record(right) {
    if (tryState.checked) return;
    tryState.checked = true;
    U.Store.record('inventory', tryState.method, right);
    tryState.tries++; if (right) tryState.right++;
    tryEls.score.innerHTML = '<strong>This session:</strong> ' + tryState.right + ' of ' + tryState.tries + ' right on the first try.';
  }

  tryEls.form.addEventListener('submit', function (e) {
    e.preventDefault();
    var c = U.parseNum(tryEls.cogs.value), ei = U.parseNum(tryEls.ei.value);
    if (c == null || ei == null || isNaN(c) || isNaN(ei)) {
      U.showFeedback(tryEls.fb, { kind: 'bad', title: 'Fill in both boxes with numbers.', html: '<p>For example 1450 or 1,450.</p>' });
      return;
    }
    var r = IM.compute(tryState.sc, tryState.method);
    var a = judge(c, r.cogs, 'cogs', r), b = judge(ei, r.ei, 'ei', r);
    var items = [a, b];
    if (!a.ok && !b.ok && !U.near(c + ei, r.cga, 1)) items.push({ ok: false, text: 'Quick check: cost of goods sold + ending inventory should equal the cost of goods available (' + m(r.cga) + '). Yours add up to ' + m(c + ei) + '.' });
    var right = a.ok && b.ok;
    record(right);
    U.showFeedback(tryEls.fb, { kind: right ? 'good' : (a.ok || b.ok ? 'close' : 'bad'), title: right ? 'Both correct!' : (a.ok || b.ok ? 'One of two. Fix the one marked ✗.' : 'Not yet.'),
      html: '<ul class="fb-list">' + items.map(function (it) { return '<li class="' + (it.ok ? 'li-ok' : 'li-bad') + '"><span aria-hidden="true">' + (it.ok ? '✓' : '✗') + '</span> ' + it.text + '</li>'; }).join('') + '</ul>' });
    if (right) showTryAnswer();
  });
  U.$('#try-hint').addEventListener('click', function () {
    var h = tryState.hintList[tryState.hints];
    if (!h) return;
    tryState.hints++;
    var ol = U.$('ol', tryEls.hint);
    if (!ol) { tryEls.hint.innerHTML = '<p class="hint-head">Step-by-step hints <span class="muted">(each one goes a step further)</span></p><ol class="hint-steps"></ol>'; ol = U.$('ol', tryEls.hint); }
    var li = document.createElement('li');
    li.innerHTML = '<strong>' + h.title + ':</strong> ' + h.html;
    ol.appendChild(li);
    if (h.run) h.run();
    tryEls.hint.hidden = false;
    U.$('#try-hint').textContent = hintButtonText();
    U.$('#try-hint').disabled = tryState.hints >= tryState.hintList.length;
  });
  U.$('#try-show').addEventListener('click', function () {
    record(false);
    var r = IM.compute(tryState.sc, tryState.method);
    tryEls.cogs.value = r.cogs; tryEls.ei.value = r.ei;
    U.showFeedback(tryEls.fb, { kind: 'close', title: 'Here\'s the answer.', html: '<p>Read through the math, then try a new problem. This one counts as missed in your practice log.</p>' });
    showTryAnswer();
  });
  U.$('#try-new').addEventListener('click', function () { newTry(); U.$('#try-title').focus(); });

  newSee();
  newTry();
  window.InvTool = { see: see, tryState: tryState };
})();
