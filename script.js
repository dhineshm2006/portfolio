/**
 * script.js
 *
 * Features:
 *  - Page load animation
 *  - Scroll-triggered reveal (IntersectionObserver)
 *  - Navigation scroll tracking + active link highlighting
 *  - Nav background on scroll
 *  - Smooth navigation anchor behavior
 *  - Project hover border accent
 */

(function () {
  'use strict';

  /* ============================================
     CONSTANTS
     ============================================ */
  const NAV_SCROLL_THRESHOLD = 60;
  const REVEAL_THRESHOLD     = 0.12;
  const SECTION_THRESHOLD    = 0.3;

  /* ============================================
     ELEMENT REFERENCES
     ============================================ */
  const loader     = document.getElementById('loader');
  const nav        = document.getElementById('nav');
  const navLinks   = document.querySelectorAll('.nav__link[data-section]');
  const sections   = document.querySelectorAll('section[id]');
  const revealEls  = document.querySelectorAll('.reveal');

  /* ============================================
     1. PAGE LOAD ANIMATION
     ============================================ */
  function initLoader() {
    if (!loader) return;

    // Mark body as loading to prevent scroll
    document.body.classList.add('loading');

    // The CSS animation runs for ~700ms. After it finishes we fade out the loader.
    const loaderLine = loader.querySelector('.loader__line');
    const ANIM_DURATION = 750;

    setTimeout(function () {
      loader.classList.add('done');
      document.body.classList.remove('loading');

      // Remove from DOM after fade
      setTimeout(function () {
        if (loader.parentNode) {
          loader.parentNode.removeChild(loader);
        }
      }, 400);
    }, ANIM_DURATION);
  }

  /* ============================================
     2. NAVIGATION — SCROLL BACKGROUND
     ============================================ */
  function initNavScroll() {
    if (!nav) return;

    function onScroll() {
      if (window.scrollY > NAV_SCROLL_THRESHOLD) {
        nav.classList.add('scrolled');
      } else {
        nav.classList.remove('scrolled');
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll(); // run once on load
  }

  /* ============================================
     3. ACTIVE SECTION TRACKING
     ============================================ */
  function initSectionTracking() {
    if (!navLinks.length || !sections.length) return;

    // Build a map: section id → nav link element
    const linkMap = {};
    navLinks.forEach(function (link) {
      const section = link.getAttribute('data-section');
      if (section) {
        linkMap[section] = link;
      }
    });

    // Map section IDs to the data-section values used in nav
    // hero → no nav link, work → work, about → about, etc.
    const sectionIdToNav = {
      'hero':       null,
      'work':       'work',
      'about':      'about',
      'skills':     'skills',
      'experience': 'experience',
      'contact':    'contact',
    };

    let activeSectionId = null;

    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          if (activeSectionId !== id) {
            activeSectionId = id;
            updateActiveLink(sectionIdToNav[id]);
          }
        }
      });
    }, {
      rootMargin: '-20% 0px -60% 0px',
      threshold: 0,
    });

    sections.forEach(function (section) {
      observer.observe(section);
    });

    function updateActiveLink(navKey) {
      navLinks.forEach(function (link) {
        link.classList.remove('active');
      });
      if (navKey && linkMap[navKey]) {
        linkMap[navKey].classList.add('active');
      }
    }
  }

  /* ============================================
     4. SCROLL REVEAL (IntersectionObserver)
     ============================================ */
  function initReveal() {
    if (!revealEls.length) return;

    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          // Unobserve after first reveal for performance
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: REVEAL_THRESHOLD,
      rootMargin: '0px 0px -40px 0px',
    });

    revealEls.forEach(function (el, index) {
      // Stagger siblings within the same parent slightly
      const siblings = el.parentElement
        ? el.parentElement.querySelectorAll('.reveal')
        : null;
      if (siblings && siblings.length > 1) {
        let siblingIndex = 0;
        siblings.forEach(function (s, i) {
          if (s === el) siblingIndex = i;
        });
        if (siblingIndex > 0 && siblingIndex < 4) {
          el.style.transitionDelay = (siblingIndex * 80) + 'ms';
        }
      }

      observer.observe(el);
    });
  }

  /* ============================================
     5. SMOOTH NAVIGATION LINK BEHAVIOR
     ============================================ */
  function initNavLinks() {
    // Handle all anchor links that point to on-page sections
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
      anchor.addEventListener('click', function (e) {
        const targetId = this.getAttribute('href');
        if (!targetId || targetId === '#') return;

        const target = document.querySelector(targetId);
        if (!target) return;

        e.preventDefault();

        const navHeight = nav ? nav.offsetHeight : 0;
        const targetTop = target.getBoundingClientRect().top + window.scrollY - navHeight;

        window.scrollTo({
          top: targetTop,
          behavior: 'smooth',
        });
      });
    });
  }

  /* ============================================
     6. MARQUEE — PAUSE ON HOVER
     ============================================ */
  function initMarquee() {
    const track = document.querySelector('.hero__marquee-track');
    if (!track) return;

    track.addEventListener('mouseenter', function () {
      track.style.animationPlayState = 'paused';
    });

    track.addEventListener('mouseleave', function () {
      track.style.animationPlayState = 'running';
    });
  }

  /* ============================================
     7. PROJECT HOVER — KEYBOARD ACCESSIBILITY
     ============================================ */
  function initProjectInteractions() {
    const projects = document.querySelectorAll('.project');

    projects.forEach(function (project) {
      // Find the primary link in the project
      const link = project.querySelector('.project__link');
      if (!link) return;

      // When focused inside the project, show hover state
      project.addEventListener('focusin', function () {
        project.classList.add('focus-within');
      });

      project.addEventListener('focusout', function () {
        project.classList.remove('focus-within');
      });
    });
  }

  /* ============================================
     8. SKILLS ITEM — STAGGER ON REVEAL
     ============================================ */
  function initSkillsStagger() {
    document.querySelectorAll('.skills__col').forEach(function (col) {
      const items = col.querySelectorAll('.skills__item');
      items.forEach(function (item, i) {
        item.style.transitionDelay = (i * 40) + 'ms';
        item.style.transition = [
          'color 160ms ease',
          'padding-left 320ms cubic-bezier(0.16, 1, 0.3, 1) ' + (i * 40) + 'ms',
        ].join(', ');
      });
    });
  }

  /* ============================================
     9. EXPERIENCE — HOVER HIGHLIGHT
     ============================================ */
  function initExperienceHover() {
    const entries = document.querySelectorAll('.exp-entry');

    entries.forEach(function (entry) {
      const company = entry.querySelector('.exp-entry__company');
      if (!company) return;

      entry.addEventListener('mouseenter', function () {
        entries.forEach(function (other) {
          if (other !== entry) {
            other.style.opacity = '0.45';
          }
        });
      });

      entry.addEventListener('mouseleave', function () {
        entries.forEach(function (other) {
          other.style.opacity = '';
        });
      });
    });
  }

  /* ============================================
     10. PERFORMANCE — PASSIVE SCROLL LISTENER
     ============================================ */
  function initScrollListeners() {
    // Throttle function for performance
    function throttle(fn, wait) {
      let last = 0;
      return function () {
        const now = Date.now();
        if (now - last >= wait) {
          last = now;
          fn.apply(this, arguments);
        }
      };
    }

    // Combine scroll handlers into one listener for performance
    const handleScroll = throttle(function () {
      // Nav scrolled state
      if (window.scrollY > NAV_SCROLL_THRESHOLD) {
        nav && nav.classList.add('scrolled');
      } else {
        nav && nav.classList.remove('scrolled');
      }
    }, 50);

    window.addEventListener('scroll', handleScroll, { passive: true });
  }

  /* ============================================
     11. REDUCED MOTION — RESPECT USER PREFERENCE
     ============================================ */
  function respectReducedMotion() {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    function applyReducedMotion(mq) {
      if (mq.matches) {
        // Immediately reveal all elements
        revealEls.forEach(function (el) {
          el.classList.add('is-visible');
          el.style.transitionDuration = '0s';
          el.style.transitionDelay = '0s';
        });

        // Stop marquee animation
        const track = document.querySelector('.hero__marquee-track');
        if (track) {
          track.style.animationDuration = '0s';
        }

        // Skip loader
        if (loader) {
          loader.style.display = 'none';
          document.body.classList.remove('loading');
        }
      }
    }

    applyReducedMotion(mediaQuery);
    mediaQuery.addEventListener('change', applyReducedMotion);
  }

  /* ============================================
     INIT
     ============================================ */
  function init() {
    // Check reduced motion first — it may skip animations entirely
    respectReducedMotion();

    // If not reduced motion, run animations normally
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!prefersReducedMotion) {
      initLoader();
    }

    initNavScroll();
    initSectionTracking();
    initReveal();
    initNavLinks();
    initMarquee();
    initProjectInteractions();
    initSkillsStagger();
    initExperienceHover();
    initScrollListeners();
  }

  // Run after DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

}());
