// Quick overview of the Hydration UI: nine scenes in one round, made of the real layers from Figma. What you see on screen starts every change of scene.
// Made by HydrationProjects/portfolio-hydration-reel (build.py puts the places of the layers in). Runs only while the slide is in front. With reduced motion it stands still.
(() => {
  const PIECES = {'d-card': [0, 0, 875, 1269], 'd-line': [41.5, 313, 798, 264], 'f-area': [1797.9, 858.0, 665.6, 347.1], 'f-bar': [241.3, 139.1, 1267.5, 689.0], 'f-bars': [327.6, 247.0, 1159.6, 448.5], 'f-flow': [1532.2, 139.1, 691.6, 689.0], 'f-lines': [345.8, 1027.0, 1846.0, 280.8], 'f-sank': [1691.3, 249.6, 410.8, 546.0], 'f-title': [234.0, 93.6, 260.0, 31.2], 'f-trade': [234.0, 873.6, 1994.2, 551.2], 'f-tvl': [1709.5, 635.7, 777.9, 690.3], 'l-av': [205.4, 1277.1, 1397.0, 185.4], 'l-dh': [205.4, 858.0, 1397.0, 80.6], 'l-form': [1636.3, 172.6, 758.2, 1229.8], 'l-ph': [205.4, 174.2, 1397.0, 214.5], 'l-r1': [219.4, 469.2, 1368.4, 91.3], 'l-r2': [219.4, 567.1, 1368.4, 91.3], 'l-r3': [219.4, 664.8, 1368.4, 91.3], 'l-r4': [219.4, 762.6, 1368.4, 91.3], 'l-r5': [219.4, 940.2, 1368.4, 91.3], 'l-r6': [219.4, 1037.9, 1368.4, 91.3], 'l-r7': [219.4, 1135.7, 1368.4, 91.3], 'l-sub': [275.6, 123.5, 390.0, 23.4], 'l-yh': [205.4, 389.4, 1397.0, 78.0], 'p-page': [0, 0, 2600, 1462.5], 'ph-loops': [0, 0, 569.9, 1190.3], 'ph-pool': [0, 0, 569.9, 1190.3], 'ph-position': [0, 0, 569.9, 1190.3], 'ph-strategies': [0, 0, 569.9, 1190.3], 'ph-trade': [0, 0, 569.9, 1190.3], 's-curve': [728.0, 334.1, 449.8, 222.3], 's-gauge': [182.0, 894.4, 1066.0, 566.8], 's-mob': [2056.6, 332.8, 390.0, 1128.4], 's-ref': [1287.8, 777.9, 706.4, 612.6], 's-refh': [1280.5, 702.0, 722.8, 62.4], 's-rew': [182.0, 182.0, 1066.0, 695.5], 's-stake': [1280.5, 180.7, 722.8, 486.2], 's-title': [182.0, 114.4, 377.0, 46.8], 't-c1': [126.0, 448.4, 421.2, 473.9], 't-c2': [571.5, 448.4, 421.2, 473.9], 't-c3': [1017.1, 448.4, 421.2, 473.9], 't-c4': [1462.6, 448.4, 421.2, 473.9], 't-head': [117.0, 117.0, 572.0, 145.6], 't-icon': [151.6, 468.3, 87.1, 87.1], 'w-asset': [1729.0, 616.2, 572.0, 846.3], 'w-bal': [283.4, 397.8, 949.0, 444.6], 'w-banner': [301.6, 244.4, 1398.8, 143.0], 'w-chart': [335.4, 535.6, 592.8, 205.4], 'w-empty': [1736.8, 119.6, 561.6, 496.6], 'w-filter': [301.6, 842.4, 1393.6, 62.4], 'w-head': [301.6, 915.2, 1393.6, 95.5], 'w-nav': [288.6, 161.2, 1406.6, 72.8], 'w-r1': [309.9, 1010.6, 1377.5, 84.5], 'w-r2': [309.9, 1095.1, 1377.5, 325.0], 'w-r3': [309.9, 1420.1, 1377.5, 42.4], 'w-rew': [1222.0, 400.4, 475.8, 418.6]}, BARS = [[256.15, 391.77, 22.69], [285.77, 307.92, 22.69], [315.0, 298.69, 23.08], [344.62, 387.54, 23.08], [374.62, 250.62, 22.31], [403.85, 304.85, 23.08], [433.46, 384.46, 23.08], [463.08, 346.0, 23.08], [492.69, 334.08, 22.69], [521.92, 379.85, 23.08], [551.92, 430.23, 22.69], [581.15, 338.31, 23.46], [611.15, 372.15, 22.69], [640.38, 300.23, 23.08], [670.0, 358.31, 23.08], [699.62, 383.31, 23.08], [729.23, 333.69, 22.69], [758.46, 304.85, 23.08], [788.08, 348.31, 23.08], [818.08, 337.92, 22.69], [847.31, 425.23, 23.08], [877.31, 306.0, 22.69], [906.54, 305.23, 23.08], [936.15, 416.38, 22.69], [965.77, 420.62, 22.69], [995.38, 275.62, 22.69], [1024.62, 320.23, 23.46], [1054.62, 411.0, 22.69], [1084.23, 369.46, 22.69], [1113.46, 277.54, 23.08]];
  let ext = 'webp'; const tiny = new Image(); tiny.src = 'data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUEAAADrbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAAAAAAAOcGl0bQAAAAAAAQAAAB5pbG9jAAAAAEQAAAEAAQAAAAEAAAETAAAAGwAAAChpaW5mAAAAAAABAAAAGmluZmUCAAAAAAEAAGF2MDFDb2xvcgAAAABqaXBycAAAAEtpcGNvAAAAFGlzcGUAAAAAAAAAAgAAAAIAAAAQcGl4aQAAAAADCAgIAAAADGF2MUOBIAAAAAAAE2NvbHJuY2x4AAEADQAGgAAAABdpcG1hAAAAAAAAAAEAAQQBAoMEAAAAI21kYXQSAAoEOAA2CTIREsACCCCEAABo0wiMHFOC3fA=';
  const known = tiny.decode().then(() => { ext = 'avif'; }, () => {});

  const H = 1462, clamp = x => x < 0 ? 0 : x > 1 ? 1 : x, mix = (a, b, v) => a + (b - a) * v;
  const bezier = (a, b, c, d) => x => { if (x <= 0 || x >= 1) return clamp(x); let u = x; for (let i = 0; i < 8; i++) { const v = 1 - u, f = 3 * v * v * u * a + 3 * v * u * u * c + u ** 3 - x, g = 3 * v * v * a + 6 * v * u * (c - a) + 3 * u * u * (1 - c); if (Math.abs(f) < 1e-4) break; u = clamp(u - f / (g || 1)); } const v = 1 - u; return 3 * v * v * u * b + 3 * v * u * u * d + u ** 3; };
  const io = bezier(.72, 0, .18, 1), soft = bezier(.35, 0, .25, 1), out = bezier(.16, 1, .3, 1);
  const k = (t, a, b, ease = io) => ease(clamp((t - a) / (b - a))); // 0 before second a, 1 after second b
  const set = (el, name, value) => { const old = el.now || (el.now = {}); if (old[name] !== value) el.style[name] = old[name] = value; };
  const n = x => x.toFixed(2);
  const move = (el, x, y, o = 1, s = 1, r = 0) => { set(el, 'transform', `translate(${n(x)}px,${n(y)}px)${s !== 1 ? ` scale(${s.toFixed(4)})` : ''}${r ? ` rotate(${n(r)}deg)` : ''}`); set(el, 'opacity', o.toFixed(3)); };
  const box = (x, y, w, h, more = '') => `left:${x}px;top:${y}px;width:${w}px;height:${h}px;${more}`;
  const spaced = x => String(Math.round(x)).replace(/\B(?=(\d{3})+$)/g, ' ');

  // A camera over a page: [second, x, y, zoom] …, x and y end up in the middle of the slide
  const camera = (S, keys, t) => { let i = 1; while (i < keys.length - 1 && t > keys[i][0]) i++; const [a, x, y, z] = keys[i - 1], [b, u, v, w] = keys[i] || keys[i - 1], e = b > a ? k(t, a, b) : 1, q = mix(z, w, e), tx = mix(S.w / 2 - x * z, S.w / 2 - u * w, e), ty = mix(H / 2 - y * z, H / 2 - v * w, e); return { z: q, x: tx, y: ty, at: (px, py) => [tx + px * q, ty + py * q], rect: (px, py, pw, ph) => [tx + px * q, ty + py * q, pw * q, ph * q] }; };
  const look = (el, c) => set(el, 'transform', `translate(${n(c.x)}px,${n(c.y)}px) scale(${c.z.toFixed(4)})`);
  const between = (a, b, v) => a.map((x, i) => mix(x, b[i], v));
  const hole = (S, [x, y, w, h], r) => `inset(${n(y)}px ${n(S.w - x - w)}px ${n(H - y - h)}px ${n(x)}px round ${n(Math.max(0, r))}px)`;
  const V = 1.3; // the slides were measured 2000 wide, the stage is 2600

  // Seconds at which each scene starts
  const AT = { wallet: 0, phones: 2.3, loops: 4.3, position: 7.9, fees: 9.7, staking: 12.2, pools: 14.45, landing: 16.85 }, ROUND = 20.57, STILL = 2.3, SEEN = 2.1; // SEEN: where it starts when its still picture (the whole wallet) is already in view, so nothing jumps
  // Pace. Slow: the changes take a little longer and every screen rests a moment before the next one (at these seconds)
  const PACES = { normal: [1.12, 0], slow: [1, .3] }, RESTS = [2.2, 3.15, 4.2, 5.66, 6.85, 9.6, 10.95, 12.15, 13.45, 15.7, 16.75, 17.95, 19.05, 19.87];

  const SCENES = [
    // 1. Wallet. Starts close on the net worth, then the camera pulls back and the page builds itself
    {
      name: 'wallet', from: -.75, to: 3.4, html: p => `<div class="cam">${['w-bal', 'w-chart', 'w-nav', 'w-banner', 'w-rew', 'w-filter', 'w-head', 'w-r3', 'w-r2', 'w-r1', 'w-asset', 'w-empty'].map(p).join('')}<span class="serif" data-n="sum" style="left:336.6px;top:500.5px;font-size:27.53px;line-height:30px"></span></div>`,
      draw(t, e, S) {
        const c = camera(S, S.sq ? [[.9, 762, 622, 1.52], [2.05, 1002, 735, 1.02]] : [[.9, 770, 632, 2.15], [2.05, 1300, 731, 1]], t), d = 1 + .05 * (1 - clamp((t + .75) / 1.65)); c.x = mix(S.w / 2, c.x, d); c.y = mix(H / 2, c.y, d); c.z *= d; look(e.cam, c);
        set(e['w-chart'], 'clipPath', `inset(0 ${n(100 - 100 * k(t, .02, 1.05, soft))}% 0 0)`);
        const sum = `$ ${spaced(10301874 * k(t, .02, 1.05, soft))}`; if (e.sum.textContent !== sum) e.sum.textContent = sum;
        [['w-nav', 0, -70, 1.05], ['w-banner', 0, -90, 1], ['w-rew', 160, 0, 1.02], ['w-filter', 0, 110, 1.08], ['w-head', 0, 150, 1.14], ['w-r1', 0, 190, 1.2], ['w-r2', 0, 230, 1.28], ['w-r3', 0, 260, 1.36], ['w-empty', 260, 0, 1.1], ['w-asset', 160, 260, 1.2]].forEach(([name, x, y, a]) => { const v = k(t, a, a + .95, out); move(e[name], x * (1 - v), y * (1 - v), clamp(v * 1.6)); });
      }
    },
    // 2. Phones. A card opens from above, grows until it fills the slide, and two more phones come in
    {
      name: 'phones', from: 0, to: 3, html: p => `<div class="fill sky"></div>${['ph-pool', 'ph-strategies', 'ph-trade'].map(p).join('')}<i class="tap" data-n="tap"></i>`,
      draw(t, e, S) {
        const small = S.sq ? [590, 84, 790, 1294] : [1478, 92, 950, 1278], grow = k(t, .98, 1.72), r = between(small, [0, 0, S.w, H], grow), open = k(t, 0, .8, out);
        set(e.root, 'clipPath', hole(S, [r[0], r[1], r[2], r[3] * open], 44 * (1 - grow)));
        const x = r[0] + r[2] / 2, y = r[1] + r[3] / 2, z = mix(1.02, 1.12, grow), put = (el, cx, cy, s) => move(el, cx - 285 * s, cy - 595 * s, 1, s), press = k(t, 1.92, 2.02, soft) * (1 - k(t, 2.04, 2.2, soft));
        put(e['ph-trade'], x, y + 220 * (1 - k(t, .02, 1.05, out)), z);
        const far = S.sq ? 650 : 715; put(e['ph-pool'], x - far, y + 60 + 1400 * (1 - k(t, 1.15, 2.0, out)), 1); put(e['ph-strategies'], x + far, y + 60 + 1400 * (1 - k(t, 1.25, 2.1, out)), 1);
        move(e.tap, S.w / 2 + 90 * (1 - k(t, 1.5, 1.9, out)), y + 121 * z + 260 * (1 - k(t, 1.5, 1.9, out)), k(t, 1.5, 1.7, soft), 1 - .22 * press);
      }
    },
    // 3 and 4. Strategies, dealt like cards, out of the ripple of the Swap button. The first card then grows into its own page: Looper
    {
      name: 'loops', from: 0, to: 4.5, html: p => `<div class="fill pink"></div><div class="inner" data-n="inner"><div class="cam">${p('t-head')}${['t-c4', 't-c3', 't-c2'].map(p).join('')}<div class="card" data-n="panel"></div>${p('t-c1')}${p('t-icon')}<span class="serif" data-n="name" style="left:0;top:0;font-size:33.9px;line-height:40px;transform-origin:0 0">Looper</span>
        ${['l-sub', 'l-av', 'l-ph', 'l-yh', 'l-dh', 'l-r1', 'l-r2', 'l-r3', 'l-r4', 'l-r5', 'l-r6', 'l-r7'].map(p).join('')}<div class="group" data-n="form">${p('l-form')}<i class="rail" style="${box(1285.4 * V, 434.8 * V, 530.6 * V, 8.4 * V)}"></i><i class="rail on" data-n="rail" style="${box(1285.4 * V, 434.8 * V, 530.6 * V, 8.4 * V)}"></i><i class="knob" data-n="knob" style="${box(1285.4 * V - 14.5, 439 * V - 14.5, 29, 29)}"></i><span class="sans" data-n="times" style="right:${2600 - 1816 * V}px;top:${405.6 * V - 15}px;font-size:23.4px;line-height:30px"></span><i class="press" data-n="press" style="${box(1284.6 * V, 845.8 * V, 531.4 * V, 65.6 * V)}"></i></div></div></div>`,
      views: S => S.sq ? [[2.5, 904, 731, 1], [3.15, 2015, 788, 1.14]] : [[2.5, 1300, 731, 1], [3.2, 1800, 768, 1.42]],
      draw(t, e, S) {
        const px = S.w / 2, py = H / 2 + 121 * 1.12, far = Math.hypot(px, py) + 20, ring = (el, v) => set(el, 'clipPath', v >= 1 ? 'none' : `circle(${n(far * v)}px at ${px}px ${n(py)}px)`);
        ring(e.root, k(t, 0, .82, bezier(.6, 0, .3, 1))); ring(e.inner, k(t, .17, 1.02, bezier(.6, 0, .3, 1)));
        const c = camera(S, this.views(S), t), m = t - 1.45, first = this.views(S)[0], home = (x, y) => [x + first[1] - S.w / 2, y + first[2] - H / 2]; look(e.cam, c);
        // dealt: from a pile in the middle to a row (two by two on phones)
        const z = S.sq ? 1.34 : 1.42, w = 421.2 * z, h = 473.9 * z, gap = 28, place = i => S.sq ? home((S.w - 2 * w - gap) / 2 + (i % 2) * (w + gap), (H - 2 * h - gap) / 2 + (i >> 1) * (h + gap)) : home((S.w - 4 * w - 3 * gap) / 2 + i * (w + gap), 518), pile = home((S.w - w) / 2, (H - h) / 2 + 40), leave = k(m, 0, .5, soft);
        let one; [0, 1, 2, 3].forEach(i => {
          const a = place(i), v = k(t, .62 + i * .06, 1.4 + i * .06, out), up = k(t, .3, 1, out), x = mix(pile[0], a[0], v), y = mix(pile[1], a[1], v) + 1300 * (1 - up), r = [-11, -4, 4, 10][i] * (1 - v); if (!i) one = [x, y];
          i ? move(e['t-c' + (i + 1)], x + leave * 90, y + leave * 40 * i, 1 - leave, z, r) : move(e['t-c1'], x, y, 1 - k(m, .02, .25, soft), z, r); if (!i) e.turn = r;
        });
        const top = k(t, .8, 1.5, out); move(e['t-head'], ...home(S.sq ? -2000 : (S.w - 4 * w - 3 * gap) / 2 - 8, 262 - 60 * (1 - top)), top * (1 - leave), 1.42);
        // grows into the page
        const g = k(m, 0, .72), card = [...place(0), w, h], page = [158 * V, 133.8 * V, 1074.6 * V, 820 * V], q = between(card, page, g);
        set(e.panel, 'visibility', m > 0 ? 'inherit' : 'hidden'); if (m > 0) { set(e.panel, 'width', n(q[2]) + 'px'); set(e.panel, 'height', n(q[3]) + 'px'); set(e.panel, 'borderRadius', n(mix(21 * z, 26, g)) + 'px'); move(e.panel, q[0], q[1]); }
        const turn = (dx, dy) => { const a = e.turn * Math.PI / 180, x = dx - w / 2, y = dy - h / 2; return [one[0] + w / 2 + x * Math.cos(a) - y * Math.sin(a), one[1] + h / 2 + x * Math.sin(a) + y * Math.cos(a)]; };
        const icon = turn((19.7 + 33.5) * V * z, (15.3 + 33.5) * V * z), i2 = [(160.2 + 20.8) * V, (69 + 20.8) * V], iz = mix(z, 41.6 / 67, g); move(e['t-icon'], mix(icon[0], i2[0], g) - 43.55 * iz, mix(icon[1], i2[1], g) - 43.55 * iz, 1, iz, e.turn);
        const word = turn(19.7 * V * z, 229.6 * V * z), wz = mix(.806 * z, 1, g); move(e.name, mix(word[0], 212.6 * V, g), mix(word[1], 64.9 * V, g), 1, wz, e.turn);
        const show = (name, a, y, x = 0) => { const v = k(m, a, a + .6, out); move(e[name], x * (1 - v), y * (1 - v), clamp(v * 1.5)); };
        show('l-sub', .68, 14); show('l-ph', .52, 40); show('l-yh', .56, 50); ['l-r1', 'l-r2', 'l-r3', 'l-r4'].forEach((name, i) => show(name, .59 + i * .05, 70)); show('l-dh', .78, 60); ['l-r5', 'l-r6', 'l-r7'].forEach((name, i) => show(name, .82 + i * .05, 70)); show('l-av', .66, 160); show('form', .32, 0, 420);
        // leverage
        const lev = mix(1.1, 3, k(m, 1.3, 2, soft)), go = (lev - 1.1) * 136 * V; set(e.knob, 'transform', `translateX(${n(go)}px)`); set(e.rail, 'clipPath', `inset(0 ${n(530.6 * V - go)}px 0 0 round 6px)`); const times = lev.toFixed(1) + '×'; if (e.times.textContent !== times) e.times.textContent = times;
        set(e.press, 'opacity', (.16 * k(m, 2.28, 2.36, soft)).toFixed(3));
        // pointer: card, slider, button
        const A = c.at(place(0)[0] + w * .62, place(0)[1] + h * .55), B = c.at(1285.4 * V + go + 4, 439 * V + 6), C = c.at(1560 * V, 882 * V), a = k(t, .95, 1.38, out), b = k(m, .7, 1.25), d = k(m, 2.02, 2.28), start = [A[0] + 260, A[1] + 420];
        const at = between(between(between(start, A, a), B, b), C, d), down = (x, y) => k(m, x, x + .07, soft) * (1 - k(m, y, y + .1, soft)); return { x: at[0], y: at[1], o: k(t, .95, 1.1, soft) * (1 - k(m, 2.5, 2.6, soft)), press: Math.max(down(-.08, .02), down(1.2, 1.98), down(2.27, 2.37)) };
      }
    },
    // 5. Position. The green button becomes the background
    {
      name: 'position', from: 0, to: 2.9, html: p => `<div class="fill green"></div><div class="fill mint" data-n="mint"></div><span class="sans" data-n="word" style="left:0;top:0;width:400px;margin:-20px -200px;text-align:center;transform-origin:200px 20px;font-size:23.6px;line-height:40px;color:#0c0b10">Open long</span>${p('ph-position')}${p('ph-loops')}<div class="group" data-n="card">${p('d-card')}${p('d-line')}</div>`,
      draw(t, e, S) {
        const L = SCENES[2], c = camera(S, L.views(S), 9), b = c.rect(1284.6 * V, 845.8 * V, 531.4 * V, 65.6 * V), v = k(t, 0, .72), r = between(b, [0, 0, S.w, H], v);
        set(e.root, 'clipPath', hole(S, r, Math.min(r[3] / 2, mix(b[3] / 2, 0, k(t, .3, .72))))); set(e.mint, 'opacity', k(t, .34, .95, soft).toFixed(3)); move(e.word, r[0] + r[2] / 2, r[1] + r[3] / 2, 1 - k(t, .02, .2, soft), c.z);
        const z = 1.07, up = k(t, .4, 1.25, out); move(e.card, S.w / 2 - 437.5 * z, H / 2 - 634.5 * z + 1450 * (1 - up), 1, z);
        const far = S.sq ? 800 : 860; [['ph-position', -1, .52], ['ph-loops', 1, .6]].forEach(([name, side, a]) => { const q = k(t, a, a + .85, out); move(e[name], S.w / 2 + side * far - 285 * 1.06, H / 2 - 595 * 1.06 + 120 + 1450 * (1 - q), 1, 1.06); });
        set(e['d-line'], 'clipPath', `inset(0 ${n(100 - 100 * k(t, .85, 1.7, soft))}% 0 0)`);
      }
    },
    // 6. Fees and revenue. Chart bars grow up over the slide, then the page's own bars do the same
    {
      name: 'fees', from: 0, to: 3.5, html: (p, S) => `<div class="cols">${['', 'paper'].map(look => Array.from({ length: S.sq ? 9 : 16 }, (_, i, N = S.sq ? 9 : 16) => `<i class="${look}" style="left:${n(i * S.w / N - (look ? 2 : 0))}px;width:${n(S.w / N + (look ? 4 : .5))}px"></i>`).join('')).join('')}</div><div class="cam">${p('f-title')}<div class="group" data-n="chart">${p('f-bar')}${BARS.map(([x, y, w]) => `<i class="bar" style="${box(x * V, y * V, w * V, (534.2 - y) * V)}"><img data-src="f-bars" alt="" style="${box((252 - x) * V, (190 - y) * V, 892 * V, 345 * V)}"></i>`).join('')}</div>${p('f-trade')}${p('f-lines')}<div class="group" data-n="flow">${p('f-flow')}${p('f-sank')}</div><div class="group" data-n="tvl"><i class="lift" style="${box(1315 * V, 489 * V, 598.4 * V, 531 * V)}"></i>${p('f-tvl')}${p('f-area')}</div></div>`,
      draw(t, e, S) {
        const away = k(t, 2.5, 3.35); set(e.root, 'transform', away ? `translateY(${n(-H * away)}px)` : 'none'); set(e.root, 'background', t > 1.15 ? 'var(--paper)' : 'none');
        e.cols.forEach((el, i) => { const N = e.cols.length / 2, j = i % N, late = .016 * j + .17 * Math.abs(Math.sin(j * 2.4 + 1)), a = i >= N ? .2 + late : late; set(el, 'transform', `scaleY(${k(t, a, a + .62).toFixed(4)})`); set(el, 'visibility', t > 1.15 ? 'hidden' : 'inherit'); });
        look(e.cam, camera(S, S.sq ? [[1.52, 875, 782, 1.13], [2.2, 2016, 735, 1.2]] : [[1.5, 876, 478, 1.7], [2.2, 1300, 731, 1]], t));
        const show = (name, a, x, y) => { const v = k(t, a, a + .8, out); move(e[name], x * (1 - v), y * (1 - v), clamp(v * 1.6)); return v; };
        show('chart', .84, 0, 200); show('f-title', .88, 0, 170); e.bars.forEach((el, i) => set(el, 'transform', `scaleY(${k(t, .96 + i * .013, 1.54 + i * .013, out).toFixed(4)})`));
        show('flow', S.sq ? 1.2 : 1.4, 240, 0); const low = S.sq ? .92 : 1.5; show('f-trade', low, 0, 260); show('f-lines', low, 0, 260); set(e['f-sank'], 'clipPath', `inset(0 ${n(100 - 100 * k(t, 1.6, 2.35, soft))}% 0 0)`); set(e['f-lines'], 'clipPath', `inset(0 ${n(100 - 100 * k(t, low + .13, low + .93, soft))}% 0 0)`);
        const open = k(t, 1.65, 2.25); set(e.tvl, 'clipPath', `inset(${n(mix(635 + 345, 600, open))}px 40px ${n(mix(H - 635 - 345, 60, open))}px 1630px)`); set(e.tvl, 'opacity', open > .002 ? '1' : '0'); set(e['f-area'], 'clipPath', `inset(0 ${n(100 - 100 * k(t, 1.85, 2.55, soft))}% 0 0)`);
      }
    },
    // 7. Staking. The page is pushed up from below, the gauge fills
    {
      name: 'staking', from: 0, to: 3.1, html: p => `<div class="cam">${['s-title', 's-rew', 's-curve', 's-gauge', 's-stake', 's-refh', 's-ref', 's-mob'].map(p).join('')}<svg data-n="dial" viewBox="0 0 600 340" style="${box(543 * V - 300, 918.4 * V - 300, 600, 340)}"><path data-n="arc" d="M${300 - 163.4 * V} 300A${163.4 * V} ${163.4 * V} 0 0 1 ${300 + 163.4 * V} 300" fill="none" stroke="#53a4f3" stroke-width="${46 * V}" stroke-linecap="round" pathLength="100"/></svg><span class="serif" data-n="pct" style="left:${541 * V - 150}px;width:300px;text-align:center;top:${892 * V - 33}px;font-size:57.4px;line-height:66px"></span><i class="press" data-n="press" style="${box(1361.6 * V, 993.4 * V, 151.6 * V, 50.6 * V)}"></i></div>`,
      views: S => S.sq ? [[1.3, 714, 742, 1.3], [1.95, 1641, 1046, 1.72]] : [[1.3, 1300, 731, 1], [2, 1650, 962, 1.46]],
      draw(t, e, S) {
        const v = k(t, 0, .85); set(e.root, 'transform', v < 1 ? `translateY(${n(H * (1 - v))}px)` : 'none'); const c = camera(S, this.views(S), t); look(e.cam, c);
        [['s-title', .05], ['s-rew', .1], ['s-curve', .1], ['s-gauge', .2], ['dial', .2], ['pct', .2], ['s-stake', .16], ['s-refh', .24], ['s-ref', .28], ['s-mob', .34]].forEach(([name, a]) => move(e[name], 0, 260 * (1 - k(t, a, a + 1, out))));
        const fill = k(t, .5, 1.5, soft); set(e.arc, 'strokeDasharray', `${n(59.6 * fill)} 200`); set(e.arc, 'opacity', fill > .004 ? '1' : '0'); const pct = (55.5 * fill).toFixed(1) + '%'; if (e.pct.textContent !== pct) e.pct.textContent = pct;
        set(e['s-curve'], 'clipPath', `inset(0 ${n(100 - 100 * k(t, .55, 1.35, soft))}% 0 0)`); set(e.press, 'opacity', (.16 * k(t, 2.16, 2.24, soft)).toFixed(3));
        const B = c.at(1446 * V, 1023 * V), a = k(t, 1.35, 2.12, out), p = k(t, 2.14, 2.22, soft) * (1 - k(t, 2.24, 2.34, soft)); return { x: B[0] + 520 * (1 - a), y: B[1] + 300 * (1 - a), o: k(t, 1.35, 1.5, soft) * (1 - k(t, 2.36, 2.5, soft)), press: p };
      }
    },
    // 8. Pools. The vote card grows into the other theme, then a line sweeps the page back to this one
    {
      name: 'pools', from: 0, to: 3.5, html: () => { const strips = [[0, 0, 1835, 470], [0, 470, 1835, 69], ...Array.from({ length: 8 }, (_, i) => [0, 539 + 115.8 * i, 1835, 116.4]), [1835, 0, 765, 1462]]; return `<div class="fill plum"></div><img data-n="vote" data-src="s-ref" alt="" style="${box(0, 0, 706.4, 612.6)}"><div class="fill other" data-n="other"></div><div class="cam">${strips.map(([x, y, w, h]) => `<i class="strip" style="${box(x, y, w, h)}"><img data-other="p-page" alt="" style="${box(-x, -y, 2600, 1462.5)}"></i>`).join('')}</div><div class="inner" data-n="mine"><div class="fill paper"></div><div class="cam two">${'<img data-src="p-page" alt="" style="' + box(0, 0, 2600, 1462.5) + '">'}</div></div><div data-n="line" class="line"><b><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 7l-5 5 5 5M15 7l5 5-5 5"/></svg></b></div>`; },
      draw(t, e, S) {
        const G = SCENES[5], b = camera(S, G.views(S), 9).rect(990.6 * V, 598.4 * V, 543.4 * V, 471.2 * V), v = k(t, 0, .78), r = between(b, [0, 0, S.w, H], v); set(e.root, 'clipPath', hole(S, r, mix(26 * b[2] / 706.4, 0, v))); move(e.vote, r[0] + (r[2] - b[2]) / 2, r[1] + (r[3] - b[3]) / 2, 1 - k(t, .06, .34, soft), b[2] / 706.4);
        set(e.other, 'opacity', k(t, .36, .9, soft).toFixed(3)); const c = camera(S, S.sq ? [[0, 1040, 745, .945], [2.9, 1040, 745, .945]] : [[0, 1310, 826, 1.17], [2.9, 1350, 826, 1.17]], t); look(e.cam, c); look(e.cam2, c);
        e.strips.forEach((el, i) => { const a = .42 + Math.min(i, 9) * .045 + (i === 10 ? -.2 : 0), q = k(t, a, a + .75, out); move(el, i === 10 ? 200 * (1 - q) : 0, i === 10 ? 0 : 130 * (1 - q), q); });
        const s = k(t, 1.3, 2.2), x = S.w * s; set(e.mine, 'clipPath', `inset(0 ${n(S.w - x)}px 0 0)`); move(e.line, x, 0, k(t, 1.2, 1.35, soft) * (1 - k(t, 2.12, 2.2, soft)));
      }
    },
    // 9. Landing page. A line opens into the photo by the sea, which slides up into its place on the page; HDX, the community, then all closes to a line over the wallet.
    // The start of the page isn't here: it has its own slide (phone-ui.js)
    {
      name: 'landing', from: 0, to: 3.95,
      // heights on the stage: photo, photo + HDX, photo + HDX + community. how large the photo starts, and the middle of what it shows (the lit machine)
      size: S => S.sq ? { sea: 617.9, hdx: 1879.9, all: 3159.8, big: 2.38, x: .65 } : { sea: 926.9, hdx: 2532.9, all: 4128.7, big: 1.59, x: .62 },
      html(p, S) { const { sea, all } = this.size(S), half = (all - sea) / 2, q = S.sq ? 'g-sq-' : 'g-'; return `<div class="fill plum"></div><div class="group" data-n="rest"><img data-src="${q}1" alt="" style="${box(0, sea - 1, S.w, half + 2)}"><img data-src="${q}2" alt="" style="${box(0, sea + half, S.w, half)}"></div><img data-n="photo" data-src="g-photo" alt="" style="${box(0, 0, S.w, sea, 'object-fit:cover')}"><div class="fill pink" data-n="ink"></div>`; },
      draw(t, e, S) {
        const { sea, hdx, all, big, x } = this.size(S), wide = k(t, 0, .34, out), open = k(t, .24, .98), shut = k(t, 3.06, 3.72), end = k(t, 3.68, 3.95), w = mix(mix(0, S.w * .62, wide), S.w, open), W = mix(mix(w, S.w * .62, shut), 0, end), h = mix(mix(5, H, open), 5, shut);
        set(e.root, 'clipPath', hole(S, [(S.w - W) / 2, (H - h) / 2, W, h], 40 * (open < 1 ? 1 - open : shut))); set(e.ink, 'opacity', (open < 1 ? 1 - k(h, 12, 260, soft) : 1 - k(h, 8, 200, soft)).toFixed(3));
        // g: from the photo to HDX, d: on to the community
        const g = k(t, 1.2, 1.98), d = k(t, 2.28, 2.92), z = mix(big * (1.05 - .05 * k(t, .24, 1.3, out)), 1, g), y1 = (sea + hdx - H) / 2, y2 = (hdx + all - H) / 2, y = -mix(y1 * g, y2, d);
        set(e.photo, 'transform', `translate(${n(mix(S.w / 2 - x * S.w * z, 0, g))}px,${n(y)}px) scale(${z.toFixed(4)})`); set(e.rest, 'transform', `translateY(${n(y + sea * (z - 1))}px)`);
      }
    }
  ];

  const still = matchMedia('(prefers-reduced-motion: reduce)'), square = matchMedia('(max-width: 768px)');
  document.querySelectorAll('[data-ui-reel]').forEach(layer => {
    const card = layer.parentElement, src = layer.dataset.src, root = document.documentElement, S = { w: 2600, sq: false };
    let scenes = [], pointer, now = '', made, on = false, peek = false, frame = 0, clock = 0, last = 0;
    const dark = () => root.dataset.theme === 'dark', file = (name, other) => `${src}${name}${!name.startsWith('g-') && dark() !== Boolean(other) ? '-d' : ''}.${ext}`;
    const piece = name => { const [x, y, w, h] = PIECES[name], free = /^(t-|ph-|d-card)/.test(name); return `<img data-n="${name}" data-src="${name}" alt="" style="${box(free ? 0 : x, free ? 0 : y, w, h)}">`; };
    const fit = () => { const b = card.getBoundingClientRect(); layer.style.width = S.w + 'px'; layer.style.transform = `translate(-50%,-50%) scale(${Math.max(card.clientWidth / S.w, card.clientHeight / H) * 1.001})`; return b; };
    const draw = () => {
      let hand; const T = clock % ROUND;
      scenes.forEach(({ scene, e }) => { let t = T - AT[scene.name]; if (t + scene.from < -ROUND / 2 || t - ROUND >= scene.from) t = t - ROUND >= scene.from ? t - ROUND : t; const live = t >= scene.from && t < scene.to; set(e.root, 'visibility', live ? 'visible' : 'hidden'); if (live) hand = scene.draw(t, e, S) || hand; });
      set(pointer, 'opacity', hand ? hand.o.toFixed(3) : '0'); if (hand) set(pointer, 'transform', `translate(${n(hand.x)}px,${n(hand.y)}px) scale(${(1 - .16 * hand.press).toFixed(3)})`);
    };
    const build = () => { const key = (square.matches ? 's' : 'w') + (dark() ? 'd' : 'l'); return key === now ? made : (made = make(now = key)); };
    const make = async key => {
      layer.classList.remove('is-ready'); await known; if (now !== key) return;
      S.sq = key[0] === 's'; S.w = S.sq ? 1462 : 2600;
      layer.innerHTML = SCENES.map(s => `<section class="reel-${s.name}">${s.html(piece, S)}</section>`).join('') + '<svg class="pointer" viewBox="0 0 24 24" width="62" height="62"><path d="M5 2.5v16.2l4.3-4 2.8 6.3 3-1.3-2.8-6.2h6z" fill="#14101c" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>';
      layer.querySelectorAll('img').forEach(img => { img.decoding = 'async'; img.draggable = false; img.src = img.dataset.other ? file(img.dataset.other, true) : file(img.dataset.src); });
      pointer = layer.querySelector('.pointer');
      scenes = SCENES.map((scene, i) => { const el = layer.children[i], e = { root: el, cam: el.querySelector('.cam'), cam2: el.querySelector('.cam.two'), cols: [...el.querySelectorAll('.cols i')], bars: [...el.querySelectorAll('.bar')], strips: [...el.querySelectorAll('.strip')] }; el.querySelectorAll('[data-n]').forEach(x => { e[x.dataset.n] = x; }); return { scene, e }; });
      fit(); if (still.matches) clock = STILL; draw();
      await Promise.all([...layer.querySelectorAll('img')].map(img => img.decode().catch(() => {})).concat(['500 20px ReelSerif', '500 20px ReelSans'].map(f => document.fonts.load(f, '$0123456789%.×Looper').catch(() => {}))));
      if (now === key) { if (peek && !layer.classList.contains('was-ready') && !still.matches) clock = SEEN; layer.classList.add('is-ready', 'was-ready'); fit(); draw(); }
    };
    // Slow is what the site shows. ?pace=normal in the address plays the faster one, to compare
    const pace = PACES[new URLSearchParams(location.search).get('pace')] || PACES.slow;
    const forward = seconds => { const [speed, rest] = pace, T = clock % ROUND; clock += seconds * speed / (1 + RESTS.reduce((sum, at) => sum + Math.exp(-(((T - at) / .1) ** 2)), 0) * rest * speed / .177); };
    const tick = time => { forward(Math.min(.05, (time - last) / 1000)); last = time; draw(); frame = requestAnimationFrame(tick); };
    const run = () => { cancelAnimationFrame(frame); if (still.matches) { clock = STILL; if (scenes.length) draw(); return; } if (!on || layer.reel.held || !layer.classList.contains('is-ready')) return; last = performance.now(); frame = requestAnimationFrame(tick); };
    const start = async () => { await build(); run(); };
    layer.reel = { round: ROUND, held: false, at(t) { this.held = true; cancelAnimationFrame(frame); clock = t; draw(); }, play() { this.held = false; run(); }, length() { const was = clock; clock = 0; let t = 0; while (clock < ROUND) { forward(1 / 240); t += 1 / 240; } clock = was; return t; }, times(fps) { const was = clock, list = []; clock = 0; for (let i = 0; clock < ROUND; i++) { if (i % (240 / fps) === 0) list.push(clock); forward(1 / 240); } clock = was; return list; } }; // for the checks
    const enough = card.closest('.project-slide-item') ? .5 : .3;
    // In front it runs from the start. Once out of view it goes back there
    new IntersectionObserver(entries => { const e = entries.at(-1), before = on; peek = e.intersectionRatio >= .05; on = e.isIntersecting && e.intersectionRatio >= enough; on ? before || start() : run(); if (!peek && !still.matches && !layer.reel.held) { clock = 0; if (scenes.length) draw(); } }, { threshold: [0, .05, enough] }).observe(card);
    // Its pictures are there before the slide is: in the slider once someone uses the page, on the project page when it is a screen away
    let wanted = false; const ahead = () => { wanted = true; build().then(run); };
    if (!navigator.connection?.saveData) { if (card.closest('.project-slide-item')) (window.folioTouched || Promise.resolve()).then(ahead); else new IntersectionObserver((entries, near) => { if (entries.some(e => e.isIntersecting)) { near.disconnect(); ahead(); } }, { rootMargin: '100% 0px' }).observe(card); }
    new ResizeObserver(() => { if (scenes.length) fit(); }).observe(card);
    const again = () => { if (on) start(); else if (wanted) ahead(); }; [still, square].forEach(q => q.addEventListener('change', again)); new MutationObserver(again).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  });
})();
