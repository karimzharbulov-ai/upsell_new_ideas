/* ===== Word search (attention), EN and DE, tap first + last letter ===== */
(function () {
  var THEMES = {
    en: [
      { en: 'In the garden', words: ['ROSE', 'TULIP', 'DAISY', 'LILY', 'IRIS', 'POPPY', 'ORCHID', 'VIOLET', 'PANSY', 'LOTUS'] },
      { en: 'In the kitchen', words: ['BREAD', 'HONEY', 'LEMON', 'PEPPER', 'SUGAR', 'BUTTER', 'APPLE', 'OLIVE', 'BASIL', 'CREAM'] },
      { en: 'On a trip', words: ['TRAIN', 'HOTEL', 'BEACH', 'MAP', 'TICKET', 'PLANE', 'CAMERA', 'BRIDGE', 'RIVER', 'TAXI'] }
    ],
    de: [
      { en: 'Im Garten', words: ['ROSE', 'TULPE', 'NELKE', 'LILIE', 'MOHN', 'ASTER', 'IRIS', 'DAHLIE', 'KRESSE', 'FLIEDER'] },
      { en: 'In der Küche', words: ['BROT', 'HONIG', 'ZITRONE', 'PFEFFER', 'ZUCKER', 'BUTTER', 'APFEL', 'OLIVE', 'KÄSE', 'SAHNE'] },
      { en: 'Auf Reisen', words: ['ZUG', 'HOTEL', 'STRAND', 'KARTE', 'TICKET', 'KOFFER', 'KAMERA', 'BRÜCKE', 'FLUSS', 'TAXI'] }
    ]
  };
  var ALPHA = { en: 'ABCDEFGHIJKLMNOPRSTUWY', de: 'ABCDEEFGHIKLMNORSTUÄÖÜ' };
  var CFG = { 1: { size: 8, count: 5, diag: false }, 2: { size: 9, count: 6, diag: true }, 3: { size: 10, count: 7, diag: true } };

  function generate(lang, level, rnd) {
    rnd = rnd || Math.random;
    var cfg = CFG[level] || CFG[1], N = cfg.size;
    var theme = THEMES[lang][Math.floor(rnd() * THEMES[lang].length)];
    var dirs = [[0, 1], [1, 0]].concat(cfg.diag ? [[1, 1]] : []);
    for (var attempt = 0; attempt < 50; attempt++) {
      var grid = new Array(N * N).fill(''), placed = [];
      var words = S.shuffle(theme.words.filter(function (w) { return w.length <= N; }), rnd);
      for (var wi = 0; wi < words.length && placed.length < cfg.count; wi++) {
        var w = words[wi], spots = [];
        dirs.forEach(function (d) {
          for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
            var er = r + d[0] * (w.length - 1), ec = c + d[1] * (w.length - 1);
            if (er >= N || ec >= N) continue;
            var fits = true, overlap = 0;
            for (var k = 0; k < w.length; k++) {
              var ch = grid[(r + d[0] * k) * N + c + d[1] * k];
              if (ch && ch !== w[k]) { fits = false; break; }
              if (ch) overlap++;
            }
            if (fits && overlap < w.length) spots.push({ r: r, c: c, d: d, overlap: overlap });
          }
        });
        if (!spots.length) continue;
        var s = spots[Math.floor(rnd() * spots.length)];
        var cells = [];
        for (var k = 0; k < w.length; k++) { var idx = (s.r + s.d[0] * k) * N + s.c + s.d[1] * k; grid[idx] = w[k]; cells.push(idx); }
        placed.push({ word: w, cells: cells });
      }
      if (placed.length < cfg.count) continue;
      for (var i = 0; i < grid.length; i++) if (!grid[i]) grid[i] = ALPHA[lang][Math.floor(rnd() * ALPHA[lang].length)];
      return { N: N, grid: grid, words: placed, theme: theme.en };
    }
    return null;
  }

  S.games.wordsearch = {
    generate: generate,
    howto: function () {
      return S.lang() === 'de'
        ? ['Unter dem Gitter stehen die gesuchten Wörter.', 'Tippen Sie auf den ersten Buchstaben eines Wortes.', 'Tippen Sie dann auf den letzten Buchstaben. Das Wort wird markiert.', 'Wörter stehen waagerecht oder senkrecht, ab Stufe 2 auch schräg.']
        : ['The words to find are listed under the grid.', 'Tap the first letter of a word.', 'Then tap its last letter. The word gets marked.', 'Words run across or down, and from level 2 also diagonally.'];
    },
    mount: function (el, ctx) {
      var h = S.h, T = ctx.T;
      var gm = generate(ctx.lang, ctx.level), N = gm.N;
      var start = -1, found = {}, hints = 0, wrong = 0, finished = false;
      var msg = h('p.g-msg', { 'aria-live': 'polite' });
      var grid = h('div.ws', { style: { gridTemplateColumns: 'repeat(' + N + ', minmax(0, 1fr))' } });
      var cells = gm.grid.map(function (ch, i) {
        var b = h('button.ws-c', { text: ch, 'aria-label': ch + ', ' + T('row ', 'Zeile ') + (Math.floor(i / N) + 1) + T(' column ', ' Spalte ') + (i % N + 1), onclick: function () { tap(i); } });
        grid.appendChild(b); return b;
      });
      var wordList = h('div.ws-words', gm.words.map(function (w) { return h('span', { text: w.word }); }));
      function line(a, b) {
        var r1 = Math.floor(a / N), c1 = a % N, r2 = Math.floor(b / N), c2 = b % N;
        var dr = Math.sign(r2 - r1), dc = Math.sign(c2 - c1);
        var len = Math.max(Math.abs(r2 - r1), Math.abs(c2 - c1)) + 1;
        if (!(r1 === r2 || c1 === c2 || Math.abs(r2 - r1) === Math.abs(c2 - c1))) return null;
        var out = []; for (var k = 0; k < len; k++) out.push((r1 + dr * k) * N + c1 + dc * k);
        return out;
      }
      function tap(i) {
        if (finished) return;
        if (start < 0) { start = i; cells[i].classList.add('start'); msg.textContent = T('Now tap the last letter of the word.', 'Tippen Sie jetzt auf den letzten Buchstaben.'); msg.className = 'g-msg'; return; }
        cells[start].classList.remove('start');
        if (i === start) { start = -1; msg.textContent = ''; return; }
        var path = line(start, i); start = -1;
        var key = path ? path.join(',') : '', rev = path ? path.slice().reverse().join(',') : '';
        var hit = gm.words.filter(function (w, wi) { return !found[wi] && (w.cells.join(',') === key || w.cells.join(',') === rev); })[0];
        if (!hit) { wrong++; msg.textContent = T('No word there. Try another start letter.', 'Dort ist kein Wort. Versuchen Sie einen anderen Anfangsbuchstaben.'); msg.className = 'g-msg warn'; return; }
        var wi = gm.words.indexOf(hit); found[wi] = true;
        hit.cells.forEach(function (c) { cells[c].classList.add('found'); cells[c].classList.remove('hint'); });
        wordList.children[wi].classList.add('found');
        msg.textContent = T('Found: ', 'Gefunden: ') + hit.word; msg.className = 'g-msg';
        if (ctx.first) ctx.tip(null);
        if (Object.keys(found).length === gm.words.length) {
          finished = true;
          var score = S.clamp(100 - hints * 10 - wrong * 3, 40, 100);
          setTimeout(function () { ctx.onFinish(score, { line: T('All ' + gm.words.length + ' words found', 'Alle ' + gm.words.length + ' Wörter gefunden') }); }, 700);
        }
      }
      var tools = h('div.g-tools', h('button.btn.soft', { onclick: function () {
        var left = gm.words.filter(function (w, wi) { return !found[wi]; });
        if (!left.length) return;
        hints++; cells[left[0].cells[0]].classList.add('hint');
        msg.textContent = T('The marked letter starts “' + left[0].word + '”.', 'Der markierte Buchstabe beginnt „' + left[0].word + '“.'); msg.className = 'g-msg';
      } }, S.svg(S.icons.bulb), T('Show a first letter', 'Ersten Buchstaben zeigen')));
      if (ctx.first) ctx.tip(T('Tap the first letter of a word, then its last letter.', 'Tippen Sie auf den ersten und dann auf den letzten Buchstaben eines Wortes.'));
      S.append(el, [h('div.g-status', h('span', { text: gm.theme }), h('span', { text: T('Level ', 'Stufe ') + ctx.level + ' / 3' })), grid, msg, wordList, tools]);
    }
  };
})();
