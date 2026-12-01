/*
  home.js: shows the practice log saved on this device, so Matthew can use
  it as evidence in the "Did it work?" section.
  Author: Matthew Glass (mglass2), BMIS 235 HTML-4 (Path 2)
  Written by Claude Code (AI) at Matthew's direction.
*/
(function () {
  'use strict';
  var U = window.U;
  var box = U.$('#log'), copyBtn = U.$('#log-copy'), clearBtn = U.$('#log-clear'), note = U.$('#log-note');

  function pct(r, t) { return t ? Math.round(r / t * 100) + '%' : '–'; }

  function summary(d) {
    var days = Object.keys(d.days || {}).sort();
    var lines = ['ACCT 261 Study Lab practice log (first-try accuracy)'];
    days.forEach(function (day) {
      var parts = Object.keys(d.days[day]).map(function (tool) {
        var x = d.days[day][tool];
        return U.TOOLS[tool] + ' ' + x.right + '/' + x.tries + ' (' + pct(x.right, x.tries) + ')';
      });
      lines.push(day + ': ' + parts.join('; '));
    });
    return lines.join('\n');
  }

  function render() {
    var d = U.Store.load();
    var days = Object.keys(d.days || {}).sort();
    if (!days.length) {
      box.innerHTML = '<p class="muted">Nothing yet. Every problem you check in the tools gets logged here (on this device only), so you can see your first-try accuracy change from day to day.</p>';
      copyBtn.hidden = true; clearBtn.hidden = true;
      return;
    }
    copyBtn.hidden = false; clearBtn.hidden = false;
    var tools = Object.keys(U.TOOLS);
    box.innerHTML = '<div class="table-scroll"><table class="data-table log-table"><caption class="sr-only">Problems checked per day and the share right on the first try</caption><thead><tr><th scope="col">Day</th>' +
      tools.map(function (t) { return '<th scope="col">' + U.TOOLS[t] + '</th>'; }).join('') + '<th scope="col">All tools</th></tr></thead><tbody>' +
      days.map(function (day) {
        var all = { tries: 0, right: 0 };
        var cells = tools.map(function (t) {
          var x = d.days[day][t];
          if (!x) return '<td class="muted">–</td>';
          all.tries += x.tries; all.right += x.right;
          return '<td>' + x.right + ' of ' + x.tries + ' <span class="muted">(' + pct(x.right, x.tries) + ')</span></td>';
        }).join('');
        return '<tr><th scope="row">' + day + '</th>' + cells + '<td><strong>' + pct(all.right, all.tries) + '</strong> <span class="muted">of ' + all.tries + '</span></td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  copyBtn.addEventListener('click', function () {
    var text = summary(U.Store.load());
    function done(ok) { note.textContent = ok ? 'Copied. Paste it wherever you need it.' : 'Couldn\'t copy automatically. Select the table and copy it instead.'; }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
    else done(false);
  });
  clearBtn.addEventListener('click', function () {
    if (window.confirm('Clear your whole practice log on this device? This can\'t be undone.')) { U.Store.reset(); render(); note.textContent = 'Practice log cleared.'; }
  });

  render();
})();
