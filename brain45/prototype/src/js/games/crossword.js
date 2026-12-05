/* ===== Mini crossword (words): generated from a clue bank in EN and DE ===== */
(function () {
  var BANK = {
    en: [['SUN', 'It rises in the morning'], ['TEA', 'Hot drink made from leaves'], ['CAKE', 'Birthday treat with candles'], ['ROSE', 'Red flower with thorns'],
      ['BOOK', 'You read it'], ['PIANO', 'Instrument with black and white keys'], ['APPLE', 'Fruit that grows on a tree'], ['RIVER', 'The Mississippi, for example'],
      ['BREAD', 'Baked loaf'], ['CHAIR', 'You sit on it'], ['HONEY', 'Sweet food made by bees'], ['OCEAN', 'Atlantic or Pacific'], ['TRAIN', 'It runs on rails'],
      ['CLOCK', 'It tells the time'], ['GARDEN', 'Where flowers and vegetables grow'], ['LEMON', 'Sour yellow fruit'], ['TIGER', 'Big striped cat'],
      ['EAGLE', 'Bird on the US seal'], ['MOON', 'It shines at night'], ['SNOW', 'White winter flakes'], ['SALT', 'Pepper\'s partner on the table'],
      ['OWL', 'Night bird that hoots'], ['EGG', 'Breakfast food from a hen'], ['ICE', 'Frozen water'], ['NEST', 'A bird\'s home'], ['STAR', 'Twinkle, twinkle, little ...'],
      ['MILK', 'White drink from cows'], ['RAIN', 'Water from the clouds'], ['DOOR', 'You open it to go in'], ['NOTE', 'Short written message'],
      ['TOAST', 'Bread browned for breakfast'], ['OLIVE', 'Small fruit pressed for oil'], ['EARTH', 'Our planet'], ['SEED', 'Plant it and it grows'],
      ['MAP', 'It shows the way'], ['HAT', 'You wear it on your head'], ['LAKE', 'Water with land all around'], ['SOUP', 'You eat it with a spoon']],
    de: [['SONNE', 'Sie geht morgens auf'], ['TEE', 'Heißgetränk aus Blättern'], ['KUCHEN', 'Gibt es zum Kaffee'], ['ROSE', 'Rote Blume mit Dornen'],
      ['BUCH', 'Man liest es'], ['APFEL', 'Obst, das am Baum wächst'], ['FLUSS', 'Rhein oder Donau'], ['BROT', 'Gebackener Laib'], ['STUHL', 'Darauf sitzt man'],
      ['HONIG', 'Süß, von Bienen gemacht'], ['MEER', 'Nord- oder Ostsee'], ['ZUG', 'Fährt auf Schienen'], ['UHR', 'Sie zeigt die Zeit'], ['GARTEN', 'Hier wachsen Blumen'],
      ['TIGER', 'Große gestreifte Katze'], ['ADLER', 'Vogel im Bundeswappen'], ['MOND', 'Er scheint nachts'], ['SCHNEE', 'Weiße Flocken im Winter'],
      ['SALZ', 'Steht neben dem Pfeffer'], ['EULE', 'Vogel der Nacht'], ['EIS', 'Gefrorenes Wasser'], ['ARM', 'Zwischen Schulter und Hand'], ['NEST', 'Zuhause eines Vogels'],
      ['STERN', 'Leuchtet am Nachthimmel'], ['MILCH', 'Weißes Getränk von der Kuh'], ['REGEN', 'Wasser aus den Wolken'], ['TÜR', 'Man öffnet sie zum Eintreten'],
      ['BRIEF', 'Kommt mit der Post'], ['OLIVE', 'Kleine Frucht für Öl'], ['ERDE', 'Unser Planet'], ['SAMEN', 'Daraus wächst eine Pflanze'], ['KARTE', 'Zeigt den Weg'],
      ['HUT', 'Kopfbedeckung'], ['BERG', 'Die Zugspitze ist einer'], ['SEE', 'Bodensee oder Chiemsee'], ['SUPPE', 'Isst man mit dem Löffel']]
  };
  var COUNT = { 1: 5, 2: 6, 3: 7 }, MAXBOX = 7;

  function generate(lang, level, rnd) {
    rnd = rnd || Math.random;
    var want = COUNT[level] || 5, best = null;
    for (var attempt = 0; attempt < 120; attempt++) {
      var bank = S.shuffle(BANK[lang], rnd).slice(0, 16).sort(function (a, b) { return b[0].length - a[0].length; });
      var cells = {}, words = [];
      var key = function (r, c) { return r + ',' + c; };
      var at = function (r, c) { return cells[key(r, c)]; };
      function canPlace(w, r, c, dir) {
        var dr = dir === 'D' ? 1 : 0, dc = dir === 'A' ? 1 : 0, cross = 0;
        if (at(r - dr, c - dc) || at(r + dr * w.length, c + dc * w.length)) return -1;
        for (var k = 0; k < w.length; k++) {
          var rr = r + dr * k, cc = c + dc * k, cell = at(rr, cc);
          if (cell) {
            if (cell.ch !== w[k] || cell[dir]) return -1;
            cross++;
          } else {
            if (dir === 'A' && (at(rr - 1, cc) || at(rr + 1, cc))) return -1;
            if (dir === 'D' && (at(rr, cc - 1) || at(rr, cc + 1))) return -1;
          }
        }
        return cross;
      }
      function bounds(extra) {
        var rs = [], cs = [];
        Object.keys(cells).concat(extra || []).forEach(function (k) { var p = k.split(','); rs.push(+p[0]); cs.push(+p[1]); });
        return { r0: Math.min.apply(null, rs), r1: Math.max.apply(null, rs), c0: Math.min.apply(null, cs), c1: Math.max.apply(null, cs) };
      }
      function place(w, clue, r, c, dir) {
        var dr = dir === 'D' ? 1 : 0, dc = dir === 'A' ? 1 : 0;
        for (var k = 0; k < w.length; k++) {
          var kk = key(r + dr * k, c + dc * k);
          if (!cells[kk]) cells[kk] = { ch: w[k] };
          cells[kk][dir] = true;
        }
        words.push({ word: w, clue: clue, r: r, c: c, dir: dir });
      }
      place(bank[0][0], bank[0][1], 0, 0, rnd() < 0.5 ? 'A' : 'D');
      for (var i = 1; i < bank.length && words.length < want; i++) {
        var w = bank[i][0], opts = [];
        words.forEach(function (p) {
          for (var a = 0; a < p.word.length; a++) for (var b = 0; b < w.length; b++) {
            if (p.word[a] !== w[b]) continue;
            var dir = p.dir === 'A' ? 'D' : 'A';
            var r = p.dir === 'A' ? p.r - b : p.r + a, c = p.dir === 'A' ? p.c + a : p.c - b;
            var cr = canPlace(w, r, c, dir);
            if (cr < 1) continue;
            var ext = [];
            for (var k = 0; k < w.length; k++) ext.push((r + (dir === 'D' ? k : 0)) + ',' + (c + (dir === 'A' ? k : 0)));
            var bb = bounds(ext);
            if (bb.r1 - bb.r0 + 1 > MAXBOX || bb.c1 - bb.c0 + 1 > MAXBOX) continue;
            opts.push({ r: r, c: c, dir: dir, cr: cr });
          }
        });
        if (!opts.length) continue;
        opts.sort(function (x, y) { return y.cr - x.cr; });
        var top = opts.filter(function (o) { return o.cr === opts[0].cr; });
        var o = top[Math.floor(rnd() * top.length)];
        place(w, bank[i][1], o.r, o.c, o.dir);
      }
      if (!best || words.length > best.words.length) {
        var bb = bounds();
        best = { rows: bb.r1 - bb.r0 + 1, cols: bb.c1 - bb.c0 + 1, words: words.map(function (x) { return { word: x.word, clue: x.clue, r: x.r - bb.r0, c: x.c - bb.c0, dir: x.dir }; }) };
      }
      if (words.length >= want) break;
    }
    // numbering: reading order of start cells
    var starts = {};
    best.words.forEach(function (w) { starts[w.r + ',' + w.c] = true; });
    var order = Object.keys(starts).map(function (k) { var p = k.split(','); return [+p[0], +p[1]]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    var num = {}; order.forEach(function (p, i) { num[p[0] + ',' + p[1]] = i + 1; });
    best.words.forEach(function (w) { w.num = num[w.r + ',' + w.c]; });
    best.words.sort(function (a, b) { return (a.dir === b.dir ? 0 : a.dir === 'A' ? -1 : 1) || a.num - b.num; });
    best.letters = {};
    best.words.forEach(function (w) { for (var k = 0; k < w.word.length; k++) best.letters[(w.r + (w.dir === 'D' ? k : 0)) + ',' + (w.c + (w.dir === 'A' ? k : 0))] = w.word[k]; });
    best.num = num;
    return best;
  }

  var KEYS = {
    en: ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'],
    de: ['QWERTZUIOPÜ', 'ASDFGHJKLÖÄ', 'YXCVBNM']
  };

  S.games.crossword = {
    generate: generate,
    howto: function () {
      return S.lang() === 'de'
        ? ['Oben steht der Hinweis für das markierte Wort.', 'Tippen Sie die Buchstaben auf der Tastatur unten.', 'Tippen Sie auf ein Feld, um ein anderes Wort zu wählen. Ein zweiter Tipp wechselt zwischen waagerecht und senkrecht.', '„Buchstabe zeigen“ hilft, wenn Sie nicht weiterkommen.']
        : ['The clue for the highlighted word is at the top.', 'Type the letters on the keyboard below.', 'Tap a square to pick another word. Tap it again to switch between across and down.', 'Tap “Reveal a letter” if you get stuck.'];
    },
    mount: function (el, ctx) {
      var h = S.h, T = ctx.T;
      var gm = generate(ctx.lang, ctx.level);
      var entry = {}, revealed = {}, reveals = 0, checks = 0, finished = false;
      var wi = 0, pos = 0;
      var grid = h('div.cw', { style: { gridTemplateColumns: 'repeat(' + gm.cols + ', minmax(0, 1fr))' } });
      var cellEls = {};
      for (var r = 0; r < gm.rows; r++) for (var c = 0; c < gm.cols; c++) {
        (function (k) {
          if (gm.letters[k]) {
            var b = h('button.cw-c.l', { onclick: function () { tapCell(k); } });
            cellEls[k] = b; grid.appendChild(b);
          } else grid.appendChild(h('span.cw-c'));
        })(r + ',' + c);
      }
      var clueNum = h('span.cn'), clueText = h('span', { style: { flex: '1' } });
      var clue = h('div.clue', h('button.clue-nav', { 'aria-label': T('Previous clue', 'Vorheriger Hinweis'), onclick: function () { wi = (wi + gm.words.length - 1) % gm.words.length; pos = firstEmpty(wi); draw(); } }, '‹'),
        clueNum, clueText,
        h('button.clue-nav', { 'aria-label': T('Next clue', 'Nächster Hinweis'), onclick: function () { wi = (wi + 1) % gm.words.length; pos = firstEmpty(wi); draw(); } }, '›'));
      function cellsOf(i) { var w = gm.words[i], out = []; for (var k = 0; k < w.word.length; k++) out.push((w.r + (w.dir === 'D' ? k : 0)) + ',' + (w.c + (w.dir === 'A' ? k : 0))); return out; }
      function firstEmpty(i) { var cs = cellsOf(i); for (var k = 0; k < cs.length; k++) if (!entry[cs[k]]) return k; return 0; }
      function tapCell(k) {
        var cur = cellsOf(wi)[pos];
        var owners = gm.words.map(function (w, i) { return cellsOf(i).indexOf(k) >= 0 ? i : -1; }).filter(function (i) { return i >= 0; });
        if (k === cur && owners.length > 1) wi = owners[0] === wi ? owners[1] : owners[0];
        else if (owners.indexOf(wi) < 0) wi = owners[0];
        pos = cellsOf(wi).indexOf(k);
        draw();
      }
      function draw() {
        var w = gm.words[wi], mine = cellsOf(wi), cur = mine[pos];
        Object.keys(cellEls).forEach(function (k) {
          var b = cellEls[k];
          b.className = 'cw-c l' + (mine.indexOf(k) >= 0 ? ' inw' : '') + (k === cur ? ' cur' : '') + (revealed[k] ? ' rev' : '') + (b.dataset.state ? ' ' + b.dataset.state : '');
          b.textContent = entry[k] || '';
          if (gm.num[k]) b.appendChild(h('span.num', { text: String(gm.num[k]) }));
          b.setAttribute('aria-label', (entry[k] || T('empty', 'leer')));
        });
        clueNum.textContent = w.num + ' ' + (w.dir === 'A' ? T('Across', 'Waagerecht') : T('Down', 'Senkrecht'));
        clueText.textContent = w.clue + ' (' + w.word.length + ')';
      }
      function solved() { return Object.keys(gm.letters).every(function (k) { return entry[k] === gm.letters[k]; }); }
      function finish() {
        finished = true; ctx.tip(null);
        Object.keys(cellEls).forEach(function (k) { cellEls[k].dataset.state = 'ok'; }); draw();
        var score = S.clamp(100 - reveals * 8 - checks * 4, 30, 100);
        setTimeout(function () { ctx.onFinish(score, { line: T('Crossword complete · ' + reveals + ' letters revealed', 'Rätsel gelöst · ' + reveals + ' Buchstaben gezeigt') }); }, 800);
      }
      function type(ch) {
        if (finished) return;
        var mine = cellsOf(wi), k = mine[pos];
        entry[k] = ch; delete cellEls[k].dataset.state;
        if (ctx.first) ctx.tip(null);
        if (pos < mine.length - 1) pos++;
        else { var nxt = gm.words.findIndex(function (w2, i) { return cellsOf(i).some(function (c) { return !entry[c]; }); }); if (nxt >= 0) { wi = nxt; pos = firstEmpty(nxt); } }
        draw();
        if (solved()) finish();
      }
      function del() {
        if (finished) return;
        var mine = cellsOf(wi), k = mine[pos];
        if (!entry[k] && pos > 0) { pos--; k = mine[pos]; }
        if (!revealed[k]) { delete entry[k]; delete cellEls[k].dataset.state; }
        draw();
      }
      var kb = h('div.kb');
      KEYS[ctx.lang].forEach(function (row, ri) {
        var rowEl = h('div.kb-row');
        row.split('').forEach(function (ch) { rowEl.appendChild(h('button', { text: ch, onclick: function () { type(ch); } })); });
        if (ri === 2) rowEl.appendChild(h('button.wide', { 'aria-label': T('Delete', 'Löschen'), onclick: del }, '⌫'));
        kb.appendChild(rowEl);
      });
      var tools = h('div.g-tools',
        h('button.btn.soft', { onclick: function () {
          if (finished) return;
          var k = cellsOf(wi)[pos];
          if (entry[k] === gm.letters[k]) { var empty = Object.keys(gm.letters).filter(function (x) { return entry[x] !== gm.letters[x]; })[0]; if (!empty) return; k = empty; }
          entry[k] = gm.letters[k]; revealed[k] = true; reveals++; delete cellEls[k].dataset.state; draw(); if (solved()) finish();
        } }, S.svg(S.icons.bulb), T('Reveal a letter', 'Buchstabe zeigen')),
        h('button.btn.soft', { onclick: function () {
          if (finished) return;
          var wrong = 0;
          Object.keys(cellEls).forEach(function (k) {
            if (!entry[k]) return;
            if (entry[k] === gm.letters[k]) cellEls[k].dataset.state = 'ok'; else { cellEls[k].dataset.state = 'wrong'; wrong++; }
          });
          if (wrong) checks++;
          draw();
          S.toast(wrong ? T(wrong + ' letter' + (wrong === 1 ? ' is' : 's are') + ' not right yet', wrong + ' Buchstabe' + (wrong === 1 ? ' stimmt' : 'n stimmen') + ' noch nicht') : T('Everything so far is right', 'Bisher ist alles richtig'));
        } }, S.svg(S.icons.check), T('Check', 'Prüfen')));
      if (ctx.first) ctx.tip(T('Read the clue, then type the answer on the keyboard below.', 'Lesen Sie den Hinweis und tippen Sie die Antwort unten ein.'));
      draw();
      S.append(el, [clue, grid, kb, tools]);
    }
  };
})();
