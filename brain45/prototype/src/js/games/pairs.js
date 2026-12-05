/* ===== Pairs (memory) — the first game, with a step-by-step tip ===== */
(function () {
  /* Line-art symbols, each with its own colour: calm and grown-up, easy to tell apart by shape AND colour */
  var L = function (body) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + body + '</svg>'; };
  var SYMBOLS = [
    { id: 'sun', c: '#b86e00', en: 'sun', de: 'Sonne', svg: L('<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.3M12 19.2v2.3M2.5 12h2.3M19.2 12h2.3M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/>') },
    { id: 'moon', c: '#2d4f9e', en: 'moon', de: 'Mond', svg: L('<path d="M19.5 14.8A8 8 0 1 1 9.2 4.5a6.4 6.4 0 0 0 10.3 10.3z"/>') },
    { id: 'leaf', c: '#1d6b3f', en: 'leaf', de: 'Blatt', svg: L('<path d="M5 19c0-9 5.5-14 15-14 0 9.5-5 15-14 15"/><path d="M5 19l8-8"/>') },
    { id: 'anchor', c: '#0b5f6e', en: 'anchor', de: 'Anker', svg: L('<circle cx="12" cy="5" r="2"/><path d="M12 7v14M8 11h8M4.5 13.5a7.5 7.5 0 0 0 15 0"/>') },
    { id: 'key', c: '#7a4b12', en: 'key', de: 'Schlüssel', svg: L('<circle cx="7.5" cy="12" r="3.5"/><path d="M11 12h10M17.5 12v3M20.5 12v2.2"/>') },
    { id: 'bell', c: '#8c5a00', en: 'bell', de: 'Glocke', svg: L('<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2H4.5z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>') },
    { id: 'cup', c: '#6b3f2a', en: 'cup', de: 'Tasse', svg: L('<path d="M4.5 9h12v5a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5z"/><path d="M16.5 10.5h1.7a2.3 2.3 0 0 1 0 4.6h-1.9M8 3.5c-.6 1 .6 1.8 0 3M12 3.5c-.6 1 .6 1.8 0 3"/>') },
    { id: 'flower', c: '#9a3765', en: 'flower', de: 'Blume', svg: L('<circle cx="12" cy="9" r="2.2"/><path d="M12 6.8c-1.5-3 1.5-4.6 0-4.6s1.5 1.6 0 4.6M14.1 8.3c3-1.2 4.4 1.8 3.2.4M9.9 8.3c-3-1.2-4.4 1.8-3.2.4M12 11.2v9.3M12 16.5c2-2.4 4.3-2.4 5-1.6M12 18c-2-2.2-4.2-2.2-4.8-1.4"/>') },
    { id: 'star', c: '#a3322a', en: 'star', de: 'Stern', svg: L('<path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 17l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z"/>') },
    { id: 'house', c: '#3d5047', en: 'house', de: 'Haus', svg: L('<path d="M3.5 11L12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5M10 20v-5.5h4V20"/>') },
    { id: 'umbrella', c: '#4b3f9e', en: 'umbrella', de: 'Schirm', svg: L('<path d="M3 12a9 9 0 0 1 18 0z"/><path d="M12 12v6.5a2 2 0 0 1-4 0M12 3v1"/>') },
    { id: 'bird', c: '#0e6a8a', en: 'bird', de: 'Vogel', svg: L('<path d="M3 15c3.5 0 5-1.5 6.5-4.5S13 5 16.5 5c2 0 3.5 1.5 3.5 3.2 0 .6-.2 1.1-.5 1.5l1.5.8-2 .7C18.5 15.5 14.5 19 9 19c-3 0-5-1.5-6-4z"/><circle cx="16.8" cy="8" r=".6" fill="currentColor"/>') }
  ];
  S.pairSymbols = SYMBOLS;
  S.games.pairs = {
    howto: function () {
      return S.lang() === 'de'
        ? ['Tippen Sie auf eine Karte, um sie umzudrehen.', 'Tippen Sie auf eine zweite Karte. Zeigen beide dasselbe Bild, bleiben sie offen.', 'Sonst drehen sie sich wieder um. Merken Sie sich, wo die Bilder lagen.', 'Finden Sie alle Paare. Es gibt kein Zeitlimit.']
        : ['Tap a card to turn it over.', 'Tap a second card. If both show the same picture, they stay open.', 'If not, they turn back. Try to remember where each picture was.', 'Find all the pairs. There is no time limit.'];
    },
    mount: function (el, ctx) {
      var h = S.h, T = ctx.T;
      var n = [6, 8, 10][ctx.level - 1] || 6;
      var cols = n === 6 ? 3 : 4;
      var deck = S.shuffle(S.shuffle(SYMBOLS).slice(0, n).reduce(function (a, s) { return a.concat([s, s]); }, []));
      var up = [], done = {}, found = 0, turns = 0, flips = 0, lock = null;
      var status = h('div.g-status', h('span', T('Pairs found: ', 'Gefundene Paare: '), h('b', { text: '0 / ' + n })), h('span', T('Turns: ', 'Züge: '), h('b', { text: '0' })));
      var grid = h('div.pairs', { style: { gridTemplateColumns: 'repeat(' + cols + ', minmax(0, 1fr))' } });
      var cards = deck.map(function (sym, i) {
        var b = h('button.pcard', { 'aria-label': T('Card ', 'Karte ') + (i + 1), onclick: function () { tap(i); } });
        grid.appendChild(b);
        return b;
      });
      function show(i) {
        var c = cards[i], s = deck[i];
        c.classList.add('up'); c.innerHTML = '';
        c.appendChild(h('span.face', { style: { color: s.c } }, S.svg(s.svg)));
        c.setAttribute('aria-label', T(s.en, s.de));
      }
      function hide(i) { var c = cards[i]; c.classList.remove('up'); c.innerHTML = ''; c.setAttribute('aria-label', T('Card ', 'Karte ') + (i + 1)); }
      function settle() { if (lock) { clearTimeout(lock); lock = null; } if (up.length === 2) { hide(up[0]); hide(up[1]); up = []; } }
      function tap(i) {
        if (done[i] || up.indexOf(i) >= 0) return;
        if (up.length === 2) settle();
        show(i); up.push(i); flips++;
        if (ctx.first && flips === 1) ctx.tip(T('Good! Now tap another card to find its twin.', 'Gut! Tippen Sie jetzt auf eine andere Karte, um ihr Gegenstück zu finden.'));
        if (up.length < 2) return;
        turns++;
        status.lastChild.lastChild.textContent = String(turns);
        var a = up[0], b = up[1];
        if (deck[a] === deck[b]) {
          done[a] = done[b] = true; cards[a].classList.add('done'); cards[b].classList.add('done'); up = []; found++;
          status.firstChild.lastChild.textContent = found + ' / ' + n;
          if (ctx.first && turns <= 3) ctx.tip(T('A pair! It stays open. Find the rest.', 'Ein Paar! Es bleibt offen. Finden Sie die anderen.'));
          else if (ctx.first) ctx.tip(null);
          if (found === n) {
            ctx.tip(null);
            var score = S.clamp(100 - (turns - n) * 5, 40, 100);
            lock = setTimeout(function () {
              ctx.onFinish(score, { line: T('All ' + n + ' pairs in ' + turns + ' turns', 'Alle ' + n + ' Paare in ' + turns + ' Zügen') });
            }, 700);
          }
        } else {
          if (ctx.first && turns <= 2) ctx.tip(T('Not a pair. They turn back over. Try to remember where they were.', 'Kein Paar. Sie drehen sich zurück. Merken Sie sich, wo sie lagen.'));
          else if (ctx.first && turns > 4) ctx.tip(null);
          lock = setTimeout(settle, 1100);
        }
      }
      if (ctx.first) ctx.tip(T('Tap any card to turn it over.', 'Tippen Sie auf eine beliebige Karte, um sie umzudrehen.'));
      S.append(el, [status, grid, h('p.small.muted', { style: { textAlign: 'center' }, text: T('Level ' + ctx.level + ' of 3 · no time limit', 'Stufe ' + ctx.level + ' von 3 · ohne Zeitlimit') })]);
      return function () { if (lock) clearTimeout(lock); };
    }
  };
})();
