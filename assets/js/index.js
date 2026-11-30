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
