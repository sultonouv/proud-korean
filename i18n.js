/* Languages. Two separate settings:
   - settings.uilang: the app (interface) language: menus, buttons, labels, hints, messages.
   - settings.tlang: the content translation language: book sentences, words, examples, quizzes, interview answers.
   Each is 'en', 'uz', 'vi' or 'zh'. Korean always stays Korean.
   This file loads, before app.js runs:
   - tl/<tlang>.js  -> window.TL = { English text: translation }   (not for English)
   - ui/<uilang>.js -> window.UI_PACK = tr => ({ T, P, lessonTok, isLessonList })   (not for English)
   The app's screens are written in English; with another app language this layer swaps the
   interface text as it is drawn (a MutationObserver), using the pack's exact strings (T) and patterns (P). */
(() => {
  const LANGS = ['en', 'uz', 'vi', 'zh'];
  let st = {};
  try { st = (JSON.parse(localStorage.getItem('proud-korean-state-v1') || '{}').settings) || {}; } catch (e) {}
  const UI = LANGS.includes(st.uilang) ? st.uilang : 'en';
  const CT = LANGS.includes(st.tlang) ? st.tlang : 'en';
  window.UILANG = UI; window.TLANG_SETTING = CT;
  window.LANG_NAMES = { en: 'English', uz: "O'zbekcha", vi: 'Tiếng Việt', zh: '中文' };
  // document.write keeps the order: these files run after this one and before app.js
  if (CT !== 'en') document.write(`<script src="tl/${CT}.js"><\/script>`);
  if (UI === 'en') return;
  document.documentElement.lang = UI === 'zh' ? 'zh-Hans' : UI;
  document.write(`<script src="ui/${UI}.js"><\/script>`);

  // the language pack file calls this on its last line, once it has loaded
  window.I18N_START = () => {
    let T = {}, P = [], lessonTok = s => s, isLessonList = () => false;
    const tr = s => (T[s] !== undefined ? T[s] : rx(s));
    try { ({ T, P, lessonTok, isLessonList } = window.UI_PACK(s => tr(s))); } catch (e) { console.error('language pack', e); return; }
    function rx(s) {
      if (isLessonList(s)) return lessonTok(s);
      for (const [re, to] of P) {
        if (!re.test(s)) continue;
        const out = s.replace(re, to);
        if (out && out !== 'null') return out;
      }
      return null;
    }
    const ATTRS = ['title', 'placeholder', 'aria-label', 'data-short'];
    const done = new WeakMap(), doneA = new WeakMap();
    function fixText(n) {
      const v = n.nodeValue; if (!v || !/[A-Za-z]/.test(v)) return;
      if (done.get(n) === v) return;
      const s = v.trim(); const out = tr(s);
      if (out != null && out !== s) { const lead = v.match(/^\s*/)[0], trail = v.match(/\s*$/)[0]; n.nodeValue = lead + out + trail; }
      done.set(n, n.nodeValue);
    }
    function fixAttrs(el) {
      // remember what we wrote, so our own change (seen again by the observer) is not translated a second time
      let mine = doneA.get(el); if (!mine) { mine = {}; doneA.set(el, mine); }
      for (const a of ATTRS) {
        const v = el.getAttribute && el.getAttribute(a); if (!v || !/[A-Za-z]/.test(v) || mine[a] === v) continue;
        const o = tr(v.trim()); if (o != null && o !== v) { mine[a] = o; el.setAttribute(a, o); } else mine[a] = v;
      }
    }
    function walk(root) {
      if (root.nodeType === 3) { fixText(root); return; }
      if (root.nodeType !== 1 || /^(SCRIPT|STYLE|TEXTAREA)$/.test(root.tagName)) return;
      fixAttrs(root);
      const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
      let n; while ((n = tw.nextNode())) { if (n.nodeType === 3) { const p = n.parentElement; if (p && /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName)) continue; fixText(n); } else fixAttrs(n); }
    }
    window.UI_TR = s => { const o = tr(String(s).trim()); return o == null ? s : o; };
    const start = () => {
      walk(document.body);
      new MutationObserver(ms => {
        for (const m of ms) {
          if (m.type === 'characterData') fixText(m.target);
          else if (m.type === 'attributes') fixAttrs(m.target);
          else m.addedNodes.forEach(walk);
        }
      }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    };
    if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  };
})();
