'use strict';
/* 자랑스러운 한국인 – study app. All data comes from window.BOOK (built from content/*.txt). */
const B = window.BOOK;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])).replace(/\u2028([^]*)$/, '<br><span class="tl2">$1</span>');
const pad3 = n => String(n).padStart(3, '0');
const img = p => `pages/${pad3(p)}.jpg`;
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const dayNum = s => Math.round(new Date(s + 'T00:00:00').getTime() / 864e5);
const addDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const lessonByN = n => B.lessons.find(L => L.n === n);
const lessonOfPage = p => B.lessons.find(L => p >= L.from && p <= L.to);
const wongo = (t, cls = '') => `<span class="wongo ${cls}" style="--n:${[...t].length}" lang="ko" aria-label="${esc(t)}">${[...t].map(c => `<i>${c === ' ' ? '' : esc(c)}</i>`).join('')}</span>`;
const lessonLabel = L => L.n === 0 ? 'Intro' : `Lesson ${L.n}`;

/* ---------- persistent state ---------- */
const KEY = 'proud-korean-state-v1';
const S = Object.assign({
  srs: {}, starred: {}, done: {}, lastPage: {}, quizBest: {}, iv: {}, log: {},
  settings: { theme: 'light', showEn: true, romanize: true, fontSize: 16, newPerDay: 20, dir: 'ko-en', examDate: '' },
  last: null
}, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })());
S.settings = Object.assign({ theme: 'light', showEn: true, romanize: true, fontSize: 16, newPerDay: 20, dir: 'ko-en', examDate: '' }, S.settings);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
// Content translation language: 'en', 'uz', 'vi' or 'zh'. The book data carries English; window.TL (tl/<lang>.js, loaded by i18n.js)
// maps English -> the chosen language, window.EN_FIX (en-fix.js) corrects English.
// Applied once at start (changing it reloads the app).
const TLANG = ['uz', 'vi', 'zh'].includes(S.settings.tlang) ? S.settings.tlang : 'en';
const TL_LABEL = (window.LANG_NAMES || { en: 'English' })[TLANG] || 'Translation';
// "English" in English interface sentences: the translation language when the interface is English
const IS_DESKTOP = /Electron/i.test(navigator.userAgent);
const TLN = (window.UILANG || 'en') === 'en' ? TL_LABEL : 'English';
(() => {
  const UZ = window.TL || {}, FIX = window.EN_FIX || {};
  if (TLANG === 'en' ? !Object.keys(FIX).length : !Object.keys(UZ).length) return;
  // English mode only takes the reviewer's English corrections
  const tr = en => { if (typeof en !== 'string' || !en) return en; const k = en.trim(); if (TLANG === 'en') return FIX[k] || en; return UZ[k] || FIX[k] || en; };
  const KEYS = /^(en|qen|aen|desc|summary)$/;
  const walk = o => { if (Array.isArray(o)) return o.forEach(walk); if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) { if (KEYS.test(k) && typeof v === 'string') o[k] = tr(v); else if (typeof v === 'object') walk(v); } };
  walk(B);
  // lesson titles sit in one-line headers: keep them on one line
  for (const L of B.lessons) { if (TLANG === 'both' && typeof L.en === 'string') L.en = L.en.replace('\u2028', ' · '); if (L.story) L.story = L.story.map(tr); for (const P of L.pages) for (const l of P.lines) l[1] = tr(l[1]); }
  for (const w of B.words) if (w.ex) w.ex[1] = tr(w.ex[1]);
})();
const logStudy = (n = 1) => { const t = today(); S.log[t] = (S.log[t] || 0) + n; save(); };
function streak() {
  let n = 0; const d = new Date();
  if (!S.log[today()]) d.setDate(d.getDate() - 1);
  for (;;) { const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; if (!S.log[k]) break; n++; d.setDate(d.getDate() - 1); }
  return n;
}
function applySettings() {
  document.documentElement.dataset.theme = S.settings.theme;
  document.documentElement.style.setProperty('--fs', S.settings.fontSize + 'px');
}
applySettings();

function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 1800); }

/* ---------- Korean romanization (Revised Romanization, approximate) ---------- */
const RI = ['g', 'kk', 'n', 'd', 'tt', 'r', 'm', 'b', 'pp', 's', 'ss', '', 'j', 'jj', 'ch', 'k', 't', 'p', 'h'];
const RV = ['a', 'ae', 'ya', 'yae', 'eo', 'e', 'yeo', 'ye', 'o', 'wa', 'wae', 'oe', 'yo', 'u', 'wo', 'we', 'wi', 'yu', 'eu', 'ui', 'i'];
const RF = ['', 'k', 'k', 'k', 'n', 'n', 'n', 't', 'l', 'k', 'm', 'l', 'l', 'l', 'p', 'l', 'm', 'p', 'p', 't', 't', 'ng', 't', 't', 'k', 't', 'p', 't'];
// final consonant split when followed by ㅇ (liaison): [stays, moves]
const LIA = { 1: ['', 'g'], 2: ['', 'kk'], 3: ['k', 's'], 4: ['', 'n'], 5: ['n', 'j'], 6: ['n', ''], 7: ['', 'd'], 8: ['', 'r'], 9: ['l', 'g'], 10: ['l', 'm'], 11: ['l', 'b'], 12: ['l', 's'], 13: ['l', 't'], 14: ['l', 'p'], 15: ['l', ''], 16: ['', 'm'], 17: ['', 'b'], 18: ['p', 's'], 19: ['', 's'], 20: ['', 'ss'], 21: ['ng', ''], 22: ['', 'j'], 23: ['', 'ch'], 24: ['', 'k'], 25: ['', 't'], 26: ['', 'p'], 27: ['', ''] };
function romanize(str) {
  const out = []; const chars = [...str];
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i].charCodeAt(0);
    if (c < 0xAC00 || c > 0xD7A3) { out.push(chars[i]); continue; }
    const s = c - 0xAC00, ini = Math.floor(s / 588), med = Math.floor((s % 588) / 28), fin = s % 28;
    let I = RI[ini];
    if (out._carry !== undefined) { I = out._carry; delete out._carry; }
    if (out._ll) { I = 'l'; delete out._ll; }
    let F = RF[fin];
    const nc = (chars[i + 1] || '').charCodeAt(0);
    if (fin && nc >= 0xAC00 && nc <= 0xD7A3) {
      const nini = Math.floor((nc - 0xAC00) / 588);
      if (nini === 11) { const [st, mv] = LIA[fin]; F = st; out._carry = mv; }
      else if (nini === 5 && (F === 'l' || F === 'n')) { F = 'l'; out._ll = true; }       // ㄹ/ㄴ + ㄹ → ll
      else if (nini === 2 || nini === 6) { if (F === 'k') F = 'ng'; else if (F === 't') F = 'n'; else if (F === 'p') F = 'm'; else if (F === 'l' && nini === 2) { F = 'l'; out._ll = true; } }
    }
    out.push(I + RV[med] + F);
  }
  return out.join('').replace(/\s+/g, ' ');
}

/* ---------- icons (Lucide-style, MIT) ---------- */
const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
  book: '<path d="M2 4h7a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H2z"/><path d="M22 4h-7a3 3 0 0 0-3 3v14a2 2 0 0 1 2-2h8z"/>',
  library: '<rect x="3" y="3" width="7" height="18" rx="1.5"/><rect x="14" y="3" width="7" height="18" rx="1.5"/><path d="M6.5 7h0M17.5 7h0"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/>',
  layers: '<rect x="3" y="7" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8"/>',
  pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
  music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  play: '<path d="M7 4.5v15l13-7.5z"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
  volume: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
  star: '<path d="m12 2.5 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/>',
  chev: '<path d="m6 9 6 6 6-6"/>', left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>',
  marker: '<path d="m9 11-6 6v3h9l3-3"/><path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/>',
  zin: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3M11 8v6M8 11h6"/>', zout: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3M8 11h6"/>',
  fit: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  flame: '<path d="M12 22a7 7 0 0 0 7-7c0-4-3-6-4-9-1 2-2 3-4 3 0-2 0-4-1-6-3 3-5 7-5 12a7 7 0 0 0 7 7z"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  shuffle: '<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  repeat: '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
  sparkle: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/>'
};
const ic = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24">${ICONS[n] || ''}</svg>`;
const pb = (text, voice = 'f', title = 'Listen') => `<button class="play-btn" data-say="${esc(text)}"${voice !== 'f' ? ` data-voice="${voice}"` : ''} title="${title}">${ic('play')}</button>`;

/* ---------- speech: two bundled natural voices (CosyVoice3, Qwen3-TTS), Windows voice as fallback ---------- */
const AUDIO = window.AUDIO || {};
// preview builds still carry the old one-folder audio (keys 'f|text' / 'm|text')
const LEGACY_AUDIO = Object.keys(AUDIO).some(k => k[1] === '|');
const VOICES = { cosy: 'Woman (CosyVoice3)', qm: 'Man, teacher (Qwen3-TTS)' };
// 'f' = the learner's chosen voice, 'm' = the interviewer, read by the other voice
// voices actually shipped in this build (audio-index.js sets window.AUDIO_VOICES); with one voice it reads everything
const HAVE_VOICES = (window.AUDIO_VOICES || Object.keys(VOICES)).filter(v => VOICES[v]);
const voiceDir = v => { if (HAVE_VOICES.length === 1) return HAVE_VOICES[0]; const main = VOICES[S.settings.voice] ? S.settings.voice : 'cosy'; return v === 'm' ? (main === 'cosy' ? 'qm' : 'cosy') : main; };
const player = new Audio(); player.preload = 'auto';
let playToken = 0, koVoice = null;
function pickVoice() { const vs = speechSynthesis.getVoices(); koVoice = vs.find(v => /ko[-_]KR/i.test(v.lang)) || vs.find(v => /^ko/i.test(v.lang)) || null; }
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
function stopSpeech() {
  playToken++; player.onended = null; player.onerror = null; player.pause();
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  $$('.play-btn.on').forEach(b => b.classList.remove('on'));
}
function speak(text, rate = 1, onend, voice = 'f', btn) {
  stopSpeech(); const tok = playToken; const t = String(text).trim();
  const id = LEGACY_AUDIO ? (AUDIO[(voice === 'm' ? 'm|' : 'f|') + t] || AUDIO['f|' + t]) : AUDIO[t];
  const done = () => { if (tok !== playToken) return; btn && btn.classList.remove('on'); onend && onend(); };
  btn && btn.classList.add('on');
  if (id) {
    player.src = LEGACY_AUDIO ? `audio/${id}.ogg` : `audio/${voiceDir(voice)}/${id}.ogg`; player.preservesPitch = true;
    player.defaultPlaybackRate = player.playbackRate = rate * (S.settings.speechRate || 1);
    player.onended = done; player.onerror = done; player.play().catch(done); return;
  }
  if (!('speechSynthesis' in window)) return done();
  const u = new SpeechSynthesisUtterance(t.replace(/[~()]/g, ' '));
  u.lang = 'ko-KR'; u.rate = 0.9 * rate * (S.settings.speechRate || 1); if (koVoice) u.voice = koVoice;
  u.onend = done; speechSynthesis.speak(u);
}
// play several clips one after another; onLine(i) is called before each (and with -1 at the end)
function speakSeq(texts, { rate = 1, voice = 'f', onLine, onDone } = {}) {
  let i = 0;
  const step = () => {
    if (i >= texts.length) { onLine && onLine(-1); onDone && onDone(); return; }
    onLine && onLine(i);
    speak(texts[i], rate, () => { i++; step(); }, voice);
  };
  step();
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-say]'); if (!b) return;
  e.stopPropagation(); e.preventDefault();
  if (b.classList.contains('on')) { stopSpeech(); return; }
  speak(b.dataset.say, b.dataset.rate ? +b.dataset.rate : 1, null, b.dataset.voice || 'f', b);
});

/* ---------- spaced repetition (SM-2 style) ---------- */
const card = ko => S.srs[ko];
function review(ko, q) { // q: 0 again, 1 hard, 2 good, 3 easy
  const c = S.srs[ko] || { ease: 2.5, ivl: 0, reps: 0, lapses: 0, due: today() };
  if (q === 0) { c.reps = 0; c.ivl = 0; c.lapses++; c.ease = Math.max(1.3, c.ease - 0.2); c.due = today(); }
  else {
    c.reps++;
    if (c.reps === 1) c.ivl = q === 3 ? 4 : q === 2 ? 2 : 1;
    else if (c.reps === 2) c.ivl = q === 1 ? 3 : q === 3 ? 8 : 6;
    else c.ivl = Math.max(c.ivl + 1, Math.round(c.ivl * c.ease * (q === 1 ? 0.8 : q === 3 ? 1.3 : 1)));
    c.ease = Math.max(1.3, c.ease + (q === 1 ? -0.15 : q === 3 ? 0.15 : 0));
    c.due = addDays(c.ivl);
  }
  c.seen = today(); S.srs[ko] = c; logStudy(); save();
}
const isDue = ko => S.srs[ko] && S.srs[ko].due <= today();
const level = ko => { const c = S.srs[ko]; if (!c) return 'new'; if (c.ivl >= 21) return 'mastered'; if (c.reps > 0) return 'learning'; return 'again'; };
const levelPill = ko => ({ new: '<span class="pill lvl">new</span>', again: '<span class="pill red lvl">again</span>', learning: '<span class="pill amber lvl">learning</span>', mastered: '<span class="pill green lvl">mastered</span>' })[level(ko)];
const dueCount = () => Object.keys(S.srs).filter(isDue).length;
const newToday = () => Object.values(S.srs).filter(c => c.first === today()).length;
function updateBadge() { const n = dueCount(); $('#due-badge').textContent = n ? n : ''; }

/* ---------- router ---------- */
const routes = {};
let cleanup = null;
function go(h) { location.hash = h; }
function render() {
  if (cleanup) { cleanup(); cleanup = null; }
  stopSpeech();
  const [name, ...args] = (location.hash.slice(1) || 'home').split('/');
  $$('#sidebar a').forEach(a => a.classList.toggle('active', a.dataset.nav === name || (name === 'lesson' && a.dataset.nav === 'lessons')));
  const v = $('#view'); v.scrollTop = 0;
  (routes[name] || routes.home)(v, ...args.map(decodeURIComponent));
  updateBadge();
}
window.addEventListener('hashchange', render);
function onKeys(fn) { const h = e => { if (e.target.matches('input,select,textarea')) return; fn(e); }; document.addEventListener('keydown', h); const prev = cleanup; cleanup = () => { document.removeEventListener('keydown', h); prev && prev(); }; }

/* ---------- HOME ---------- */
routes.home = v => {
  const lessons = B.lessons.filter(L => L.n > 0);
  const doneN = lessons.filter(L => S.done[L.n]).length;
  const learned = Object.values(S.srs).filter(c => c.reps > 0).length;
  const mastered = Object.values(S.srs).filter(c => c.ivl >= 21).length;
  const ivTotal = B.interview.reduce((a, c) => a + c.items.length, 0);
  const ivOk = Object.values(S.iv).filter(x => x === 'ok').length;
  const due = dueCount();
  const last = S.last && lessonByN(S.last.n);
  let countdown = '';
  if (S.settings.examDate) { const d = dayNum(S.settings.examDate) - dayNum(today()); countdown = d >= 0 ? `<b>${d}</b> day${d === 1 ? '' : 's'} until your interview` : 'Interview date has passed'; }
  const nextL = B.lessons.find(L => !S.done[L.n]);
  v.innerHTML = `<div class="page">
    <header class="home-head">
      <img class="cover" src="${img(1)}" alt="Book cover of 자랑스러운 한국인">
      <div class="home-title">
        <h1 aria-label="자랑스러운 한국인">${wongo('자랑스러운 한국인', 'title')}</h1>
        <p class="lede">Your study copy of the naturalization booklet. Read each page with ${TLN} beside it, learn every word, and practise the interview out loud.</p>
        ${countdown ? `<p class="countdown">${countdown}</p>` : ''}
        <div class="row">${last ? `<a class="btn primary" href="#lesson/${last.n}/${S.last.p}">${ic('book')} Continue ${lessonLabel(last)}, page ${S.last.p}</a>` : `<a class="btn primary" href="#lesson/0">${ic('book')} Start the book</a>`}<a class="btn" href="#interview/mock">${ic('mic')} Mock interview</a></div>
      </div>
    </header>
    <div class="stats">
      <div class="stat"><span class="num">${doneN}<small> / ${lessons.length}</small></span><span class="lbl">Lessons completed</span><div class="bar"><i style="width:${doneN / lessons.length * 100}%"></i></div></div>
      <div class="stat"><span class="num">${learned}<small> / ${B.words.length}</small></span><span class="lbl">Words studied, ${mastered} mastered</span><div class="bar"><i style="width:${learned / B.words.length * 100}%"></i></div></div>
      <a class="stat" href="#cards"><span class="num${due ? ' due' : ''}">${due}</span><span class="lbl">${due ? 'Flashcards due today. Review now' : 'Flashcards due today. All caught up'}</span></a>
      <div class="stat"><span class="num">${ivOk}<small> / ${ivTotal}</small></span><span class="lbl">Interview answers you know</span><div class="bar"><i style="width:${ivOk / ivTotal * 100}%"></i></div></div>
    </div>
    <div class="grid g2" style="margin-top:16px">
      <div class="card">
        <div class="section-title"><h2 style="margin:0">${ic('target')} Next step</h2></div>
        ${last ? `<p style="line-height:1.6">You were reading <b>${lessonLabel(last)}</b>, <span class="ko">${esc(last.ko.replace(/^\d+\.\s*/, ''))}</span>, on page ${S.last.p}.</p>` : `<p style="line-height:1.6">Start with the introduction, then go through the 15 lessons in order. Each lesson takes about 20 minutes.</p>`}
        <div class="row">
        ${nextL && (!last || nextL.n !== last.n) ? `<a class="btn" href="#lesson/${nextL.n}">Next unfinished: ${lessonLabel(nextL)}</a>` : ''}</div>
      </div>
      <div class="card">
        <div class="row" style="gap:18px"><div class="ring" style="--p:${Math.min(100, streak() / 30 * 100)}"><div>${streak()}</div></div>
        <div style="flex:1;min-width:200px"><div style="font-weight:800;font-size:18px">${ic('flame')} ${streak()}-day streak</div><div class="muted" style="font-size:14px;margin-top:2px">${S.log[today()] || 0} study actions today</div>
        <div style="margin-top:12px" class="row"><label class="muted" style="font-size:13px;font-weight:600">${ic('calendar')} Interview date</label><input type="date" id="exam" value="${esc(S.settings.examDate)}"></div>
        ${countdown ? `<div style="margin-top:8px;font-size:14px">${countdown}</div>` : ''}</div></div>
      </div>
    </div>
    <h2>${ic('mic')} The interview at a glance</h2>
    <div class="card">
      <p style="margin-top:0;line-height:1.6">Two interviewers test you in six areas. <b>Failing any one area means failing the interview</b>, and you get 2 attempts in total.</p>
      <div class="grid g3" style="gap:20px">
        ${[['한국어 능력', 'Korean ability', 'Read a passage aloud and answer questions about it.'], ['대한민국 국민의 자세', 'Attitude as a citizen', '5 questions: holidays, manners, rights and duties, symbols, historic sites.'], ['자유민주적 기본질서에의 신념', 'Belief in liberal democracy', '5 questions: sovereignty, participation, state agencies, duties.'], ['국민으로서의 기본소양', 'Basic knowledge', '5 questions: family titles, holiday food and games, independence activists, hospitals.'], ['애국가 가창', 'Singing the anthem', 'Stand and sing Aegukga with correct lyrics, pitch and rhythm.'], ['예의 및 태도', 'Manners and attitude', 'Neat clothes, a sincere and serious attitude.']].map((a, i) => `<div class="area"><div class="num">${i + 1}</div><div><div class="ko" style="font-weight:750">${a[0]}</div><div class="muted" style="font-size:12.5px;font-weight:600">${a[1]}</div><div style="font-size:14px;margin-top:6px;line-height:1.5;color:var(--ink2)">${a[2]}</div></div></div>`).join('')}
      </div>
      <div class="row" style="margin-top:20px"><a class="btn primary" href="#interview">Practise interview questions</a><a class="btn" href="#interview/mock">Start a mock interview</a><a class="btn" href="#anthem">Learn the anthem</a></div>
    </div>
    <h2>${ic('sparkle')} Suggested daily routine</h2>
    <div class="grid g4">
      ${[['book', '', 'Read', 'Read one lesson: the real page on the left, Korean and English on the right. Tap ▶ to hear each sentence.'], ['layers', 'green', 'Learn words', `Open the lesson's Words tab and add them to your flashcards (${S.settings.newPerDay} new words a session).`], ['repeat', 'red', 'Review', 'Do your due flashcards every day. Each word comes back just before you would forget it.'], ['mic', 'amber', 'Speak', 'Answer 5 interview questions out loud and sing the anthem once.']].map(([i, c, t, d]) => `<div class="card tile step"><div class="ic-wrap ${c}">${ic(i)}</div><div class="t-ko">${t}</div><div class="t-en">${d}</div></div>`).join('')}
    </div>
  </div>`;
  $('#exam').onchange = e => { S.settings.examDate = e.target.value; save(); render(); };
};

/* ---------- LESSONS LIST ---------- */
routes.lessons = v => {
  v.innerHTML = `<div class="page"><h1>Lessons <span class="ko muted">단원</span></h1><p class="sub">The book has an introduction and 15 lessons. Click a lesson to open it with the real book pages beside the text.</p>
  <div class="grid g3">${B.lessons.map(L => {
    const words = L.vocab.length, studied = L.vocab.filter(w => S.srs[w.ko] && S.srs[w.ko].reps > 0).length;
    return `<a class="card lesson-card" href="#lesson/${L.n}"><img src="${img(L.n === 0 ? 1 : L.from)}" loading="lazy" alt=""><div style="min-width:0">
      <div class="no">${L.n === 0 ? 'Introduction' : 'Lesson ' + L.n}</div><div class="t-ko">${esc(L.ko.replace(/^\d+\.\s*/, ''))}</div><div class="t-en">${esc(L.en)}</div>
      <div class="meta"><span class="pill">p. ${L.from}–${L.to}</span><span class="pill blue">${words} words</span>${L.quiz.length ? `<span class="pill">${L.quiz.length} quiz Qs</span>` : ''}${S.done[L.n] ? '<span class="seal" title="Completed">완료</span>' : ''}${S.quizBest[L.n] != null ? `<span class="pill amber">quiz ${S.quizBest[L.n]}%</span>` : ''}</div>
      <div class="bar" style="margin-top:10px" title="words studied"><i style="width:${words ? studied / words * 100 : 0}%"></i></div></div></a>`;
  }).join('')}</div></div>`;
};

/* ---------- LESSON VIEW (split) ---------- */
function lineHTML([k, e, wi], i) {
  const rom = S.settings.romanize ? `<div class="r">${esc(romanize(k))}</div>` : '';
  const n = (wi || []).length;
  return `<div class="line${n ? ' has-v' : ''}" data-i="${i}"><div style="min-width:0;flex:1"><div class="k">${esc(k)}</div>${rom}<div class="e">${esc(e)}</div></div>
    <div class="tools">${n ? `<button class="vcount" aria-expanded="false" title="Show the ${n} words in this sentence" aria-label="Show the ${n} words in this sentence">${ic('chev')}${n}</button>` : ''}${pb(k)}</div></div>`;
}
function lineVocabHTML(wi) {
  return `<div class="lv">${wi.map(j => B.words[j]).map(w => `<div class="lv-row"><span class="lv-k">${w.key ? '<span class="keydot"></span>' : ''}${esc(w.ko)}</span><span class="lv-r">${esc(romanize(w.ko))}</span><span class="lv-e">${esc(w.en)}</span>${pb(w.ko)}</div>`).join('')}</div>`;
}
// hover a sentence: its place on the book page lights up; hover the page: its sentence lights up
function linkBook(viewer, root) {
  let sticky = null, t = null;
  const lineEl = i => root.querySelector(`.line[data-i="${i}"]`);
  const rest = () => viewer.highlight(sticky);
  root.addEventListener('mouseover', e => { const l = e.target.closest('.line'); if (!l || !root.contains(l)) return; clearTimeout(t); viewer.highlight(+l.dataset.i); });
  root.addEventListener('mouseleave', () => { t = setTimeout(rest, 120); });
  root.addEventListener('click', e => { const l = e.target.closest('.line'); if (!l) return; setTimeout(() => { sticky = l.classList.contains('open') ? +l.dataset.i : (sticky === +l.dataset.i ? null : sticky); viewer.highlight(sticky ?? +l.dataset.i, { scroll: true }); }, 0); });
  viewer.onBox((what, i) => {
    $$('.line.linked', root).forEach(x => x.classList.remove('linked'));
    if (what === 'enter') { const l = lineEl(i); if (l) { l.classList.add('linked'); l.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } }
    if (what === 'leave') rest();
    if (what === 'click') { const l = lineEl(i); if (l && !l.classList.contains('open')) l.click(); }
  });
  return { reset: () => { sticky = null; }, play: i => viewer.highlight(i ?? sticky, { scroll: true }) };
}
function bindLineWords(root, lines) {
  $$('.line', root).forEach(el => el.onclick = ev => {
    if (ev.target.closest('a,[data-say],.lv')) return;
    if (ev.target.closest('button') && !ev.target.closest('.vcount')) return;
    if (ev.target.closest('.e') && el.closest('.hide-en')) return;
    const wi = lines[+el.dataset.i][2] || [];
    const open = el.classList.contains('open');
    if (open) el.closest('.split')?.classList.remove('focus-text');
    $$('.line.open', root).forEach(x => { x.classList.remove('open'); $('.lv', x)?.remove(); $('.vcount', x)?.setAttribute('aria-expanded', 'false'); });
    if (!open && wi.length) {
      el.classList.add('open'); el.insertAdjacentHTML('beforeend', lineVocabHTML(wi)); $('.vcount', el)?.setAttribute('aria-expanded', 'true');
      el.closest('.split')?.classList.add('focus-text');
      setTimeout(() => { const sc = el.closest('.text-scroll'); if (!sc) return; const lv = $('.lv', el), sr = sc.getBoundingClientRect(); const tb = $('.toolbar', sc); const top = (tb ? tb.getBoundingClientRect().bottom : sr.top) + 6;
        const er = el.getBoundingClientRect(), lr = lv.getBoundingClientRect();
        let d = 0; if (lr.top > sr.bottom - 120) d = Math.min(lr.top - top - 40, er.top - top + (er.height > 0 ? 0 : 0)); else if (er.top < top) d = er.top - top;
        if (isPhone() && lr.top > sr.bottom - 120) d = lr.top - top - 40;
        if (d) sc.scrollBy({ top: d, behavior: 'smooth' }); }, 260);
    }
  });
}
const PHONE_MQ = '(max-width: 760px)';
const isPhone = () => matchMedia(PHONE_MQ).matches;
function splitter(v, key) {
  const wrap = $('.split', v), bp = $('.book-pane', wrap), tp = $('.text-pane', wrap), sp = $('.splitter', wrap);
  const sizes = S.settings.split || (S.settings.split = {});
  const mk = () => isPhone() ? key + '_m' : key;
  const apply = f => { bp.style.flex = `0 1 ${f * 100}%`; tp.style.flex = '1 1 0'; };
  const reset = () => { bp.style.flex = tp.style.flex = ''; if (sizes[mk()]) apply(sizes[mk()]); };
  reset(); const mq = matchMedia(PHONE_MQ); mq.addEventListener('change', reset);
  const prevC = cleanup; cleanup = () => { mq.removeEventListener('change', reset); prevC && prevC(); };
  sp.setAttribute('role', 'separator'); sp.tabIndex = 0; sp.setAttribute('aria-label', 'Resize the book and text panes');
  sp.addEventListener('keydown', e => {
    const d = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key]; if (!d) return;
    e.preventDefault(); e.stopPropagation();
    const r = wrap.getBoundingClientRect(), cur = isPhone() ? bp.getBoundingClientRect().height / r.height : bp.getBoundingClientRect().width / r.width;
    const f = Math.min(.8, Math.max(.15, cur + d * .05)); sizes[mk()] = f; apply(f); save();
  });
  sp.addEventListener('pointerdown', e => {
    e.preventDefault(); sp.setPointerCapture(e.pointerId); document.body.classList.add('resizing');
    const r = wrap.getBoundingClientRect();
    const move = ev => { let f; if (isPhone()) f = Math.min(.8, Math.max(.12, (ev.clientY - r.top) / r.height)); else { const lo = Math.max(.2, 320 / r.width), hi = Math.min(.8, 1 - 440 / r.width); f = Math.min(hi, Math.max(lo, (ev.clientX - r.left) / r.width)); } sizes[mk()] = f; apply(f); };
    const up = () => { sp.removeEventListener('pointermove', move); sp.removeEventListener('pointerup', up); document.body.classList.remove('resizing'); save(); };
    sp.addEventListener('pointermove', move); sp.addEventListener('pointerup', up);
  });
  sp.addEventListener('dblclick', () => { delete sizes[mk()]; bp.style.flex = tp.style.flex = ''; save(); });
}
let bvSeq = 0;
const BOXES = window.BOXES || {};
function bookViewer(container, pages, startIdx, onChange) {
  // container gets head+scroll+thumbs; pages = list of page numbers
  let idx = Math.max(0, startIdx), zoom = 0; // 0 = fit
  container.innerHTML = `<div class="pane-head"><span class="pill red">${ic('book')} Book</span><span class="title" id="bv-title"></span>
    <span style="flex:1"></span><button class="btn small ghost bv-mark" data-a="mark" title="Highlight the sentence on the page" aria-pressed="${S.settings.hlOff ? 'false' : 'true'}">${ic('marker')}<span class="lbl"> Marker</span></button><button class="btn icon small ghost" data-a="zout" title="Zoom out">${ic('zout')}</button><button class="btn small ghost" data-a="fit" title="Fit page">${ic('fit')} Fit</button><button class="btn icon small ghost" data-a="zin" title="Zoom in">${ic('zin')}</button><button class="btn small primary bv-close" data-a="close" title="Close">✕ Close</button></div>
    <div class="book-stage"><div class="book-scroll"><div class="pg"><img alt="book page"><svg class="hl-svg" viewBox="0 0 1122 1535" preserveAspectRatio="none" aria-hidden="true"><defs><mask id="hlm${++bvSeq}" maskUnits="userSpaceOnUse"><rect x="0" y="0" width="1122" height="1535" fill="#fff"/><g class="hl-holes"></g></mask></defs><rect class="hl-dim" x="0" y="0" width="1122" height="1535" mask="url(#hlm${bvSeq})"/><g class="hl-rings"></g><g class="hl-hits"></g></svg></div></div>
    <button class="page-arrow l" data-a="prev" title="Previous page (←)">${ic('left')}</button><button class="page-arrow r" data-a="next" title="Next page (→)">${ic('right')}</button><div class="page-count" id="bv-count"></div><div class="bv-hint">Tap to enlarge</div></div><div class="thumbs">${pages.map((p, i) => `<button data-i="${i}" title="Page ${p}"><img src="${img(p)}" loading="lazy" alt=""><span>${p}</span></button>`).join('')}</div>`;
  const sc = $('.book-scroll', container), im = $('img', sc), svg = $('.hl-svg', sc);
  document.body.classList.toggle('hl-off', !!S.settings.hlOff);
  const NS = 'http://www.w3.org/2000/svg', holes = $('.hl-holes', svg), rings = $('.hl-rings', svg), hits = $('.hl-hits', svg);
  let hlLine = null, onBox = null;
  const pad = 10;
  const geo = (el, [x, y, w, h], extra = 0) => { const X = x * 1122 - pad - extra, Y = y * 1535 - pad - extra, W = w * 1122 + 2 * (pad + extra), H = h * 1535 + 2 * (pad + extra); el.style.x = X + 'px'; el.style.y = Y + 'px'; el.style.width = W + 'px'; el.style.height = H + 'px'; el.setAttribute('x', X); el.setAttribute('y', Y); el.setAttribute('width', W); el.setAttribute('height', H); };
  const pool = (g, n, cls) => { while (g.children.length < n) { const r = document.createElementNS(NS, 'rect'); r.setAttribute('class', cls); r.setAttribute('rx', 14); g.appendChild(r); } [...g.children].forEach((r, k) => r.classList.toggle('off', k >= n)); return [...g.children]; };
  function highlight(i, { scroll = false } = {}) {
    const bx = (BOXES[pages[idx]] || {})[i];
    hlLine = bx ? i : null;
    svg.classList.toggle('on', !!bx);
    if (!bx) return;
    const hs = pool(holes, bx.length, 'hole'), rs = pool(rings, bx.length, 'ring');
    bx.forEach((b, k) => { geo(hs[k], b); geo(rs[k], b); hs[k].setAttribute('fill', '#000'); });
    if (scroll && zoom) { const r = rs[0].getBoundingClientRect(), v = sc.getBoundingClientRect(); if (r.top < v.top || r.bottom > v.bottom) sc.scrollBy({ top: r.top - v.top - v.height / 3, behavior: 'smooth' }); }
  }
  function drawHits() {
    hits.replaceChildren();
    Object.entries(BOXES[pages[idx]] || {}).forEach(([i, bx]) => bx.forEach(b => { const r = document.createElementNS(NS, 'rect'); r.setAttribute('class', 'hit'); r.dataset.i = i; geo(r, b); hits.appendChild(r); }));
  }
  hits.addEventListener('mouseover', e => { const r = e.target.closest('.hit'); if (r) { highlight(+r.dataset.i); onBox && onBox('enter', +r.dataset.i); } });
  hits.addEventListener('mouseleave', () => { onBox && onBox('leave'); });
  hits.addEventListener('click', e => { const r = e.target.closest('.hit'); if (r) { e.stopPropagation(); onBox && onBox('click', +r.dataset.i); } });
  function size() {
    const ph = isPhone(), W = sc.clientWidth - (ph ? 20 : 152), H = sc.clientHeight - (ph ? 16 : 40), r = 1535 / 1122;
    let w = zoom ? zoom : Math.min(W, H / r);
    im.style.width = Math.max(isPhone() ? 80 : 200, w) + 'px';
    sc.classList.toggle('zoomed', !!zoom);
  }
  function show() {
    const p = pages[idx]; im.classList.add('loading'); im.onload = () => im.classList.remove('loading'); im.src = img(p); $('#bv-title', container).textContent = `Page ${p}`; $('#bv-count', container).textContent = `${idx + 1} / ${pages.length}`; $('.page-arrow.l', container).disabled = idx === 0; $('.page-arrow.r', container).disabled = idx === pages.length - 1;
    $$('.thumbs button', container).forEach((b, i) => b.classList.toggle('on', i === idx));
    const tb = $$('.thumbs button', container)[idx]; tb && tb.scrollIntoView({ block: 'nearest', inline: 'center' });
    sc.scrollTop = 0; size(); highlight(null); drawHits(); onChange && onChange(p, idx);
  }
  container.addEventListener('click', e => {
    const a = e.target.closest('[data-a]')?.dataset.a, t = e.target.closest('.thumbs button');
    if (t) { idx = +t.dataset.i; show(); return; }
    if (a === 'prev' && idx > 0) { idx--; show(); }
    if (a === 'next' && idx < pages.length - 1) { idx++; show(); }
    if (a === 'close') { setFull(false); return; }
    if (a === 'mark') { S.settings.hlOff = !S.settings.hlOff; save(); document.querySelectorAll('.bv-mark').forEach(x => x.setAttribute('aria-pressed', S.settings.hlOff ? 'false' : 'true')); document.body.classList.toggle('hl-off', !!S.settings.hlOff); return; }
    if (a === 'zin') { zoom = (zoom || im.clientWidth) * 1.25; size(); }
    if (hlLine !== null && /^z|fit/.test(a || '')) requestAnimationFrame(() => highlight(hlLine, { scroll: true }));
    if (a === 'zout') { zoom = Math.max(250, (zoom || im.clientWidth) / 1.25); size(); }
    if (a === 'fit') { zoom = 0; size(); }
  });
  im.addEventListener('dblclick', () => { zoom = zoom ? 0 : im.clientWidth * 1.8; size(); });
  let sx = null, sy = 0;
  sc.addEventListener('touchstart', e => { if (zoom || e.touches.length > 1) { sx = null; return; } sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  sc.addEventListener('touchend', e => {
    if (sx === null) return; const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy; sx = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(dy)) { if (dx < 0 && idx < pages.length - 1) { idx++; show(); } else if (dx > 0 && idx > 0) { idx--; show(); } }
  }, { passive: true });
  const setFull = on => { container.classList.toggle('full', on); document.body.classList.toggle('book-full', on); zoom = 0; requestAnimationFrame(size); };
  im.addEventListener('click', () => { if (isPhone() && !container.classList.contains('full')) { setFull(true); return; } if (!zoom) { zoom = im.clientWidth * 1.8; size(); } });
  const escFull = e => { if (e.key === 'Escape' && container.classList.contains('full')) setFull(false); }; document.addEventListener('keydown', escFull);
  const ro = new ResizeObserver(size); ro.observe(sc);
  queueMicrotask(show);
  return { go: i => { if (i >= 0 && i < pages.length) { idx = i; show(); } }, next: () => { if (idx < pages.length - 1) { idx++; show(); } }, prev: () => { if (idx > 0) { idx--; show(); } }, destroy: () => { ro.disconnect(); document.removeEventListener('keydown', escFull); document.body.classList.remove('book-full'); }, get idx() { return idx; }, highlight, onBox: f => { onBox = f; }, get page() { return pages[idx]; } };
}
routes.lesson = (v, n, p) => {
  const L = lessonByN(+n) || B.lessons[0];
  const pages = []; for (let i = L.from; i <= L.to; i++) pages.push(i);
  let start = p ? pages.indexOf(+p) : pages.indexOf(S.lastPage[L.n] || L.from);
  if (start < 0) start = 0;
  let tab = 'text';
  const prevL = lessonByN(L.n - 1), nextL = lessonByN(L.n + 1);
  v.innerHTML = `<div class="split"><section class="book-pane" id="bp"></section><div class="splitter" title="Drag to resize"></div>
    <section class="text-pane">
      <div class="pane-head"><a class="btn icon small" href="#lessons" title="All lessons">${ic('grid')}</a>
        <div style="min-width:0;flex:1"><div class="title"><span style="color:var(--red)">${lessonLabel(L)}</span> · <span class="ko">${esc(L.ko.replace(/^\d+\.\s*/, ''))}</span></div><div class="muted" style="font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(L.en)}</div></div>
        ${prevL ? `<a class="btn icon small" href="#lesson/${prevL.n}" title="Previous lesson">${ic('left')}</a>` : ''}${nextL ? `<a class="btn icon small" href="#lesson/${nextL.n}" title="Next lesson">${ic('right')}</a>` : ''}
        <button class="btn small ${S.done[L.n] ? 'primary' : ''}" id="done" title="Mark this lesson complete">${ic('check')}<span class="lbl">${S.done[L.n] ? ' Completed' : ' Mark complete'}</span><span class="lbl-s">${S.done[L.n] ? ' Done' : ' Done?'}</span></button>
      </div>
      <div class="tabs"><button data-t="text" class="on">Page text <span class="ko">본문</span></button><button data-t="words">Words <span class="ko">단어</span> (${L.vocab.length})</button>${L.quiz.length ? `<button data-t="quiz">Quiz <span class="ko">퀴즈</span></button>` : ''}<button data-t="about">Summary</button></div>
      <div class="text-scroll" id="ts"></div>
    </section></div>`;
  const ts = $('#ts');
  splitter(v, 'lesson');
  let curPage = pages[start];
  let link = null;
  const viewer = bookViewer($('#bp'), pages, start, pg => {
    link && link.reset();
    curPage = pg; S.lastPage[L.n] = pg; S.last = { n: L.n, p: pg }; save();
    history.replaceState(null, '', `#lesson/${L.n}/${pg}`);
    if (tab === 'text') { drawText(); ts.scrollTop = 0; }
  });
  function drawText() {
    stopSpeech();
    if (!link) link = linkBook(viewer, ts);
    const P = L.pages.find(x => x.p === curPage);
    const lines = P ? P.lines : [];
    ts.className = 'text-scroll' + (S.settings.showEn ? '' : ' hide-en');
    ts.innerHTML = `<div class="toolbar"><button class="btn small primary" id="readall">${ic('play')} Read aloud</button>
      <label class="switch"><input type="checkbox" id="showEn" ${S.settings.showEn ? 'checked' : ''}> ${TL_LABEL}</label>
      <label class="switch"><input type="checkbox" id="rom" ${S.settings.romanize ? 'checked' : ''}> <span class="long">Romanization</span><span class="short">Rom.</span></label>
      <span style="flex:1"></span><span class="pgctl"><span class="pill">Page ${curPage}</span><button class="btn icon small" id="pp" title="Previous page">${ic('left')}</button><button class="btn icon small" id="np" title="Next page">${ic('right')}</button></span></div>
      ${lines.length ? lines.map(lineHTML).join('') : '<div class="empty">This page has no text (picture or blank page).</div>'}
      ${curPage === L.to && nextL ? `<div class="card" style="margin-top:20px"><b>End of ${lessonLabel(L)}.</b> <span class="muted">Next: practise the words, take the quiz, then go on.</span><div class="row" style="margin-top:10px"><a class="btn primary" href="#cards/lesson-${L.n}">Flashcards for this lesson</a>${L.quiz.length ? `<a class="btn" href="#quiz/lesson/${L.n}">Take the quiz</a>` : ''}<a class="btn" href="#lesson/${nextL.n}">${lessonLabel(nextL)} →</a></div></div>` : ''}`;
    $('#showEn').onchange = e => { S.settings.showEn = e.target.checked; save(); drawText(); };
    $('#rom').onchange = e => { S.settings.romanize = e.target.checked; save(); drawText(); };
    $('#pp').onclick = () => viewer.prev(); $('#np').onclick = () => viewer.next();
    $('#readall').onclick = () => { const ls = $$('.line', ts); const b = $('#readall'); if (b.dataset.on) { stopSpeech(); ls.forEach(x => x.classList.remove('playing')); b.dataset.on = ''; b.innerHTML = `${ic('play')} Read aloud`; return; } b.dataset.on = 1; b.innerHTML = `${ic('stop')} Stop`; speakSeq(lines.map(l => l[0]), { onLine: i => { ls.forEach(x => x.classList.remove('playing')); if (i < 0) { b.dataset.on = ''; b.innerHTML = `${ic('play')} Read aloud`; link.play(null); return; } ls[i].classList.add('playing'); link.play(i); ls[i].scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } }); };
    $$('.e', ts).forEach(e => e.onclick = () => e.classList.toggle('show'));
    bindLineWords(ts, lines);
  }
  function drawWords() {
    const fresh = L.vocab.filter(w => !S.srs[w.ko]).length;
    ts.className = 'text-scroll';
    ts.innerHTML = `<div class="row" style="margin-bottom:12px"><a class="btn primary small" href="#cards/lesson-${L.n}">${ic('layers')} Flashcards for these words</a>
      ${fresh ? `<button class="btn small" id="addall">＋ Add all ${fresh} new words to my review deck</button>` : ''}<span class="muted" style="font-size:13px"><span class="keydot"></span>important for the interview</span></div>
      <div class="table-card">${wordTable(L.vocab)}</div>`;
    bindWordTable(ts);
    if ($('#addall')) $('#addall').onclick = () => {
      const per = Math.max(1, S.settings.newPerDay || 20); let k = 0;
      L.vocab.forEach(w => { if (!S.srs[w.ko]) { const due = addDays(Math.floor(k++ / per)); S.srs[w.ko] = { ease: 2.5, ivl: 0, reps: 0, lapses: 0, due, first: today() }; } });
      save(); updateBadge(); const days = Math.ceil(fresh / per); toast(days > 1 ? `${fresh} words added: ${per} a day over the next ${days} days.` : `${fresh} words added. They are due now in Flashcards.`); drawWords();
    };
  }
  function drawAbout() {
    ts.className = 'text-scroll';
    ts.innerHTML = `<div class="card story"><h2 style="margin-top:0" class="ko">${esc(L.ko)}</h2><p><b>${esc(L.en)}</b></p>${(L.story && L.story.length ? L.story : [L.summary || '']).map(par => `<p>${esc(par)}</p>`).join('')}
      <p class="muted">Pages ${L.from}–${L.to} · ${L.pages.reduce((a, p) => a + p.lines.length, 0)} sentences · ${L.vocab.length} words (${L.vocab.filter(w => w.key).length} key words)</p></div>
      ${(() => { const qs = B.interview.flatMap(c => c.items.filter(it => it.lessons.includes(L.n)).map(it => ({ c, it }))); return qs.length ? `<h2>Interview questions linked to this lesson</h2>${qs.map(({ it }) => `<div class="card" style="margin-bottom:10px"><div class="ko" style="font-weight:600">${esc(it.qko)}</div><div class="muted" style="font-size:14px">${esc(it.qen)}</div><details style="margin-top:8px"><summary style="cursor:pointer;color:var(--blue)">Model answer</summary><div class="ko" style="margin-top:6px">${esc(it.ako)}</div><div class="muted" style="font-size:14px;margin-top:4px">${esc(it.aen)}</div></details></div>`).join('')}` : ''; })()}`;
  }
  function drawQuiz() { ts.className = 'text-scroll'; runQuiz(ts, lessonQuizItems(L), { title: `${lessonLabel(L)} quiz`, onFinish: pct => { S.quizBest[L.n] = Math.max(S.quizBest[L.n] || 0, pct); save(); } }); }
  function draw() { $('.split', v).classList.toggle('no-book', tab !== 'text'); $$('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === tab)); ({ text: drawText, words: drawWords, quiz: drawQuiz, about: drawAbout })[tab](); ts.scrollTop = 0; }
  $$('.tabs button').forEach(b => b.onclick = () => { stopSpeech(); tab = b.dataset.t; draw(); });
  $('#done').onclick = () => { S.done[L.n] = !S.done[L.n]; if (S.done[L.n]) logStudy(5); save(); const b = $('#done'); b.innerHTML = S.done[L.n] ? `${ic('check')}<span class="lbl"> Completed</span><span class="lbl-s"> Done</span>` : `${ic('check')}<span class="lbl"> Mark complete</span><span class="lbl-s"> Done?</span>`; b.classList.toggle('primary', !!S.done[L.n]); toast(S.done[L.n] ? 'Lesson marked complete. 잘했어요!' : 'Marked as not complete'); };
  onKeys(e => { if (tab === 'quiz') return; if (e.key === 'ArrowRight' || e.key === 'PageDown') { viewer.next(); e.preventDefault(); } if (e.key === 'ArrowLeft' || e.key === 'PageUp') { viewer.prev(); e.preventDefault(); } });
  const prev = cleanup; cleanup = () => { viewer.destroy(); prev && prev(); };
  logStudy();
};

/* ---------- word table (shared) ---------- */
const wordMap = new Map(B.words.map(w => [w.ko, w]));
function wordTable(list, opts = {}) {
  if (!list.length) return '<div class="empty">No words match.</div>';
  const hl = opts.hl ? (s => esc(s).replace(new RegExp(opts.hl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), m => `<mark>${m}</mark>`)) : esc;
  return `<table class="word-table"><thead><tr><th class="th-star"></th><th>Korean</th><th>Romanization</th><th>${TL_LABEL}</th>${opts.lessons ? '<th>Lesson</th>' : ''}<th>Status</th><th></th></tr></thead><tbody>
    ${list.map(w => `<tr data-ko="${esc(w.ko)}"><td><button class="star ${S.starred[w.ko] ? 'on' : ''}" title="Star this word">${ic('star')}</button></td><td class="k">${w.key ? '<span class="keydot" title="key word"></span>' : ''}${hl(w.ko)}<div class="rom-sub">${esc(romanize(w.ko))}</div></td><td class="rom">${esc(romanize(w.ko))}</td><td>${hl(w.en)}</td>${opts.lessons ? `<td>${(w.lessons || []).map(n => `<a href="#lesson/${n}" class="pill">${n === 0 ? 'Intro' : 'L' + n}</a>`).join(' ')}</td>` : ''}<td>${levelPill(w.ko)}</td><td class="act">${w.ex ? `<button class="ex-hint" title="Show an example sentence" aria-label="Show an example sentence">${ic('chev')}</button>` : ''}${pb(w.ko)}</td></tr>`).join('')}
  </tbody></table>`;
}
function exampleHTML(w, cls = '') {
  if (!w.ex) return '';
  const [k, , sp] = w.ex;
  const kHTML = sp ? esc(k.slice(0, sp[0])) + `<mark class="kw">${esc(k.substr(sp[0], sp[1]))}</mark>` + esc(k.slice(sp[0] + sp[1])) : esc(k);
  return `<div class="ex ${cls}"><div class="ex-k"><span class="ko">${kHTML}</span>${pb(k)}</div><div class="ex-e">${esc(w.ex[1])}</div></div>`;
}
function bindWordTable(root) {
  root.addEventListener('click', e => {
    if (e.target.closest('button,a,[data-say]') && !e.target.closest('.ex-hint')) return;
    const tr = e.target.closest('tr[data-ko]'); if (!tr) return;
    const nx = tr.nextElementSibling, wasOpen = nx && nx.classList.contains('ex-row');
    $$('.ex-row', root).forEach(x => x.remove()); $$('tr.open', root).forEach(x => x.classList.remove('open'));
    if (wasOpen) return;
    const w = wordMap.get(tr.dataset.ko); if (!w) return;
    tr.classList.add('open'); $('.ex-hint', tr)?.setAttribute('aria-expanded', 'true');
    tr.insertAdjacentHTML('afterend', `<tr class="ex-row"><td></td><td colspan="${tr.children.length - 1}">${exampleHTML(w) || '<span class="muted">No example yet.</span>'}</td></tr>`);
  });
  root.addEventListener('click', e => { const s = e.target.closest('.star'); if (!s) return; const ko = s.closest('tr').dataset.ko; S.starred[ko] = !S.starred[ko]; if (!S.starred[ko]) delete S.starred[ko]; s.classList.toggle('on', !!S.starred[ko]); save(); });
}

/* ---------- WORD LIST ---------- */
routes.words = v => {
  const f = Object.assign({ q: '', lesson: 'all', filter: 'all' }, routes.words.f || {});
  v.innerHTML = `<div class="page"><h1>Word list <span class="ko muted">단어장</span></h1><p class="sub">Every word from the book (${B.words.length} words) with ${TLN} and romanization. Tap ▶ to hear it, ☆ to star it, and tap a word for an example sentence. <span class="keydot"></span>marks words important for the interview.</p>
    <div class="row" style="margin-bottom:14px"><input type="search" id="q" placeholder="Search Korean or English…" style="flex:1;min-width:220px" value="${esc(f.q)}">
    <select id="les"><option value="all">All lessons</option>${B.lessons.map(L => `<option value="${L.n}" ${String(L.n) === f.lesson ? 'selected' : ''}>${lessonLabel(L)}: ${esc(L.en)}</option>`).join('')}</select>
    <div class="chip-select row" style="gap:6px">${[['all', 'All'], ['key', '● Key words'], ['star', '★ Starred'], ['new', 'Not studied'], ['learning', 'Learning'], ['mastered', 'Mastered']].map(([k, l]) => `<button data-f="${k}" class="${f.filter === k ? 'on' : ''}">${l}</button>`).join('')}</div></div>
    <div class="row" style="margin-bottom:10px"><span id="count" class="muted"></span><span style="flex:1"></span><button class="btn small primary" id="study">${ic('layers')} Study these as flashcards</button></div>
    <div id="tbl" class="table-card"></div></div>`;
  let current = [];
  function draw() {
    routes.words.f = f;
    const q = f.q.trim().toLowerCase();
    current = B.words.filter(w => (f.lesson === 'all' || w.lessons.includes(+f.lesson)) && (!q || w.ko.includes(q) || w.en.toLowerCase().includes(q) || romanize(w.ko).includes(q)) &&
      (f.filter === 'all' || (f.filter === 'key' && w.key) || (f.filter === 'star' && S.starred[w.ko]) || (f.filter === 'new' && !S.srs[w.ko]) || (f.filter === 'learning' && ['learning', 'again'].includes(level(w.ko))) || (f.filter === 'mastered' && level(w.ko) === 'mastered')));
    $('#count').textContent = `${current.length} words`; $('#study').disabled = !current.length;
    $('#tbl').innerHTML = wordTable(current.slice(0, 1500), { lessons: true, hl: q }) + (current.length > 1500 ? `<div class="empty">Showing the first 1500. Narrow the search to see more.</div>` : '');
  }
  bindWordTable($('#tbl'));
  $('#q').oninput = e => { f.q = e.target.value; draw(); };
  $('#les').onchange = e => { f.lesson = e.target.value; draw(); };
  $$('.chip-select button').forEach(b => b.onclick = () => { f.filter = b.dataset.f; $$('.chip-select button').forEach(x => x.classList.toggle('on', x === b)); draw(); });
  $('#study').onclick = () => { if (!current.length) return; routes.cards.custom = current.map(w => w.ko); go('cards/custom'); };
  draw();
};

/* ---------- FLASHCARDS ---------- */
function deckWords(id) {
  if (id === 'custom') return (routes.cards.custom || []).map(k => wordMap.get(k)).filter(Boolean);
  if (id === 'key') return B.words.filter(w => w.key);
  if (id === 'star') return B.words.filter(w => S.starred[w.ko]);
  if (id === 'all') return B.words;
  if (id.startsWith('lesson-')) { const L = lessonByN(+id.slice(7)); return L ? L.vocab.map(w => wordMap.get(w.ko)) : []; }
  return [];
}
routes.cards = (v, deck) => {
  if (!deck) return cardsHome(v);
  const words = deck === 'due' ? Object.keys(S.srs).filter(isDue).map(k => wordMap.get(k)).filter(Boolean) : deckWords(deck);
  runCards(v, words, deck);
};
function cardsHome(v) {
  const due = dueCount();
  const deckRow = (id, title, sub, list) => { const d = list.filter(w => isDue(w.ko)).length, n = list.filter(w => !S.srs[w.ko]).length, m = list.filter(w => level(w.ko) === 'mastered').length; return `<a class="card tile deck" href="#cards/${id}"><div class="row"><div style="flex:1;min-width:0"><div class="t-ko">${title}</div><div class="t-en">${sub}</div></div><div style="text-align:right;font-size:13px"><span class="pill ${d ? 'red' : 'faint'}">${d} due</span> <span class="pill">${n} new</span> <span class="pill green">${m} mastered</span><div class="muted" style="margin-top:4px">${list.length} words</div></div></div></a>`; };
  v.innerHTML = `<div class="page"><h1>Flashcards <span class="ko muted">플래시카드</span></h1>
    <p class="sub">Korean on one side, ${TLN} on the other. Rate how well you knew each word and the app brings it back at the right time (spaced repetition). New words per session: ${S.settings.newPerDay} (change in Settings).</p>
    <div class="card row" style="margin-bottom:18px"><div style="flex:1"><div style="font-size:20px;font-weight:700">${due ? (due === 1 ? '1 card is due for review' : `${due} cards are due for review`) : 'Nothing due right now'}</div><div class="muted">${due ? 'Review due cards every day to keep words in long-term memory.' : 'Learn some new words. The key interview words are the best place to start.'}</div></div>
      <div class="chip-select row" style="gap:6px"><span class="muted" style="font-size:13px">Front side:</span><button data-dir="ko-en" class="${S.settings.dir === 'ko-en' ? 'on' : ''}">Korean</button><button data-dir="en-ko" class="${S.settings.dir === 'en-ko' ? 'on' : ''}">${TL_LABEL}</button><button data-dir="mix" class="${S.settings.dir === 'mix' ? 'on' : ''}">Mixed</button></div>
      ${due ? '<a class="btn primary" href="#cards/due">Review due cards</a>' : `<a class="btn primary" href="#cards/key">Start: key interview words (${Math.min(S.settings.newPerDay, deckWords('key').filter(w => !S.srs[w.ko]).length)} new)</a>`}</div>
    <div class="grid g2">${deckRow('key', '● Key interview words', 'The most important words from every lesson', deckWords('key'))}${deckRow('star', '★ My starred words', 'Words you starred in the word list', deckWords('star'))}${deckRow('all', 'All words', 'The whole book, in lesson order', B.words)}</div>
    <h2>By lesson</h2><div class="grid g3">${B.lessons.map(L => deckRow('lesson-' + L.n, `${lessonLabel(L)} · <span class="ko">${esc(L.ko.replace(/^\d+\.\s*/, ''))}</span>`, esc(L.en), deckWords('lesson-' + L.n))).join('')}</div></div>`;
  $$('[data-dir]').forEach(b => b.onclick = () => { S.settings.dir = b.dataset.dir; save(); render(); });
}
function runCards(v, words, deck) {
  words = words.filter(Boolean);
  // queue: due first, then new up to limit, then (if nothing) "practice" mode with all
  const due = words.filter(w => isDue(w.ko));
  const fresh = words.filter(w => !S.srs[w.ko]).slice(0, deck === 'due' ? 0 : S.settings.newPerDay);
  let queue = [...shuffle(due), ...fresh];
  let practice = false;
  if (!words.length) { v.innerHTML = `<div class="page"><div class="empty">No words in this deck yet.</div><div class="row" style="justify-content:center"><a class="btn primary" href="#words">Open the word list</a><a class="btn" href="#cards">Back to decks</a></div></div>`; return; }
  if (!queue.length) { practice = true; queue = shuffle(words).slice(0, 30); }
  const total = queue.length; let doneN = 0, flipped = false, revealed = false, shownAt = 0, cur = null; const againSet = new Set();
  const title = deck === 'due' ? 'Due cards' : deck === 'key' ? 'Key words' : deck === 'star' ? 'Starred words' : deck === 'all' ? 'All words' : deck === 'custom' ? 'Selected words' : (() => { const L = lessonByN(+deck.slice(7)); return L ? `${lessonLabel(L)} words` : 'Cards'; })();
  v.innerHTML = `<div class="page fc-wrap"><div class="row"><a class="btn small" href="#cards">‹ Decks</a><h1 style="font-size:20px;margin:0">${esc(title)}</h1><span style="flex:1"></span><span class="muted" id="prog"></span></div>
    ${practice ? '<p class="pill amber" style="margin-top:10px">Nothing due or new here, so this is free practice. Ratings still update the schedule.</p>' : ''}
    <div class="bar" style="margin-top:12px"><i id="pbar" style="width:0"></i></div>
    <div id="stage"></div></div>`;
  function next() {
    if (!queue.length) {
      $('#stage').innerHTML = `<div class="card" style="text-align:center;margin-top:30px;padding:40px"><div style="font-size:40px">🎉</div><h2 style="margin:8px 0">Session complete!</h2><p class="muted">${doneN} cards reviewed${againSet.size ? `, ${againSet.size} needed another try` : ''}. ${dueCount() ? `${dueCount()} still due in other decks.` : 'Come back tomorrow for your next reviews.'}</p><div class="row" style="justify-content:center"><a class="btn primary" href="#cards">Back to decks</a><button class="btn" id="more">Study more</button></div></div>`;
      $('#prog').textContent = `${doneN} done · 0 left`; $('#pbar').style.width = '100%';
      $('#more').onclick = () => render(); updateBadge(); return;
    }
    cur = queue.shift(); flipped = false; revealed = false; shownAt = Date.now();
    const front = S.settings.dir === 'mix' ? (Math.random() < .5 ? 'ko' : 'en') : S.settings.dir === 'en-ko' ? 'en' : 'ko';
    const koFace = `<div class="big">${[...cur.ko].length <= 6 && /^[가-힣]+$/.test(cur.ko) ? wongo(cur.ko) : `<span class="ko plain">${esc(cur.ko)}</span>`}</div><div class="rom">${esc(romanize(cur.ko))}</div>`;
    const enFace = `<div class="big en${cur.en.length > 30 ? ' long' : ''}">${esc(cur.en)}</div>`;
    const lessons = (cur.lessons || []).map(n => n === 0 ? 'Intro' : 'Lesson ' + n).join(', ');
    $('#stage').innerHTML = `<div class="flash" id="flash"><div class="flash-inner">
      <div class="face front"><span class="corner">${front === 'ko' ? 'What does it mean?' : 'Say it in Korean'}${cur.key ? ' <span class="keytag"><span class="keydot"></span>Key word</span>' : ''}</span>${front === 'ko' ? koFace : enFace}<span class="hint">${matchMedia('(hover: none)').matches ? 'Tap to flip' : 'Click or press <span class="kbd">Space</span> to flip'}</span></div>
      <div class="face back"><span class="corner">${esc(lessons)}</span>${front === 'ko' ? enFace + `<div class="ko" style="margin-top:14px;font-size:22px">${esc(cur.ko)}</div>` : koFace + `<div style="margin-top:10px" class="muted">${esc(cur.en)}</div>`}${exampleHTML(cur, 'on-card')}</div></div></div>
      <div class="row" style="justify-content:center;margin-bottom:14px"><button class="btn small" data-say="${esc(cur.ko)}">${ic('volume')} Listen <span class="kbd">P</span></button><button class="btn small" id="st">${S.starred[cur.ko] ? '★ Starred' : '☆ Star'}</button>${levelPill(cur.ko)}</div>
      <div class="rate" id="rate" style="visibility:hidden">
        <button class="again" data-q="0">Again<small>forgot<span class="kh"> · <span class="kbd">1</span></span></small></button><button class="hard" data-q="1">Hard<small>${preview(cur.ko, 1)}<span class="kh"> · <span class="kbd">2</span></span></small></button><button class="good" data-q="2">Good<small>${preview(cur.ko, 2)}<span class="kh"> · <span class="kbd">3</span></span></small></button><button class="easy" data-q="3">Easy<small>${preview(cur.ko, 3)}<span class="kh"> · <span class="kbd">4</span></span></small></button></div>`;
    $('#flash').onclick = e => { if (e.target.closest('[data-say]')) return; flip(); };
    $('#st').onclick = e => { S.starred[cur.ko] = !S.starred[cur.ko]; if (!S.starred[cur.ko]) delete S.starred[cur.ko]; save(); e.target.textContent = S.starred[cur.ko] ? '★ Starred' : '☆ Star'; };
    $$('#rate button').forEach(b => b.onclick = e => { e.stopPropagation(); rate(+b.dataset.q); });
    $('#prog').textContent = `${doneN} done · ${queue.length + 1} left`;
    $('#pbar').style.width = (doneN / Math.max(1, total) * 100) + '%';
    if (front === 'ko' && S.settings.autoplay) speak(cur.ko);
  }
  function preview(ko, q) { const c = S.srs[ko] ? { ...S.srs[ko] } : { ease: 2.5, ivl: 0, reps: 0 }; const reps = c.reps + 1; let ivl = reps === 1 ? (q === 3 ? 4 : q === 2 ? 2 : 1) : reps === 2 ? (q === 1 ? 3 : q === 3 ? 8 : 6) : Math.max(c.ivl + 1, Math.round(c.ivl * c.ease * (q === 1 ? .8 : q === 3 ? 1.3 : 1))); return ivl === 1 ? '1 day' : ivl < 31 ? ivl + ' days' : Math.round(ivl / 30) + ' mo'; }
  function flip() { flipped = !flipped; $('#flash').classList.toggle('flipped', flipped); if (flipped) { revealed = true; $('#rate').style.visibility = 'visible'; } }
  function rate(q) {
    // once the answer has been seen the rating buttons always work, even if the card was tapped back to the front;
    // a tap within 400 ms of a new card appearing is a stray double tap and is ignored
    if (!revealed || Date.now() - shownAt < 400) return;
    revealed = false;
    if (!S.srs[cur.ko]) S.srs[cur.ko] = { ease: 2.5, ivl: 0, reps: 0, lapses: 0, due: today(), first: today() };
    review(cur.ko, q);
    if (q === 0) { againSet.add(cur.ko); queue.splice(Math.min(3, queue.length), 0, cur); } else doneN++;
    next();
  }
  onKeys(e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(); } else if (/^[1-4]$/.test(e.key)) rate(+e.key - 1); else if (e.key.toLowerCase() === 'p' && cur) speak(cur.ko); });
  next();
}

/* ---------- QUIZ ---------- */
function lessonQuizItems(L) { return L.quiz.map(q => ({ ko: q.ko, en: q.en, opts: shuffle(q.opts) })); }
function vocabQuizItems(words, n, dir) {
  const pool = shuffle(words).slice(0, n);
  return pool.map(w => {
    const near = x => (w.ex && w.ex[0] && w.ex[0].includes(x.ko)) || (x.ex && x.ex[0] && x.ex[0].includes(w.ko)) || x.ko.includes(w.ko) || w.ko.includes(x.ko);
    const distract = shuffle(B.words.filter(x => x.ko !== w.ko && x.en !== w.en && !near(x))).slice(0, 3);
    const d = dir === 'en-ko' || (dir === 'mix' && Math.random() < .5);
    return d ? { ko: w.en, en: 'Choose the Korean word', isEn: true, say: null, opts: shuffle([{ ko: w.ko, en: romanize(w.ko), ok: true }, ...distract.map(x => ({ ko: x.ko, en: romanize(x.ko) }))]) }
      : { ko: w.ko, en: romanize(w.ko) + ' · choose the meaning', say: w.ko, opts: shuffle([{ ko: w.en, ok: true, en: '' }, ...distract.map(x => ({ ko: x.en, en: '' }))]), word: w.ko };
  });
}
function runQuiz(root, items, { title, onFinish }) {
  let i = 0, score = 0, answered = false; const wrong = [];
  function draw() {
    if (i >= items.length) {
      const pct = Math.round(score / Math.max(1, items.length) * 100); onFinish && onFinish(pct); logStudy(items.length);
      root.innerHTML = `<div class="q-card"><div class="card" style="text-align:center;padding:30px"><div class="score-big">${pct}%</div><p>${score} of ${items.length} correct. ${pct >= 80 ? '훌륭해요! Excellent.' : pct >= 60 ? 'Good. Review the ones you missed.' : 'Keep practising. 화이팅!'}</p><button class="btn primary" id="again">Try again</button></div>
        ${wrong.length ? `<h2>Review your mistakes</h2>${wrong.map(w => `<div class="card" style="margin-bottom:8px"><div class="ko" style="font-weight:600">${esc(w.q.ko)}</div><div class="muted" style="font-size:13px">${esc(w.q.en)}</div><div style="margin-top:6px;color:var(--green)">✓ <span class="ko">${esc(w.right.ko)}</span> <span class="muted">${esc(w.right.en)}</span></div></div>`).join('')}` : ''}</div>`;
      $('#again', root).onclick = () => { items = items.map(q => ({ ...q, opts: shuffle(q.opts) })); i = 0; score = 0; wrong.length = 0; draw(); };
      return;
    }
    const q = items[i]; answered = false;
    root.innerHTML = `<div class="q-card"><div class="row"><span class="pill blue">${esc(title)}</span><span class="muted">Question ${i + 1} of ${items.length}</span><span style="flex:1"></span><span class="pill green" id="qscore">Score ${score}</span></div>
      <div class="bar" style="margin:10px 0"><i style="width:${i / items.length * 100}%"></i></div>
      <div class="q-text ${q.isEn ? '' : 'ko'}"><span>${esc(q.ko)}</span> ${q.say || !q.isEn ? `${pb(q.say || q.ko)}` : ''}</div><div class="q-en">${esc(q.en)}</div>
      ${q.opts.map((o, k) => `<button class="opt" data-k="${k}"><span class="n">${k + 1}</span><span><div class="ok">${esc(o.ko)}</div>${o.en ? `<div class="oe">${esc(o.en)}</div>` : ''}</span></button>`).join('')}
      <div class="row" style="justify-content:flex-end"><div id="qfb" role="status" aria-live="polite" style="flex:1;font-weight:600"></div><button class="btn primary" id="nx" style="visibility:hidden">Next ${ic('arrow')} <span class="kbd" style="background:transparent;color:inherit;border-color:currentColor">Enter</span></button></div></div>`;
    $$('.opt', root).forEach(b => b.onclick = () => pick(+b.dataset.k));
    $('#nx', root).onclick = () => { i++; draw(); };
  }
  function pick(k) {
    if (answered) return; answered = true; const q = items[i];
    const right = q.opts.findIndex(o => o.ok);
    $$('.opt', root).forEach((b, j) => { b.disabled = true; if (j === right) { b.classList.add('right'); $('.n', b).textContent = '✓'; } else if (j === k) { b.classList.add('wrong'); $('.n', b).textContent = '✗'; } });
    $('#qfb', root).innerHTML = k === right ? '<span style="color:var(--green)">✓ Correct</span>' : `<span style="color:var(--red)">✗ Not quite. The answer is: <span class="ko">${esc(q.opts[right].ko)}</span>${q.opts[right].en ? ` (${esc(q.opts[right].en)})` : ''}</span>`;
    if (k === right) { score++; $('#qscore', root).textContent = `Score ${score}`; } else { wrong.push({ q, right: q.opts[right] }); if (q.word && S.srs[q.word]) { S.srs[q.word].due = today(); save(); } }
    $('#nx', root).style.visibility = 'visible'; $('#nx', root).focus();
  }
  const h = e => { if (!root.isConnected || e.target.matches('input,select')) return; if (/^[1-4]$/.test(e.key)) pick(+e.key - 1); else if (e.key === 'Enter' && answered) { e.preventDefault(); i++; draw(); } };
  document.addEventListener('keydown', h); const prev = cleanup; cleanup = () => { document.removeEventListener('keydown', h); prev && prev(); };
  draw();
}
routes.quiz = (v, kind, arg) => {
  if (kind === 'lesson') { const L = lessonByN(+arg); v.innerHTML = '<div class="page" id="qz"></div>'; return runQuiz($('#qz'), lessonQuizItems(L), { title: `${lessonLabel(L)} quiz`, onFinish: p => { S.quizBest[L.n] = Math.max(S.quizBest[L.n] || 0, p); save(); } }); }
  if (kind === 'mixed') { const all = B.lessons.flatMap(L => lessonQuizItems(L)); v.innerHTML = '<div class="page" id="qz"></div>'; return runQuiz($('#qz'), shuffle(all).slice(0, 20), { title: 'Mixed book quiz' }); }
  if (kind === 'vocab') { const src = arg === 'key' ? B.words.filter(w => w.key) : arg === 'studied' ? B.words.filter(w => S.srs[w.ko]) : arg && arg.startsWith('lesson-') ? deckWords(arg) : B.words; v.innerHTML = '<div class="page" id="qz"></div>'; if (src.length < 4) { $('#qz').innerHTML = '<div class="empty">Not enough words yet. Study some flashcards first.</div><div class="row" style="justify-content:center"><a class="btn primary" href="#cards">Open flashcards</a><a class="btn" href="#quiz">Back to quizzes</a></div>'; return; } return runQuiz($('#qz'), vocabQuizItems(src, 20, S.settings.dir), { title: 'Vocabulary quiz' }); }
  v.innerHTML = `<div class="page"><h1>Quizzes <span class="ko muted">퀴즈</span></h1><p class="sub">Multiple-choice questions about the content of each lesson, and vocabulary quizzes. Use keys <span class="kbd">1</span>–<span class="kbd">4</span> to answer and <span class="kbd">Enter</span> for next.</p>
    <div class="grid g3"><a class="card tile" href="#quiz/mixed"><div class="ic-wrap">${ic('shuffle')}</div><div class="t-ko">Mixed book quiz</div><div class="t-en">20 random questions from all lessons</div></a>
    <a class="card tile" href="#quiz/vocab/key"><div class="ic-wrap red">${ic('target')}</div><div class="t-ko">Key-word quiz</div><div class="t-en">20 important interview words</div></a>
    <a class="card tile" href="#quiz/vocab/studied"><div class="ic-wrap green">${ic('layers')}</div><div class="t-ko">My studied words</div><div class="t-en">20 words from your flashcard deck</div></a></div>
    <h2>Lesson quizzes</h2><div class="grid g3">${B.lessons.filter(L => L.quiz.length).map(L => `<div class="card quiz-card"><div class="no" style="color:var(--red);font-size:12px;font-weight:700">${lessonLabel(L)}</div><div class="ko" style="font-weight:700">${esc(L.ko.replace(/^\d+\.\s*/, ''))}</div><div class="muted" style="font-size:13px">${esc(L.en)}</div>
      <div class="row" style="margin-top:10px"><a class="btn small primary" href="#quiz/lesson/${L.n}">Content quiz (${L.quiz.length})</a><a class="btn small" href="#quiz/vocab/lesson-${L.n}">Word quiz</a>${S.quizBest[L.n] != null ? `<span class="pill ${S.quizBest[L.n] >= 80 ? 'green' : 'amber'}">best ${S.quizBest[L.n]}%</span>` : ''}</div></div>`).join('')}</div></div>`;
};

/* ---------- INTERVIEW ---------- */
const ivKey = (c, i) => `${c.id}-${i}`;
routes.interview = (v, mode, catId) => {
  if (mode === 'mock') return mockInterview(v);
  if (mode === 'practice') return ivPractice(v, catId);
  if (mode === 'reading') return readingPractice(v);
  v.innerHTML = `<div class="page"><h1>Interview practice <span class="ko muted">면접 연습</span></h1>
    <p class="sub">Based on the official interviewer training material. In the real interview you answer 5 questions in each of the three knowledge areas, read a passage aloud, and sing the anthem. Answer out loud in Korean, then check the model answer.</p>
    <div class="grid g3" style="margin-bottom:14px">
      <a class="card tile" style="border-color:var(--red)" href="#interview/mock"><div class="ic-wrap red">${ic('mic')}</div><div class="t-ko">Mock interview</div><div class="t-en">The full format: reading + 5 questions from each area + anthem, with a timer. The questions are read aloud in Korean like a real interviewer.</div></a>
      <a class="card tile" href="#interview/reading"><div class="ic-wrap">${ic('book')}</div><div class="t-ko">Reading aloud practice</div><div class="t-en">A random passage from the book to read aloud, as in the Korean-ability test.</div></a>
      <a class="card tile" href="#interview/practice/all"><div class="ic-wrap amber">${ic('shuffle')}</div><div class="t-ko">All questions, shuffled</div><div class="t-en">Practise every question in random order.</div></a>
    </div>
    ${B.interview.map(c => { const ok = c.items.filter((_, i) => S.iv[ivKey(c, i)] === 'ok').length; return `<h2><span class="ko">${esc(c.ko)}</span> <span class="muted" style="font-weight:400">· ${esc(c.en)}</span></h2>
      <div class="card" style="margin-bottom:10px"><div class="row"><div style="flex:1">${esc(c.desc)}</div><span class="pill ${ok === c.items.length ? 'green' : 'blue'}">${ok} / ${c.items.length} known</span><a class="btn primary small" href="#interview/practice/${c.id}">Practise this area</a>${c.id === 'anthem' ? '<a class="btn small" href="#anthem">Anthem lyrics</a>' : ''}</div></div>
      <div class="card" style="padding:0;overflow:hidden">${c.items.map((it, i) => `<details class="qa"><summary><span>${S.iv[ivKey(c, i)] === 'ok' ? '<span style="color:var(--green)">✓</span>' : S.iv[ivKey(c, i)] === 'again' ? '<span style="color:var(--amber)">↻</span>' : '<span class="muted">○</span>'}</span><span style="flex:1"><span class="ko" style="font-weight:600">${esc(it.qko)}</span><br><span class="muted" style="font-size:13px">${esc(it.qen)}</span></span>${pb(it.qko, 'm')}</summary>
        <div class="iv-a" style="margin:10px 0 6px 28px"><div class="k">${esc(it.ako)} ${pb(it.ako)}</div><div class="e">${esc(it.aen)}</div>${it.lessons.length ? `<div style="margin-top:8px;font-size:13px">Read more: ${it.lessons.map(n => `<a href="#lesson/${n}">${lessonLabel(lessonByN(n))}</a>`).join(', ')}</div>` : ''}</div></details>`).join('')}</div>`; }).join('')}
    <h2>Tips from the official material</h2>
    <div class="card"><ul style="margin:0;padding-left:20px;line-height:1.8">
      <li>Failing <b>any one</b> area (Korean, the three knowledge areas, the anthem, or manners) means failing the interview. You get 2 attempts.</li>
      <li>Dress neatly and answer sincerely and seriously. Manners and attitude are graded too.</li>
      <li>The interview asks <i>about</i> the topics in this book, but not every question comes from the book.</li>
      <li>People who pass the final test of the Social Integration Program (사회통합프로그램, level 5) are exempt from the interview.</li>
      <li>If you cannot sing because of a disability or similar reason, tell the nationality officer before the interview.</li></ul></div></div>`;
};
function ivPractice(v, catId) {
  let items = catId === 'all' ? B.interview.flatMap(c => c.items.map((it, i) => ({ c, it, i }))) : (() => { const c = B.interview.find(x => x.id === catId); return c.items.map((it, i) => ({ c, it, i })); })();
  items = shuffle(items);
  let k = 0, shown = false;
  function draw() {
    if (k >= items.length) { v.innerHTML = `<div class="page q-card"><div class="card" style="text-align:center;padding:40px"><div style="font-size:40px">👏</div><h2>All ${items.length} questions practised</h2><p class="muted">Questions marked "practise again" stay highlighted on the interview page.</p><div class="row" style="justify-content:center"><a class="btn primary" href="#interview">Back</a><button class="btn" id="re">Again</button></div></div></div>`; $('#re').onclick = () => { k = 0; items = shuffle(items); draw(); }; return; }
    const { c, it, i } = items[k]; shown = false;
    v.innerHTML = `<div class="page q-card"><div class="row"><a class="btn small" href="#interview">‹ Back</a><span class="pill blue ko">${esc(c.ko)}</span><span style="flex:1"></span><span class="muted">${k + 1} / ${items.length}</span></div>
      <div class="card" style="margin-top:14px;padding:26px"><div class="iv-q">${esc(it.qko)}</div><div class="muted" style="margin-top:6px">${esc(it.qen)}</div>
      <div class="row" style="margin-top:14px"><button class="btn small" data-say="${esc(it.qko)}" data-voice="m">${ic('volume')} Hear the question</button><span class="muted" style="font-size:13px">Answer out loud in Korean first, then reveal.</span></div>
      <div id="ans"></div></div>
      <div class="row" style="justify-content:center;margin-top:16px" id="ctl"><button class="btn primary" id="rev">Show model answer <span class="kbd" style="color:#fff;border-color:#fff8;background:transparent">Space</span></button></div></div>`;
    $('#rev').onclick = reveal; setTimeout(() => speak(it.qko, 1, null, 'm'), 250);
  }
  function reveal() {
    if (shown) return; shown = true; const { c, it, i } = items[k];
    $('#ans').innerHTML = `<div class="iv-a"><div class="k">${esc(it.ako)} ${pb(it.ako)}</div>${S.settings.romanize ? `<div class="r" style="color:var(--blue);font-size:13px;font-style:italic;margin-top:6px">${esc(romanize(it.ako))}</div>` : ''}<div class="e">${esc(it.aen)}</div>${it.lessons.length ? `<div style="margin-top:8px;font-size:13px">Read more: ${it.lessons.map(n => `<a href="#lesson/${n}">${lessonLabel(lessonByN(n))}</a>`).join(', ')}</div>` : ''}</div>`;
    $('#ctl').innerHTML = `<button class="btn" id="ag" style="color:var(--amber)">↻ Practise again <span class="kbd">1</span></button><button class="btn" id="okb" style="color:var(--green)">✓ I knew it <span class="kbd">2</span></button>`;
    $('#ag').onclick = () => mark('again'); $('#okb').onclick = () => mark('ok');
  }
  function mark(r) { const { c, i } = items[k]; S.iv[ivKey(c, i)] = r; logStudy(); save(); if (r === 'again') items.splice(Math.min(k + 4, items.length), 0, items[k]); k++; draw(); }
  onKeys(e => { if (e.key === ' ') { e.preventDefault(); reveal(); } else if (shown && e.key === '1') mark('again'); else if (shown && e.key === '2') mark('ok'); });
  draw();
}
function randomPassage() {
  const sentence = l => !/^\d+\.\s/.test(l[0]) && /[.?!。]$|[다요죠까]$/.test(l[0].trim());
  const pages = B.lessons.filter(L => L.n > 0).flatMap(L => L.pages.map(p => ({ L, p, lines: p.lines.filter(sentence) })).filter(x => x.lines.length >= 4));
  const { L, p, lines } = pages[Math.floor(Math.random() * pages.length)];
  return { L, p, lines: lines.slice(0, 6) };
}
function readingPractice(v) {
  const { L, p, lines } = randomPassage();
  v.innerHTML = `<div class="page q-card"><div class="row"><a class="btn small" href="#interview">‹ Back</a><h1 style="font-size:20px;margin:0">Reading aloud <span class="ko muted">지문 읽기</span></h1><span style="flex:1"></span><button class="btn" id="new">New passage</button></div>
    <p class="muted">Read the passage clearly and at a steady pace. Then listen to the model reading and compare. Source: ${lessonLabel(L)}, page ${p.p}.</p>
    <div class="card" style="padding:26px"><div class="ko" style="font-size:calc(var(--fs) + 6px);line-height:1.9">${lines.map(l => esc(l[0])).join(' ')}</div>
    <div class="row" style="margin-top:14px"><button class="btn primary" id="listen">${ic('play')} Listen to model reading</button><button class="btn" id="slow">Slowly</button><button class="btn" id="tr">Show translation</button></div>
    <div id="trx" style="display:none;margin-top:14px" class="muted">${lines.map(l => esc(l[1])).join(' ')}</div></div>
    <p class="muted" style="font-size:14px">The interviewer may ask a question about the passage, for example "What is this text about?" (<span class="ko">이 글은 무엇에 대한 내용입니까?</span>).</p></div>`;
  const text = lines.map(l => l[0]).join(' ');
  $('#listen').onclick = () => speakSeq(lines.map(l => l[0])); $('#slow').onclick = () => speakSeq(lines.map(l => l[0]), { rate: 0.75 });
  $('#tr').onclick = () => { const t = $('#trx'); t.style.display = t.style.display === 'none' ? 'block' : 'none'; };
  $('#new').onclick = () => readingPractice(v);
}
function mockInterview(v) {
  const steps = [];
  const passage = randomPassage();
  steps.push({ type: 'intro' });
  steps.push({ type: 'reading', passage });
  B.interview.filter(c => c.id !== 'anthem').forEach(c => shuffle(c.items.map((it, i) => ({ it, i }))).slice(0, 5).forEach(({ it, i }) => steps.push({ type: 'q', c, it, i })));
  steps.push({ type: 'anthem' });
  let s = 0, t0 = Date.now(), shown = false; const results = [];
  const timer = setInterval(() => { const el = $('#tm'); if (el) { const sec = Math.floor((Date.now() - t0) / 1000); el.textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`; } }, 500);
  const prev = cleanup; cleanup = () => { clearInterval(timer); prev && prev(); };
  function head(label) { return `<div class="row"><a class="btn small" href="#interview">‹ Quit</a><span class="pill red">Mock interview</span><span class="pill blue ko">${label}</span><span style="flex:1"></span><span class="muted">Step ${s} / ${steps.length - 1}</span><span class="timer" id="tm">0:00</span></div><div class="bar" style="margin:10px 0 16px"><i style="width:${s / (steps.length - 1) * 100}%"></i></div>`; }
  function draw() {
    const st = steps[s]; shown = false;
    if (!st) return finish();
    if (st.type === 'intro') {
      v.innerHTML = `<div class="page q-card"><div class="card" style="padding:30px"><h1>🎤 Mock interview</h1><p>This follows the real format:</p><ol style="line-height:1.9"><li>Read a passage aloud (Korean ability)</li><li>5 questions: <span class="ko">대한민국 국민의 자세</span></li><li>5 questions: <span class="ko">자유민주적 기본질서에의 신념</span></li><li>5 questions: <span class="ko">국민으로서의 기본소양</span></li><li>Stand up and sing <span class="ko">애국가</span></li></ol>
        <p class="muted">Each question is read aloud in Korean. Answer out loud before you reveal the model answer, then judge yourself honestly. Sit up straight and speak politely (<span class="ko">-습니다/-입니다</span>) as in the real interview.</p>
        <button class="btn primary" id="go">Start · <span class="ko">시작하겠습니다</span></button></div></div>`;
      $('#go').onclick = () => { s++; t0 = Date.now(); speak('안녕하세요. 지금부터 귀화 면접을 시작하겠습니다.', 1, null, 'm'); setTimeout(draw, 10); };
      return;
    }
    if (st.type === 'reading') {
      const text = st.passage.lines.map(l => l[0]).join(' ');
      v.innerHTML = `<div class="page q-card">${head('한국어 능력')}<div class="card" style="padding:26px"><div class="muted">다음 글을 큰 소리로 읽어 보세요. · Read the following aloud.</div><div class="ko" style="font-size:calc(var(--fs) + 6px);line-height:1.9;margin-top:12px">${esc(text)}</div><div id="ans"></div></div>
        <div class="row" style="justify-content:center;margin-top:14px" id="ctl"><button class="btn primary" id="rev">I've read it. Show the question</button></div></div>`;
      $('#rev').onclick = () => { shown = true; $('#ans').innerHTML = `<div class="iv-a"><div class="k">이 글은 무엇에 대한 내용입니까? ${pb('이 글은 무엇에 대한 내용입니까?', 'm')}</div><div class="e">What is this text about? Answer in one or two sentences. Translation of the passage: ${esc(st.passage.lines.map(l => l[1]).join(' '))}</div></div>`; speak('이 글은 무엇에 대한 내용입니까?', 1, null, 'm'); ctl(); };
      return;
    }
    if (st.type === 'q') {
      v.innerHTML = `<div class="page q-card">${head(st.c.ko)}<div class="card" style="padding:26px"><div class="iv-q">${esc(st.it.qko)}</div><button class="btn small ghost" id="qen-show" style="margin-top:6px">Show ${TLN}</button><div class="muted" id="qen" style="margin-top:6px" hidden>${esc(st.it.qen)}</div><div class="row" style="margin-top:12px"><button class="btn small" data-say="${esc(st.it.qko)}" data-voice="m">${ic('repeat')} Repeat question</button><span class="muted" style="font-size:13px">"<span class="ko">다시 한번 말씀해 주시겠습니까?</span>" = "Could you say that again?"</span></div><div id="ans"></div></div>
        <div class="row" style="justify-content:center;margin-top:14px" id="ctl"><button class="btn primary" id="rev">Show model answer</button></div></div>`;
      $('#qen-show').onclick = e => { $('#qen').hidden = false; e.target.remove(); };
      setTimeout(() => speak(st.it.qko, 1, null, 'm'), 300);
      $('#rev').onclick = () => { shown = true; $('#ans').innerHTML = `<div class="iv-a"><div class="k">${esc(st.it.ako)} ${pb(st.it.ako)}</div>${S.settings.romanize ? `<div class="r">${esc(romanize(st.it.ako))}</div>` : ''}<div class="e">${esc(st.it.aen)}</div></div>`; ctl(); $('#ans').scrollIntoView({ block: 'nearest' }); };
      return;
    }
    if (st.type === 'anthem') {
      v.innerHTML = `<div class="page q-card">${head('애국가')}<div class="card" style="padding:26px"><div class="iv-q">자리에서 일어나서 애국가를 불러 주십시오.</div><div class="muted">Please stand up and sing the national anthem.</div><div class="row" style="margin-top:12px">${pb('자리에서 일어나서 애국가를 불러 주십시오.', 'm')}</div><div id="ans"></div></div>
        <div class="row" style="justify-content:center;margin-top:14px" id="ctl"><button class="btn primary" id="rev">I've sung it. Show the lyrics</button></div></div>`;
      setTimeout(() => speak('자리에서 일어나서 애국가를 불러 주십시오.', 1, null, 'm'), 300);
      $('#rev').onclick = () => { shown = true; $('#ans').innerHTML = `<div class="iv-a"><div class="k">${ANTHEM.map(x => esc(x.ko)).join('<br>')}<br><b>(후렴)</b> ${esc(CHORUS.ko)}</div></div>`; ctl(); };
    }
  }
  function ctl() { $('#ctl').innerHTML = `<button class="btn" id="b0" style="color:var(--red)">✗ Couldn't answer</button><button class="btn" id="b1" style="color:var(--amber)">~ Partly</button><button class="btn" id="b2" style="color:var(--green)">✓ Answered well</button>`; [0, 1, 2].forEach(n => $('#b' + n).onclick = () => grade(n)); }
  function grade(n) { const st = steps[s]; results.push({ st, n }); if (st.type === 'q') S.iv[ivKey(st.c, st.i)] = n === 2 ? 'ok' : 'again'; save(); s++; draw(); }
  function finish() {
    clearInterval(timer); logStudy(10);
    const sec = Math.floor((Date.now() - t0) / 1000);
    const areas = [['한국어 능력', r => r.st.type === 'reading'], ...B.interview.filter(c => c.id !== 'anthem').map(c => [c.ko, r => r.st.c === c]), ['애국가', r => r.st.type === 'anthem']];
    const rows = areas.map(([name, f]) => { const rs = results.filter(f); const pts = rs.reduce((a, r) => a + r.n, 0), max = rs.length * 2; const pct = max ? pts / max : 0; return { name, pct, pass: pct >= 0.6 }; });
    const passAll = rows.every(r => r.pass);
    v.innerHTML = `<div class="page q-card"><div class="card" style="padding:30px;text-align:center"><div style="font-size:44px">${passAll ? '🇰🇷' : '📚'}</div><h1>${passAll ? 'You would likely pass. 축하합니다!' : 'Not yet. Keep practising!'}</h1><p class="muted">Time: ${Math.floor(sec / 60)} min ${sec % 60} s. Every area must be passed (here: at least 60% of points).</p></div>
      <div class="card" style="margin-top:14px">${rows.map(r => `<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line)"><span class="ko" style="flex:1;font-weight:600">${r.name}</span><div class="bar res-bar"><i style="width:${r.pct * 100}%"></i></div><span class="pill ${r.pass ? 'green' : 'red'}">${r.pass ? 'pass' : 'needs work'}</span></div>`).join('')}</div>
      ${results.filter(r => r.n < 2 && r.st.type === 'q').length ? `<h2>Questions to review</h2>${results.filter(r => r.n < 2 && r.st.type === 'q').map(r => `<div class="card" style="margin-bottom:8px"><div class="ko" style="font-weight:600">${esc(r.st.it.qko)}</div><div class="ko" style="margin-top:6px;color:var(--blue)">${esc(r.st.it.ako)}</div><div class="muted" style="font-size:13px;margin-top:4px">${esc(r.st.it.aen)}</div></div>`).join('')}` : ''}
      <div class="row" style="justify-content:center;margin-top:16px"><button class="btn primary" id="again">New mock interview</button><a class="btn" href="#interview">Back</a></div></div>`;
    $('#again').onclick = () => mockInterview(v);
  }
  draw();
}

/* ---------- ANTHEM ---------- */
// each verse in its four sung phrases (two bars each); ko is the whole verse for speech
const ANTHEM = [
  { p: ['동해 물과 백두산이', '마르고 닳도록', '하느님이 보우하사', '우리나라 만세'], en: 'Until the East Sea\'s waters and Baekdu Mountain are dried and worn away, may God protect and preserve our country. Hurrah for our nation!', uz: 'Sharqiy dengiz suvlari qurib, Pektu tog‘i yemirilib ketgunga qadar Xudo yurtimizni asrasin. Yashasin vatanimiz!', vi: 'Cho đến khi nước Biển Đông cạn khô và núi Baekdu mòn hết, xin Trời che chở và gìn giữ đất nước ta. Đất nước ta muôn năm!', zh: '直到东海之水干涸、白头山被磨平，愿上天保佑我们的国家。我国万岁！' },
  { p: ['남산 위에 저 소나무', '철갑을 두른 듯', '바람 서리 불변함은', '우리 기상일세'], en: 'Like the pine tree atop Namsan, standing firm as if clad in armour, unchanged through wind and frost, so is our resilient spirit.', uz: 'Namsan tepasidagi qarag‘ay go‘yo sovut kiygandek mustahkam turadi; shamolu qirovda ham o‘zgarmasligi bizning ruhimizdir.', vi: 'Như cây thông trên núi Namsan đứng vững như khoác áo giáp, không đổi thay trước gió sương, đó chính là khí phách của chúng ta.', zh: '就像南山上的松树，仿佛披着铠甲，历经风霜而不变，这就是我们的气概。' },
  { p: ['가을 하늘 공활한데', '높고 구름 없이', '밝은 달은 우리 가슴', '일편단심일세'], en: 'The autumn sky is vast and empty, high and cloudless; the bright moon is our heart, undivided and true.', uz: 'Kuzgi osmon keng va bepoyon, baland va bulutsiz; yorqin oy bizning yuragimiz, sodiq va bir butun.', vi: 'Bầu trời mùa thu bao la, cao vời và không một gợn mây; vầng trăng sáng là tấm lòng của chúng ta, một lòng son sắt.', zh: '秋日的天空辽阔高远、万里无云；明亮的月亮就是我们的心，一片丹心。' },
  { p: ['이 기상과 이 맘으로', '충성을 다하여', '괴로우나 즐거우나', '나라 사랑하세'], en: 'With this spirit and this mind, let us give all our loyalty, and in sorrow or in joy, let us love our country.', uz: 'Shu ruh va shu qalb bilan butun sadoqatimizni beraylik; qayg‘uda ham, shodlikda ham vatanimizni sevaylik.', vi: 'Với khí phách và tấm lòng này, hãy dốc hết lòng trung thành, dù khổ đau hay vui sướng, hãy yêu đất nước ta.', zh: '以这样的气概和这样的心，竭尽忠诚，无论苦乐，都要热爱我们的国家。' }
].map(x => ({ ...x, ko: x.p.join(' ') }));
const CHORUS = { p: ['무궁화 삼천리', '화려 강산', '대한 사람 대한으로', '길이 보전하세'], en: 'Mugunghwa (rose of Sharon) and three thousand ri of splendid rivers and mountains; Koreans, let us always stay true to Korea.', uz: 'Mugunghva va uch ming lilik go‘zal tog‘u daryolar; koreyslar, Koreyaga doim sodiq qolaylik.', vi: 'Hoa Mugunghwa và ba nghìn ri non sông tươi đẹp; người Hàn Quốc, hãy mãi mãi gìn giữ đất nước Hàn Quốc.', zh: '无穷花三千里，锦绣江山；大韩之人，永远守护大韩。' };
CHORUS.ko = CHORUS.p.join(' ');
routes.anthem = v => {
  const tl = x => x[TLANG] || x.en;
  // a phrase is a row: Korean words over their romanization, each word its own span so the sung word can light up
  const phrase = (ph, j) => `<div class="ph" data-j="${j}"><div class="k">${ph.split(' ').map(w => `<span class="w">${esc(w)}</span>`).join(' ')}</div><div class="r">${ph.split(' ').map(w => `<span class="w">${esc(romanize(w))}</span>`).join(' ')}</div></div>`;
  const verse = (title, x, cls = '') => `<div class="card verse ${cls}"><div class="row"><h3 style="flex:1">${title}</h3><button class="btn small" data-say="${esc(x.ko)}">${ic('volume')} Listen</button><button class="btn small" data-say="${esc(x.ko)}" data-rate="0.75">Slowly</button><button class="btn small sing">${ic('music')} Sing</button></div><div class="phs">${x.p.map(phrase).join('')}</div><div class="e">${esc(tl(x))}</div></div>`;
  v.innerHTML = `<div class="page" style="max-width:860px"><h1>National anthem <span class="ko muted">애국가</span></h1>
    <p class="sub">In the interview you must <b>stand up and sing the anthem</b> with correct lyrics, pitch and rhythm. Usually the first verse and chorus are enough, but learn all four. The chorus (<span class="ko">후렴</span>) is sung after every verse. The lyrics also appear on page 35 of the book.</p>
    <div class="card anthem-player"><div class="row"><h3 style="flex:1;margin:0">Official recording <span class="muted" style="font-weight:400;font-size:13px">2018, public domain</span></h3>
      <div class="seg" role="group" aria-label="Recording"><button class="btn small primary" data-rec="choir">With singing</button><button class="btn small" data-rec="inst">Music only</button></div></div>
      <div class="row" style="margin-top:10px"><button class="btn icon" id="ap-play" title="Play">${ic('play')}</button><input type="range" id="ap-pos" min="0" max="1000" value="0" style="flex:1" aria-label="Position"><span class="muted" id="ap-time" style="font-size:13px;min-width:86px;text-align:right">0:00</span></div>
      <p class="muted" style="margin:8px 0 0;font-size:13px">Listen with singing first to learn the melody, then choose music only and sing yourself. The words light up as they are sung; press a verse's Sing button to jump to it.</p></div>
    <div class="row" style="margin-bottom:14px"><button class="btn primary" id="all">${ic('play')} Read all verses</button><button class="btn" id="hideK">Test me: hide lyrics</button><a class="btn" href="#lesson/5/35">Open book page 35</a></div>
    <div class="row text-tools" style="margin-bottom:12px"><label class="switch"><input type="checkbox" id="showEn" ${S.settings.showEn ? 'checked' : ''}> ${TL_LABEL}</label><label class="switch"><input type="checkbox" id="rom" ${S.settings.romanize ? 'checked' : ''}> Romanization</label></div>
    <div id="vs">${ANTHEM.map((x, i) => verse(`${i + 1}절 · Verse ${i + 1}`, x) + verse('후렴 · Chorus', CHORUS, 'chorus')).join('')}</div>
    <div class="card"><b>Tip.</b> <span class="muted">Listen and Slowly read the words so you learn the pronunciation. The official recording above has the melody and rhythm. Stand straight, face forward, and sing with energy (<span class="ko">힘차게</span>).</span></div></div>`;
  const vs = $('#vs');
  const tools = () => { vs.classList.toggle('no-en', !S.settings.showEn); vs.classList.toggle('no-rom', !S.settings.romanize); };
  tools();
  $('#showEn').onchange = e => { S.settings.showEn = e.target.checked; save(); tools(); $$('#vs .e.show').forEach(x => x.classList.toggle('show', false)); };
  // translation off = blurred; tap a line to reveal it, as in the lessons
  vs.addEventListener('click', e => { const x = e.target.closest('.e'); if (x && vs.classList.contains('no-en')) x.classList.toggle('show'); });
  $('#rom').onchange = e => { S.settings.romanize = e.target.checked; save(); tools(); };
  // official recording: anthem/choir.ogg and anthem/inst.ogg; window.ANTHEM_TIMES = { choir: [8 start times], inst: [...] } (verse, chorus, verse, chorus, ...)
  // Each section is four phrases of equal length (two bars each). Inside a phrase each syllable gets one beat and the last one two.
  const T = window.ANTHEM_TIMES || {}, au = new Audio(); let rec = 'choir';
  const cards = $$('#vs .verse'), fmt = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  const words = cards.map(c => $$('.ph', c).map(ph => ({ ph, k: $$('.k .w', ph), r: $$('.r .w', ph) })));
  const where = t => {
    const ts = T[rec] || []; let i = -1; ts.forEach((s, k) => { if (t >= s) i = k; });
    if (i < 0) return null;
    const len = (ts[i + 1] || ts[i] + (ts[1] - ts[0] || 29.7)) - ts[i], x = (t - ts[i]) / len; if (x >= 1) return null;
    const j = Math.min(3, Math.floor(x * 4)), f = x * 4 - j;
    const ws = words[i][j].k.map(w => [...w.textContent].length); ws[ws.length - 1] += 1;
    const tot = ws.reduce((a, b) => a + b, 0); let acc = 0, w = 0; for (; w < ws.length - 1; w++) { acc += ws[w] / tot; if (f < acc) break; }
    return { i, j, w };
  };
  let last = '';
  const paint = () => {
    const at = au.paused ? null : where(au.currentTime), key = at ? `${at.i}.${at.j}.${at.w}` : '';
    if (key === last) return;
    const prevI = last ? +last.split('.')[0] : -1; last = key;
    $$('#vs .now, #vs .sung').forEach(e => e.classList.remove('now', 'sung'));
    cards.forEach((c, k) => c.classList.toggle('singing', !!at && k === at.i));
    if (!at) return;
    const ph = words[at.i][at.j]; ph.ph.classList.add('now');
    for (let w = 0; w <= at.w; w++) { ph.k[w].classList.add('sung'); ph.r[w] && ph.r[w].classList.add('sung'); }
    if (at.i !== prevI) cards[at.i].scrollIntoView({ block: 'center', behavior: 'smooth' });
  };
  let stopAt = 0; // end of the section a Sing button started (0 = play to the end)
  let raf = 0; const loop = () => { if (stopAt && au.currentTime >= stopAt) { au.pause(); stopAt = 0; } paint(); if (!au.paused) raf = requestAnimationFrame(loop); };
  const load = r => { const t = au.currentTime, playing = !au.paused; rec = r; au.src = `anthem/${r}.ogg`; au.currentTime = t; if (playing) au.play(); $$('[data-rec]').forEach(b => b.classList.toggle('primary', b.dataset.rec === r)); };
  load('choir');
  $$('[data-rec]').forEach(b => b.onclick = () => load(b.dataset.rec));
  $('#ap-play').onclick = () => { stopSpeech(); stopAt = 0; au.paused ? au.play() : au.pause(); };
  au.onplay = () => { $('#ap-play').innerHTML = ic('pause'); cancelAnimationFrame(raf); loop(); };
  au.onpause = () => { $('#ap-play').innerHTML = ic('play'); paint(); };
  $('#ap-pos').oninput = e => { stopAt = 0; if (au.duration) au.currentTime = e.target.value / 1000 * au.duration; };
  au.ontimeupdate = () => { if (!au.duration) return; $('#ap-pos').value = Math.round(au.currentTime / au.duration * 1000); $('#ap-time').textContent = `${fmt(au.currentTime)} / ${fmt(au.duration)}`; };
  au.onended = () => { last = 'end'; paint(); };
  cards.forEach((c, k) => { const b = $('.sing', c); const ts = () => T[rec] || []; if (!(T.choir || []).length) { b.remove(); return; } b.onclick = () => { stopSpeech(); const t = ts(); au.currentTime = t[k] || 0; stopAt = t[k + 1] || (t[k] ? t[k] + ((t[1] - t[0]) || 29.7) : 0); au.play(); }; });
  const prevClean = cleanup; cleanup = () => { cancelAnimationFrame(raf); au.pause(); au.src = ''; prevClean && prevClean(); };
  v.addEventListener('click', e => { if (e.target.closest('[data-say]')) { au.pause(); stopAt = 0; } }, true);
  $('#all').onclick = () => { au.pause(); speakSeq(ANTHEM.flatMap(x => [x.ko, CHORUS.ko]), { onLine: i => { cards.forEach(c => c.style.outline = ''); if (i >= 0) { cards[i].style.outline = '2px solid var(--blue)'; cards[i].scrollIntoView({ block: 'center', behavior: 'smooth' }); } } }); };
  $('#hideK').onclick = e => { const on = e.target.classList.toggle('primary'); $$('#vs .k, #vs .r').forEach(k => { k.style.filter = on ? 'blur(7px)' : ''; k.style.cursor = 'pointer'; k.onclick = () => k.style.filter = ''; }); };
};

/* ---------- WHOLE BOOK ---------- */
routes.book = (v, p) => {
  const pages = Array.from({ length: B.totalPages }, (_, i) => i + 1);
  const start = Math.min(B.totalPages, Math.max(1, Math.floor(+(p || S.bookPage || 1)) || 1)) - 1;
  v.innerHTML = `<div class="split"><section class="book-pane" id="bp" style="flex:2 1 66%"></section><div class="splitter" title="Drag to resize. Double-click to reset."></div><section class="text-pane" style="flex:1 1 34%"><div class="pane-head"><div class="title">Whole book <span class="ko muted">책 전체</span></div></div><div class="text-scroll" id="info"></div></section></div>`;
  let link = null;
  const viewer = bookViewer($('#bp'), pages, start, pg => {
    if (!link) link = linkBook(viewer, $('#info')); link.reset();
    S.bookPage = pg; save(); history.replaceState(null, '', '#book/' + pg);
    const L = lessonOfPage(pg); const P = L && L.pages.find(x => x.p === pg);
    $('#info').innerHTML = L ? `<div class="card"><div class="no" style="color:var(--red);font-size:12px;font-weight:700">${lessonLabel(L)}</div><div class="ko" style="font-weight:700;font-size:18px">${esc(L.ko.replace(/^\d+\.\s*/, ''))}</div><div class="muted">${esc(L.en)}</div><a class="btn primary small" style="margin-top:10px" href="#lesson/${L.n}/${pg}">Open this page in the lesson view</a></div>
      <div style="margin-top:14px">${P && P.lines.length ? P.lines.map(lineHTML).join('') : '<div class="empty">No text on this page.</div>'}</div>` : `<div class="empty">Page ${pg}${pg >= 117 ? ' (end of the book)' : ''}</div>`;
    if (P) bindLineWords($('#info'), P.lines);
  });
  splitter(v, 'book');
  onKeys(e => { if (e.key === 'ArrowRight') viewer.next(); if (e.key === 'ArrowLeft') viewer.prev(); });
  const prev = cleanup; cleanup = () => { viewer.destroy(); prev && prev(); };
};

/* ---------- SEARCH ---------- */
routes.search = (v, q0) => {
  v.innerHTML = `<div class="page"><h1>Search <span class="ko muted">검색</span></h1><p class="sub">Search the whole book text, the word list and the interview questions, in Korean or English.</p>
    <input type="search" id="q" placeholder="e.g. 독립, election, 태극기, Dokdo…" style="width:100%;font-size:18px;padding:12px 16px" value="${esc(q0 || routes.search.q || '')}" autofocus><div id="res" style="margin-top:16px"></div></div>`;
  const hl = (s, q) => esc(s).replace(new RegExp(esc(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), m => `<mark>${m}</mark>`);
  function run() {
    const q = $('#q').value.trim(); routes.search.q = q;
    if (q.length < 1) { $('#res').innerHTML = ''; return; }
    const ql = q.toLowerCase();
    const lines = []; B.lessons.forEach(L => L.pages.forEach(P => P.lines.forEach(l => { if (l[0].includes(q) || l[1].toLowerCase().includes(ql)) lines.push({ L, P, l }); })));
    const words = B.words.filter(w => w.ko.includes(q) || w.en.toLowerCase().includes(ql));
    const ivs = B.interview.flatMap(c => c.items.filter(it => (it.qko + it.ako).includes(q) || (it.qen + ' ' + it.aen).toLowerCase().includes(ql)));
    $('#res').innerHTML = `${words.length ? `<h2>Words (${words.length})</h2><div class="card" style="padding:0;max-height:360px;overflow:auto">${wordTable(words.slice(0, 200), { lessons: true, hl: q })}</div>` : ''}
      ${ivs.length ? `<h2>Interview questions (${ivs.length})</h2><div class="card" style="padding:0">${ivs.map(it => `<a class="result" style="display:block;text-decoration:none;color:inherit" href="#interview"><div class="ko" style="font-weight:600">${hl(it.qko, q)}</div><div class="muted" style="font-size:13px">${hl(it.qen, q)}</div></a>`).join('')}</div>` : ''}
      <h2>Book text (${lines.length})</h2>${lines.length ? `<div class="card" style="padding:0">${lines.slice(0, 300).map(({ L, P, l }) => `<a class="result" style="display:block;text-decoration:none;color:inherit" href="#lesson/${L.n}/${P.p}"><span class="pill">${lessonLabel(L)} · p.${P.p}</span> <span class="ko">${hl(l[0], q)}</span><div class="muted" style="font-size:13px;margin-top:3px">${hl(l[1], q)}</div></a>`).join('')}</div>` : '<div class="empty">No matches in the book text.</div>'}`;
    bindWordTable($('#res'));
  }
  $('#q').oninput = run; run(); $('#q').focus();
};

/* ---------- SETTINGS ---------- */
routes.settings = v => {
  const st = S.settings;
  v.innerHTML = `<div class="page" style="max-width:760px"><h1>Settings <span class="ko muted">설정</span></h1>
    <div class="card" style="display:grid;gap:16px">
      <label class="row"><span style="flex:1">Theme</span><select id="theme"><option value="light">Light</option><option value="dark">Dark</option></select></label>
      <label class="row"><span style="flex:1">Text size</span><input type="range" id="fs" min="14" max="22" value="${st.fontSize}"><span id="fsv">${st.fontSize}px</span></label>
      <label class="row"><span style="flex:1">Show romanization under Korean text</span><input type="checkbox" id="rom" ${st.romanize ? 'checked' : ''}></label>
      <label class="row"><span style="flex:1">App language<br><span class="muted" style="font-size:13px">Ilova tili. Menus, buttons and instructions.</span></span><select id="ul"><option value="en">English</option><option value="uz">O'zbekcha</option><option value="vi">Tiếng Việt</option><option value="zh">中文</option></select></label>
      <label class="row"><span style="flex:1">Content translation language<br><span class="muted" style="font-size:13px">Tarjima tili. Used for sentences, words, examples, quizzes and interview answers.</span></span><select id="tl"><option value="en">English</option><option value="uz">O'zbekcha</option><option value="vi">Tiếng Việt</option><option value="zh">中文</option></select></label>
      <label class="row"><span style="flex:1">Show translations in lessons (turn off to test yourself; click a blurred line to reveal it)</span><input type="checkbox" id="en" ${st.showEn ? 'checked' : ''}></label>
      <label class="row"><span style="flex:1">New flashcards per session</span><input type="number" id="npd" min="5" max="200" value="${st.newPerDay}" style="width:90px;border:1px solid var(--line);border-radius:8px;padding:6px;background:var(--panel)"></label>
      <label class="row"><span style="flex:1">Auto-play Korean pronunciation on flashcards</span><input type="checkbox" id="ap" ${st.autoplay ? 'checked' : ''}></label>
      <label class="row"><span style="flex:1">Voice<br><span class="muted" style="font-size:13px">Reads the lessons, words and examples. Interview questions are read by the other voice, as the interviewer.</span></span><select id="vc"${HAVE_VOICES.length < 2 ? ' disabled' : ''}>${HAVE_VOICES.map(v => `<option value="${v}">${VOICES[v]}</option>`).join('')}</select><button class="btn small" data-say="안녕하세요. 저는 대한민국 국민이 되고 싶습니다.">${ic('volume')} Test</button></label><label class="row"><span style="flex:1">Voice speed</span><input type="range" id="sr" min="0.6" max="1.3" step="0.05" value="${st.speechRate || 1}"><span id="srv">${(st.speechRate || 1).toFixed(2)}×</span></label>
    </div>
    ${window.PWA ? `<h2>Offline use</h2><div class="card"><p class="muted" style="margin-top:0">Book pages and audio are saved on this device the first time you open them. To use the whole app without internet, save everything now (about 120 MB for one voice, 210 MB for both).</p>
      <div class="row"><button class="btn primary" id="off1">Save book and my voice</button><button class="btn" id="off2"${HAVE_VOICES.length < 2 ? ' hidden' : ''}>Save book and both voices</button><span class="muted" id="offst" style="font-size:13px"></span></div></div>` : ''}
    <h2>Your progress data</h2>
    <div class="card"><p class="muted" style="margin-top:0">Progress is saved on this computer automatically. You can back it up or move it to another computer.</p>
      <div class="row"><button class="btn" id="exp">Export backup</button><label class="btn">Import backup<input type="file" id="imp" accept=".json" style="display:none"></label><span style="flex:1"></span><button class="btn" id="reset" style="color:var(--red)">Reset all progress</button></div></div>
    <h2>About this app and the book</h2><div class="card notice">${NOTICE_HTML}</div><h2>Licenses</h2><div class="card" style="font-size:14px;line-height:1.6"><p style="margin-top:0">This app is built with open-source software and fonts. ${IS_DESKTOP ? 'Their license texts, and this notice, are in the <b>licenses</b> folder where the app is installed.' : 'Their license texts, and this notice, are in the <a href="licenses/NOTICE.txt" target="_blank">licenses</a> folder of this site.'}</p><ul style="margin:0;padding-left:20px">${IS_DESKTOP ? '<li>Electron and Chromium: MIT License and the Chromium licenses</li>' : ''}<li>Pretendard font: SIL Open Font License 1.1</li><li>Gowun Batang font: SIL Open Font License 1.1</li><li>CosyVoice3 (Fun-CosyVoice3-0.5B) text-to-speech, used to record the woman's voice: Apache License 2.0</li><li>Qwen3-TTS 1.7B text-to-speech, used to record the man's voice: Apache License 2.0</li><li>Lucide icons: ISC License</li></ul></div><h2>Keyboard shortcuts</h2><div class="card muted" style="font-size:14px"><span class="kbd">←</span><span class="kbd">→</span> turn pages, <span class="kbd">Space</span> flip card, <span class="kbd">1</span>–<span class="kbd">4</span> rate/answer${IS_DESKTOP ? ', <span class="kbd">F11</span> full screen' : ''}.</div></div>`;
  if (window.PWA) {
    const stEl = $('#offst'); PWA.savedCount().then(n => { if (n) stEl.textContent = `${n} files saved on this device.`; });
    const run = async voices => {
      $('#off1').disabled = $('#off2').disabled = true;
      const r = await PWA.saveOffline(voices, (d, t) => { stEl.textContent = `Saving… ${d} / ${t}`; });
      stEl.textContent = r.failed ? `Saved, but ${r.failed} files failed. Check the connection and press again.` : 'Everything is saved. The app now works without internet.';
      $('#off1').disabled = $('#off2').disabled = false;
    };
    $('#off1').onclick = () => run([voiceDir('f')]); $('#off2').onclick = () => run(HAVE_VOICES.slice());
  }
  $('#theme').value = st.theme;
  if (LEGACY_AUDIO || HAVE_VOICES.length === 1) { $('#vc').disabled = true; $('#vc').title = 'The second voice comes in the next update'; if (HAVE_VOICES.length === 1) st.voice = HAVE_VOICES[0]; }
  $('#vc').value = HAVE_VOICES.includes(st.voice) ? st.voice : HAVE_VOICES[0]; $('#vc').onchange = e => { st.voice = e.target.value; save(); };
  $('#theme').onchange = e => { st.theme = e.target.value; save(); applySettings(); themeIcon(); };
  $('#fs').oninput = e => { st.fontSize = +e.target.value; $('#fsv').textContent = st.fontSize + 'px'; save(); applySettings(); };
  $('#rom').onchange = e => { st.romanize = e.target.checked; save(); };
  $('#en').onchange = e => { st.showEn = e.target.checked; save(); };
  $('#tl').value = TLANG; $('#tl').onchange = e => { st.tlang = e.target.value; save(); location.reload(); }; $('#ul').value = window.UILANG || 'en'; $('#ul').onchange = e => { st.uilang = e.target.value; save(); location.reload(); };
  $('#ap').onchange = e => { st.autoplay = e.target.checked; save(); };
  $('#sr').oninput = e => { st.speechRate = +e.target.value; $('#srv').textContent = st.speechRate.toFixed(2) + '×'; save(); };
  $('#npd').onchange = e => { st.newPerDay = Math.max(5, Math.min(200, +e.target.value || 20)); save(); };
  $('#exp').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' })); a.download = `proud-korean-backup-${today()}.json`; a.click(); };
  $('#imp').onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { try { const d = JSON.parse(t); if (!d.settings) throw 0; Object.keys(S).forEach(k => delete S[k]); Object.assign(S, d); save(); applySettings(); toast('Backup restored'); render(); } catch { toast('That file is not a valid backup'); } }); };
  $('#reset').onclick = () => { const b = $('#reset'); if (b.dataset.sure) { localStorage.removeItem(KEY); location.reload(); } else { b.dataset.sure = 1; b.textContent = 'Click again to confirm reset'; } };
};

$$('#sidebar a[data-ic]').forEach(a => { const t = $('span', a); const name = t ? [t.firstChild.textContent.trim(), $('small', t)?.textContent].filter(Boolean).join(' · ') : ''; if (name) { a.title = name; a.setAttribute('aria-label', name); a.dataset.short = { home: 'Home', lessons: 'Lessons', book: 'Book', words: 'Words', cards: 'Cards', quiz: 'Quiz', interview: 'Interview', anthem: 'Anthem', search: 'Search', settings: 'Settings' }[a.dataset.nav] || ''; } a.insertAdjacentHTML('afterbegin', ic(a.dataset.ic)); });
/* phone: bottom tab bar; the sidebar becomes the "More" sheet */
(() => {
  const tabs = [['home', 'home', 'Home'], ['lessons', 'book', 'Lessons'], ['cards', 'layers', 'Cards'], ['interview', 'mic', 'Interview']];
  const bar = document.createElement('nav'); bar.id = 'tabbar'; bar.setAttribute('aria-label', 'Main');
  bar.innerHTML = tabs.map(([h, i, t]) => `<a href="#${h}" data-tab="${h}">${ic(i)}<span>${t}</span></a>`).join('') + `<button id="more-btn" aria-expanded="false">${ic('grid')}<span>More</span></button>`;
  document.body.appendChild(bar);
  const scrim = document.createElement('div'); scrim.id = 'scrim'; document.body.appendChild(scrim);
  const sb = $('#sidebar');
  const setMore = on => {
    document.body.classList.toggle('more-open', on); $('#more-btn').setAttribute('aria-expanded', on);
    if (isPhone()) { sb.setAttribute('role', 'dialog'); sb.setAttribute('aria-modal', 'true'); sb.setAttribute('aria-label', 'More'); sb.inert = !on; if (on) [...sb.querySelectorAll('a,button')].find(x => x.offsetParent)?.focus({ preventScroll: true }); else if (document.activeElement && sb.contains(document.activeElement)) $('#more-btn').focus({ preventScroll: true }); }
  };
  const fit = () => { if (isPhone()) { sb.inert = !document.body.classList.contains('more-open'); } else { sb.inert = false; sb.removeAttribute('role'); sb.removeAttribute('aria-modal'); document.body.classList.remove('more-open'); } };
  matchMedia(PHONE_MQ).addEventListener('change', fit); fit();
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('more-open')) setMore(false); });
  $('#more-btn').onclick = () => setMore(!document.body.classList.contains('more-open'));
  scrim.onclick = () => setMore(false);
  $('#sidebar').addEventListener('click', e => { if (e.target.closest('a')) setMore(false); });
  const mark = () => { const n = (location.hash.slice(1) || 'home').split('/')[0]; const k = n === 'lesson' ? 'lessons' : n; $$('#tabbar a').forEach(a => a.classList.toggle('on', a.dataset.tab === k)); $('#more-btn').classList.toggle('on', !tabs.some(t => t[0] === k)); };
  addEventListener('hashchange', mark); mark();
})();
function themeIcon() { $('#theme-toggle').innerHTML = ic(S.settings.theme === 'dark' ? 'sun' : 'moon'); }
$('#theme-toggle').onclick = () => { S.settings.theme = S.settings.theme === 'dark' ? 'light' : 'dark'; save(); applySettings(); themeIcon(); const t = document.getElementById('theme'); if (t) t.value = S.settings.theme; };
themeIcon();
/* ---------- ownership notice ---------- */
const NOTICE_HTML = `<p><b>This is an unofficial study aid.</b> The book <span class="ko">「자랑스러운 한국인」</span> (6th edition, September 2020) is published by the Nationality Division of the Ministry of Justice of the Republic of Korea (<span class="ko">법무부 국적과</span>). All rights in the book, including its text, illustrations and page images, belong to the Ministry of Justice and the book's other rights holders. The same applies to the interviewer training material behind the interview questions.</p>
<p>The makers of this app claim no ownership of that content. The app is not made, approved or endorsed by the Ministry of Justice or any other government body.</p>
<p>The app is free and for personal, non-commercial, educational use only, to help learners prepare for the naturalization interview. Please don't sell it or use it commercially.</p>
<p class="muted">The English translations, word list, example sentences, story summaries, quizzes, romanization and audio were made for this app and may contain mistakes. The official book is always the authoritative source. Rights holders who want content changed or removed can contact the person who shared the app, and it will be removed.</p>
<p class="ko muted">이 앱은 비공식 학습 도구입니다. 책의 모든 권리는 법무부와 해당 권리자에게 있으며, 제작자는 어떠한 소유권도 주장하지 않습니다. 비상업적 교육 목적으로만 사용하십시오.</p>`;
function showNotice() {
  const d = document.createElement('div'); d.className = 'modal-wrap';
  d.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-labelledby="nt"><h2 id="nt" style="margin-top:0">About this app and the book</h2>${NOTICE_HTML}<div class="row" style="justify-content:flex-end"><button class="btn primary" id="nt-ok">I understand</button></div></div>`;
  document.body.appendChild(d); const app = $('#app'); app.inert = true; $('#tabbar') && ($('#tabbar').inert = true);
  const m = $('.modal', d); m.tabIndex = -1; m.focus({ preventScroll: true }); m.scrollTop = 0;
  const close = () => { S.noticeSeen = 1; save(); d.remove(); app.inert = false; $('#tabbar') && ($('#tabbar').inert = false); document.removeEventListener('keydown', key, true); const vw = $('#view'); vw.tabIndex = -1; vw.focus({ preventScroll: true }); };
  const key = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } else if (e.key === 'Tab') { e.preventDefault(); e.stopPropagation(); $('#nt-ok').focus(); } else e.stopPropagation(); };
  document.addEventListener('keydown', key, true);
  $('#nt-ok').onclick = close;
}

render();
if (!S.noticeSeen) showNotice();
