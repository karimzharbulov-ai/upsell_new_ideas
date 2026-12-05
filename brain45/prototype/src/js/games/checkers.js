/* ===== Checkers (English draughts) vs the computer ===== */
(function () {
  function init() {
    var b = new Array(64).fill('.');
    for (var r = 0; r < 8; r++) for (var c = 0; c < 8; c++) {
      if ((r + c) % 2 !== 1) continue;
      if (r < 3) b[r * 8 + c] = 'b'; else if (r > 4) b[r * 8 + c] = 'w';
    }
    return b;
  }
  function side(p) { return p === 'w' || p === 'W' ? 'w' : p === 'b' || p === 'B' ? 'b' : null; }
  function dirs(p) {
    if (p === 'w') return [[-1, -1], [-1, 1]];
    if (p === 'b') return [[1, -1], [1, 1]];
    return [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  }
  function crowns(p, row) { return (p === 'w' && row === 0) || (p === 'b' && row === 7); }
  function jumps(b, from, piece, path, caps, out, origin) {
    var r = from >> 3, c = from & 7, found = false;
    dirs(piece).forEach(function (d) {
      var mr = r + d[0], mc = c + d[1], tr = r + 2 * d[0], tc = c + 2 * d[1];
      if (tr < 0 || tr > 7 || tc < 0 || tc > 7) return;
      var mid = mr * 8 + mc, to = tr * 8 + tc;
      if (!side(b[mid]) || side(b[mid]) === side(piece) || b[to] !== '.') return;
      found = true;
      var nb = b.slice(); nb[from] = '.'; nb[mid] = '.';
      var crowned = crowns(piece, tr), np = crowned ? piece.toUpperCase() : piece;
      nb[to] = np;
      var p2 = path.concat([to]), c2 = caps.concat([mid]);
      if (crowned) { out.push({ from: origin, path: p2, caps: c2 }); return; }
      if (!jumps(nb, to, np, p2, c2, out, origin)) out.push({ from: origin, path: p2, caps: c2 });
    });
    return found;
  }
  function moves(b, s) {
    var caps = [], simple = [];
    for (var i = 0; i < 64; i++) {
      if (side(b[i]) !== s) continue;
      jumps(b, i, b[i], [], [], caps, i);
      var r = i >> 3, c = i & 7;
      dirs(b[i]).forEach(function (d) {
        var tr = r + d[0], tc = c + d[1];
        if (tr < 0 || tr > 7 || tc < 0 || tc > 7) return;
        if (b[tr * 8 + tc] === '.') simple.push({ from: i, path: [tr * 8 + tc], caps: [] });
      });
    }
    return caps.length ? caps : simple;
  }
  function apply(b, m) {
    var nb = b.slice(), p = b[m.from], last = m.path[m.path.length - 1];
    nb[m.from] = '.';
    m.caps.forEach(function (x) { nb[x] = '.'; });
    nb[last] = crowns(p, last >> 3) ? p.toUpperCase() : p;
    return nb;
  }
  function evalB(b) { // from black's (computer's) view
    var v = 0;
    for (var i = 0; i < 64; i++) {
      var p = b[i], r = i >> 3, c = i & 7, center = (c > 1 && c < 6) ? 3 : 0;
      if (p === 'b') v += 100 + r * 4 + center; else if (p === 'B') v += 170 + center;
      else if (p === 'w') v -= 100 + (7 - r) * 4 + center; else if (p === 'W') v -= 170 + center;
    }
    return v;
  }
  function search(b, s, depth, alpha, beta) {
    var ms = moves(b, s);
    if (!ms.length) return -100000 - depth;
    if (depth === 0) return (s === 'b' ? 1 : -1) * evalB(b);
    var best = -Infinity, o = s === 'b' ? 'w' : 'b';
    for (var i = 0; i < ms.length; i++) {
      var v = -search(apply(b, ms[i]), o, depth - 1, -beta, -alpha);
      if (v > best) best = v;
      if (v > alpha) alpha = v;
      if (alpha >= beta) break;
    }
    return best;
  }
  function bestMove(b, s, depth, noise) {
    var ms = moves(b, s), best = null, bestV = -Infinity, o = s === 'b' ? 'w' : 'b';
    ms.forEach(function (m) {
      var v = -search(apply(b, m), o, depth - 1, -Infinity, Infinity) + Math.random() * noise;
      if (v > bestV) { bestV = v; best = m; }
    });
    return best;
  }
  S.checkersEngine = { init: init, moves: moves, apply: apply, bestMove: bestMove, side: side };

  S.games.checkers = {
    howto: function () {
      return S.lang() === 'de'
        ? ['Sie spielen die hellen Steine und ziehen nach oben.', 'Tippen Sie auf einen Stein. Punkte zeigen, wohin er ziehen kann.', 'Springen Sie über einen dunklen Stein, um ihn zu schlagen. Schlagen ist Pflicht.', 'Erreicht ein Stein die oberste Reihe, wird er zur Dame und darf auch rückwärts ziehen.']
        : ['You play the light pieces and move up the board.', 'Tap a piece. Dots show where it can go.', 'Jump over a dark piece to capture it. If you can capture, you must.', 'A piece that reaches the top row becomes a king and can also move backwards.'];
    },
    mount: function (el, ctx) {
      var h = S.h, T = ctx.T;
      var level = 'easy', b = init(), turn = 'w', sel = -1, cand = [], step = 0, tmp = null, history = [], last = [], over = false, quiet = 0, started = false, thinking = false;
      var boardEl = h('div.board', { role: 'grid', 'aria-label': T('Checkers board', 'Damebrett') });
      var msg = h('p.g-msg', { 'aria-live': 'polite' });
      var lvl = h('div.lvl');
      function drawLvl() {
        lvl.innerHTML = '';
        [['easy', T('Easy', 'Leicht')], ['medium', T('Medium', 'Mittel')]].forEach(function (o) {
          lvl.appendChild(h('button' + (level === o[0] ? '.sel' : ''), { text: o[1], disabled: started && level !== o[0] ? true : null, onclick: function () { if (!started) { level = o[0]; drawLvl(); } } }));
        });
      }
      function legalNow() { return moves(b, 'w'); }
      function draw() {
        var view = tmp || b;
        boardEl.innerHTML = '';
        var targets = {};
        if (sel >= 0) cand.forEach(function (m) { if (m.path[step] != null) targets[m.path[step]] = true; });
        for (var i = 0; i < 64; i++) {
          (function (i) {
            var r = i >> 3, c = i & 7, dark = (r + c) % 2 === 1, p = view[i];
            var sq = h('button.sq.' + (dark ? 'dk' : 'lt') + (i === sel ? '.sel' : '') + (last.indexOf(i) >= 0 ? '.last' : ''), {
              'aria-label': (p === '.' ? T('empty', 'leer') : side(p) === 'w' ? T('your piece', 'Ihr Stein') : T('computer piece', 'Computerstein')),
              onclick: function () { tap(i); }
            });
            if (p !== '.') sq.appendChild(h('span.ck.' + side(p), p === 'W' || p === 'B' ? S.svg(S.icons.crown) : null));
            if (targets[i]) sq.appendChild(h('span.dot'));
            boardEl.appendChild(sq);
          })(i);
        }
      }
      function status(t, warn) { msg.textContent = t; msg.className = 'g-msg' + (warn ? ' warn' : ''); }
      function tap(i) {
        if (over || thinking || turn !== 'w') return;
        var view = tmp || b;
        if (sel >= 0 && cand.some(function (m) { return m.path[step] === i; })) {
          // advance one jump/step
          var next = cand.filter(function (m) { return m.path[step] === i; });
          var from = step === 0 ? sel : cand[0].path[step - 1];
          var nb = view.slice(), piece = nb[from];
          nb[from] = '.';
          if (next[0].caps[step] != null) nb[next[0].caps[step]] = '.';
          nb[i] = piece;
          tmp = nb; cand = next; step++;
          if (cand.some(function (m) { return m.path.length > step; })) { sel = i; status(T('Keep jumping: tap the next square.', 'Weiter springen: Tippen Sie auf das nächste Feld.')); draw(); return; }
          commit(cand[0]); return;
        }
        if (step > 0) return; // in the middle of a multi-jump
        if (side(view[i]) !== 'w') { sel = -1; cand = []; draw(); return; }
        var all = legalNow(), mine = all.filter(function (m) { return m.from === i; });
        if (!mine.length) {
          sel = -1; cand = []; draw();
          status(all.length && all[0].caps.length ? T('You must capture. Choose a piece that can jump.', 'Sie müssen schlagen. Wählen Sie einen Stein, der springen kann.') : T('This piece cannot move right now.', 'Dieser Stein kann gerade nicht ziehen.'), true);
          return;
        }
        sel = i; cand = mine; status(T('Tap a square with a dot.', 'Tippen Sie auf ein Feld mit Punkt.'));
        if (ctx.first) ctx.tip(null);
        draw();
      }
      function commit(m) {
        history.push({ b: b.slice(), quiet: quiet });
        started = true; drawLvl();
        quiet = m.caps.length ? 0 : quiet + 1;
        b = apply(b, m); last = [m.from].concat(m.path); sel = -1; cand = []; step = 0; tmp = null; turn = 'b';
        draw();
        if (!checkEnd()) aiTurn();
      }
      function aiTurn() {
        thinking = true; status(T('The computer is thinking…', 'Der Computer überlegt …'));
        setTimeout(function () {
          var m = bestMove(b, 'b', level === 'easy' ? 2 : 5, level === 'easy' ? 45 : 4);
          thinking = false;
          if (!m) { checkEnd(); return; }
          quiet = m.caps.length ? 0 : quiet + 1;
          b = apply(b, m); last = [m.from].concat(m.path); turn = 'w';
          draw();
          if (!checkEnd()) status(m.caps.length ? T('The computer captured. Your move.', 'Der Computer hat geschlagen. Sie sind dran.') : T('Your move.', 'Sie sind dran.'));
        }, 450);
      }
      function checkEnd() {
        var wm = moves(b, 'w').length, bm = moves(b, 'b').length;
        if (turn === 'w' && !wm) return end('loss');
        if (turn === 'b' && !bm) return end('win');
        if (quiet >= 60) return end('draw');
        return false;
      }
      function end(res) {
        over = true;
        var score = res === 'win' ? (level === 'medium' ? 100 : 90) : res === 'draw' ? 70 : 50;
        var line = res === 'win' ? T('You won! Well played.', 'Sie haben gewonnen! Gut gespielt.') : res === 'draw' ? T('A draw.', 'Unentschieden.') : T('The computer won this time.', 'Diesmal hat der Computer gewonnen.');
        status(line);
        tools.replaceWith(h('button.btn.block', { text: T('See my result', 'Mein Ergebnis'), onclick: function () { ctx.onFinish(score, { line: line }); } }));
        return true;
      }
      var tools = h('div.g-tools',
        h('button.btn.soft', { onclick: function () {
          if (thinking || over || !history.length) return;
          var prev = history.pop(); b = prev.b; quiet = prev.quiet; sel = -1; cand = []; step = 0; tmp = null; last = []; turn = 'w'; draw(); status(T('Move taken back. Your move.', 'Zug zurückgenommen. Sie sind dran.'));
        } }, S.svg(S.icons.undo), T('Undo', 'Zurück')),
        h('button.btn.ghost', { onclick: function () { if (!over) end('loss'); } }, T('End game', 'Partie beenden')));
      if (ctx.first) ctx.tip(T('You play the light pieces. Tap one of your pieces to see where it can go.', 'Sie spielen die hellen Steine. Tippen Sie auf einen Stein, um seine Züge zu sehen.'));
      drawLvl(); draw(); status(T('Your move. You play the light pieces.', 'Sie sind dran. Sie spielen die hellen Steine.'));
      S.append(el, [lvl, boardEl, msg, tools]);
    }
  };
})();
