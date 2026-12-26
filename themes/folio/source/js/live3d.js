// Runs the live 3D slides (caps.js, cans.js): loads them near the screen, draws only while they show,
// and turns the mouse, a finger or scrolling into one smooth value for each drawing to react to.
(() => {
  if (window.folioLive3d) return;
  const SMOOTH = 4.5; // higher = follows the pointer faster
  const mouse = { x: 0, y: 0, down: false, seen: false };
  const track = (x, y) => { mouse.x = x; mouse.y = y; mouse.seen = true; mouse.t = performance.now(); };
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') track(e.clientX, e.clientY); }, { passive: true });
  ['touchstart', 'touchmove'].forEach(name => addEventListener(name, e => track(e.touches[0].clientX, e.touches[0].clientY), { passive: true }));
  ['touchend', 'touchcancel'].forEach(name => addEventListener(name, () => { mouse.seen = false; }, { passive: true }));
  document.documentElement.addEventListener('pointerleave', () => { mouse.seen = false; });

  // name: the data attribute. build(picture, canvas, step) returns the WebGL context, step() runs one part of the work in a calm moment (calm.js). draw(time, pointer, w, h). tap(time) returns seconds to skip ahead.
  const calm = window.folioCalm;
  window.folioLive3d = (name, { build, draw, tap }) => {
    const start = () => {
      const boxes = [...document.querySelectorAll(`[data-${name}]`)];
      if (!boxes.length || window.folioReducedMotion === true || !window.WebGL2RenderingContext) return; // the still stays
      const phone = matchMedia('(max-width: 768px)').matches, touch = matchMedia('(hover: none)').matches;
      const canvas = document.createElement('canvas'), share = new Map();
      canvas.setAttribute('aria-hidden', 'true');
      const pointer = { x: 0, y: 0 }; // -1 to 1 across the slide
      let gl, loading, home = null, frame = 0, last = 0, time = 0, skip = 0;
      const urgent = () => boxes.some(box => share.get(box) > .15);
      const load = () => loading || (loading = calm.picture(boxes[0].getAttribute(`data-${name}${phone ? '-small' : ''}`))
        .then(picture => build(picture, canvas, job => calm(job, urgent), urgent))
        .then(async context => { if (!context) return false; await calm.warm(context, () => draw(0, { x: 0, y: 0 }, canvas.width = 64, canvas.height = 36), urgent); gl = context; return true; }).catch(e => { console.error(e); return false; }));
      const follow = dt => {
        const r = home.getBoundingClientRect(), x = (mouse.x - r.left) / r.width, y = (mouse.y - r.top) / r.height;
        const on = mouse.seen && x >= 0 && x <= 1 && y >= 0 && y <= 1, k = 1 - Math.exp(-dt * SMOOTH);
        // Phones have no mouse: the scene also leans a little as it scrolls past
        const scroll = touch ? Math.max(-1, Math.min(1, (r.top + r.height / 2) / innerHeight * 2 - 1)) * -.7 : 0;
        pointer.x += ((on ? x * 2 - 1 : 0) - pointer.x) * k; pointer.y += ((on ? y * 2 - 1 : scroll) - pointer.y) * k;
      };
      // At most 60 pictures a second, also on 120 Hz screens. The caps only float slowly: 30 are enough until the pointer moves
      const slow = () => name === 'caps' && !(performance.now() - mouse.t < 1200) && Math.abs(pointer.x) < .01;
      const tick = now => {
        frame = requestAnimationFrame(tick);
        if (calm.fast()) { last = now; return; } // racing past: hold still, scrolling goes first
        if (last && now - last < (slow() ? 33.3 : 16.7) - 4) return;
        const dt = Math.min(.1, (now - (last || now)) / 1e3), rush = skip * (1 - Math.exp(-dt * 7)); time += dt + rush; skip -= rush; last = now;
        paint(dt);
      };
      const paint = dt => {
        const ratio = Math.min(devicePixelRatio || 1, 2), w = Math.round(canvas.clientWidth * ratio), h = Math.round(canvas.clientHeight * ratio);
        if (!w || !h) return;
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        follow(dt); draw(time, pointer, w, h);
      };
      const settle = box => { box.append(canvas); home = box; };
      // Copies of the slide also show as a strip next to the active one. Once the drawing has run, it goes along to the copy
      // that is on screen, even when paused, so no copy falls back to the still.
      const onScreen = box => { const r = box.getBoundingClientRect(); return r.width > 0 && r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight; };
      const carry = () => {
        if (!gl || !home || gl.isContextLost() || onScreen(home)) return;
        const box = boxes.find(onScreen);
        if (box) { settle(box); paint(0); }
      };
      // One canvas for all copies of the slide: it sits in whichever shows most
      const sync = () => {
        carry();
        const best = document.hidden ? null : boxes.reduce((a, b) => (share.get(b) || 0) > (share.get(a) || 0) ? b : a);
        if (!best || !(share.get(best) > .15)) { cancelAnimationFrame(frame); frame = last = 0; return; }
        load().then(ok => {
          if (!ok || gl.isContextLost() || !(share.get(best) > .15) || document.hidden) return;
          if (home !== best) settle(best);
          if (!frame) frame = requestAnimationFrame(tick);
        });
      };
      const seen = new IntersectionObserver(list => { list.forEach(e => share.set(e.target, e.isIntersecting ? e.intersectionRatio : 0)); sync(); }, { threshold: [0, .16, .4, .6, .9] });
      const near = new IntersectionObserver(list => { if (list.some(e => e.isIntersecting)) { near.disconnect(); calm.touched.then(() => { boxes.forEach(box => { box.querySelector('img').loading = 'eager'; }); load(); }); } }, { rootMargin: '200% 0px' });
      boxes.forEach(box => {
        seen.observe(box); near.observe(box);
        // On the project page only: on the main page a click moves the slider or opens the project
        if (tap && box.closest('.project-page')) { box.style.cursor = 'pointer'; box.addEventListener('click', () => { if (frame && skip < .02) skip = tap(time); }); }
      });
      calm.early(load);
      document.addEventListener('visibilitychange', sync);
      addEventListener('folio:slide-loop', carry); // the slider just swapped a copy for the real slide (main.js)
      (window.folioLive3dTest = window.folioLive3dTest || {})[name] = (t, p, w, h) => load().then(() => { canvas.width = w; canvas.height = h; draw(t, { x: 0, y: 0, ...p }, w, h); return canvas; }); // for checks
    };
    // After the carousels have made their copies of the slides
    const ready = () => requestAnimationFrame(start);
    if (document.readyState === 'complete') ready(); else addEventListener('load', ready);
  };
})();
