/* ===== the cloud guide ("Cloudy" is a working name: change S.GUIDE_NAME)
   1) sign-in on a new phone by email code, no password
   2) first-day tour: the cloud points at each part of Today, one step at a time
   3) "Ask Cloudy": help on request, with buttons that do the thing ("make the text bigger")
   4) reminders: morning plan, streak at risk, rest day used, weekly recap, renewal heads-up
   Simulated: the answers are written in advance and nothing is sent to an AI. In production the helper would be a
   language model limited to help with the app (no medical advice), grounded in these answers and the person's data. ===== */
(function () {
  var h = S.h, T = function (en, de) { return S.T(en, de); };
  S.GUIDE_NAME = 'Cloudy';
  var NAME = function () { return S.GUIDE_NAME; };

  /* ---------------- 1. sign-in on a new phone ---------------- */
  var signStep = 0, signEmail = '';
  S.signinScreen = function () {
    var st = S.state, a = st.answers;
    if (signStep === 0) {
      var err = h('p.err', { role: 'alert' });
      var inp = h('input.input#si-email', { type: 'email', autocomplete: 'email', inputmode: 'email', placeholder: T('name@example.com', 'name@beispiel.de'), value: signEmail });
      return [h('div.app-body.mid',
        h('div.gcard.center', S.mascot('lg'),
          h('h1', { text: T('Welcome to Sharply', 'Willkommen bei Sharply') }),
          h('p.muted', { text: T('Type the email you used for your plan. We send you a code. No password needed.', 'Geben Sie die E-Mail ein, mit der Sie Ihren Plan gekauft haben. Wir schicken Ihnen einen Code. Kein Passwort nötig.') })),
        h('form.stack', { novalidate: true, onsubmit: function (e) {
          e.preventDefault();
          var v = inp.value.trim();
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { err.textContent = T('Please check your email address', 'Bitte prüfen Sie Ihre E-Mail-Adresse'); inp.focus(); return; }
          signEmail = v; signStep = 1; S.render();
        } },
        h('div.field', h('label', { for: 'si-email', text: T('Email', 'E-Mail') }), inp, err),
        h('button.btn.block', { type: 'submit', text: T('Email me a code', 'Code per E-Mail senden') }),
        h('button.btn.block.ghost', { type: 'button', text: T('Prototype: fill in ', 'Prototyp: ') + (a.email || 'mary@example.com'), onclick: function () { inp.value = a.email || 'mary@example.com'; } })),
        h('div.note-box', S.svg(S.icons.info), h('span', { text: T('Same email as on the website: your plan, streak and scores come with it.', 'Dieselbe E-Mail wie auf der Website: Plan, Serie und Ergebnisse kommen mit.') })))];
    }
    var err2 = h('p.err', { role: 'alert' });
    var code = h('input.input.code-in#si-code', { inputmode: 'numeric', autocomplete: 'one-time-code', maxlength: '6', placeholder: '000000', 'aria-label': T('6-digit code', '6-stelliger Code') });
    return [h('div.app-body.mid',
      h('div.gcard.center', h('span.big-mail', S.svg(S.icons.mail)),
        h('h1', { text: T('Check your email', 'Schauen Sie in Ihre E-Mails') }),
        h('p.muted', { text: T('We sent a 6-digit code to ', 'Wir haben einen 6-stelligen Code geschickt an ') + signEmail })),
      h('form.stack', { novalidate: true, onsubmit: function (e) {
        e.preventDefault();
        if (!/^\d{6}$/.test(code.value.replace(/\s/g, ''))) { err2.textContent = T('Please type the 6 digits from the email', 'Bitte geben Sie die 6 Ziffern aus der E-Mail ein'); code.focus(); return; }
        S.state.app.signedIn = true; signStep = 0; S.appScreen = null; S.save();
        S.render(); S.toast(T('Signed in. Your plan is here.', 'Angemeldet. Ihr Plan ist da.'));
      } },
      h('div.field', h('label', { for: 'si-code', text: T('Code', 'Code') }), code, err2),
      h('button.btn.block', { type: 'submit', text: T('Sign in', 'Anmelden') }),
      h('div.proto', h('span', { text: T('Prototype: the code in the email is 482913.', 'Prototyp: Der Code in der E-Mail ist 482913.') }),
        h('button.btn.sm.ghost', { type: 'button', text: T('Fill in the code', 'Code eintragen'), onclick: function () { code.value = '482913'; } }))),
      h('button.link-btn', { text: T('Use a different email', 'Andere E-Mail verwenden'), onclick: function () { signStep = 0; S.render(); } }),
      h('p.small.muted.center', { text: T('No email after 2 minutes? Check the spam folder or send a new code.', 'Nach 2 Minuten keine E-Mail? Schauen Sie im Spam-Ordner nach oder fordern Sie einen neuen Code an.') }))];
  };

  /* ---------------- 2. what the cloud says on Today ---------------- */
  S.cloudNudge = function (d, sk, first, mins) {
    var next = d.games.filter(function (g) { return d.done.indexOf(g) < 0; })[0];
    var left = d.games.length - d.done.length, text;
    if (first) text = T('Tap ' + S.gameName(d.games[0]) + ' to start your first game. I\'ll show you how it works.', 'Tippen Sie auf ' + S.gameName(d.games[0]) + ', um Ihr erstes Spiel zu starten. Ich zeige Ihnen, wie es geht.');
    else if (!next) text = T('Well done! Your streak is ' + sk.count + ' days. I\'ll remind you tomorrow at ' + reminderTime() + '.', 'Gut gemacht! Ihre Serie: ' + sk.count + ' Tage. Ich erinnere Sie morgen um ' + reminderTime() + '.');
    else if (d.done.length) text = T(left + ' more to go, about ' + left * 3 + ' minutes. You\'re doing great.', 'Noch ' + left + ', etwa ' + left * 3 + ' Minuten. Sie machen das super.');
    else if (sk.count > 0) text = T('Your ' + sk.count + '-day streak is waiting: 3 short games, about ' + mins + ' minutes.', 'Ihre Serie von ' + sk.count + ' Tagen wartet: 3 kurze Spiele, etwa ' + mins + ' Minuten.');
    else text = T('Ready when you are: 3 short games, about ' + mins + ' minutes.', 'Bereit, wenn Sie es sind: 3 kurze Spiele, etwa ' + mins + ' Minuten.');
    return h('button.coach.cloud-say', { onclick: function () { S.openAsk(); }, 'aria-label': NAME() + ': ' + text }, S.mascot('sm'), h('span', { text: text }));
  };
  function reminderTime() { return (S.state.settings && S.state.settings.reminder) || '09:00'; }

  /* ---------------- 3. first-day tour ---------------- */
  function tourSteps() {
    return [
      { sel: '.ring-card', t: T('This is your day: 3 short games, about 7 minutes. The ring fills up as you play.', 'Das ist Ihr Tag: 3 kurze Spiele, etwa 7 Minuten. Der Ring füllt sich beim Spielen.') },
      { sel: '.plist .pitem', t: T('Tap a game to start it. Each one begins with a short tip, and nothing is timed.', 'Tippen Sie auf ein Spiel, um es zu starten. Jedes beginnt mit einem kurzen Tipp, nichts läuft auf Zeit.') },
      { sel: '.app-head .icon-btn:last-of-type', t: T('Text too small? In Settings you can make it bigger and turn on reading aloud.', 'Schrift zu klein? In den Einstellungen machen Sie sie größer und schalten das Vorlesen ein.') },
      { sel: '.tabbar', t: T('Down here: Today, all Games, and your Progress.', 'Hier unten: Heute, alle Spiele und Ihr Fortschritt.') },
      { sel: '.ask-fab', t: T('Stuck? Tap me any time and ask. I\'ll also remind you, so your streak keeps going.', 'Nicht weiter? Tippen Sie mich jederzeit an. Ich erinnere Sie auch, damit Ihre Serie weiterläuft.'), last: true }
    ];
  }
  S.startTour = function (i) {
    var phone = document.querySelector('.phone'); if (!phone) return;
    var steps = tourSteps();
    var old = phone.querySelector('.tour'); if (old) old.remove();
    function finish() { S.state.app.tour = 'done'; S.save(); var t = phone.querySelector('.tour'); if (t) t.remove(); }
    if (i >= steps.length) return finish();
    var step = steps[i], target = phone.querySelector(step.sel);
    if (!target) return S.startTour(i + 1);
    // scroll only the app's middle part, never the page, so the header and the tab bar stay on screen
    var body = target.closest('.app-body');
    if (body) body.scrollTop = Math.max(0, body.scrollTop + target.getBoundingClientRect().top - body.getBoundingClientRect().top - 80);
    var se = document.scrollingElement; if (se && se.scrollTop && innerWidth < 920) se.scrollTop = 0;
    var b = phone.getBoundingClientRect(), r = target.getBoundingClientRect(), pad = 6;
    var pr = { left: b.left + phone.clientLeft, top: b.top + phone.clientTop, width: phone.clientWidth, height: phone.clientHeight }; // inside the phone frame
    pr.bottom = pr.top + pr.height;
    var spot = h('div.tour-spot', { style: { left: (r.left - pr.left - pad) + 'px', top: (r.top - pr.top - pad) + 'px', width: (r.width + pad * 2) + 'px', height: (r.height + pad * 2) + 'px' } });
    var card = h('div.tour-card', { role: 'dialog', 'aria-label': NAME() },
      h('div.tc-head', S.mascot('sm'), h('b', { text: NAME() }), h('span.small.muted.tnum', { text: (i + 1) + ' / ' + steps.length }),
        h('button.icon-btn', { 'aria-label': T('Read aloud', 'Vorlesen'), onclick: function () { S.speak(step.t); } }, S.svg(S.icons.sound))),
      h('p', { text: step.t }),
      h('div.tc-actions',
        h('button.btn.sm.ghost', { text: T('Skip', 'Überspringen'), onclick: finish }),
        h('button.btn.sm', { text: step.last ? T('Start my first game', 'Erstes Spiel starten') : T('Next', 'Weiter'), onclick: function () {
          if (!step.last) return S.startTour(i + 1);
          finish(); var d = S.ensureDaily(); var nxt = d.games.filter(function (g) { return d.done.indexOf(g) < 0; })[0] || d.games[0]; S.openGame(nxt, true);
        } })));
    phone.appendChild(h('div.tour', spot, card));
    // put the card where there is more room; never off the screen
    var ch = card.offsetHeight, H = pr.height, top = r.top - pr.top, bottom = r.bottom - pr.top;
    var y = (H - bottom >= ch + 24 || H - bottom >= top) ? bottom + 16 : top - 16 - ch;
    card.style.top = Math.max(8, Math.min(H - ch - 8, y)) + 'px';
    if (S.state.settings.tts) S.speak(step.t);
    var btn = card.querySelector('.tc-actions .btn:last-child'); if (btn) btn.focus({ preventScroll: true });
  };

  /* ---------------- 4. Ask the cloud ---------------- */
  S.askFab = function () {
    return h('button.ask-fab', { 'aria-label': T('Ask ', 'Fragen Sie ') + NAME(), onclick: function () { S.openAsk(); } }, S.mascot('plain'), h('span', { text: T('Ask', 'Fragen') }));
  };
  function topics() {
    var st = S.state, d = S.ensureDaily(), g = d.games.filter(function (x) { return d.done.indexOf(x) < 0; })[0] || d.games[0];
    var sk = S.streakNow();
    function bigger() { var steps = [1, 1.15, 1.3]; var i = steps.indexOf(st.scale); st.scale = steps[Math.min(steps.length - 1, i + 1)] || 1.15; S.applyScale(); S.save(); }
    return [
      { k: 'play', words: /play|how|game|spiel|wie geht|anleitung/i, q: T('How do I play today\'s game?', 'Wie spiele ich das heutige Spiel?'),
        a: function () { return T('Next up is ' + S.gameName(g) + '. ' + S.games[g].howto()[0] + ' Shall I open it?', 'Als Nächstes kommt ' + S.gameName(g) + '. ' + S.games[g].howto()[0] + ' Soll ich es öffnen?'); },
        act: [T('Open ' + S.gameName(g), S.gameName(g) + ' öffnen'), function () { S.openGame(g, true); }] },
      { k: 'text', words: /text|big|small|read|see|schrift|groß|klein|lesen/i, q: T('Make the text bigger', 'Schrift größer machen'),
        a: function () { bigger(); return T('Done, the text is bigger now. Want it even bigger?', 'Erledigt, die Schrift ist jetzt größer. Noch größer?'); },
        act: [T('Even bigger', 'Noch größer'), function () { bigger(); S.toast(T('Text size: ', 'Textgröße: ') + Math.round(st.scale * 100) + '%'); }, true] },
      { k: 'streak', words: /streak|miss|serie|verpasst|pause/i, q: T('I missed a day. Is my streak gone?', 'Ich habe einen Tag verpasst. Ist meine Serie weg?'),
        a: function () { return T('No worries. You have ' + st.streak.freezes + ' saved rest day, and I use it for you when you miss a day. ', 'Keine Sorge. Sie haben ' + st.streak.freezes + ' gespeicherten Ruhetag, den ich automatisch nutze, wenn Sie einen Tag verpassen. ') +
          (sk.count > 0 ? T('Your streak: ' + sk.count + ' days.', 'Ihre Serie: ' + sk.count + ' Tage.') : T('Your streak starts with today\'s games.', 'Ihre Serie beginnt mit den heutigen Spielen.')); } },
      { k: 'remind', words: /remind|time|notification|erinner|uhrzeit/i, q: T('Remind me at another time', 'Zu einer anderen Zeit erinnern'),
        a: function () { return T('Your reminder is at ' + reminderTime() + '. I send at most one a day, and never at night. You can pick another time in Settings.', 'Ihre Erinnerung kommt um ' + reminderTime() + '. Höchstens eine am Tag und nie nachts. Eine andere Zeit wählen Sie in den Einstellungen.'); },
        act: [T('Open Settings', 'Einstellungen öffnen'), function () { S.openScreen('settings'); }] },
      { k: 'tour', words: /show|around|tour|help|hilfe|zeig/i, q: T('Show me around again', 'Noch mal alles zeigen'),
        a: function () { return T('Of course. We go step by step.', 'Gern. Wir gehen Schritt für Schritt.'); },
        act: [T('Start the tour', 'Rundgang starten'), function () { st.app.tour = 'pending'; st.app.tab = 'today'; S.appScreen = null; S.save(); S.render(); }] },
      { k: 'cancel', words: /cancel|subscri|pay|kündig|abo|zahl/i, q: T('How do I cancel?', 'Wie kündige ich?'),
        a: function () { return T('Settings → Subscription → Cancel. Two taps, and you keep access until the paid period ends.', 'Einstellungen → Abo → Kündigen. Zwei Tipps, der Zugang bleibt bis zum Ende des bezahlten Zeitraums.'); },
        act: [T('Open Settings', 'Einstellungen öffnen'), function () { S.openScreen('settings'); }] }
    ];
  }
  S.openAsk = function () {
    var log = h('div.chat-log', { 'aria-live': 'polite' });
    var list = topics();
    function say(who, text, act) {
      var row = h('div.msg.' + who, who === 'bot' ? S.mascot('sm') : null, h('div.mb', h('p', { text: text }),
        act ? h('button.btn.sm' + (who === 'bot' ? '' : ''), { text: act[0], onclick: function () { if (act[2]) act[1](); else { sheet.close(); act[1](); } } }) : null));
      log.appendChild(row); row.scrollIntoView({ block: 'nearest' });
      if (who === 'bot' && S.state.settings.tts) S.speak(text);
    }
    function ask(tp, typed) {
      say('me', typed || tp.q);
      var dots = h('div.msg.bot.typing', S.mascot('sm'), h('div.mb', h('span.dots', h('i'), h('i'), h('i'))));
      log.appendChild(dots); dots.scrollIntoView({ block: 'nearest' });
      setTimeout(function () { dots.remove(); say('bot', tp ? tp.a() : fallback(), tp ? tp.act : null); }, S.reducedMotion() ? 50 : 750);
    }
    function fallback() { return T('In the app I\'d answer this with AI. In this prototype, try one of the questions above.', 'In der App würde ich das mit KI beantworten. Im Prototyp probieren Sie eine der Fragen oben.'); }
    var chips = h('div.ask-chips', list.map(function (tp) { return h('button.chip-btn', { text: tp.q, onclick: function () { ask(tp); } }); }));
    var inp = h('input.input', { type: 'text', placeholder: T('Type your question', 'Ihre Frage eingeben'), 'aria-label': T('Your question', 'Ihre Frage') });
    var form = h('form.ask-form', { onsubmit: function (e) {
      e.preventDefault(); var v = inp.value.trim(); if (!v) return; inp.value = '';
      var hit = list.filter(function (tp) { return tp.words.test(v); })[0];
      if (hit) ask(hit, v); else { say('me', v); setTimeout(function () { say('bot', fallback()); }, 500); }
    } }, inp,
      h('button.icon-btn', { type: 'button', 'aria-label': T('Speak', 'Sprechen'), onclick: function () { S.toast(T('Prototype: voice questions come with the app', 'Prototyp: Sprachfragen kommen mit der App')); } }, S.svg(S.icons.sound)),
      h('button.btn.sm', { type: 'submit', text: T('Ask', 'Fragen') }));
    var sheet = S.sheet({ title: T('Ask ', 'Fragen Sie ') + NAME(), body: h('div.ask', log, chips, form) });
    say('bot', T('Hi ' + (S.state.answers.name || '') + '! What can I help you with?', 'Hallo ' + (S.state.answers.name || '') + '! Wobei kann ich helfen?'));
  };

  /* ---------------- 5. reminders (shown as a lock screen) ----------------
     Rules: at most one a day, at the time the person chose, never at night; "streak at risk" only if today's games
     are not done by the evening; the renewal heads-up is the billing email rule (7 days before) in the app too. */
  S.showNudges = function () {
    var phone = document.querySelector('.phone'); if (!phone) return;
    var st = S.state, a = st.answers, d = S.ensureDaily(), sk = Math.max(5, S.streakNow().count);
    var games = d.games.map(S.gameName).join(', ');
    var renew = st.sub && st.sub.renews ? S.fmtDate(new Date(st.sub.renews + 'T12:00:00')) : '';
    var items = [
      [reminderTime(), T('Good morning, ' + a.name + '! Today: ' + games + '. About 10 minutes.', 'Guten Morgen, ' + a.name + '! Heute: ' + games + '. Etwa 10 Minuten.'), 'today'],
      ['19:30', T('Your ' + sk + '-day streak is waiting. One short game keeps it going.', 'Ihre Serie von ' + sk + ' Tagen wartet. Ein kurzes Spiel hält sie am Laufen.'), 'today'],
      [T('Yesterday', 'Gestern'), T('You missed a day, so I used your saved rest day. Your streak is safe: ' + sk + ' days.', 'Sie haben einen Tag verpasst, ich habe Ihren Ruhetag genutzt. Ihre Serie ist sicher: ' + sk + ' Tage.'), 'today'],
      [T('Sunday', 'Sonntag'), T('Your week: 6 of 7 days, memory up 4 points. Want to tell Anna?', 'Ihre Woche: 6 von 7 Tagen, Gedächtnis +4 Punkte. Anna Bescheid geben?'), 'progress'],
      [T('7 days before renewal', '7 Tage vor Verlängerung'), T('Heads-up: your plan renews on ' + renew + ' at ' + S.money(st.sub ? st.sub.price : 19.99) + '. Nothing to do if you want to continue.', 'Hinweis: Ihr Plan verlängert sich am ' + renew + ' für ' + S.money(st.sub ? st.sub.price : 19.99) + '. Wenn Sie weitermachen möchten, müssen Sie nichts tun.'), 'settings']
    ];
    var now = new Date();
    var clock = (now.getHours() < 10 ? '0' : '') + now.getHours() + ':' + (now.getMinutes() < 10 ? '0' : '') + now.getMinutes();
    var wrap = h('div.lock', { role: 'dialog', 'aria-label': T('Reminders', 'Erinnerungen') },
      h('div.lock-time', { text: clock }),
      h('div.lock-date', { text: (function () { try { return now.toLocaleDateString(S.lang() === 'de' ? 'de-DE' : 'en-US', { weekday: 'long', day: 'numeric', month: 'long' }); } catch (e) { return ''; } })() }),
      h('div.lock-list', items.map(function (it, i) {
        return h('button.notif', { style: '--i:' + i, onclick: function () {
          wrap.remove();
          if (it[2] === 'settings') S.openScreen('settings'); else { S.state.app.tab = it[2]; S.appScreen = null; S.save(); S.render(); }
        } }, h('span.n-ic', S.mascot('plain')), h('span.n-t', h('span.n-top', h('b', { text: 'Sharply · ' + NAME() }), h('small', { text: it[0] })), h('span', { text: it[1] })));
      })),
      h('p.lock-note', { text: T('At most one reminder a day, at the time you chose. Never at night.', 'Höchstens eine Erinnerung am Tag, zu Ihrer gewählten Zeit. Nie nachts.') }),
      h('button.btn.block.soft', { text: T('Back to the app', 'Zurück zur App'), onclick: function () { wrap.remove(); } }));
    phone.appendChild(wrap);
  };

  /* first day from the Prototype panel: welcome → text size → starting point → tour */
  S.firstDay = function () {
    S.demoProfile();
    var st = S.state;
    st.history = []; st.streak = { count: 0, last: null, freezes: 1, frozen: [], days: [] }; st.daily = null;
    st.app.onboarded = false; st.app.tour = false; st.app.signedIn = true; st.app.coachDone = {}; st.app.tab = 'today';
    S.appScreen = null; S.save(); S.go('app');
  };
})();
