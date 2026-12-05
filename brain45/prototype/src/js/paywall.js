/* ===== paywall v7: "your ideal plan" in one card, real app screenshots, the holiday code HOLIDAY50 (−50% on the
   first period) with an honest 15-minute timer, then checkout (decline reasons) and the hand-off to the app.
   2 plans: 1 month promoted and preselected, 12 weeks cheaper per week. Renewal price always shown next to the
   discounted one. FAQ is hidden behind one "Questions?" link. Rules behind it: payments-rules.md. ===== */
(function () {
  var h = S.h, T = function (en, de) { return S.T(en, de); };

  var PLAN = {
    m1: { weeks: 365.25 / 12 / 7, remind: 7, en: '1-month plan', de: '1-Monats-Plan', per: { en: '1 month', de: '1 Monat' }, every: { en: 'every month', de: 'monatlich' }, first: { en: 'first month', de: 'erster Monat' } },
    w12: { weeks: 12, remind: 7, en: '12-week plan', de: '12-Wochen-Plan', per: { en: '12 weeks', de: '12 Wochen' }, every: { en: 'every 12 weeks', de: 'alle 12 Wochen' }, first: { en: 'first 12 weeks', de: 'erste 12 Wochen' } }
  };
  var ORDER = ['m1', 'w12'];
  S.PLAN = PLAN;
  S.planName = function (id) { return PLAN[id] ? T(PLAN[id].en, PLAN[id].de) : '–'; };
  S.planPer = function (id) { return T(PLAN[id].per.en, PLAN[id].per.de); };

  /* ---- the holiday code: −50% on the first period, held for 15 minutes ----
     The timer is real: when it runs out the discount is gone for this visit and the page says so.
     A countdown that restarts or never ends would be a "false limited offer" (EU UCPD Annex I No. 7, FTC). */
  var OFFER_MIN = 15;
  S.PROMO = 'HOLIDAY50';
  S.offerLeft = function () { var e = S.state.offerEnds; return e ? Math.max(0, e - Date.now()) : OFFER_MIN * 60000; };
  S.offerOn = function () { return S.offerLeft() > 0; };
  S.startOffer = function () { if (!S.state.offerEnds) { S.state.offerEnds = Date.now() + OFFER_MIN * 60000; S.save(); } };
  S.priceFull = function (id) { return S.prices[S.state.market][id][1]; };
  S.priceToday = function (id) { var p = S.prices[S.state.market][id]; return S.offerOn() ? p[0] : p[1]; };
  function fmtLeft(ms) {
    var sec = Math.ceil(ms / 1000), m = Math.floor(sec / 60), r = sec % 60;
    return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
  }
  /* red bar on top of the paywall and the checkout */
  S.offerBar = function () {
    if (!S.offerOn()) {
      return h('div.offer-bar.ended', { role: 'status' }, S.svg(S.icons.clock),
        h('span', { text: T('The holiday code has expired. The regular price applies.', 'Der Feiertagscode ist abgelaufen. Es gilt der reguläre Preis.') }));
    }
    var t = h('b.ob-t.tnum', { text: fmtLeft(S.offerLeft()) });
    S.every(function () {
      var l = S.offerLeft();
      t.textContent = fmtLeft(l);
      if (l <= 0) S.render();
    }, 1000);
    return h('div.offer-bar', { role: 'status' },
      h('div.ob-l', h('span.ob-code', S.svg(S.icons.tag), S.PROMO, h('i', { text: '−50%' })),
        h('small', { text: T('Holiday price reserved for you', 'Feiertagspreis für Sie reserviert') })), t);
  };

  function perWeek(id) { return S.money(S.priceFull(id) / PLAN[id].weeks); }
  function termsText(id) {
    var full = S.money(S.priceFull(id)), today = S.money(S.priceToday(id)), d = PLAN[id].remind, on = S.offerOn();
    if (id === 'm1') return on
      ? T('Today you pay ' + today + ' for the first month (holiday code −50%). Then ' + full + ' every month until you cancel. We email you ' + d + ' days before each charge. Cancel anytime in 2 taps.',
        'Heute zahlen Sie ' + today + ' für den ersten Monat (Feiertagscode −50 %). Danach ' + full + ' monatlich, bis Sie kündigen. Wir erinnern Sie ' + d + ' Tage vor jeder Abbuchung. Jederzeit kündbar.')
      : T('Today you pay ' + full + '. Your plan renews every month at ' + full + ' until you cancel. We email you ' + d + ' days before each charge. Cancel anytime in 2 taps.',
        'Heute zahlen Sie ' + full + '. Ihr Abo verlängert sich monatlich um ' + full + ', bis Sie kündigen. Wir erinnern Sie ' + d + ' Tage vor jeder Abbuchung. Jederzeit kündbar.');
    // Germany, § 309 Nr. 9 BGB: after the first term the contract runs on and can be cancelled at any time (max. one month notice)
    return T('Today you pay ' + today + ' for the first 12 weeks' + (on ? ' (holiday code −50%)' : '') + '. Then ' + full + ' every 12 weeks until you cancel. We email you ' + d + ' days before each charge. Cancel anytime in 2 taps.',
      'Heute zahlen Sie ' + today + ' für die ersten 12 Wochen' + (on ? ' (Feiertagscode −50 %)' : '') + '. Danach läuft Ihr Abo zu ' + full + ' alle 12 Wochen weiter und ist jederzeit mit höchstens einem Monat Frist kündbar; zu viel Bezahltes erstatten wir anteilig. Wir erinnern Sie ' + d + ' Tage vor jeder Abbuchung.');
  }
  var PLAN_TITLE = { memory: ['Your memory plan', 'Ihr Gedächtnis-Plan'], attention: ['Your focus plan', 'Ihr Fokus-Plan'],
    logic: ['Your quick-thinking plan', 'Ihr Plan für schnelles Denken'], words: ['Your word-finding plan', 'Ihr Wortfindungs-Plan'] };
  var GOAL_LINE = { memory: ['Remember names, lists and details', 'Namen, Listen und Details behalten'], attention: ['Stay focused for longer', 'Länger konzentriert bleiben'],
    logic: ['Think and react faster', 'Schneller denken und reagieren'], words: ['Find the right word faster', 'Schneller das richtige Wort finden'] };

  /* real screenshots of the app (src/js/shots.js, made by tools/shots.js) so people see what they pay for */
  var SHOT_ORDER = [['today', ['Your 10 minutes', 'Ihre 10 Minuten']], ['sudoku', ['Sudoku', 'Sudoku']], ['pairs', ['Memory pairs', 'Paare finden']],
    ['crossword', ['Mini crossword', 'Mini-Kreuzworträtsel']], ['chess', ['Chess', 'Schach']], ['progress', ['Your progress', 'Ihr Fortschritt']]];
  function shots() {
    var lib = (S.SHOTS || {})[S.lang()] || (S.SHOTS || {}).en || {};
    var items = SHOT_ORDER.filter(function (x) { return lib[x[0]]; });
    if (!items.length) return null;
    var track = h('div.shots-track', items.map(function (x, i) {
      return h('figure.shot', { style: '--i:' + i }, h('img', { src: lib[x[0]], alt: T('Screenshot: ', 'Bildschirmfoto: ') + S.T(x[1][0], x[1][1]), loading: 'lazy', width: '390', height: '760' }),
        h('figcaption', { text: S.T(x[1][0], x[1][1]) }));
    }));
    return h('section.shots', { 'aria-label': T('What is inside the app', 'Das steckt in der App') },
      h('h2', { text: T('What you get in the app', 'Das bekommen Sie in der App') }),
      h('p.small.muted', { text: T('Real screens. Swipe to see more.', 'Echte Bildschirme. Wischen für mehr.') }),
      track);
  }

  function faqSheet() {
    var qs = [
      [T('Do I need a password?', 'Brauche ich ein Passwort?'), T('No. Your email is your account. The app signs you in with a link, or with a 6-digit code we email you.', 'Nein. Ihre E-Mail ist Ihr Konto. Die App meldet Sie per Link an oder mit einem 6-stelligen Code, den wir Ihnen mailen.')],
      [T('Is the 50% off real?', 'Sind die 50 % echt?'), T('Yes. The code HOLIDAY50 halves your first payment. After that the regular price applies, and we email you before every charge.', 'Ja. Der Code HOLIDAY50 halbiert Ihre erste Zahlung. Danach gilt der reguläre Preis, und wir erinnern Sie vor jeder Abbuchung.')],
      [T('How do I cancel?', 'Wie kündige ich?'), T('Settings → Subscription → Cancel. Two taps, in the app or on the web. You keep access until the paid period ends.', 'Einstellungen → Abo → Kündigen. Zwei Tipps, in der App oder im Web. Der Zugang bleibt bis zum Ende des bezahlten Zeitraums.')],
      [T('Is it hard to use?', 'Ist es schwer zu bedienen?'), T('No. A friendly guide shows you around on the first day, every game starts with a short tip, and the text can be made bigger at any time.', 'Nein. Am ersten Tag zeigt Ihnen ein freundlicher Begleiter alles, jedes Spiel beginnt mit einem kurzen Tipp, und die Schrift lässt sich jederzeit vergrößern.')],
      [T('Is this a medical product?', 'Ist das ein Medizinprodukt?'), T('No. Sharply is a wellness app with daily brain games. Your scores show how you do in our games.', 'Nein. Sharply ist eine Wellness-App mit täglichen Denkspielen. Ihre Werte zeigen Ihre Leistung in unseren Spielen.')]
    ];
    S.sheet({ title: T('Questions', 'Fragen'), body: h('div.faq', qs.map(function (q) { return h('details', h('summary', { text: q[0] }), h('p', { text: q[1] })); })) });
  }

  /* ---------------- paywall ---------------- */
  S.views.sales = function () {
    var st = S.state, a = st.answers;
    if (!PLAN[st.plan]) st.plan = 'm1';
    S.startOffer();
    var on = S.offerOn();
    var skill = (a.goals && a.goals[0]) || 'memory';
    var title = PLAN_TITLE[skill] || PLAN_TITLE.memory;
    S.currentSpeech = T('Your ideal plan is ready. ', 'Ihr idealer Plan ist fertig. ') + S.T(title[0], title[1]) + '. ' +
      (on ? T('Your holiday code for 50 percent off is reserved for 15 minutes.', 'Ihr Feiertagscode für 50 Prozent ist 15 Minuten reserviert.') : '');

    var plansWrap = h('div.plans', { role: 'radiogroup', 'aria-label': T('Choose your plan', 'Plan wählen') });
    var termsEl = h('p.terms');
    var ctaLabel = function () { return on ? T('Get my plan −50%', 'Plan holen −50 %') : T('Get my plan', 'Meinen Plan holen'); };
    function drawPlans() {
      plansWrap.innerHTML = '';
      ORDER.forEach(function (id) {
        var sel = st.plan === id, full = S.priceFull(id), today = S.priceToday(id);
        plansWrap.appendChild(h('button.plan' + (sel ? '.sel' : ''), {
          role: 'radio', 'aria-checked': String(sel),
          onclick: function () { st.plan = id; S.save(); drawPlans(); termsEl.textContent = termsText(st.plan); }
        }, id === 'm1' ? h('span.flag', { text: T('Most popular', 'Am beliebtesten') }) : null,
        h('span.radio', sel ? S.svg(S.icons.check) : null),
        h('span.pl-t', h('span.pn', { text: S.planPer(id) }), h('small.then', { text: on
          ? T('then ' + S.money(full) + ' ' + PLAN[id].every.en, 'danach ' + S.money(full) + ' ' + PLAN[id].every.de)
          : id === 'm1' ? T('≈ ' + perWeek(id) + ' a week', '≈ ' + perWeek(id) + ' pro Woche') : T('≈ ' + perWeek(id) + ' a week · best value', '≈ ' + perWeek(id) + ' pro Woche · günstigster') })),
        h('span.pprice', on ? h('s', { text: S.money(full) }) : null, h('b', { text: S.money(today) }),
          h('small', { text: on ? T(PLAN[id].first.en, PLAN[id].first.de) : T(PLAN[id].every.en, PLAN[id].every.de) }))));
      });
    }
    drawPlans(); termsEl.textContent = termsText(st.plan);
    function toCheckout() { st.pay.attempts = 0; st.pay.consent = false; S.go('checkout'); }
    var C = Math.PI * 2 * 15;

    return h('div.site.paywall',
      S.offerBar(),
      h('main.site-col.enter',
        h('div.guide', S.mascot(), h('div.bubble',
          h('p.eyebrow', { text: a.name ? T(a.name + ', your ideal plan is ready', a.name + ', Ihr idealer Plan ist fertig') : T('Your ideal plan is ready', 'Ihr idealer Plan ist fertig') }),
          h('h1', { text: S.T(title[0], title[1]) }))),
        h('div.fcard.plan-card',
          h('div.pc-row', h('span.pc-ic', { style: { background: 'var(--' + { memory: 'mem', words: 'wrd', logic: 'lgc', attention: 'att' }[skill] + '-t)', color: 'var(--' + { memory: 'mem', words: 'wrd', logic: 'lgc', attention: 'att' }[skill] + ')' } }, S.svg(S.skillIcons[skill])),
            h('div', h('small', { text: T('Goal', 'Ziel') }), h('b', { text: S.T(GOAL_LINE[skill][0], GOAL_LINE[skill][1]) }))),
          h('div.pc-row', h('span.pc-ic', S.svg(S.icons.clock)),
            h('div', h('small', { text: T('Every day', 'Jeden Tag') }), h('b', { text: T('3 short games · ' + (a.minutes || 10) + ' min', '3 kurze Spiele · ' + (a.minutes || 10) + ' Min.') }))),
          h('div.pc-row', h('span.pc-ic', S.svg(S.icons.progress)),
            h('div', h('small', { text: T('Starting score', 'Startwert') }), h('b', { text: (st.baseline == null ? '–' : st.baseline) + T(' · we track how it changes', ' · wir zeigen, wie er sich verändert') })))),
        shots(),
        h('div.fcard#plans',
          on ? h('div.promo-ok', S.svg(S.icons.check), h('span', h('b', { text: S.PROMO }), T(' applied: 50% off your first payment', ' aktiv: 50 % auf Ihre erste Zahlung'))) : null,
          plansWrap,
          termsEl, // price and renewal terms right above the button: CA auto-renewal law, BGB 312j(2)
          h('button.btn.block.sale.big', { text: ctaLabel(), onclick: toCheckout }),
          h('p.pay-logos', S.svg(S.icons.lock), ' ', st.market === 'DE' ? 'SEPA · Apple Pay · PayPal · Karte' : 'Apple Pay · Google Pay · PayPal · Card')),
        h('button.link-btn', { onclick: faqSheet }, S.svg(S.icons.help), T('Questions? Read the answers', 'Fragen? Hier die Antworten')),
        h('p.disclose', { text: T('Sharply is a wellness app. It does not diagnose, treat or prevent any disease.', 'Sharply ist eine Wellness-App. Sie dient nicht der Diagnose, Behandlung oder Vorbeugung von Krankheiten.') })
      ));
  };

  /* ---------------- checkout ---------------- */
  var METHODS = {
    US: [
      { id: 'applepay', en: 'Apple Pay', de: 'Apple Pay', logo: 'Pay', bg: '#111', fg: '#fff' },
      { id: 'googlepay', en: 'Google Pay', de: 'Google Pay', logo: 'G Pay', bg: '#fff', fg: '#102a20' },
      { id: 'paypal', en: 'PayPal', de: 'PayPal', logo: 'PayPal', bg: '#ffc439', fg: '#102a20' },
      { id: 'card', en: 'Credit or debit card', de: 'Kredit- oder Debitkarte', logo: 'VISA', bg: '#1a1f71', fg: '#fff' }
    ],
    DE: [
      { id: 'sepa', en: 'SEPA direct debit', de: 'SEPA-Lastschrift', logo: 'SEPA', bg: '#14765a', fg: '#fff', rec: true },
      { id: 'applepay', en: 'Apple Pay', de: 'Apple Pay', logo: 'Pay', bg: '#111', fg: '#fff' },
      { id: 'paypal', en: 'PayPal', de: 'PayPal', logo: 'PayPal', bg: '#ffc439', fg: '#102a20' },
      { id: 'card', en: 'Credit or debit card', de: 'Kredit- oder Debitkarte', logo: 'VISA', bg: '#1a1f71', fg: '#fff' }
    ]
  };
  S.methodName = function (id) {
    var all = METHODS.US.concat(METHODS.DE);
    for (var i = 0; i < all.length; i++) if (all[i].id === id) return T(all[i].en, all[i].de);
    return id;
  };
  var checkoutMode = 'form'; // 'form' | 'declined'
  var inlineErr = null;      // { field, msg } for errors fixed in the form itself (CVC, IBAN)
  var lastReason = null;

  /* Decline reasons and what the person sees (payments-rules.md, section 5).
     Rules: say "no money was taken" first, never blame, never reveal suspected fraud, always offer another way to pay. */
  var WALLET = ['card', 'applepay', 'googlepay'];
  var REASONS = {
    funds: { methods: WALLET, retry: false, label: ['Not enough funds / limit', 'Kein Guthaben / Limit'],
      title: ['Not enough funds or the card limit is reached', 'Nicht genug Guthaben oder Kartenlimit erreicht'],
      body: ['No money was taken. Your bank says this card has reached its limit or does not have enough funds right now.', 'Es wurde nichts abgebucht. Laut Ihrer Bank ist das Limit dieser Karte erreicht oder das Guthaben reicht gerade nicht.'] },
    bank: { methods: WALLET, retry: true, label: ['Bank declines, no reason', 'Abgelehnt ohne Grund'],
      title: ['Your bank declined the payment', 'Ihre Bank hat die Zahlung abgelehnt'],
      body: ['No money was taken. Your bank did not give a reason. You can call the number on the back of your card, or pay another way.', 'Es wurde nichts abgebucht. Ihre Bank hat keinen Grund genannt. Sie können die Nummer auf der Kartenrückseite anrufen oder anders bezahlen.'] },
    expired: { methods: ['card'], retry: false, label: ['Card expired', 'Karte abgelaufen'],
      title: ['This card has expired', 'Diese Karte ist abgelaufen'],
      body: ['No money was taken. Please use a card that is still valid, or another way to pay.', 'Es wurde nichts abgebucht. Bitte nutzen Sie eine gültige Karte oder eine andere Zahlungsart.'] },
    cvc: { methods: ['card'], inline: 'cc-cvc', label: ['Wrong security code (CVC)', 'Falscher Sicherheitscode (CVC)'],
      msg: ['The security code does not match. Check the 3 digits on the back of your card. No money was taken.', 'Der Sicherheitscode passt nicht. Prüfen Sie die 3 Ziffern auf der Kartenrückseite. Es wurde nichts abgebucht.'] },
    sca: { methods: ['card'], retry: true, label: ['3-D Secure not confirmed', '3-D Secure nicht bestätigt'],
      title: ['Your bank could not confirm it is you', 'Ihre Bank konnte Sie nicht bestätigen'],
      body: ['No money was taken. Your bank asks you to confirm the payment in its app or with an SMS code. Open your banking app and try again.', 'Es wurde nichts abgebucht. Ihre Bank möchte die Zahlung in der Banking-App oder per SMS-Code bestätigt haben. Öffnen Sie Ihre Banking-App und versuchen Sie es erneut.'] },
    blocked: { methods: WALLET, retry: false, label: ['Online / foreign payments blocked', 'Online-/Auslandszahlungen gesperrt'],
      title: ['Your bank blocks this payment on this card', 'Ihre Bank sperrt diese Zahlung für diese Karte'],
      body: ['No money was taken. Online or international payments may be switched off for this card. You can turn them on in your banking app, or pay another way.', 'Es wurde nichts abgebucht. Online- oder Auslandszahlungen sind für diese Karte vielleicht gesperrt. Sie können sie in der Banking-App freischalten oder anders bezahlen.'] },
    fraud: { methods: WALLET, retry: false, label: ['Suspected fraud (shown as a plain decline)', 'Betrugsverdacht (als normale Ablehnung)'],
      title: ['Your bank declined the payment', 'Ihre Bank hat die Zahlung abgelehnt'],
      body: ['No money was taken. Please use another way to pay.', 'Es wurde nichts abgebucht. Bitte nutzen Sie eine andere Zahlungsart.'],
      proto: ['Prototype: the real reason (suspected fraud, lost or stolen card) is never shown, and this card is never retried.', 'Prototyp: Der echte Grund (Betrugsverdacht, verlorene Karte) wird nie angezeigt, und die Karte wird nie erneut belastet.'] },
    timeout: { methods: WALLET.concat(['paypal']), retry: true, label: ['Bank not responding', 'Bank antwortet nicht'],
      title: ['Your bank is not responding right now', 'Ihre Bank antwortet gerade nicht'],
      body: ['No money was taken. This is usually temporary. Please try again in a minute.', 'Es wurde nichts abgebucht. Das ist meist nur kurz. Bitte versuchen Sie es in einer Minute erneut.'] },
    paypal: { methods: ['paypal'], retry: true, label: ['PayPal not completed', 'PayPal nicht abgeschlossen'],
      title: ['The PayPal payment was not completed', 'Die PayPal-Zahlung wurde nicht abgeschlossen'],
      body: ['No money was taken. The PayPal window was closed, or PayPal could not take the payment from your account.', 'Es wurde nichts abgebucht. Das PayPal-Fenster wurde geschlossen oder PayPal konnte den Betrag nicht einziehen.'] },
    iban: { methods: ['sepa'], inline: 'iban', label: ['IBAN not valid', 'IBAN ungültig'],
      msg: ['Please check your IBAN: it starts with DE and has 22 characters.', 'Bitte prüfen Sie Ihre IBAN: Sie beginnt mit DE und hat 22 Zeichen.'] }
  };
  var REASON_ORDER = ['funds', 'bank', 'expired', 'cvc', 'sca', 'blocked', 'fraud', 'timeout', 'paypal', 'iban'];
  // the Prototype panel only knows approve / decline: "decline" means the most common decline for the chosen method
  function reasonFor(outcome, method) {
    if (outcome === 'approve') return null;
    if (REASONS[outcome] && REASONS[outcome].methods.indexOf(method) >= 0) return outcome;
    return method === 'paypal' ? 'paypal' : method === 'sepa' ? 'iban' : 'bank';
  }
  function L2(pair) { return T(pair[0], pair[1]); }

  S.views.checkout = function () {
    var st = S.state;
    if (!PLAN[st.plan]) st.plan = 'm1';
    var id = st.plan, list = METHODS[st.market];
    if (!st.pay.method || !list.some(function (m) { return m.id === st.pay.method; })) st.pay.method = list[0].id;
    var price = S.priceToday(id), full = S.priceFull(id), on = S.offerOn();
    var renewKey = S.nextRenewal(id), renew = new Date(renewKey + 'T12:00:00');
    var head = S.siteHeader({ back: function () { checkoutMode = 'form'; inlineErr = null; S.go('sales'); } });

    if (checkoutMode === 'declined' && REASONS[lastReason]) {
      var R = REASONS[lastReason], cur = st.pay.method, tooMany = st.pay.attempts >= 3;
      S.currentSpeech = L2(R.title) + '. ' + T('No money was taken.', 'Es wurde nichts abgebucht.');
      var pref = st.market === 'DE' ? ['sepa', 'paypal', 'applepay', 'card'] : ['applepay', 'paypal', 'card', 'googlepay'];
      var altLabel = {
        sepa: T('Pay by SEPA direct debit', 'Per SEPA-Lastschrift zahlen'), paypal: T('Pay with PayPal', 'Mit PayPal zahlen'),
        applepay: T('Use Apple Pay', 'Apple Pay verwenden'), googlepay: T('Use Google Pay', 'Google Pay verwenden'), card: T('Use another card', 'Andere Karte verwenden')
      };
      var acts = [];
      if (R.retry && !tooMany) acts.push(['retry', cur === 'paypal' ? T('Back to PayPal', 'Zurück zu PayPal') : T('Try again', 'Erneut versuchen')]);
      pref.forEach(function (m) {
        if (acts.length >= 3) return;
        if (m === cur && m !== 'card') return;
        if (m === 'card' && cur === 'card' && R.retry && !tooMany) return; // "Try again" already covers it
        if (list.some(function (x) { return x.id === m; })) acts.push([m, altLabel[m]]);
      });
      return h('div.site', head, h('main.site-col', h('div.fcard.declined', { role: 'alert' },
        h('div.big-ic', S.svg(S.icons.alert)),
        h('h1', { style: { textAlign: 'center' }, text: L2(R.title) }),
        h('p.lead', { text: L2(R.body) }),
        h('div.stack', acts.map(function (o, i) {
          return h('button.btn.block' + (i === 0 ? '' : '.ghost'), { text: o[1], onclick: function () {
            if (o[0] !== 'retry') st.pay.method = o[0];
            st.pay.outcome = 'approve'; checkoutMode = 'form'; S.save(); S.render();
          } });
        })),
        R.proto ? h('div.proto', h('span', { text: L2(R.proto) })) : null,
        h('div.note-box', S.svg(S.icons.info), h('span', { text: tooMany
          ? T('Still not working? Your plan is saved. Write to help@sharply.app and we will help you finish.', 'Klappt es immer noch nicht? Ihr Plan ist gespeichert. Schreiben Sie an help@sharply.app, wir helfen Ihnen weiter.')
          : T('Your plan is saved. Need help? Write to help@sharply.app', 'Ihr Plan ist gespeichert. Hilfe? Schreiben Sie an help@sharply.app') })))));
    }

    S.currentSpeech = T('Checkout. You pay ' + S.money(price) + ' today for ' + S.planPer(id) + '.', 'Bezahlung. Sie zahlen heute ' + S.money(price) + ' für ' + S.planPer(id) + '.');
    var detail = h('div.stack');
    function errFor(field) {
      return inlineErr && inlineErr.field === field ? h('p.field-err', { role: 'alert', text: inlineErr.msg }) : null;
    }
    function inp(sel, props) {
      var el = h(sel, props);
      if (inlineErr && el.id === inlineErr.field) { el.classList.add('bad'); el.setAttribute('aria-invalid', 'true'); }
      return el;
    }
    function drawDetail() {
      detail.innerHTML = '';
      var m = st.pay.method;
      if (m === 'card') {
        S.append(detail, [
          h('div.field', h('label', { for: 'cc-name', text: T('Name on card', 'Name auf der Karte') }), inp('input.input#cc-name', { autocomplete: 'off', value: st.answers.name || '' })),
          h('div.field', h('label', { for: 'cc-num', text: T('Card number', 'Kartennummer') }), inp('input.input#cc-num', { inputmode: 'numeric', autocomplete: 'off', placeholder: '•••• •••• •••• ••••' })),
          h('div.grid2f', h('div.field', h('label', { for: 'cc-exp', text: T('Expiry', 'Gültig bis') }), inp('input.input#cc-exp', { inputmode: 'numeric', autocomplete: 'off', placeholder: 'MM/YY' })),
            h('div.field', h('label', { for: 'cc-cvc', text: 'CVC' }), inp('input.input#cc-cvc', { inputmode: 'numeric', autocomplete: 'off', placeholder: '•••' }))),
          errFor('cc-cvc'),
          st.market === 'DE' ? h('p.muted.small', { text: 'Ihre Bank bittet eventuell um eine Bestätigung in der Banking-App (3-D Secure).' }) : null]);
      } else if (m === 'sepa') {
        S.append(detail, [
          h('div.field', h('label', { for: 'iban-name', text: 'Kontoinhaber/in' }), inp('input.input#iban-name', { autocomplete: 'off', value: st.answers.name || '' })),
          h('div.field', h('label', { for: 'iban', text: 'IBAN' }), inp('input.input#iban', { autocomplete: 'off', placeholder: 'DE•• •••• •••• •••• •••• ••' })),
          errFor('iban'),
          h('p.terms', { text: 'SEPA-Lastschriftmandat: Ich ermächtige Sharply (Gläubiger-ID DE98ZZZ09999999999, Beispiel), Zahlungen von meinem Konto mittels Lastschrift einzuziehen. Die Vorabankündigung kommt spätestens 7 Tage vor jeder Abbuchung per E-Mail. Ich kann innerhalb von acht Wochen ab Belastung die Erstattung des Betrags verlangen.' })]);
      } else {
        var label = { applepay: 'Apple Pay', googlepay: 'Google Pay', paypal: 'PayPal' }[m];
        S.append(detail, [h('p.muted.small', { text: T('You will confirm the payment in ' + label + '.', 'Sie bestätigen die Zahlung in ' + label + '.') })]);
      }
    }
    var methodBtns = h('div.methods', { role: 'radiogroup' });
    function drawMethods() {
      methodBtns.innerHTML = '';
      list.forEach(function (m) {
        var sel = st.pay.method === m.id;
        methodBtns.appendChild(h('button.method' + (sel ? '.sel' : ''), { role: 'radio', 'aria-checked': String(sel), onclick: function () { st.pay.method = m.id; inlineErr = null; S.save(); drawMethods(); drawDetail(); drawOutcome(); } },
          h('span.mlogo', { style: { background: m.bg, color: m.fg, border: m.bg === '#fff' ? '1px solid var(--line)' : '0' }, text: m.logo }),
          h('span.mt', T(m.en, m.de), m.rec ? h('small', { text: T('Most common in Germany', 'In Deutschland am üblichsten') }) : null),
          h('span.tick', { style: { width: '1.5rem', height: '1.5rem', borderRadius: '50%', border: '2px solid ' + (sel ? 'var(--navy)' : 'var(--line)'), background: sel ? 'var(--navy)' : '#fff', color: '#fff', display: 'grid', placeItems: 'center' } }, sel ? S.svg(S.icons.check) : null)));
      });
    }

    // prototype control: which answer the bank gives on this try (only reasons that fit the chosen method)
    var outcomeBox = h('div.field');
    function drawOutcome() {
      outcomeBox.innerHTML = '';
      var m = st.pay.method, cur = reasonFor(st.pay.outcome, m) || 'approve';
      var sel = h('select.select#bank-answer', { onchange: function (e) { st.pay.outcome = e.target.value; S.save(); } },
        [['approve', T('Bank approves', 'Bank genehmigt')]].concat(REASON_ORDER.filter(function (r) { return REASONS[r].methods.indexOf(m) >= 0; })
          .map(function (r) { return [r, T('Declines: ', 'Lehnt ab: ') + L2(REASONS[r].label)]; }))
          .map(function (o) { var el = h('option', { value: o[0], text: o[1] }); if (o[0] === cur) el.selected = true; return el; }));
      S.append(outcomeBox, [h('label', { for: 'bank-answer', text: T('Bank response for this try:', 'Antwort der Bank bei diesem Versuch:') }), sel]);
    }
    drawMethods(); drawDetail(); drawOutcome();

    // consent: US = agree to the auto-renewal terms themselves (California ARL); DE = immediate start / right of withdrawal
    var every = T(PLAN[id].every.en, PLAN[id].every.de);
    var consentBox = h('input#consent', { type: 'checkbox' });
    consentBox.checked = !!st.pay.consent;
    var consentText = st.market === 'DE'
      ? 'Ich stimme ausdrücklich zu, dass Sharply sofort startet. Mir ist bekannt, dass ich dadurch mein Widerrufsrecht verliere.'
      : (on ? 'I agree that after the first ' + (id === 'm1' ? 'month' : '12 weeks') + ' at ' + S.money(price) + ' my plan renews automatically at ' + S.money(full) + ' ' + every + ' until I cancel. I can cancel anytime.'
        : 'I agree that my plan renews automatically at ' + S.money(full) + ' ' + every + ' until I cancel. I can cancel anytime.');
    var hint = h('p.field-err', { role: 'alert', hidden: true, text: T('Please tick the box above to continue.', 'Bitte setzen Sie oben das Häkchen, um fortzufahren.') });
    consentBox.addEventListener('change', function () { st.pay.consent = consentBox.checked; if (consentBox.checked) hint.hidden = true; S.save(); });

    var payLabel = st.market === 'DE' ? 'Jetzt zahlungspflichtig abonnieren · ' + S.money(price) : T('Pay ' + S.money(price) + ' and start my plan', S.money(price) + ' zahlen und Plan starten');
    var payBtn = h('button.btn.block.sale.big', { text: payLabel, onclick: function () {
      if (!consentBox.checked) { hint.hidden = false; consentBox.focus(); return; }
      payBtn.disabled = true; payBtn.textContent = T('Processing…', 'Wird verarbeitet …'); // a second tap does nothing: one payment per try
      S.later(function () {
        var reason = reasonFor(st.pay.outcome, st.pay.method);
        if (reason) {
          st.pay.attempts++; lastReason = reason; st.pay.outcome = 'approve'; S.save();
          if (REASONS[reason].inline) { inlineErr = { field: REASONS[reason].inline, msg: L2(REASONS[reason].msg) }; checkoutMode = 'form'; }
          else { inlineErr = null; checkoutMode = 'declined'; }
          S.render(); return;
        }
        st.sub = { plan: id, status: 'active', started: S.today(), renews: renewKey, price: full, paid: price, promo: on ? S.PROMO : null, method: st.pay.method };
        checkoutMode = 'form'; inlineErr = null; st.pay.consent = false; S.go('success');
      }, 1200);
    } });

    var off = Math.round((full - price) * 100) / 100;
    return h('div.site.paywall', S.offerBar(), head, h('main.site-col.enter',
      h('div.fcard',
        h('h1', { style: { textAlign: 'center' }, text: T('Checkout', 'Bezahlung') }),
        h('div.summary',
          h('div.sr-row', h('span', { text: S.planName(id) }), h('span', { text: S.money(full) })),
          on ? h('div.sr-row.disc', h('span', S.svg(S.icons.tag), ' ', T('Code ', 'Code ') + S.PROMO + ' (−50%)'), h('span.amt', { text: '−' + S.money(off) })) : null,
          h('div.sr-row.tot', h('span', { text: T('Today', 'Heute') }), h('span', { text: S.money(price) })),
          h('div.sr-row', h('span', { text: T('Then from ' + S.fmtDate(renew), 'Danach ab ' + S.fmtDate(renew)) }), h('span.amt', { text: S.money(full) + ' / ' + (id === 'm1' ? T('month', 'Monat') : T('12 weeks', '12 Wochen')) })),
          h('div.sr-row', h('span.small.muted', { text: T('On your bank statement', 'Auf dem Kontoauszug') }), h('span.small.muted', { text: 'SHARPLY.APP' }))),
        h('h2', { text: T('Payment method', 'Zahlungsart') }),
        methodBtns, detail,
        h('div.proto', h('b', { text: T('Prototype: no real payment is made', 'Prototyp: Es wird nichts wirklich bezahlt') }), outcomeBox),
        h('p.terms', { text: termsText(id) }),
        h('label.consent', { for: 'consent' }, consentBox, h('span', { text: consentText })),
        hint,
        payBtn)));
  };

  /* ---------------- hand-off to the app (screen 17): signed-in link, QR on a computer, email, browser fallback ---------------- */
  S.pseudoQR = function (seed) {
    var n = 25, cells = '', s = 0;
    for (var i = 0; i < seed.length; i++) s = (s * 31 + seed.charCodeAt(i)) >>> 0;
    var rnd = function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    var finder = function (x, y) { return '<rect x="' + x + '" y="' + y + '" width="7" height="7" fill="#102a20"/><rect x="' + (x + 1) + '" y="' + (y + 1) + '" width="5" height="5" fill="#fff"/><rect x="' + (x + 2) + '" y="' + (y + 2) + '" width="3" height="3" fill="#102a20"/>'; };
    var inFinder = function (x, y) { return (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9); };
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (!inFinder(x, y) && rnd() < 0.48) cells += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="#102a20"/>';
    return S.svg('<svg viewBox="-2 -2 ' + (n + 4) + ' ' + (n + 4) + '" shape-rendering="crispEdges"><rect x="-2" y="-2" width="' + (n + 4) + '" height="' + (n + 4) + '" fill="#fff"/>' + cells + finder(0, 0) + finder(n - 7, 0) + finder(0, n - 7) + '</svg>', 'qr');
  };
  S.views.success = function () {
    var st = S.state, a = st.answers, sub = st.sub || {};
    S.currentSpeech = T('Payment received. Your plan is already waiting in the app. You do not need a password.', 'Zahlung erhalten. Ihr Plan wartet schon in der App. Sie brauchen kein Passwort.');
    function openApp() { st.app.tab = 'today'; st.app.signedIn = true; S.appScreen = null; S.go('app'); }
    function otherPhone() { st.app.signedIn = false; S.appScreen = { name: 'signin' }; S.go('app'); }
    return h('div.site', S.siteHeader({}), h('main.site-col.enter',
      h('div.guide', S.mascot(), h('div.bubble',
        h('p.eyebrow', { text: T('Payment received', 'Zahlung erhalten') }),
        h('h1', S.marked(T('Your plan is already waiting ', 'Ihr Plan wartet schon '), T('in the app', 'in der App'), '')))),
      h('div.fcard',
        h('ol.steps-n.handoff',
          h('li', h('div', h('b', { text: T('Install Sharply', 'Sharply installieren') }), h('span.small.muted', { text: T('The button opens the App Store or Google Play.', 'Der Knopf öffnet den App Store oder Google Play.') }))),
          h('li', h('div', h('b', { text: T('Open it: you are already signed in', 'Öffnen: Sie sind schon angemeldet') }), h('span.small.muted', { text: T('The link carries your account, so there is nothing to type.', 'Der Link bringt Ihr Konto mit, Sie müssen nichts eintippen.') })))),
        h('button.btn.block.big', { onclick: openApp }, T('Get the app', 'App holen'), h('small.btn-sub', { text: T('Signs you in automatically', 'Meldet Sie automatisch an') })),
        h('div.account-box',
          h('span.pc-ic', S.svg(S.icons.mail)),
          h('div', h('small', { text: T('Your account', 'Ihr Konto') }), h('b', { text: a.email || 'mary@example.com' }),
            h('span.small.muted', { text: T('No password. On a new phone, type this email and we send you a 6-digit code.', 'Kein Passwort. Auf einem neuen Handy geben Sie diese E-Mail ein und wir schicken Ihnen einen 6-stelligen Code.') }))),
        h('button.btn.block.ghost', { text: T('Show sign-in on another phone', 'Anmeldung auf einem anderen Handy zeigen'), onclick: otherPhone }),
        h('div.qr-block', S.pseudoQR(a.email || 'sharply'), h('div',
          h('b', { text: T('On a computer?', 'Am Computer?') }),
          h('p.small.muted', { text: T('Scan this code with your phone camera. It installs the app and signs you in.', 'Scannen Sie den Code mit der Handykamera. Er installiert die App und meldet Sie an.') }),
          h('p.small.muted', { text: T('(Prototype: example code)', '(Prototyp: Beispielcode)') }))),
        h('button.btn.block.soft', { text: T('No smartphone? Continue in the browser', 'Kein Smartphone? Im Browser weiter'), onclick: openApp }),
        h('p.disclose', { text: (function () {
          var nxt = sub.renews ? S.fmtDate(new Date(sub.renews + 'T12:00:00')) : '–', d = PLAN[sub.plan] ? PLAN[sub.plan].remind : 7;
          return T('Paid ' + S.money(sub.paid || 0) + (sub.promo ? ' with code ' + sub.promo : '') + ' via ' + S.methodName(sub.method) + '. Next charge: ' + S.money(sub.price || 0) + ' on ' + nxt + '; we email you ' + d + ' days before. Receipt with a cancel link sent to ' + a.email + '. On your bank statement: SHARPLY.APP.',
            'Bezahlt: ' + S.money(sub.paid || 0) + (sub.promo ? ' mit Code ' + sub.promo : '') + ' per ' + S.methodName(sub.method) + '. Nächste Abbuchung: ' + S.money(sub.price || 0) + ' am ' + nxt + '; wir erinnern Sie ' + d + ' Tage vorher. Quittung mit Kündigungslink an ' + a.email + '. Auf dem Kontoauszug: SHARPLY.APP.');
        })() }))));
  };
})();
