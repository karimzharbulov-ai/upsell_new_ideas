/* ===== the app: onboarding, Today, Games, Progress, game host, result, family, settings ===== */
(function () {
  var h = S.h, T = function (en, de) { return S.T(en, de); };
  var SKILLS = ['memory', 'words', 'logic', 'attention'];
  var SKVAR = { memory: 'mem', words: 'wrd', logic: 'lgc', attention: 'att' };

  /* ---------------- plan + daily + streak logic ---------------- */
  /* Day 1 is the starting point: 3 short games, about 7 minutes (memory, quick thinking, logic).
     After that the daily set rotates, weighted to the goal from the quiz. */
  S.STARTING_POINT = ['pairs', 'quickspot', 'sudoku'];
  S.planGames = function (a, dkey) {
    if (!S.state.history.length) return S.STARTING_POINT.slice();
    var byGoal = {
      names: ['pairs', 'shopping', 'crossword', 'wordsearch', 'quickspot', 'sudoku'],
      focus: ['wordsearch', 'quickspot', 'sudoku', 'pairs', 'crossword', 'shopping'],
      speed: ['quickspot', 'pairs', 'sudoku', 'wordsearch', 'shopping', 'crossword'],
      sleep: ['pairs', 'crossword', 'sudoku', 'quickspot', 'shopping', 'wordsearch']
    }[a.goal || { memory: 'names', words: 'names', logic: 'speed', attention: 'focus' }[(a.goals || [])[0]]] || ['pairs', 'quickspot', 'sudoku', 'wordsearch', 'shopping', 'crossword'];
    var dn = Math.floor(Date.parse(dkey) / 86400000);
    var lead = byGoal[dn % 2];                        // the goal's two main games alternate daily
    var rest = byGoal.filter(function (x) { return x !== lead; });
    var o = dn % rest.length;
    return [lead, rest[o], rest[(o + 1) % rest.length]];
  };
  /* 12-week plan position and today's real-life action from the quiz levers */
  S.planDay = function () {
    var sub = S.state.sub, start = sub && sub.started ? sub.started : S.today();
    var p = start.split('-'), t = S.today().split('-');
    var d0 = Date.UTC(+p[0], +p[1] - 1, +p[2]), d1 = Date.UTC(+t[0], +t[1] - 1, +t[2]);
    var day = Math.max(0, Math.round((d1 - d0) / 86400000));
    return { day: day + 1, week: Math.min(12, Math.floor(day / 7) + 1) };
  };
  S.todayAction = function () {
    var levers = S.state.levers || ['training', 'move', 'social'];
    var pd = S.planDay();
    var lever = levers[1 + (pd.day % 2)] || 'move';
    var acts = S.LEVERS[lever].acts;
    var act = acts[Math.floor((pd.day - 1) / 2) % acts.length];
    return { lever: lever, text: S.T(act[0], act[1]) };
  };
  function ensureDaily() {
    var st = S.state, t = S.today();
    if (!st.daily || st.daily.d !== t) { st.daily = { d: t, games: S.planGames(st.answers, t), done: [] }; S.save(); }
    return st.daily;
  }
  S.ensureDaily = ensureDaily;
  function completeDay() {
    var st = S.state.streak, t = S.today();
    if (st.last === t) return;
    if (st.last === S.addDays(t, -1)) st.count++;
    else if (st.last === S.addDays(t, -2) && st.freezes > 0) { st.freezes--; st.frozen.push(S.addDays(t, -1)); st.count++; }
    else st.count = 1;
    st.last = t;
    if (st.days.indexOf(t) < 0) st.days.push(t);
  }
  function streakNow() {
    var st = S.state.streak, t = S.today();
    if (!st.last) return { count: 0, alive: false, broken: false };
    if (st.last === t || st.last === S.addDays(t, -1)) return { count: st.count, alive: true };
    if (st.last === S.addDays(t, -2) && st.freezes > 0) return { count: st.count, alive: true, protectedNow: true };
    return { count: 0, alive: false, broken: st.count > 0 };
  }
  S.recordResult = function (id, score) {
    var st = S.state, t = S.today(), m = S.gameMeta[id];
    score = Math.round(S.clamp(score, 0, 100));
    st.history.push({ d: t, game: id, skill: m.skill, score: score });
    var lv = st.levels[id] || 1;
    var levelUp = false;
    if (score >= 85 && lv < 3) { st.levels[id] = lv + 1; levelUp = true; }
    else if (score < 50 && lv > 1) st.levels[id] = lv - 1;
    var d = ensureDaily();
    var inPlan = d.games.indexOf(id) >= 0 && d.done.indexOf(id) < 0;
    if (inPlan) d.done.push(id);
    var completed = inPlan && d.done.length === d.games.length;
    if (completed) completeDay();
    st.app.coachDone[id] = true;
    S.save();
    return { inPlan: inPlan, completed: completed, levelUp: levelUp };
  };
  function startScore(skill) {
    if (skill === 'memory' && S.state.baseline != null) return S.state.baseline;
    for (var i = 0; i < S.state.history.length; i++) if (S.state.history[i].skill === skill) return S.state.history[i].score;
    return null;
  }
  function recentAvg(skill, days) {
    var from = S.addDays(S.today(), -(days - 1));
    var xs = S.state.history.filter(function (r) { return r.skill === skill && r.d >= from; }).map(function (r) { return r.score; });
    return xs.length ? Math.round(xs.reduce(function (a, b) { return a + b; }, 0) / xs.length) : null;
  }

  /* ---------------- demo helpers (prototype panel, #app deep link) ---------------- */
  S.demoProfile = function () {
    var st = S.state, de = st.market === 'DE', a = st.answers;
    if (!a.name) a.name = de ? 'Maria' : 'Mary';
    if (!a.email) a.email = de ? 'maria@beispiel.de' : 'mary@example.com';
    ['goals', 'matters', 'obstacles', 'plays'].forEach(function (k) { if (!Array.isArray(a[k])) a[k] = []; });
    if (!a.goal) { a.goal = 'names'; a.goals = ['memory']; }
    if (!a.age) a.age = '55-64';
    if (!a.move) { a.move = 'few'; a.social = 'weekly'; a.sleep = 'restless'; a.stress = 'sometimes'; a.newthing = 'month'; }
    if (!st.levers) st.levers = S.computeLevers(a);
    if (!st.sub) {
      var p = S.prices[st.market].m1;
      st.sub = { plan: 'm1', status: 'active', started: S.today(), renews: S.nextRenewal('m1'), price: p[1], paid: p[0], method: de ? 'sepa' : 'applepay' };
    }
    S.save();
  };
  S.fillDemo = function () {
    S.demoProfile();
    var st = S.state, t = S.today(), base = st.baseline == null ? 58 : st.baseline;
    st.sub.started = S.addDays(t, -16); st.sub.renews = S.nextRenewal(st.sub.plan, st.sub.started);
    st.history = []; st.streak = { count: 0, last: null, freezes: 0, frozen: [], days: [] };
    var seed = 7; var rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    var skillBase = { memory: base, words: 62, logic: 55, attention: 64 };
    var games = ['pairs', 'quickspot', 'sudoku', 'crossword', 'shopping', 'wordsearch'];
    for (var back = 16; back >= 1; back--) {
      if (back === 9) { st.streak.frozen.push(S.addDays(t, -back)); continue; }
      var d = S.addDays(t, -back);
      for (var k = 0; k < 3; k++) {
        var g = games[(back + k) % games.length], sk = S.gameMeta[g].skill;
        var sc = Math.round(S.clamp(skillBase[sk] + (16 - back) * 1.3 + (rnd() - 0.5) * 12, 30, 98));
        st.history.push({ d: d, game: g, skill: sk, score: sc });
      }
      st.streak.days.push(d);
    }
    st.streak.count = 15; st.streak.last = S.addDays(t, -1); st.streak.freezes = 1;
    st.levels = { pairs: 2, sudoku: 2, wordsearch: 2, shopping: 1, crossword: 1 };
    st.app.onboarded = true;
    games.concat(['chess', 'checkers']).forEach(function (g) { st.app.coachDone[g] = true; });
    st.daily = null; ensureDaily();
    S.save();
  };

  /* ---------------- shared bits ---------------- */
  function ring(done, total) {
    var R = 42, C = 2 * Math.PI * R;
    return h('div.ring', S.svg('<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="' + R + '" fill="none" stroke="#dcf2e8" stroke-width="11"/>' +
      '<circle cx="50" cy="50" r="' + R + '" fill="none" stroke="' + (done >= total ? '#1d6b3f' : '#14765a') + '" stroke-width="11" stroke-linecap="round" stroke-dasharray="' + (C * done / total).toFixed(1) + ' 999"/></svg>'),
    h('div.rl', h('span', done + '/' + total, h('small', { text: T('games', 'Spiele') }))));
  }
  function tabbar() {
    var tabs = [['today', T('Today', 'Heute'), S.icons.today], ['games', T('Games', 'Spiele'), S.icons.games], ['progress', T('Progress', 'Fortschritt'), S.icons.progress]];
    return h('nav.tabbar', { 'aria-label': T('Main', 'Hauptmenü') }, tabs.map(function (tb) {
      var on = S.state.app.tab === tb[0];
      return h('button.tab' + (on ? '.on' : ''), { 'aria-current': on ? 'page' : null, onclick: function () { S.state.app.tab = tb[0]; S.appScreen = null; S.save(); S.render(); } },
        S.svg(tb[2]), tb[1]);
    }));
  }
  function openGame(id, fromWorkout) { S.appScreen = { name: 'game', id: id, fromWorkout: !!fromWorkout }; S.render(); }
  function openScreen(name) { S.appScreen = { name: name }; S.render(); }
  S.openGame = openGame; S.openScreen = openScreen; S.ensureDaily = ensureDaily; S.streakNow = function () { return streakNow(); };
  function backHead(title, onBack, extra) {
    return h('header.app-head',
      h('button.icon-btn', { 'aria-label': T('Back', 'Zurück'), onclick: onBack || function () { S.appScreen = null; S.render(); } }, S.svg(S.icons.back), T('Back', 'Zurück')),
      h('div.ah-t', h('h2', { text: title })), extra || null);
  }
  function greeting() {
    var hr = new Date().getHours();
    return hr < 12 ? T('Good morning', 'Guten Morgen') : hr < 18 ? T('Good afternoon', 'Guten Tag') : T('Good evening', 'Guten Abend');
  }
  function subBanner() {
    var sub = S.state.sub;
    if (!sub) return null;
    if (sub.status === 'past_due') {
      return h('div.banner', { role: 'alert' }, S.svg(S.icons.alert), h('div.stack', { style: { gap: '.5rem' } },
        h('span', h('b', { text: T('We could not renew your plan.', 'Ihr Plan konnte nicht verlängert werden.') }), ' ', T('Your bank declined the payment. We will try again in 3 days and in 7 days, and you keep full access for 7 days.', 'Ihre Bank hat die Zahlung abgelehnt. Wir versuchen es in 3 und in 7 Tagen erneut, und Sie behalten 7 Tage lang vollen Zugang.')),
        h('button.btn.sm', { text: T('Update payment method', 'Zahlungsart aktualisieren'), onclick: updatePayment })));
    }
    if (sub.status === 'paused') {
      return h('div.banner.info', S.svg(S.icons.pause), h('div.stack', { style: { gap: '.5rem' } },
        h('span', { text: T('Your plan is paused until ' + S.fmtDate(new Date(sub.pausedUntil)) + '. No payments until then.', 'Ihr Plan pausiert bis ' + S.fmtDate(new Date(sub.pausedUntil)) + '. Bis dahin keine Zahlungen.') }),
        h('button.btn.sm.soft', { text: T('Resume now', 'Jetzt fortsetzen'), onclick: function () { sub.status = 'active'; S.save(); S.toast(T('Welcome back! Your plan is active.', 'Willkommen zurück! Ihr Plan ist aktiv.')); S.render(); } })));
    }
    return null;
  }
  function updatePayment() {
    var st = S.state, list = st.market === 'DE' ? ['sepa', 'paypal', 'card'] : ['card', 'applepay', 'paypal'];
    var chosen = st.sub.method === list[0] ? list[1] : list[0];
    var box = h('div.methods');
    function draw() {
      box.innerHTML = '';
      list.forEach(function (m) {
        box.appendChild(h('button.method' + (chosen === m ? '.sel' : ''), { onclick: function () { chosen = m; draw(); } },
          h('span.mlogo', { style: { background: 'var(--navy-tint)', color: 'var(--navy)' }, text: m === 'sepa' ? 'SEPA' : m === 'paypal' ? 'PayPal' : m === 'applepay' ? 'Pay' : T('Card', 'Karte') }),
          h('span.mt', S.methodName(m), m === st.sub.method ? h('small', { text: T('Declined last time', 'Zuletzt abgelehnt') }) : null), h('span')));
      });
    }
    draw();
    S.sheet({
      title: T('Update payment method', 'Zahlungsart aktualisieren'),
      body: h('div.stack', h('p.muted', { text: T('Pick another way to pay. We will charge ' + S.money(st.sub.price) + ' now and your plan continues.', 'Wählen Sie eine andere Zahlungsart. Wir buchen jetzt ' + S.money(st.sub.price) + ' ab und Ihr Plan läuft weiter.') }), box),
      actions: [{ label: T('Save and pay ' + S.money(st.sub.price), 'Speichern und ' + S.money(st.sub.price) + ' zahlen'), onClick: function () {
        st.sub.method = chosen; st.sub.status = 'active'; st.sub.renews = S.nextRenewal(st.sub.plan); S.save();
        S.toast(T('Payment updated. Thank you!', 'Zahlung aktualisiert. Danke!')); S.render();
      } }]
    });
  }

  /* ---------------- onboarding ---------------- */
  var onb = 0;
  function onboarding() {
    var st = S.state, a = st.answers;
    if (onb === 0) {
      var sizes = h('div.sizes', { role: 'radiogroup', 'aria-label': T('Text size', 'Textgröße') });
      [0.9, 1, 1.15, 1.3].forEach(function (s, i) {
        sizes.appendChild(h('button' + (st.scale === s ? '.sel' : ''), { role: 'radio', 'aria-checked': String(st.scale === s), style: { fontSize: (0.8 + i * 0.18) + 'rem' }, text: 'A', onclick: function () { st.scale = s; S.applyScale(); S.save(); S.render(); } }));
      });
      return [h('div.app-body', { style: { justifyContent: 'center' } },
        h('div.gcard.center', S.mascot('lg'),
          h('h1', { text: T('Hi ' + a.name + ', I\'m ' + S.GUIDE_NAME + '!', 'Hallo ' + a.name + ', ich bin ' + S.GUIDE_NAME + '!') }),
          h('p', { text: T('I\'m your guide in Sharply. I\'ll show you where to tap, explain every game and send you gentle reminders. First, let\'s make the text comfortable.',
            'Ich begleite Sie in Sharply. Ich zeige Ihnen, wo Sie tippen, erkläre jedes Spiel und erinnere Sie freundlich. Zuerst stellen wir die Schrift bequem ein.') })),
        h('div.gcard',
          h('h2', { text: T('Can you read this easily?', 'Können Sie das gut lesen?') }),
          h('p', { text: T('Your plan starts with three short games. There is no countdown, and you can pause at any moment.', 'Ihr Plan beginnt mit drei kurzen Spielen. Es gibt keinen Countdown, und Sie können jederzeit pausieren.') }),
          h('div.row', { style: { justifyContent: 'center' } }, sizes)),
        h('button.btn.block', { text: T('Yes, this is comfortable', 'Ja, das ist bequem'), onclick: function () { onb = 1; S.render(); } }))];
    }
    var games = ensureDaily().games;
    return [h('div.app-body', { style: { justifyContent: 'center' } },
      h('div.gcard', h('p.eyebrow', { style: { textAlign: 'left' }, text: T('Week 1 · Day 1', 'Woche 1 · Tag 1') }),
        h('h1', { text: T('First, your starting point', 'Zuerst Ihr Startpunkt') }),
        h('p.muted', { text: T('3 short games, about 7 minutes. This is where your progress chart begins.', '3 kurze Spiele, etwa 7 Minuten. Hier beginnt Ihre Fortschrittskurve.') }),
        h('div.plist', games.map(function (g) {
          return h('div.pitem', S.gameIcon(g), h('span.pt', h('b', { text: S.gameName(g) }), h('small', { text: S.skillName(S.gameMeta[g].skill) + ' · ≈ ' + S.gameMeta[g].mins + ' min' })), h('span'));
        })),
        h('div.note-box', S.svg(S.icons.info), h('span', { text: T('Your starting point, not a medical test. Each game starts with a short tip, and How to play is always at the top.', 'Ihr Startpunkt, kein medizinischer Test. Jedes Spiel beginnt mit einem kurzen Tipp, die Anleitung ist immer oben.') }))),
      h('button.btn.block', { text: T('Show me around', 'Zeig mir alles'), onclick: function () { st.app.onboarded = true; st.app.tab = 'today'; st.app.tour = 'pending'; onb = 0; S.save(); S.render(); } }))];
  }

  /* ---------------- Today ---------------- */
  function today() {
    var st = S.state, d = ensureDaily(), a = st.answers, sk = streakNow();
    var next = d.games.filter(function (g) { return d.done.indexOf(g) < 0; })[0];
    var allDone = !next;
    var first = !st.history.length;
    var startDay = d.games.join() === S.STARTING_POINT.join() && st.streak.days.length === 0;
    var mins = d.games.reduce(function (s, g) { return s + S.gameMeta[g].mins; }, 0);
    var pd = S.planDay(), act = S.todayAction(), actDone = !!(st.actions && st.actions[S.today()]);
    var head = h('header.app-head',
      h('div.ah-t', h('h1', { style: { fontSize: '1.35rem' }, text: greeting() + ', ' + a.name }), h('small', { text: T('Week ' + pd.week + ' of 12 · Day ' + pd.day, 'Woche ' + pd.week + ' von 12 · Tag ' + pd.day) })),
      h('button.icon-btn', { onclick: function () { openScreen('family'); } }, S.svg(S.icons.family), T('Family', 'Familie')),
      h('button.icon-btn', { onclick: function () { openScreen('settings'); } }, S.svg(S.icons.gear), T('Settings', 'Optionen')));
    var body = h('div.app-body',
      subBanner(),
      sk.broken ? h('div.banner.info', S.svg(S.icons.today), h('span', { text: T('Welcome back! Finish today\'s workout to start a new streak.', 'Schön, dass Sie wieder da sind! Beenden Sie das heutige Training für eine neue Serie.') })) : null,
      S.cloudNudge ? S.cloudNudge(d, sk, first, mins) : null,
      h('div.gcard.ring-card', ring(d.done.length, d.games.length),
        h('div.stack', { style: { gap: '.35rem' } },
          h('h2', { text: allDone ? T('Workout complete!', 'Training geschafft!') : startDay ? T('Your starting point', 'Ihr Startpunkt') : T("Today's training", 'Heutiges Training') }),
          h('span.muted.small', { text: allDone ? T('See you tomorrow. Free play is open.', 'Bis morgen. Das freie Spiel ist offen.') : T('3 games · about ' + mins + ' min', '3 Spiele · etwa ' + mins + ' Min.') }),
          h('span.streak', S.svg(S.icons.flame), T('Streak: ', 'Serie: ') + sk.count + ' ' + (sk.count === 1 ? T('day', 'Tag') : T('days', 'Tage'))),
          h('span.small.muted', { style: { display: 'inline-flex', gap: '.3rem', alignItems: 'center' } }, S.svg(S.icons.snow, 'sr-ic'), T(st.streak.freezes + ' rest day saved', st.streak.freezes + ' Ruhetag gespeichert')))),
      h('div.plist', d.games.map(function (g) {
        var done = d.done.indexOf(g) >= 0;
        return h('button.pitem' + (g === next ? '.next' : ''), { onclick: function () { openGame(g, true); } },
          S.gameIcon(g),
          h('span.pt', h('b', { text: S.gameName(g) }), h('small', { text: S.skillName(S.gameMeta[g].skill) + ' · ≈ ' + S.gameMeta[g].mins + ' min' })),
          done ? h('span.done-ic', { 'aria-label': T('Done', 'Erledigt') }, S.svg(S.icons.check)) : h('span.go', T('Start', 'Start'), S.svg(S.icons.next)));
      })),
      allDone ? null : h('button.btn.block', { text: d.done.length ? T('Continue training', 'Training fortsetzen') : T('Start training', 'Training starten'), onclick: function () { openGame(next, true); } }),
      h('div.gcard.action' + (actDone ? '.done' : ''),
        h('div.act-row', h('span.lv-ic', S.svg(S.leverIcons[act.lever])),
          h('div', h('small.muted', { text: T("Today's small habit · ", 'Kleine Gewohnheit heute · ') + S.leverName(act.lever) }), h('b', { text: act.text }))),
        h('button.btn.sm' + (actDone ? '.soft' : '.ghost'), { 'aria-pressed': String(actDone), onclick: function () {
          st.actions = st.actions || {}; st.actions[S.today()] = !actDone; S.save();
          if (!actDone) S.toast(T('Nice. That counts for today.', 'Schön. Das zählt für heute.'));
          S.render();
        } }, actDone ? S.svg(S.icons.check) : null, actDone ? T('Done today', 'Heute erledigt') : T('Mark as done', 'Als erledigt markieren'))),
      h('div.sec-t', h('span', { text: T('Free play', 'Freies Spiel') }), h('button', { text: T('All games', 'Alle Spiele'), onclick: function () { st.app.tab = 'games'; S.save(); S.render(); } })),
      h('div.tiles', Object.keys(S.gameMeta).filter(function (g) { return d.games.indexOf(g) < 0; }).slice(0, 4).map(tile)));
    return [head, body, tabbar()];
  }
  function tile(g) {
    var m = S.gameMeta[g];
    return h('button.tile', { onclick: function () { openGame(g, false); } }, S.gameIcon(g), h('b', { text: S.gameName(g) }), S.skillChip(m.skill),
      h('span.small.muted', { text: '≈ ' + m.mins + ' min' }));
  }

  /* ---------------- Games tab ---------------- */
  function gamesTab() {
    var quick = Object.keys(S.gameMeta).filter(function (g) { return !S.gameMeta[g].board; });
    var board = Object.keys(S.gameMeta).filter(function (g) { return S.gameMeta[g].board; });
    return [h('header.app-head', h('div.ah-t', h('h1', { style: { fontSize: '1.35rem' }, text: T('All games', 'Alle Spiele') }), h('small', { text: T('Play as much as you like', 'Spielen Sie, so viel Sie möchten') }))),
      h('div.app-body',
        h('div.sec-t', h('span', { text: T('Quick games · 2–5 min', 'Kurze Spiele · 2–5 Min.') })),
        h('div.tiles', quick.map(tile)),
        h('div.sec-t', h('span', { text: T('Board games', 'Brettspiele') })),
        h('div.tiles', board.map(tile)),
        h('p.small.muted', { text: T('Board games take longer, so they live here in Free play and not in your daily workout. New games arrive every two weeks.', 'Brettspiele dauern länger. Deshalb sind sie im freien Spiel und nicht im Tagestraining. Alle zwei Wochen kommen neue Spiele dazu.') })),
      tabbar()];
  }

  /* ---------------- Progress tab ---------------- */
  function progressTab() {
    var st = S.state, sk = streakNow();
    var head = h('header.app-head', h('div.ah-t', h('h1', { style: { fontSize: '1.35rem' }, text: T('Your progress', 'Ihr Fortschritt') }), h('small', { text: T('Results in our games', 'Ergebnisse in unseren Spielen') })));
    if (!st.history.length) {
      return [head, h('div.app-body', h('div.gcard.center', S.mascot('lg'), h('h2', { text: T('Your chart starts with your first game', 'Ihre Kurve beginnt mit dem ersten Spiel') }),
        h('p.muted', { text: T('Your first session sets your starting point. In week 11 you repeat it and see how far you have come.', 'Ihre erste Sitzung legt den Startpunkt fest. In Woche 11 wiederholen Sie ihn und sehen, wie weit Sie gekommen sind.') }),
        h('button.btn.block', { text: T('Go to today\'s workout', 'Zum heutigen Training'), onclick: function () { st.app.tab = 'today'; S.save(); S.render(); } }),
        h('button.btn.block.ghost', { text: T('Prototype: fill 2 weeks of demo data', 'Prototyp: 2 Wochen Demodaten'), onclick: function () { S.fillDemo(); S.render(); } }))), tabbar()];
    }
    // calendar: 4 weeks, Monday first, ending this week
    var t = S.today(), now = new Date(), dow = (now.getDay() + 6) % 7;
    var start = S.addDays(t, -dow - 21);
    var cal = h('div.cal');
    (S.lang() === 'de' ? ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'] : ['M', 'T', 'W', 'T', 'F', 'S', 'S']).forEach(function (w) { cal.appendChild(h('span.wd', { text: w })); });
    for (var i = 0; i < 28; i++) {
      var dk = S.addDays(start, i), on = st.streak.days.indexOf(dk) >= 0, fz = st.streak.frozen.indexOf(dk) >= 0;
      cal.appendChild(h('span.cd' + (on ? '.on' : fz ? '.fz' : '') + (dk === t ? '.today' : ''), { title: dk, text: String(+dk.slice(8)) }));
    }
    var bars = h('div.skbars', SKILLS.map(function (k) {
      var cur = recentAvg(k, 7), base = startScore(k);
      return h('div.skbar',
        h('div.sb-top', S.skillChip(k), h('span', { text: cur == null ? '–' : String(cur) }, base != null && cur != null ? h('small.muted', { text: ' (' + T('start ', 'Start ') + base + ')' }) : null)),
        h('div.track', cur != null ? h('i', { style: { width: cur + '%', background: 'var(--' + SKVAR[k] + ')' } }) : null,
          base != null ? h('span.base', { style: { left: 'calc(' + base + '% - 1px)' } }) : null));
    }));
    // weekly averages (last 6 weeks)
    var pts = [];
    for (var w = 5; w >= 0; w--) {
      var to = S.addDays(t, -w * 7), from = S.addDays(to, -6);
      var xs = st.history.filter(function (r) { return r.d >= from && r.d <= to; }).map(function (r) { return r.score; });
      if (xs.length) pts.push({ w: 5 - w, v: Math.round(xs.reduce(function (a, b) { return a + b; }, 0) / xs.length) });
    }
    var chart = null;
    if (pts.length >= 2) {
      var W = 300, H = 140, x = function (i) { return 30 + i * (W - 50) / 5; }, y = function (v) { return H - 24 - (v - 40) / 60 * (H - 40); };
      var line = pts.map(function (p, i) { return (i ? 'L' : 'M') + x(p.w).toFixed(1) + ' ' + y(p.v).toFixed(1); }).join(' ');
      var grid = [40, 60, 80, 100].map(function (g) { return '<line x1="30" x2="' + (W - 20) + '" y1="' + y(g) + '" y2="' + y(g) + '" stroke="#e3ece7"/><text x="24" y="' + (y(g) + 4) + '" font-size="10" text-anchor="end" fill="#3d5047" font-family="sans-serif">' + g + '</text>'; }).join('');
      var dots = pts.map(function (p, i) { return '<circle cx="' + x(p.w) + '" cy="' + y(p.v) + '" r="' + (i === pts.length - 1 ? 6 : 4) + '" fill="' + (i === pts.length - 1 ? '#f6c945' : '#14765a') + '" stroke="#14765a" stroke-width="2"/>'; }).join('');
      var last = pts[pts.length - 1];
      chart = S.svg('<svg viewBox="0 0 ' + W + ' ' + H + '">' + grid + '<path d="' + line + '" fill="none" stroke="#14765a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' + dots +
        '<text x="' + x(last.w) + '" y="' + (y(last.v) - 12) + '" font-size="12" font-weight="700" text-anchor="middle" fill="#102a20" font-family="sans-serif">' + last.v + '</text>' +
        '<text x="30" y="' + (H - 6) + '" font-size="10" fill="#3d5047" font-family="sans-serif">' + T('6 weeks ago', 'vor 6 Wochen') + '</text>' +
        '<text x="' + (W - 20) + '" y="' + (H - 6) + '" font-size="10" text-anchor="end" fill="#3d5047" font-family="sans-serif">' + T('This week', 'Diese Woche') + '</text></svg>');
    }
    return [head, h('div.app-body',
      h('div.gcard',
        h('div.row', { style: { justifyContent: 'space-between' } }, h('span.streak', { style: { fontSize: '1.3rem' } }, S.svg(S.icons.flame), sk.count + ' ' + T('day streak', 'Tage Serie')),
          h('span.small.muted', { style: { display: 'inline-flex', gap: '.3rem', alignItems: 'center' } }, S.svg(S.icons.snow), T(st.streak.freezes + ' rest day', st.streak.freezes + ' Ruhetag'))),
        cal,
        h('div.legend', h('span', h('i', { style: { background: 'var(--flame)' } }), T('Workout done', 'Training erledigt')), h('span', h('i', { style: { background: 'var(--mem-t)' } }), T('Rest day used', 'Ruhetag genutzt')))),
      h('div.gcard', h('h2', { text: T('Your 4 skills this week', 'Ihre 4 Fähigkeiten diese Woche') }), bars,
        h('div.legend', h('span', h('i', { style: { background: 'var(--navy)' } }), T('Average of the last 7 days', 'Schnitt der letzten 7 Tage')), h('span', h('i', { style: { background: 'var(--ink)', width: '3px', height: '.9rem' } }), T('Your starting point', 'Ihr Startpunkt')))),
      chart ? h('div.gcard', h('h2', { text: T('Average score per week', 'Durchschnitt pro Woche') }), h('div.chart-box', chart)) : null,
      h('div.gcard', h('div.act-row', h('span.lv-ic', S.svg(S.icons.refresh)), h('div', h('b', { text: T('Week 11: repeat your starting point', 'Woche 11: Startpunkt wiederholen') }),
        h('small.muted', { text: T('Same 3 games as on day 1, then your 12-week progress report. ' + Math.max(0, 70 - S.planDay().day) + ' days to go.', 'Dieselben 3 Spiele wie an Tag 1, danach Ihr 12-Wochen-Bericht. Noch ' + Math.max(0, 70 - S.planDay().day) + ' Tage.') })))),
      h('p.small.muted', { text: T('These are your results in our games. They show your practice, not a medical measurement.', 'Das sind Ihre Ergebnisse in unseren Spielen. Sie zeigen Ihr Üben, keine medizinische Messung.') })),
    tabbar()];
  }

  /* ---------------- game host ---------------- */
  function gameScreen() {
    var st = S.state, sc = S.appScreen, id = sc.id, game = S.games[id];
    var coach = h('div.coach', { 'aria-live': 'polite' }, S.mascot(), h('span'));
    coach.hidden = true;
    var tip = function (text) {
      if (!text) { coach.hidden = true; return; }
      coach.hidden = false; coach.lastChild.textContent = text;
      if (st.settings.tts) S.speak(text);
    };
    var area = h('div.g-wrap');
    function howto() {
      S.sheet({ title: T('How to play', 'So geht es') + ': ' + S.gameName(id),
        body: h('ol.howto', game.howto().map(function (s, i) { return h('li', h('b', { text: String(i + 1) }), h('span', { text: s })); })),
        actions: [{ label: T('Read aloud', 'Vorlesen'), kind: 'soft', keep: true, onClick: function () { S.speak(game.howto().join('. ')); } }, { label: T('Got it', 'Verstanden') }] });
    }
    function leave() {
      S.sheet({ title: T('Leave this game?', 'Spiel verlassen?'), body: h('p', { text: T('This round will not be saved.', 'Diese Runde wird nicht gespeichert.') }),
        actions: [{ label: T('Keep playing', 'Weiterspielen') }, { label: T('Leave', 'Verlassen'), kind: 'ghost', onClick: function () { S.appScreen = null; S.render(); } }] });
    }
    var head = backHead(S.gameName(id), leave, h('div.row', { style: { gap: '.25rem' } },
      h('button.icon-btn', { onclick: howto }, S.svg(S.icons.help), T('How to', 'Anleitung')),
      h('button.icon-btn', { onclick: function () { S.speak(game.howto().join('. ')); } }, S.svg(S.icons.sound), T('Read', 'Vorlesen'))));
    var body = h('div.app-body', coach, area);
    S.cleanup = game.mount(area, {
      level: st.levels[id] || 1, lang: S.lang(), T: S.T, first: !st.app.coachDone[id], tip: tip,
      onFinish: function (score, info) {
        var r = S.recordResult(id, score);
        S.appScreen = { name: 'result', id: id, score: Math.round(score), info: info || {}, r: r, fromWorkout: sc.fromWorkout };
        S.render();
        var bodyEl = document.querySelector('.app-body'); if (bodyEl) bodyEl.scrollTop = 0;
      }
    }) || null;
    return [head, body];
  }

  /* ---------------- result ---------------- */
  function result() {
    var st = S.state, sc = S.appScreen, id = sc.id, m = S.gameMeta[id], d = ensureDaily(), sk = streakNow();
    var next = d.games.filter(function (g) { return d.done.indexOf(g) < 0; })[0];
    var base = startScore(m.skill);
    var firstOfSkill = st.history.filter(function (r) { return r.skill === m.skill; }).length === 1 && !(m.skill === 'memory' && st.baseline != null);
    var title = sc.score >= 85 ? T('Excellent!', 'Ausgezeichnet!') : sc.score >= 65 ? T('Well done!', 'Gut gemacht!') : T('Good practice!', 'Gutes Training!');
    var line = sc.info.line || '';
    return [backHead(S.gameName(id)), h('div.app-body',
      h('div.gcard.center', h('span.result-badge', S.svg(S.icons.check)), h('h1', { text: title }), line ? h('p.muted', { text: line }) : null,
        h('div.big-score', { text: String(sc.score) }), h('span.muted.small', { text: T('points out of 100', 'Punkte von 100') }), S.skillChip(m.skill),
        h('div.cmp',
          h('div', h('small', { text: m.skill === 'memory' && st.baseline != null ? T('Quiz starting score', 'Startwert aus dem Quiz') : T('Starting point', 'Startpunkt') }), h('b', { text: firstOfSkill ? T('today', 'heute') : base == null ? '–' : String(base) })),
          h('div', h('small', { text: T('Today', 'Heute') }), h('b', { text: String(sc.score) }))),
        sc.r.levelUp ? h('div.banner.ok', S.svg(S.icons.check), h('span', { text: T('Next time this game gets a little harder.', 'Nächstes Mal wird dieses Spiel etwas schwerer.') })) : null),
      h('div.gcard.ring-card', ring(d.done.length, d.games.length), h('div.stack', { style: { gap: '.35rem' } },
        sc.r.completed ? h('h2', { text: st.streak.days.length === 1 && d.games.join() === S.STARTING_POINT.join() ? T('Your starting point is set', 'Ihr Startpunkt steht') : T('Training complete!', 'Training geschafft!') }) : h('h2', { text: next ? T((d.games.length - d.done.length) + ' more to finish today', 'Noch ' + (d.games.length - d.done.length) + ' für heute') : T('Free play', 'Freies Spiel') }),
        h('span.streak', S.svg(S.icons.flame), T('Streak: ', 'Serie: ') + sk.count + ' ' + (sk.count === 1 ? T('day', 'Tag') : T('days', 'Tage'))),
        sc.r.completed ? h('span.small.muted', { text: T('Your family can see your streak grow.', 'Ihre Familie sieht, wie Ihre Serie wächst.') }) : null)),
      next ? h('button.btn.block', { text: T('Next: ', 'Weiter: ') + S.gameName(next), onclick: function () { openGame(next, true); } })
        : h('button.btn.block', { text: T('Back to Today', 'Zurück zu Heute'), onclick: function () { st.app.tab = 'today'; S.appScreen = null; S.save(); S.render(); } }),
      h('button.btn.block.ghost', { text: T('Play again', 'Nochmal spielen'), onclick: function () { openGame(id, false); } }),
      sc.r.completed ? h('button.btn.block.soft', { text: T('Tell my family', 'Familie Bescheid geben'), onclick: function () { openScreen('family'); } }) : null)];
  }

  /* ---------------- family ---------------- */
  function family() {
    var st = S.state, sk = streakNow(), a = st.answers;
    var fam = [
      { n: 'Anna', r: T('Daughter', 'Tochter'), s: Math.max(sk.count, 5), c: 'var(--mem)', shared: Math.min(sk.count, 5) },
      { n: 'Leo', r: T('Grandson', 'Enkel'), s: 4, c: 'var(--lgc)', shared: 0 }
    ];
    var link = 'sharply.app/join/' + (a.name || 'family').toLowerCase().replace(/[^a-zäöü]/g, '') + '-7Q2';
    var linkEl = h('code', { style: { fontWeight: 700, wordBreak: 'break-all' }, text: link });
    return [backHead(T('Family circle', 'Familienkreis')), h('div.app-body',
      h('div.banner.info', S.svg(S.icons.info), h('span', { text: T('Preview: family access and gift plans come after the first version.', 'Vorschau: Familienzugang und Geschenk-Abos kommen nach der ersten Version.') })),
      h('div.gcard',
        h('span.streak', { style: { fontSize: '1.15rem' } }, S.svg(S.icons.flame), T('You and Anna: ' + Math.min(sk.count, 5) + ' days together', 'Sie und Anna: ' + Math.min(sk.count, 5) + ' Tage gemeinsam')),
        h('p.small.muted', { text: T('A shared streak grows when both of you finish the daily workout.', 'Die gemeinsame Serie wächst, wenn Sie beide das Tagestraining schaffen.') }),
        h('div', fam.map(function (p) {
          return h('div.fam-row', h('span.av', { style: { background: p.c }, text: p.n[0] }),
            h('span', h('b', { text: p.n }), h('small', { text: p.r + ' · ' + T('streak ', 'Serie ') + p.s })),
            h('button.btn.sm.soft', { text: T('Nudge', 'Anstoßen'), onclick: function () { S.toast(T(p.n + ' will get a friendly reminder (prototype)', p.n + ' bekommt eine freundliche Erinnerung (Prototyp)')); } }));
        }))),
      h('div.gcard',
        h('h2', { text: T('Invite family', 'Familie einladen') }),
        h('p', { text: T('Send this link to your children or grandchildren. With the 12-week plan, one family member joins free.', 'Schicken Sie diesen Link an Kinder oder Enkel. Mit dem 12-Wochen-Plan ist ein Familienmitglied kostenlos dabei.') }),
        linkEl,
        h('button.btn.block', { onclick: function () {
          S.copy(link, linkEl).then(function (ok) { S.toast(ok ? T('Link copied', 'Link kopiert') : T('Select the link and copy it', 'Link markieren und kopieren')); });
        } }, S.svg(S.icons.share), T('Copy invite link', 'Einladungslink kopieren'))),
      h('p.small.muted', { text: T('Family sees your streak and can nudge you. They never see your scores unless you share them.', 'Ihre Familie sieht Ihre Serie und kann Sie anstoßen. Ihre Ergebnisse sieht sie nur, wenn Sie sie teilen.') }))];
  }

  /* ---------------- settings ---------------- */
  function settings() {
    var st = S.state, sub = st.sub || {};
    function sw(on, fn, label) { return h('button.switch' + (on ? '.on' : ''), { role: 'switch', 'aria-checked': String(on), 'aria-label': label, onclick: fn }); }
    var sizes = h('div.sizes');
    [0.9, 1, 1.15, 1.3].forEach(function (s, i) {
      sizes.appendChild(h('button' + (st.scale === s ? '.sel' : ''), { 'aria-label': Math.round(s * 100) + '%', style: { fontSize: (0.75 + i * 0.15) + 'rem' }, text: 'A', onclick: function () { st.scale = s; S.applyScale(); S.save(); S.render(); } }));
    });
    var times = ['07:00', '08:00', '09:00', '10:00', '12:00', '14:00', '16:00', '18:00', '19:00', '20:00'];
    var remSel = h('select.select#reminder', { onchange: function (e) { st.settings.reminder = e.target.value; S.save(); S.toast(T('Reminder set for ', 'Erinnerung um ') + e.target.value); } },
      times.map(function (t) { var o = h('option', { value: t, text: t }); if (t === st.settings.reminder) o.selected = true; return o; }));
    var mkSel = h('select.select#market', { onchange: function (e) { st.market = e.target.value; S.save(); S.render(); } },
      [['US', 'United States · English'], ['DE', 'Deutschland · Deutsch']].map(function (o) { var el = h('option', { value: o[0], text: o[1] }); if (o[0] === st.market) el.selected = true; return el; }));
    var statusTxt = {
      active: T('Active', 'Aktiv'), paused: T('Paused', 'Pausiert'), cancelled: T('Cancelled', 'Gekündigt'), past_due: T('Payment failed', 'Zahlung fehlgeschlagen')
    }[sub.status] || '–';
    var statusCls = { active: 'sk-logic', paused: 'sk-attention', cancelled: 'sk-words', past_due: 'sk-words' }[sub.status] || '';
    var renews = sub.renews ? S.fmtDate(new Date(sub.renews + 'T12:00:00')) : '–';

    function cancelFlow() {
      S.sheet({ title: T('Cancel your plan?', 'Plan kündigen?'),
        // Germany (§ 312k BGB): the confirmation step shows no retention offer; the US version may show a pause next to Cancel
        body: h('div.stack', h('p', { text: T('You keep full access until ' + renews + '. After that, no more payments. We email you a confirmation right away.', 'Sie behalten den vollen Zugang bis ' + renews + '. Danach keine weiteren Zahlungen. Die Bestätigung kommt sofort per E-Mail.') }),
          st.market === 'DE' ? null : h('div.note-box', S.svg(S.icons.pause), h('span', { text: T('Going away for a while? You can pause for a month instead and keep your streak.', 'Länger unterwegs? Sie können stattdessen einen Monat pausieren und Ihre Serie behalten.') }))),
        actions: [{ label: T('Keep my plan', 'Plan behalten') }].concat(st.market === 'DE' ? [] : [{ label: T('Pause for 1 month', '1 Monat pausieren'), kind: 'soft', onClick: pause }]).concat([
          { label: T('Yes, cancel', 'Jetzt kündigen'), kind: 'danger', onClick: function () { sub.status = 'cancelled'; S.save(); S.toast(T('Cancelled. Confirmation sent by email. You can play until ' + renews + '.', 'Gekündigt. Bestätigung per E-Mail. Sie können bis ' + renews + ' spielen.')); S.render(); } }]) });
    }
    function pause() {
      var until = new Date(); until.setMonth(until.getMonth() + 1);
      sub.status = 'paused'; sub.pausedUntil = until.getTime(); S.save();
      S.toast(T('Paused until ' + S.fmtDate(until), 'Pausiert bis ' + S.fmtDate(until))); S.render();
    }
    return [backHead(T('Settings', 'Einstellungen')), h('div.app-body',
      h('div.gcard',
        h('h2', { text: T('Reading', 'Lesen') }),
        h('div.set-row', h('span', h('b', { text: T('Text size', 'Textgröße') })), sizes),
        h('div.set-row', h('span', h('b', { text: T('Read tips aloud', 'Tipps vorlesen') }), h('small', { text: T('Tips are read as soon as they appear', 'Tipps werden sofort vorgelesen') })),
          sw(st.settings.tts, function () { st.settings.tts = !st.settings.tts; S.save(); S.render(); }, T('Read tips aloud', 'Tipps vorlesen'))),
        h('div.set-row', h('span', h('b', { text: T('Reading voice', 'Vorlesestimme') }), h('small', { text: T('A calm female voice. Some people hear a lower voice better.', 'Eine ruhige Frauenstimme. Manche hören eine tiefere Stimme besser.') })),
          h('div.lvl', [['female', T('Calm female', 'Ruhig, weiblich')], ['male', T('Lower male', 'Tiefer, männlich')]].map(function (o) {
            var on = (st.settings.voice || 'female') === o[0];
            return h('button' + (on ? '.sel' : ''), { 'aria-pressed': String(on), text: o[1], onclick: function () { st.settings.voice = o[0]; S.save(); S.render(); S.speak(T('This is how I will read to you.', 'So lese ich Ihnen vor.')); } });
          }))),
        h('div.set-row', h('span', h('b', { text: T('Reading speed', 'Lesetempo') }), h('small', { text: T('Slow, with short pauses between sentences', 'Langsam, mit kurzen Pausen zwischen den Sätzen') })),
          h('div.lvl', [['slow', T('Slow', 'Langsam')], ['normal', T('Normal', 'Normal')]].map(function (o) {
            var on = (st.settings.rate || 'slow') === o[0];
            return h('button' + (on ? '.sel' : ''), { 'aria-pressed': String(on), text: o[1], onclick: function () { st.settings.rate = o[0]; S.save(); S.render(); S.speak(T('This is how I will read to you.', 'So lese ich Ihnen vor.')); } });
          }))),
        h('div.set-row', h('span', h('b', { text: T('Sounds', 'Töne') })), sw(st.settings.sound, function () { st.settings.sound = !st.settings.sound; S.save(); S.render(); }, T('Sounds', 'Töne')))),
      h('div.gcard',
        h('h2', { text: T('Reminder', 'Erinnerung') }),
        h('div.set-row', h('label', { for: 'reminder' }, h('b', { text: T('Daily reminder', 'Tägliche Erinnerung') }), h('small', { text: T('By email (prototype)', 'Per E-Mail (Prototyp)') })), remSel),
        h('div.set-row', h('label', { for: 'market' }, h('b', { text: T('Country and language', 'Land und Sprache') })), mkSel)),
      h('div.gcard',
        h('h2', { text: T('Subscription', 'Abo') }),
        h('div.set-row', h('span', h('b', { text: sub.plan ? S.planName(sub.plan) : '–' }), h('small', { text: S.methodName(sub.method || '') })), h('span.skill.' + statusCls, { text: statusTxt })),
        h('div.set-row', h('span', h('b', { text: sub.status === 'cancelled' ? T('Access until', 'Zugang bis') : T('Next payment', 'Nächste Zahlung') }), h('small', { text: renews })),
          h('b.tnum', { text: sub.status === 'cancelled' ? '–' : S.money(sub.price || 0) })),
        sub.status === 'active' ? h('div.stack', { style: { gap: '.6rem' } },
          h('button.btn.block.soft', { onclick: pause }, S.svg(S.icons.pause), T('Pause for 1 month', '1 Monat pausieren')),
          h('button.btn.block.ghost', { text: T('Cancel subscription', 'Abo kündigen'), onclick: cancelFlow })) : null,
        sub.status === 'cancelled' ? h('button.btn.block', { text: T('Restart my plan', 'Plan wieder starten'), onclick: function () { sub.status = 'active'; S.save(); S.render(); } }) : null,
        sub.status === 'paused' ? h('button.btn.block', { text: T('Resume now', 'Jetzt fortsetzen'), onclick: function () { sub.status = 'active'; S.save(); S.render(); } }) : null,
        sub.status === 'past_due' ? h('button.btn.block', { text: T('Update payment method', 'Zahlungsart aktualisieren'), onclick: updatePayment }) : null,
        h('p.small.muted', { text: (function () { var d = sub.plan === 'w12' ? 7 : 3; return T('We email you ' + d + ' days before every charge and send a receipt with a cancel link after it. On your bank statement: SHARPLY.APP', 'Wir schreiben Ihnen ' + d + ' Tage vor jeder Abbuchung und schicken danach eine Quittung mit Kündigungslink. Auf dem Kontoauszug: SHARPLY.APP'); })() })),
      h('div.proto',
        h('b', { text: T('Prototype controls', 'Prototyp-Steuerung') }),
        h('button.btn.sm.ghost', { text: T('Simulate a failed renewal', 'Fehlgeschlagene Verlängerung simulieren'), onclick: function () { sub.status = 'past_due'; S.save(); st.app.tab = 'today'; S.appScreen = null; S.render(); } }),
        h('button.btn.sm.ghost', { text: T('Fill 2 weeks of demo data', '2 Wochen Demodaten'), onclick: function () { S.fillDemo(); S.toast(T('Demo data added', 'Demodaten hinzugefügt')); S.render(); } }),
        h('button.btn.sm.ghost', { text: T('Start over from the ad', 'Neu starten ab der Anzeige'), onclick: S.reset })))];
  }

  /* ---------------- presenter notes (desktop, for the team and jury) ---------------- */
  function noteFor() {
    var st = S.state;
    if (S.appScreen && S.appScreen.name === 'signin') return ['Sign-in without a password', 'The email from the funnel is the account. Normally the "Get the app" link signs the person in by itself (deferred deep link). On a new phone: type the email, get a 6-digit code, done. No password to forget, fewer support tickets, and the paid web subscription is found by email.'];
    if (st.app.tour === 'pending' && st.app.onboarded && !S.appScreen) return ['Cloud guide · first-day tour', 'Older users often give up on an app in the first session because they do not know where to tap. The cloud points at each part of Today, one step at a time, with large text and Read aloud. Skippable, and it can be replayed from the Ask button.'];
    if (!st.app.onboarded) return ['MVP · screen 1 of 5', 'Signed in by link, no password. Welcome by name, a text-size check, then the starting point: 3 short games, about 7 minutes (CJM: first session under 7 minutes).'];
    var sc = S.appScreen;
    if (sc && sc.name === 'game') return ['MVP · screen 3 of 5', 'Starting point, game 1 of 3, with a tip for the first move. How to play and Read aloud are always at the top. Taps only, no countdown.'];
    if (sc && sc.name === 'result') return ['MVP · screen 4 of 5', 'Result of the game; after all 3 games the starting point is set. Later results are compared with it, and in week 11 the starting point is repeated.'];
    if (sc && sc.name === 'family') return ['After MVP', 'Family access and a gift plan come after the MVP (CJM: Referral). Shown here only as a preview.'];
    if (sc && sc.name === 'settings') return ['Payments · case bonus', 'Cancel in two taps (Germany: no retention offer on the confirm step, § 312k BGB), pause as an option, and a failed renewal: soft declines retried on day 3 and 7, 7 days of access, an email with an update link, SEPA offered in Germany.'];
    if (st.app.tab === 'games') return ['Free play', 'No limit: quick games and board games (chess, checkers). Board games are not in the daily workout because a game takes longer than 10 minutes.'];
    if (st.app.tab === 'progress') return ['MVP · screen 5 of 5', 'Progress in 4 skills against the starting point, a streak calendar, and the week-11 re-check that leads into the renewal.'];
    return ['MVP · screen 2 of 5', 'Today: week X of 12, 10-minute training picked by the quiz goal, and one small real-life habit from the 3 levers. Streak with one saved rest day.'];
  }
  S.appNote = noteFor;
  function notesPanel() {
    var n = noteFor();
    return h('aside.notes', h('div.n-card', h('span.n-step', { text: n[0] }), h('p', { text: n[1] })),
      h('div.n-card', h('span.n-step', { text: 'Prototype' }), h('p', { text: 'Market switch, jumps through the funnel and the declined-payment scenario: the Prototype button at the bottom right.' })));
  }

  /* ---------------- app view ---------------- */
  S.views.app = function () {
    var st = S.state;
    if (!st.sub) S.demoProfile();
    ensureDaily();
    var phone = h('div.phone');
    var parts;
    if (S.appScreen && S.appScreen.name === 'signin') parts = S.signinScreen();
    else if (!st.app.onboarded) parts = onboarding();
    else if (S.appScreen) parts = { game: gameScreen, result: result, family: family, settings: settings }[S.appScreen.name]();
    else parts = { today: today, games: gamesTab, progress: progressTab }[st.app.tab || 'today']();
    S.append(phone, parts);
    if (st.app.onboarded && !S.appScreen && S.askFab) phone.appendChild(S.askFab());
    if (st.app.onboarded && !S.appScreen && (st.app.tab || 'today') === 'today' && st.app.tour === 'pending' && S.startTour) S.later(function () { S.startTour(0); }, 500);
    return h('div.stage', phone, notesPanel());
  };
})();
