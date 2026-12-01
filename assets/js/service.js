// Customer testimonials: native touch scrolling and keyboard-accessible controls.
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


// Fill the process rail as its steps enter the reading area.
(() => {
 const rail=document.querySelector('[data-service-timeline]');
 if(!rail)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let queued=false;
 function update(){
  queued=false;
  const rect=rail.getBoundingClientRect();
  const progress=reduced.matches?1:Math.max(0,Math.min(1,(innerHeight*.65-rect.top)/rect.height));
  rail.style.setProperty('--progress',progress);
  rail.querySelectorAll('.service-step').forEach(step=>step.classList.toggle('is-reached',reduced.matches||step.getBoundingClientRect().top<innerHeight*.65));
 }
 function schedule(){if(!queued){queued=true;requestAnimationFrame(update);}}
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);reduced.addEventListener('change',schedule);update();
})();
