/* 상단 팝업 메뉴(PDF·언어): 바깥을 누르거나 Esc를 누르면 닫힘 */
document.querySelectorAll('.pdf-menu, .lang-menu').forEach(menu => {
  document.addEventListener('click', e => { if (!menu.contains(e.target)) menu.open = false; });
  menu.addEventListener('keydown', e => { if (e.key === 'Escape') { menu.open = false; menu.querySelector('summary').focus(); } });
});

/* PDF 내려받기 */
document.querySelectorAll('.pdf-menu').forEach(menu => {
  /* 일반 웹(GitHub Pages)은 링크가 바로 내려받고, 클로드 아티팩트 안에서는 전용 저장 기능을 써야 함 */
  const inArtifact = !!(window.claude && window.claude.use);
  const note = document.createElement('p');
  note.className = 'pdf-note'; note.hidden = true; note.setAttribute('role', 'status');
  menu.querySelector('.pdf-list').append(note);
  const say = t => { note.textContent = t; note.hidden = !t; };

  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', async e => {
    if (!inArtifact) { menu.open = false; return; }
    e.preventDefault();
    say('준비 중…');
    try {
      const [downloads, res] = await Promise.all([window.claude.use('downloads'), fetch(a.href)]);
      if (!downloads || !res.ok) throw { code: 'unavailable' };
      await downloads.save({ filename: a.getAttribute('href').split('/').pop(), data: await res.blob() });
      say(''); menu.open = false;
    } catch (err) {
      say(err && err.code === 'declined' ? '' : '여기서는 내려받을 수 없어요. 잠시 후 다시 시도해 주세요.');
    }
  }));
});

/* TOP 버튼: 화면을 내리면 오른쪽 아래에 나타나고, 누르면 맨 위로 이동 */
{
  const top = document.createElement('button');
  top.className = 'to-top'; top.type = 'button'; top.setAttribute('aria-label', '맨 위로');
  top.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 15l7-7 7 7"/></svg>TOP';
  document.body.append(top);
  const update = () => top.classList.toggle('on', window.scrollY > 300);
  window.addEventListener('scroll', update, { passive: true }); update();
  top.addEventListener('click', () => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: calm ? 'instant' : 'smooth' });
  });
}
