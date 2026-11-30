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
