// Keeps scrolling smooth while the live 3D pieces get ready (live3d.js, gradients.js, flora.js).
// The heavy parts are building shaders, unpacking pictures and the very first drawing: each can hold the whole page
// for a moment. Here they are cut into small steps, and a step only runs while nobody scrolls. The stills show meanwhile.
(() => {
  if (window.folioCalm) return;
  const QUIET = 160; // milliseconds without scrolling before a step may run
  const proto = window.WebGL2RenderingContext?.prototype, pause = ms => new Promise(done => setTimeout(done, ms));
  let at = -1e4, hand = -1e4, speed = 0, light = false, step = 0;
  const seen = new WeakMap(), touch = () => { hand = performance.now(); };
  addEventListener('scroll', e => {
    const el = e.target === document ? document.scrollingElement : e.target, now = performance.now(), y = el.scrollTop, was = seen.get(el);
    seen.set(el, { y, now });
    if (!was) { at = now; return; }
    if (y === was.y) return; // sideways only
    speed = Math.abs(y - was.y) / Math.max(4, now - was.now); at = now;
  }, { capture: true, passive: true });
  ['touchstart', 'touchmove', 'pointerdown'].forEach(name => addEventListener(name, touch, { capture: true, passive: true }));

  // How long until a step may run. Very slow scrolling is fine too, and a bit faster when the last step cost next to nothing (a second visit). Otherwise one step now and then finds that out
  const rest = () => { const now = performance.now(); return document.hidden ? 400 : Math.max(QUIET - (now - hand), speed < (light || now - step > 700 ? 1.5 : .3) ? 0 : QUIET - (now - at)); };
  const queue = []; let busy = false;
  const idle = run => window.requestIdleCallback ? requestIdleCallback(run, { timeout: 200 }) : setTimeout(run, 1);
  const wait = () => {
    const left = rest(); if (left > 0) setTimeout(wait, left + 10); else idle(work);
  };
  const work = async () => {
    if (rest() > 0) return wait();
    step = performance.now();
    const next = Math.max(0, queue.findIndex(q => q.urgent && q.urgent())), { job, done, fail } = queue.splice(next, 1)[0];
    try { done(await job()); } catch (e) { fail(e); }
    // Lets the page draw between two steps. Whoever waits for the result can line up the next step first
    await pause(queue.length ? 8 : 0);
    if (queue.length) wait(); else busy = false;
  };
  // Runs job() in a calm moment, gives its result. urgent(): true when the piece is on screen, it then goes before the others
  const calm = window.folioCalm = (job, urgent) => new Promise((done, fail) => { queue.push({ job, urgent, done, fail }); if (!busy) { busy = true; wait(); } });

  // The pieces hold still while someone scrolls past, so the scrolling gets the whole graphics card, and go on as it slows down. On computers at any
  // normal pace: several pieces drawing along took it from 60 to about 45 pictures a second. Phones lean the pieces with the scroll, so only when racing (about two and a half screens a second)
  const touchOnly = matchMedia('(hover: none)');
  calm.fast = () => performance.now() - at < 100 && speed > (touchOnly.matches ? innerHeight / 400 : .3);

  // Builds a program in the background and asks for the answer only when it is there. Asking earlier stops the page
  calm.program = async (gl, vs, fs, names, urgent) => {
    const p = gl.createProgram(), ext = gl.getExtension('KHR_parallel_shader_compile');
    await calm(() => {
      [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([type, code]) => { const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); gl.attachShader(p, s); });
      names.forEach((name, i) => gl.bindAttribLocation(p, i, name)); gl.linkProgram(p);
    }, urgent);
    if (ext) while (!gl.isContextLost() && !gl.getProgramParameter(p, ext.COMPLETION_STATUS_KHR)) await pause(30);
    return calm(() => {
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { gl.getAttachedShaders(p).forEach(s => { const e = gl.getShaderInfoLog(s); if (e) console.error(e); }); throw new Error(gl.getProgramInfoLog(p) || 'webgl program'); }
      const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const x = gl.getActiveUniform(p, i); u[x.name.replace('[0]', '')] = gl.getUniformLocation(p, x.name); }
      return { p, u };
    }, urgent);
  };

  // Goes through a list in slices of a few milliseconds
  calm.each = async (list, run, urgent) => {
    const out = [];
    while (out.length < list.length) await calm(() => { const from = performance.now(); do out.push(run(list[out.length], out.length)); while (out.length < list.length && performance.now() - from < 6); }, urgent);
    return out;
  };

  // The first time a shader draws, the graphics card builds it once more, and nothing else moves meanwhile. warm() calls draw()
  // a few times at a tiny size and lets one new shader through each time. draw() gives null while it isn't ready yet
  const known = new WeakMap(), names = new WeakMap(); let count = 0;
  const id = thing => { if (!thing) return 0; if (!names.has(thing)) names.set(thing, ++count); return names.get(thing); };
  calm.warm = async (gl, draw, urgent) => {
    if (!known.has(gl)) known.set(gl, new Set());
    const made = known.get(gl), draws = ['drawElements', 'drawArrays', 'drawElementsInstanced'];
    const step = () => {
      let program = 0, frame = 0, blend = 0, room = 1, left = false;
      gl.useProgram = p => { program = id(p); proto.useProgram.call(gl, p); };
      gl.bindFramebuffer = (to, f) => { if (to !== gl.READ_FRAMEBUFFER) frame = id(f); proto.bindFramebuffer.call(gl, to, f); };
      gl.enable = x => { if (x === gl.BLEND) blend = 1; proto.enable.call(gl, x); };
      gl.disable = x => { if (x === gl.BLEND) blend = 0; proto.disable.call(gl, x); };
      draws.forEach(name => { gl[name] = (...a) => { const key = program + ' ' + frame + ' ' + blend; if (!made.has(key)) { if (!room) { left = true; return; } room--; made.add(key); } proto[name].apply(gl, a); }; });
      let drawn; try { drawn = draw(); } finally { ['useProgram', 'bindFramebuffer', 'enable', 'disable', ...draws].forEach(name => { delete gl[name]; }); }
      return drawn === null || left;
    };
    for (let i = 0; i < 400 && !gl.isContextLost(); i++) {
      let was = 0, worst = 0, on = true; const watch = now => { if (was) worst = Math.max(worst, now - was); was = now; if (on) requestAnimationFrame(watch); }; // did the page skip a picture?
      const more = await calm(() => { requestAnimationFrame(watch); was = performance.now(); return step(); }, urgent), sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush();
      for (let k = 0; sync && k < 150; k++) { await pause(6); if (gl.isContextLost() || gl.getSyncParameter(sync, gl.SYNC_STATUS) === gl.SIGNALED) break; } // the graphics card has finished this step
      gl.deleteSync(sync); on = false; light = worst < 30;
      if (!more) return true;
      if (!urgent?.()) await pause(60);
    }
    return !gl.isContextLost();
  };

  // Resolves when someone first moves, scrolls or taps (main.js)
  calm.touched = window.folioTouched || Promise.resolve();
  // On computers the pieces get ready as soon as someone starts to use the page, before anyone reaches them. Phones wait until one is near
  calm.early = start => { if (matchMedia('(max-width: 768px), (hover: none)').matches || navigator.connection?.saveData) return; calm.touched.then(() => setTimeout(() => calm(() => { start(); }), 600)); };
  // A picture, unpacked off the main thread where the browser can
  calm.picture = async src => {
    if (window.createImageBitmap) try { const r = await fetch(src); if (r.ok) return await createImageBitmap(await r.blob()); } catch { /* the old way below */ }
    const image = new Image(); image.src = src; await image.decode(); return image;
  };
})();
