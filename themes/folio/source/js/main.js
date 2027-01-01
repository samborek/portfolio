// Resolves when someone first moves, scrolls, taps or types. Pictures and 3D pieces further away wait for it
window.folioTouched = new Promise(done => ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'keydown', 'scroll'].forEach(name =>
  window.addEventListener(name, done, { capture: true, passive: true, once: true })));

document.addEventListener('DOMContentLoaded', () => {
  const reducedMotion = window.folioReducedMotion === true;
  if (reducedMotion) {
    document.querySelectorAll('video').forEach(video => {
      video.autoplay = false;
      video.loop = false;
      video.pause();
      video.controls = true;
    });
  }
  // --- Lenis smooth scroll (app views only, respects reduced motion) ---
  const lenisInstances = new Map();

  function initLenis() {
    if (typeof Lenis === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    // Only on the main portfolio page
    const isIndex = document.body.classList.contains('index-page');
    if (!isIndex) return;

    // The actual scroll containers are .app-view nodes (overflow-y: scroll, height: 100dvh)
    // Body and .index-page are position:fixed + overflow:hidden, so window scroll is disabled.
    const viewConfigs = [
      {
        view: document.getElementById('home-view'),
        contentSelector: '.portfolio-wrapper',
        key: 'home',
      },
      {
        view: document.getElementById('playground-view'),
        contentSelector: '.playground-wrapper',
        key: 'playground',
      },
      {
        view: document.getElementById('about-view'),
        contentSelector: '.about-wrapper',
        key: 'about',
      },
    ];

    viewConfigs.forEach(({ view, contentSelector, key }) => {
      if (!view) return;

      const lenis = new Lenis({
        wrapper: view,
        content: view.querySelector(contentSelector) || view,
        lerp: 0.1,
        smoothWheel: true,
        smoothTouch: false,
        wheelMultiplier: 0.9,
        touchMultiplier: 1,
      });

      lenisInstances.set(view, lenis);
      lenisInstances[key] = lenis;
    });

    function raf(time) {
      lenisInstances.forEach(lenis => lenis.raf(time));
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // Expose for debugging / future use. Keep window.lenis as home for old calls.
    window.folioLenis = lenisInstances;
    window.lenis = lenisInstances.home || null;
  }

  initLenis();

  // --- Subtle Page Transitions ---
  const pageCover = document.getElementById('page-cover');
  if (pageCover) {
    // Entrance: Fade out on load
    pageCover.style.transition = 'opacity 0.15s ease-out';
    pageCover.style.opacity = '0';
    setTimeout(() => {
      if (pageCover.parentNode) pageCover.style.display = 'none';
    }, 200);
  }

  // BFCache restore (iOS/Android swipe-back): DOMContentLoaded doesn't re-fire,
  // so the page-cover from the exit transition remains visible. Fix by fading it out.
  window.addEventListener('pageshow', (e) => {
    if (e.persisted && pageCover) {
      pageCover.style.display = 'block';
      pageCover.style.transition = 'opacity 0.15s ease-out';
      pageCover.style.opacity = '0';
      setTimeout(() => {
        if (pageCover.parentNode) pageCover.style.display = 'none';
      }, 200);
    }
  });

  // --- Scroll Restoration Logic ---
  const panelViewIds = {
    home: 'home-view',
    playground: 'playground-view',
    about: 'about-view',
  };

  const saveScrollState = () => {
    const activeBtn = document.querySelector('.tab-button.active');
    const scroll = {};

    Object.entries(panelViewIds).forEach(([tab, id]) => {
      const view = document.getElementById(id);
      if (view) scroll[tab] = view.scrollTop;
    });

    if (!Object.keys(scroll).length) return;

    const state = {
      activeTab: activeBtn ? activeBtn.dataset.tab : 'home',
      scroll,
      timestamp: Date.now(),
      url: window.location.pathname
    };
    sessionStorage.setItem('folio_scroll_state', JSON.stringify(state));
  };

  const restoreScrollState = () => {
    const saved = sessionStorage.getItem('folio_scroll_state');
    if (!saved) return;

    try {
      const state = JSON.parse(saved);

      // Only restore if we are on the same page (index) 
      // and it was saved recently (within 1 hour)
      if (state.url !== window.location.pathname) return;
      if (Date.now() - state.timestamp > 60 * 60 * 1000) return;

      // Restore Tab first if not already active
      if (state.activeTab && state.activeTab !== 'home') {
        const tabBtn = document.querySelector(`.tab-button[data-tab="${state.activeTab}"]`);
        if (tabBtn) tabBtn.click();
      }

      // Restore Scroll Positions
      // We use a small delay to ensure content has stabilized
      setTimeout(() => {
        Object.entries(state.scroll || {}).forEach(([tab, top]) => {
          const view = document.getElementById(panelViewIds[tab]);
          if (view && top) view.scrollTo({ top, behavior: 'auto' });
        });
      }, 100);
    } catch (e) {
      console.error('Failed to restore scroll state', e);
    }
  };

  // Intercept clicks for Exit transition
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a');
    if (!link) return;
    // Links that act in place (e.g. the collaborate toggle, which keeps a real
    // href for crawlers) have already cancelled the click: don't navigate.
    if (e.defaultPrevented) return;

    const url = link.href;
    const isInternal = url &&
      url.startsWith(window.location.origin) &&
      !link.target &&
      !link.hasAttribute('download') &&
      !url.includes('#') &&
      !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;

    // Project pages: the browser keeps this page on screen until the next one is ready, then blends them
    // (@view-transition in style.css). No cover, so there is no empty screen in between.
    if (isInternal && new URL(url).pathname.startsWith('/work/')) {
      saveScrollState();
      return;
    }

    if (isInternal && pageCover && !reducedMotion) {
      // Save scroll position before navigating away
      saveScrollState();

      e.preventDefault();
      pageCover.style.display = 'block';
      // Force reflow
      pageCover.offsetHeight;
      pageCover.style.opacity = '1';

      // Load right away: the cover fades in while the browser waits for the next page
      window.location.href = url;
    }
  });

  // Only the way into a project page is blended; the others keep the cover above
  window.addEventListener('pageswap', (e) => {
    const next = e.activation?.entry?.url;
    if (!e.viewTransition || (next && new URL(next).pathname.startsWith('/work/'))) return;
    e.viewTransition.ready.catch(() => {}); // skipping is not an error
    e.viewTransition.skipTransition();
  });

  // Also save on beforeunload for browser back/forward buttons and refreshes
  window.addEventListener('beforeunload', saveScrollState);

  // Initialize Restoration
  // Small delay to let index.ejs tab logic initialize
  if (document.getElementById('home-view')) {
    restoreScrollState();
  }

  // --- Performance: pages fetched ahead ---
  // An ordinary request, kept for a few minutes (vercel.json), so a click reads the page from the browser's own cache.
  // Not <link rel="prefetch"> or speculation rules: ad blockers such as uBlock Origin, built into some Chromium browsers,
  // switch both off, and then every click waited for the server.
  const fetched = new Map(); // address and when: after 4 minutes a hover asks again, before the kept copy runs out
  const fetchAhead = (link) => {
    const url = link && link.href;
    if (!url || Date.now() - fetched.get(url) < 240000 || !url.startsWith(window.location.origin) || url.includes('#') || link.hasAttribute('download')) return;
    fetched.set(url, Date.now());
    fetch(url, { priority: 'low' }).then((page) => page.arrayBuffer()).catch(() => fetched.delete(url));
  };
  document.addEventListener('mouseover', (e) => fetchAhead(e.target.closest('a')), { passive: true });
  // Project pages (about 10 KB) already once their link has been on screen for a moment:
  // touch screens have no hover, and with a mouse a quick click comes too soon after it.
  if (window.IntersectionObserver && !navigator.connection?.saveData) {
    const waiting = new Map();
    const inView = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
      clearTimeout(waiting.get(target));
      if (isIntersecting) waiting.set(target, setTimeout(() => { inView.unobserve(target); fetchAhead(target); }, 300));
    }));
    document.querySelectorAll('a[href*="/work/"]:not([target])').forEach((link) => inView.observe(link));
  }

  // --- Theme Toggle ---
  const themeToggles = document.querySelectorAll('.theme-toggle'); // project pages have two
  const storedTheme = localStorage.getItem('theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

  // Initialize theme
  if (storedTheme === 'dark' || (!storedTheme && prefersDark)) {
    document.documentElement.setAttribute('data-theme', 'dark');
  }

  // Toggle handler
  themeToggles.forEach(themeToggle => {
    themeToggle.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme');
      const targetTheme = currentTheme === 'dark' ? 'light' : 'dark';

      if (targetTheme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('theme', 'dark');
      } else {
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('theme', 'light');
      }
    });
  });


  // --- Mobile Navigation ---
  const mobileNavToggle = document.querySelector('.mobile-nav-toggle');
  const mobileHeroSection = document.querySelector('.hero-section');
  if (mobileNavToggle && mobileHeroSection) {
    mobileNavToggle.addEventListener('click', () => {
      mobileHeroSection.classList.toggle('active');
    });
  }

  // --- Smooth Scrolling (Lenis-aware) ---
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const targetElement = document.querySelector(targetId);
      if (!targetElement) return;

      const targetView = targetElement.closest('.app-view');
      const targetLenis = targetView && window.folioLenis ? window.folioLenis.get(targetView) : window.lenis;

      if (targetLenis) {
        targetLenis.scrollTo(targetElement, {
          offset: -20 - (parseFloat(getComputedStyle(targetElement).scrollMarginTop) || 0),
          duration: 1.1,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        });
      } else {
        targetElement.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    });
  });

  // --- Embla Carousel ---
  const emblaNodes = document.querySelectorAll('.embla');
  const emblaInstances = [];

  const wakeUnicornScene = (scene) => {
    if (!scene || reducedMotion) return;

    if (scene.getAttribute('data-us-lazyload') === 'true') {
      scene.setAttribute('data-us-lazyload', 'false');
    }

    const rect = scene.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    ['mouseenter', 'mousemove', 'mouseover'].forEach(type => {
      scene.dispatchEvent(new MouseEvent(type, {
        clientX: centerX,
        clientY: centerY,
        bubbles: true
      }));
    });
  };

  const getEmblaOptions = () => ({
    loop: true,
    align: 'center',
    duration: reducedMotion ? 0 : 34,
    watchDrag: !reducedMotion,
    dragFree: false,
    containScroll: 'keepSnaps',
  });

  const customSliderNodes = document.querySelectorAll('.custom-shader-carousel');
  const projectSliders = [];

  const hideCarouselHint = (carouselNode) => {
    if (carouselNode && carouselNode.classList.contains('has-scroll-hint')) {
      carouselNode.classList.add('has-hidden-scroll-hint');
    }
  };

  customSliderNodes.forEach(sliderNode => {
    const track = sliderNode.querySelector('.custom-shader-track');
    const originalSlides = Array.from(sliderNode.querySelectorAll('.custom-shader-slide'));
    const wrapper = sliderNode.closest('.project-carousel-wrapper');
    if (!track || !originalSlides.length || !wrapper) return;

    // The slides stand in a circle: updatePosition() moves the ones out of view to the side they are needed on next,
    // so there is always a neighbour, also from the last slide to the first. That takes at least 5 slides: a short slider repeats its own.
    const slides = [...originalSlides];
    while (originalSlides.length > 1 && slides.length < 5) {
      originalSlides.forEach(slide => {
        const copy = slide.cloneNode(true);
        copy.classList.remove('is-active-slide');
        copy.setAttribute('aria-hidden', 'true');
        track.appendChild(copy);
        slides.push(copy);
      });
    }

    let activeIndex = 0; // keeps counting past the last slide, and below 0
    const slideAt = (index) => ((index % slides.length) + slides.length) % slides.length;
    let resizeFrame = null;
    let settleTimer = null;

    const parseCssTimeMs = (value, fallbackMs) => {
      const time = String(value || '').trim();
      if (!time) return fallbackMs;
      if (time.endsWith('ms')) {
        const parsed = Number.parseFloat(time);
        return Number.isFinite(parsed) ? parsed : fallbackMs;
      }
      if (time.endsWith('s')) {
        const parsed = Number.parseFloat(time);
        return Number.isFinite(parsed) ? parsed * 1000 : fallbackMs;
      }
      const parsed = Number.parseFloat(time);
      return Number.isFinite(parsed) ? parsed : fallbackMs;
    };

    const getSliderSettleMs = () => {
      if (reducedMotion) return 0;
      const duration = window.getComputedStyle(sliderNode).getPropertyValue('--custom-slider-duration');
      return parseCssTimeMs(duration, 1720) + 80;
    };

    const updateSlideFocus = () => {
      slides.forEach((slide, index) => {
        const isActive = index === slideAt(activeIndex);
        slide.classList.toggle('is-active-slide', isActive);
        slide.classList.toggle('is-dimmed-slide', !isActive);
      });
      sliderNode.classList.add('is-focus-ready');
    };

    const setTrackTransition = (enabled) => {
      track.style.transition = enabled ? '' : 'none';
    };

    let restingOffset = 0;
    let slideStep = 0;

    // Puts every slide on the side nearest to `center`, which is counted in slides
    const arrange = (center) => {
      if (slides.length < 2) return;
      slides.forEach((slide, index) => {
        const rounds = Math.round((center - index) / slides.length);
        slide.style.transform = rounds ? `translateX(${rounds * slides.length * slideStep}px)` : '';
      });
    };

    const updatePosition = (animate = true) => {
      setTrackTransition(animate);
      const sliderRect = sliderNode.getBoundingClientRect();
      const activeSlide = slides[slideAt(activeIndex)];
      const slideRect = activeSlide.getBoundingClientRect();
      const computedSlide = window.getComputedStyle(activeSlide);
      const slideSpacing = parseFloat(computedSlide.marginRight) || 0;
      const slideWidth = slideRect.width || sliderRect.width;
      const centeredOffset = (sliderRect.width - slideWidth) / 2;
      const offset = centeredOffset - activeIndex * (slideWidth + slideSpacing);
      restingOffset = offset; // where a finger drag starts from
      slideStep = slideWidth + slideSpacing;

      // Mid-way between what shows now and where it goes, so nothing in view moves away during the glide
      const shownIndex = animate ? (centeredOffset - new DOMMatrixReadOnly(window.getComputedStyle(track).transform).m41) / slideStep : activeIndex;
      arrange((shownIndex + activeIndex) / 2);

      track.style.setProperty('--custom-slider-offset', `${offset}px`);
      updateSlideFocus();

      if (!animate) {
        track.offsetHeight;
        requestAnimationFrame(() => setTrackTransition(true));
      }
    };

    const goTo = (index, options = {}) => {
      activeIndex = slides.length > 1 ? index : 0;
      sliderNode.classList.add('is-sliding');
      if (settleTimer) clearTimeout(settleTimer);
      updatePosition(options.animate !== false);
      window.dispatchEvent(new CustomEvent('folio:scroll'));
      settleTimer = setTimeout(() => {
        settleTimer = null;
        arrange(activeIndex);
        sliderNode.classList.remove('is-sliding');
        window.dispatchEvent(new CustomEvent('folio:scroll'));
      }, getSliderSettleMs());
    };

    const goBy = (direction) => {
      hideCarouselHint(sliderNode);
      goTo(activeIndex + direction);
    };
    wrapper.addEventListener('folio:step', (event) => goBy(event.detail)); // arrow keys, end of this file

    wrapper.addEventListener('mousemove', (event) => {
      const rect = wrapper.getBoundingClientRect();
      const cursor = (event.clientX - rect.left) < rect.width / 2 ? 'w-resize' : 'e-resize';
      wrapper.style.setProperty('--slider-cursor', cursor);
    });

    let swipePointerId = null;
    let swipeStartX = 0;
    let swipeStartY = 0;
    let swipeLatestX = 0;
    let swipeLatestY = 0;
    let hasSwipeIntent = false;
    let lastSwipeTime = 0;
    let lastPointerType = 'mouse';

    // Touch: the slides follow the finger, then glide to the nearest slide on release
    let dragFromX = 0;
    let dragDelta = 0;
    let dragTrail = [];
    let dragFrame = null;

    const beginDrag = (clientX) => {
      // Grabbed mid-glide: finish that move at once, so the drag starts from a resting slide
      if (settleTimer) {
        clearTimeout(settleTimer);
        settleTimer = null;
        updatePosition(false);
      }
      hideCarouselHint(sliderNode);
      setTrackTransition(false);
      sliderNode.classList.add('is-sliding', 'is-dragging');
      dragFromX = clientX; // no jump by the distance it took to notice the drag
      dragDelta = 0;
      dragTrail = [];
    };

    const moveDrag = (clientX, timeStamp) => {
      // Never more than one slide per drag, like the swipe it replaces
      const limit = slideStep || wrapper.clientWidth;
      dragDelta = Math.max(-limit, Math.min(limit, clientX - dragFromX));
      track.style.setProperty('--custom-slider-offset', `${restingOffset + dragDelta}px`);
      dragTrail.push([timeStamp, clientX]);
      if (dragTrail.length > 6) dragTrail.shift();
      if (!dragFrame) {
        dragFrame = requestAnimationFrame(() => {
          dragFrame = null;
          window.dispatchEvent(new CustomEvent('folio:scroll'));
        });
      }
    };

    const endDrag = (timeStamp, cancelled = false) => {
      sliderNode.classList.remove('is-dragging');
      const recent = dragTrail.filter(([t]) => timeStamp - t < 100);
      const velocity = recent.length > 1
        ? (recent[recent.length - 1][1] - recent[0][1]) / Math.max(1, recent[recent.length - 1][0] - recent[0][0])
        : 0;
      const step = slideStep || wrapper.clientWidth;
      // Measured from where the finger came down: on a busy phone a quick flick can arrive as one single move
      const moved = swipeLatestX - swipeStartX;
      const flicked = Math.abs(velocity) > 0.35 && Math.abs(moved) > 26 && Math.sign(velocity) === Math.sign(moved);
      if (!cancelled && (Math.abs(moved) > step * 0.2 || flicked)) {
        goBy(moved < 0 ? 1 : -1);
      } else {
        goTo(activeIndex); // not far enough: glide back
      }
      dragDelta = 0;
    };

    wrapper.addEventListener('pointerdown', (event) => {
      lastPointerType = event.pointerType;
      if (event.button !== 0 || event.pointerType === 'mouse') return;
      if (event.target.closest('.project-carousel-progress')) return;

      swipePointerId = event.pointerId;
      swipeStartX = event.clientX;
      swipeStartY = event.clientY;
      swipeLatestX = event.clientX;
      swipeLatestY = event.clientY;
      hasSwipeIntent = false;
      wrapper.setPointerCapture?.(event.pointerId);
    });

    wrapper.addEventListener('pointermove', (event) => {
      if (swipePointerId !== event.pointerId) return;
      if (wrapper.edgeWay === 'scroll') return; // this touch scrolls the page (edge of the phone, end of this file)

      swipeLatestX = event.clientX;
      swipeLatestY = event.clientY;
      const deltaX = swipeLatestX - swipeStartX;
      const deltaY = swipeLatestY - swipeStartY;

      if (!hasSwipeIntent && Math.abs(deltaX) > 10 && Math.abs(deltaX) > Math.abs(deltaY) * 1.15) {
        hasSwipeIntent = true;
        if (!reducedMotion) beginDrag(event.clientX);
      }

      if (hasSwipeIntent && !reducedMotion) moveDrag(event.clientX, event.timeStamp);

      if (hasSwipeIntent && event.cancelable) {
        event.preventDefault();
      }
    }, { passive: false });

    const finishSwipe = (event) => {
      if (swipePointerId !== event.pointerId) return;

      const deltaX = swipeLatestX - swipeStartX;
      const deltaY = swipeLatestY - swipeStartY;
      wrapper.releasePointerCapture?.(event.pointerId);
      swipePointerId = null;

      // A short drag isn't enough to change slide, but it isn't a tap either
      if (hasSwipeIntent) lastSwipeTime = Date.now();

      if (hasSwipeIntent && !reducedMotion) {
        endDrag(event.timeStamp);
        hasSwipeIntent = false;
        return;
      }

      // Reduced motion: no dragging, a swipe just changes the slide
      if (!hasSwipeIntent || Math.abs(deltaX) < 42 || Math.abs(deltaX) < Math.abs(deltaY) * 1.15) {
        hasSwipeIntent = false;
        return;
      }

      lastSwipeTime = Date.now();
      goBy(deltaX < 0 ? 1 : -1);
      hasSwipeIntent = false;
    };

    wrapper.addEventListener('pointerup', finishSwipe);
    wrapper.addEventListener('pointercancel', (event) => {
      if (swipePointerId !== event.pointerId) return;
      wrapper.releasePointerCapture?.(event.pointerId);
      swipePointerId = null;
      if (hasSwipeIntent && !reducedMotion) endDrag(event.timeStamp, true);
      hasSwipeIntent = false;
    });

    wrapper.addEventListener('click', (event) => {
      if (event.target.closest('.project-carousel-progress')) return;
      if (Date.now() - lastSwipeTime < 450) {
        event.preventDefault();
        return;
      }

      // Touch: swiping changes slides, a tap opens the project details
      if (lastPointerType === 'touch') {
        const details = wrapper.closest('.project-section')?.querySelector('.project-title-link');
        if (details) {
          details.click();
          return;
        }
      }

      const rect = wrapper.getBoundingClientRect();
      goBy((event.clientX - rect.left) < rect.width / 2 ? -1 : 1);
    });

    let wheelAccumulator = 0;
    let wheelCooldown = false;
    wrapper.addEventListener('wheel', (event) => {
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : 0;
      if (!delta) return;

      event.preventDefault();
      if (wheelCooldown) return;

      wheelAccumulator += delta;
      if (Math.abs(wheelAccumulator) > 100) {
        goBy(wheelAccumulator > 0 ? 1 : -1);
        wheelAccumulator = 0;
        wheelCooldown = true;
        setTimeout(() => { wheelCooldown = false; }, 800);
      }
    }, { passive: false });

    window.addEventListener('resize', () => {
      if (resizeFrame) cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(() => {
        updatePosition(false);
        resizeFrame = null;
      });
    });

    updatePosition(false);
    requestAnimationFrame(() => updatePosition(false));

    const section = wrapper.closest('.project-section');
    if (section) projectSliders.push({
      section,
      wrapper,
      isMoved: () => activeIndex !== 0 && swipePointerId === null,
      restart: () => {
        if (settleTimer) clearTimeout(settleTimer);
        settleTimer = null;
        activeIndex = 0;
        updatePosition(false);
        sliderNode.classList.remove('is-sliding');
      }
    });
  });

  // A project someone swiped through is back at its first slide once they are two projects further, down or up. What follows
  // the projects (Dribbble, Contact) counts as well, so the last ones do the same. Only out of view: nobody sees it change
  if (projectSliders.length && window.IntersectionObserver) {
    const stops = [...document.querySelectorAll('.project-section, #more-works, #connect')];
    const inView = new Set();
    const passed = new Set(); // their top is above the middle of the screen
    const restartLeft = () => projectSliders.forEach(slider => {
      const away = Math.abs(stops.indexOf(slider.section) - (passed.size - 1));
      if (away >= 2 && slider.isMoved() && !inView.has(slider.wrapper)) slider.restart();
    });
    const watch = (targets, found, rootMargin) => {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(({ target, isIntersecting }) => isIntersecting ? found.add(target) : found.delete(target));
        restartLeft();
      }, { root: document.getElementById('home-view'), rootMargin });
      targets.forEach(target => observer.observe(target));
    };
    watch(projectSliders.map(slider => slider.wrapper), inView, '0px');
    watch(stops, passed, '100000px 0px -50% 0px');
  }

  emblaNodes.forEach(emblaNode => {
    const viewportNode = emblaNode.querySelector('.embla__viewport');
    if (!viewportNode) return;

    const embla = EmblaCarousel(viewportNode, getEmblaOptions());
    emblaInstances.push(embla);

    const getSelectedSlideIndex = () => {
      const slideCount = embla.slideNodes().length;
      if (!slideCount) return 0;

      const selected = embla.selectedScrollSnap();
      if (!Number.isInteger(selected)) return 0;

      return Math.min(Math.max(selected, 0), slideCount - 1);
    };

    const getCenteredSlideIndex = () => {
      const slides = embla.slideNodes();
      if (!slides.length) return 0;

      const viewportRect = viewportNode.getBoundingClientRect();
      if (!viewportRect.width) return getSelectedSlideIndex();

      const viewportCenter = viewportRect.left + viewportRect.width / 2;
      let centeredIndex = getSelectedSlideIndex();
      let closestDistance = Infinity;

      slides.forEach((slide, index) => {
        const rect = slide.getBoundingClientRect();
        if (!rect.width) return;

        const slideCenter = rect.left + rect.width / 2;
        const distance = Math.abs(slideCenter - viewportCenter);
        if (distance < closestDistance) {
          closestDistance = distance;
          centeredIndex = index;
        }
      });

      return centeredIndex;
    };

    const updateSlideFocus = (selected = getSelectedSlideIndex(), markReady = true) => {
      const slides = embla.slideNodes();
      if (!slides.length) return;

      const activeIndex = Math.min(Math.max(selected, 0), slides.length - 1);
      slides.forEach((slide, index) => {
        const isActive = index === activeIndex;
        slide.classList.toggle('is-active-slide', isActive);
        slide.classList.toggle('is-dimmed-slide', !isActive);
      });
      if (markReady) emblaNode.classList.add('is-focus-ready');
    };

    const updateCenteredSlideFocus = () => {
      updateSlideFocus(getCenteredSlideIndex());
    };

    const scheduleCenteredSlideFocus = () => {
      requestAnimationFrame(() => {
        updateCenteredSlideFocus();
        requestAnimationFrame(updateCenteredSlideFocus);
      });
    };

    const focusAdjacentSlide = (direction) => {
      const slideCount = embla.slideNodes().length;
      if (!slideCount) return;

      const current = getSelectedSlideIndex();
      updateSlideFocus((current + direction + slideCount) % slideCount);
    };

    const wakeSelectedUnicornScene = () => {
      const selectedSlide = embla.slideNodes()[getCenteredSlideIndex()];
      const unicornScene = selectedSlide && selectedSlide.querySelector('.unicorn-scene');
      if (!unicornScene) return;

      requestAnimationFrame(() => {
        wakeUnicornScene(unicornScene);
        requestAnimationFrame(() => wakeUnicornScene(unicornScene));
      });
    };

    // Integrated Progress Bar Logic
    const section = emblaNode.closest('.project-section');
    const progressBar = section?.querySelector('.project-carousel-progress span') ||
      emblaNode.closest('.project-page')?.querySelector('.embla__progress__bar');

    if (progressBar) {
      let lastProgress = 0;
      let lastDuration = '';

      const updateProgress = () => {
        const totalSlides = embla.slideNodes().length;
        if (totalSlides === 0) return;

        const currentIndex = embla.selectedScrollSnap();
        const scrollProgress = embla.scrollProgress();
        const scrollSnaps = embla.scrollSnapList();

        let progress;
        if (scrollSnaps.length === 0) {
          progress = (currentIndex + 1) / totalSlides;
        } else {
          const segmentStart = scrollSnaps[currentIndex] ?? 0;
          const segmentEnd = scrollSnaps[currentIndex + 1] ?? 1;
          const segmentRange = Math.max(segmentEnd - segmentStart, Number.EPSILON);
          const segmentProgress = Math.min(Math.max((scrollProgress - segmentStart) / segmentRange, 0), 1);
          progress = ((currentIndex + segmentProgress) / totalSlides) + (1 / totalSlides);
        }

        progress = Math.min(Math.max(progress, 1 / totalSlides), 1);

        const duration = (progress > lastProgress ? '0.4s' : '0.15s');
        if (duration !== lastDuration) {
          progressBar.style.transitionDuration = duration;
          lastDuration = duration;
        }

        progressBar.style.transform = `scaleX(${progress})`;
        lastProgress = progress;
      };

      embla.on('scroll', updateProgress);
      embla.on('init', updateProgress);
      updateProgress();
    }

    // Navigation (Click and Mouse Move)
    const wrapper = emblaNode.closest('.project-carousel-wrapper');
    if (wrapper) {
      // Cursor states based on mouse position
      wrapper.addEventListener('mousemove', (e) => {
        const rect = wrapper.getBoundingClientRect();
        const cursor = (e.clientX - rect.left) < rect.width / 2 ? 'w-resize' : 'e-resize';
        wrapper.style.setProperty('--slider-cursor', cursor);
      });

      wrapper.addEventListener('click', (e) => {
        // Only trigger if we're not clicking the progress bar or other interactive elements
        if (e.target.closest('.project-carousel-progress')) return;

        const rect = wrapper.getBoundingClientRect();
        if ((e.clientX - rect.left) < rect.width / 2) {
          focusAdjacentSlide(-1);
          embla.scrollPrev();
        } else {
          focusAdjacentSlide(1);
          embla.scrollNext();
        }
      });

      // Wheel event for touchpad horizontal scroll
      let wheelAccumulator = 0;
      const wheelThreshold = 100;
      let wheelCooldown = false;

      wrapper.addEventListener('wheel', (e) => {
        // Detect horizontal scroll (deltaX) or shift+vertical
        const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : 0;

        if (delta !== 0) {
          e.preventDefault();

          if (wheelCooldown) return;

          wheelAccumulator += delta;

          if (Math.abs(wheelAccumulator) > wheelThreshold) {
            if (wheelAccumulator > 0) {
              focusAdjacentSlide(1);
              embla.scrollNext();
            } else {
              focusAdjacentSlide(-1);
              embla.scrollPrev();
            }
            wheelAccumulator = 0;

            // Cooldown to scroll only 1 image at a time
            wheelCooldown = true;
            setTimeout(() => { wheelCooldown = false; }, 800);
          }
        }
      }, { passive: false });
    }

    const onEmblaSelect = () => {
      const selected = getSelectedSlideIndex();
      hideCarouselHint(emblaNode);
      emblaNode.classList.add('is-sliding');
      updateSlideFocus(selected);
      window.dispatchEvent(new CustomEvent('folio:scroll'));
    };

    const onEmblaSettle = () => {
      updateCenteredSlideFocus();
      emblaNode.classList.remove('is-sliding');
      wakeSelectedUnicornScene();
    };

    embla.on('select', onEmblaSelect);
    embla.on('settle', onEmblaSettle);
    embla.on('reInit', scheduleCenteredSlideFocus);
    embla.on('init', scheduleCenteredSlideFocus);
    updateSlideFocus(getSelectedSlideIndex(), false);
    scheduleCenteredSlideFocus();
    requestAnimationFrame(() => emblaNode.classList.remove('is-sliding'));

    let lastViewportWidth = window.innerWidth;
    let lastViewportHeight = window.innerHeight;
    let resizeFrame = null;

    window.addEventListener('resize', () => {
      if (window.innerWidth === lastViewportWidth && window.innerHeight === lastViewportHeight) return;

      lastViewportWidth = window.innerWidth;
      lastViewportHeight = window.innerHeight;

      if (resizeFrame) cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(() => {
        embla.reInit(getEmblaOptions());
        scheduleCenteredSlideFocus();
        resizeFrame = null;
      });
    });
  });

  document.addEventListener('folio:work-visible', () => {
    requestAnimationFrame(() => {
      emblaInstances.forEach(embla => {
        embla.reInit();
      });

      document.querySelectorAll('.unicorn-scene').forEach(scene => {
        const rect = scene.getBoundingClientRect();
        const isVisible = rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < window.innerHeight;
        if (isVisible) wakeUnicornScene(scene);
      });
    });
  });

  // --- Loading States (Images, Videos & Unicorn Studio) ---
  const markMediaLoaded = (media) => {
    const container = media.closest('.image-container, .tile-image-wrapper, .raw-shader-image');
    if (container) container.classList.add('loaded');
  };

  const handleImageLoad = (img) => {
    if (img.decode && img.currentSrc) {
      img.decode().catch(() => { }).finally(() => markMediaLoaded(img));
    } else {
      markMediaLoaded(img);
    }
  };

  document.querySelectorAll('img').forEach(img => {
    if (!img.hasAttribute('decoding')) img.decoding = 'async';
    if (img.complete && img.naturalWidth > 0) {
      handleImageLoad(img);
    } else {
      img.addEventListener('load', () => handleImageLoad(img), { once: true });
      img.addEventListener('error', () => markMediaLoaded(img), { once: true });
    }
  });

  document.querySelectorAll('video').forEach(video => {
    if (video.readyState >= 2) {
      markMediaLoaded(video);
    } else {
      video.addEventListener('loadeddata', () => markMediaLoaded(video), { once: true });
      video.addEventListener('loadedmetadata', () => markMediaLoaded(video), { once: true });
      video.addEventListener('error', () => markMediaLoaded(video), { once: true });
    }
  });

  function initImageShaders() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia('(max-width: 768px), (pointer: coarse)').matches) return;

    const supportedEffects = new Set(['soft-ripple', 'pixel-falloff']);
    const containers = Array.from(document.querySelectorAll('.raw-shader-image[data-shader-effect]'))
      .filter((container) => supportedEffects.has(container.dataset.shaderEffect));
    if (!containers.length) return;

    const vertexSource = `
      attribute vec2 a_position;
      varying vec2 v_uv;

      void main() {
        v_uv = a_position * 0.5 + 0.5;
        gl_Position = vec4(a_position, 0.0, 1.0);
      }
    `;

    const softRippleFragmentSource = `
      precision highp float;

      uniform sampler2D u_texture;
      uniform vec2 u_resolution;
      uniform vec2 u_imageResolution;
      uniform vec4 u_innerRect;
      uniform float u_radius;
      uniform vec2 u_mouse;
      uniform float u_time;
      uniform float u_hover;
      uniform vec4 u_effects;
      uniform vec4 u_rippleSettings;
      uniform vec4 u_trailSettings;
      uniform vec4 u_areaSettings;
      uniform float u_chromaticAberration;
      uniform vec4 u_ripples[20];

      varying vec2 v_uv;

      vec2 coverUv(vec2 uv) {
        float canvasRatio = u_resolution.x / u_resolution.y;
        float imageRatio = u_imageResolution.x / u_imageResolution.y;
        vec2 scale = vec2(1.0);

        if (imageRatio > canvasRatio) {
          scale.x = canvasRatio / imageRatio;
        } else {
          scale.y = imageRatio / canvasRatio;
        }

        vec2 covered = (uv - 0.5) * scale + 0.5;
        return (covered - 0.5) / vec2(1.124, 1.018) + 0.5;
      }

      float waterHeight(vec2 p, float t) {
        float broad = sin((p.x * 2.2 + p.y * 1.45 + t * 0.18) * 6.28318);
        float cross = sin((p.x * -3.1 + p.y * 3.85 - t * 0.24) * 6.28318);
        float radial = sin((length(p - vec2(0.5)) * 7.25 - t * 0.42) * 6.28318);
        return (broad * 0.45 + cross * 0.35 + radial * 0.2) * 0.68;
      }

      vec2 waterNormal(vec2 p, float t) {
        float stepSize = mix(1.0, 3.0, 0.68) / 1080.0;
        float left = waterHeight(p - vec2(stepSize, 0.0), t);
        float right = waterHeight(p + vec2(stepSize, 0.0), t);
        float top = waterHeight(p - vec2(0.0, stepSize), t);
        float bottom = waterHeight(p + vec2(0.0, stepSize), t);
        return vec2(right - left, bottom - top) * mix(1.0, 7.0, 0.68);
      }

      float rippleTrail(vec2 p, float t) {
        float total = 0.0;
        float rippleSpeed = max(u_rippleSettings.x, 0.05);
        float rippleFade = max(u_rippleSettings.y, 0.1);
        float tail = max(u_rippleSettings.z, 0.1);
        float tailStretch = max(u_trailSettings.x, 0.1);
        float rippleArea = max(u_areaSettings.z, 0.05);
        float rippleSmoothing = clamp(u_areaSettings.w, 0.0, 1.5);
        float ringFrequency = mix(58.0, 40.0, min(rippleSmoothing, 1.0));
        float wakeFrequency = mix(34.0, 22.0, min(rippleSmoothing, 1.0));
        float ringDecay = mix(15.0, 10.0, min(rippleSmoothing, 1.0)) / rippleArea;
        float wakeDecay = mix(5.4, 3.9, min(rippleSmoothing, 1.0)) / (rippleArea * mix(0.75, 1.65, min(tailStretch / 4.0, 1.0)));

        for (int i = 0; i < 20; i++) {
          vec4 ripple = u_ripples[i];
          float age = t - ripple.z;
          float isAlive = step(0.0, ripple.w) * step(0.0, age) * (1.0 - smoothstep(2.15 * tail, 2.85 * tail, age));
          vec2 toRipple = p - ripple.xy;
          float dist = length(toRipple);
          float radius = age * 0.22 * rippleSpeed;
          float ring = sin((dist - radius) * ringFrequency) * exp(-abs(dist - radius) * ringDecay);
          float wake = sin((dist * wakeFrequency - age * 10.0 * rippleSpeed)) * exp(-dist * wakeDecay) * exp(-age * 1.05 / rippleFade);
          float onset = smoothstep(0.0, 0.06, age);
          total += (ring * 0.6 + wake * 0.18) * exp(-age * 0.62 / (rippleFade * mix(0.9, 1.45, min(tailStretch / 4.0, 1.0)))) * ripple.w * isAlive * onset;
        }

        return total / (1.0 + abs(total) * mix(0.35, 0.9, min(rippleSmoothing, 1.0)));
      }

      float roundedRectMask(vec2 p, float radius, float aspect) {
        vec2 scale = vec2(aspect, 1.0);
        vec2 position = (p - 0.5) * scale;
        vec2 halfSize = scale * 0.5;
        vec2 q = abs(position) - halfSize + vec2(radius);
        float distance = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
        float aa = 0.75 / max(min(u_resolution.x, u_resolution.y), 1.0);
        return 1.0 - smoothstep(-aa, aa, distance);
      }

      void main() {
        float distortion = max(u_effects.x, 0.0);
        float light = max(u_effects.y, 0.0);
        float effectSpeed = max(u_effects.z, 0.05);
        float edgeStrength = max(u_effects.w, 0.0);
        float cursorArea = max(u_areaSettings.x, 0.05);
        float cursorFalloffSteepness = max(u_areaSettings.y, 0.05);
        float t = u_time * effectSpeed;
        vec2 innerSize = max(u_innerRect.zw - u_innerRect.xy, vec2(0.001));
        vec2 p = (v_uv - u_innerRect.xy) / innerSize;
        vec2 mouse = (u_mouse - u_innerRect.xy) / innerSize;
        vec2 toMouse = p - mouse;
        float dist = length(toMouse);
        vec2 dir = normalize(toMouse + 0.0001);
        float edgeDist = min(min(p.x, 1.0 - p.x), min(p.y, 1.0 - p.y));
        float edge = 1.0 - smoothstep(0.0, 0.18, edgeDist);
        float rim = 1.0 - smoothstep(0.0, 0.10, edgeDist);

        vec2 normal = waterNormal(p, t);
        float cursorFalloff = exp(-(dist / cursorArea) * cursorFalloffSteepness) * u_hover;
        float cursorRipple = sin(dist * 30.0 - t * 3.8) * cursorFalloff;
        float trail = rippleTrail(p, u_time);
        float edgeWave = waterHeight(p * 1.08, t + 0.35);
        float interaction = clamp(u_hover * 0.55 + abs(trail) * 1.5, 0.0, 1.0);

        vec2 offset = normal * 0.0022 * interaction * distortion;
        offset += dir * cursorRipple * 0.0048 * distortion;
        offset += normalize(p - mouse + 0.0001) * trail * 0.011 * distortion;

        vec2 shapeWarp = dir * cursorRipple * edge * 0.004 * edgeStrength;
        shapeWarp += normalize(p - mouse + 0.0001) * trail * edge * 0.007 * edgeStrength;
        vec2 shaped = p + shapeWarp;
        float aspect = (innerSize.x * u_resolution.x) / max(innerSize.y * u_resolution.y, 0.001);
        float alpha = roundedRectMask(shaped, u_radius, aspect);

        if (alpha <= 0.001) {
          discard;
        }

        vec2 uv = clamp(coverUv(p + offset), vec2(0.001), vec2(0.999));
        vec2 chromaVector = (offset * 0.65 + dir * cursorFalloff * 0.0025 + normalize(p - mouse + 0.0001) * trail * 0.0035) * u_chromaticAberration;
        vec2 redUv = clamp(coverUv(p + offset + chromaVector), vec2(0.001), vec2(0.999));
        vec2 blueUv = clamp(coverUv(p + offset - chromaVector), vec2(0.001), vec2(0.999));
        vec4 color = texture2D(u_texture, uv);
        color.r = texture2D(u_texture, redUv).r;
        color.b = texture2D(u_texture, blueUv).b;

        float cursorGlow = pow(max(0.0, 1.0 - dist * 1.7), 2.4) * u_hover;
        float diagonalSheen = smoothstep(0.58, 0.0, abs((v_uv.x + v_uv.y) - (1.05 + sin(t * 0.44) * 0.08))) * 0.04;
        color.rgb += vec3(0.035, 0.055, 0.07) * cursorGlow * light;
        color.rgb += vec3(0.05, 0.07, 0.085) * diagonalSheen * light;
        color.rgb += vec3(0.028, 0.045, 0.052) * trail * light;
        color.rgb += vec3(0.025, 0.05, 0.06) * rim * cursorFalloff * 0.22 * light;
        color.rgb -= vec3(0.01, 0.014, 0.014) * edge * cursorFalloff * 0.18;

        gl_FragColor = vec4(color.rgb, alpha);
      }
    `;

    const pixelFalloffFragmentSource = `
      precision highp float;

      uniform sampler2D u_texture;
      uniform vec2 u_resolution;
      uniform vec2 u_imageResolution;
      uniform vec4 u_innerRect;
      uniform float u_radius;
      uniform vec2 u_mouse;
      uniform float u_time;
      uniform float u_hover;
      uniform vec4 u_effects;
      uniform vec4 u_areaSettings;

      varying vec2 v_uv;

      vec2 coverUv(vec2 uv) {
        float canvasRatio = u_resolution.x / u_resolution.y;
        float imageRatio = u_imageResolution.x / u_imageResolution.y;
        vec2 scale = vec2(1.0);

        if (imageRatio > canvasRatio) {
          scale.x = canvasRatio / imageRatio;
        } else {
          scale.y = imageRatio / canvasRatio;
        }

        vec2 covered = (uv - 0.5) * scale + 0.5;
        return (covered - 0.5) / vec2(1.124, 1.018) + 0.5;
      }

      float roundedRectMask(vec2 p, float radius, float aspect) {
        vec2 scale = vec2(aspect, 1.0);
        vec2 position = (p - 0.5) * scale;
        vec2 halfSize = scale * 0.5;
        vec2 q = abs(position) - halfSize + vec2(radius);
        float distance = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
        float aa = 0.75 / max(min(u_resolution.x, u_resolution.y), 1.0);
        return 1.0 - smoothstep(-aa, aa, distance);
      }

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      void main() {
        float pixelSize = max(u_effects.x, 1.0);
        float contrast = max(u_effects.y, 0.0);
        float speed = max(u_effects.z, 0.05);
        float edgeStrength = max(u_effects.w, 0.0);
        float pixelArea = max(u_areaSettings.x, 0.05);
        float falloffSteepness = max(u_areaSettings.y, 0.05);
        float softness = max(u_areaSettings.z, 0.01);

        vec2 innerSize = max(u_innerRect.zw - u_innerRect.xy, vec2(0.001));
        vec2 p = (v_uv - u_innerRect.xy) / innerSize;
        vec2 mouse = (u_mouse - u_innerRect.xy) / innerSize;
        vec2 toMouse = p - mouse;
        float dist = length(toMouse);
        float influence = exp(-(dist / pixelArea) * falloffSteepness) * u_hover;
        influence = smoothstep(0.0, softness, influence);

        vec2 pixelGrid = max(u_resolution / pixelSize, vec2(1.0));
        vec2 maskGrid = max((innerSize * u_resolution) / pixelSize, vec2(1.0));
        vec2 maskCell = floor(p * maskGrid);
        vec2 pixelMaskP = (floor(p * maskGrid) + 0.5) / maskGrid;
        float aspect = (innerSize.x * u_resolution.x) / max(innerSize.y * u_resolution.y, 0.001);
        float edgeDist = min(min(p.x, 1.0 - p.x), min(p.y, 1.0 - p.y));
        float edgeBand = 1.0 - smoothstep(0.0, 0.18, edgeDist);
        float edgeInfluence = clamp(influence * edgeBand * edgeStrength, 0.0, 1.0);
        vec2 edgeDirection = normalize((p - 0.5) * vec2(aspect, 1.0) + 0.0001) / vec2(max(aspect, 0.001), 1.0);
        float edgeNoise = hash(maskCell + floor(u_time * speed * 10.0));
        vec2 edgeChunk = vec2(
          hash(maskCell + vec2(3.1, 8.7)),
          hash(maskCell + vec2(9.4, 2.6))
        ) - 0.5;
        vec2 edgeOffset = edgeDirection * (edgeNoise - 0.5) * 0.09 * edgeInfluence;
        edgeOffset += edgeChunk / maskGrid * edgeInfluence * 3.5;
        vec2 maskP = mix(p, pixelMaskP + edgeOffset, clamp(influence * edgeStrength * 3.0, 0.0, 1.0));
        float alpha = roundedRectMask(maskP, u_radius, aspect);

        if (alpha <= 0.001) {
          discard;
        }

        vec2 sampleP = mix(p, maskP, edgeInfluence);
        vec2 baseUv = clamp(coverUv(sampleP), vec2(0.001), vec2(0.999));
        vec2 pixelUv = (floor(baseUv * pixelGrid) + 0.5) / pixelGrid;

        float pixelNoise = hash(floor(baseUv * pixelGrid) + floor(u_time * speed * 16.0));
        vec2 pixelJitter = vec2(pixelNoise - 0.5, hash(vec2(pixelNoise, pixelNoise + 2.7)) - 0.5) * influence * 0.012;
        vec2 smear = normalize(toMouse + 0.0001) * influence * edgeStrength * 0.008;
        vec4 originalColor = texture2D(u_texture, baseUv);
        vec4 pixelColor = texture2D(u_texture, clamp(pixelUv + smear + pixelJitter, vec2(0.001), vec2(0.999)));

        pixelColor.rgb = mix(pixelColor.rgb, pow(pixelColor.rgb, vec3(1.0 + contrast * 0.16)), influence * 0.7);

        vec3 color = mix(originalColor.rgb, pixelColor.rgb, influence);
        gl_FragColor = vec4(color, alpha);
      }
    `;

    const createShader = (gl, type, source) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);

      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }

      return shader;
    };

    const createProgram = (gl, fragmentSource) => {
      const vertexShader = createShader(gl, gl.VERTEX_SHADER, vertexSource);
      const fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
      if (!vertexShader || !fragmentShader) return null;

      const program = gl.createProgram();
      gl.attachShader(program, vertexShader);
      gl.attachShader(program, fragmentShader);
      gl.linkProgram(program);

      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);

      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        gl.deleteProgram(program);
        return null;
      }

      return program;
    };

    const getVisibleImage = (container) => {
      const images = Array.from(container.querySelectorAll('img'));
      return images.find((img) => {
        const style = window.getComputedStyle(img);
        return style.display !== 'none' && style.visibility !== 'hidden';
      }) || images[0];
    };

    const clampSetting = (value, fallback, min, max) => {
      const parsed = Number(value);
      if (!Number.isFinite(parsed)) return fallback;
      return Math.min(max, Math.max(min, parsed));
    };

    const getShaderSettings = (container) => {
      let parsed = {};
      if (container.dataset.shaderSettings) {
        try {
          parsed = JSON.parse(container.dataset.shaderSettings);
        } catch {
          parsed = {};
        }
      }

      return {
        distortion: clampSetting(parsed.distortion, 0.72, 0, 24),
        pixelSize: clampSetting(parsed.pixel_size ?? parsed.pixelSize, 18, 2, 120),
        pixelArea: clampSetting(parsed.pixel_area ?? parsed.pixelArea, 0.24, 0.05, 2),
        pixelFalloff: clampSetting(parsed.pixel_falloff ?? parsed.pixelFalloff, 5, 0.2, 18),
        pixelSoftness: clampSetting(parsed.pixel_softness ?? parsed.pixelSoftness, 0.7, 0.05, 2),
        light: clampSetting(parsed.light, 0.72, 0, 4),
        speed: clampSetting(parsed.speed, 0.68, 0.05, 6),
        rippleSpeed: clampSetting(parsed.ripple_speed ?? parsed.rippleSpeed, 0.78, 0.05, 6),
        rippleFade: clampSetting(parsed.ripple_fade ?? parsed.rippleFade, 1.28, 0.1, 12),
        tail: clampSetting(parsed.tail, 1.42, 0.2, 80),
        trailDensity: clampSetting(parsed.trail_density ?? parsed.trailDensity, 1, 0.4, 12),
        edge: clampSetting(parsed.edge, 0.36, 0, 8),
        cursorLag: clampSetting(parsed.cursor_lag ?? parsed.cursorLag, 1.12, 0.4, 24),
        cursorArea: clampSetting(parsed.cursor_area ?? parsed.cursorArea, 1, 0.1, 6),
        cursorFalloff: clampSetting(parsed.cursor_falloff ?? parsed.cursorFalloff, 4.6, 0.2, 16),
        rippleArea: clampSetting(parsed.ripple_area ?? parsed.rippleArea, 1, 0.1, 8),
        rippleSmoothing: clampSetting(parsed.ripple_smoothing ?? parsed.rippleSmoothing, 0.7, 0, 1.5),
        chromaticAberration: clampSetting(
          parsed.chromatic_aberration ?? parsed.chromaticAberration ?? parsed.chromatic,
          0.18,
          0,
          4
        ),
      };
    };

    const setupContainer = (container) => {
      if (container.dataset.shaderReady === 'true') return;

      const img = getVisibleImage(container);
      if (!img) return;
      const effect = container.dataset.shaderEffect;
      const settings = getShaderSettings(container);
      const fragmentSource = effect === 'pixel-falloff'
        ? pixelFalloffFragmentSource
        : softRippleFragmentSource;

      const start = () => {
        if (!img.naturalWidth || !img.naturalHeight || container.dataset.shaderReady === 'true') return;

        const canvas = document.createElement('canvas');
        canvas.className = 'image-shader-canvas';
        canvas.setAttribute('aria-hidden', 'true');
        container.appendChild(canvas);

        const gl = canvas.getContext('webgl', {
          alpha: true,
          antialias: false,
          depth: false,
          stencil: false,
          preserveDrawingBuffer: false,
          premultipliedAlpha: false,
        });

        if (!gl) {
          canvas.remove();
          return;
        }

        const program = createProgram(gl, fragmentSource);
        if (!program) {
          canvas.remove();
          return;
        }

        const positionBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
          gl.STATIC_DRAW
        );

        const texture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);

        const locations = {
          position: gl.getAttribLocation(program, 'a_position'),
          texture: gl.getUniformLocation(program, 'u_texture'),
          resolution: gl.getUniformLocation(program, 'u_resolution'),
          imageResolution: gl.getUniformLocation(program, 'u_imageResolution'),
          innerRect: gl.getUniformLocation(program, 'u_innerRect'),
          radius: gl.getUniformLocation(program, 'u_radius'),
          mouse: gl.getUniformLocation(program, 'u_mouse'),
          time: gl.getUniformLocation(program, 'u_time'),
          hover: gl.getUniformLocation(program, 'u_hover'),
          effects: gl.getUniformLocation(program, 'u_effects'),
          rippleSettings: gl.getUniformLocation(program, 'u_rippleSettings'),
          trailSettings: gl.getUniformLocation(program, 'u_trailSettings'),
          areaSettings: gl.getUniformLocation(program, 'u_areaSettings'),
          chromaticAberration: gl.getUniformLocation(program, 'u_chromaticAberration'),
          ripples: gl.getUniformLocation(program, 'u_ripples[0]'),
        };

        let visible = false;
        let viewTransitionPaused = false;
        let frame = null;
        const parentView = container.closest('.app-view');
        const isActiveView = () => !parentView || parentView.classList.contains('is-active');
        let hover = 0;
        let targetHover = 0;
        let mouseX = 0.5;
        let mouseY = 0.5;
        let targetMouseX = 0.5;
        let targetMouseY = 0.5;
        let width = 1;
        let height = 1;
        let maskRadius = 0.03;
        const innerRect = new Float32Array([0, 0, 1, 1]);
        let rippleIndex = 0;
        let lastRippleTime = 0;
        let lastRippleX = 0.5;
        let lastRippleY = 0.5;
        let hasRipplePosition = false;
        const startTime = performance.now();
        const rippleCount = 20;
        const ripples = new Float32Array(rippleCount * 4);

        for (let i = 0; i < ripples.length; i += 4) {
          ripples[i] = 0.5;
          ripples[i + 1] = 0.5;
          ripples[i + 2] = -10;
          ripples[i + 3] = 0;
        }

        const getShaderTime = () => (performance.now() - startTime) / 1000;

        const writeRipple = (x, y, time, strength) => {
          const index = rippleIndex * 4;
          ripples[index] = Math.min(1, Math.max(0, x));
          ripples[index + 1] = Math.min(1, Math.max(0, y));
          ripples[index + 2] = time;
          ripples[index + 3] = strength;
          rippleIndex = (rippleIndex + 1) % rippleCount;
        };

        const addRipple = (x, y, strength = 1) => {
          const nowSeconds = getShaderTime();

          if (!hasRipplePosition) {
            writeRipple(x, y, nowSeconds, strength * 0.65);
            hasRipplePosition = true;
            lastRippleTime = nowSeconds;
            lastRippleX = x;
            lastRippleY = y;
            return;
          }

          const originX = lastRippleX;
          const originY = lastRippleY;
          const originTime = lastRippleTime;
          const distance = Math.hypot(x - originX, y - originY);
          const elapsed = nowSeconds - originTime;
          const density = Math.max(settings.trailDensity, 0.4);
          const minElapsed = 0.028 / Math.max(0.75, density);
          const minDistance = 0.026 / Math.max(0.75, density);
          if (elapsed < minElapsed && distance < minDistance) return;

          const stepDistance = 0.055 / density;
          const steps = Math.min(12, Math.max(1, Math.ceil(distance / stepDistance)));
          const baseStrength = strength * Math.min(1, 0.42 + distance * 8 + elapsed * 5);

          for (let step = 1; step <= steps; step += 1) {
            const progress = step / steps;
            const sampleX = originX + (x - originX) * progress;
            const sampleY = originY + (y - originY) * progress;
            const sampleTime = nowSeconds - elapsed * (1 - progress);
            const sampleStrength = baseStrength * (steps > 1 ? 0.82 : 1);
            writeRipple(sampleX, sampleY, sampleTime, sampleStrength);
          }

          lastRippleTime = nowSeconds;
          lastRippleX = x;
          lastRippleY = y;
        };

        const resize = () => {
          const rect = canvas.getBoundingClientRect();
          const containerRect = container.getBoundingClientRect();
          const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
          width = Math.max(1, Math.round(rect.width * dpr));
          height = Math.max(1, Math.round(rect.height * dpr));

          if (canvas.width !== width || canvas.height !== height) {
            canvas.width = width;
            canvas.height = height;
          }

          if (rect.width && rect.height) {
            innerRect[0] = (containerRect.left - rect.left) / rect.width;
            innerRect[1] = 1 - ((containerRect.top + containerRect.height - rect.top) / rect.height);
            innerRect[2] = (containerRect.left + containerRect.width - rect.left) / rect.width;
            innerRect[3] = 1 - ((containerRect.top - rect.top) / rect.height);

            const radiusPx = parseFloat(window.getComputedStyle(container).borderTopLeftRadius) || 0;
            maskRadius = radiusPx / Math.max(containerRect.height, 1);
          }
        };

        const render = (now) => {
          frame = null;
          if (!visible || viewTransitionPaused || !isActiveView()) return;

          resize();
          const hoverEase = 0.08 / settings.cursorLag;
          const mouseEase = 0.12 / settings.cursorLag;
          hover += (targetHover - hover) * hoverEase;
          mouseX += (targetMouseX - mouseX) * mouseEase;
          mouseY += (targetMouseY - mouseY) * mouseEase;

          gl.viewport(0, 0, width, height);
          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT);
          gl.useProgram(program);
          gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
          gl.enableVertexAttribArray(locations.position);
          gl.vertexAttribPointer(locations.position, 2, gl.FLOAT, false, 0, 0);

          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, texture);
          gl.uniform1i(locations.texture, 0);
          gl.uniform2f(locations.resolution, width, height);
          gl.uniform2f(locations.imageResolution, img.naturalWidth, img.naturalHeight);
          gl.uniform4fv(locations.innerRect, innerRect);
          gl.uniform1f(locations.radius, maskRadius);
          gl.uniform2f(locations.mouse, mouseX, mouseY);
          gl.uniform1f(locations.time, (now - startTime) / 1000);
          gl.uniform1f(locations.hover, hover);
          if (effect === 'pixel-falloff') {
            gl.uniform4f(locations.effects, settings.pixelSize, settings.light, settings.speed, settings.edge);
            gl.uniform4f(locations.areaSettings, settings.pixelArea, settings.pixelFalloff, settings.pixelSoftness, 0);
          } else {
            gl.uniform4f(locations.effects, settings.distortion, settings.light, settings.speed, settings.edge);
            gl.uniform4f(locations.areaSettings, settings.cursorArea, settings.cursorFalloff, settings.rippleArea, settings.rippleSmoothing);
          }
          gl.uniform4f(locations.rippleSettings, settings.rippleSpeed, settings.rippleFade, settings.tail, settings.cursorLag);
          gl.uniform4f(locations.trailSettings, settings.tail, settings.trailDensity, 0, 0);
          gl.uniform1f(locations.chromaticAberration, settings.chromaticAberration);
          gl.uniform4fv(locations.ripples, ripples);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

          if (!container.classList.contains('shader-ready')) {
            container.dataset.shaderReady = 'true';
            container.classList.add('shader-ready');
          }

          frame = requestAnimationFrame(render);
        };

        const requestRender = () => {
          if (frame || !visible || viewTransitionPaused || !isActiveView()) return;
          frame = requestAnimationFrame(render);
        };

        document.addEventListener('folio:view-transition-start', () => {
          viewTransitionPaused = true;
          if (frame) cancelAnimationFrame(frame);
          frame = null;
        });

        document.addEventListener('folio:view-transition-end', () => {
          viewTransitionPaused = false;
          requestRender();
        });

        container.addEventListener('pointermove', (event) => {
          const rect = canvas.getBoundingClientRect();
          targetMouseX = (event.clientX - rect.left) / rect.width;
          targetMouseY = 1 - (event.clientY - rect.top) / rect.height;
          targetHover = 1;
          addRipple(targetMouseX, targetMouseY, event.pointerType === 'touch' ? 0.9 : 1);
          requestRender();
        });

        container.addEventListener('pointerenter', (event) => {
          const rect = canvas.getBoundingClientRect();
          targetMouseX = (event.clientX - rect.left) / rect.width;
          targetMouseY = 1 - (event.clientY - rect.top) / rect.height;
          targetHover = 1;
          addRipple(targetMouseX, targetMouseY, 0.65);
          requestRender();
        });

        container.addEventListener('pointerleave', () => {
          targetHover = 0;
          requestRender();
        });

        const resizeObserver = new ResizeObserver(() => requestRender());
        resizeObserver.observe(container);

        const intersectionObserver = new IntersectionObserver((entries) => {
          visible = entries.some((entry) => entry.isIntersecting);
          if (visible) requestRender();
        }, { rootMargin: '160px 0px', threshold: 0.01 });

        intersectionObserver.observe(container);
      };

      if (img.complete && img.naturalWidth > 0) {
        start();
      } else {
        img.addEventListener('load', start, { once: true });
      }
    };

    containers.forEach(setupContainer);
  }

  initImageShaders();

  // Reveal the first carousel as one surface after its visible media settles.
  const initialCarousel = document.querySelector('#project-0 .project-carousel-wrapper.is-initializing');
  if (initialCarousel) {
    // ms into the entrance sequence: after the buttons, before the theme switch (--i in style.css)
    const INTRO_CAROUSEL = document.documentElement.classList.contains('entrance-quick') ? 380 : 840;
    let entranceStarted = null;
    const expectsShader = !reducedMotion && !window.matchMedia('(max-width: 768px), (pointer: coarse)').matches;
    // Chromium unpacks a large picture only when it first has to show it: do that before the slider moves, not during its fade
    const unpacked = new WeakSet();
    const unpack = img => {
      if (img.dataset.unpacking || !img.currentSrc || !img.complete) return;
      img.dataset.unpacking = '';
      const done = () => { unpacked.add(img); delete img.dataset.unpacking; };
      img.decode().then(done, done);
    };
    const revealWhenReady = () => {
      // The entrance starts once fonts are in (layout.ejs); keep the carousel's place in it
      if (entranceStarted === null && (reducedMotion || !document.documentElement.classList.contains('entrance-pending'))) {
        entranceStarted = performance.now();
      }
      const elapsed = entranceStarted === null ? 0 : performance.now() - entranceStarted;
      const visibleImages = [...initialCarousel.querySelectorAll('img')].filter(img => {
        const rect = img.getBoundingClientRect();
        return rect.width > 0 && rect.right > 0 && rect.left < window.innerWidth;
      });
      visibleImages.filter(img => !unpacked.has(img)).forEach(unpack);
      const imagesReady = visibleImages.every(img => unpacked.has(img));
      const shader = initialCarousel.querySelector('.is-active-slide .raw-shader-image');
      const shaderReady = !expectsShader || !shader || shader.classList.contains('shader-ready');
      if (reducedMotion || elapsed >= INTRO_CAROUSEL + 520 || (elapsed >= INTRO_CAROUSEL && imagesReady && shaderReady)) {
        // Commit settled child styles before starting the parent fade.
        initialCarousel.offsetHeight;
        initialCarousel.classList.remove('is-initializing');
      } else {
        requestAnimationFrame(revealWhenReady);
      }
    };
    requestAnimationFrame(revealWhenReady);
  }

  const enableDesktopUnicornScenes = () => {
    if (window.matchMedia('(max-width: 900px)').matches) return;

    document.querySelectorAll('.unicorn-scene[data-us-project-src-desktop]').forEach(scene => {
      if (scene.hasAttribute('data-us-project-src')) return;
      scene.setAttribute('data-us-project-src', scene.getAttribute('data-us-project-src-desktop'));
    });
  };

  // Unicorn Studio Handler
  // The SDK loads async (see layout.ejs) so it no longer holds back DOMContentLoaded;
  // start it as soon as it arrives, whichever happens first.
  const initUnicornStudio = () => {
    if (!window.UnicornStudio || reducedMotion) return;
    enableDesktopUnicornScenes();

    // Buttons show a CSS pill (.unicorn-btn::before) until their canvas has painted.
    const markButtonsWhenPainted = () => {
      document.querySelectorAll('.unicorn-btn').forEach(btn => {
        const markLoaded = () => requestAnimationFrame(() => requestAnimationFrame(() => {
          setTimeout(() => btn.classList.add('loaded'), 150);
        }));
        if (btn.querySelector('canvas')) return markLoaded();
        const observer = new MutationObserver(() => {
          if (!btn.querySelector('canvas')) return;
          observer.disconnect();
          markLoaded();
        });
        observer.observe(btn, { childList: true, subtree: true });
        setTimeout(() => observer.disconnect(), 8000);
      });
    };

    UnicornStudio.init().then(() => {
      markButtonsWhenPainted();
      document.querySelectorAll('.unicorn-scene').forEach(scene => {
        let sceneLoaded = false;

        const markSceneLoaded = () => {
          if (sceneLoaded || scene.classList.contains('loaded')) return;
          sceneLoaded = true;

          scene.classList.add('loaded');
          const container = scene.closest('.image-container');
          if (container) container.classList.add('loaded');
        };

        const waitForCanvasPaint = () => {
          const canvas = scene.querySelector('canvas');
          if (!canvas) return false;

          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              setTimeout(markSceneLoaded, 250);
            });
          });
          return true;
        };

        scene.addEventListener('us-load', () => {
          waitForCanvasPaint() || markSceneLoaded();
        });

        const canvasObserver = new MutationObserver(() => {
          if (waitForCanvasPaint()) canvasObserver.disconnect();
        });
        canvasObserver.observe(scene, { childList: true });
        if (waitForCanvasPaint()) canvasObserver.disconnect();
        setTimeout(() => canvasObserver.disconnect(), 8000);

        // Workaround for mouse-tracking scenes that break after scrolling
        // Workaround for mouse-tracking scenes that break after visibility changes
        const canvas = scene.querySelector('canvas');
        if (canvas) {
          const wakeUpScene = () => {
            const rect = scene.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;

            // Dispatch multiple events to force-wake the interaction loop
            ['mouseenter', 'mousemove', 'mouseover'].forEach(type => {
              scene.dispatchEvent(new MouseEvent(type, {
                clientX: centerX,
                clientY: centerY,
                bubbles: true
              }));
            });
          };

          const visibilityObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
              if (entry.isIntersecting) {
                // Wait a frame for the CSS transition/visibility to settle
                requestAnimationFrame(wakeUpScene);
              }
            });
          }, { threshold: 0.1 });
          visibilityObserver.observe(scene);
        }
      });
    });

    // --- Interactive Button Wake-up ---
    // Apply the same interaction wake-up logic to .unicorn-btn
    document.querySelectorAll('.unicorn-btn').forEach(btn => {
      const wakeUpButton = () => {
        const rect = btn.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        ['mouseenter', 'mousemove', 'mouseover'].forEach(type => {
          btn.dispatchEvent(new MouseEvent(type, {
            clientX: centerX,
            clientY: centerY,
            bubbles: true
          }));
        });
      };

      const btnObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            requestAnimationFrame(wakeUpButton);
          }
        });
      }, { threshold: 0.1 });
      btnObserver.observe(btn);
    });

    // --- Scroll Proxying for Nested Containers ---
    // Proxies nested scroll events to window so global SDK listeners (like Unicorn Studio)
    // can track element visibility and mouse mapping correctly.
    const scrollHandler = () => {
      window.dispatchEvent(new Event('scroll'));
    };

    document.querySelectorAll('.app-view').forEach(view => {
      let ticking = false;
      view.addEventListener('scroll', () => {
        if (!ticking) {
          window.requestAnimationFrame(() => {
            scrollHandler();
            ticking = false;
          });
          ticking = true;
        }
      }, { passive: true });
    });
  };

  // WebGL setup is heavy; keep it out of the entrance animation (layout.ejs) so
  // the entrance stays smooth. Buttons show their CSS pill in the meantime.
  const afterEntrance = (callback) => {
    const root = document.documentElement;
    const isEntering = () => root.classList.contains('entrance-pending') || root.classList.contains('entrance-running');
    if (!isEntering()) return callback();
    const observer = new MutationObserver(() => {
      if (isEntering()) return;
      observer.disconnect();
      callback();
    });
    observer.observe(root, { attributes: true, attributeFilter: ['class'] });
  };

  // The first visit has to build the glass buttons' shaders, and Unicorn Studio stops the whole page until they are done
  // (Chromium, about 0.15 s on a fast Mac). Build the same ones in the background first: the browser then has them ready
  const warmButtons = async () => {
    const files = [...new Set([...document.querySelectorAll('.unicorn-btn[data-us-project-src]')].map(btn => btn.dataset.usProjectSrc))];
    const gl = files.length && !reducedMotion && document.createElement('canvas').getContext('webgl2', { antialias: false });
    const ext = gl && gl.getExtension('KHR_parallel_shader_compile');
    if (!ext) return;
    const pairs = new Map();
    (await Promise.all(files.map(file => fetch(file).then(r => r.json())))).forEach(scene => scene.history.forEach(layer => {
      const mix = layer.data?.compositeShader;
      (layer.compiledVertexShaders || []).forEach((vs, i) => pairs.set(vs + layer.compiledFragmentShaders[i], [vs, layer.compiledFragmentShaders[i]]));
      if (mix) pairs.set(mix.vertexShader + mix.fragmentShader, [mix.vertexShader, mix.fragmentShader]);
    }));
    for (const [vs, fs] of pairs.values()) {
      const program = gl.createProgram();
      [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([type, code]) => { const shader = gl.createShader(type); gl.shaderSource(shader, code); gl.compileShader(shader); gl.attachShader(program, shader); });
      gl.linkProgram(program);
      while (!gl.isContextLost() && !gl.getProgramParameter(program, ext.COMPLETION_STATUS_KHR)) await new Promise(done => setTimeout(done, 20));
    }
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  };
  const startUnicornStudio = () => afterEntrance(() => {
    // The buttons keep their CSS look meanwhile. Whatever happens, they start within 3 seconds
    Promise.race([warmButtons().catch(() => {}), new Promise(done => setTimeout(done, 3000))]).then(initUnicornStudio);
  });
  if (window.UnicornStudio) {
    startUnicornStudio();
  } else {
    const unicornScript = document.getElementById('unicorn-studio-sdk');
    const fetchUnicornStudio = () => {
      const script = document.createElement('script');
      script.onload = startUnicornStudio;
      script.src = unicornScript.dataset.src;
      document.head.append(script);
    };
    if (unicornScript) document.readyState === 'complete' ? fetchUnicornStudio() : window.addEventListener('load', () => setTimeout(fetchUnicornStudio, 200), { once: true });
  }

  // --- Phones: the blur at the top comes in as the icons there scroll away (--page-moved, style.css) ---
  const topBlur = document.querySelector('.sidebar-topbar-bg');
  const appViews = [...document.querySelectorAll('.app-view')];
  if (topBlur && appViews.length) {
    let moved = '';
    const updateTopBlur = () => {
      const view = appViews.find(v => v.classList.contains('is-entering')) || appViews.find(v => v.classList.contains('is-active'));
      const next = Math.min(1, Math.max(0, ((view ? view.scrollTop : 0) - 8) / 40)).toFixed(2);
      if (next !== moved) topBlur.style.setProperty('--page-moved', moved = next);
    };
    appViews.forEach(view => {
      view.addEventListener('scroll', updateTopBlur, { passive: true });
      new MutationObserver(updateTopBlur).observe(view, { attributes: true, attributeFilter: ['class'] }); // another view opens
    });
    updateTopBlur();
  }

  // --- Sidebar & ScrollSpy ---
  const homeView = document.getElementById('home-view');
  const sections = document.querySelectorAll('section[id^="project-"], #more-works, #experience, #clients, #connect');
  const navLinks = document.querySelectorAll('.project-link-item, .footer-link-item');

  if (homeView && sections.length && navLinks.length) {
    const observerOptions = {
      root: homeView,
      threshold: [0, 0.1, 0.2, 0.5, 0.8, 1.0],
      rootMargin: '-25% 0px -45% 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      // Find the entry with the largest visible height in the detection window
      let bestEntry = null;
      let maxIntersectHeight = 0;

      // We need to check ALL sections currently intersecting
      // IntersectionObserver only gives us ones that CHANGED.
      // So we should maintain a state or just check all visible ones.
      sections.forEach(section => {
        const rect = section.getBoundingClientRect();
        const viewRect = homeView.getBoundingClientRect();
        const winTop = viewRect.top + (viewRect.height * 0.25);
        const winBot = viewRect.top + (viewRect.height * 0.55);
        const intersectHeight = Math.max(0, Math.min(rect.bottom, winBot) - Math.max(rect.top, winTop));

        if (intersectHeight > maxIntersectHeight) {
          maxIntersectHeight = intersectHeight;
          bestEntry = section;
        }
      });

      if (bestEntry) {
        const id = bestEntry.id;
        const matchingLinks = document.querySelectorAll(`a[href="#${id}"]`);

        if (matchingLinks.length > 0) {
          navLinks.forEach(link => link.classList.remove('active'));
          matchingLinks.forEach(link => {
            if (link.classList.contains('project-link-item') || link.classList.contains('footer-link-item')) {
              link.classList.add('active');
            }
          });
        }
      }
    }, observerOptions);
    sections.forEach(section => observer.observe(section));
  }

  // --- Topbar Contact: reveal after hero scroll (desktop bar only) ---
  const heroSection = document.querySelector('.sidebar-intro');
  const contactNavMq = window.matchMedia('(min-width: 901px), (min-width: 640px) and (min-height: 480px)'); // the desktop bar, see style.css
  if (homeView && heroSection && document.body.classList.contains('index-page')) {
    const updateContactNavVisibility = (heroVisible) => {
      if (!contactNavMq.matches) {
        document.body.classList.remove('past-hero');
        return;
      }

      const activeTab = document.querySelector('.tab-button.active');
      const onHomeTab = !activeTab || activeTab.dataset.tab === 'home';
      const showContact = !heroVisible && onHomeTab && !document.body.classList.contains('about-mode');
      document.body.classList.toggle('past-hero', showContact);
    };

    const heroObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => updateContactNavVisibility(entry.isIntersecting));
    }, {
      root: homeView,
      threshold: 0,
    });

    heroObserver.observe(heroSection);

    const refreshContactNavVisibility = () => {
      const homeViewRect = homeView.getBoundingClientRect();
      const heroRect = heroSection.getBoundingClientRect();
      const heroVisible = heroRect.bottom > homeViewRect.top && heroRect.top < homeViewRect.bottom;
      updateContactNavVisibility(heroVisible);
    };

    document.querySelectorAll('.tab-button').forEach((btn) => {
      btn.addEventListener('click', () => setTimeout(refreshContactNavVisibility, 750));
    });

    const homeLenis = window.folioLenis?.home || window.folioLenis?.get?.(homeView);
    if (homeLenis && typeof homeLenis.on === 'function') {
      homeLenis.on('scroll', refreshContactNavVisibility);
    }

    if (typeof contactNavMq.addEventListener === 'function') {
      contactNavMq.addEventListener('change', refreshContactNavVisibility);
    } else if (typeof contactNavMq.addListener === 'function') {
      contactNavMq.addListener(refreshContactNavVisibility);
    }

    refreshContactNavVisibility();
  }

  // --- Topbar contrast: all nav pills flip together over genuinely dark backdrops ---
  const topbarEl = document.querySelector('.sidebar-topbar');
  const topbarSampleCanvas = document.createElement('canvas');
  topbarSampleCanvas.width = 1;
  topbarSampleCanvas.height = 1;
  const topbarSampleCtx = topbarSampleCanvas.getContext('2d', { willReadFrequently: true });
  const TOPBAR_DARK_LUMINANCE_MAX = 0.28;

  const getRelativeLuminance = ([r, g, b]) => {
    const channel = (value) => {
      const c = value / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
  };

  const sampleMediaLuminanceAt = (media, x, y) => {
    const rect = media.getBoundingClientRect();
    if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) return null;

    try {
      if (media instanceof HTMLCanvasElement) {
        const scaleX = media.width / rect.width;
        const scaleY = media.height / rect.height;
        const sx = Math.min(media.width - 1, Math.max(0, (x - rect.left) * scaleX));
        const sy = Math.min(media.height - 1, Math.max(0, (y - rect.top) * scaleY));
        topbarSampleCtx.clearRect(0, 0, 1, 1);
        topbarSampleCtx.drawImage(media, sx, sy, 1, 1, 0, 0, 1, 1);
        const { data } = topbarSampleCtx.getImageData(0, 0, 1, 1);
        return getRelativeLuminance([data[0], data[1], data[2]]);
      }

      if (media instanceof HTMLImageElement) {
        if (!media.complete || !media.naturalWidth) return null;
        const scaleX = media.naturalWidth / rect.width;
        const scaleY = media.naturalHeight / rect.height;
        const sx = Math.min(media.naturalWidth - 1, Math.max(0, (x - rect.left) * scaleX));
        const sy = Math.min(media.naturalHeight - 1, Math.max(0, (y - rect.top) * scaleY));
        topbarSampleCtx.clearRect(0, 0, 1, 1);
        topbarSampleCtx.drawImage(media, sx, sy, 1, 1, 0, 0, 1, 1);
        const { data } = topbarSampleCtx.getImageData(0, 0, 1, 1);
        return getRelativeLuminance([data[0], data[1], data[2]]);
      }

      if (media instanceof HTMLVideoElement && media.readyState >= 2) {
        const scaleX = media.videoWidth / rect.width;
        const scaleY = media.videoHeight / rect.height;
        const sx = Math.min(media.videoWidth - 1, Math.max(0, (x - rect.left) * scaleX));
        const sy = Math.min(media.videoHeight - 1, Math.max(0, (y - rect.top) * scaleY));
        topbarSampleCtx.clearRect(0, 0, 1, 1);
        topbarSampleCtx.drawImage(media, sx, sy, 1, 1, 0, 0, 1, 1);
        const { data } = topbarSampleCtx.getImageData(0, 0, 1, 1);
        return getRelativeLuminance([data[0], data[1], data[2]]);
      }
    } catch {
      return null;
    }

    return null;
  };

  const isDarkTheme = () => document.documentElement.getAttribute('data-theme') === 'dark';

  const isHeroAtTop = () => {
    if (!heroSection || !homeView) return false;
    const homeViewRect = homeView.getBoundingClientRect();
    const heroRect = heroSection.getBoundingClientRect();
    return heroRect.bottom > homeViewRect.top + 8;
  };

  const isAtPageHero = () => {
    if (document.body.classList.contains('past-hero')) return false;
    return isHeroAtTop();
  };

  const SLIDE_PROFILE_GRID = 5;
  let topbarContrastCache = { key: '', useLightNav: false };

  const invalidateTopbarContrast = () => {
    topbarContrastCache.key = '';
  };

  const getSlideIndex = (slide) => {
    if (!slide?.parentElement) return -1;
    return Array.from(slide.parentElement.children).indexOf(slide);
  };

  const getActiveSectionFromNav = () => {
    const activeLink = document.querySelector('.project-link-item.active[href^="#project-"]');
    if (!activeLink) return null;
    const id = activeLink.getAttribute('href')?.slice(1);
    return id ? document.getElementById(id) : null;
  };

  const sectionNeedsLightTopbar = (section) => {
    if (!section) return false;
    return section.hasAttribute('data-topbar-light')
      || Boolean(section.querySelector('[data-topbar-light]'));
  };

  const slideNeedsLightTopbar = (section, slide) => {
    if (sectionNeedsLightTopbar(section)) return true;

    const slideItem = slide?.querySelector('.project-slide-item');
    if (!slideItem) return false;

    if (slideItem.querySelector('.unicorn-scene-poster, .mobile-static-first-slide img')) {
      return true;
    }

    const slides = slide.parentElement?.children;
    if (slides?.[0] === slide && slideItem.querySelector('.unicorn-scene')) {
      return true;
    }

    return false;
  };

  const getActiveSectionNearTopbar = () => {
    if (!homeView) return getActiveSectionFromNav();

    const viewRect = homeView.getBoundingClientRect();
    const topbarRect = topbarEl.getBoundingClientRect();
    const winTop = topbarRect.bottom;
    const winBot = viewRect.top + viewRect.height * 0.55;

    let bestSection = null;
    let maxIntersect = 0;

    document.querySelectorAll('.project-section, #connect, #clients').forEach((section) => {
      const rect = section.getBoundingClientRect();
      const intersect = Math.max(0, Math.min(rect.bottom, winBot) - Math.max(rect.top, winTop));
      if (intersect > maxIntersect) {
        maxIntersect = intersect;
        bestSection = section;
      }
    });

    return bestSection || getActiveSectionFromNav();
  };

  const getTopbarBackdropContext = () => {
    const section = getActiveSectionNearTopbar();

    if (section?.matches('#connect') || section?.hasAttribute('data-topbar-dark')) {
      return { kind: 'forced-dark', sectionId: section.id };
    }

    if (sectionNeedsLightTopbar(section)) {
      return { kind: 'forced-light', sectionId: section.id };
    }

    if (section?.classList.contains('project-section')) {
      const slide = section.querySelector('.embla__slide.is-active-slide');
      if (slide) {
        if (slideNeedsLightTopbar(section, slide)) {
          return { kind: 'forced-light', sectionId: section.id };
        }

        return {
          kind: 'slide',
          sectionId: section.id,
          slideIndex: getSlideIndex(slide),
          slide,
          section,
        };
      }
    }

    if (section) {
      return { kind: 'section', sectionId: section.id, section };
    }

    if (isAtPageHero()) return { kind: 'hero' };

    return { kind: 'neutral' };
  };

  const buildTopbarContrastKey = (ctx) => {
    const theme = isDarkTheme() ? 'dark' : 'light';
    if (ctx.kind === 'slide') {
      return `${theme}:${ctx.kind}:${ctx.sectionId}:${ctx.slideIndex}`;
    }
    if (ctx.sectionId) {
      return `${theme}:${ctx.kind}:${ctx.sectionId}`;
    }
    return `${theme}:${ctx.kind}`;
  };

  const profileSlideBackdrop = (slide, section) => {
    if (slideNeedsLightTopbar(section, slide)) return 'light';

    const slideItem = slide?.querySelector('.project-slide-item');
    if (!slideItem) return 'light';

    const canvas = slideItem.querySelector('.unicorn-scene canvas');
    const img = slideItem.querySelector('.image-container img, .unicorn-scene-poster, .mobile-static-first-slide img, .preview-slideshow-img');
    const media = [canvas, img].find((node) => {
      if (!node) return false;
      const rect = node.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    });

    if (!media) return 'light';

    const rect = media.getBoundingClientRect();
    const luminances = [];

    for (let row = 0; row < SLIDE_PROFILE_GRID; row += 1) {
      for (let col = 0; col < SLIDE_PROFILE_GRID; col += 1) {
        const x = rect.left + (rect.width * (col + 0.5)) / SLIDE_PROFILE_GRID;
        const y = rect.top + (rect.height * (row + 0.5)) / SLIDE_PROFILE_GRID;
        const lum = sampleMediaLuminanceAt(media, x, y);
        if (lum !== null) luminances.push(lum);
      }
    }

    if (!luminances.length) return 'light';

    const average = luminances.reduce((sum, value) => sum + value, 0) / luminances.length;
    const brightest = Math.max(...luminances);
    const backdropLum = Math.max(average, brightest * 0.72);
    return backdropLum < TOPBAR_DARK_LUMINANCE_MAX ? 'dark' : 'light';
  };

  const resolveTopbarContrast = (ctx) => {
    if (ctx.kind === 'forced-dark') return true;

    if (isDarkTheme()) {
      if (ctx.kind === 'hero' || ctx.kind === 'forced-light' || ctx.kind === 'neutral' || ctx.kind === 'section') {
        return false;
      }

      if (ctx.kind === 'slide') {
        return profileSlideBackdrop(ctx.slide, ctx.section) === 'dark';
      }

      return false;
    }

    if (ctx.kind === 'hero' || ctx.kind === 'neutral' || ctx.kind === 'forced-light' || ctx.kind === 'section') {
      return false;
    }

    if (ctx.kind === 'slide') {
      return profileSlideBackdrop(ctx.slide, ctx.section) === 'dark';
    }

    return false;
  };

  const applyTopbarContrast = (useLightNav) => {
    document.body.classList.toggle('topbar-on-dark', useLightNav);
  };

  const refreshTopbarContrast = () => {
    if (!topbarEl || !document.body.classList.contains('index-page')) {
      applyTopbarContrast(false);
      topbarContrastCache = { key: '', useLightNav: false };
      return;
    }

    if (document.body.classList.contains('about-mode')) {
      applyTopbarContrast(false);
      topbarContrastCache = { key: '', useLightNav: false };
      return;
    }

    const activeTab = document.querySelector('.tab-button.active');
    if (activeTab && activeTab.dataset.tab !== 'home') {
      applyTopbarContrast(false);
      topbarContrastCache = { key: '', useLightNav: false };
      return;
    }

    const ctx = getTopbarBackdropContext();
    const key = buildTopbarContrastKey(ctx);

    if (key === topbarContrastCache.key) {
      applyTopbarContrast(topbarContrastCache.useLightNav);
      return;
    }

    const useLightNav = resolveTopbarContrast(ctx);
    topbarContrastCache = { key, useLightNav };
    applyTopbarContrast(useLightNav);
  };

  const scheduleTopbarContrastRefresh = (delayMs = 0) => {
    invalidateTopbarContrast();
    if (delayMs > 0) {
      window.setTimeout(refreshTopbarContrast, delayMs);
      return;
    }
    requestAnimationFrame(refreshTopbarContrast);
  };

  if (topbarEl && document.body.classList.contains('index-page')) {
    emblaInstances.forEach((embla) => {
      embla.on('select', () => scheduleTopbarContrastRefresh(100));
      embla.on('settle', () => scheduleTopbarContrastRefresh(0));
    });

    document.querySelectorAll('.unicorn-scene').forEach((scene) => {
      if (scene.classList.contains('loaded')) return;

      const sceneObserver = new MutationObserver(() => {
        if (!scene.classList.contains('loaded')) return;
        scheduleTopbarContrastRefresh(120);
        sceneObserver.disconnect();
      });

      sceneObserver.observe(scene, { attributes: true, attributeFilter: ['class'] });
    });

    const themeObserver = new MutationObserver(() => scheduleTopbarContrastRefresh(0));
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    const homeLenisForTopbar = window.folioLenis?.home || window.folioLenis?.get?.(homeView);
    if (homeLenisForTopbar && typeof homeLenisForTopbar.on === 'function') {
      homeLenisForTopbar.on('scroll', () => {
        const ctx = getTopbarBackdropContext();
        const key = buildTopbarContrastKey(ctx);
        if (key !== topbarContrastCache.key) {
          scheduleTopbarContrastRefresh(0);
        }
      });
    }

    let topbarContrastLoopId = null;
    let lastLoopKey = '';

    // A safety check four times a second. Scrolling, slides and the theme already ask for a refresh themselves,
    // so looking on every single frame only kept the processor busy.
    const runTopbarContrastLoop = () => {
      if (document.hidden) return;
      const ctx = getTopbarBackdropContext();
      const key = buildTopbarContrastKey(ctx);
      if (key !== lastLoopKey) {
        lastLoopKey = key;
        refreshTopbarContrast();
      }
    };

    if (!reducedMotion) topbarContrastLoopId = window.setInterval(runTopbarContrastLoop, 250);

    window.addEventListener('pagehide', () => {
      if (topbarContrastLoopId) {
        window.clearInterval(topbarContrastLoopId);
        topbarContrastLoopId = null;
      }
      themeObserver.disconnect();
    });
  }

  // --- Reveal on Scroll ---
  const revealElements = document.querySelectorAll('.reveal-on-scroll');
  if (revealElements.length > 0 && homeView) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          revealObserver.unobserve(entry.target);
        }
      });
    }, {
      root: homeView,
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));
  }

  // Work section toggle
  const workToggle = document.querySelector('.project-links-toggle');
  const workList = document.getElementById('work-list');
  if (workToggle && workList) {
    workToggle.addEventListener('click', () => {
      const isExpanded = workToggle.getAttribute('aria-expanded') === 'true';
      workToggle.setAttribute('aria-expanded', !isExpanded);
      workList.classList.toggle('collapsed', isExpanded);
    });
  }

  // Sidebar Accordion Toggle
  document.querySelectorAll('.sidebar-accordion-toggle').forEach(toggle => {
    toggle.addEventListener('click', () => {
      const content = toggle.nextElementSibling;
      if (!content || !content.classList.contains('sidebar-accordion-content')) return;

      const isExpanded = toggle.getAttribute('aria-expanded') === 'true';
      document.querySelectorAll('.sidebar-accordion-toggle[aria-expanded="true"]').forEach(openToggle => {
        if (openToggle === toggle) return;
        const openContent = openToggle.nextElementSibling;
        openToggle.setAttribute('aria-expanded', 'false');
        if (openContent && openContent.classList.contains('sidebar-accordion-content')) {
          openContent.classList.remove('expanded');
        }
      });
      toggle.setAttribute('aria-expanded', !isExpanded);
      content.classList.toggle('expanded', !isExpanded);
    });
  });

  // --- Near-Viewport Project Media Preloader ---
  // Warms the next projects shortly before they enter the scroll viewport.
  const initProjectMediaPreloader = () => {
    const projects = Array.from(document.querySelectorAll('.project-section[data-project-index]'))
      .sort((a, b) => parseInt(a.dataset.projectIndex) - parseInt(b.dataset.projectIndex));

    if (!projects.length) return;

    // Only pictures of the theme in use: the other theme's copies are hidden and would
    // double the download. They follow when the theme is switched.
    const warmImages = (project) => project.querySelectorAll('img[loading="lazy"]').forEach(img => {
      if (!img.getClientRects().length) return;
      img.loading = 'eager';
      if (img.decode && img.currentSrc) img.decode().catch(() => { });
    });

    const warmProject = (project) => {
      if (project.dataset.mediaPreloaded === 'true') return;
      project.dataset.mediaPreloaded = 'true';
      window.folioShowPictures?.(project);
      warmImages(project);

      project.querySelectorAll('.unicorn-scene[data-us-lazyload="true"]').forEach(wakeUnicornScene);
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        warmProject(entry.target);
        observer.unobserve(entry.target);
      });
    }, {
      root: homeView || null,
      rootMargin: '1500px 0px',
      threshold: 0
    });

    // The first project is included too: its carousel moves slides with a transform, so lazy
    // slides far to the right (like the heavy animated icons SVG) would otherwise only start
    // loading one slide before they show, and sit empty until the download finishes.
    projects.forEach(project => observer.observe(project));

    // The moving Dribbble tiles show their still first and get their video when they come near
    const tileObserver = new IntersectionObserver((entries) => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      tileObserver.unobserve(entry.target);
      window.folioShowPictures?.(entry.target.parentElement);
      markMediaLoaded(entry.target);
      entry.target.preload = 'auto';
    }), { root: homeView || null, rootMargin: '600px 0px' });
    document.querySelectorAll('.dribbble-grid-item video').forEach(video => tileObserver.observe(video));

    new MutationObserver(() => projects.forEach(project => {
      if (project.dataset.mediaPreloaded === 'true') warmImages(project);
    })).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  };

  const pageLoaded = new Promise(done => document.readyState === 'complete' ? done() : window.addEventListener('load', done, { once: true }));
  // Scripts of the 3D slides on the main page (page-weight.js marks them): fetched with the first move, long before anyone gets there
  window.folioTouched.then(() => document.querySelectorAll('script[data-late]').forEach(late => {
    const script = document.createElement('script');
    script.async = false; // keeps their order
    script.src = late.dataset.late;
    document.head.append(script);
  }));

  // Chromium builds graphics code for every new kind of drawing the first time it shows, and the page stops meanwhile. On the
  // main page that landed in the first scroll. Here it draws a tiny sample of three kinds used further down, while the page
  // stands still: a gradient in a rounded box, a picture with Display P3 colours (Gradients, Mechanical Flora) and a see-through
  // layer in a rounded box. Nobody sees them: a few pixels in the colour of the page, or almost clear (.draw-samples in style.css)
  if (homeView && navigator.userAgentData && window.matchMedia('(hover: hover)').matches) pageLoaded.then(() => {
    let moved = 0;
    const onScroll = () => { moved = performance.now(); };
    homeView.addEventListener('scroll', onScroll, { passive: true });
    const draw = () => {
      if (document.hidden || document.documentElement.classList.contains('entrance-running') || performance.now() - moved < 300) return setTimeout(draw, 200);
      homeView.removeEventListener('scroll', onScroll);
      const samples = document.createElement('div');
      samples.className = 'draw-samples';
      samples.setAttribute('aria-hidden', 'true');
      samples.innerHTML = '<i></i><i><img src="/images/sample-p3.webp" alt=""></i><i><b></b></i>';
      document.body.append(samples);
      setTimeout(() => samples.remove(), 2000);
    };
    setTimeout(draw, 700);
  });

  // Slides that show, or almost do, get their pictures right away (index.ejs holds them back)
  if (window.folioShowPictures) {
    const slideObserver = new IntersectionObserver((entries) => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      slideObserver.unobserve(entry.target);
      // The one in the middle first. Its neighbours only peek in, they follow once the page is ready
      if (entry.target.classList.contains('is-active-slide')) window.folioShowPictures(entry.target);
      else pageLoaded.then(() => setTimeout(() => window.folioShowPictures(entry.target), 300));
    }), { rootMargin: '200px' });
    document.querySelectorAll('.project-section .custom-shader-slide, .project-section .embla__slide').forEach(slide => slideObserver.observe(slide));
  }

  // Run after load so the first viewport keeps the network priority, and only once someone
  // moves, scrolls or taps: a visitor who just looks at the first screen downloads just that.
  Promise.all([pageLoaded, window.folioTouched]).then(() => setTimeout(initProjectMediaPreloader, 200));

  // --- Resume Hover Preview ---
  const initResumeHoverPreview = () => {
    if (reducedMotion) return;
    const preview = document.querySelector('.resume-hover-preview');
    const items = document.querySelectorAll('.resume-list-item');
    if (!preview || !items.length) return;

    const img = preview.querySelector('.preview-image');
    const title = preview.querySelector('.preview-title');
    const year = preview.querySelector('.preview-year');
    const desc = preview.querySelector('.preview-description');

    let isMobile = window.matchMedia('(max-width: 768px)').matches;
    window.addEventListener('resize', () => {
      isMobile = window.matchMedia('(max-width: 768px)').matches;
    });

    items.forEach(item => {
      item.addEventListener('mouseenter', () => {
        if (isMobile) return;

        const data = item.dataset;
        if (!data.previewImage) return;

        // Update content
        img.classList.remove('loaded');
        img.src = data.previewImage;
        img.onload = () => img.classList.add('loaded');

        title.textContent = data.previewTitle || '';
        year.textContent = data.previewYear || '';
        desc.textContent = data.previewDescription || '';

        preview.classList.add('active');
      });

      item.addEventListener('mouseleave', () => {
        if (isMobile) return;
        preview.classList.remove('active');
      });

      item.addEventListener('mousemove', (e) => {
        if (isMobile || !preview.classList.contains('active')) return;

        const gap = 20;
        // Force a layout read to ensure we have the correct height including text
        const width = preview.offsetWidth;
        const height = preview.offsetHeight;

        let finalX = e.clientX + gap;
        let finalY = e.clientY + gap;

        // Check horizontal boundary
        if (finalX + width > window.innerWidth) {
          finalX = e.clientX - width - gap;
        }

        // Check vertical boundary
        if (finalY + height > window.innerHeight) {
          finalY = e.clientY - height - gap;
        }

        // Final safety check to ensure it doesn't go off top/left
        finalX = Math.max(gap, finalX);
        finalY = Math.max(gap, finalY);

        preview.style.transform = `translate(${finalX}px, ${finalY}px) scale(1)`;
      });

      // Mobile click handler
      item.addEventListener('click', (e) => {
        if (!isMobile) return;
        // Potential implementation for mobile: show as a modal or expanded state
        // For now, if the user requested "click on mobile", we could toggle a class
        // but given the "floating" nature, a modal might be better.
        // Keeping it simple for now as requested.
      });
    });
  };

  initResumeHoverPreview();

  // Touch screens: no save / share menu when a picture is held (Android; iOS: -webkit-touch-callout in style.css).
  // Right click with a mouse still works.
  const coarsePointer = window.matchMedia('(pointer: coarse)');
  document.addEventListener('contextmenu', (e) => {
    const touch = e.pointerType ? e.pointerType === 'touch' : coarsePointer.matches;
    if (touch && e.target.closest?.('img, picture, video, canvas, a:has(img, video, canvas)')) e.preventDefault();
  });

  // Hero button: copies the email address on every screen (its href is mailto: in index.ejs).

  // --- Copy Email Functionality ---
  const copyEmailLinks = document.querySelectorAll('.copy-email-btn, [data-phone-email]');
  copyEmailLinks.forEach(link => {
    // Create inline tooltip span
    if (!link.dataset.phoneEmail) {
      const tooltip = document.createElement('span');
      tooltip.className = 'copied-tooltip';
      tooltip.textContent = 'Copied!';
      link.appendChild(tooltip);
    }

    const showCopied = () => {
      link.classList.add('copied');
      setTimeout(() => link.classList.remove('copied'), 2000);
    };

    link.addEventListener('click', (e) => {
      if (!link.getAttribute('href').startsWith('mailto:')) return; // hero button on desktop: booking link
      e.preventDefault();
      const email = link.getAttribute('href').replace('mailto:', '');

      navigator.clipboard.writeText(email).then(showCopied).catch(() => {
        const textArea = document.createElement("textarea");
        textArea.value = email;
        document.body.appendChild(textArea);
        textArea.select();
        try { document.execCommand('copy'); showCopied(); } catch (err) {}
        document.body.removeChild(textArea);
      });
    });
  });

  // --- Drag to scroll for more-work-strip ---
  document.querySelectorAll('.more-work-strip').forEach(strip => {
    let isDown = false;
    let startX;
    let scrollLeft;

    strip.addEventListener('mousedown', e => {
      isDown = true;
      strip.style.cursor = 'grabbing';
      startX = e.pageX - strip.offsetLeft;
      scrollLeft = strip.scrollLeft;
    });

    strip.addEventListener('dragstart', e => e.preventDefault());

    strip.addEventListener('mouseleave', () => {
      isDown = false;
      strip.style.cursor = 'grab';
    });

    strip.addEventListener('mouseup', () => {
      isDown = false;
      strip.style.cursor = 'grab';
    });

    strip.addEventListener('mousemove', e => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - strip.offsetLeft;
      const walk = (x - startX) * 1.5;
      strip.scrollLeft = scrollLeft - walk;
    });

    // Prevent click on links after dragging
    strip.addEventListener('click', e => {
      if (Math.abs(strip.scrollLeft - scrollLeft) > 5) {
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);

    strip.style.cursor = 'grab';
  });
});

// Looping video slides: play the current theme's video while it is on screen.
// Registered after the carousels so their cloned slides are included.
document.addEventListener('DOMContentLoaded', () => {
  const videos = Array.from(document.querySelectorAll('video[data-loop-src]'));
  // Reduced motion keeps the still image.
  if (!videos.length || window.folioReducedMotion === true) return;

  // Phones get the lighter copy when there is one.
  const isPhone = window.matchMedia('(max-width: 768px)').matches;
  const sourceOf = video => (isPhone && video.dataset.loopSrcMobile) || video.dataset.loopSrc;
  const isCurrentTheme = video => getComputedStyle(video).display !== 'none';

  const visible = new Set();
  const shouldPlay = video => !document.hidden
    && visible.has(video.parentElement)
    && isCurrentTheme(video);
  let lastPlayed = null;
  const sync = () => {
    videos.forEach(video => {
      if (shouldPlay(video) || video.paused) return;
      video.pause();
      lastPlayed = video;
    });
    videos.filter(shouldPlay).forEach(video => {
      if (!video.getAttribute('src')) video.src = sourceOf(video);
      video.muted = true;
      if (!video.paused) return;
      // A looping slider jumps between copies of a slide: carry on from the same moment.
      if (lastPlayed && lastPlayed !== video && sourceOf(lastPlayed) === sourceOf(video)) {
        const time = lastPlayed.currentTime;
        if (video.readyState >= 1) video.currentTime = time;
        else video.addEventListener('loadedmetadata', () => { video.currentTime = time; }, { once: true });
      }
      // Browsers may refuse until the first touch (e.g. iPhone Low Power Mode).
      video.play().catch(() => {});
    });
  };

  // Safari only streams video from servers that support byte ranges. When it rejects
  // the stream, download the whole file once and play that copy instead.
  const downloads = new Map();
  const download = url => {
    if (!downloads.has(url)) {
      downloads.set(url, fetch(url).then(response => {
        if (!response.ok) throw new Error(`Video request failed: ${response.status}`);
        return response.blob();
      }).then(blob => URL.createObjectURL(new Blob([blob], { type: 'video/mp4' }))));
    }
    return downloads.get(url);
  };
  // The still shows until the first frame is really playing.
  videos.forEach(video => video.addEventListener('playing', () => video.classList.add('is-ready'), { once: true }));
  videos.forEach(video => video.addEventListener('error', () => {
    if (video.src.startsWith('blob:')) return;
    download(sourceOf(video)).then(copy => {
      video.src = copy;
      sync();
    }).catch(() => {}); // the still image stays
  }));

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
    });
    sync();
  }, { threshold: 0.15 });
  const boxes = new Set(videos.map(video => video.parentElement));
  boxes.forEach(box => observer.observe(box));

  // Start loading about two screens early, so the still and video are ready on arrival.
  // With data saving on, only the still loads early.
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);
  const warmUp = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    warmUp.unobserve(entry.target);
    // A looping slider holds copies of the slide; load their stills together (same file),
    // so the jump between copies never shows an empty slide.
    const slider = entry.target.closest('.project-carousel-wrapper');
    (slider || entry.target).querySelectorAll(slider ? '.image-container--video img' : 'img').forEach(still => {
      if (getComputedStyle(still.parentElement).display !== 'none') still.loading = 'eager';
    });
    // In a slider the next slide always peeks in, even at page load. There the video
    // waits until its slide is opened, and the still covers the wait.
    if (saveData || slider) return;
    entry.target.querySelectorAll('video[data-loop-src]').forEach(video => {
      if (!isCurrentTheme(video) || video.getAttribute('src')) return;
      video.preload = 'auto';
      video.src = sourceOf(video);
    });
  }), { rootMargin: '200% 0px' });
  boxes.forEach(box => warmUp.observe(box));

  new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('touchend', sync, { passive: true });
  document.addEventListener('click', sync);
});

// Social post strip: drifts on without stopping, in an endless loop. Swipe, drag, trackpad, arrow buttons and arrow keys move it too.
// The drift is a browser animation (not a script moving it frame by frame), so it stays smooth while the page is busy.
// Without this script the row is a plain sideways scroller.
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.social-strip').forEach(strip => {
    const track = strip.querySelector('.social-strip-track');
    const nav = strip.querySelector('.social-strip-nav');
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const PER_POST = 6500; // ms the drift takes to pass one post
    const HOLD = 250; // ms; a finger resting this long opens the magnifier (hold-zoom.js) instead of dragging

    // The posts, then a full copy of them: after one lap the row looks the same as at the start
    const row = document.createElement('div');
    row.className = 'social-strip-row';
    const posts = [...track.children];
    row.append(...posts);
    posts.forEach(post => {
      const copy = post.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      row.append(copy);
    });
    track.append(row);
    track.classList.add('is-live');
    track.scrollLeft = 0;
    nav.hidden = false;

    const time = posts.length * PER_POST;
    const drift = row.animate([{ transform: 'none' }, { transform: 'none' }], { duration: time, iterations: Infinity });
    drift.pause();
    let lap = 1; // px
    let inset = 0; // px from the screen edge to where a post lines up with the text
    const mod = (value, by) => ((value % by) + by) % by;
    const get = () => mod(drift.currentTime || 0, time) / time * lap;
    const set = x => { drift.currentTime = mod(x, lap) / lap * time; };

    let placed = false;
    const measure = () => {
      const at = get() / lap;
      lap = row.children[posts.length].offsetLeft - row.children[0].offsetLeft;
      inset = (track.clientWidth - row.offsetWidth) / 2;
      drift.effect.setKeyframes([{ transform: 'translate3d(0, 0, 0)' }, { transform: `translate3d(${-lap}px, 0, 0)` }]);
      set(placed ? at * lap : -inset);
      placed = true;
    };

    let onScreen = false;
    let press = null;
    let frame = 0;
    const flow = () => {
      if (onScreen && !press && !frame && !calm.matches) drift.play();
      else drift.pause();
    };
    const halt = () => { cancelAnimationFrame(frame); frame = 0; };

    // After a swipe the speed eases back into the drift, so there is no stop in between
    const glide = speed => {
      halt();
      let x = get();
      let last = performance.now();
      const tick = now => {
        const base = calm.matches ? 0 : lap / time;
        const ms = Math.min(50, Math.max(0, now - last));
        last = now;
        speed = base + (speed - base) * Math.exp(-ms / 325);
        x += speed * ms;
        set(x);
        frame = Math.abs(speed - base) > 0.004 ? requestAnimationFrame(tick) : 0;
        if (!frame) flow();
      };
      frame = requestAnimationFrame(tick);
      flow();
    };
    const stepBy = by => {
      halt();
      const step = lap / posts.length;
      const from = get();
      const to = (Math.round((from + inset) / step) + by) * step - inset;
      if (calm.matches) { set(to); return; }
      const began = performance.now();
      const tick = now => {
        const ms = Math.min(700, Math.max(0, now - began));
        const t = ms / 700;
        // The drift is added on top, so it runs on at the end without a stop
        set(from + (to - from) * (1 - (1 - t) ** 3) + lap / time * ms);
        frame = t < 1 ? requestAnimationFrame(tick) : 0;
        if (!frame) flow();
      };
      frame = requestAnimationFrame(tick);
      flow();
    };

    nav.querySelectorAll('[data-strip-step]').forEach(button => {
      button.addEventListener('click', () => stepBy(Number(button.dataset.stripStep)));
    });
    track.addEventListener('folio:step', event => stepBy(event.detail)); // arrow keys without focus, end of this file
    track.addEventListener('keydown', event => {
      const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
      if (!by) return;
      event.preventDefault();
      stepBy(by);
    });

    // Finger and mouse. Up and down swipes stay with the page (touch-action, style.css).
    track.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      halt();
      press = { id: event.pointerId, from: event.clientX, x: get(), at: event.timeStamp, dragging: false, trail: [] };
      flow();
    });
    track.addEventListener('pointermove', event => {
      if (!press || event.pointerId !== press.id || track.edgeWay === 'scroll') return;
      const moved = event.clientX - press.from;
      if (!press.dragging) {
        const mouse = event.pointerType === 'mouse';
        if (press.held || (!mouse && event.timeStamp - press.at > HOLD)) { press.held = true; return; }
        if (Math.abs(moved) < (mouse ? 3 : 10)) return;
        press.dragging = true;
        press.from = event.clientX; // no jump by the distance it took to notice the drag
        track.setPointerCapture(event.pointerId);
        track.classList.add('is-dragging');
      }
      set(press.x - (event.clientX - press.from));
      press.trail.push([event.timeStamp, event.clientX]);
      press.trail = press.trail.filter(([t]) => event.timeStamp - t < 100);
    });
    const release = event => {
      if (!press || event.pointerId !== press.id) return;
      const { dragging, trail } = press;
      press = null;
      track.classList.remove('is-dragging');
      const first = trail[0];
      const last = trail[trail.length - 1];
      const flicked = dragging && trail.length > 1 && event.timeStamp - last[0] < 80;
      // From a standstill it also eases in, instead of starting with a jerk
      glide(flicked ? -(last[1] - first[1]) / Math.max(1, last[0] - first[0]) : 0);
    };
    ['pointerup', 'pointercancel'].forEach(type => window.addEventListener(type, release));

    // Sideways trackpad scrolling
    track.addEventListener('wheel', event => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      halt();
      set(get() + event.deltaX);
      glide(0);
    }, { passive: false });

    new ResizeObserver(measure).observe(track);
    new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; flow(); }).observe(track);
    calm.addEventListener('change', flow);

    // Posts enter from the side, so load them all a little before the row is reached
    const near = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      near.disconnect();
      row.querySelectorAll('img').forEach(img => { img.loading = 'eager'; });
    }, { rootMargin: '100% 0px' });
    near.observe(track);
  });
});

// Live 3D tiles (Flora, Gradients): stop the skeleton shine once the still has arrived (style.css).
// Listens on the document, so copies the sliders make later are covered too.
(() => {
  const mark = img => { if (img.complete && img.naturalWidth) img.closest('.image-container--piece')?.classList.add('has-still'); };
  document.addEventListener('load', e => { if (e.target.tagName === 'IMG') mark(e.target); }, true);
  const scan = () => document.querySelectorAll('.image-container--piece img').forEach(mark);
  scan(); document.addEventListener('DOMContentLoaded', scan); addEventListener('load', scan);
})();

// Pinterest's browser button ignores the page-wide "nopin" tag (layout.ejs) on hover, so mark each picture too,
// also the ones the sliders copy later
(() => {
  const nopin = img => { if (!img.hasAttribute('data-pin-nopin')) img.setAttribute('data-pin-nopin', 'true'); };
  document.querySelectorAll('img').forEach(nopin);
  document.addEventListener('load', e => { if (e.target.tagName === 'IMG') nopin(e.target); }, true);
  document.addEventListener('pointerover', e => { if (e.target.tagName === 'IMG') nopin(e.target); }, true);
})();

// A picture whose download broke off (a VPN, a weak signal) is asked for again a few times, and once more when the
// connection returns. Meanwhile its place shimmers (style.css) instead of showing a broken picture sign.
(() => {
  const WAITS = [800, 2500, 6000, 15000]; // ms before each new try
  const tries = new WeakMap(), lost = new Set();
  const failed = img => {
    if (!img.getAttribute('src')) return; // empty on purpose, or held back for later (index.ejs)
    const count = tries.get(img) || 0;
    if (count >= WAITS.length) { img.classList.remove('is-retrying'); lost.add(img); return; }
    tries.set(img, count + 1);
    img.classList.add('is-retrying');
    // Setting the same address again starts a new download, also inside <picture>. The random part spreads the tries out
    setTimeout(() => {
      // Broken twice: maybe this browser can't open the AVIF. Without that offer it takes the JPEG (scripts/avif.js)
      if (count) img.closest('picture')?.querySelectorAll('source[type="image/avif"]').forEach(offer => offer.remove());
      if (img.getAttribute('src')) img.setAttribute('src', img.getAttribute('src'));
    }, WAITS[count] * (1 + Math.random() * .3));
  };
  const arrived = img => { tries.delete(img); lost.delete(img); img.classList.remove('is-retrying'); };
  document.addEventListener('error', e => { if (e.target.tagName === 'IMG') failed(e.target); }, true);
  document.addEventListener('load', e => { if (e.target.tagName === 'IMG') arrived(e.target); }, true);
  // Those that broke before this script ran
  const scan = () => document.querySelectorAll('img').forEach(img => { if (img.complete && !img.naturalWidth && !tries.has(img)) failed(img); });
  scan(); addEventListener('load', scan);
  addEventListener('online', () => { const again = [...lost]; lost.clear(); again.forEach(img => { tries.delete(img); failed(img); }); });
})();

// iPhone and iPad: Safari goes to the previous or next page when a finger swipes in from the screen's edge. The sliders reach both edges,
// and an unfolded phone is held there, so Safari kept taking swipes meant for a slider. To keep such a swipe, preventDefault has to be
// called when the finger lands: on its first move it's often too late. That also turns off scrolling and tapping for this touch,
// so both are done here instead. slider.edgeWay tells the slider what this touch does: '' not clear yet, slide, scroll or held.
// Only for touches that land on a slider within EDGE px of a side. Everywhere else the browser does it all, as before.
document.addEventListener('DOMContentLoaded', () => {
  if (!window.CSS?.supports('-webkit-touch-callout', 'none')) return; // only Safari's engine on phones and tablets has this
  const EDGE = 28, HOLD = 250; // px; ms, a longer press belongs to the magnifier (hold-zoom.js) or the dragged screen (mobile-drag.ejs)
  let coast = 0;
  document.addEventListener('touchstart', () => cancelAnimationFrame(coast), { passive: true, capture: true });

  const scrollerOf = el => {
    for (let up = el.parentElement; up && up !== document.body; up = up.parentElement) {
      if (up.scrollHeight > up.clientHeight && /auto|scroll/.test(getComputedStyle(up).overflowY)) return up;
    }
    return document.scrollingElement;
  };

  document.querySelectorAll('.project-carousel-wrapper, .social-strip-track, .project-image-stack .ui-slide').forEach(slider => {
    let touch = null;
    const drop = () => { touch = null; delete slider.edgeWay; };

    slider.addEventListener('touchstart', event => {
      drop();
      if (event.touches.length !== 1 || history.length < 2 || event.target.closest('.project-carousel-progress')) return;
      const { clientX, clientY } = event.touches[0];
      const inward = clientX < EDGE ? 1 : clientX > innerWidth - EDGE ? -1 : 0;
      // A screen dragged to its end lets the swipe through (canPan, mobile-drag.ejs), so going back from there still works
      if (!inward || !event.cancelable || slider.canPan?.(inward) === false) return;
      event.preventDefault();
      touch = { target: event.target, x: clientX, y: clientY, at: event.timeStamp, way: '', trail: [] };
      slider.edgeWay = '';
    }, { passive: false });

    slider.addEventListener('touchmove', event => {
      if (!touch) return;
      const { clientX, clientY } = event.touches[0];
      const x = Math.abs(clientX - touch.x), y = Math.abs(clientY - touch.y);
      if (!touch.way) {
        const far = Math.hypot(x, y);
        if (event.timeStamp - touch.at > HOLD) touch.way = 'held';
        // A thumb moves in an arc, so a slanted start waits for more of the move
        else if (far >= 6 && y > x * 2) touch.way = 'scroll';
        else if (far >= 6 && x > y) touch.way = 'slide';
        else if (far >= 28) touch.way = y > x ? 'scroll' : 'slide';
        slider.edgeWay = touch.way;
        if (touch.way === 'scroll') {
          const scroller = scrollerOf(slider);
          Object.assign(touch, { y: clientY, scroller, top: scroller.scrollTop });
        }
      }
      if (touch.way !== 'scroll') return;
      touch.scroller.scrollTo({ top: touch.top + touch.y - clientY, behavior: 'instant' });
      touch.trail = [...touch.trail, [event.timeStamp, clientY]].filter(([t]) => event.timeStamp - t < 100);
    }, { passive: true });

    slider.addEventListener('touchend', event => {
      if (!touch) return;
      const { target, at, way, scroller, trail } = touch;
      drop();
      if (!way && event.timeStamp - at < HOLD) target.click();
      if (way !== 'scroll' || trail.length < 2) return;
      // Glide on after a flick, slowing down like Safari's own scrolling
      const [t0, y0] = trail[0], [t1, y1] = trail[trail.length - 1];
      let speed = event.timeStamp - t1 < 60 ? (y0 - y1) / Math.max(1, t1 - t0) : 0, top = scroller.scrollTop, last = performance.now();
      const glide = now => {
        const ms = Math.min(50, Math.max(0, now - last));
        last = now;
        top += speed * ms;
        speed *= 0.998 ** ms;
        scroller.scrollTo({ top, behavior: 'instant' });
        if (Math.abs(speed) > 0.02) coast = requestAnimationFrame(glide);
      };
      coast = requestAnimationFrame(glide);
    });
    slider.addEventListener('touchcancel', drop);
  });
});

// Left and right arrow keys move the slider nearest the middle of the screen, without clicking it first
(() => {
  const inView = () => {
    let best = null, nearest = Infinity;
    document.querySelectorAll('.project-carousel-wrapper, .social-strip-track').forEach(slider => {
      const { top, bottom, left, right, width, height } = slider.getBoundingClientRect();
      if (!width || !height || right <= 0 || left >= innerWidth) return;
      const seen = Math.min(bottom, innerHeight) - Math.max(top, 0);
      if (seen < Math.min(height, innerHeight) * .4) return;
      if (slider.checkVisibility && !slider.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return; // another tab is open
      const away = Math.abs((top + bottom) / 2 - innerHeight / 2);
      if (away < nearest) { nearest = away; best = slider; }
    });
    return best;
  };
  let last = 0;
  document.addEventListener('keydown', event => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!by || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.target.closest?.('input, textarea, select, video, audio, [contenteditable], [role="slider"], [role="tablist"]')) return;
    const slider = inView();
    if (!slider) return;
    event.preventDefault();
    if (event.repeat && event.timeStamp - last < 700) return; // a held key moves on calmly, slide by slide
    last = event.timeStamp;
    slider.dispatchEvent(new CustomEvent('folio:step', { detail: by }));
  });
})();
