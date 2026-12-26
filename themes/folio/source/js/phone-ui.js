// Live app screens on the phone pictures (Plaant). The picture stays as it is; only the few parts that move are drawn on top,
// as normal page elements tilted onto each phone's screen. Runs only while the slide is on screen. With reduced motion the picture stays still.
// PLACES come from the cameras in HydrationProjects/portfolio-plaant/phones3d (ui/geo.py there): from screen pixels (698 x 1518) to picture pixels.
(() => {
  const PLACES = {
    three: [['timelapse', [0.581891,-0.0820979,-1.71055e-05,-0.00689284,0.714129,-5.30219e-06,359.507,149.155,1.0]], ['environment', [0.581891,-0.0820979,-1.71055e-05,-0.00689284,0.714129,-5.30219e-06,1780.2,149.155,1.0]]],
    three_mobile: [['timelapse', [0.568483,-0.0788388,-1.71031e-05,-0.00371101,0.686157,-5.30145e-06,155.964,122.878,1.0]], ['environment', [0.569115,-0.0789266,-1.71221e-05,-0.00371514,0.686921,-5.30735e-06,801.893,267.017,1.0]]],
    pair: [['light', [1.02285,0.0,0.0,0.0,1.02285,0.0,417.688,180.038,1.0]]],
    pair_mobile: [['light', [1.21565,0.0,0.0,0.0,1.21565,0.0,275.738,172.604,1.0]]],
    front: [['home', [0.71415,0.0,0.0,0.0,0.71415,0.0,1050.76,129.239,1.0]]],
    front_mobile: [['home', [0.714505,0.0,0.0,0.0,0.714505,0.0,124.856,112.919,1.0]]]
  };
  PLACES.web = [['web', [1, 0, 0, 0, 1, 0, 0, 0, 1]]]; PLACES.web_mobile = [['web_mobile', [1, 0, 0, 0, 1, 0, 0, 0, 1]]]; // web pages lie flat, in picture pixels
  const MARK = { frame: `<svg class="frame" style="position:relative" width="210" height="96.7" viewBox="0 0 210 96.7" fill="none"><rect x="2.8" y="2.8" width="204.5" height="91.1" rx="10.2" stroke="#0F896C" stroke-width="5.6"/><path d="M0 13C0 5.8 5.8 0 13 0H44.6V96.7H13C5.8 96.7 0 90.8 0 83.6ZM210 13C210 5.8 204.2 0 197 0H165.4V96.7H197C204.2 96.7 210 90.8 210 83.6Z" fill="#0F896C"/><path d="M26 39L18.6 48.3L26 57.6M185.9 39L193.3 48.3L185.9 57.6" stroke="#fff" stroke-width="3.7" stroke-linecap="round"/></svg>`, knob: `<svg class="knob" width="71" height="71" viewBox="26 14.9 70.7 70.7" fill="none"><rect x="26" y="14.9" width="70.7" height="70.7" rx="24.2" fill="#B6D9C8"/><path opacity=".8" d="M52.1 40.9L44.6 50.2L52.1 59.5M70.7 40.9L78.1 50.2L70.7 59.5" stroke="#2A5C44" stroke-width="3.7" stroke-linecap="round"/></svg>`, dial: `<svg width="544" height="544" viewBox="0 0 544 544" fill="none"><circle cx="271.85" cy="271.85" r="227.8" stroke="#E7EFEE" stroke-width="88.1"/><path class="arc" stroke="#FFD15C" fill="none" stroke-width="65.2" stroke-linecap="round"/><path d="M484 350.4C488.8 337.4 492.5 323.9 494.8 310.2" stroke="#FFD15C" opacity=".34" fill="none" stroke-width="65.2" stroke-linecap="round"/><g opacity=".2" fill="#A07300"><path d="M491.6 326.4C487.7 326.4 484.7 329.5 484.7 333.3C484.7 337.1 487.7 340.2 491.6 340.2C495.4 340.2 498.5 337.1 498.5 333.3C498.5 329.5 495.4 326.4 491.6 326.4Z"/><path d="M485.3 327.8C485.8 327.1 486.4 326.6 487.2 326.1C487.2 323.5 484.5 323.7 483.8 320C483 323.2 483 325.3 485.3 327.8L485.3 327.8Z"/><path d="M483.2 333.9C483.1 333.1 483.2 332.2 483.4 331.4C481.4 329.3 480.1 331.8 476.7 329.4C478 331.6 480.3 334.1 483.2 333.9L483.2 333.9Z"/><path d="M486 339.6C485.4 339.1 484.9 338.4 484.4 337.7C481.5 337.6 482.5 340.4 478.2 341.1C480.9 341.7 484.2 341.9 486 339.6L486 339.6Z"/><path d="M497.9 338.8C497.4 339.5 496.7 340 496 340.5C495.9 343.4 498.6 342.4 499.4 346.6C499.9 344.1 500.2 340.7 497.9 338.8L497.9 338.8Z"/><path d="M500 332.8C500 333.6 499.9 334.5 499.8 335.2C501.8 337.3 503 334.8 506.5 337.2C505.1 335 502.9 332.5 500 332.8L500 332.8Z"/><path d="M497.1 327C497.7 327.5 498.3 328.2 498.7 328.9C501.7 329 500.7 326.2 504.9 325.6C502.3 324.9 499 324.7 497.1 327L497.1 327Z"/><path d="M493.5 325.2C495.4 323.2 493.3 321.5 495.5 318.4C492.7 320.1 491.2 321.5 491.1 324.9C491.9 324.9 492.7 324.9 493.5 325.2L493.5 325.2Z"/><path d="M489.6 341.5C487.5 343.5 490.1 344.8 487.6 348.2C489.9 346.9 492.4 344.7 492.1 341.7C491.3 341.8 490.5 341.7 489.6 341.5L489.6 341.5Z"/></g><path d="M195.2 59C193.8 59.5 192.4 60 191 60.6" stroke="#B6D9C8" fill="none" stroke-width="65.2" stroke-linecap="round"/><g opacity="0.8"><path d="M184.1 62.8C184.1 65.2 184.9 67.5 186.5 69.3C188.1 71.1 190.3 72.2 192.6 72.5C195 72.7 197.4 72.1 199.3 70.7C201.3 69.4 202.6 67.3 203.2 65C203.7 62.7 203.4 60.3 202.2 58.2C201.1 56.1 199.2 54.5 197 53.7C196.8 53.7 196.7 53.5 196.7 53.3V50.9H194.2V59.3L199.7 64.8C199.8 65 199.8 65.2 199.7 65.4C199.5 65.6 199.2 65.6 199.1 65.4L193.7 60.1L188.4 65.4C188.3 65.6 188 65.6 187.8 65.4C187.7 65.2 187.7 65 187.8 64.8L193.3 59.3V50.9H190.8V53.3C190.8 53.5 190.7 53.7 190.5 53.7C188.6 54.4 187 55.6 185.8 57.3C184.7 58.9 184.1 60.8 184.1 62.8L184.1 62.8Z" fill="#1F483E"/><path d="M190.8 50.1H196.7V46.4H190.8V50.1Z" fill="#1F483E"/></g><g class="grip"><rect x="322.1" y="454.3" width="57.7" height="57.7" rx="28.9" fill="black" fill-opacity="0"/><g fill="#A07300"><path d="M350 475.4C346.2 475.4 343.2 478.4 343.2 482.2C343.2 486 346.2 489.1 350 489.1C353.8 489.1 356.9 486 356.9 482.2C356.9 478.4 353.8 475.4 350 475.4Z"/><path d="M343.8 476.7C344.3 476.1 344.9 475.5 345.7 475.1C345.7 472.4 343 472.7 342.3 468.9C341.5 472.1 341.5 474.3 343.8 476.7L343.8 476.7Z"/><path d="M341.7 482.8C341.6 482 341.7 481.2 341.9 480.3C339.9 478.2 338.6 480.8 335.2 478.3C336.5 480.6 338.8 483.1 341.7 482.8L341.7 482.8Z"/><path d="M344.5 488.6C343.9 488.1 343.4 487.4 342.9 486.7C340 486.6 341 489.3 336.7 490C339.3 490.6 342.7 490.9 344.5 488.6L344.5 488.6Z"/><path d="M356.4 487.8C355.9 488.4 355.2 489 354.5 489.4C354.4 492.3 357.1 491.4 357.9 495.6C358.4 493 358.7 489.7 356.4 487.8L356.4 487.8Z"/><path d="M358.5 481.7C358.5 482.6 358.4 483.4 358.3 484.2C360.3 486.3 361.5 483.7 365 486.2C363.6 483.9 361.4 481.4 358.5 481.7L358.5 481.7Z"/><path d="M355.6 475.9C356.2 476.5 356.8 477.1 357.2 477.9C360.2 477.9 359.2 475.2 363.4 474.5C360.8 473.9 357.5 473.6 355.6 475.9L355.6 475.9Z"/><path d="M352 474.1C353.9 472.2 351.8 470.4 354 467.4C351.2 469.1 349.6 470.5 349.5 473.9C350.4 473.8 351.2 473.9 352 474.1L352 474.1Z"/><path d="M348.1 490.5C346 492.4 348.6 493.7 346.1 497.1C348.4 495.8 350.9 493.6 350.6 490.7C349.8 490.7 349 490.6 348.1 490.5L348.1 490.5Z"/></g></g><g fill="#A07300"><path d="M132.2 84.4C128.4 84.4 125.3 87.4 125.3 91.2C125.3 95 128.4 98.1 132.2 98.1C136 98.1 139.1 95 139.1 91.2C139.1 87.4 136 84.4 132.2 84.4Z"/><path d="M125.9 85.7C126.5 85.1 127.1 84.5 127.8 84.1C127.8 81.4 125.1 81.7 124.5 77.9C123.7 81.1 123.6 83.2 125.9 85.7L125.9 85.7Z"/><path d="M123.9 91.8C123.7 91 123.9 90.2 124.1 89.3C122 87.2 120.8 89.8 117.3 87.3C118.7 89.6 120.9 92.1 123.9 91.8L123.9 91.8Z"/><path d="M126.7 97.6C126.1 97 125.5 96.4 125.1 95.7C122.2 95.6 123.1 98.3 118.9 99C121.5 99.6 124.9 99.9 126.7 97.6L126.7 97.6Z"/><path d="M138.5 96.8C138 97.4 137.3 98 136.7 98.4C136.6 101.3 139.3 100.4 140 104.6C140.6 102 140.8 98.7 138.5 96.8L138.5 96.8Z"/><path d="M140.6 90.7C140.7 91.6 140.6 92.4 140.4 93.2C142.4 95.3 143.7 92.7 147.1 95.2C145.8 92.9 143.6 90.4 140.6 90.7L140.6 90.7Z"/><path d="M137.7 84.9C138.4 85.5 138.9 86.1 139.4 86.8C142.3 86.9 141.4 84.2 145.5 83.5C143 82.9 139.6 82.6 137.7 84.9L137.7 84.9Z"/><path d="M134.2 83.1C136.1 81.2 133.9 79.4 136.1 76.4C133.4 78.1 131.8 79.5 131.7 82.9C132.5 82.8 133.4 82.9 134.2 83.1L134.2 83.1Z"/><path d="M130.3 99.4C128.2 101.4 130.8 102.7 128.3 106.1C130.5 104.8 133.1 102.6 132.8 99.6C132 99.7 131.1 99.6 130.3 99.4L130.3 99.4Z"/></g><path d="M521.4 408C522.6 408.7 523 410.2 522.4 411.4V411.4C521.7 412.6 520.1 413 518.9 412.4L387.5 337.6C387 337.3 386.8 336.6 387.1 336.1V336.1C387.4 335.5 388.1 335.3 388.7 335.6L521.4 408Z" fill="#E09870"/></svg>` };

  // Value at time t for [[second, value], …], easing softly from one to the next
  const ease = x => x < .5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2;
  const glide = x => (1 - Math.cos(Math.PI * x)) / 2; // calmer, for long distances
  const at = (keys, t, soft = ease) => { let i = 1; while (i < keys.length - 1 && t > keys[i][0]) i++; const [a, u] = keys[i - 1], [b, v] = keys[i]; return u + (v - u) * soft(Math.min(1, Math.max(0, (t - a) / (b - a)))); };
  const box = (x, y, w, h, more = '') => `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;${more}`;

  // Long web pages that scroll slowly inside their frames. Each page: picture, place in the slide, first and last scroll position, delay in seconds, shades that fall on it
  const pages = list => ({
    round: 23, html: src => list.map(([name, x, y, w, h, from, , , shades]) => [name, x - 1.2, y - 1.2, w + 2.4, h + 2.4, from, shades]).map(([name, x, y, w, h, from, shades]) => /* a hair larger, so no edge of the still picture shows */ `<div style="${box(x, y, w, h, 'overflow:hidden')}"><img class="long" src="${src}${name}.webp" alt="" style="${box(0, -from, w, w * (name === 'landing' ? 4420 / 1325 : 5245 / 520))}">${(shades || []).map(([a, b, c, d, color]) => `<i style="${box(a - x, b - y, c, d, `box-shadow:0 16.4px 62.7px ${color}`)}"></i>`).join('')}</div>`).join(''),
    find: el => [...el.querySelectorAll(".long")],
    draw(p, t) { list.forEach(([, , , , , from, to, late], i) => { p[i].style.transform = `translateY(${at([[2 + late, 0], [10 + late, from - to], [12.5 + late, from - to], [20.5 + late, 0]], t, glide).toFixed(2)}px)`; }); }
  });
  const SOFT = 'rgba(93,133,113,.29)', DARK = 'rgba(10,26,26,.3)';

  // Each screen: seconds of one round, its html, and draw(parts, t). Second 0 looks exactly like the picture
  const SCREENS = {
    // The start of the light is dragged along the dial, and the hours follow
    light: {
      round: 9, html: () => `<div style="${box(63.3, 397.6, 544, 544)}">${MARK.dial}</div><div class="hours" style="${box(76, 298, 200, 44)}background:#fff"><span style="${box(5.9, 6.5, 190, 33.5)}"></span></div>`,
      find: el => ({ arc: el.querySelector('.arc'), grip: el.querySelector('.grip'), text: el.querySelector('.hours span') }),
      draw(p, t) {
        const from = 159.5 + at([[1, 0], [3.4, 37.5], [5.2, 37.5], [7.6, 0]], t), spot = d => [271.85 + 226.2 * Math.sin(d * Math.PI / 180), 271.85 - 226.2 * Math.cos(d * Math.PI / 180)], [x, y] = spot(from), [u, v] = spot(321.5);
        p.arc.setAttribute('d', `M${x.toFixed(1)} ${y.toFixed(1)}A226.2 226.2 0 0 1 ${u.toFixed(1)} ${v.toFixed(1)}`);
        p.grip.setAttribute('transform', `translate(${(x - 351).toFixed(1)} ${(y - 483.7).toFixed(1)})`);
        const m = 420 + Math.round((from - 159.5) * 4 / 15) * 15, text = `${m / 60 | 0}:${String(m % 60).padStart(2, '0')} - 19:00`; if (p.text.textContent !== text) p.text.textContent = text;
      }
    },
    // The chosen days slide along the strip, and the plants in the picture grow
    timelapse: {
      round: 11, html: src => `<div style="${box(14.9, 248.1, 667.3, 541.1, 'overflow:hidden;border-radius:37px')}"><img class="photo" src="${src}photo.webp" alt="" style="width:100%;height:100%"></div>
        <div style="${box(200, 822, 300, 36)}background:#f0f5f4"><span class="days" style="${box(0, 4.3, 300, 26)}"></span></div>
        <div style="${box(22, 893, 653, 104)}background:#fff"></div><div style="${box(27.9, 902.6, 641.3, 85.5, `border-radius:19px;opacity:.33;background:url(${src}strip.webp) 0 0/100% 100%`)}"></div>
        <div style="${box(70.6, 897, 210, 96.7)}"><div class="window"><div style="${box(3, 5.6, 204, 85.5, 'overflow:hidden')}"><img class="strip" src="${src}strip.webp" alt="" style="${box(-45.7, 0, 641.3, 85.5)}"></div>${MARK.frame}</div></div>`,
      find: el => ({ photo: el.querySelector('.photo'), days: el.querySelector('.days'), window: el.querySelector('.window'), strip: el.querySelector('.strip') }),
      draw(p, t) {
        const x = at([[1.2, 0], [4.6, 350], [6.4, 350], [9.8, 0]], t), day = 1 + Math.round(x / 4.77);
        p.window.style.transform = `translateX(${x.toFixed(2)}px)`; p.strip.style.transform = `translateX(${(-x).toFixed(2)}px)`; p.photo.style.transform = `scale(${(1 + x / 2900).toFixed(4)})`;
        if (p.day !== day) { p.day = day; p.days.innerHTML = `Day <b>${day}</b> - Day <b style="font-weight:800">${day + 44}</b>`; }
      }
    },
    // Two sliders, one after the other
    environment: {
      round: 10, html: () => [[1010.5, 'led'], [1332.1, 'food']].map(([y, name]) => `<div class="${name}" style="${box(44, y - 48, 614, 122)}background:#fff">
        <i style="${box(5.3, 42.4, 598.7, 5.6, 'border-radius:3px;background:#e7edeb')}"></i>${[28.5, 303.7, 578.9].map(x => `<i style="${box(x - .9, 29.4, 1.9, 31.6, 'background:#a7b2ae;opacity:.35')}"></i>`).join('')}<i class="line" style="${box(5.3, 42.4, 598.7, 5.6, 'border-radius:3px;background:#99c6b0;transform-origin:0 0')}"></i>
        ${[['LOW', 8.1], ['MID', 288.8], ['HIGH', 554.7]].map(([text, x]) => `<small style="${box(x, 72.1, 60, 18.6)}">${text}</small>`).join('')}<b style="${box(0, 10.8, 70.7, 70.7, 'border-radius:24px;box-shadow:0 11px 26px rgba(153,198,176,.31)')}">${MARK.knob}</b></div>`).join(''),
      find: el => ['led', 'food'].map(name => ({ line: el.querySelector(`.${name} .line`), knob: el.querySelector(`.${name} b`) })),
      draw(p, t) {
        [at([[.8, 177.3], [2.8, 385], [6, 385], [8, 177.3]], t), at([[2.4, 394.8], [4.4, 250], [7.4, 250], [9.4, 394.8]], t)].forEach((x, i) => { p[i].knob.style.transform = `translateX(${x.toFixed(2)}px)`; p[i].line.style.transform = `scaleX(${((x + 30) / 598.7).toFixed(4)})`; });
      }
    },
    // A swipe through the plants and back
    home: {
      round: 9, html: src => `<div style="${box(1.5, 322, 694, 514, 'overflow:hidden;background:#b6d9c8')}"><img class="pods" src="${src}pods.webp" alt="" style="${box(35.8, 5.7, 1271.7, 503.1)}"></div>`,
      find: el => ({ pods: el.querySelector('.pods') }),
      draw(p, t) { p.pods.style.transform = `translateX(${at([[1.4, 0], [3.4, -648], [5.8, -648], [7.8, 0]], t).toFixed(2)}px)`; }
    },
    web: pages([
      ['product', 106, 0, 402.1, 1462, 2262, 2590, .6, [[398, 148, 314, 1400, SOFT]]],
      ['landing', 545, 0, 1194.1, 1462, 1234, 2514, .3, [[1230.4, 33, 1324.7, 1500, SOFT], [398, 148, 314, 1400, SOFT]]],
      ['landing', 1230.4, 33, 1324.7, 1429, 0, 1290, 0],
      ['product', 398, 148, 314, 1314, 71, 943, .9]
    ]),
    web_mobile: pages([
      ['landing', 300, 60, 1324.7, 1340, 0, 1290, 0, [[70, 170, 520, 1300, DARK]]],
      ['product', 70, 170, 520, 1230, 117.4, 1960, .7]
    ])
  };

  // Tilts one part onto the phone. The phones are photographed from far away, so a flat slant per part is exact to a fraction of a pixel,
  // and browsers draw it sharp. With a real 3D tilt they shrink a finished picture, and small text turns jagged
  const tilt = (part, m) => {
    const { left, top, width, height } = part.style, [x, y, w, h] = [left, top, width, height].map(parseFloat), u = x + w / 2, v = y + h / 2;
    const d = m[2] * u + m[5] * v + m[8], X = (m[0] * u + m[3] * v + m[6]) / d, Y = (m[1] * u + m[4] * v + m[7]) / d;
    const a = (m[0] - X * m[2]) / d, b = (m[1] - Y * m[2]) / d, c = (m[3] - X * m[5]) / d, e = (m[4] - Y * m[5]) / d;
    part.style.left = part.style.top = 0; part.style.transformOrigin = '0 0';
    part.style.transform = `matrix(${[a, b, c, e, X - a * w / 2 - c * h / 2, Y - b * w / 2 - e * h / 2].map(n => +n.toFixed(5))})`;
  };

  const still = matchMedia('(prefers-reduced-motion: reduce)'), square = matchMedia('(max-width: 768px)');
  document.querySelectorAll('[data-phone-ui]').forEach(layer => {
    const card = layer.parentElement, src = layer.dataset.src, slide = card.closest('.project-slide-item'); // slide: in the main page slider, only the one in front moves
    let screens = [], now = '', on = false, frame = 0, clock = 0, last = 0;
    const picture = () => [...card.querySelectorAll('img')].find(img => !layer.contains(img) && img.offsetParent && img.naturalWidth);
    // Lays the layer exactly over the picture, which fills the card and may be cropped or zoomed a little
    const fit = () => {
      const img = picture(); if (!img) return;
      const a = card.getBoundingClientRect(), b = img.getBoundingClientRect(), wide = square.matches ? [1400, 1400] : [2600, 1462], k = Math.max(b.width / wide[0], b.height / wide[1]);
      layer.style.transform = `translate(${b.left - a.left - card.clientLeft + (b.width - wide[0] * k) / 2}px,${b.top - a.top - card.clientTop + (b.height - wide[1] * k) / 2}px) scale(${k})`;
    };
    const build = async () => {
      const name = layer.dataset.phoneUi + (square.matches ? '_mobile' : ''); if (name === now) return; now = name; layer.classList.remove('is-ready');
      layer.innerHTML = PLACES[name].map(([screen]) => `<div class="phone-ui-screen">${SCREENS[screen].html(src)}</div>`).join('');
      PLACES[name].forEach(([, m], i) => [...layer.children[i].children].forEach(part => tilt(part, m)));
      screens = PLACES[name].map(([screen], i) => ({ ...SCREENS[screen], parts: SCREENS[screen].find(layer.children[i]), late: i * 1.3 })); clock = 0; draw(); fit();
      // Shows only when its pictures and letters are there, so nothing flickers
      await Promise.all([...layer.querySelectorAll('img')].map(img => img.decode().catch(() => {})).concat(document.fonts.load('600 20px PhoneUI'), document.fonts.load('500 20px PhoneUI')));
      if (now === name) { layer.classList.add('is-ready'); fit(); }
    };
    const draw = () => screens.forEach(s => s.draw(s.parts, Math.max(0, clock - s.late) % s.round));
    const tick = time => { clock += Math.min(.05, (time - last) / 1000); last = time; draw(); frame = requestAnimationFrame(tick); };
    const run = () => { cancelAnimationFrame(frame); layer.hidden = still.matches; if (!on || still.matches || !layer.classList.contains('is-ready')) return; last = performance.now(); frame = requestAnimationFrame(tick); };
    const start = async () => { if (still.matches || !picture()) return; await build(); run(); };
    new IntersectionObserver(([e]) => { on = e.isIntersecting && (!slide || e.intersectionRatio >= .5); on ? start() : run(); }, { threshold: slide ? .5 : .15 }).observe(card);
    card.querySelectorAll('picture img, :scope > img').forEach(img => img.addEventListener('load', () => { fit(); if (on) start(); }));
    new ResizeObserver(() => { fit(); if (on) start(); }).observe(card);
    [still, square].forEach(q => q.addEventListener('change', () => { if (on) start(); run(); }));
  });
})();
