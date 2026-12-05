/* ===== Chess vs the computer: full legal moves (castling, en passant, promotion) + alpha-beta ===== */
(function () {
  var KN = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
  var KG = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
  var DIAG = [[-1, -1], [-1, 1], [1, -1], [1, 1]], ORTH = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  var VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };

  function init() {
    var rows = ['rnbqkbnr', 'pppppppp', '........', '........', '........', '........', 'PPPPPPPP', 'RNBQKBNR'];
    return { b: rows.join('').split('').map(function (ch) { return ch === '.' ? '' : ch; }), turn: 'w', castle: { K: true, Q: true, k: true, q: true }, ep: -1, half: 0 };
  }
  function fromFen(fen) {
    var parts = fen.split(' '), b = [];
    parts[0].split('/').forEach(function (row) { row.split('').forEach(function (ch) { if (/\d/.test(ch)) for (var i = 0; i < +ch; i++) b.push(''); else b.push(ch); }); });
    var ep = -1;
    if (parts[3] && parts[3] !== '-') ep = (8 - (+parts[3][1])) * 8 + (parts[3].charCodeAt(0) - 97);
    var cs = parts[2] || '-';
    return { b: b, turn: parts[1] || 'w', castle: { K: cs.indexOf('K') >= 0, Q: cs.indexOf('Q') >= 0, k: cs.indexOf('k') >= 0, q: cs.indexOf('q') >= 0 }, ep: ep, half: +(parts[4] || 0) };
  }
  function color(p) { return !p ? null : (p === p.toUpperCase() ? 'w' : 'b'); }
  function inb(r, c) { return r >= 0 && r < 8 && c >= 0 && c < 8; }

  function attacked(b, sq, by) {
    var r = sq >> 3, c = sq & 7, i, d, rr, cc, p;
    var pr = by === 'w' ? r + 1 : r - 1, pawn = by === 'w' ? 'P' : 'p';
    if (pr >= 0 && pr < 8) { if (c > 0 && b[pr * 8 + c - 1] === pawn) return true; if (c < 7 && b[pr * 8 + c + 1] === pawn) return true; }
    var kn = by === 'w' ? 'N' : 'n', kg = by === 'w' ? 'K' : 'k';
    for (i = 0; i < 8; i++) {
      d = KN[i]; rr = r + d[0]; cc = c + d[1]; if (inb(rr, cc) && b[rr * 8 + cc] === kn) return true;
      d = KG[i]; rr = r + d[0]; cc = c + d[1]; if (inb(rr, cc) && b[rr * 8 + cc] === kg) return true;
    }
    var bq = by === 'w' ? 'BQ' : 'bq', rq = by === 'w' ? 'RQ' : 'rq';
    for (i = 0; i < 4; i++) {
      d = DIAG[i]; rr = r + d[0]; cc = c + d[1];
      while (inb(rr, cc)) { p = b[rr * 8 + cc]; if (p) { if (bq.indexOf(p) >= 0) return true; break; } rr += d[0]; cc += d[1]; }
      d = ORTH[i]; rr = r + d[0]; cc = c + d[1];
      while (inb(rr, cc)) { p = b[rr * 8 + cc]; if (p) { if (rq.indexOf(p) >= 0) return true; break; } rr += d[0]; cc += d[1]; }
    }
    return false;
  }

  function pseudo(st) {
    var b = st.b, me = st.turn, out = [], foe = me === 'w' ? 'b' : 'w';
    function add(from, to, p) { out.push({ from: from, to: to, p: p, cap: b[to] || null }); }
    function slide(sq, p, dirs) {
      var r = sq >> 3, c = sq & 7;
      dirs.forEach(function (d) {
        var rr = r + d[0], cc = c + d[1];
        while (inb(rr, cc)) {
          var t = b[rr * 8 + cc];
          if (!t) add(sq, rr * 8 + cc, p);
          else { if (color(t) !== me) add(sq, rr * 8 + cc, p); break; }
          rr += d[0]; cc += d[1];
        }
      });
    }
    for (var sq = 0; sq < 64; sq++) {
      var p = b[sq];
      if (!p || color(p) !== me) continue;
      var r = sq >> 3, c = sq & 7, t = p.toLowerCase();
      if (t === 'p') {
        var dir = me === 'w' ? -1 : 1, start = me === 'w' ? 6 : 1, lastRow = me === 'w' ? 0 : 7, r1 = r + dir;
        var pushPawn = function (to, cap, flag) {
          if ((to >> 3) === lastRow) {
            ['q', 'r', 'b', 'n'].forEach(function (pr) { out.push({ from: sq, to: to, p: p, cap: cap, promo: me === 'w' ? pr.toUpperCase() : pr }); });
          } else out.push({ from: sq, to: to, p: p, cap: cap, flag: flag });
        };
        if (inb(r1, c) && !b[r1 * 8 + c]) {
          pushPawn(r1 * 8 + c, null);
          if (r === start && !b[(r + 2 * dir) * 8 + c]) out.push({ from: sq, to: (r + 2 * dir) * 8 + c, p: p, cap: null, flag: 'double' });
        }
        [-1, 1].forEach(function (dc) {
          var cc = c + dc; if (!inb(r1, cc)) return;
          var to = r1 * 8 + cc;
          if (b[to] && color(b[to]) === foe) pushPawn(to, b[to]);
          else if (to === st.ep) out.push({ from: sq, to: to, p: p, cap: me === 'w' ? 'p' : 'P', flag: 'ep' });
        });
      } else if (t === 'n' || t === 'k') {
        (t === 'n' ? KN : KG).forEach(function (d) {
          var rr = r + d[0], cc = c + d[1];
          if (!inb(rr, cc)) return;
          var tt = b[rr * 8 + cc];
          if (!tt || color(tt) !== me) add(sq, rr * 8 + cc, p);
        });
        if (t === 'k') {
          if (me === 'w' && sq === 60) {
            if (st.castle.K && !b[61] && !b[62] && b[63] === 'R' && !attacked(b, 60, foe) && !attacked(b, 61, foe) && !attacked(b, 62, foe)) out.push({ from: 60, to: 62, p: p, cap: null, flag: 'castleK' });
            if (st.castle.Q && !b[59] && !b[58] && !b[57] && b[56] === 'R' && !attacked(b, 60, foe) && !attacked(b, 59, foe) && !attacked(b, 58, foe)) out.push({ from: 60, to: 58, p: p, cap: null, flag: 'castleQ' });
          }
          if (me === 'b' && sq === 4) {
            if (st.castle.k && !b[5] && !b[6] && b[7] === 'r' && !attacked(b, 4, foe) && !attacked(b, 5, foe) && !attacked(b, 6, foe)) out.push({ from: 4, to: 6, p: p, cap: null, flag: 'castleK' });
            if (st.castle.q && !b[3] && !b[2] && !b[1] && b[0] === 'r' && !attacked(b, 4, foe) && !attacked(b, 3, foe) && !attacked(b, 2, foe)) out.push({ from: 4, to: 2, p: p, cap: null, flag: 'castleQ' });
          }
        }
      } else if (t === 'b') slide(sq, p, DIAG);
      else if (t === 'r') slide(sq, p, ORTH);
      else if (t === 'q') slide(sq, p, DIAG.concat(ORTH));
    }
    return out;
  }

  function make(st, m) {
    var b = st.b.slice(), me = st.turn;
    b[m.to] = m.promo || m.p; b[m.from] = '';
    if (m.flag === 'ep') b[m.to + (me === 'w' ? 8 : -8)] = '';
    if (m.flag === 'castleK') { if (me === 'w') { b[61] = 'R'; b[63] = ''; } else { b[5] = 'r'; b[7] = ''; } }
    if (m.flag === 'castleQ') { if (me === 'w') { b[59] = 'R'; b[56] = ''; } else { b[3] = 'r'; b[0] = ''; } }
    var cs = { K: st.castle.K, Q: st.castle.Q, k: st.castle.k, q: st.castle.q };
    if (m.p === 'K') { cs.K = false; cs.Q = false; }
    if (m.p === 'k') { cs.k = false; cs.q = false; }
    [m.from, m.to].forEach(function (sq) { if (sq === 63) cs.K = false; if (sq === 56) cs.Q = false; if (sq === 7) cs.k = false; if (sq === 0) cs.q = false; });
    return { b: b, turn: me === 'w' ? 'b' : 'w', castle: cs, ep: m.flag === 'double' ? (m.from + m.to) / 2 : -1, half: (m.p === 'P' || m.p === 'p' || m.cap) ? 0 : st.half + 1 };
  }
  function kingSq(b, col) { return b.indexOf(col === 'w' ? 'K' : 'k'); }
  function legal(st) {
    return pseudo(st).filter(function (m) { var n = make(st, m); return !attacked(n.b, kingSq(n.b, st.turn), n.turn); });
  }
  function inCheck(st) { return attacked(st.b, kingSq(st.b, st.turn), st.turn === 'w' ? 'b' : 'w'); }
  function perft(st, d) {
    if (d === 0) return 1;
    var ms = legal(st);
    if (d === 1) return ms.length;
    var n = 0;
    for (var i = 0; i < ms.length; i++) n += perft(make(st, ms[i]), d - 1);
    return n;
  }
  function insufficient(b) {
    var rest = b.filter(function (p) { return p && p !== 'K' && p !== 'k'; });
    return rest.length === 0 || (rest.length === 1 && /[nNbB]/.test(rest[0]));
  }
  function evalW(b) {
    var v = 0;
    for (var i = 0; i < 64; i++) {
      var p = b[i]; if (!p) continue;
      var t = p.toLowerCase(), w = p !== t, r = i >> 3, c = i & 7, s = VAL[t];
      var center = 3.5 - Math.max(Math.abs(3.5 - r), Math.abs(3.5 - c));
      if (t === 'p') s += (w ? 6 - r : r - 1) * 8 + (c > 1 && c < 6 ? 6 : 0);
      else if (t === 'n' || t === 'b') s += center * 10;
      else if (t === 'q') s += center * 3;
      else if (t === 'k') s += (w ? (r === 7 ? 10 : -10) : (r === 0 ? 10 : -10));
      v += w ? s : -s;
    }
    return v;
  }
  function order(ms) {
    return ms.sort(function (a, b) {
      var va = (a.cap ? VAL[a.cap.toLowerCase()] * 10 - VAL[a.p.toLowerCase()] : 0) + (a.promo ? 800 : 0);
      var vb = (b.cap ? VAL[b.cap.toLowerCase()] * 10 - VAL[b.p.toLowerCase()] : 0) + (b.promo ? 800 : 0);
      return vb - va;
    });
  }
  function search(st, depth, alpha, beta) {
    var ms = legal(st);
    if (!ms.length) return inCheck(st) ? -100000 - depth : 0;
    if (depth === 0) return (st.turn === 'w' ? 1 : -1) * evalW(st.b);
    order(ms);
    var best = -Infinity;
    for (var i = 0; i < ms.length; i++) {
      var v = -search(make(st, ms[i]), depth - 1, -beta, -alpha);
      if (v > best) best = v;
      if (v > alpha) alpha = v;
      if (alpha >= beta) break;
    }
    return best;
  }
  function bestMove(st, depth, noise) {
    var ms = order(legal(st)), best = null, bestV = -Infinity;
    ms.forEach(function (m) {
      var v = -search(make(st, m), depth - 1, -Infinity, Infinity) + Math.random() * noise;
      if (v > bestV) { bestV = v; best = m; }
    });
    return best;
  }
  S.chessEngine = { init: init, fromFen: fromFen, legal: legal, make: make, perft: perft, inCheck: inCheck, bestMove: bestMove, attacked: attacked };

  var GLYPH = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
  var NAME = { k: ['king', 'König'], q: ['queen', 'Dame'], r: ['rook', 'Turm'], b: ['bishop', 'Läufer'], n: ['knight', 'Springer'], p: ['pawn', 'Bauer'] };

  S.games.chess = {
    howto: function () {
      return S.lang() === 'de'
        ? ['Sie spielen Weiß und ziehen zuerst.', 'Tippen Sie auf eine Figur. Punkte zeigen, wohin sie ziehen kann; ein Ring bedeutet Schlagen.', 'Tippen Sie auf das Zielfeld. Danach zieht der Computer.', 'Mit „Zurück“ nehmen Sie Ihren letzten Zug zurück. Ein Bauer auf der letzten Reihe wird zur Dame.']
        : ['You play White and move first.', 'Tap a piece. Dots show where it can move; a ring means a capture.', 'Tap the square to move there. Then the computer replies.', 'Undo takes back your last move. A pawn that reaches the far row becomes a queen.'];
    },
    mount: function (el, ctx) {
      var h = S.h, T = ctx.T, de = ctx.lang === 'de';
      var st = init(), level = 'easy', sel = -1, targets = [], history = [], last = [], over = false, thinking = false, started = false;
      var boardEl = h('div.board', { role: 'grid', 'aria-label': T('Chess board', 'Schachbrett') });
      var msg = h('p.g-msg', { 'aria-live': 'polite' });
      var lvl = h('div.lvl');
      function drawLvl() {
        lvl.innerHTML = '';
        [['easy', T('Easy', 'Leicht')], ['medium', T('Medium', 'Mittel')]].forEach(function (o) {
          lvl.appendChild(h('button' + (level === o[0] ? '.sel' : ''), { text: o[1], disabled: started && level !== o[0] ? true : null, onclick: function () { if (!started) { level = o[0]; drawLvl(); } } }));
        });
      }
      function status(t, warn) { msg.textContent = t; msg.className = 'g-msg' + (warn ? ' warn' : ''); }
      function draw() {
        boardEl.innerHTML = '';
        var chk = S.chessEngine.inCheck(st) ? kingSquare() : -1;
        for (var i = 0; i < 64; i++) {
          (function (i) {
            var r = i >> 3, c = i & 7, p = st.b[i];
            var tgt = targets.filter(function (m) { return m.to === i; })[0];
            var sq = h('button.sq.' + ((r + c) % 2 ? 'dk' : 'lt') + (i === sel ? '.sel' : '') + (last.indexOf(i) >= 0 ? '.last' : '') + (i === chk ? '.chk' : ''), {
              'aria-label': String.fromCharCode(97 + c) + (8 - r) + (p ? ', ' + (color(p) === 'w' ? T('white ', 'weiß ') : T('black ', 'schwarz ')) + NAME[p.toLowerCase()][de ? 1 : 0] : ''),
              onclick: function () { tap(i); }
            });
            if (p) sq.appendChild(h('span.pc.' + color(p), { text: GLYPH[p.toLowerCase()] + '︎' }));
            if (tgt) sq.appendChild(h(tgt.cap ? 'span.ring2' : 'span.dot'));
            if (r === 7) sq.appendChild(h('span.coord.f', { text: String.fromCharCode(97 + c) }));
            if (c === 0) sq.appendChild(h('span.coord.r', { text: String(8 - r) }));
            boardEl.appendChild(sq);
          })(i);
        }
      }
      function kingSquare() { return st.b.indexOf(st.turn === 'w' ? 'K' : 'k'); }
      function tap(i) {
        if (over || thinking || st.turn !== 'w') return;
        var mv = targets.filter(function (m) { return m.to === i; });
        if (sel >= 0 && mv.length) {
          var m = mv.filter(function (x) { return !x.promo || x.promo === 'Q'; })[0];
          play(m); return;
        }
        if (st.b[i] && color(st.b[i]) === 'w') {
          sel = i; targets = S.chessEngine.legal(st).filter(function (m) { return m.from === i; });
          if (!targets.length) status(T('This piece cannot move right now.', 'Diese Figur kann gerade nicht ziehen.'), true);
          else status(T('Tap a square with a dot.', 'Tippen Sie auf ein Feld mit Punkt.'));
          if (ctx.first) ctx.tip(null);
        } else { sel = -1; targets = []; }
        draw();
      }
      function play(m) {
        history.push(st); started = true; drawLvl();
        st = S.chessEngine.make(st, m); last = [m.from, m.to]; sel = -1; targets = [];
        draw();
        if (checkEnd()) return;
        thinking = true; status(T('The computer is thinking…', 'Der Computer überlegt …'));
        setTimeout(function () {
          var r = S.chessEngine.bestMove(st, level === 'easy' ? 2 : 3, level === 'easy' ? 60 : 8);
          thinking = false;
          if (!r) { checkEnd(); return; }
          st = S.chessEngine.make(st, r); last = [r.from, r.to];
          draw();
          if (!checkEnd()) status(S.chessEngine.inCheck(st) ? T('Check! Protect your king.', 'Schach! Schützen Sie Ihren König.') : T('Your move.', 'Sie sind dran.'), S.chessEngine.inCheck(st));
        }, 350);
      }
      function checkEnd() {
        var ms = S.chessEngine.legal(st);
        if (!ms.length) {
          if (S.chessEngine.inCheck(st)) return end(st.turn === 'w' ? 'loss' : 'win', T('Checkmate.', 'Schachmatt.'));
          return end('draw', T('Stalemate.', 'Patt.'));
        }
        if (insufficient(st.b)) return end('draw', T('Not enough pieces left to win.', 'Zu wenig Material zum Gewinnen.'));
        if (st.half >= 100) return end('draw', T('50 moves without a capture.', '50 Züge ohne Schlagen.'));
        return false;
      }
      function end(res, why) {
        over = true; draw();
        var score = res === 'win' ? (level === 'medium' ? 100 : 90) : res === 'draw' ? 70 : 50;
        var line = why + ' ' + (res === 'win' ? T('You won! Well played.', 'Sie haben gewonnen! Gut gespielt.') : res === 'draw' ? T('A draw.', 'Unentschieden.') : T('The computer won this time.', 'Diesmal hat der Computer gewonnen.'));
        status(line);
        tools.replaceWith(h('button.btn.block', { text: T('See my result', 'Mein Ergebnis'), onclick: function () { ctx.onFinish(score, { line: line }); } }));
        return true;
      }
      var tools = h('div.g-tools',
        h('button.btn.soft', { onclick: function () {
          if (thinking || over || !history.length) return;
          st = history.pop(); sel = -1; targets = []; last = []; draw(); status(T('Move taken back. Your move.', 'Zug zurückgenommen. Sie sind dran.'));
        } }, S.svg(S.icons.undo), T('Undo', 'Zurück')),
        h('button.btn.ghost', { onclick: function () { if (!over) end('loss', T('Game ended.', 'Partie beendet.')); } }, T('End game', 'Partie beenden')));
      if (ctx.first) ctx.tip(T('You play White. Tap a piece to see where it can move.', 'Sie spielen Weiß. Tippen Sie auf eine Figur, um ihre Züge zu sehen.'));
      drawLvl(); draw(); status(T('Your move. You play White.', 'Sie sind dran. Sie spielen Weiß.'));
      S.append(el, [lvl, boardEl, msg, tools]);
    }
  };
})();
