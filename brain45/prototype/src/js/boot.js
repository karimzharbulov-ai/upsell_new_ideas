/* ===== prototype panel (for the team and jury) + boot ===== */
(function () {
  var h = S.h;
  var FUNNEL_NOTES = [
    'Landing: one funnel for every ad. The main promise "Keep your brain in shape", the cloud and the −50% holiday sticker, and the first question is already on it: no "start the quiz" step. One tap = first answer.',
    'Pain, part 1: how often it happens. Plain everyday words, no illness, no diagnosis.',
    'Pain, part 2: how it feels. Names the emotion behind the ad (overload, annoyance) so the plan feels like an answer.',
    'Relief: "it is not you, your head is just full". Sticky notes with everyday to-dos fly off the cloud. One sentence, no study numbers to read.',
    'Age: picks the starting level. Wide range (18 to 75+) so younger people from the ads are not turned away.',
    'Minutes per day: a small first commitment that shows up again on the paywall.',
    'Memory game, part 1: 5 words for 15 seconds. Value before payment, labelled "not a medical test".',
    'Memory game, part 2: pick the 5 words out of 10.',
    'Starting score: the same number becomes the start of the progress chart in the app.',
    'First name: one field, nothing else. From here on the funnel and the app talk to the person by name: the email screen, the paywall ("Mary, your ideal plan is ready") and the cloud ("Hi Mary, I\'m Cloudy").',
    'Email = the account. We say it right here: "this is also your login, no password". A typo check (gmial.com → gmail.com) prevents locked-out buyers.',
    'Building the plan: a 3-second ring raises perceived value, then the paywall.'
  ];
  var VIEW_NOTES = {
    sales: 'Paywall: "your ideal plan" in one card (goal, minutes, starting score), real app screenshots, then the price. Holiday code HOLIDAY50 = −50% on the first period, held for 15 minutes by a real timer: when it ends, the discount is really gone (a fake or restarting countdown is banned in the EU and by the FTC). The renewal price is always next to the discounted one. Red only for time and money. FAQ hidden behind one link.',
    checkout: 'Checkout: the red bar and timer stay. Summary shows full price, the HOLIDAY50 line, today\'s total and the renewal price and date. Consent box (US: auto-renewal at the full price; DE: immediate start / Widerruf), "zahlungspflichtig" button in Germany. Pick a bank answer to see the 9 decline reasons.',
    success: 'Hand-off: no password. The email from the quiz is the account. "Get the app" uses a deferred deep link that installs the app and signs the person in; on another phone they type the email and get a 6-digit code. QR for computers, browser as a fallback.'
  };
  function currentNote() {
    var st = S.state;
    if (st.view === 'funnel') return 'Funnel, screen ' + (st.step + 1) + ' of ' + FUNNEL_NOTES.length + '. ' + FUNNEL_NOTES[st.step];
    if (st.view === 'app') { var n = S.appNote ? S.appNote() : ['', '']; return n[0] + '. ' + n[1]; }
    return VIEW_NOTES[st.view] || '';
  }
  function demoAnswers() {
    var st = S.state, de = st.market === 'DE', a = st.answers;
    ['goals', 'matters', 'obstacles', 'plays'].forEach(function (k) { if (!Array.isArray(a[k])) a[k] = []; });
    if (!a.name) a.name = de ? 'Maria' : 'Mary';
    if (!a.email) a.email = de ? 'maria@beispiel.de' : 'mary@example.com';
    if (!a.goals.length) { a.goals = ['memory']; a.goal = 'names'; }
    if (!a.first) { a.first = 'names'; a.often = 'daily'; a.feel = 'overloaded'; }
    if (!a.plays.length) a.plays = ['sudoku', 'crosswords'];
    if (S.state.baseline == null) S.state.baseline = 60;
    if (!a.age) a.age = '55-64';
    if (!a.move) { a.move = 'few'; a.social = 'weekly'; a.sleep = 'restless'; a.stress = 'sometimes'; a.newthing = 'month'; }
    st.levers = S.computeLevers(a);
  }
  S.panelOpen = false;
  S.renderPanel = function () {
    var old = document.getElementById('pp-root'); if (old) old.remove();
    var st = S.state;
    var wrap = h('div#pp-root');
    wrap.appendChild(h('button.pp-btn', { 'aria-expanded': String(S.panelOpen), onclick: function () { S.panelOpen = !S.panelOpen; S.renderPanel(); } }, S.svg(S.icons.sliders), 'Prototype'));
    if (S.panelOpen) {
      var seg = function (items) { return h('div.seg-tabs', items.map(function (it) { return h('button' + (it.on ? '.sel' : ''), { text: it.t, onclick: it.f }); })); };
      var close = function () { S.panelOpen = false; S.renderPanel(); };
      wrap.appendChild(h('div.pp-back', { onclick: close })); // phones: tap outside the panel to close it
      wrap.appendChild(h('div.pp', { role: 'dialog', 'aria-label': 'Prototype controls' },
        h('div.pp-head', h('h3', { text: 'Sharply prototype' }),
          h('button.icon-btn.pp-x', { 'aria-label': 'Close', onclick: close }, S.svg(S.icons.close))),
        h('p.pp-note', { text: currentNote() }),
        h('span.pp-l', { text: 'Market' }),
        seg([{ t: 'US · English · $', on: st.market === 'US', f: function () { st.market = 'US'; S.save(); S.render(); } },
          { t: 'Germany · Deutsch · €', on: st.market === 'DE', f: function () { st.market = 'DE'; S.save(); S.render(); } }]),
        h('span.pp-l', { text: 'Go to' }),
        seg([{ t: 'Landing', f: function () { S.go('funnel', 0); } },
          { t: 'Memory game', f: function () { S.go('funnel', 6); } },
          { t: 'Paywall', f: function () { demoAnswers(); S.go('sales'); } },
          { t: 'Checkout', f: function () { demoAnswers(); S.go('checkout'); } },
          { t: 'Hand-off', f: function () { demoAnswers(); S.demoProfile(); S.go('success'); } }]),
        h('span.pp-l', { text: 'Holiday code timer (15 min)' }),
        seg([{ t: 'Restart timer', f: function () { st.offerEnds = Date.now() + 15 * 60000; S.save(); S.render(); } },
          { t: 'End it now', f: function () { st.offerEnds = Date.now() - 1; S.save(); S.render(); } }]),
        h('span.pp-l', { text: 'Bank response at checkout' }),
        seg([{ t: 'Approve', on: st.pay.outcome === 'approve', f: function () { st.pay.outcome = 'approve'; S.save(); S.render(); } },
          { t: 'Decline (pick the reason at checkout)', on: st.pay.outcome !== 'approve', f: function () { st.pay.outcome = 'decline'; S.save(); S.render(); } }]),
        h('span.pp-l', { text: 'App' }),
        seg([{ t: 'First day + guide tour', f: function () { S.firstDay(); } },
          { t: 'Sign in on a new phone', f: function () { S.demoProfile(); st.app.signedIn = false; S.appScreen = { name: 'signin' }; S.go('app'); } },
          { t: 'Reminders from the cloud', f: function () { S.demoProfile(); if (!st.app.onboarded) { st.app.onboarded = true; } S.appScreen = null; st.app.tab = 'today'; S.go('app'); S.later(function () { S.showNudges && S.showNudges(); }, 300); } }]),
        h('span.pp-l', { text: 'Data' }),
        seg([{ t: 'Demo: 2 weeks', f: function () { S.fillDemo(); S.appScreen = null; st.app.tab = 'progress'; S.go('app'); } },
          { t: 'Start over', f: function () { S.panelOpen = false; S.reset(); } }]),
        h('button.btn.block.pp-close', { text: 'Close', onclick: close })));
    }
    document.body.appendChild(wrap);
  };

  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && S.panelOpen) { S.panelOpen = false; S.renderPanel(); } });

  function route() {
    var hash = (location.hash || '').slice(1);
    if (hash === 'us') { S.state.market = 'US'; }
    else if (hash === 'de') { S.state.market = 'DE'; }
    else if (hash === 'app') { S.demoProfile(); S.appScreen = null; S.state.view = 'app'; }
    else if (hash === 'paywall') { demoAnswers(); S.state.view = 'sales'; }
    else if (hash === 'funnel') { S.state.view = 'funnel'; S.state.step = 0; }
    S.save();
    S.render();
  }
  S.state = S.load() || S.defaultState();
  S.applyScale();
  route();
  window.addEventListener('hashchange', route);
})();
