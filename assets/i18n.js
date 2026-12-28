/* 한국어/일본어/영어 전환
   페이지 코드는 한국어 그대로 두고, 화면에 나타나는 글자·이미지·접근성 라벨만 사전(i18n-ja.js, i18n-en.js)으로 바꾼다.
   <head>에서 먼저 실행되어, 이후 추가되는 내용(탭·팝업 등)도 바로 바뀐다. */
(() => {
  const KEY = 'retown-lang', root = document.documentElement;
  const norm = s => s.replace(/\s+/g, ' ').trim();
  const HANGUL = /[가-힣]/;

  /* ---------- 언어 기억: 새로 들어오면 항상 한국어, 고른 언어는 그 탭에서 보는 동안만 유지 (저장이 막힌 환경에서는 주소의 ?lang= 으로 이어감) ---------- */
  let canStore = true;
  const load = () => { try { return sessionStorage.getItem(KEY); } catch (e) { canStore = false; return null; } };
  const save = v => { try { sessionStorage.setItem(KEY, v); } catch (e) { canStore = false; } };
  const saved = load(), asked = new URLSearchParams(location.search).get('lang');
  let lang = ['ja', 'en'].includes(asked || saved) ? asked || saved : 'ko';
  if (asked) save(lang);

  /* ---------- 번역 ---------- */
  const DICT = { ja: window.JA, en: window.EN };
  const n = (k, one) => `${k} ${one}${+k === 1 ? '' : 's'}`;   // 영어 단수·복수
  const PATTERNS = { ja: [
    [/^(\d+)장$/, m => `${m[1]}枚`],
    [/^(\d+)분$/, m => `${m[1]}分`],
    [/^(\d+)개 유형$/, m => `${m[1]}類型`],
    [/^([SECG]) · (\d+)개 유형$/, m => `${m[1]} · ${m[2]}類型`],
    [/^사례 (\d+)건$/, m => `事例${m[1]}件`],
    [/^총 결과 (\d+)개$/, m => `全${m[1]}件`],
    [/^(.+)까지 이어짐 ▶$/, m => `${t(m[1])}まで継続 ▶`],
    [/^◀ (.+)부터 이어짐$/, m => `◀ ${t(m[1])}から継続`],
    [/^(.+) — 카드 보러 가기$/, m => `${t(m[1])} — カードを見る`],
    [/^(.+) 카드 뒤집기$/, m => `${t(m[1])} カードを裏返す`],
    [/^(.+) 뒷면: 해결 방법과 사례$/, m => `${t(m[1])} 裏面：解決方法と事例`],
    [/^(.+?)(?: 카드)? 앞면$/, m => `${t(m[1])} 表面`],
    [/^(.+?)(?: 카드)? 뒷면$/, m => `${t(m[1])} 裏面`],
    [/^(.+) \(NEW\)$/, m => `${t(m[1])} (NEW)`],
    [/^← (.+)$/, m => `← ${t(m[1])}`],
    [/^(\d\.|[SECG]-\d\d|P\d) (.+)$/, m => `${m[1]} ${t(m[2])}`],
    [/^(.+) → (.+)$/, m => `${t(m[1])} → ${t(m[2])}`],
  ], en: [
    [/^(\d+)장$/, m => n(m[1], 'card')],
    [/^(\d+)분$/, m => `${m[1]} min`],
    [/^(\d+)개 유형$/, m => n(m[1], 'type')],
    [/^([SECG]) · (\d+)개 유형$/, m => `${m[1]} · ${n(m[2], 'type')}`],
    [/^사례 (\d+)건$/, m => n(m[1], 'case')],
    [/^총 결과 (\d+)개$/, m => n(m[1], 'result')],
    [/^(.+)까지 이어짐 ▶$/, m => `To ${t(m[1]).toLowerCase()} ▶`],
    [/^◀ (.+)부터 이어짐$/, m => `◀ From ${t(m[1]).toLowerCase()}`],
    [/^(.+) — 카드 보러 가기$/, m => `${t(m[1])} — see the card`],
    [/^(.+) 카드 뒤집기$/, m => `Flip the ${t(m[1])} card`],
    [/^(.+) 뒷면: 해결 방법과 사례$/, m => `${t(m[1])}, back: approach and cases`],
    [/^(.+?)(?: 카드)? 앞면$/, m => `${t(m[1])}, front`],
    [/^(.+?)(?: 카드)? 뒷면$/, m => `${t(m[1])}, back`],
    [/^(.+) \(NEW\)$/, m => `${t(m[1])} (NEW)`],
    [/^← (.+)$/, m => `← ${t(m[1])}`],
    [/^(\d\.|[SECG]-\d\d|P\d) (.+)$/, m => `${m[1]} ${t(m[2])}`],
    [/^(.+) → (.+)$/, m => `${t(m[1])} → ${t(m[2])}`],
  ] };
  const quotesReady = {};
  function addQuotes() {            // 인터뷰 인용: 일본어는 원문, 영어는 번역(EN_QUOTES)
    if (quotesReady[lang] || typeof POPUPS === 'undefined') return;
    const D = DICT[lang], bare = s => norm(s.replace(/[“”]/g, ''));
    for (const [id, q] of Object.entries(POPUPS)) {
      const to = (lang === 'ja' ? q.ja && norm(q.ja) : window.EN_QUOTES[id]) || D[norm(q.ko)];
      if (to) { D[norm(q.ko)] = to; D[bare(q.ko)] = bare(to); }
    }
    quotesReady[lang] = true;
  }
  function t(s) {
    if (Object.prototype.hasOwnProperty.call(DICT[lang], s)) return DICT[lang][s];
    for (const [re, fn] of PATTERNS[lang]) { const m = s.match(re); if (m) return fn(m); }
    return s;
  }

  /* ---------- 적용 / 되돌리기 ---------- */
  const ATTRS = ['alt', 'aria-label', 'title'];
  let undo = [];
  const skip = el => !el || el.closest('script,style,[data-no-i18n]');
  function text(n) {
    if (!HANGUL.test(n.nodeValue) || skip(n.parentElement)) return;
    const from = n.nodeValue, core = norm(from);
    let to = t(core);
    if (to === core) { addQuotes(); to = t(core); }
    if (to === core) return;
    const next = from.match(/^\s*/)[0] + to + from.match(/\s*$/)[0];
    n.nodeValue = next; undo.push(() => { if (n.nodeValue === next) n.nodeValue = from; });
  }
  function attr(el, a, to) {
    const from = el.getAttribute(a);
    if (to === from) return;
    el.setAttribute(a, to); undo.push(() => { if (el.getAttribute(a) === to) el.setAttribute(a, from); });
  }
  function element(el) {
    if (skip(el)) return;
    for (const a of ATTRS) { const v = el.getAttribute(a); if (v && HANGUL.test(v)) attr(el, a, t(norm(v))); }
    if (el.tagName === 'IMG') {
      const v = el.getAttribute('src') || '';
      /* 카드: 일본어·영어 화면 모두 일본어/영어가 함께 적힌 카드를 사용 */
      attr(el, 'src', v.replace(/^assets\/cards\/([SECG]-\d\d-(?:front|back)\.png)$/, 'assets/cards/ja/$1')
                       .replace(/^assets\/img\/(result-\w+\.png)$/, `assets/img/${lang}/$1`));
    }
    /* 카드 보는 법: 일본어 카드는 글자 위치가 달라 번호 위치와 이름을 따로 가짐 (data-ja="이름|세로 위치%") */
    const g = el.getAttribute('data-ja');
    if (g === '-') { if (!el.hidden) { el.hidden = true; undo.push(() => { el.hidden = false; }); } }   // 일본어 카드에 없는 항목
    else if (g && el.querySelector('span')) {
      const [label, y] = g.split('|'), span = el.querySelector('span'), style = el.getAttribute('style'), was = span.textContent;
      el.style.setProperty('--y', y + '%'); el.style.setProperty('--yn', y / 100);
      if (lang === 'ja') span.textContent = label;                // 영어 이름은 사전(EN)에서 바뀜
      undo.push(() => { el.setAttribute('style', style); if (span.textContent === label) span.textContent = was; });
    }
  }
  function walk(node) {
    if (node.nodeType === 3) return text(node);
    if (node.nodeType !== 1) return;
    element(node);
    const w = document.createTreeWalker(node, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    const list = []; while (w.nextNode()) list.push(w.currentNode);
    list.forEach(n => n.nodeType === 3 ? text(n) : element(n));
  }
  const mo = new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.isConnected) walk(n); })));

  function apply() {
    root.lang = lang;
    mo.disconnect(); undo.reverse().forEach(f => f()); undo = [];   // 한국어로 되돌린 뒤 새 언어를 적용
    if (lang !== 'ko') {
      if (lang === 'ja' && !document.getElementById('font-ja')) {
        const l = document.createElement('link'); l.id = 'font-ja'; l.rel = 'stylesheet';
        l.href = 'https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;700;900&display=swap'; document.head.append(l);
      }
      walk(root);
      mo.observe(root, { childList: true, subtree: true });
    }
    document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  }

  apply();
  document.addEventListener('DOMContentLoaded', apply);
  document.addEventListener('click', e => {
    const pick = e.target.closest('[data-lang]');
    if (pick) {
      const menu = pick.closest('details'); menu.open = false; menu.querySelector('summary').focus();
      if (pick.dataset.lang === lang) return;
      lang = pick.dataset.lang; save(lang);
      const u = new URL(location.href);
      if (u.searchParams.has('lang')) { u.searchParams.delete('lang'); history.replaceState(null, '', u); }
      apply(); return; }
    const a = e.target.closest('a[href]');
    if (a && !canStore && /^[\w-]+\.html/.test(a.getAttribute('href'))) {
      const u = new URL(a.href); u.searchParams.set('lang', lang); a.href = u.href;
    }
  }, true);
})();
