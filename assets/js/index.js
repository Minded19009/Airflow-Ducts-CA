(() => {
  "use strict";

  const hero = document.querySelector("[data-home-hero]");
  if (!hero) return;

  const slides = [...hero.querySelectorAll("[data-hero-slide]")];
  const controls = [...hero.querySelectorAll("[data-hero-control]")];
  const progress = hero.querySelector("[data-hero-progress]");
  const interval = 5000;
  let activeIndex = 0;
  let timer = null;

  const restartAnimation = (element, className) => {
    if (!element) return;
    element.classList.remove(className);
    void element.offsetWidth;
    element.classList.add(className);
  };

  const restartProgress = () => restartAnimation(progress, "is-running");

  const setSlide = (nextIndex) => {
    activeIndex = (nextIndex + slides.length) % slides.length;

    slides.forEach((slide, index) => {
      const isActive = index === activeIndex;
      slide.classList.toggle("is-active", isActive);

      if (isActive) {
        const image = slide.querySelector("img");
        image.style.animation = "none";
        void image.offsetWidth;
        image.style.animation = "";
      }
    });

    controls.forEach((control, index) => {
      const isActive = index === activeIndex;
      control.classList.toggle("is-active", isActive);
      control.setAttribute("aria-current", String(isActive));
    });

    restartProgress();
  };

  const stopTimer = () => {
    window.clearInterval(timer);
    timer = null;
  };

  const startTimer = () => {
    stopTimer();
    if (slides.length < 2 || document.hidden) return;
    timer = window.setInterval(() => setSlide(activeIndex + 1), interval);
  };

  controls.forEach((control) => {
    control.addEventListener("click", () => {
      const requestedIndex = Number(control.dataset.heroControl);
      if (!Number.isInteger(requestedIndex) || requestedIndex === activeIndex) {
        restartProgress();
        startTimer();
        return;
      }

      setSlide(requestedIndex);
      startTimer();
    });
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopTimer();
    } else {
      restartProgress();
      startTimer();
    }
  });

  restartProgress();
  startTimer();
})();

(() => {
  "use strict";

  const pricing = document.querySelector("[data-home-pricing]");
  if (!pricing) return;

  const tabs = [...pricing.querySelectorAll("[data-pricing-tab]")];
  const panels = [...pricing.querySelectorAll("[data-pricing-panel]")];

  const selectProvince = (province, moveFocus = false) => {
    const selectedTab = tabs.find((tab) => tab.dataset.pricingTab === province);
    const selectedPanel = panels.find((panel) => panel.dataset.pricingPanel === province);
    if (!selectedTab || !selectedPanel) return;

    tabs.forEach((tab) => {
      const isSelected = tab === selectedTab;
      tab.classList.toggle("is-active", isSelected);
      tab.setAttribute("aria-selected", String(isSelected));
      tab.tabIndex = isSelected ? 0 : -1;
    });

    panels.forEach((panel) => {
      const isSelected = panel === selectedPanel;
      panel.hidden = !isSelected;
      panel.classList.toggle("is-active", isSelected);
    });

    selectedTab.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
    if (moveFocus) selectedTab.focus();
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectProvince(tab.dataset.pricingTab));

    tab.addEventListener("keydown", (event) => {
      let nextIndex = index;

      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        nextIndex = (index + 1) % tabs.length;
      } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        nextIndex = (index - 1 + tabs.length) % tabs.length;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = tabs.length - 1;
      } else {
        return;
      }

      event.preventDefault();
      selectProvince(tabs[nextIndex].dataset.pricingTab, true);
    });
  });
})();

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

/* Smooth province disclosures, with a restrained spring settle. */
(() => {
  const items = [...document.querySelectorAll('details.coverage-region')];
  if (!items.length || !Element.prototype.animate) return;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const states = new Map();
  items.forEach(item => {
    // Manage the group here so closing panels can finish their animation.
    item.removeAttribute('name');
    states.set(item, { expanded: item.open, animation: null });
  });
  function settle(item) {
    const state = states.get(item);
    if (state.animation) {
      state.animation.onfinish = null;
      state.animation.cancel();
      state.animation = null;
    }
    item.open = state.expanded;
    item.style.removeProperty('height');
  }
  function toggle(item, expanded) {
    const state = states.get(item);
    const start = item.getBoundingClientRect().height;
    if (state.animation) {
      state.animation.onfinish = null;
      state.animation.cancel();
    }
    state.expanded = expanded;
    if (reducedMotion.matches) { settle(item); return; }
    item.open = true;
    item.style.removeProperty('height');
    const border = parseFloat(getComputedStyle(item).borderTopWidth) + parseFloat(getComputedStyle(item).borderBottomWidth);
    const end = expanded ? item.getBoundingClientRect().height : item.querySelector('summary').getBoundingClientRect().height + border;
    const bounce = Math.min(8, Math.abs(end - start) * 0.045);
    item.style.height = `${start}px`;
    const frames = expanded ? [
      { height: `${start}px`, offset: 0, easing: 'cubic-bezier(.22,.7,.25,1)' },
      { height: `${end + bounce}px`, offset: .72, easing: 'ease-in-out' },
      { height: `${end - bounce * .28}px`, offset: .88, easing: 'ease-out' },
      { height: `${end}px`, offset: 1 }
    ] : [
      { height: `${start}px`, offset: 0, easing: 'cubic-bezier(.4,0,.2,1)' },
      { height: `${end}px`, offset: .7, easing: 'ease-out' },
      { height: `${end + bounce}px`, offset: .84, easing: 'ease-in-out' },
      { height: `${end}px`, offset: 1 }
    ];
    const animation = item.animate(frames, { duration: expanded ? 560 : 480, fill: 'forwards' });
    state.animation = animation;
    animation.onfinish = () => { if (state.animation === animation) settle(item); };
  }
  items.forEach(item => item.querySelector('summary').addEventListener('click', event => {
    event.preventDefault();
    const expanded = !states.get(item).expanded;
    if (expanded) items.forEach(other => {
      if (other !== item && states.get(other).expanded) toggle(other, false);
    });
    toggle(item, expanded);
  }));
  let width = innerWidth;
  window.addEventListener('resize', () => {
    if (innerWidth !== width) { width = innerWidth; items.forEach(settle); }
  }, { passive: true });
  reducedMotion.addEventListener('change', () => items.forEach(settle));
})();

/* Static-site appointment request: prepares an email, never claims delivery. */
(() => {
 const form = document.querySelector('#appointment-form');
 if (!form) return;
 form.addEventListener('submit', event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  const body = ['Name: ' + data.get('name'), 'Email: ' + data.get('email'), 'Phone: ' + data.get('phone'), 'Postal Code: ' + data.get('postal'), 'Select Package: ' + data.get('package'), '', 'Message:', data.get('message') || ''].join('\n');
  const status = form.querySelector('.appointment-form__status');
  status.hidden = false;
  status.textContent = 'Please send the request from your email app to complete your enquiry. Your appointment is not confirmed yet. If no email app opens, email contact@airflowducts.ca.';
  window.location.href = 'mailto:contact@airflowducts.ca?subject=' + encodeURIComponent('Appointment request — Airflow Ducts') + '&body=' + encodeURIComponent(body);
 });
})();
