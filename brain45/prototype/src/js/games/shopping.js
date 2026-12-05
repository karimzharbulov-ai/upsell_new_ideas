/* ===== Shopping list (real-life memory) ===== */
(function () {
  var ITEMS = [['🥛', 'Milk', 'Milch'], ['🍞', 'Bread', 'Brot'], ['🍎', 'Apples', 'Äpfel'], ['🥚', 'Eggs', 'Eier'], ['☕', 'Coffee', 'Kaffee'],
    ['🧀', 'Cheese', 'Käse'], ['🍌', 'Bananas', 'Bananen'], ['🥕', 'Carrots', 'Karotten'], ['🍅', 'Tomatoes', 'Tomaten'], ['🧈', 'Butter', 'Butter'],
    ['🍯', 'Honey', 'Honig'], ['🐟', 'Fish', 'Fisch'], ['🍚', 'Rice', 'Reis'], ['🍋', 'Lemons', 'Zitronen'], ['🥔', 'Potatoes', 'Kartoffeln'],
    ['🍵', 'Tea', 'Tee'], ['🍪', 'Biscuits', 'Kekse'], ['🧅', 'Onions', 'Zwiebeln']];
  S.games.shopping = {
    howto: function () {
      return S.lang() === 'de'
        ? ['Lesen Sie die Einkaufsliste in Ruhe. Es gibt keinen Zeitdruck.', 'Tippen Sie auf „Ich habe sie mir gemerkt“.', 'Beantworten Sie eine kurze Zwischenfrage.', 'Tippen Sie im Laden alle Dinge an, die auf der Liste standen, und dann auf „Fertig“.']
        : ['Read the shopping list. Take your time, there is no timer.', 'Tap “I have memorized it”.', 'Answer one quick question in between.', 'In the shop, tap every item that was on the list, then tap Done.'];
    },
    mount: function (el, ctx) {
      var h = S.h, T = ctx.T, de = ctx.lang === 'de';
      var n = [5, 6, 8][ctx.level - 1] || 5, shown = [12, 12, 15][ctx.level - 1] || 12;
      var pool = S.shuffle(ITEMS);
      var list = pool.slice(0, n), options = S.shuffle(pool.slice(0, shown));
      var name = function (it) { return de ? it[2] : it[1]; };
      var picked = [];
      function phase1() {
        el.innerHTML = '';
        if (ctx.first) ctx.tip(T('Read your list. Take your time, there is no timer.', 'Lesen Sie Ihre Liste. Lassen Sie sich Zeit, es gibt kein Zeitlimit.'));
        S.append(el, [
          h('div.note-paper', h('div.np-h', { text: T('Shopping list', 'Einkaufsliste') }), list.map(function (it) { return h('div.it', h('span.box'), h('span', { text: name(it) })); })),
          h('button.btn.block.soft', { onclick: function () { S.speak(list.map(name).join(', ')); } }, S.svg(S.icons.sound), T('Read the list aloud', 'Liste vorlesen')),
          h('button.btn.block', { text: T('I have memorized it', 'Ich habe sie mir gemerkt'), onclick: phase2 })]);
      }
      function phase2() {
        el.innerHTML = '';
        ctx.tip(null);
        var a = 3 + Math.floor(Math.random() * 6), b = 4 + Math.floor(Math.random() * 5), r = a + b;
        var opts = S.shuffle([r - 1, r, r + 1]);
        S.append(el, [h('div.gcard.center',
          h('h2', { text: T('On the way to the shop: what is ' + a + ' + ' + b + '?', 'Auf dem Weg zum Laden: Was ist ' + a + ' + ' + b + '?') }),
          h('div.opts.grid2', { style: { width: '100%' } }, opts.map(function (o) { return h('button.opt', { style: { justifyContent: 'center', fontSize: '1.4rem' }, text: String(o), onclick: phase3 }); })))]);
      }
      function phase3() {
        el.innerHTML = '';
        if (ctx.first) ctx.tip(T('Tap every item that was on your list, then tap Done.', 'Tippen Sie alles an, was auf Ihrer Liste stand, dann auf „Fertig“.'));
        var grid = h('div.shop-grid');
        var count = h('b', { text: '0 / ' + n });
        options.forEach(function (it) {
          var b = h('button.shop-it', { 'aria-pressed': 'false', onclick: function () {
            var i = picked.indexOf(it);
            if (i >= 0) picked.splice(i, 1); else picked.push(it);
            b.classList.toggle('sel', i < 0); b.setAttribute('aria-pressed', String(i < 0));
            count.textContent = picked.length + ' / ' + n;
          } }, h('span', { text: name(it) }));
          grid.appendChild(b);
        });
        var done = h('button.btn.block', { text: T('Done', 'Fertig'), onclick: function () {
          var hits = picked.filter(function (it) { return list.indexOf(it) >= 0; }).length, wrong = picked.length - hits;
          Array.prototype.forEach.call(grid.children, function (b, i) {
            var it = options[i], onList = list.indexOf(it) >= 0, pk = picked.indexOf(it) >= 0;
            b.classList.remove('sel'); b.disabled = true;
            if (onList && pk) b.classList.add('hit'); else if (pk) b.classList.add('miss'); else if (onList) b.classList.add('lost');
          });
          ctx.tip(null);
          var score = Math.round(S.clamp((hits - wrong * 0.5) / n, 0, 1) * 100);
          var line = T('You remembered ' + hits + ' of ' + n + ' items', 'Sie haben ' + hits + ' von ' + n + ' Dingen behalten');
          done.replaceWith(h('div.stack', h('div.legend', { style: { justifyContent: 'center' } },
            h('span', h('i', { style: { background: 'var(--good)' } }), T('Remembered', 'Behalten')),
            h('span', h('i', { style: { border: '2px dashed var(--good)', background: 'transparent' } }), T('Forgotten', 'Vergessen')),
            h('span', h('i', { style: { background: 'var(--bad)' } }), T('Not on the list', 'Nicht auf der Liste'))),
          h('button.btn.block', { text: T('See my result', 'Mein Ergebnis'), onclick: function () { ctx.onFinish(score, { line: line }); } })));
        } });
        S.append(el, [h('div.g-status', h('span', T('Picked: ', 'Gewählt: '), count), h('span', { text: T('Level ', 'Stufe ') + ctx.level + ' / 3' })), grid, done]);
      }
      phase1();
    }
  };
})();
