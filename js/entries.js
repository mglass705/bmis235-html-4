/*
  entries.js: the Journal Entry Drill. Makes mixed Chapter 5-8 problems with
  new numbers each time, checks answers right away, and explains why.
  Author: Matthew Glass (mglass2), BMIS 235 HTML-4 (Path 2)
  Written by Claude Code (AI) at Matthew's direction.
*/
(function () {
  'use strict';
  var U = window.U, Ledger = window.Ledger, InvMath = window.InvMath;
  var m = U.money;
  var CO = 'Bulldog Supply Co.';
  var CH_NAMES = { 5: 'Ch 5 · Cash and bank reconciliations', 6: 'Ch 6 · Merchandising', 7: 'Ch 7 · Inventory costing', 8: 'Ch 8 · Receivables' };
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  function L(acct, side, amt, dir, why, calc) { return { acct: acct, side: side, amt: U.round2(amt), dir: dir, why: why || '', calc: calc || '' }; }
  function round10(x) { return Math.round(x / 10) * 10; }
  function round100(x) { return Math.round(x / 100) * 100; }
  function round1(x) { return Math.round(x * 10) / 10; }
  function dataTable(rows) {
    return '<table class="mini-table"><tbody>' + rows.map(function (r) { return '<tr><th scope="row">' + r[0] + '</th><td>' + r[1] + '</td></tr>'; }).join('') + '</tbody></table>';
  }

  var T = [];

  /* ======================= Chapter 5: cash and bank reconciliations ======================= */
  var BOOK_RULE = '<strong>Rule of thumb:</strong> only <strong>book-side</strong> items (NSF checks, service charges, interest earned) get journal entries. Bank-side items (deposits in transit, outstanding checks) never do.';

  T.push({ id: 'c5-nsf', ch: 5, make: function () {
    var x = U.rnd(120, 900, 5);
    return { type: 'entry',
      prompt: 'While doing its bank reconciliation, ' + CO + ' finds that a customer\'s ' + m(x) + ' check came back marked <strong>NSF</strong> (not sufficient funds). What entry does the company record?',
      hint: 'Did the company really get this cash? Does the customer still owe it?',
      lines: [L('Accounts Receivable', 'Dr', x, '+', 'The customer still owes this money, so Accounts Receivable goes back up.'),
              L('Cash', 'Cr', x, '-', 'The check bounced, so the cash the company recorded never really arrived.')],
      extraWhy: { 'Bad Debt Expense': 'Not yet. A bounced check isn\'t a bad debt. The customer still owes the money, and the company will try to collect it.' },
      explain: 'An NSF check is a <strong>book-side</strong> item: the bank already took the money back out, and the company only finds out from the bank statement. The customer still owes the money, so it goes back into Accounts Receivable.',
      tip: '<strong>Look-alike:</strong> a bank service charge also lowers Cash, but nobody owes the company for it, so it\'s an expense instead of a receivable.' };
  } });

  T.push({ id: 'c5-service', ch: 5, make: function () {
    var x = U.rnd(10, 60, 5);
    return { type: 'entry',
      prompt: 'The bank statement shows a ' + m(x) + ' monthly service charge that ' + CO + ' hasn\'t recorded yet. What entry does the company record?',
      hint: 'The bank took a fee. Does someone owe that back, or is it a cost?',
      lines: [L('Bank Service Charge Expense', 'Dr', x, '+', 'The fee is a cost of doing business, so it\'s an expense.'),
              L('Cash', 'Cr', x, '-', 'The bank already took the fee out of the account.')],
      extraWhy: { 'Accounts Receivable': 'Nobody owes the company for a bank fee, so there\'s no receivable. That\'s what happens with an NSF check, not a service charge.' },
      explain: 'A service charge is a <strong>book-side</strong> item: the bank already took the fee, and the company learns about it from the statement. It\'s a cost, so it\'s an expense. <em>Your class might call this account Office Expense or Miscellaneous Expense. Use the name your professor uses.</em>',
      tip: '<strong>Look-alike:</strong> an NSF check also lowers Cash, but there the customer still owes the money, so it goes back to Accounts Receivable.' };
  } });

  T.push({ id: 'c5-interest', ch: 5, make: function () {
    var x = U.rnd(6, 90, 1);
    return { type: 'entry',
      prompt: 'The bank statement shows ' + m(x) + ' of interest earned on ' + CO + '\'s checking account. The company hasn\'t recorded it yet. What entry does it record?',
      hint: 'Who already knows about this money: the bank or the company?',
      lines: [L('Cash', 'Dr', x, '+', 'The bank already added the interest to the account.'),
              L('Interest Revenue', 'Cr', x, '+', 'The company earned it, so it\'s revenue.')],
      explain: 'Interest the bank adds is a <strong>book-side</strong> item: the bank already added it, so the company records it. Cash goes up, and the company earned it, so it\'s Interest Revenue.',
      tip: '<strong>Look-alike:</strong> a deposit in transit also adds to cash on the reconciliation, but it\'s a bank-side item, so the company records nothing for it.' };
  } });

  T.push({ id: 'c5-dit', ch: 5, make: function () {
    var x = U.rnd(400, 3000, 10);
    var why = 'A deposit in transit is a <strong>bank-side</strong> item. The company already recorded this deposit in its Cash account; the bank just hadn\'t processed it by the statement date. It gets fixed on the bank side of the reconciliation, so the company\'s books need no entry.';
    return { type: 'entry', noEntry: true, noEntryWhy: why,
      prompt: CO + '\'s bank reconciliation shows a <strong>deposit in transit</strong> of ' + m(x) + '. What entry does the company record for it?',
      hint: 'Has the company already recorded this deposit?',
      explain: why, tip: BOOK_RULE };
  } });

  T.push({ id: 'c5-oc', ch: 5, make: function () {
    var x = U.rnd(150, 2500, 5), n = U.rnd(1001, 1999, 1);
    var why = 'An outstanding check is a <strong>bank-side</strong> item. The company already subtracted this check from Cash when it wrote it; the bank just hasn\'t paid it yet. It gets handled on the bank side of the reconciliation, so no entry.';
    return { type: 'entry', noEntry: true, noEntryWhy: why,
      prompt: 'Check #' + n + ' for ' + m(x) + ' is listed as <strong>outstanding</strong> on ' + CO + '\'s bank reconciliation. What entry does the company record for it?',
      hint: 'When the company wrote this check, did it already record it?',
      explain: why, tip: BOOK_RULE };
  } });

  var REC_ITEMS = [
    { key: 'dit', name: 'a deposit in transit', ans: 'bank+', why: 'The company already added this deposit to its books, but the bank hasn\'t processed it yet. The bank balance is missing it, so add it on the bank side.' },
    { key: 'oc', name: 'an outstanding check', ans: 'bank-', why: 'The company already subtracted this check in its books, but the bank hasn\'t paid it yet. Subtract it on the bank side.' },
    { key: 'nsf', name: 'an NSF check from a customer', ans: 'book-', why: 'The company added this check to Cash when it was deposited, but it bounced, so the money never arrived. The company just found out, so subtract it on the book side.' },
    { key: 'sc', name: 'a bank service charge', ans: 'book-', why: 'The bank already took this fee out. The company learns about it from the statement, so subtract it on the book side.' },
    { key: 'int', name: 'interest earned on the account', ans: 'book+', why: 'The bank already added this interest. The company learns about it from the statement, so add it on the book side.' }
  ];
  T.push({ id: 'c5-side', ch: 5, make: function () {
    var it = U.pick(REC_ITEMS);
    var opts = [
      { v: 'bank+', text: 'Add it to the bank statement balance' },
      { v: 'bank-', text: 'Subtract it from the bank statement balance' },
      { v: 'book+', text: 'Add it to the book (Cash account) balance' },
      { v: 'book-', text: 'Subtract it from the book (Cash account) balance' }
    ];
    return { type: 'mc',
      prompt: 'On a bank reconciliation, where does <strong>' + it.name + '</strong> go?',
      hint: 'Which side doesn\'t know about this item yet: the bank or the company?',
      options: opts.map(function (o) {
        var right = o.v === it.ans;
        var sameSide = o.v.slice(0, 4) === it.ans.slice(0, 4);
        return { text: o.text, correct: right, why: right ? it.why : (sameSide ? 'Right side, wrong direction. ' : 'Wrong side. Ask who doesn\'t know about it yet. ') + it.why };
      }),
      explain: it.why, tip: '<strong>The side that doesn\'t know about the item yet is the side that gets adjusted.</strong> ' + BOOK_RULE };
  } });

  T.push({ id: 'c5-equiv', ch: 5, make: function () {
    return { type: 'mc',
      prompt: 'Which of these counts as a <strong>cash equivalent</strong>?',
      hint: 'Think short-term and very easy to turn into cash. How close to maturity does it have to be?',
      options: U.shuffle([
        { text: 'A U.S. Treasury bill bought 2 months before it matures', correct: true, why: 'Cash equivalents are short-term, highly liquid investments bought within three months of maturity. Two months fits.' },
        { text: 'A certificate of deposit bought 9 months before it matures', correct: false, why: 'Nine months is too long. A cash equivalent has to be within three months of maturity when it\'s bought.' },
        { text: 'Shares of stock in another company', correct: false, why: 'Stock prices go up and down, so stock isn\'t a cash equivalent.' },
        { text: 'A customer\'s account that\'s due in 30 days', correct: false, why: 'That\'s a receivable, not an investment. It goes in Accounts Receivable.' }
      ]),
      explain: 'Cash equivalents are short-term, highly liquid investments bought within <strong>three months</strong> of maturity. They\'re reported together with cash on the balance sheet.' };
  } });

  /* ======================= Chapter 6: merchandising (perpetual) ======================= */
  var NOT_SELLER = 'Sales Returns and Allowances is for the seller. Here ' + CO + ' is the buyer.';

  T.push({ id: 'c6-purchase', ch: 6, make: function () {
    var p = U.rnd(2000, 9000, 100);
    return { type: 'entry',
      prompt: CO + ' buys ' + m(p) + ' of inventory on account, terms 2/10, n/30. Record the purchase.',
      hint: 'What did the company get, and what does it now owe?',
      lines: [L('Inventory', 'Dr', p, '+', 'In a perpetual system, purchases go straight into Inventory.'),
              L('Accounts Payable', 'Cr', p, '+', 'Bought on account, so the company owes the supplier.')],
      extraWhy: { 'Cash': 'It was bought on account, so no cash has been paid yet.' },
      explain: 'In a perpetual system, the Inventory account is updated every time goods come in or go out. Buying on account means Accounts Payable goes up. The terms (2/10, n/30) don\'t matter until the company pays.',
      tip: '<strong>Look-alike:</strong> when ' + CO + ' is the <em>seller</em>, a sale needs two parts (Sales Revenue and Cost of Goods Sold). A purchase needs only this one.' };
  } });

  T.push({ id: 'c6-pret', ch: 6, make: function () {
    var p = U.rnd(3000, 9000, 100), r = U.rnd(200, 900, 100);
    return { type: 'entry',
      prompt: CO + ' bought ' + m(p) + ' of inventory on account. It returns ' + m(r) + ' of damaged goods to the supplier. Record the return.',
      hint: 'Run the purchase entry partly in reverse.',
      lines: [L('Accounts Payable', 'Dr', r, '-', 'The company owes the supplier less now.'),
              L('Inventory', 'Cr', r, '-', 'The goods went back, so there\'s less inventory.')],
      extraWhy: { 'Sales Returns and Allowances': NOT_SELLER, 'Cash': 'No cash changes hands. The company just owes the supplier less.' },
      explain: 'The buyer sends goods back, so it owes the supplier less (Accounts Payable down) and has less inventory (Inventory down). It\'s the purchase entry run partly in reverse.',
      tip: '<strong>Look-alike:</strong> when a <em>customer</em> returns goods to ' + CO + ', the seller uses Sales Returns and Allowances and also moves the cost from Cost of Goods Sold back to Inventory.' };
  } });

  T.push({ id: 'c6-pallow', ch: 6, make: function () {
    var r = U.rnd(100, 600, 50);
    return { type: 'entry',
      prompt: 'A supplier gives ' + CO + ' a ' + m(r) + ' allowance (a price cut) on slightly damaged inventory it bought on account. ' + CO + ' keeps the goods. Record the allowance.',
      hint: 'For the buyer, an allowance is recorded the same way as a return.',
      lines: [L('Accounts Payable', 'Dr', r, '-', 'The company owes the supplier less.'),
              L('Inventory', 'Cr', r, '-', 'The goods the company kept now cost less.')],
      extraWhy: { 'Sales Returns and Allowances': NOT_SELLER, 'Cash': 'No cash changes hands. The company just owes the supplier less.' },
      explain: 'For the buyer, a purchase allowance is recorded like a return: the company owes less, and the goods it kept now cost less, so Inventory goes down.',
      tip: '<strong>Look-alike:</strong> on the seller\'s side, an allowance only touches Sales Returns and Allowances and Accounts Receivable. No inventory moves, because the customer keeps the goods.' };
  } });

  T.push({ id: 'c6-pdisc', ch: 6, make: function () {
    var p = U.rnd(3000, 9000, 100), r = Math.random() < 0.5 ? 0 : U.rnd(200, 900, 100);
    var owed = p - r, d = U.round2(owed * 0.02), cash = U.round2(owed - d);
    var traps = {};
    if (r) {
      var after = 'Take the discount on what\'s still owed <em>after</em> the return (' + m(owed) + '), not the original ' + m(p) + '.';
      traps['Accounts Payable'] = [{ value: p, msg: 'The return already lowered what\'s owed. Only ' + m(owed) + ' is left to pay off.' }];
      traps['Cash'] = [{ value: U.round2(p * 0.98), msg: after }];
      traps['Inventory'] = [{ value: U.round2(p * 0.02), msg: after }];
    } else {
      traps['Cash'] = [{ value: owed, msg: 'Paying inside the discount period means the company pays 2% less.' }];
      traps['Accounts Payable'] = [{ value: cash, msg: 'The whole ' + m(owed) + ' debt is wiped out, even though the company pays less.' }];
    }
    return { type: 'entry',
      prompt: CO + ' bought ' + m(p) + ' of inventory on account, terms 2/10, n/30.' + (r ? ' It returned ' + m(r) + ' of those goods.' : '') + ' It pays the supplier <strong>within the 10-day discount period</strong>. Record the payment.',
      hint: 'Accounts Payable goes down by the full amount owed. Where does the 2% go in a perpetual system?',
      lines: [L('Accounts Payable', 'Dr', owed, '-', 'The whole debt is paid off.'),
              L('Inventory', 'Cr', d, '-', 'In a perpetual system, the discount lowers the cost of the inventory.', '2% × ' + m(owed) + ' = ' + m(d) + '.'),
              L('Cash', 'Cr', cash, '-', 'The company pays 2% less.', m(owed) + ' − ' + m(d) + ' = ' + m(cash) + '.')],
      amountTraps: traps,
      extraWhy: { 'Sales Discounts': 'Sales Discounts is for the seller. As the buyer, the discount lowers what the inventory cost, so Inventory goes down.' },
      explain: '2/10, n/30 means 2% off if paid within 10 days; otherwise the full amount is due in 30. The company clears the whole ' + m(owed) + ' it owed, pays only ' + m(cash) + ', and in a perpetual system the ' + m(d) + ' discount lowers the cost of Inventory.',
      tip: '<strong>Look-alike:</strong> paying <em>after</em> the 10 days is just Accounts Payable and Cash for the full amount. And the seller records its side of a discount in Sales Discounts.' };
  } });

  T.push({ id: 'c6-plate', ch: 6, make: function () {
    var owed = U.rnd(2000, 8000, 100);
    var late = 'Day 25 is past the 10-day window, so there\'s no discount. The full amount is due.';
    return { type: 'entry',
      prompt: CO + ' owes a supplier ' + m(owed) + ' for inventory bought on terms 2/10, n/30. It pays on day 25, <strong>after</strong> the discount period. Record the payment.',
      hint: 'Is there any discount on day 25?',
      lines: [L('Accounts Payable', 'Dr', owed, '-', 'The debt is paid off.'),
              L('Cash', 'Cr', owed, '-', 'The company pays the full amount.')],
      amountTraps: { 'Cash': [{ value: U.round2(owed * 0.98), msg: late }], 'Accounts Payable': [{ value: U.round2(owed * 0.98), msg: late }] },
      extraWhy: { 'Inventory': 'No discount was taken, so the cost of Inventory doesn\'t change.' },
      explain: 'The 2% discount only applies if the company pays within 10 days. On day 25 it pays the full amount: Accounts Payable down, Cash down.',
      tip: '<strong>Look-alike:</strong> inside the 10 days, the company pays 2% less, and the discount lowers Inventory.' };
  } });

  T.push({ id: 'c6-freightin', ch: 6, make: function () {
    var f = U.rnd(80, 450, 10);
    return { type: 'entry',
      prompt: CO + ' pays a trucking company ' + m(f) + ' in cash to bring in inventory it just bought.',
      hint: 'Is this a cost of getting the inventory, or a cost of selling it?',
      lines: [L('Inventory', 'Dr', f, '+', 'Shipping costs to bring inventory in are part of what the inventory cost.'),
              L('Cash', 'Cr', f, '-', 'The company paid cash.')],
      extraWhy: { 'Delivery Expense': 'Delivery Expense is for shipping goods <em>out</em> to customers. Shipping costs to bring inventory <em>in</em> are part of what the inventory cost.' },
      explain: 'Shipping costs to get inventory to your business are part of the cost of that inventory, so they go into the Inventory account.',
      tip: '<strong>Look-alike:</strong> when the company pays to ship goods <em>out</em> to a customer, that\'s Delivery Expense.' };
  } });

  T.push({ id: 'c6-freightout', ch: 6, make: function () {
    var f = U.rnd(80, 450, 10);
    return { type: 'entry',
      prompt: CO + ' pays ' + m(f) + ' in cash to ship goods it sold to a customer.',
      hint: 'Is this a cost of getting the inventory, or a cost of selling it?',
      lines: [L('Delivery Expense', 'Dr', f, '+', 'Shipping goods out to customers is a selling cost.'),
              L('Cash', 'Cr', f, '-', 'The company paid cash.')],
      extraWhy: { 'Inventory': 'These goods are already sold. Shipping them out is a selling cost, not part of inventory.', 'Cost of Goods Sold': 'Shipping goods out is a selling cost, recorded as Delivery Expense.' },
      explain: 'Shipping goods out to customers is a cost of selling, so it\'s an operating expense (Delivery Expense).',
      tip: '<strong>Look-alike:</strong> shipping costs to bring inventory <em>in</em> get added to Inventory.' };
  } });

  T.push({ id: 'c6-sale', ch: 6, make: function () {
    var s = U.rnd(1500, 8000, 100), c = round10(s * U.pick([0.55, 0.6, 0.65, 0.7]));
    var cost = 'Perpetual system: every sale also moves the goods\' cost out of Inventory and into Cost of Goods Sold.';
    var atCost = 'Inventory and Cost of Goods Sold use what the goods <em>cost</em> (' + m(c) + '), not the selling price.';
    var atPrice = 'Sales Revenue and Accounts Receivable use the <em>selling price</em> (' + m(s) + ').';
    return { type: 'entry', keepOrder: true,
      prompt: CO + ' sells goods on account for ' + m(s) + '. The goods cost ' + CO + ' ' + m(c) + '. Record the sale.',
      hint: 'In a perpetual system, a sale has two parts: one at selling price and one at cost.',
      lines: [L('Accounts Receivable', 'Dr', s, '+', 'The customer owes the selling price.'),
              L('Sales Revenue', 'Cr', s, '+', 'The company earned revenue at the selling price.'),
              L('Cost of Goods Sold', 'Dr', c, '+', cost),
              L('Inventory', 'Cr', c, '-', cost)],
      amountTraps: { 'Inventory': [{ value: s, msg: atCost }], 'Cost of Goods Sold': [{ value: s, msg: atCost }], 'Sales Revenue': [{ value: c, msg: atPrice }], 'Accounts Receivable': [{ value: c, msg: atPrice }] },
      explain: 'Two parts. (1) The sale, at selling price: Accounts Receivable up, Sales Revenue up. (2) The cost: the goods leave, so Inventory goes down by what they cost and Cost of Goods Sold goes up.',
      tip: '<strong>Look-alike:</strong> a customer <em>return</em> runs both parts backward, using Sales Returns and Allowances instead of Sales Revenue.' };
  } });

  T.push({ id: 'c6-sret', ch: 6, make: function () {
    var s = U.rnd(200, 900, 50), c = round10(s * 0.6);
    var atCost = 'The inventory part uses what the goods <em>cost</em> (' + m(c) + '), not the selling price.';
    return { type: 'entry', keepOrder: true,
      prompt: 'A customer returns goods that ' + CO + ' sold them on account for ' + m(s) + '. The goods cost ' + CO + ' ' + m(c) + ' and are back on the shelf, ready to sell again. Record the return.',
      hint: 'Run the sale backward. Which account tracks returns instead of Sales Revenue?',
      lines: [L('Sales Returns and Allowances', 'Dr', s, '+', 'Returns go in this contra-revenue account.'),
              L('Accounts Receivable', 'Cr', s, '-', 'The customer owes less.'),
              L('Inventory', 'Dr', c, '+', 'The goods are back on the shelf.'),
              L('Cost of Goods Sold', 'Cr', c, '-', 'The goods weren\'t sold after all, so their cost comes back out of COGS.')],
      amountTraps: { 'Inventory': [{ value: s, msg: atCost }], 'Cost of Goods Sold': [{ value: s, msg: atCost }] },
      extraWhy: { 'Sales Revenue': 'Don\'t reduce Sales Revenue directly. Returns go in Sales Returns and Allowances, a contra-revenue account, so the company can see how much came back.', 'Accounts Payable': 'Accounts Payable is what the company owes suppliers. Here the customer owes the company less, so it\'s Accounts Receivable.' },
      explain: 'The sale in reverse, in two parts. (1) At selling price: Sales Returns and Allowances up, Accounts Receivable down. (2) At cost: the goods are back, so Inventory up and Cost of Goods Sold down.',
      tip: '<strong>Look-alike:</strong> a sales <em>allowance</em> (the customer keeps the goods) has only part 1. Nothing comes back into inventory.' };
  } });

  T.push({ id: 'c6-sallow', ch: 6, make: function () {
    var a = U.rnd(50, 400, 10);
    var keeps = 'The customer keeps the goods, so nothing comes back into inventory.';
    return { type: 'entry',
      prompt: 'A customer finds scratches on goods ' + CO + ' sold them on account. The customer keeps the goods in exchange for a ' + m(a) + ' price reduction. Record the allowance.',
      hint: 'Did any goods come back?',
      lines: [L('Sales Returns and Allowances', 'Dr', a, '+', 'Allowances go in this contra-revenue account.'),
              L('Accounts Receivable', 'Cr', a, '-', 'The customer owes less.')],
      extraWhy: { 'Inventory': keeps, 'Cost of Goods Sold': keeps, 'Sales Revenue': 'Don\'t reduce Sales Revenue directly. Allowances go in Sales Returns and Allowances, a contra-revenue account.' },
      explain: 'An allowance is a price cut. The customer owes less (Accounts Receivable down), and the cut goes in Sales Returns and Allowances. No goods move, so there\'s no inventory part.',
      tip: '<strong>Look-alike:</strong> a sales <em>return</em> also brings the goods back, so it adds a second part: Inventory up, Cost of Goods Sold down.' };
  } });

  T.push({ id: 'c6-sdisc', ch: 6, make: function () {
    var b = U.rnd(1000, 6000, 100), d = U.round2(b * 0.02), cash = U.round2(b - d);
    return { type: 'entry',
      prompt: 'A customer owes ' + CO + ' ' + m(b) + ' for goods sold on terms 2/10, n/30. The customer pays <strong>within the discount period</strong>. Record the collection.',
      hint: 'The customer pays less, but their whole balance is cleared. Where does the difference go for the seller?',
      lines: [L('Cash', 'Dr', cash, '+', 'The customer pays 2% less.', m(b) + ' − 2% = ' + m(cash) + '.'),
              L('Sales Discounts', 'Dr', d, '+', 'The 2% goes in Sales Discounts, a contra-revenue account.', '2% × ' + m(b) + ' = ' + m(d) + '.'),
              L('Accounts Receivable', 'Cr', b, '-', 'The customer\'s whole balance is cleared.')],
      amountTraps: { 'Cash': [{ value: b, msg: 'The customer paid inside the discount window, so they paid 2% less.' }], 'Accounts Receivable': [{ value: cash, msg: 'The customer\'s whole ' + m(b) + ' balance is cleared, even though they paid less.' }] },
      extraWhy: { 'Inventory': 'Lowering Inventory for a discount is what the <em>buyer</em> does. ' + CO + ' is the seller here, so it uses Sales Discounts.', 'Sales Revenue': 'Discounts go in Sales Discounts, a contra-revenue account, not straight into Sales Revenue.' },
      explain: 'The customer pays 2% less (' + m(cash) + '), but their whole ' + m(b) + ' balance is cleared. The ' + m(d) + ' difference goes in Sales Discounts, a contra-revenue account that lowers net sales.',
      tip: '<strong>Look-alike:</strong> when ' + CO + ' is the <em>buyer</em> taking a discount, the discount lowers Inventory instead.' };
  } });

  T.push({ id: 'c6-calc', ch: 6, make: function () {
    var S = U.rnd(40000, 120000, 1000), R = U.rnd(1000, 5000, 100), D = U.rnd(500, 2500, 100);
    var NS = S - R - D, C = round100(NS * U.pick([0.55, 0.6, 0.65])), GP = NS - C;
    var ask = U.pick(['net', 'gp', 'gpp']);
    var table = dataTable([['Sales revenue', m(S)], ['Sales returns and allowances', m(R)], ['Sales discounts', m(D)], ['Cost of goods sold', m(C)]]);
    var nsLine = 'Net sales = ' + m(S) + ' − ' + m(R) + ' − ' + m(D) + ' = <strong>' + m(NS) + '</strong>';
    var gpLine = 'Gross profit = net sales − cost of goods sold = ' + m(NS) + ' − ' + m(C) + ' = <strong>' + m(GP) + '</strong>';
    if (ask === 'net') return { type: 'calc', unit: '$', answer: NS, tol: 0.5,
      prompt: table + 'What are ' + CO + '\'s <strong>net sales</strong>?',
      hint: 'Start with sales revenue and take out the contra-revenue accounts.',
      traps: [{ value: S, msg: 'That\'s total sales revenue. Net sales subtracts returns, allowances, and discounts.' },
              { value: S - R, msg: 'You took out returns and allowances. Take out sales discounts too.' },
              { value: S - D, msg: 'You took out discounts. Take out returns and allowances too.' },
              { value: GP, msg: 'That\'s gross profit. Net sales stops before cost of goods sold.' }],
      steps: nsLine, explain: 'Net sales = Sales revenue − Sales returns and allowances − Sales discounts. Those two are contra-revenue accounts, so they\'re subtracted.' };
    if (ask === 'gp') return { type: 'calc', unit: '$', answer: GP, tol: 0.5,
      prompt: table + 'What is ' + CO + '\'s <strong>gross profit</strong>?',
      hint: 'Gross profit starts from net sales, not total sales revenue.',
      traps: [{ value: S - C, msg: 'Start from net sales (after returns, allowances, and discounts), not total sales revenue.' },
              { value: NS, msg: 'That\'s net sales. Gross profit also subtracts cost of goods sold.' }],
      steps: nsLine + '<br>' + gpLine, explain: 'On the multistep income statement: Net sales − Cost of goods sold = Gross profit.' };
    var pct = round1(GP / NS * 100);
    return { type: 'calc', unit: '%', answer: pct, tol: 0.15,
      prompt: table + 'What is ' + CO + '\'s <strong>gross profit percentage</strong>? (Round to one decimal place.)',
      hint: 'Gross profit percentage = gross profit ÷ net sales × 100.',
      traps: [{ value: round1((S - C) / S * 100), msg: 'Use net sales, not total sales revenue, for both gross profit and the bottom of the fraction.' },
              { value: round1(GP / S * 100), msg: 'Divide by net sales, not total sales revenue.' },
              { value: round1(GP / C * 100), msg: 'Divide by net sales, not cost of goods sold.' }],
      steps: nsLine + '<br>' + gpLine + '<br>Gross profit percentage = ' + m(GP) + ' ÷ ' + m(NS) + ' × 100 = <strong>' + pct + '%</strong>',
      explain: 'Gross profit percentage shows how many cents of each sales dollar are left after covering the cost of the goods sold.' };
  } });

  /* ======================= Chapter 7: inventory costing ======================= */
  T.push({ id: 'c7-effect', ch: 7, make: function () {
    var trend = U.pick(['rising', 'falling']);
    var measure = U.pick(['income before tax', 'cost of goods sold', 'ending inventory']);
    var extreme = U.pick(['highest', 'lowest']);
    var fifoHigh = measure !== 'cost of goods sold';      // with rising costs, FIFO gives the highest income and ending inventory, but the lowest COGS
    if (trend === 'falling') fifoHigh = !fifoHigh;
    var ans = extreme === 'highest' ? (fifoHigh ? 'FIFO' : 'LIFO') : (fifoHigh ? 'LIFO' : 'FIFO');
    var rising = trend === 'rising';
    var why = 'When costs are ' + trend + ', the oldest units are the ' + (rising ? 'cheapest' : 'most expensive') + '. FIFO sends the oldest costs to cost of goods sold and keeps the newest in ending inventory; LIFO does the opposite. So with ' + trend + ' costs, FIFO gives the ' + (rising ? 'lowest' : 'highest') + ' COGS, the ' + (rising ? 'highest' : 'lowest') + ' ending inventory, and the ' + (rising ? 'highest' : 'lowest') + ' income before tax. LIFO is the reverse, and weighted average lands in between.';
    return { type: 'mc',
      prompt: 'Unit costs have been <strong>' + trend + '</strong> all year. Which method gives the <strong>' + extreme + ' ' + measure + '</strong>?',
      hint: 'Which units are cheaper when costs are ' + trend + ': the oldest or the newest? Which method sends those to cost of goods sold?',
      options: ['FIFO', 'LIFO', 'Weighted average'].map(function (o) {
        return { text: o, correct: o === ans, why: o === 'Weighted average' ? 'Weighted average always lands between FIFO and LIFO, so it\'s never the highest or the lowest. ' + why : why };
      }),
      explain: why, tip: '<strong>Try it visually:</strong> the <a href="inventory.html">Inventory Cost Flow</a> tool shows this with real numbers.' };
  } });

  T.push({ id: 'c7-calc', ch: 7, make: function () {
    var sc = InvMath.make(U.pick(['rising', 'falling']));
    var method = U.pick(['fifo', 'lifo', 'avg']);
    var ask = U.pick(['cogs', 'ei']);
    var r = InvMath.compute(sc, method);
    var label = ask === 'cogs' ? 'cost of goods sold' : 'ending inventory';
    var traps = [];
    ['fifo', 'lifo', 'avg'].forEach(function (o) {
      if (o === method) return;
      var x = InvMath.compute(sc, o);
      var rule = method === 'fifo' ? 'FIFO sends the <em>oldest</em> costs to cost of goods sold.' : method === 'lifo' ? 'LIFO sends the <em>newest</em> costs to cost of goods sold.' : 'Weighted average uses one average cost for every unit.';
      traps.push({ value: ask === 'cogs' ? x.cogs : x.ei, msg: 'That\'s the ' + InvMath.NAMES[o] + ' answer. ' + rule });
    });
    traps.push({ value: ask === 'cogs' ? r.ei : r.cogs, msg: 'That\'s ' + (ask === 'cogs' ? 'ending inventory' : 'cost of goods sold') + '. You may have the two swapped.' });
    traps.push({ value: r.cga, msg: 'That\'s the cost of all goods available. Split it into what was sold and what\'s left.' });
    var answer = ask === 'cogs' ? r.cogs : r.ei, tol = method === 'avg' ? 1 : 0.5;
    // Drop any "common mistake" that happens to land on the right answer with these numbers.
    traps = traps.filter(function (t) { return Math.abs(t.value - answer) > tol; });
    var rows = sc.batches.map(function (b) { return [b.label, b.units + ' units × ' + m(b.cost)]; });
    var steps = 'Cost of goods available = ' + sc.batches.map(function (b) { return b.units + ' × ' + m(b.cost); }).join(' + ') + ' = ' + m(r.cga) + '<br>';
    if (method === 'avg') steps += 'Average cost = ' + m(r.cga) + ' ÷ ' + r.unitsAvail + ' units = ' + m(r.avg) + ' per unit<br>';
    steps += 'Cost of goods sold = ' + InvMath.partsText(r.cogsParts) + ' = <strong>' + m(r.cogs) + '</strong><br>Ending inventory = ' + (method === 'avg' ? m(r.cga) + ' − ' + m(r.cogs) : InvMath.partsText(r.eiParts)) + ' = <strong>' + m(r.ei) + '</strong>';
    return { type: 'calc', unit: '$', answer: answer, tol: tol,
      prompt: dataTable(rows) + '<p>' + CO + ' sold <strong>' + sc.sold + ' units</strong> this period (periodic system). Using <strong>' + InvMath.NAMES[method] + '</strong>, what is <strong>' + label + '</strong>?' + (method === 'avg' ? ' (Round the average cost per unit to the cent.)' : '') + '</p>',
      hint: method === 'fifo' ? 'FIFO: the units sold are the oldest ones. Start with beginning inventory.' : method === 'lifo' ? 'LIFO: the units sold are the newest ones. Start with the latest purchase.' : 'Average cost per unit = total cost of goods available ÷ total units available.',
      traps: traps, steps: steps,
      explain: 'Whatever the method, cost of goods sold + ending inventory always equals the cost of goods available (' + m(r.cga) + ').',
      tip: '<strong>See it:</strong> the <a href="inventory.html">Inventory Cost Flow</a> tool shows which units go where.' };
  } });

  /* ======================= Chapter 8: receivables ======================= */
  T.push({ id: 'c8-pct', ch: 8, make: function () {
    var S = U.rnd(10, 40, 1) * 10000, rate = U.pick([1, 1.5, 2, 2.5, 3]), amt = S * rate / 100, B = U.rnd(300, 2000, 50);
    var ignore = 'With the percent-of-sales method, ignore the existing allowance balance. The expense is just ' + rate + '% of credit sales.';
    var calc = rate + '% × ' + m(S) + ' = ' + m(amt) + '.';
    return { type: 'entry',
      prompt: CO + ' had ' + m(S) + ' of credit sales this year. It estimates bad debts at <strong>' + rate + '% of credit sales</strong>. Before adjusting, the Allowance for Doubtful Accounts has a ' + m(B) + ' credit balance. Record bad debt expense.',
      hint: 'This method looks only at sales. Does the existing allowance balance matter here?',
      lines: [L('Bad Debt Expense', 'Dr', amt, '+', 'The estimated cost of customers who won\'t pay.', calc),
              L('Allowance for Doubtful Accounts', 'Cr', amt, '+', 'The estimate goes in the allowance, since you don\'t know yet which customers won\'t pay.', calc)],
      amountTraps: { 'Bad Debt Expense': [{ value: amt - B, msg: ignore }, { value: amt + B, msg: ignore }], 'Allowance for Doubtful Accounts': [{ value: amt - B, msg: ignore }, { value: amt + B, msg: ignore }] },
      extraWhy: { 'Accounts Receivable': 'You don\'t know yet which customers won\'t pay, so Accounts Receivable doesn\'t change. The estimate goes in the Allowance.' },
      explain: 'Percent of credit sales focuses on the income statement: bad debt expense = ' + calc + ' The existing allowance balance doesn\'t matter for this method.',
      tip: '<strong>Look-alike:</strong> the <strong>aging</strong> method works the other way. It tells you what the allowance\'s <em>ending balance</em> should be, so you adjust for the balance that\'s already there.' };
  } });

  T.push({ id: 'c8-aging', ch: 8, make: function () {
    var E = U.rnd(2000, 9000, 50), debit = Math.random() < 0.3;
    var B = debit ? U.rnd(100, 900, 50) : U.rnd(200, E - 300, 50);
    var amt = debit ? E + B : E - B;
    var calc = debit ? m(E) + ' + ' + m(B) + ' = ' + m(amt) + '.' : m(E) + ' − ' + m(B) + ' = ' + m(amt) + '.';
    var traps = [{ value: E, msg: 'That\'s the target ending balance, not the adjustment. Adjust from where the allowance is now: ' + calc }];
    traps.push(debit ? { value: E - B, msg: 'A <em>debit</em> balance means the allowance is below zero (more was written off than estimated), so you have to add it back: ' + calc }
                     : { value: E + B, msg: 'The allowance already has a credit balance, so subtract it: ' + calc });
    return { type: 'entry',
      prompt: 'The aging of ' + CO + '\'s accounts receivable says the Allowance for Doubtful Accounts should have a ' + m(E) + ' credit balance at year-end. Before adjusting, the allowance has a ' + m(B) + ' <strong>' + (debit ? 'debit' : 'credit') + '</strong> balance. Record bad debt expense.',
      hint: 'The aging gives you the ending balance you need. How far is the allowance from that right now?',
      lines: [L('Bad Debt Expense', 'Dr', amt, '+', 'The adjustment is an expense.', calc),
              L('Allowance for Doubtful Accounts', 'Cr', amt, '+', 'This brings the allowance up to the balance the aging calls for.', calc)],
      amountTraps: { 'Bad Debt Expense': traps, 'Allowance for Doubtful Accounts': traps },
      extraWhy: { 'Accounts Receivable': 'Estimating bad debts doesn\'t change Accounts Receivable. You don\'t know yet which customers won\'t pay.' },
      explain: 'The aging method focuses on the balance sheet: it gives the ending balance the allowance needs. Bad debt expense is whatever it takes to get there: ' + calc,
      tip: '<strong>Look-alike:</strong> percent of credit sales ignores the existing balance and just takes a percentage of sales.' };
  } });

  T.push({ id: 'c8-writeoff', ch: 8, make: function () {
    var W = U.rnd(150, 1500, 10);
    return { type: 'entry',
      prompt: CO + ' decides that a customer who owes ' + m(W) + ' will never pay, and <strong>writes off</strong> the account (allowance method).',
      hint: 'Was the expense already recorded back when bad debts were estimated?',
      lines: [L('Allowance for Doubtful Accounts', 'Dr', W, '-', 'The write-off uses up part of the allowance.'),
              L('Accounts Receivable', 'Cr', W, '-', 'The customer\'s balance is removed.')],
      extraWhy: { 'Bad Debt Expense': 'No expense on a write-off. The expense was already recorded when the company estimated bad debts. The write-off just uses up part of the allowance.' },
      explain: 'Under the allowance method, the expense was estimated earlier. Writing off one customer just removes their balance (Accounts Receivable down) and uses up part of the allowance (Allowance down). Net receivables don\'t change.',
      tip: '<strong>Look-alike:</strong> <strong>estimating</strong> bad debts at year-end is Bad Debt Expense / Allowance. <strong>Writing off</strong> one customer is Allowance / Accounts Receivable.' };
  } });

  T.push({ id: 'c8-recover', ch: 8, make: function () {
    var W = U.rnd(150, 1500, 10);
    return { type: 'entry', keepOrder: true,
      prompt: 'A customer whose ' + m(W) + ' account ' + CO + ' wrote off earlier pays the full ' + m(W) + '. Record the recovery. (Use as many lines as you need.)',
      hint: 'Two steps: undo the write-off, then record the payment.',
      lines: [L('Accounts Receivable', 'Dr', W, '+', 'Step 1 reverses the write-off, so Accounts Receivable goes back up.'),
              L('Allowance for Doubtful Accounts', 'Cr', W, '+', 'Step 1 reverses the write-off, so the Allowance goes back up.'),
              L('Cash', 'Dr', W, '+', 'Step 2: the customer paid cash.'),
              L('Accounts Receivable', 'Cr', W, '-', 'Step 2: the customer paid, so Accounts Receivable goes down.')],
      alts: [{ lines: [L('Cash', 'Dr', W), L('Allowance for Doubtful Accounts', 'Cr', W)], note: 'Your answer nets to the same thing, but the textbook way is two entries: first put the account back (Accounts Receivable up, Allowance up), then record the payment (Cash up, Accounts Receivable down). That keeps a record that this customer paid.' }],
      extraWhy: { 'Bad Debt Expense': 'Don\'t touch Bad Debt Expense. You reverse the write-off (which used the Allowance), then record the cash.' },
      explain: 'Two steps. (1) <strong>Reverse the write-off:</strong> Accounts Receivable up, Allowance up. (2) <strong>Record the collection:</strong> Cash up, Accounts Receivable down.',
      tip: '<strong>Look-alike:</strong> the original write-off was Allowance (debit) / Accounts Receivable (credit). Step 1 here is exactly that, flipped.' };
  } });

  T.push({ id: 'c8-lend', ch: 8, make: function () {
    var P = 1200 * U.rnd(5, 20, 1);
    return { type: 'entry',
      prompt: CO + ' lends ' + m(P) + ' in cash to a customer and receives a signed promissory note.',
      hint: 'What did the company give up, and what did it get?',
      lines: [L('Notes Receivable', 'Dr', P, '+', 'The company now holds a written promise to be repaid.'),
              L('Cash', 'Cr', P, '-', 'The company handed over cash.')],
      extraWhy: { 'Accounts Receivable': 'A signed promissory note goes in Notes Receivable, not Accounts Receivable.', 'Interest Revenue': 'No interest has been earned yet. It builds up over time.', 'Interest Receivable': 'No interest has been earned yet. It builds up over time.' },
      explain: 'The company gave up cash and got a written promise to be repaid, so Notes Receivable goes up and Cash goes down. Interest gets recorded later, as it\'s earned.',
      tip: '<strong>Look-alike:</strong> at year-end, the interest earned so far gets accrued: Interest Receivable / Interest Revenue.' };
  } });

  function noteNums() { var k = U.rnd(5, 20, 1); return { k: k, P: 1200 * k, r: U.pick([6, 8, 9, 10, 12]) }; }

  T.push({ id: 'c8-accrue', ch: 8, make: function () {
    var n = noteNums(), mo = U.rnd(1, 6, 1), I = n.k * n.r * mo;
    var calc = m(n.P) + ' × ' + n.r + '% × ' + mo + '/12 = ' + m(I) + '.';
    var traps = [{ value: n.P * n.r / 100, msg: 'That\'s a full year of interest. Multiply by ' + mo + '/12 for the months that have passed.' },
                 { value: n.P * n.r / 100 * mo, msg: 'Divide by 12. The rate is per year, and only ' + mo + ' month' + (mo > 1 ? 's have' : ' has') + ' passed.' }];
    return { type: 'entry',
      prompt: 'On ' + MONTHS[12 - mo] + ' 1, ' + CO + ' accepted a ' + m(n.P) + ', ' + n.r + '% note from a customer. Record the interest earned through December 31 (year-end). The note isn\'t due until next year.',
      hint: 'Interest = Principal × Rate × Time, with time as a fraction of a year. Has any cash come in yet?',
      lines: [L('Interest Receivable', 'Dr', I, '+', 'The interest is earned but not collected yet.', calc),
              L('Interest Revenue', 'Cr', I, '+', 'The company earned it this year.', calc)],
      amountTraps: { 'Interest Receivable': traps, 'Interest Revenue': traps },
      extraWhy: { 'Cash': 'No cash yet. The interest is earned but won\'t be collected until the note is due.', 'Notes Receivable': 'The note itself doesn\'t change. Only the interest earned so far is recorded.' },
      explain: 'Interest = Principal × Rate × Time, where time is the fraction of a year: ' + calc + ' It\'s earned but not collected yet, so it\'s a receivable.',
      tip: '<strong>Look-alike:</strong> when the note is collected, the company credits Interest Receivable for what it accrued earlier, and Interest Revenue only for the new months.' };
  } });

  T.push({ id: 'c8-collect', ch: 8, make: function () {
    var n = noteNums(), term = U.pick([6, 9, 12]), mo = U.rnd(1, term - 1, 1);
    var Itot = n.k * n.r * term, Iacc = n.k * n.r * mo, Inew = Itot - Iacc;
    return { type: 'entry',
      prompt: CO + ' holds a ' + m(n.P) + ', ' + n.r + '%, ' + term + '-month note. At year-end it accrued ' + m(Iacc) + ' of interest (' + mo + ' month' + (mo > 1 ? 's' : '') + '). Now the note is due, and the customer pays the principal plus all ' + term + ' months of interest. Record the collection.',
      hint: 'Collect everything, then clear what\'s already on the books. Only the new months are new revenue.',
      lines: [L('Cash', 'Dr', n.P + Itot, '+', 'The customer pays the principal plus all the interest.', m(n.P) + ' + ' + m(Itot) + ' interest (' + m(n.P) + ' × ' + n.r + '% × ' + term + '/12) = ' + m(n.P + Itot) + '.'),
              L('Notes Receivable', 'Cr', n.P, '-', 'The note is paid off.'),
              L('Interest Receivable', 'Cr', Iacc, '-', 'The interest accrued last year has now been collected.'),
              L('Interest Revenue', 'Cr', Inew, '+', 'Only the interest earned this year is new revenue.', m(Itot) + ' − ' + m(Iacc) + ' = ' + m(Inew) + '.')],
      amountTraps: { 'Interest Revenue': [{ value: Itot, msg: 'Part of that interest (' + m(Iacc) + ') was already recorded last year as Interest Receivable. Only the new ' + (term - mo) + ' months are revenue now.' }],
                     'Cash': [{ value: n.P, msg: 'The customer also pays the interest: ' + m(Itot) + '.' }] },
      explain: 'Collect everything: Cash = principal + all interest (' + m(n.P + Itot) + '). Then clear what was already on the books: the note (' + m(n.P) + ') and the interest accrued last year (' + m(Iacc) + '). Only the interest earned this year (' + m(Inew) + ') is new revenue.',
      tip: '<strong>Look-alike:</strong> if no interest had been accrued earlier, all of the interest would be Interest Revenue.' };
  } });

  T.push({ id: 'c8-calc-aging', ch: 8, make: function () {
    var A1 = U.rnd(20000, 60000, 100), A2 = U.rnd(4000, 15000, 100), A3 = U.rnd(1000, 6000, 100);
    var e1 = A1 * 0.01, e2 = A2 * 0.05, e3 = A3 * 0.2, E = U.round2(e1 + e2 + e3);
    var B = U.rnd(100, Math.max(150, E - 100), 50), amt = U.round2(E - B);
    var table = '<table class="mini-table"><thead><tr><th scope="col">Age of account</th><th scope="col">Balance</th><th scope="col">Estimated uncollectible</th></tr></thead><tbody>' +
      '<tr><td>0–30 days</td><td>' + m(A1) + '</td><td>1%</td></tr><tr><td>31–60 days</td><td>' + m(A2) + '</td><td>5%</td></tr><tr><td>Over 60 days</td><td>' + m(A3) + '</td><td>20%</td></tr></tbody></table>';
    return { type: 'calc', unit: '$', answer: amt, tol: 0.5,
      prompt: table + '<p>Before adjusting, the Allowance for Doubtful Accounts has a ' + m(B) + ' credit balance. Using this aging, how much <strong>bad debt expense</strong> should ' + CO + ' record?</p>',
      hint: 'First find the ending balance the allowance needs. Then compare it to what\'s already there.',
      traps: [{ value: E, msg: 'That\'s the ending balance the allowance needs, not the expense. Subtract the ' + m(B) + ' that\'s already there.' },
              { value: E + B, msg: 'The allowance already has a credit balance, so subtract it, don\'t add it.' }],
      steps: 'Needed ending balance = ' + m(A1) + ' × 1% + ' + m(A2) + ' × 5% + ' + m(A3) + ' × 20% = ' + m(e1) + ' + ' + m(e2) + ' + ' + m(e3) + ' = ' + m(E) + '<br>Bad debt expense = ' + m(E) + ' − ' + m(B) + ' (already there) = <strong>' + m(amt) + '</strong>',
      explain: 'The aging method gives the ending balance the allowance needs. Bad debt expense is the amount it takes to get from the current balance to that target.' };
  } });

  T.push({ id: 'c8-calc-net', ch: 8, make: function () {
    var A = U.rnd(20000, 90000, 500), Lb = U.rnd(800, 4000, 50);
    return { type: 'calc', unit: '$', answer: A - Lb, tol: 0.5,
      prompt: dataTable([['Accounts Receivable', m(A)], ['Allowance for Doubtful Accounts', m(Lb) + ' (credit)']]) + 'What are ' + CO + '\'s <strong>net accounts receivable</strong>?',
      hint: 'The allowance is a contra-asset. Does it add to or take away from Accounts Receivable?',
      traps: [{ value: A + Lb, msg: 'The allowance is a contra-asset, so it\'s subtracted, not added.' },
              { value: A, msg: '"Net" means after subtracting the allowance.' }],
      steps: 'Net accounts receivable = ' + m(A) + ' − ' + m(Lb) + ' = <strong>' + m(A - Lb) + '</strong>',
      explain: 'Net receivables are what the company actually expects to collect: Accounts Receivable minus the Allowance for Doubtful Accounts.' };
  } });

  T.push({ id: 'c8-mc-net', ch: 8, make: function () {
    var W = U.rnd(150, 1500, 10);
    var why = 'Accounts Receivable and the Allowance both drop by ' + m(W) + '. Since net receivables = AR − Allowance, the two changes cancel out.';
    return { type: 'mc',
      prompt: CO + ' writes off a ' + m(W) + ' customer account using the allowance method. What happens to <strong>net accounts receivable</strong>?',
      hint: 'Which two accounts change in a write-off? Net receivables = AR − Allowance.',
      options: [
        { text: 'It doesn\'t change', correct: true, why: why },
        { text: 'It goes down by ' + m(W), correct: false, why: 'Accounts Receivable goes down, but so does the Allowance, which is subtracted. ' + why },
        { text: 'It goes up by ' + m(W), correct: false, why: 'Nothing here makes net receivables go up. ' + why }
      ],
      explain: why + ' The hit to the financial statements already happened when bad debts were estimated.' };
  } });

  T.push({ id: 'c8-calc-interest', ch: 8, make: function () {
    var n = noteNums(), mo = U.pick([2, 3, 4, 5, 6, 8, 9]), I = n.k * n.r * mo;
    return { type: 'calc', unit: '$', answer: I, tol: 0.5,
      prompt: 'How much interest does a ' + m(n.P) + ', ' + n.r + '% note earn in <strong>' + mo + ' months</strong>?',
      hint: 'Interest = Principal × Rate × Time. The rate is per year.',
      traps: [{ value: n.P * n.r / 100, msg: 'That\'s a full year of interest. Multiply by ' + mo + '/12.' },
              { value: n.P * n.r / 100 * mo, msg: 'Divide by 12. The rate is per year, so ' + mo + ' months is ' + mo + '/12 of a year.' }],
      steps: m(n.P) + ' × ' + n.r + '% × ' + mo + '/12 = <strong>' + m(I) + '</strong>',
      explain: 'Interest = Principal × Annual rate × Time, where time is the number of months ÷ 12.' };
  } });

  /* ======================= The drill page ======================= */
  var els = {
    form: U.$('#q-form'), num: U.$('#q-num'), chip: U.$('#q-chip'), prompt: U.$('#q-prompt'), answer: U.$('#q-answer'),
    hintBtn: U.$('#q-hint'), showBtn: U.$('#q-show'), nextBtn: U.$('#q-next'), hint: U.$('#q-hint-box'),
    fb: U.$('#q-feedback'), explain: U.$('#q-explain'), score: U.$('#q-score'), modeNote: U.$('#mode-note')
  };
  if (!els.form) { window.DrillTemplates = T; return; } // loaded by the test page only

  var mode = 'mixed', tpl = null, q = null, count = 0, checked = false, done = false, builder = null, lastId = null;
  var session = { tries: 0, right: 0, hinted: 0, ch: { 5: [0, 0], 6: [0, 0], 7: [0, 0], 8: [0, 0] } };

  /* ---------- Step-by-step hints (added after classmate testing) ----------
     Chris asked for a more interactive hint option that suggests HOW to do the
     problem. Each hint goes one step further, so you can stop as soon as you
     see what to do. Some hints also do part of the setup for you. */
  var hint = { list: [], level: 0, eliminated: {} };

  function maskAnswers(s) { return s.replace(/<strong>[^<]*<\/strong>/g, '<strong>?</strong>'); }

  function eliminateOne() {
    var left = q.options.map(function (o, i) { return i; }).filter(function (i) { return !q.options[i].correct && !hint.eliminated[i]; });
    var i = U.pick(left);
    hint.eliminated[i] = true;
    var input = U.$all('input[name="mc"]', els.answer)[i];
    input.checked = false; input.disabled = true;
    input.closest('.mc-opt').classList.add('eliminated');
    return 'Cross off <strong>' + q.options[i].text + '</strong>. ' + q.options[i].why;
  }

  function buildHints() {
    var list = [{ title: 'Think about it', html: q.hint }];
    if (q.type === 'entry' && q.noEntry) {
      list.push({ title: 'Bank side or book side?', html: 'Did the company already record this in its own books? If yes, it\'s a <strong>bank-side</strong> item: the bank is the one that\'s behind.' });
      list.push({ title: 'The rule', html: 'Only <strong>book-side</strong> items get a journal entry. If this is a bank-side item, check "No journal entry needed."' });
    } else if (q.type === 'entry') {
      var accts = [];
      q.lines.forEach(function (l) { if (accts.indexOf(l.acct) === -1) accts.push(l.acct); });
      var twice = accts.length < q.lines.length;
      list.push({ title: 'Which accounts', html: 'This entry uses ' + accts.length + ' accounts: <strong>' + U.shuffle(accts).map(U.esc).join(', ') + '</strong>.' +
        (twice ? ' One of them shows up twice, once on each side.' : ''),
        action: { label: 'Put these accounts in the form for me', done: 'Accounts added. Now pick Debit or Credit for each.', run: function () { builder.fillAccounts(U.shuffle(q.lines)); } } });
      list.push({ title: 'Debit or credit?', html: '<ul>' + q.lines.map(function (l) {
        return '<li>' + U.esc(l.acct) + ' goes <strong>' + (l.dir === '+' ? 'up' : 'down') + '</strong>, so it\'s a <strong>' + (l.side === 'Dr' ? 'debit' : 'credit') + '</strong>. ' + l.why + '</li>';
      }).join('') + '</ul>' });
      list.push({ title: 'The amounts', html: '<ul>' + q.lines.map(function (l) {
        return '<li>' + U.esc(l.acct) + ': ' + (l.calc || m(l.amt)) + '</li>';
      }).join('') + '</ul>' });
    } else if (q.type === 'calc') {
      var steps = (q.steps || '').split('<br>');
      if (steps.length > 1) {
        list.push({ title: 'First step', html: maskAnswers(steps[0]) });
        list.push({ title: 'The full setup', html: steps.map(maskAnswers).join('<br>') });
      } else {
        list.push({ title: 'The setup', html: maskAnswers(steps[0]) });
      }
    } else {
      var wrongCount = q.options.filter(function (o) { return !o.correct; }).length;
      for (var k = 0; k < Math.min(2, wrongCount - 1); k++) list.push({ title: 'Narrow it down', html: eliminateOne });
    }
    return list;
  }

  function hintLabel() {
    var n = hint.list.length;
    if (hint.level >= n) return 'No more hints';
    return hint.level === 0 ? 'Hint (1 of ' + n + ')' : 'Next hint (' + (hint.level + 1) + ' of ' + n + ')';
  }

  function resetHints() {
    hint = { list: [], level: 0, eliminated: {} };
    hint.list = buildHints();
    els.hint.hidden = true; els.hint.innerHTML = '';
    els.hintBtn.disabled = false;
    els.hintBtn.textContent = hintLabel();
  }

  function nextHint() {
    var h = hint.list[hint.level];
    if (!h) return;
    if (hint.level === 0 && !done) session.hinted++;
    hint.level++;
    var ol = U.$('ol', els.hint);
    if (!ol) { els.hint.innerHTML = '<p class="hint-head">Step-by-step hints <span class="muted">(each one goes a step further)</span></p><ol class="hint-steps"></ol>'; ol = U.$('ol', els.hint); }
    var li = document.createElement('li');
    li.innerHTML = '<strong>' + h.title + (/\?$/.test(h.title) ? '' : ':') + '</strong> ' + (typeof h.html === 'function' ? h.html() : h.html);
    if (h.action) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'btn ghost small hint-action'; b.textContent = h.action.label;
      b.addEventListener('click', function () {
        h.action.run();
        b.disabled = true; b.textContent = h.action.done;
        var first = U.$('#je-host .je-dr'); if (first) first.focus();
      });
      var p = document.createElement('p'); p.appendChild(b); li.appendChild(p);
    }
    ol.appendChild(li);
    els.hint.hidden = false;
    els.hintBtn.textContent = hintLabel();
    els.hintBtn.disabled = hint.level >= hint.list.length;
    renderScore();
  }

  function choose() {
    var pool = T;
    els.modeNote.textContent = '';
    if (mode === 'mixed') { var ch = U.pick([5, 6, 7, 8]); pool = T.filter(function (t) { return t.ch === ch; }); }
    else if (/^ch\d$/.test(mode)) { var c = +mode.slice(2); pool = T.filter(function (t) { return t.ch === c; }); }
    var cands = pool.length > 1 ? pool.filter(function (t) { return t.id !== lastId; }) : pool;
    if (mode === 'weak') {
      var items = (U.Store.load().items) || {};
      var any = Object.keys(items).some(function (k) { return k.indexOf('drill:') === 0; });
      if (!any) els.modeNote.textContent = 'No practice saved on this device yet, so this works like Mixed for now. Problems you miss will start coming up more often.';
      var weights = cands.map(function (t) {
        var it = items['drill:' + t.id];
        return !it ? 1.5 : 1 + 6 * (1 - it.right / it.tries);
      });
      var total = U.sum(weights), x = Math.random() * total;
      for (var i = 0; i < cands.length; i++) { x -= weights[i]; if (x <= 0) return cands[i]; }
      return cands[cands.length - 1];
    }
    return U.pick(cands);
  }

  function chapterVisible() { return /^ch\d$/.test(mode) || done; }

  function render(forced) {
    tpl = forced || choose(); lastId = tpl.id;
    q = tpl.make();
    count++; checked = false; done = false;
    els.num.textContent = 'Problem ' + count;
    els.chip.textContent = chapterVisible() ? CH_NAMES[tpl.ch] : 'Chapter hidden until you answer';
    els.chip.classList.toggle('chip-hidden', !chapterVisible());
    els.prompt.innerHTML = q.prompt;
    els.explain.hidden = true; els.explain.innerHTML = '';
    U.clearFeedback(els.fb);
    builder = null;
    if (q.type === 'entry') {
      els.answer.innerHTML = '<p class="answer-label" id="je-label">Your journal entry</p><div id="je-host"></div>';
      builder = Ledger.Builder(U.$('#je-host'), { allowNoEntry: true, lines: 2 }); // always 2, so the number of rows doesn't give away the answer
    } else if (q.type === 'calc') {
      els.answer.innerHTML = '<div class="calc-row"><label for="calc-in">Your answer</label>' +
        '<span class="calc-field">' + (q.unit === '$' ? '<span class="unit" aria-hidden="true">$</span>' : '') +
        '<input id="calc-in" type="text" inputmode="decimal" autocomplete="off">' + (q.unit === '%' ? '<span class="unit" aria-hidden="true">%</span>' : '') + '</span></div>';
    } else {
      els.answer.innerHTML = '<fieldset class="mc"><legend class="sr-only">Choose one answer</legend>' + q.options.map(function (o, i) {
        return '<label class="mc-opt"><input type="radio" name="mc" value="' + i + '"> <span>' + o.text + '</span></label>';
      }).join('') + '</fieldset>';
    }
    resetHints();
  }

  function reveal() {
    done = true;
    els.chip.textContent = CH_NAMES[tpl.ch];
    els.chip.classList.remove('chip-hidden');
    var html = '<h3>Why</h3><p>' + q.explain + '</p>';
    if (q.type === 'entry') html = '<h3>The correct entry</h3>' + Ledger.entryTable(q) + html;
    if (q.type === 'calc') html = '<h3>The math</h3><p class="steps">' + q.steps + '</p>' + html;
    if (q.tip) html += '<p class="tip">' + q.tip + '</p>';
    els.explain.innerHTML = html;
    els.explain.hidden = false;
  }

  function recordFirst(right) {
    if (checked) return;
    checked = true;
    U.Store.record('drill', tpl.id, right);
    session.tries++; if (right) session.right++;
    session.ch[tpl.ch][0]++; if (right) session.ch[tpl.ch][1]++;
    renderScore();
  }

  function renderScore() {
    if (!session.tries) { els.score.textContent = 'Your first-try score for this session will show up here.'; return; }
    var pct = Math.round(session.right / session.tries * 100);
    els.score.innerHTML = '<strong>This session:</strong> ' + session.right + ' of ' + session.tries + ' right on the first try (' + pct + '%)' +
      (session.hinted ? ', hints used on ' + session.hinted : '') + '. ' +
      [5, 6, 7, 8].filter(function (c) { return session.ch[c][0]; }).map(function (c) { return 'Ch ' + c + ': ' + session.ch[c][1] + '/' + session.ch[c][0]; }).join(' · ');
  }

  els.form.addEventListener('submit', function (e) {
    e.preventDefault();
    var r;
    if (q.type === 'entry') {
      var user = builder.read();
      r = Ledger.check(q, user);
      if (r.incomplete) { U.showFeedback(els.fb, r); return; }
      builder.mark(user, r.okKeys);
    } else if (q.type === 'calc') {
      var v = U.parseNum(U.$('#calc-in').value);
      if (v == null || isNaN(v)) { U.showFeedback(els.fb, { kind: 'bad', title: 'Type a number first.', html: '<p>For example 1250 or 1,250' + (q.unit === '%' ? ' (or 34.5 for a percentage)' : '') + '.</p>' }); return; }
      if (U.near(v, q.answer, q.tol)) r = { kind: 'good', title: 'Correct!', html: '<p>' + (q.unit === '%' ? q.answer + '%' : m(q.answer)) + '.</p>' };
      else {
        var trap = (q.traps || []).filter(function (t) { return U.near(v, t.value, Math.max(q.tol, 0.01)); })[0];
        r = { kind: trap ? 'close' : 'bad', title: trap ? 'Close. You made a common mistake.' : 'Not yet.', html: '<p>' + (trap ? trap.msg : 'Try again, or use the hint.') + '</p>' };
      }
    } else {
      var pickEl = U.$('input[name="mc"]:checked', els.answer);
      if (!pickEl) { U.showFeedback(els.fb, { kind: 'bad', title: 'Choose an answer first.', html: '' }); return; }
      var o = q.options[+pickEl.value];
      r = { kind: o.correct ? 'good' : 'bad', title: o.correct ? 'Correct!' : 'Not that one.', html: '<p>' + o.why + '</p>' };
    }
    recordFirst(r.kind === 'good');
    U.showFeedback(els.fb, r);
    if (r.kind === 'good') reveal();
  });

  els.hintBtn.addEventListener('click', nextHint);

  els.showBtn.addEventListener('click', function () {
    recordFirst(false);
    if (q.type === 'entry') builder.fill(q);
    else if (q.type === 'calc') U.$('#calc-in').value = q.unit === '%' ? q.answer : U.round2(q.answer);
    else {
      var i = q.options.map(function (o) { return o.correct; }).indexOf(true);
      U.$all('input[name="mc"]', els.answer)[i].checked = true;
    }
    U.showFeedback(els.fb, { kind: 'close', title: 'Here\'s the answer.', html: '<p>Read the explanation below, then try a new problem. This one counts as missed in your practice log.</p>' });
    reveal();
  });

  els.nextBtn.addEventListener('click', function () { render(); els.prompt.focus(); });

  U.$all('input[name="mode"]').forEach(function (r) {
    r.addEventListener('change', function () { mode = r.value; render(); });
  });

  renderScore();
  render();
  window.DrillTemplates = T;
  // Used by automated tests to open one specific problem type.
  window.DrillLoad = function (id) { var t = T.filter(function (x) { return x.id === id; })[0]; if (t) render(t); return q; };
})();
