/*
  inventory-math.js: makes inventory problems and works out cost of goods sold
  and ending inventory under FIFO, LIFO, weighted average, and specific
  identification. Uses the periodic approach (cost flows worked out once,
  at the end of the period).
  Author: Matthew Glass (mglass2), BMIS 235 HTML-4 (Path 2)
  Written by Claude Code (AI) at Matthew's direction.
*/
(function () {
  'use strict';
  var U = window.U;
  var LABELS = ['Beginning inventory', 'Purchase on March 10', 'Purchase on June 22'];
  var NAMES = { fifo: 'FIFO', lifo: 'LIFO', avg: 'Weighted average', spec: 'Specific identification' };

  // trend: 'rising' or 'falling' unit costs
  function make(trend) {
    var units = [U.rnd(20, 60, 10), U.rnd(20, 60, 10), U.rnd(20, 60, 10)];
    var base = U.rnd(8, 20, 1), s1 = U.rnd(1, 3, 1), s2 = U.rnd(1, 3, 1);
    var costs = trend === 'falling' ? [base + s1 + s2, base + s2, base] : [base, base + s1, base + s1 + s2];
    var total = U.sum(units);
    // Sell enough that FIFO and LIFO both have to dip into a second batch.
    var lo = Math.max(units[0], units[2]) + 10, hi = total - 10;
    var sold = U.rnd(lo, hi, 10);
    var price = Math.max.apply(null, costs) + U.rnd(6, 14, 1);
    // Specific identification: which units were actually sold, by batch.
    var spec = [0, 0, 0], left = sold, guard = 0;
    while (left > 0 && guard++ < 500) {
      var i = Math.floor(Math.random() * 3);
      if (spec[i] < units[i]) { spec[i] += 10; left -= 10; }
    }
    return {
      trend: trend,
      batches: units.map(function (u, i) { return { label: LABELS[i], units: u, cost: costs[i] }; }),
      sold: sold, price: price, specific: spec
    };
  }

  function compute(sc, method) {
    var b = sc.batches;
    var cga = U.sum(b.map(function (x) { return x.units * x.cost; }));
    var ua = U.sum(b.map(function (x) { return x.units; }));
    var out = { method: method, cga: cga, unitsAvail: ua, sold: sc.sold, cogsParts: [], eiParts: [], avg: null };
    var soldFrom = [0, 0, 0];
    if (method === 'fifo' || method === 'lifo') {
      var need = sc.sold;
      var order = method === 'fifo' ? [0, 1, 2] : [2, 1, 0];
      order.forEach(function (i) { var take = Math.min(need, b[i].units); soldFrom[i] = take; need -= take; });
    } else if (method === 'spec') {
      soldFrom = sc.specific.slice();
    }
    if (method === 'avg') {
      out.avg = U.round2(cga / ua);           // average cost per unit, rounded to the cent
      out.cogs = U.round2(sc.sold * out.avg);
      out.ei = U.round2(cga - out.cogs);      // so COGS + ending inventory = goods available
      out.eiAlt = U.round2((ua - sc.sold) * out.avg);
      out.cogsParts = [{ batch: -1, units: sc.sold, cost: out.avg }];
      out.eiParts = [{ batch: -1, units: ua - sc.sold, cost: out.avg }];
    } else {
      // List COGS pieces in the order they're taken (oldest first for FIFO, newest first for LIFO).
      var takeOrder = method === 'lifo' ? [2, 1, 0] : [0, 1, 2];
      takeOrder.forEach(function (i) { if (soldFrom[i]) out.cogsParts.push({ batch: i, units: soldFrom[i], cost: b[i].cost }); });
      b.forEach(function (x, i) { var keep = x.units - soldFrom[i]; if (keep) out.eiParts.push({ batch: i, units: keep, cost: x.cost }); });
      out.cogs = U.sum(out.cogsParts.map(function (p) { return p.units * p.cost; }));
      out.ei = U.sum(out.eiParts.map(function (p) { return p.units * p.cost; }));
    }
    out.soldFrom = soldFrom;
    out.sales = sc.sold * sc.price;
    out.gp = U.round2(out.sales - out.cogs);
    return out;
  }

  function partsText(parts) {
    return parts.map(function (p) { return p.units + ' × ' + U.money(p.cost); }).join(' + ');
  }

  window.InvMath = { make: make, compute: compute, NAMES: NAMES, partsText: partsText, METHODS: ['fifo', 'lifo', 'avg', 'spec'] };
})();
