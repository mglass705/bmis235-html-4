# HTML-4: ACCT 260 Study Lab
**By:** Matthew Glass (mglass2)
**Live site:** https://bmis235-html-4.mglass2.workers.dev

## My path
Path 2 · Full build: Claude Code connected to this GitHub repo, deployed through Cloudflare Workers (every push to `main` updates the live site).

The site is built around a real problem in how I learn: my financial accounting class (ACCT 260). My three-line problem statement is at the top of the [home page](index.html), word for word, written without AI. The "Did it work?" section at the bottom of the home page is also my own words.

## My tools
| Tool | Kind | What it does |
|---|---|---|
| [Journal Entry Drill](entries.html) | Practice | Mixed Chapter 5 to 8 problems (cash and bank recs, merchandising, inventory, receivables) with new numbers every time. You build the journal entry, and it checks every line and explains *why* each debit or credit is right or wrong. It also catches common mistakes, like using Bad Debt Expense on a write-off. Mixed mode hides the chapter, like an exam. |
| [Inventory Cost Flow](inventory.html) | Seeing + practice | Squares show which units' costs go to cost of goods sold vs. ending inventory under FIFO, LIFO, weighted average, and specific identification, with all four compared side by side. Then you calculate them yourself. |
| [Bank Rec Builder](bank-rec.html) | Seeing + practice | Sort each item to the bank side or book side, watch the two adjusted balances meet, pick which items need journal entries, and record them. |

Each tool has step-by-step hints (added after classmate testing, see below), a "show answer" button, and a practice log on the home page. The log is saved on your device and tracks first-try accuracy day by day.

## Who made what
**I decided:**
- The problem: my ACCT 260 class, Chapters 5 to 8. I wrote the three-line problem statement myself, without AI.
- The kinds of tools: seeing and practice.
- That the tools should match my class's chapters and topics. I gave Claude my class's chapter list.

**Claude Code (Anthropic's Claude, on claude.ai with access to this repo) built:**
- All of the HTML, CSS, and JavaScript for the site.
- The practice problems, explanations, hints, and feedback messages.
- The three specific tool designs, which come from the three trouble spots named in my problem statement.
- Automated tests run in a real browser before publishing (they're not part of the site):
  - **Journal Entry Drill:** every problem type was generated 300 times. Each entry balances, each debit and credit is on the right side for its account type, and the correct answer is always accepted.
  - **Inventory Cost Flow:** 2,000 generated problems. Cost of goods sold + ending inventory always equals goods available, and FIFO/LIFO come out in the right order. One problem was also worked by hand and matched.
  - **Bank Rec Builder:** 500 generated reconciliations all balance.
  - **Clicking through:** the tools were tested with right and wrong answers, on desktop and phone sizes.

**I checked it by:**
- **My class material:** I compared the tools against my ACCT 260 class material on the three points where a class could differ from the tools, and all three matched, so nothing needed fixing:
  - bank service charges are recorded as Bank Service Charge Expense;
  - paying a supplier within the discount period credits the discount to Inventory;
  - FIFO, LIFO, and weighted average are worked periodically (at the end of the period).
- **The live site:** I clicked through every page and button on the live site.
- **Classmate test:** Chris Choy tested the tools, and I had the hints changed based on his feedback (see below).

## Classmate test and what I changed
**Tested by:** Chris Choy. Chris said it was very interactive and showed the right and wrong answers for the work, and suggested a more interactive "hint" option that would help suggest how to complete the problems.

**What I changed:** each problem's single hint became **step-by-step hints** that go one step further each time, so you can stop as soon as you see what to do:
- **Journal Entry Drill, entries:** what to think about → which accounts are used (with a button that puts them in the form) → debit or credit for each, and why → how to get each amount.
- **Journal Entry Drill, multiple choice:** each hint crosses off a wrong answer and explains why it's wrong.
- **Journal Entry Drill, calculations:** what to think about → the first step → the full setup, with the answers left as "?".
- **Inventory Cost Flow practice:** the method's rule → a "Units sold" column added to the problem's table → the setup with the answers left as "?".
- **Bank Rec Builder:** a Hint button on every item that asks the guiding question (who already knows about this?), plus two-step hints for each journal entry.

## Notes on accuracy
- Inventory entries assume a **perpetual** system, like most Principles of Accounting courses.
- The Inventory Cost Flow math uses the **periodic** approach (end of period), which matches my class. If a class works them perpetually, LIFO and weighted average can come out differently.
- Bank service charges are recorded to "Bank Service Charge Expense," which matches my class. (Some classes call this Office Expense or Miscellaneous Expense.)
- Practice problems are original, written to match the topics in my class. They aren't copied from a textbook.

## Files
- `index.html`: home page (problem, tools, Did it work?)
- `entries.html`, `inventory.html`, `bank-rec.html`: the three tools
- `styles.css`: one shared stylesheet for every page
- `js/`: the tools' code
  - `common.js`: shared helpers
  - `entry-builder.js`: the journal entry form and checker
  - `inventory-math.js`: FIFO, LIFO, weighted average, specific ID
  - one file per tool, plus `home.js` for the practice log

The HTML-3 site this repo started from (Behind the Sound) is still safe in [mglass705/bmis235-html-3](https://github.com/mglass705/bmis235-html-3) and in this repo's commit history.
