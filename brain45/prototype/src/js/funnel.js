/* ===== web funnel v7: the first screen repeats the ad the person clicked and asks the first question at once.
   Then a few short questions about everyday memory and focus, a 5-word memory game, email and the plan.
   11 screens, one idea per screen, nothing long to read. Ad angles: main, memory, focus, caregiver (#memory etc.). ===== */
(function () {
  var h = S.h, T = function (en, de) { return S.T(en, de); };
  var A = function () {
    var a = S.state.answers;
    ['goals', 'matters', 'obstacles', 'plays'].forEach(function (k) { if (!Array.isArray(a[k])) a[k] = []; });
    return a;
  };
  var LAST = 10; // the "building your plan" screen
  var L = function (pair) { return T(pair[0], pair[1]); };
  S.reducedMotion = function () { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };

  /* -------- habit levers: shared with the sales page and the app (daily real-life action) -------- */
  S.LEVERS = {
    training: { en: 'Training: 10 minutes a day', de: 'Training: 10 Minuten am Tag',
      den: 'Short games for memory, focus and quick thinking, picked for you.', dde: 'Kurze Spiele für Gedächtnis, Konzentration und schnelles Denken, für Sie ausgewählt.',
      acts: [['Finish today\'s 10-minute training', 'Schließen Sie das heutige 10-Minuten-Training ab']] },
    move: { en: 'Movement', de: 'Bewegung', den: 'A short walk or a few minutes of stretching most days.', dde: 'An den meisten Tagen ein kurzer Spaziergang oder ein paar Minuten Dehnen.',
      acts: [['Take a 15-minute walk today', 'Gehen Sie heute 15 Minuten spazieren'], ['Stretch for 5 minutes after breakfast', 'Dehnen Sie sich 5 Minuten nach dem Frühstück'], ['Take the stairs once today', 'Nehmen Sie heute einmal die Treppe']] },
    social: { en: 'Connection', de: 'Austausch', den: 'One real conversation a day, by phone or in person.', dde: 'Jeden Tag ein echtes Gespräch, am Telefon oder persönlich.',
      acts: [['Call someone you have not spoken to this week', 'Rufen Sie jemanden an, mit dem Sie diese Woche noch nicht gesprochen haben'], ['Share today\'s puzzle with a friend', 'Teilen Sie das heutige Rätsel mit einer Freundin oder einem Freund'], ['Have a coffee with a neighbour or friend', 'Trinken Sie einen Kaffee mit Nachbarn oder Freunden']] },
    sleep: { en: 'Sleep rhythm', de: 'Schlafrhythmus', den: 'A steady bedtime and a calm last half hour without screens.', dde: 'Eine feste Schlafenszeit und eine ruhige letzte halbe Stunde ohne Bildschirm.',
      acts: [['Go to bed at the same time as yesterday', 'Gehen Sie zur gleichen Zeit ins Bett wie gestern'], ['Put the phone away 30 minutes before bed', 'Legen Sie das Handy 30 Minuten vor dem Schlafen weg'], ['Get some daylight before noon', 'Gehen Sie vor Mittag ans Tageslicht']] },
    calm: { en: 'Calm moments', de: 'Ruhepausen', den: 'Two quiet minutes a day to slow down.', dde: 'Zwei ruhige Minuten am Tag zum Durchatmen.',
      acts: [['Two minutes of slow breathing: in for 4, out for 6', 'Zwei Minuten langsam atmen: 4 ein, 6 aus'], ['Five quiet minutes with a cup of tea, no screen', 'Fünf ruhige Minuten mit einer Tasse Tee, ohne Bildschirm'], ['Write down one good thing from today', 'Schreiben Sie eine gute Sache von heute auf']] },
    new: { en: 'Something new', de: 'Etwas Neues', den: 'One small new thing each week keeps days interesting.', dde: 'Jede Woche eine kleine neue Sache macht die Tage interessant.',
      acts: [['Learn five words in a new language', 'Lernen Sie fünf Wörter einer neuen Sprache'], ['Cook a recipe you have never tried', 'Kochen Sie ein Rezept, das Sie noch nie probiert haben'], ['Take a different route on your walk', 'Nehmen Sie auf dem Spaziergang einen anderen Weg']] }
  };
  S.computeLevers = function (a) {
    var need = {
      move: { most: 0, few: 1, rarely: 2 }[a.move],
      social: { daily: 0, weekly: 1, less: 2 }[a.social],
      sleep: { good: 0, restless: 1, short: 2 }[a.sleep],
      calm: { rarely: 0, sometimes: 1, often: 2 }[a.stress],
      new: { week: 0, month: 1, while: 2 }[a.newthing]
    };
    var order = ['move', 'social', 'sleep', 'new', 'calm'];
    var ranked = order.slice().sort(function (x, y) { return (need[y] || 0) - (need[x] || 0) || order.indexOf(x) - order.indexOf(y); });
    return ['training', ranked[0], ranked[1]];
  };
  S.leverName = function (id) { var l = S.LEVERS[id]; return T(l.en, l.de); };


  /* -------- ad angles: each landing repeats the headline, look and promise of one ad -------- */
  var MEM_NOTES = [['Call mom', 'Mama anrufen'], ['Dentist Thu', 'Zahnarzt Do'], ['Where are my keys??', 'Wo sind meine Schlüssel??'],
    ['Pay rent', 'Miete zahlen'], ['Why did I come in here?', 'Warum bin ich hier?'], ['Buy milk', 'Milch kaufen']];
  var CARE_NOTES = [['Dad\'s pills', 'Papas Tabletten'], ['Pay bills', 'Rechnungen'], ['Kids pickup', 'Kinder abholen'],
    ['Pharmacy', 'Apotheke'], ['Work call 9am', 'Call 9 Uhr'], ['Dad\'s dinner', 'Papas Essen']];
  var G = function (skill, goal) { return { skill: skill, goal: goal }; };
  S.ANGLES = {
    main: {
      label: 'Keep your brain in shape', hero: 'sale', tag: ['Holiday brain sale', 'Feiertags-Sale'],
      title: [['Keep your brain ', 'in shape'], ['Halten Sie Ihr Gehirn ', 'in Form']],
      sub: ['Daily brain games for a sharper memory and a clearer head.', 'Tägliche Denkspiele für ein besseres Gedächtnis und einen klaren Kopf.'],
      q: ['What would you like to improve first?', 'Was möchten Sie zuerst verbessern?'],
      opts: [
        { v: 'memory', t: ['Memory: names, lists, details', 'Gedächtnis: Namen, Listen, Details'], g: G('memory', 'names'), ic: 'memory' },
        { v: 'focus', t: ['Focus and concentration', 'Fokus und Konzentration'], g: G('attention', 'focus'), ic: 'attention' },
        { v: 'speed', t: ['Thinking faster', 'Schneller denken'], g: G('logic', 'speed'), ic: 'logic' },
        { v: 'words', t: ['Finding the right word', 'Das richtige Wort finden'], g: G('words', 'names'), ic: 'words' }]
    },
    memory: {
      label: 'Too much on your mind?', hero: 'notes', notes: MEM_NOTES,
      title: [['Too much ', 'on your mind?'], ['Zu viel ', 'im Kopf?']],
      sub: ['Clear your head and remember more, with a few minutes of brain games a day.', 'Kopf frei und mehr behalten, mit ein paar Minuten Denkspielen am Tag.'],
      q: ['What slips your mind most often?', 'Was vergessen Sie am häufigsten?'],
      opts: [
        { v: 'names', t: ['Names and faces', 'Namen und Gesichter'], g: G('memory', 'names'), ic: 'memory' },
        { v: 'things', t: ['Where I put my keys or glasses', 'Wo Schlüssel oder Brille liegen'], g: G('memory', 'names'), ic: 'memory' },
        { v: 'room', t: ['Why I walked into a room', 'Warum ich in einen Raum gegangen bin'], g: G('attention', 'focus'), ic: 'attention' },
        { v: 'todo', t: ['Appointments and to-dos', 'Termine und Erledigungen'], g: G('memory', 'names'), ic: 'memory' },
        { v: 'word', t: ['The word on the tip of my tongue', 'Das Wort, das mir auf der Zunge liegt'], g: G('words', 'names'), ic: 'words' }]
    },
    focus: {
      label: 'Focus mode: on', hero: 'toggle',
      title: [['Focus mode: ', 'on'], ['Fokus-Modus: ', 'an']],
      sub: ['Calm, quick brain games that train your concentration.', 'Ruhige, kurze Denkspiele, die Ihre Konzentration trainieren.'],
      q: ['When is it hardest to stay focused?', 'Wann fällt Konzentration am schwersten?'],
      opts: [
        { v: 'reading', t: ['Reading a book or an article', 'Beim Lesen eines Buchs oder Artikels'], g: G('attention', 'focus'), ic: 'attention' },
        { v: 'talk', t: ['Long conversations or meetings', 'In langen Gesprächen oder Meetings'], g: G('attention', 'focus'), ic: 'attention' },
        { v: 'phone', t: ['When my phone keeps buzzing', 'Wenn das Handy ständig summt'], g: G('attention', 'focus'), ic: 'attention' },
        { v: 'multi', t: ['Doing several things at once', 'Bei mehreren Dingen gleichzeitig'], g: G('logic', 'speed'), ic: 'logic' }]
    },
    caregiver: {
      label: 'You remember everything for everyone', hero: 'notes', notes: CARE_NOTES,
      title: [['You remember everything for everyone. ', 'Except yourself.'], ['Sie denken an alles für alle. ', 'Nur nicht an sich.']],
      sub: ['10 minutes a day for a calmer, sharper mind.', '10 Minuten am Tag für einen ruhigeren, klareren Kopf.'],
      q: ['Who do you keep track of things for?', 'Für wen behalten Sie alles im Blick?'],
      opts: [
        { v: 'parents', t: ['My parents', 'Meine Eltern'], g: G('memory', 'names'), ic: 'family' },
        { v: 'kids', t: ['My kids or grandkids', 'Kinder oder Enkel'], g: G('memory', 'names'), ic: 'family' },
        { v: 'work', t: ['My team at work', 'Mein Team bei der Arbeit'], g: G('attention', 'focus'), ic: 'family' },
        { v: 'all', t: ['All of the above', 'Alle zusammen'], g: G('memory', 'names'), ic: 'family' }]
    }
  };
  S.angle = function () { return S.ANGLES[S.state.ad] ? S.state.ad : 'main'; };
  function angle() { return S.ANGLES[S.angle()]; }

  /* -------- shared pieces -------- */
  function marked(before, mark, after) {
    return [before || '', mark ? h('span.mark', { text: mark }) : '', after || ''];
  }
  /* One progress bar, no sections: fills fast at the start and slower towards the end. */
  function progressFor(step) {
    if (step >= LAST) return 1;
    var x = S.clamp(step / LAST, 0, 1);
    return 0.97 * (1 - Math.pow(1 - x, 1.8));
  }
  function progressBar(step) {
    var target = progressFor(step), from = S.lastProgress == null ? 0 : S.lastProgress;
    var fill = h('i', { style: { width: (from * 100).toFixed(1) + '%' } });
    var bar = h('div.qbar', { role: 'progressbar', 'aria-label': T('Progress', 'Fortschritt'), 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(Math.round(target * 100)) }, fill);
    requestAnimationFrame(function () { requestAnimationFrame(function () { fill.style.width = (target * 100).toFixed(1) + '%'; }); });
    S.lastProgress = target;
    return bar;
  }
  function siteHeader(opts) {
    return h('header.site-head', h('div.site-head-in',
      opts.back ? h('button.icon-btn', { 'aria-label': T('Back', 'Zurück'), onclick: opts.back }, S.svg(S.icons.back))
        : h('span'),
      h('div.brand', S.mascot('plain'), 'Sharply'),
      h('div.head-tools',
        h('button.icon-btn', { 'aria-label': T('Read this screen aloud', 'Bildschirm vorlesen'), onclick: function () { S.speak(S.currentSpeech || ''); } }, S.svg(S.icons.sound)),
        h('button.icon-btn', { 'aria-label': T('Change text size', 'Textgröße ändern'), onclick: cycleScale }, S.svg(S.icons.text))),
      opts.bar ? progressBar(S.state.step) : null));
  }
  function cycleScale() {
    var steps = [1, 1.15, 1.3, 0.9];
    var i = steps.indexOf(S.state.scale);
    S.state.scale = steps[(i + 1) % steps.length];
    S.applyScale(); S.save();
    S.toast(T('Text size: ', 'Textgröße: ') + Math.round(S.state.scale * 100) + '%');
  }
  S.cycleScale = cycleScale;
  /* Every question screen: the cloud asks in a speech bubble, the answers sit below. */
  function page(opts, q, body) {
    var main = [];
    if (q) main.push(h('div.guide', S.mascot(), h('div.bubble', q)));
    main.push(h('div.fbody', [].concat(body).filter(Boolean)));
    return h('div.site', siteHeader(opts), h('main.site-col.enter', main));
  }
  /* leaving a screen: a short fade, then the next one slides in */
  function leave(fn) {
    var m = document.querySelector('main.site-col');
    if (!m || S.reducedMotion()) return fn();
    m.classList.remove('enter'); m.classList.add('out');
    S.later(fn, 170);
  }
  function next() { leave(function () { S.go('funnel', S.state.step + 1); }); }
  function back() { S.go('funnel', Math.max(0, S.state.step - 1)); }
  function stagger(i) { return '--i:' + i; }
  function single(key, value, options, cls, after) {
    var busy = false;
    return h('div.opts' + (cls || ''), options.map(function (o, i) {
      return h('button.opt' + (value === o.v ? '.sel' : ''), {
        style: stagger(i),
        onclick: function (e) {
          if (busy) return; busy = true;
          A()[key] = o.v; if (after) after(o); S.save();
          e.currentTarget.classList.add('sel', 'pop');
          S.later(next, 280);
        }
      }, o.ic ? h('span.opt-ic', o.icStyle ? { style: o.icStyle } : null, S.svg(o.ic)) : null,
        h('span.opt-t', o.t, o.s ? h('small', { text: o.s }) : null),
        h('span.tick', S.svg(S.icons.check)));
    }));
  }
  var skillStyle = function (k) {
    var c = { memory: 'mem', words: 'wrd', logic: 'lgc', attention: 'att' }[k];
    return { background: 'var(--' + c + '-t)', color: 'var(--' + c + ')' };
  };
  function q(text, sub) { return [h('h1', { text: text }), sub ? h('p.q-sub', { text: sub }) : null]; }
  function cont(label, fn) { return h('button.btn.block.cta-in', { text: label || T('Continue', 'Weiter'), onclick: fn || next }); }

  /* -------- hero art for the landing: the same picture idea as the ad -------- */
  function saleNote() {
    return h('span.sale-note', h('b', { text: '−50%' }), h('small', { text: T('holiday price', 'Feiertagspreis') }));
  }
  function heroArt(an) {
    var m = S.mascot('hero-m');
    if (an.hero === 'notes') {
      var pos = [[0, 4, -8], [63, 0, 6], [0, 56, 5], [67, 36, -7], [31, -5, -2], [17, 82, 4]];
      return h('div.hero.notes-hero', an.notes.map(function (n, i) {
        return h('span.snote.c' + (i % 3), { style: 'left:' + pos[i][0] + '%;top:' + pos[i][1] + '%;--r:' + pos[i][2] + 'deg;--i:' + i, text: L(n) });
      }), m, saleNote());
    }
    if (an.hero === 'toggle') {
      var sw = h('span.sw', { 'aria-hidden': 'true' }, h('i'));
      S.later(function () { sw.classList.add('on'); }, S.reducedMotion() ? 0 : 650);
      return h('div.hero.toggle-hero', m, h('div.fswitch', h('span', { text: T('Focus mode', 'Fokus-Modus') }), sw), saleNote());
    }
    return h('div.hero.sale-hero', h('span.ribbon', { text: L(an.tag) }), m, saleNote());
  }

  /* -------- word pools for the memory game -------- */
  var POOL = {
    en: ['Apple', 'Garden', 'Doctor', 'River', 'Blanket', 'Candle', 'Pencil', 'Window', 'Orange', 'Button', 'Ticket', 'Bridge'],
    de: ['Apfel', 'Garten', 'Arzt', 'Fluss', 'Decke', 'Kerze', 'Bleistift', 'Fenster', 'Orange', 'Knopf', 'Fahrkarte', 'Brücke']
  };
  var test = null; // { targets:[], options:[], picked:[] } (kept in memory for this run)
  function ensureTest() {
    if (test && test.lang === S.lang()) return test;
    var pool = S.shuffle(POOL[S.lang()]);
    test = { lang: S.lang(), targets: pool.slice(0, 5), options: S.shuffle(pool.slice(0, 10)), picked: [] };
    return test;
  }

  /* -------- screens -------- */
  var screens = [];

  // 0 landing = the ad + the first question (no "start the quiz" step)
  screens.push(function () {
    var an = angle(), a = A();
    var title = L(an.title);
    S.currentSpeech = title.join('') + ' ' + L(an.sub) + ' ' + L(an.q);
    S.lastProgress = 0;
    return h('div.site', siteHeader({}), h('main.site-col.enter.landing',
      heroArt(an),
      h('h1.l-title', marked(title[0], title[1], '')),
      h('p.l-sub', { text: L(an.sub) }),
      h('div.fbody',
        h('h2.l-q', { text: L(an.q) }),
        single('first', a.first, an.opts.map(function (o) {
          return { v: o.v, t: L(o.t), ic: o.ic === 'family' ? S.icons.family : S.skillIcons[o.ic], icStyle: o.ic === 'family' ? null : skillStyle(o.ic), g: o.g };
        }), '', function (o) { a.goals = [o.g.skill]; a.goal = o.g.goal; }),
        h('p.disclose', { text: T('A few taps to your personal plan. The plan is a paid subscription that renews automatically; the holiday price is 50% off the first period. Results are game scores, not a medical test.',
          'Mit ein paar Tipps zu Ihrem persönlichen Plan. Der Plan ist ein kostenpflichtiges Abo mit automatischer Verlängerung; zum Feiertagspreis zahlen Sie im ersten Zeitraum 50 % weniger. Ergebnisse sind Spielwerte, kein medizinischer Test.') }),
        h('p.disclose', { text: T('By continuing you agree to our Terms of Use and Privacy Policy.', 'Mit dem Fortfahren stimmen Sie unseren Nutzungsbedingungen und der Datenschutzerklärung zu.') }))));
  });

  // 1 how often
  screens.push(function () {
    var ad = S.angle();
    var text = ad === 'focus' ? T('How often do you lose your train of thought?', 'Wie oft verlieren Sie den Faden?')
      : ad === 'caregiver' ? T('And how often do your own things slip through?', 'Und wie oft gehen Ihre eigenen Dinge unter?')
        : T('How often does something slip your mind?', 'Wie oft vergessen Sie etwas?');
    S.currentSpeech = text;
    return page({ back: back, bar: true }, q(text), single('often', A().often, [
      { v: 'rarely', t: T('Rarely', 'Selten') }, { v: 'week', t: T('A few times a week', 'Ein paar Mal pro Woche') },
      { v: 'daily', t: T('Almost every day', 'Fast jeden Tag') }, { v: 'many', t: T('Several times a day', 'Mehrmals am Tag') }]));
  });

  // 2 how it feels (the pain, in plain words)
  screens.push(function () {
    S.currentSpeech = T('How does that make you feel?', 'Wie fühlt sich das an?');
    return page({ back: back, bar: true }, q(T('How does that make you feel?', 'Wie fühlt sich das an?')), single('feel', A().feel, [
      { v: 'annoyed', t: T('Annoyed with myself', 'Ich ärgere mich über mich') },
      { v: 'overloaded', t: T('Tired and overloaded', 'Müde und überlastet') },
      { v: 'unsure', t: T('Less sure of myself', 'Weniger sicher') },
      { v: 'fine', t: T('It does not bother me much', 'Es stört mich kaum') }]));
  });

  // 3 reassurance: the notes fly off, the cloud is clear again
  screens.push(function () {
    var fine = A().feel === 'fine';
    var title = fine ? T('Great. Let\'s keep it that way.', 'Prima. Dann halten wir es so.') : T('It\'s not you. Your head is just full.', 'Es liegt nicht an Ihnen. Ihr Kopf ist einfach voll.');
    var line = T('A few minutes of brain games a day help you clear your head and keep memory and focus in shape.',
      'Ein paar Minuten Denkspiele am Tag helfen, den Kopf freizubekommen und Gedächtnis und Konzentration in Form zu halten.');
    S.currentSpeech = title + ' ' + line;
    var notes = (S.angle() === 'caregiver' ? CARE_NOTES : MEM_NOTES).slice(0, 5);
    var pos = [[4, 10], [66, 4], [0, 60], [72, 58], [36, -2]];
    var art = h('div.hero.clear-hero', notes.map(function (n, i) {
      return h('span.snote.fly.c' + (i % 3), { style: 'left:' + pos[i][0] + '%;top:' + pos[i][1] + '%;--i:' + i + ';--dx:' + (pos[i][0] < 40 ? -1 : 1), text: L(n) });
    }), S.mascot('hero-m'));
    return page({ back: back, bar: true }, null, [art,
      h('h1.center', { text: title }),
      h('p.lead.big', { text: line }),
      cont()]);
  });

  // 4 age
  screens.push(function () {
    S.currentSpeech = T('How old are you?', 'Wie alt sind Sie?');
    return page({ back: back, bar: true }, q(T('How old are you?', 'Wie alt sind Sie?'), T('We set a comfortable starting level for you', 'Wir wählen ein angenehmes Startniveau für Sie')),
      single('age', A().age, [{ v: '18-34', t: '18–34' }, { v: '35-44', t: '35–44' }, { v: '45-54', t: '45–54' },
        { v: '55-64', t: '55–64' }, { v: '65-74', t: '65–74' }, { v: '75+', t: '75+' }], '.grid2'));
  });

  // 5 minutes a day
  screens.push(function () {
    S.currentSpeech = T('How much time can you give each day?', 'Wie viel Zeit haben Sie pro Tag?');
    return page({ back: back, bar: true }, q(T('How much time can you give each day?', 'Wie viel Zeit haben Sie pro Tag?')),
      single('minutes', A().minutes, [
        { v: 5, t: T('5 minutes', '5 Minuten'), s: T('A quick start', 'Ein schneller Einstieg'), ic: S.icons.clock },
        { v: 10, t: T('10 minutes', '10 Minuten'), s: T('Recommended', 'Empfohlen'), ic: S.icons.clock },
        { v: 15, t: T('15 minutes', '15 Minuten'), s: T('For puzzle lovers', 'Für Rätselfans'), ic: S.icons.clock }]));
  });

  // 6 memory game: show 5 words
  screens.push(function () {
    test = null;
    var t = ensureTest();
    S.currentSpeech = T('Quick game. Remember these five words. ', 'Kurzes Spiel. Merken Sie sich diese fünf Wörter. ') + t.targets.join(', ');
    var total = 15, left = total;
    var bar = h('i', { style: { width: '100%' } });
    var lbl = h('span.small.muted.tnum', { text: left + ' s' });
    S.every(function () {
      left -= 1;
      bar.style.width = Math.max(0, left / total * 100) + '%';
      lbl.textContent = Math.max(0, left) + ' s';
      if (left === 0) next();
    }, 1000);
    return page({ back: back, bar: true }, q(T('Quick game: remember these 5 words', 'Kurzes Spiel: Merken Sie sich diese 5 Wörter')), [
      h('div.words5', t.targets.map(function (w, i) { return h('div.word-card', { style: stagger(i), text: w }); })),
      h('div.row', { style: { gap: '.6rem' } }, h('div.bar.timer', { style: { flex: '1' } }, bar), lbl),
      cont(T("I've got them", 'Ich habe sie mir gemerkt')),
      h('p.disclose', { text: T('Just a game to find your starting point, not a medical test.', 'Nur ein Spiel für Ihren Startpunkt, kein medizinischer Test.') })]);
  });

  // 7 recall
  screens.push(function () {
    var t = ensureTest();
    S.currentSpeech = T('Which five words did you see? Tap them.', 'Welche fünf Wörter haben Sie gesehen? Tippen Sie sie an.');
    var count = h('span.tnum', { text: t.picked.length + ' / 5' });
    var chips = h('div.chips');
    var go = h('button.btn.block', { text: T('Check my answers', 'Antworten prüfen'), onclick: function () {
      var hits = t.picked.filter(function (w) { return t.targets.indexOf(w) >= 0; }).length;
      var wrong = t.picked.length - hits;
      S.state.baseline = Math.round(S.clamp((hits - wrong * 0.5) / 5, 0, 1) * 100);
      t.hits = hits;
      S.save(); next();
    } });
    function draw() {
      chips.innerHTML = '';
      t.options.forEach(function (w, i) {
        var on = t.picked.indexOf(w) >= 0;
        chips.appendChild(h('button.chip-btn' + (on ? '.sel' : '') + (draw.done ? '' : '.in'), { style: stagger(i), 'aria-pressed': String(on), text: w, onclick: function () {
          var j = t.picked.indexOf(w);
          if (j >= 0) t.picked.splice(j, 1); else if (t.picked.length < 5) t.picked.push(w);
          count.textContent = t.picked.length + ' / 5'; go.disabled = t.picked.length === 0; draw();
        } }));
      });
      draw.done = true;
    }
    draw.done = false; draw(); go.disabled = t.picked.length === 0;
    return page({ bar: true }, q(T('Which 5 words did you see?', 'Welche 5 Wörter haben Sie gesehen?')), [
      h('p.lead', T('Selected: ', 'Gewählt: '), count), chips, go]);
  });

  // 8 result: the starting score
  screens.push(function () {
    var t = ensureTest();
    var score = S.state.baseline || 0;
    S.currentSpeech = T('You remembered ' + (t.hits || 0) + ' of 5 words. Your starting score is ' + score + '.', 'Sie haben ' + (t.hits || 0) + ' von 5 Wörtern behalten. Ihr Startwert ist ' + score + '.');
    var C = Math.PI * 52;
    var gauge = S.svg('<svg viewBox="0 0 140 84"><path d="M18 72a52 52 0 0 1 104 0" fill="none" stroke="#dcf2e8" stroke-width="14" stroke-linecap="round"/>' +
      '<path class="g-arc" d="M18 72a52 52 0 0 1 104 0" fill="none" stroke="#14765a" stroke-width="14" stroke-linecap="round" stroke-dasharray="0 999"/>' +
      '<text class="g-num" x="70" y="66" text-anchor="middle" font-family="Public Sans, sans-serif" font-weight="700" font-size="30" fill="#102a20">0</text></svg>');
    var arc = gauge.querySelector('.g-arc'), num = gauge.querySelector('.g-num');
    var t0 = null, dur = S.reducedMotion() ? 1 : 1100;
    function frame(ts) {
      if (!document.body.contains(gauge) && t0 != null) return;
      if (t0 == null) t0 = ts;
      var k = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      arc.setAttribute('stroke-dasharray', (C * score / 100 * e).toFixed(1) + ' 999');
      num.textContent = String(Math.round(score * e));
      if (k < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    var review = h('div.chips', t.options.map(function (w) {
      var tgt = t.targets.indexOf(w) >= 0, pk = t.picked.indexOf(w) >= 0;
      if (!tgt && !pk) return null;
      return h('span.chip-btn' + (tgt && pk ? '.hit' : pk ? '.miss' : '.lost'), { text: w });
    }));
    return page({ bar: true }, q(T('You remembered ' + (t.hits || 0) + ' of 5 words', 'Sie haben ' + (t.hits || 0) + ' von 5 Wörtern behalten')), [
      h('div.gauge', gauge),
      h('p.center.small.muted', { text: T('Your starting score', 'Ihr Startwert') }),
      review,
      h('p.lead', { text: T('This is your starting point. In the app you will see how it changes as you practise.', 'Das ist Ihr Startpunkt. In der App sehen Sie, wie er sich mit dem Üben verändert.') }),
      cont()]);
  });

  // 9 email = the account (no password)
  screens.push(function () {
    S.currentSpeech = T('Where should we send your plan?', 'Wohin sollen wir Ihren Plan schicken?');
    var err = h('p.err', { role: 'alert' });
    var hint = h('button.typo', { type: 'button', hidden: true });
    var inp = h('input.input#email', { type: 'email', autocomplete: 'email', inputmode: 'email', placeholder: T('name@example.com', 'name@beispiel.de'), value: A().email || '' });
    // catch common typos before they lock someone out of the app (gmial.com → gmail.com)
    var FIX = { 'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gmail.co': 'gmail.com', 'gamil.com': 'gmail.com', 'hotmial.com': 'hotmail.com', 'yaho.com': 'yahoo.com', 'yahoo.co': 'yahoo.com', 'outlok.com': 'outlook.com', 'gmx.ed': 'gmx.de', 'web.ed': 'web.de', 'icloud.co': 'icloud.com' };
    function check() {
      var v = inp.value.trim(), dom = v.split('@')[1] || '';
      if (FIX[dom.toLowerCase()]) {
        var fixed = v.split('@')[0] + '@' + FIX[dom.toLowerCase()];
        hint.hidden = false; hint.textContent = T('Did you mean ', 'Meinten Sie ') + fixed + '?';
        hint.onclick = function () { inp.value = fixed; hint.hidden = true; };
      } else hint.hidden = true;
    }
    inp.addEventListener('input', check);
    var form = h('form.stack', { novalidate: true, onsubmit: function (e) {
      e.preventDefault();
      var v = inp.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { err.textContent = T('Please check your email address, for example name@example.com', 'Bitte prüfen Sie Ihre E-Mail-Adresse, zum Beispiel name@beispiel.de'); inp.focus(); return; }
      A().email = v; S.save(); next();
    } },
    h('div.field', h('label', { for: 'email', text: T('Your email', 'Ihre E-Mail') }), inp, hint, err),
    h('div.note-box', S.svg(S.icons.lock), h('span', h('b', { text: T('This is also your login. ', 'Das ist auch Ihr Login. ') }),
      T('No password to remember: the app signs you in with a link or a code we email you.', 'Kein Passwort nötig: Die App meldet Sie per Link oder per Code aus einer E-Mail an.'))),
    h('button.btn.block', { type: 'submit', text: T('Continue', 'Weiter') }),
    h('p.disclose', { text: T('We never sell or share your email.', 'Wir verkaufen oder teilen Ihre E-Mail nie.') }));
    return page({ back: back, bar: true }, q(T('Where should we send your plan?', 'Wohin sollen wir Ihren Plan schicken?')), form);
  });

  // 10 building the plan (a short wait with a ring that fills)
  screens.push(function () {
    S.currentSpeech = T('Building your plan.', 'Ihr Plan wird erstellt.');
    var a = A();
    var goals = (a.goals.length ? a.goals : ['memory']).map(S.skillName).join(', ');
    var items = [
      T('Picking games for: ', 'Spiele auswählen für: ') + goals,
      T('Setting a gentle starting level', 'Sanftes Startniveau einstellen'),
      T(a.minutes + ' minutes a day', a.minutes + ' Minuten am Tag')
    ];
    var list = h('ul.build-list', items.map(function (t) { return h('li', h('span.dot'), h('span', { text: t })); }));
    var C = 2 * Math.PI * 44;
    var ring = S.svg('<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="none" stroke="#dcf2e8" stroke-width="9"/>' +
      '<circle class="r-arc" cx="50" cy="50" r="44" fill="none" stroke="#14765a" stroke-width="9" stroke-linecap="round" stroke-dasharray="0 999" transform="rotate(-90 50 50)"/>' +
      '<text class="r-num" x="50" y="58" text-anchor="middle" font-family="Public Sans, sans-serif" font-weight="700" font-size="22" fill="#102a20">0%</text></svg>', 'build-ring');
    var arc = ring.querySelector('.r-arc'), num = ring.querySelector('.r-num');
    var pct = 0, done = 0;
    S.every(function () {
      pct = Math.min(100, pct + (pct < 70 ? 3 : 2));
      arc.setAttribute('stroke-dasharray', (C * pct / 100).toFixed(1) + ' 999');
      num.textContent = pct + '%';
      var should = Math.min(items.length, Math.floor(pct / (100 / items.length) + 0.01));
      while (done < should) { var li = list.children[done]; li.classList.add('done'); li.firstChild.appendChild(S.svg(S.icons.check)); done++; }
      if (pct >= 100) {
        S.clearTimers();
        if (!S.state.levers) S.state.levers = S.computeLevers(a);
        S.later(function () { leave(function () { S.go('sales'); }); }, 450);
      }
    }, S.reducedMotion() ? 20 : 70);
    return page({ bar: true }, q(T('Building your plan…', 'Ihr Plan wird erstellt …')), [ring, list]);
  });

  S.funnelScreens = screens;
  S.views.funnel = function () {
    var i = S.clamp(S.state.step || 0, 0, screens.length - 1);
    S.state.step = i;
    return screens[i]();
  };
  S.siteHeader = siteHeader;
  S.marked = marked;
  S.funnelLeave = leave;
})();
