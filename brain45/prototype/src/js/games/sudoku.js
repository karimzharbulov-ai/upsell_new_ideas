/* ===== Sudoku 4×4 → 6×6 (logic), generated with a unique solution ===== */
(function () {
  var SIZES = { 1: { N: 4, br: 2, bc: 2, givens: 7 }, 2: { N: 6, br: 2, bc: 3, givens: 18 }, 3: { N: 6, br: 2, bc: 3, givens: 14 } };

  function makeOk(N, br, bc) {
    return function (g, i, v) {
      var r = Math.floor(i / N), c = i % N, k, a, b;
      for (k = 0; k < N; k++) { if (g[r * N + k] === v || g[k * N + c] === v) return false; }
      var r0 = r - r % br, c0 = c - c % bc;
      for (a = 0; a < br; a++) for (b = 0; b < bc; b++) if (g[(r0 + a) * N + c0 + b] === v) return false;
      return true;
    };
  }
  function generate(level, rnd) {
    var cfg = SIZES[level] || SIZES[1], N = cfg.N, ok = makeOk(N, cfg.br, cfg.bc);
    var g = new Array(N * N).fill(0), vals = [];
    for (var v = 1; v <= N; v++) vals.push(v);
    (function fill(i) {
      if (i === N * N) return true;
      var order = S.shuffle(vals, rnd);
      for (var k = 0; k < order.length; k++) {
        if (ok(g, i, order[k])) { g[i] = order[k]; if (fill(i + 1)) return true; g[i] = 0; }
      }
      return false;
    })(0);
    var sol = g.slice();
    function count(p, limit) {
      var i = p.indexOf(0);
      if (i < 0) return 1;
      var c = 0;
      for (var v = 1; v <= N; v++) {
        if (ok(p, i, v)) { p[i] = v; c += count(p, limit); p[i] = 0; if (c >= limit) return c; }
      }
      return c;
    }
    var puzzle = sol.slice(), givens = N * N, idx = [];
    for (var i = 0; i < N * N; i++) idx.push(i);
    S.shuffle(idx, rnd).forEach(function (i) {
      if (givens <= cfg.givens) return;
      var keep = puzzle[i]; puzzle[i] = 0;
      if (count(puzzle.slice(), 2) !== 1) puzzle[i] = keep; else givens--;
    });
    return { N: N, br: cfg.br, bc: cfg.bc, puzzle: puzzle, sol: sol, countSolutions: function (p) { return count(p.slice(), 2); } };
  }

  S.games.sudoku = {
    generate: generate,
    howto: function () {
      return S.lang() === 'de'
        ? ['Tippen Sie auf ein leeres Feld.', 'Tippen Sie dann unten auf eine Zahl.', 'Jede Zeile, jede Spalte und jeder umrandete Block enthält jede Zahl genau einmal.', 'Rot bedeutet: Diese Zahl steht hier schon einmal. Mit „Tipp“ hilft Ihnen das Spiel.']
        : ['Tap an empty square.', 'Then tap a number below.', 'Every row, every column and every outlined box has each number exactly once.', 'Red means the number already appears there. Tap Hint if you get stuck.'];
    },
    mount: function (el, ctx) {
      var h = S.h, T = ctx.T;
      var gm = generate(ctx.level), N = gm.N, br = gm.br, bc = gm.bc;
      var cur = gm.puzzle.slice(), given = gm.puzzle.map(function (v) { return v > 0; });
      var sel = given.indexOf(false), hints = 0, mistakes = 0, placed = 0, history = [], finished = false;
      var cells = [];
      var board = h('div.sdk', { style: { gridTemplateColumns: 'repeat(' + (N / bc) + ', minmax(0, 1fr))' } });
      for (var R = 0; R < N / br; R++) for (var C = 0; C < N / bc; C++) {
        var box = h('div.sdk-box', { style: { display: 'grid', gridTemplateColumns: 'repeat(' + bc + ', minmax(0, 1fr))', gap: '1px', background: '#9fb2a8' } });
        for (var a = 0; a < br; a++) for (var b = 0; b < bc; b++) {
          (function (i) {
            var cell = h('button.sdk-c', { onclick: function () { if (!given[i]) { sel = i; draw(); } } });
            cells[i] = cell; box.appendChild(cell);
          })((R * br + a) * N + C * bc + b);
        }
        board.appendChild(box);
      }
      function peers(i, j) {
        var r1 = Math.floor(i / N), c1 = i % N, r2 = Math.floor(j / N), c2 = j % N;
        return r1 === r2 || c1 === c2 || (Math.floor(r1 / br) === Math.floor(r2 / br) && Math.floor(c1 / bc) === Math.floor(c2 / bc));
      }
      function clash(i) {
        if (!cur[i]) return false;
        for (var j = 0; j < N * N; j++) if (j !== i && cur[j] === cur[i] && peers(i, j)) return true;
        return false;
      }
      function draw() {
        cells.forEach(function (c, i) {
          c.textContent = cur[i] || '';
          c.className = 'sdk-c' + (given[i] ? ' given' : '') + (i === sel ? ' sel' : (sel >= 0 && peers(i, sel) ? ' peer' : '')) + (clash(i) && !given[i] ? ' bad' : '');
          c.setAttribute('aria-label', T('Row ', 'Zeile ') + (Math.floor(i / N) + 1) + T(', column ', ', Spalte ') + (i % N + 1) + ': ' + (cur[i] || T('empty', 'leer')));
        });
      }
      function put(v) {
        if (finished || sel < 0 || given[sel]) return;
        history.push([sel, cur[sel]]);
        cur[sel] = v;
        if (v && v !== gm.sol[sel]) mistakes++;
        if (v) placed++;
        if (ctx.first) {
          if (placed === 1) ctx.tip(T('Each row, column and box needs every number once. Red means a clash.', 'Jede Zeile, Spalte und jeder Block braucht jede Zahl einmal. Rot heißt: doppelt.'));
          else if (placed === 4) ctx.tip(null);
        }
        if (v) { var nx = cur.indexOf(0, sel); if (nx < 0) nx = cur.indexOf(0); if (nx >= 0 && !clash(sel)) sel = nx; }
        draw(); check();
      }
      function check() {
        for (var i = 0; i < N * N; i++) if (cur[i] !== gm.sol[i]) return;
        finished = true; ctx.tip(null);
        var score = S.clamp(100 - hints * 12 - mistakes * 6, 30, 100);
        setTimeout(function () { ctx.onFinish(score, { line: T('Solved with ' + hints + ' hint' + (hints === 1 ? '' : 's'), 'Gelöst mit ' + hints + ' Tipp' + (hints === 1 ? '' : 's')) }); }, 600);
      }
      var pad = h('div.numpad', { style: { gridTemplateColumns: 'repeat(' + N + ', minmax(0, 1fr))' } });
      for (var v = 1; v <= N; v++) (function (v) { pad.appendChild(h('button', { text: String(v), 'aria-label': T('Enter ', 'Eingeben ') + v, onclick: function () { put(v); } })); })(v);
      var tools = h('div.g-tools',
        h('button.btn.soft', { onclick: function () { put(0); } }, S.svg(S.icons.eraser), T('Erase', 'Löschen')),
        h('button.btn.soft', { onclick: function () {
          if (finished) return;
          var i = sel >= 0 && !given[sel] && cur[sel] !== gm.sol[sel] ? sel : cur.findIndex(function (x, k) { return x !== gm.sol[k]; });
          if (i < 0) return;
          hints++; history.push([i, cur[i]]); cur[i] = gm.sol[i]; sel = cur.indexOf(0); draw(); check();
        } }, S.svg(S.icons.bulb), T('Hint', 'Tipp')),
        h('button.btn.soft', { onclick: function () { var last = history.pop(); if (!last || finished) return; cur[last[0]] = last[1]; sel = last[0]; draw(); } }, S.svg(S.icons.undo), T('Undo', 'Zurück')));
      if (ctx.first) ctx.tip(T('Tap an empty square, then tap a number below.', 'Tippen Sie auf ein leeres Feld und dann unten auf eine Zahl.'));
      draw();
      S.append(el, [h('div.g-status', h('span', { text: N + '×' + N + ' · ' + T('level ', 'Stufe ') + ctx.level + ' / 3' }), h('span', { text: T('No time limit', 'Ohne Zeitlimit') })), board, pad, tools]);
    }
  };
})();
