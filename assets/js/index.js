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
