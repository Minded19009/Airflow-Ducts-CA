(() => {
 const tabs = [...document.querySelectorAll('.about-services__tabs [role="tab"]')];
 if (!tabs.length) return;
 const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
 const select = index => {
  tabs.forEach((tab,i) => { tab.setAttribute('aria-selected', String(i === index)); tab.tabIndex = i === index ? 0 : -1; panels[i].hidden = i !== index; });
 };
 panels.forEach((panel,i) => { panel.setAttribute('role','tabpanel'); panel.setAttribute('aria-labelledby',tabs[i].id); });
 tabs.forEach((tab,i) => {
  tab.addEventListener('click', () => select(i));
  tab.addEventListener('keydown', event => {
   const keys = ['ArrowRight','ArrowLeft','Home','End'];
   if (!keys.includes(event.key)) return;
   event.preventDefault();
   const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length-1 : (i + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
   select(next); tabs[next].focus();
  });
 });
 select(0); document.querySelector('.about-services__tabs').hidden = false;
})();

// Exact homepage testimonial behavior reused.

(() => {
 const section = document.querySelector('[data-testimonials]');
 if (!section) return;
 const track = section.querySelector('.review-track');
 const cards = [...track.children];
 const prev = section.querySelector('[data-review-prev]');
 const next = section.querySelector('[data-review-next]');
 const dots = [...section.querySelectorAll('[data-review-index]')];
 section.querySelector('.review-controls').hidden = false;
 section.querySelector('.review-pagination').hidden = false;
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 const step = () => cards[1].offsetLeft - cards[0].offsetLeft;
 const update = () => {
  const max = track.scrollWidth - track.clientWidth;
  const current = Math.round(track.scrollLeft / step());
  prev.disabled = track.scrollLeft < 2;
  next.disabled = track.scrollLeft >= max - 2;
  dots.forEach((dot, i) => {
   dot.setAttribute('aria-current', String(i === current));
   // Only one control per distinct scroll position at this viewport width.
   dot.hidden = i > Math.ceil(max / step());
  });
 };
 const go = i => track.scrollTo({left:i * step(), behavior:reduced.matches?'instant':'smooth'});
 prev.addEventListener('click', () => go(Math.round(track.scrollLeft / step()) - 1));
 next.addEventListener('click', () => go(Math.round(track.scrollLeft / step()) + 1));
 dots.forEach((dot,i) => dot.addEventListener('click', () => go(i)));
 track.addEventListener('scroll', update, {passive:true});
 track.addEventListener('keydown', e => {
  if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
  e.preventDefault();
  go(e.key==='Home'?0:e.key==='End'?cards.length:Math.round(track.scrollLeft / step())+(e.key==='ArrowRight'?1:-1));
 });
 new ResizeObserver(update).observe(track);
 update();
})();

