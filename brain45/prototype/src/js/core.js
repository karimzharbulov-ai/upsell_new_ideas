/* ===== core: DOM helper, state, storage, i18n, money, sheets, toasts, speech ===== */
var S = (typeof window !== 'undefined' ? window : globalThis).S || {};
(typeof window !== 'undefined' ? window : globalThis).S = S;
S.games = S.games || {};

/* ---------- DOM ---------- */
S.h = function (tag, props) {
  var kids = Array.prototype.slice.call(arguments, 2);
  if (props == null || typeof props !== 'object' || props instanceof Node || Array.isArray(props)) {
    if (props != null) kids.unshift(props);
    props = {};
  }
  var idSplit = tag.split('#');
  var parts = idSplit[0].split('.');
  var el = document.createElement(parts[0] || 'div');
  if (parts.length > 1) el.className = parts.slice(1).join(' ');
  if (idSplit[1]) el.id = idSplit[1];
  for (var k in props) {
    var v = props[k];
    if (v == null || v === false) continue;
    if (k === 'class') el.className = (el.className ? el.className + ' ' : '') + v;
    else if (k === 'text') el.textContent = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k.slice(0, 2) === 'on' && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  S.append(el, kids);
  return el;
};
S.append = function (el, kids) {
  (function add(list) {
    list.forEach(function (k) {
      if (k == null || k === false) return;
      if (Array.isArray(k)) return add(k);
      el.appendChild(k instanceof Node ? k : document.createTextNode(String(k)));
    });
  })(kids);
  return el;
};
S.svg = function (markup, cls) {
  var span = document.createElement('span');
  span.innerHTML = markup.trim();
  var el = span.firstChild;
  if (cls) el.setAttribute('class', cls);
  el.setAttribute('aria-hidden', 'true');
  return el;
};

/* ---------- language & money ---------- */
S.lang = function () { return S.state && S.state.market === 'DE' ? 'de' : 'en'; };
S.T = function (en, de) { return S.lang() === 'de' ? de : en; };
S.prices = {
  // [first period with the holiday code HOLIDAY50 (−50%), price at every renewal]
  // m1 = 1 month (promoted, preselected), w12 = 12 weeks (cheaper per week)
  US: { m1: [9.99, 19.99], w12: [19.99, 39.99] },
  DE: { m1: [9.99, 19.99], w12: [19.99, 39.99] }
};
S.money = function (n, market) {
  market = market || (S.state && S.state.market) || 'US';
  try {
    return market === 'DE'
      ? new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(n)
      : new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);
  } catch (e) { return (market === 'DE' ? '€' : '$') + n.toFixed(2); }
};
S.fmtDate = function (d) {
  try { return d.toLocaleDateString(S.lang() === 'de' ? 'de-DE' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' }); }
  catch (e) { return d.toDateString(); }
};

/* ---------- dates (local, YYYY-MM-DD) ---------- */
S.dkey = function (d) {
  d = d || new Date();
  var m = d.getMonth() + 1, day = d.getDate();
  return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
};
S.addDays = function (key, n) {
  var p = key.split('-');
  var d = new Date(+p[0], +p[1] - 1, +p[2]);
  d.setDate(d.getDate() + n);
  return S.dkey(d);
};
S.today = function () { return S.dkey(new Date()); };
S.addMonths = function (key, n) {
  var p = key.split('-');
  var d = new Date(+p[0], +p[1] - 1, +p[2]);
  var day = d.getDate();
  d.setDate(1); d.setMonth(d.getMonth() + n);
  var last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, last));
  return S.dkey(d);
};
// next charge date for a plan, from a YYYY-MM-DD key
S.nextRenewal = function (plan, fromKey) {
  fromKey = fromKey || S.today();
  return plan === 'w12' ? S.addDays(fromKey, 84) : S.addMonths(fromKey, 1);
};

/* ---------- state ---------- */
var STORE_KEY = 'sharply-proto-v7'; // v7: ad-led funnel, holiday code, cloud guide
S.defaultState = function () {
  return {
    market: 'US',
    ad: 'main',                  // which ad the person came from: main | memory | focus | caregiver
    scale: 1,
    view: 'funnel',
    step: 0,
    answers: { first: null, often: null, feel: null, age: null, goal: null, goals: [], matters: [], sleep: null, move: null, social: null, stress: null, newthing: null, obstacles: [], plays: [], minutes: 10, time: 'morning', email: '', name: '' },
    levers: null,                // ['training', lever, lever] from the quiz
    actions: {},                 // date -> true when today's real-life action is done
    baseline: null,              // mini-test score (memory)
    plan: 'm1',
    offerEnds: null,             // timestamp when the holiday code really ends (15 min after the paywall first shows)
    pay: { method: null, outcome: 'approve', attempts: 0 },
    sub: null,                   // {plan, status, started, renews, price, method}
    app: { onboarded: false, signedIn: true, tab: 'today', coachDone: {}, tour: false, nudges: [] },
    history: [],                 // {d, game, skill, score}
    daily: null,                 // {d, games:[], done:[]}
    streak: { count: 0, last: null, freezes: 1, frozen: [], days: [] },
    levels: {},
    settings: { sound: true, tts: false, reminder: '09:00', voice: 'female', rate: 'slow' },
    family: null
  };
};
S.load = function () {
  try {
    var raw = localStorage.getItem(STORE_KEY);
    if (!raw) return null;
    var st = JSON.parse(raw);
    var base = S.defaultState();
    for (var k in base) if (!(k in st)) st[k] = base[k];
    // older prototype versions sold a 4-week plan; it is now the 1-month plan
    if (st.plan === 'w4') st.plan = 'm1';
    if (st.sub && st.sub.plan === 'w4') st.sub.plan = 'm1';
    return st;
  } catch (e) { return null; }
};
S.save = function () {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(S.state)); } catch (e) { /* storage blocked: keep going in memory */ }
};
S.reset = function () {
  try { localStorage.removeItem(STORE_KEY); } catch (e) {}
  S.state = S.defaultState();
  S.applyScale();
  S.go('funnel', 0);
};
S.applyScale = function () {
  document.documentElement.style.setProperty('--scale', String(S.state.scale || 1));
};

/* ---------- routing (in-memory; '#app' / '#paywall' deep links only) ---------- */
S.views = {};
S.go = function (view, step) {
  S.state.view = view;
  if (step != null) S.state.step = step;
  S.save();
  S.render();
};
S.timers = [];
S.every = function (fn, ms) { var id = setInterval(fn, ms); S.timers.push(id); return id; };
S.later = function (fn, ms) { var id = setTimeout(fn, ms); S.timers.push(id); return id; };
S.clearTimers = function () { S.timers.forEach(function (id) { clearInterval(id); clearTimeout(id); }); S.timers = []; };
S.render = function () {
  S.clearTimers();
  if (S.cleanup) { try { S.cleanup(); } catch (e) {} S.cleanup = null; }
  if (S.speakStop) S.speakStop();
  Array.prototype.forEach.call(document.querySelectorAll('body > .sheet-wrap'), function (el) { el.remove(); }); // sheets opened on the website
  var root = document.getElementById('root');
  var view = S.views[S.state.view] ? S.state.view : 'funnel';
  root.innerHTML = '';
  document.body.classList.toggle('is-app', view === 'app');
  document.body.classList.toggle('is-site', view !== 'app');
  root.appendChild(S.views[view]());
  if (view !== 'app') window.scrollTo(0, 0);
  if (S.renderPanel) S.renderPanel();
};

/* ---------- toast, sheet ---------- */
S.surface = function () { return document.querySelector('.phone') || document.body; };
S.toast = function (msg) {
  var old = document.querySelector('.toast'); if (old) old.remove();
  var t = S.h('div.toast', { role: 'status', text: msg });
  S.surface().appendChild(t);
  setTimeout(function () { t.remove(); }, 2600);
};
S.sheet = function (opts) {
  var wrap = S.h('div.sheet-wrap');
  var close = function () { wrap.remove(); if (opts.onClose) opts.onClose(); };
  var sheet = S.h('div.sheet', { role: 'dialog', 'aria-modal': 'true', 'aria-label': opts.title },
    S.h('div.sheet-h', S.h('h2', { text: opts.title }),
      S.h('button.icon-btn', { 'aria-label': S.T('Close', 'Schließen'), onclick: close }, S.svg(S.icons.close))),
    opts.body,
    opts.actions ? S.h('div.stack', opts.actions.map(function (a) {
      return S.h('button.btn.block' + (a.kind ? '.' + a.kind : ''), {
        text: a.label, onclick: function () { if (!a.keep) wrap.remove(); a.onClick && a.onClick(); }
      });
    })) : null);
  wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });
  wrap.appendChild(sheet);
  S.surface().appendChild(wrap);
  var first = sheet.querySelector('button, input'); if (first) first.focus({ preventScroll: true });
  return { close: close, el: sheet };
};

/* ---------- speech: a calm, natural voice, read slowly, sentence by sentence ----------
   Default is a calm female voice: the device's best "natural" / "enhanced" voice is picked first,
   because the plain default voices sound robotic. Speed is slowed and sentences get short pauses,
   which older listeners follow more easily. Some people with age-related hearing loss hear a lower
   voice better, so Settings also offers a lower male voice and a normal speed. In production the
   app would use recorded or neural (studio) audio; the prototype uses the voices on the device. */
var VOICES = {
  en: {
    female: ['Ava (Premium)', 'Ava (Enhanced)', 'Zoe (Premium)', 'Zoe (Enhanced)', 'Allison (Enhanced)', 'Samantha (Enhanced)', 'Microsoft Aria Online', 'Microsoft Jenny Online', 'Google US English', 'Samantha', 'Ava', 'Allison', 'Karen', 'Moira', 'Serena', 'Microsoft Zira'],
    male: ['Evan (Enhanced)', 'Nathan (Enhanced)', 'Tom (Enhanced)', 'Microsoft Guy Online', 'Microsoft Davis Online', 'Google UK English Male', 'Daniel', 'Tom', 'Alex', 'Microsoft David']
  },
  de: {
    female: ['Anna (Premium)', 'Anna (Enhanced)', 'Petra (Premium)', 'Petra (Enhanced)', 'Helena (Enhanced)', 'Microsoft Katja Online', 'Microsoft Amala Online', 'Google Deutsch', 'Anna', 'Petra', 'Helena', 'Microsoft Hedda', 'Microsoft Katja'],
    male: ['Markus (Enhanced)', 'Yannick (Enhanced)', 'Microsoft Conrad Online', 'Microsoft Killian Online', 'Markus', 'Yannick', 'Viktor', 'Microsoft Stefan']
  }
};
S.pickVoice = function () {
  try {
    var all = window.speechSynthesis.getVoices() || [];
    var lang = S.lang(), pref = (S.state.settings && S.state.settings.voice) === 'male' ? 'male' : 'female';
    var mine = all.filter(function (v) { return (v.lang || '').toLowerCase().indexOf(lang) === 0; });
    var wanted = VOICES[lang][pref], other = VOICES[lang][pref === 'male' ? 'female' : 'male'];
    for (var i = 0; i < wanted.length; i++) {
      var w = wanted[i].toLowerCase();
      var hit = mine.filter(function (v) { return v.name.toLowerCase().indexOf(w) === 0; })[0];
      if (hit) return hit;
    }
    var looksOther = function (v) { return other.some(function (o) { return v.name.toLowerCase().indexOf(o.toLowerCase()) === 0; }); };
    return mine.filter(function (v) { return /natural|enhanced|premium/i.test(v.name) && !looksOther(v); })[0]
      || mine.filter(function (v) { return !looksOther(v); })[0] || mine[0] || null;
  } catch (e) { return null; }
};
try { if ('speechSynthesis' in window) { window.speechSynthesis.getVoices(); window.speechSynthesis.addEventListener('voiceschanged', function () {}); } } catch (e) {}
S.speak = function (text) {
  try {
    if (!('speechSynthesis' in window)) { S.toast(S.T('Reading aloud is not available in this browser', 'Vorlesen ist in diesem Browser nicht verfügbar')); return; }
    var synth = window.speechSynthesis;
    synth.cancel();
    var voice = S.pickVoice();
    var slow = !S.state.settings || S.state.settings.rate !== 'normal';
    var parts = String(text).match(/[^.!?]+[.!?]*/g) || [String(text)];
    parts.forEach(function (p) {
      p = p.trim(); if (!p) return;
      var u = new SpeechSynthesisUtterance(p);
      u.lang = S.lang() === 'de' ? 'de-DE' : 'en-US';
      if (voice) u.voice = voice;
      u.rate = slow ? 0.85 : 0.97;
      u.pitch = 1;
      synth.speak(u);
    });
  } catch (e) { /* ignore */ }
};
S.speakStop = function () { try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) {} };

/* ---------- small utils ---------- */
S.shuffle = function (a, rnd) {
  rnd = rnd || Math.random;
  a = a.slice();
  for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
};
S.clamp = function (v, lo, hi) { return Math.max(lo, Math.min(hi, v)); };
S.copy = function (text, fallbackEl) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return sel(); });
    }
  } catch (e) {}
  return Promise.resolve(sel());
  function sel() {
    if (fallbackEl) { var r = document.createRange(); r.selectNodeContents(fallbackEl); var s = window.getSelection(); s.removeAllRanges(); s.addRange(r); }
    return false;
  }
};
