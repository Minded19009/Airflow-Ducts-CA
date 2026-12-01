// Initialize Lenis with custom scroll settings
const lenis = new Lenis({
  lerp: 0.06, // Lower = smoother and slower
  duration: 1.5, // Scroll animation duration (seconds)
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smoothWheel: true,
  wheelMultiplier: 0.8, // Scroll wheel speed
  touchMultiplier: 1,
});

// Animation loop
function raf(time) {
  lenis.raf(time);
  requestAnimationFrame(raf);
}

requestAnimationFrame(raf);

(() => {
  "use strict";

  const body = document.body;
  const mobileNav = document.querySelector("[data-mobile-nav]");
  const openButton = document.querySelector("[data-menu-open]");
  const closeButtons = document.querySelectorAll("[data-menu-close]");
  const mobileAccordions = document.querySelectorAll("[data-mobile-accordion]");
  const desktopDropdowns = document.querySelectorAll("[data-desktop-dropdown]");
  const desktopMedia = window.matchMedia("(min-width: 1081px)");
  let lastFocusedElement = null;

  const getFocusableElements = () => {
    if (!mobileNav) return [];
    return [...mobileNav.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')]
      .filter((element) => element.getClientRects().length > 0);
  };

  const closeAllDesktopDropdowns = (except = null) => {
    desktopDropdowns.forEach((dropdown) => {
      if (dropdown === except) return;
      dropdown.classList.remove("is-open");
      dropdown.querySelector("button")?.setAttribute("aria-expanded", "false");
    });
  };

  desktopDropdowns.forEach((dropdown) => {
    const trigger = dropdown.querySelector("button");
    if (!trigger) return;

    trigger.addEventListener("click", (event) => {
      event.stopPropagation();
      const willOpen = !dropdown.classList.contains("is-open");
      closeAllDesktopDropdowns(dropdown);
      dropdown.classList.toggle("is-open", willOpen);
      trigger.setAttribute("aria-expanded", String(willOpen));
    });

    dropdown.addEventListener("mouseenter", () => {
      if (!desktopMedia.matches) return;
      closeAllDesktopDropdowns(dropdown);
      dropdown.classList.add("is-open");
      trigger.setAttribute("aria-expanded", "true");
    });

    dropdown.addEventListener("mouseleave", () => {
      if (!desktopMedia.matches) return;
      dropdown.classList.remove("is-open");
      trigger.setAttribute("aria-expanded", "false");
    });
  });

  const openMenu = () => {
    if (!mobileNav || !openButton) return;
    lastFocusedElement = document.activeElement;
    mobileNav.classList.add("is-open");
    mobileNav.setAttribute("aria-hidden", "false");
    openButton.setAttribute("aria-expanded", "true");
    openButton.setAttribute("aria-label", "Close navigation");
    body.classList.add("menu-open");

    window.requestAnimationFrame(() => {
      mobileNav.querySelector("[data-menu-close]:not(.mobile-nav__backdrop)")?.focus();
    });
  };

  const closeMenu = () => {
    if (!mobileNav || !openButton) return;
    mobileNav.classList.remove("is-open");
    mobileNav.setAttribute("aria-hidden", "true");
    openButton.setAttribute("aria-expanded", "false");
    openButton.setAttribute("aria-label", "Open navigation");
    body.classList.remove("menu-open");

    if (lastFocusedElement instanceof HTMLElement) {
      lastFocusedElement.focus();
    }
  };

  openButton?.addEventListener("click", () => {
    if (mobileNav?.classList.contains("is-open")) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  closeButtons.forEach((button) => button.addEventListener("click", closeMenu));

  mobileAccordions.forEach((accordion) => {
    const trigger = accordion.querySelector("button");
    if (!trigger) return;

    trigger.addEventListener("click", () => {
      const willOpen = !accordion.classList.contains("is-open");

      mobileAccordions.forEach((item) => {
        item.classList.remove("is-open");
        item.querySelector("button")?.setAttribute("aria-expanded", "false");
      });

      accordion.classList.toggle("is-open", willOpen);
      trigger.setAttribute("aria-expanded", String(willOpen));
    });
  });

  document.addEventListener("click", (event) => {
    if (![...desktopDropdowns].some((dropdown) => dropdown.contains(event.target))) {
      closeAllDesktopDropdowns();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeAllDesktopDropdowns();
      if (mobileNav?.classList.contains("is-open")) closeMenu();
      return;
    }

    if (event.key !== "Tab" || !mobileNav?.classList.contains("is-open")) return;

    const focusable = getFocusableElements();
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  desktopMedia.addEventListener("change", (event) => {
    if (event.matches && mobileNav?.classList.contains("is-open")) closeMenu();
  });

  const visitorNotice = document.querySelector("[data-visitor-notice]");
  const noticeDialog = document.querySelector("[data-notice-dialog]");
  const noticeCloseButton = visitorNotice?.querySelector(".visitor-notice__close");
  const noticeCloseButtons = document.querySelectorAll("[data-notice-close]");
  const noticeCookieName = "airflow_visitor_notice_seen";
  const noticeStorageKey = "airflowVisitorNoticeExpiresAt";
  const noticeLifetimeSeconds = 24 * 60 * 60;
  const noticeDelayMilliseconds = 3500;
  let noticePreviousFocus = null;

  const readNoticeCookie = () => document.cookie
    .split(";")
    .map((cookie) => cookie.trim())
    .some((cookie) => cookie.startsWith(`${noticeCookieName}=`));

  const readNoticeStorage = () => {
    try {
      return Number(window.localStorage.getItem(noticeStorageKey)) > Date.now();
    } catch {
      return false;
    }
  };

  const hasSeenVisitorNotice = () => readNoticeCookie() || readNoticeStorage();

  const rememberVisitorNotice = () => {
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${noticeCookieName}=1; Max-Age=${noticeLifetimeSeconds}; Path=/; SameSite=Lax${secure}`;

    try {
      window.localStorage.setItem(
        noticeStorageKey,
        String(Date.now() + noticeLifetimeSeconds * 1000)
      );
    } catch {
      // The cookie remains the primary 24-hour record if storage is unavailable.
    }
  };

  const showVisitorNotice = () => {
    if (!visitorNotice || hasSeenVisitorNotice()) return;

    noticePreviousFocus = document.activeElement;
    rememberVisitorNotice();
    visitorNotice.classList.add("is-visible");
    visitorNotice.setAttribute("aria-hidden", "false");
    body.classList.add("notice-open");
    window.requestAnimationFrame(() => (noticeCloseButton || noticeDialog)?.focus());
  };

  const closeVisitorNotice = () => {
    if (!visitorNotice?.classList.contains("is-visible")) return;

    visitorNotice.classList.remove("is-visible");
    visitorNotice.setAttribute("aria-hidden", "true");
    body.classList.remove("notice-open");

    if (noticePreviousFocus instanceof HTMLElement) {
      noticePreviousFocus.focus();
    }
  };

  noticeCloseButtons.forEach((button) => {
    button.addEventListener("click", closeVisitorNotice);
  });

  document.addEventListener("keydown", (event) => {
    if (!visitorNotice?.classList.contains("is-visible")) return;

    if (event.key === "Escape") {
      closeVisitorNotice();
    } else if (event.key === "Tab") {
      event.preventDefault();
      noticeCloseButton?.focus();
    }
  });

  if (visitorNotice && !hasSeenVisitorNotice()) {
    window.setTimeout(showVisitorNotice, noticeDelayMilliseconds);
  }
})();

/* Calendar year and one-time scroll entrances. */
(() => {
 const updateYear = () => document.querySelectorAll('[data-copyright-year]').forEach(el => { el.textContent = String(new Date().getFullYear()); });
 updateYear();
 document.addEventListener('visibilitychange', updateYear);
 setInterval(updateYear, 60000);
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 if (reduced.matches || !('IntersectionObserver' in window)) return;
 const targets = [...document.querySelectorAll('main > section')].map(section =>
   [...section.children].find(el => /__(inner|grid)$/.test(el.className)) || section
 );
 targets.push(...document.querySelectorAll('.site-footer__main,.site-footer__bottom'));
 const reveal = el => { el.classList.remove('entrance-pending'); el.classList.add('entrance-visible'); observer.unobserve(el); };
 const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) reveal(entry.target); }), { threshold: 0, rootMargin: '0px 0px -24px 0px' });
 targets.forEach(el => {
   el.addEventListener('animationend', event => { if (event.target === el && event.animationName === 'section-entrance') el.classList.remove('entrance-visible'); });
   el.addEventListener('focusin', () => { el.classList.remove('entrance-pending','entrance-visible'); observer.unobserve(el); });
   el.classList.add('entrance-pending'); observer.observe(el);
 });
 reduced.addEventListener('change', () => { if (reduced.matches) { observer.disconnect(); targets.forEach(el => el.classList.remove('entrance-pending','entrance-visible')); } });
})();
