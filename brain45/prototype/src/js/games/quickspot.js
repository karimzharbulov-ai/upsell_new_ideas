/* ===== Quick spot (quick thinking): find the shown symbol in a small grid. No countdown on screen;
   the reaction time is measured quietly and only shown to the player at the end. ===== */
(function () {
  var CFG = { 1: { rounds: 10, grid: 6, cols: 3 }, 2: { rounds: 12, grid: 9, cols: 3 }, 3: { rounds: 14, grid: 12, cols: 4 } };
  S.games.quickspot = {
    howto: function () {
      return S.lang() === 'de'
        ? ['Oben sehen Sie ein Symbol.', 'Tippen Sie unten auf dasselbe Symbol.', 'Es gibt keinen Countdown. Ihr Tempo wird gemessen, aber nur Sie sehen es.', 'Nach einigen Runden sehen Sie Ihr Ergebnis.']
        : ['A symbol appears at the top.', 'Tap the same symbol in the grid below.', 'There is no countdown. Your pace is measured, but only you see it.', 'After a few rounds you see your result.'];
    },
    mount: function (el, ctx) {
      var h = S.h, T = ctx.T, cfg = CFG[ctx.level] || CFG[1], SYM = S.pairSymbols;
      var round = 0, hits = 0, misses = 0, times = [], shownAt = 0, target = null, busy = false;
      var status = h('div.g-status', h('span', T('Round ', 'Runde '), h('b', { text: '1 / ' + cfg.rounds })), h('span', { text: T('No countdown', 'Kein Countdown') }));
      var targetBox = h('div.qs-target');
      var grid = h('div.qs-grid', { style: { gridTemplateColumns: 'repeat(' + cfg.cols + ', minmax(0, 1fr))' } });
      var msg = h('p.g-msg', { 'aria-live': 'polite' });
      function sym(s) { return h('span.qs-sym', { style: { color: s.c } }, S.svg(s.svg)); }
      function nextRound() {
        if (round >= cfg.rounds) return finish();
        round++; status.firstChild.lastChild.textContent = round + ' / ' + cfg.rounds;
        var pool = S.shuffle(SYM).slice(0, cfg.grid);
        target = pool[Math.floor(Math.random() * pool.length)];
        targetBox.innerHTML = ''; S.append(targetBox, [h('span.small.muted', { text: T('Find this:', 'Finden Sie:') }), sym(target)]);
        grid.innerHTML = '';
        pool.forEach(function (s) {
          grid.appendChild(h('button.qs-cell', { 'aria-label': T(s.en, s.de), onclick: function (e) { tap(s, e.currentTarget); } }, sym(s)));
        });
        shownAt = performance.now(); busy = false;
      }
      function tap(s, btn) {
        if (busy) return;
        if (s.id === target.id) {
          busy = true; hits++; times.push(performance.now() - shownAt);
          btn.classList.add('ok'); msg.textContent = ''; msg.className = 'g-msg';
          if (ctx.first && round === 1) ctx.tip(T('That is it. The next one appears right away.', 'Genau. Das nächste kommt gleich.'));
          else if (ctx.first && round === 3) ctx.tip(null);
          setTimeout(nextRound, 380);
        } else {
          misses++; btn.classList.add('no');
          msg.textContent = T('Not this one. Look at the symbol at the top again.', 'Nicht dieses. Schauen Sie noch einmal oben auf das Symbol.'); msg.className = 'g-msg warn';
          setTimeout(function () { btn.classList.remove('no'); }, 600);
        }
      }
      function finish() {
        ctx.tip(null);
        var avg = times.reduce(function (a, b) { return a + b; }, 0) / Math.max(1, times.length) / 1000;
        var acc = hits / Math.max(1, hits + misses);
        var speed = S.clamp((4 - avg) / 3, 0, 1); // 1 s or faster = full marks, 4 s or slower = none
        var score = Math.round(acc * 60 + speed * 40);
        ctx.onFinish(score, { line: T('Average ' + avg.toFixed(1) + ' seconds per symbol', 'Im Schnitt ' + avg.toFixed(1).replace('.', ',') + ' Sekunden pro Symbol') });
      }
      if (ctx.first) ctx.tip(T('Tap the same symbol as the one at the top. Take your time.', 'Tippen Sie auf dasselbe Symbol wie oben. Lassen Sie sich Zeit.'));
      S.append(el, [status, targetBox, grid, msg]);
      nextRound();
    }
  };
})();
