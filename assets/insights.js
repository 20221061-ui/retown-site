/* 인사이트 결과 페이지: 시기별 매트릭스 · 분야 탭 타임라인 · 카드 정보 팝업 */
const BG = { S:'#F3F7F6', E:'#FBF4EB', C:'#FBF0F2', G:'#F1F2F9' };
const PER_FROM = ['초기','과거','현재'], PER_TO = ['','','현재','미래'];

/* ---------- 시기별 매트릭스 ---------- */
(() => {
  const chip = code => { const c = CAT[catOf(code)]; return `<span class="code-chip" style="background:${c.light};color:${c.dark}" title="${code} ${CARD[code]}">${code}</span>`; };
  const tot = [0,0,0,0];
  const rows = Object.entries(CAT).map(([k,c]) => {
    const cells = [0,1,2,3].map(col => TIMELINE[k].filter(e => e.col === col).map(e => e.code));
    cells.forEach((a,i) => tot[i] += a.length);
    const n = cells.flat().length;
    return `<tr><th class="rowh" scope="row"><span class="kbadge" style="background:${c.color}">${k}</span>${c.name}</th>
      ${cells.map((a,i) => `<td class="${i===2?'hl':''}">${a.length ? `<div class="code-chips" style="max-width:${i===2?220:140}px">${a.map(chip).join('')}</div>` : '<span class="dash">—</span>'}</td>`).join('')}
      <td><b>${n}장</b></td></tr>`;
  }).join('');
  document.getElementById('pmatrix').innerHTML = `<table>
    <thead><tr><th class="rowh" scope="col">카드 유형</th>${PERIODS.map((p,i) => `<th scope="col" class="per ${i===2?'now hl':''}"><b>${p.short||p.key}</b><small>${p.sub}</small></th>`).join('')}<th scope="col">고른 카드 수</th></tr></thead>
    <tbody>${rows}</tbody>
    <tfoot><tr><th class="rowh" scope="row">고른 카드 수</th>${tot.map((n,i) => `<td class="${i===2?'hl':''}">${n}장</td>`).join('')}<td>${tot.reduce((a,b)=>a+b)}장</td></tr></tfoot></table>`;
})();

/* ---------- 탭 + 시기별 타임라인 ---------- */
const section = document.getElementById('timeline');
const tabsEl = document.getElementById('tlTabs');
const board = document.getElementById('board');
const KEYS = Object.keys(CAT);
let active = KEYS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'S';

tabsEl.innerHTML = KEYS.map(k => `
  <button class="tl-tab" role="tab" type="button" id="tab-${k}" data-k="${k}" aria-controls="board">
    <span class="kbadge" style="background:${CAT[k].color}">${k}</span>${CAT[k].name}
  </button>`).join('');

board.innerHTML = `
  <div class="now-col"></div>
  <div class="grid"><div></div>${PERIODS.map((p,i) => `<div class="per-h ${i===2?'now':''}"><b>${p.key}</b><small>${p.sub}</small></div>`).join('')}</div>
  <div class="axis"><div class="line"></div>${EVENTS.map(e => `
    <div class="ev ${e.now?'now':''} ${e.future?'future':''}" style="left:calc(var(--lab) + (100% - var(--lab)) * ${e.pos / 4})"><i></i><b>${e.y}</b>${e.t}</div>`).join('')}</div>
  <div class="lane" id="lane">
    <div class="divs">${[1,2,3].map(i => `<i style="left:calc(var(--lab) + (100% - var(--lab)) * ${i/4})"></i>`).join('')}</div>
    <div class="lane-label" id="laneLabel"></div>
    <div class="rows" id="rows"></div>
  </div>`;

const titleOf = e => (e.title || CARD[e.code]) + (NEW_CODES.includes(e.code) && !e.title ? ' (NEW)' : '');

function rowHTML(e, i, k) {
  const q = 25;
  const cardPos = e.col === 3 ? 'margin-left:auto' : `margin-left:${e.col * q}%`;
  let track = '';
  if (e.from !== e.to || e.from !== e.col) {
    track += `<span class="track" style="left:${e.from * q}%;width:${(e.to - e.from + 1) * q}%"></span>`;
    if (e.to > e.col) track += `<span class="track-l" style="right:calc(${(3 - e.to) * q}% + 12px)">${PER_TO[e.to]}까지 이어짐 ▶</span>`;
    if (e.from < e.col) track += `<span class="track-l" style="left:calc(${e.from * q}% + 12px)">◀ ${PER_FROM[e.from]}부터 이어짐</span>`;
  }
  return `<div class="row" style="animation-delay:${i * 60}ms">
    ${track}
    <button class="tcard" type="button" data-k="${k}" data-i="${i}" style="${cardPos}" aria-haspopup="dialog">
      <span class="c">${e.code}</span>${statusBadge(e.status)}
      <h4>${titleOf(e)}</h4>
      <p>${e.text}</p>
    </button>
  </div>`;
}

/* 탭을 누르면: 분야 색(현재 기간 헤더·현재 열·레인·트랙)과 카드 목록이 함께 바뀜 */
function select(k, focus) {
  active = k;
  const c = CAT[k];
  section.style.setProperty('--acc', c.color);
  section.style.setProperty('--acc-d', c.dark);
  section.style.setProperty('--acc-l', c.light);
  section.style.setProperty('--acc-bg', BG[k]);
  tabsEl.querySelectorAll('.tl-tab').forEach(b => {
    const on = b.dataset.k === k;
    b.setAttribute('aria-selected', String(on));
    b.tabIndex = on ? 0 : -1;
    if (on && focus) b.focus();
  });
  document.getElementById('laneLabel').innerHTML = `<div class="k">${k}</div><b>${c.name}</b><small>${c.desc}</small>`;
  document.getElementById('rows').innerHTML = TIMELINE[k].map((e, i) => rowHTML(e, i, k)).join('');
  history.replaceState(null, '', '#' + k);
}

tabsEl.addEventListener('click', e => { const b = e.target.closest('.tl-tab'); if (b && b.dataset.k !== active) select(b.dataset.k); });
tabsEl.addEventListener('keydown', e => {
  const d = { ArrowRight:1, ArrowLeft:-1 }[e.key]; if (!d) return;
  select(KEYS[(KEYS.indexOf(active) + d + KEYS.length) % KEYS.length], true); e.preventDefault();
});
const deepLinked = KEYS.includes(location.hash.slice(1));
select(active);
if (deepLinked) setTimeout(() => section.scrollIntoView(), 50);

/* ---------- 카드 정보 팝업 ---------- */
const modal = document.getElementById('modal'), sheet = document.getElementById('sheet');
let lastFocus = null;
function openPopup(k, i) {
  const e = TIMELINE[k][i], c = CAT[k], d = POPUPS[e.popup];
  const isNew = NEW_CODES.includes(e.code);
  const p = personById(d.person);
  const focus = d.focus || [e.col];
  const periods = PERIODS.map((per, j) => {
    const txt = d.periods[j];
    return `<div class="${txt !== '—' ? 'on' : ''} ${focus.includes(j) ? 'focus' : ''}"><b>${per.short || per.key}</b>${txt}</div>`;
  }).join('');
  const chip = s => `<span style="--dot:${STAKE_COLOR[s] || 'var(--acc)'}">${s}</span>`;
  const stakes = d.lead.length || d.support.length
    ? `<div class="stake">${d.lead.length ? `<div><b>주관</b>${d.lead.map(chip).join('')}</div>` : ''}${d.support.length ? `<div><b>${d.lead.length ? '보조' : '관련'}</b>${d.support.map(chip).join('')}</div>` : ''}</div>`
    : `<p class="stake-none">인터뷰에서 특정 이해관계자는 언급되지 않았어요.</p>`;
  const others = (d.with || []).map(personById);
  sheet.style.setProperty('--acc', c.color); sheet.style.setProperty('--acc-d', c.dark); sheet.style.setProperty('--acc-l', c.light);
  sheet.innerHTML = `
    <div class="l">
      <div class="cardimg">${cardFace(e.code)}</div>
      ${isNew ? '<p class="newnote">유형화 카드 16종에 없는 새로운 유형이에요.</p>' : ''}
      <p class="case">${e.text}</p>
      <div class="res">결과<br>${statusBadge(e.status)}</div>
    </div>
    <div class="r">
      <button class="x" type="button" aria-label="닫기">×</button>
      <span class="cat-pill"><span class="kbadge">${k}</span>${c.name}</span>
      <h3 id="mTitle">${titleOf(e)}</h3>
      <div class="who"><span class="av" style="background:${p.bg}"><img src="assets/avatars/${p.id}.svg" alt=""></span><span><b>${p.no} ${p.name}</b><small>${p.kind}</small></span>
        ${others.length ? `<span class="with">함께 이야기한 참여자 ${others.map(o => `<em>${o.no} ${o.name}</em>`).join('')}</span>` : ''}</div>
      <div class="quote"><p>${d.ko}</p>${d.ja ? `<small>${d.ja}</small>` : ''}</div>
      <h5>시기별 내용</h5>
      <div class="pbars">${periods}</div>
      <h5>이해관계자</h5>
      ${stakes}
    </div>`;
  lastFocus = document.activeElement;
  modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false'); document.body.classList.add('modal-open');
  sheet.querySelector('.x').addEventListener('click', closePopup);
  sheet.querySelector('.x').focus();
}
function closePopup() {
  modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); document.body.classList.remove('modal-open');
  lastFocus && lastFocus.focus();
}
board.addEventListener('click', ev => { const b = ev.target.closest('.tcard'); if (b) openPopup(b.dataset.k, +b.dataset.i); });
modal.addEventListener('click', ev => { if (ev.target === modal) closePopup(); });
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && modal.classList.contains('open')) closePopup(); });
