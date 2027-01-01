// Live app screens on the phone pictures (Plaant), and the landing page in a frame and in columns (Hydration). The picture stays as it is; only the few parts that move are drawn on top,
// as normal page elements tilted onto each phone's screen. Runs only while the slide is on screen. With reduced motion the picture stays still.
// PLACES come from the cameras in HydrationProjects/portfolio-plaant/phones3d (ui/geo.py there): from screen pixels (698 x 1518) to picture pixels.
(() => {
  // The pages that scroll are AVIF where the browser can read it (tried on a 2 px picture), else JPEG. Both are next to each other
  let ext = 'jpg'; const tiny = new Image(); tiny.src = 'data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUEAAADrbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAAAAAAAOcGl0bQAAAAAAAQAAAB5pbG9jAAAAAEQAAAEAAQAAAAEAAAETAAAAGwAAAChpaW5mAAAAAAABAAAAGmluZmUCAAAAAAEAAGF2MDFDb2xvcgAAAABqaXBycAAAAEtpcGNvAAAAFGlzcGUAAAAAAAAAAgAAAAIAAAAQcGl4aQAAAAADCAgIAAAADGF2MUOBIAAAAAAAE2NvbHJuY2x4AAEADQAGgAAAABdpcG1hAAAAAAAAAAEAAQQBAoMEAAAAI21kYXQSAAoEOAA2CTIREsACCCCEAABo0wiMHFOC3fA=';
  const known = tiny.decode().then(() => { ext = 'avif'; }, () => {});
  const PLACES = {
    three: [['timelapse', [0.581891,-0.0820979,-1.71055e-05,-0.00689284,0.714129,-5.30219e-06,359.507,149.155,1.0]], ['environment', [0.581891,-0.0820979,-1.71055e-05,-0.00689284,0.714129,-5.30219e-06,1780.2,149.155,1.0]]],
    three_mobile: [['timelapse', [0.568483,-0.0788388,-1.71031e-05,-0.00371101,0.686157,-5.30145e-06,155.964,122.878,1.0]], ['environment', [0.569115,-0.0789266,-1.71221e-05,-0.00371514,0.686921,-5.30735e-06,801.893,267.017,1.0]]],
    pair: [['light', [1.02285,0.0,0.0,0.0,1.02285,0.0,417.688,180.038,1.0]]],
    pair_mobile: [['light', [1.21565,0.0,0.0,0.0,1.21565,0.0,275.738,172.604,1.0]]],
    front: [['home', [0.71415,0.0,0.0,0.0,0.71415,0.0,1050.76,129.239,1.0]]],
    front_mobile: [['home', [0.714505,0.0,0.0,0.0,0.714505,0.0,124.856,112.919,1.0]]]
  };
  PLACES.web = [['web', [1, 0, 0, 0, 1, 0, 0, 0, 1]]]; PLACES.web_mobile = [['web_mobile', [1, 0, 0, 0, 1, 0, 0, 0, 1]]]; // web pages lie flat, in picture pixels
  // Hydration. Page: 1512 x 982 page pixels in a rounded frame, 1.3 times as big in the wide picture, .82 in the square
  PLACES.page = [['page', [1.3, 0, 0, 0, 1.3, 0, 317.2, 92.7, 1]]]; PLACES.page_mobile = [['page', [.82, 0, 0, 0, .82, 0, 80.1, 297.4, 1]]];
  PLACES.pocket = [['pocket', [1, 0, 0, 0, 1, 0, 0, 0, 1]]]; PLACES.pocket_mobile = [['pocket_mobile', [1, 0, 0, 0, 1, 0, 0, 0, 1]]];
  PLACES.columns = [['columns', [1, 0, 0, 0, 1, 0, 0, 0, 1]]]; PLACES.columns_mobile = [['columns_mobile', [1, 0, 0, 0, 1, 0, 0, 0, 1]]];
  const MARK = { frame: `<svg class="frame" style="position:relative" width="210" height="96.7" viewBox="0 0 210 96.7" fill="none"><rect x="2.8" y="2.8" width="204.5" height="91.1" rx="10.2" stroke="#0F896C" stroke-width="5.6"/><path d="M0 13C0 5.8 5.8 0 13 0H44.6V96.7H13C5.8 96.7 0 90.8 0 83.6ZM210 13C210 5.8 204.2 0 197 0H165.4V96.7H197C204.2 96.7 210 90.8 210 83.6Z" fill="#0F896C"/><path d="M26 39L18.6 48.3L26 57.6M185.9 39L193.3 48.3L185.9 57.6" stroke="#fff" stroke-width="3.7" stroke-linecap="round"/></svg>`, knob: `<svg class="knob" width="71" height="71" viewBox="26 14.9 70.7 70.7" fill="none"><rect x="26" y="14.9" width="70.7" height="70.7" rx="24.2" fill="#B6D9C8"/><path opacity=".8" d="M52.1 40.9L44.6 50.2L52.1 59.5M70.7 40.9L78.1 50.2L70.7 59.5" stroke="#2A5C44" stroke-width="3.7" stroke-linecap="round"/></svg>`, dial: `<svg width="544" height="544" viewBox="0 0 544 544" fill="none"><circle cx="271.85" cy="271.85" r="227.8" stroke="#E7EFEE" stroke-width="88.1"/><path class="arc" stroke="#FFD15C" fill="none" stroke-width="65.2" stroke-linecap="round"/><path d="M484 350.4C488.8 337.4 492.5 323.9 494.8 310.2" stroke="#FFD15C" opacity=".34" fill="none" stroke-width="65.2" stroke-linecap="round"/><g opacity=".2" fill="#A07300"><path d="M491.6 326.4C487.7 326.4 484.7 329.5 484.7 333.3C484.7 337.1 487.7 340.2 491.6 340.2C495.4 340.2 498.5 337.1 498.5 333.3C498.5 329.5 495.4 326.4 491.6 326.4Z"/><path d="M485.3 327.8C485.8 327.1 486.4 326.6 487.2 326.1C487.2 323.5 484.5 323.7 483.8 320C483 323.2 483 325.3 485.3 327.8L485.3 327.8Z"/><path d="M483.2 333.9C483.1 333.1 483.2 332.2 483.4 331.4C481.4 329.3 480.1 331.8 476.7 329.4C478 331.6 480.3 334.1 483.2 333.9L483.2 333.9Z"/><path d="M486 339.6C485.4 339.1 484.9 338.4 484.4 337.7C481.5 337.6 482.5 340.4 478.2 341.1C480.9 341.7 484.2 341.9 486 339.6L486 339.6Z"/><path d="M497.9 338.8C497.4 339.5 496.7 340 496 340.5C495.9 343.4 498.6 342.4 499.4 346.6C499.9 344.1 500.2 340.7 497.9 338.8L497.9 338.8Z"/><path d="M500 332.8C500 333.6 499.9 334.5 499.8 335.2C501.8 337.3 503 334.8 506.5 337.2C505.1 335 502.9 332.5 500 332.8L500 332.8Z"/><path d="M497.1 327C497.7 327.5 498.3 328.2 498.7 328.9C501.7 329 500.7 326.2 504.9 325.6C502.3 324.9 499 324.7 497.1 327L497.1 327Z"/><path d="M493.5 325.2C495.4 323.2 493.3 321.5 495.5 318.4C492.7 320.1 491.2 321.5 491.1 324.9C491.9 324.9 492.7 324.9 493.5 325.2L493.5 325.2Z"/><path d="M489.6 341.5C487.5 343.5 490.1 344.8 487.6 348.2C489.9 346.9 492.4 344.7 492.1 341.7C491.3 341.8 490.5 341.7 489.6 341.5L489.6 341.5Z"/></g><path d="M195.2 59C193.8 59.5 192.4 60 191 60.6" stroke="#B6D9C8" fill="none" stroke-width="65.2" stroke-linecap="round"/><g opacity="0.8"><path d="M184.1 62.8C184.1 65.2 184.9 67.5 186.5 69.3C188.1 71.1 190.3 72.2 192.6 72.5C195 72.7 197.4 72.1 199.3 70.7C201.3 69.4 202.6 67.3 203.2 65C203.7 62.7 203.4 60.3 202.2 58.2C201.1 56.1 199.2 54.5 197 53.7C196.8 53.7 196.7 53.5 196.7 53.3V50.9H194.2V59.3L199.7 64.8C199.8 65 199.8 65.2 199.7 65.4C199.5 65.6 199.2 65.6 199.1 65.4L193.7 60.1L188.4 65.4C188.3 65.6 188 65.6 187.8 65.4C187.7 65.2 187.7 65 187.8 64.8L193.3 59.3V50.9H190.8V53.3C190.8 53.5 190.7 53.7 190.5 53.7C188.6 54.4 187 55.6 185.8 57.3C184.7 58.9 184.1 60.8 184.1 62.8L184.1 62.8Z" fill="#1F483E"/><path d="M190.8 50.1H196.7V46.4H190.8V50.1Z" fill="#1F483E"/></g><g class="grip"><rect x="322.1" y="454.3" width="57.7" height="57.7" rx="28.9" fill="black" fill-opacity="0"/><g fill="#A07300"><path d="M350 475.4C346.2 475.4 343.2 478.4 343.2 482.2C343.2 486 346.2 489.1 350 489.1C353.8 489.1 356.9 486 356.9 482.2C356.9 478.4 353.8 475.4 350 475.4Z"/><path d="M343.8 476.7C344.3 476.1 344.9 475.5 345.7 475.1C345.7 472.4 343 472.7 342.3 468.9C341.5 472.1 341.5 474.3 343.8 476.7L343.8 476.7Z"/><path d="M341.7 482.8C341.6 482 341.7 481.2 341.9 480.3C339.9 478.2 338.6 480.8 335.2 478.3C336.5 480.6 338.8 483.1 341.7 482.8L341.7 482.8Z"/><path d="M344.5 488.6C343.9 488.1 343.4 487.4 342.9 486.7C340 486.6 341 489.3 336.7 490C339.3 490.6 342.7 490.9 344.5 488.6L344.5 488.6Z"/><path d="M356.4 487.8C355.9 488.4 355.2 489 354.5 489.4C354.4 492.3 357.1 491.4 357.9 495.6C358.4 493 358.7 489.7 356.4 487.8L356.4 487.8Z"/><path d="M358.5 481.7C358.5 482.6 358.4 483.4 358.3 484.2C360.3 486.3 361.5 483.7 365 486.2C363.6 483.9 361.4 481.4 358.5 481.7L358.5 481.7Z"/><path d="M355.6 475.9C356.2 476.5 356.8 477.1 357.2 477.9C360.2 477.9 359.2 475.2 363.4 474.5C360.8 473.9 357.5 473.6 355.6 475.9L355.6 475.9Z"/><path d="M352 474.1C353.9 472.2 351.8 470.4 354 467.4C351.2 469.1 349.6 470.5 349.5 473.9C350.4 473.8 351.2 473.9 352 474.1L352 474.1Z"/><path d="M348.1 490.5C346 492.4 348.6 493.7 346.1 497.1C348.4 495.8 350.9 493.6 350.6 490.7C349.8 490.7 349 490.6 348.1 490.5L348.1 490.5Z"/></g></g><g fill="#A07300"><path d="M132.2 84.4C128.4 84.4 125.3 87.4 125.3 91.2C125.3 95 128.4 98.1 132.2 98.1C136 98.1 139.1 95 139.1 91.2C139.1 87.4 136 84.4 132.2 84.4Z"/><path d="M125.9 85.7C126.5 85.1 127.1 84.5 127.8 84.1C127.8 81.4 125.1 81.7 124.5 77.9C123.7 81.1 123.6 83.2 125.9 85.7L125.9 85.7Z"/><path d="M123.9 91.8C123.7 91 123.9 90.2 124.1 89.3C122 87.2 120.8 89.8 117.3 87.3C118.7 89.6 120.9 92.1 123.9 91.8L123.9 91.8Z"/><path d="M126.7 97.6C126.1 97 125.5 96.4 125.1 95.7C122.2 95.6 123.1 98.3 118.9 99C121.5 99.6 124.9 99.9 126.7 97.6L126.7 97.6Z"/><path d="M138.5 96.8C138 97.4 137.3 98 136.7 98.4C136.6 101.3 139.3 100.4 140 104.6C140.6 102 140.8 98.7 138.5 96.8L138.5 96.8Z"/><path d="M140.6 90.7C140.7 91.6 140.6 92.4 140.4 93.2C142.4 95.3 143.7 92.7 147.1 95.2C145.8 92.9 143.6 90.4 140.6 90.7L140.6 90.7Z"/><path d="M137.7 84.9C138.4 85.5 138.9 86.1 139.4 86.8C142.3 86.9 141.4 84.2 145.5 83.5C143 82.9 139.6 82.6 137.7 84.9L137.7 84.9Z"/><path d="M134.2 83.1C136.1 81.2 133.9 79.4 136.1 76.4C133.4 78.1 131.8 79.5 131.7 82.9C132.5 82.8 133.4 82.9 134.2 83.1L134.2 83.1Z"/><path d="M130.3 99.4C128.2 101.4 130.8 102.7 128.3 106.1C130.5 104.8 133.1 102.6 132.8 99.6C132 99.7 131.1 99.6 130.3 99.4L130.3 99.4Z"/></g><path d="M521.4 408C522.6 408.7 523 410.2 522.4 411.4V411.4C521.7 412.6 520.1 413 518.9 412.4L387.5 337.6C387 337.3 386.8 336.6 387.1 336.1V336.1C387.4 335.5 388.1 335.3 388.7 335.6L521.4 408Z" fill="#E09870"/></svg>` };

  // Value at time t for [[second, value], …], easing softly from one to the next
  const ease = x => x < .5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2;
  const glide = x => (1 - Math.cos(Math.PI * x)) / 2; // calmer, for long distances
  const at = (keys, t, soft = ease) => { let i = 1; while (i < keys.length - 1 && t > keys[i][0]) i++; const [a, u] = keys[i - 1], [b, v] = keys[i]; return u + (v - u) * soft(Math.min(1, Math.max(0, (t - a) / (b - a)))); };
  const box = (x, y, w, h, more = '') => `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;${more}`;

  // Long web pages that scroll slowly inside their frames. Each page: picture, place in the slide, first and last scroll position, delay in seconds, shades that fall on it
  const LONG = { landing: 4420 / 1325, product: 5245 / 520, left: 2817 / 1512, right: 3210 / 1512 }; // height of each page for a width of 1
  const pages = (list, slow = 1) => ({
    round: 23 * slow, html: src => list.map(([name, x, y, w, h, from, , , shades]) => [name, x - 1.2, y - 1.2, w + 2.4, h + 2.4, from, shades]).map(([name, x, y, w, h, from, shades]) => /* a hair larger, so no edge of the still picture shows */ `<div style="${box(x, y, w, h, 'overflow:hidden')}"><img class="long" src="${src}${name}.${ext}" alt="" style="${box(0, -from, w, w * LONG[name])}">${(shades || []).map(([a, b, c, d, color]) => `<i style="${box(a - x, b - y, c, d, `box-shadow:0 16.4px 62.7px ${color}`)}"></i>`).join('')}</div>`).join(''),
    find: el => [...el.querySelectorAll(".long")],
    draw(p, t) { list.forEach(([, , , , , from, to, late], i) => { p[i].style.transform = `translateY(${at([[2 + late, 0], [10 + late, from - to], [12.5 + late, from - to], [20.5 + late, 0]], t / slow, glide).toFixed(2)}px)`; }); }
  });
  // hydration.net on iPhones, each on another part of the page. Everything inside a phone is in points of the page (402 wide); a phone is 455 x 950.3 of them.
  // Each: picture, its height, place in the slide, size, and how far it is scrolled at which second
  const pocket = (w, h, list) => ({
    round: 18, html: src => `<div style="${box(0, 0, w, h, 'overflow:hidden;background:#d98a5c')}"><img src="${src}pocket-back.${ext}" alt="" style="${box(-20, -20, w + 40, h + 40, 'object-fit:cover')}">${list.map(([name, tall, x, y, k]) => `<div class="handheld" style="${box(x, y, 455, 950.3, `transform:scale(${k})`)}"><img src="${src}pocket-body.${ext === 'jpg' ? 'webp' : ext}" alt="" style="${box(0, 0, 455, 950.3)}">
      <div class="glass" style="${box(26.5, 38.1, 402, 874)}"><div style="${box(0, 62, 402, 812, 'overflow:hidden')}"><img class="sheet" src="${src}${name}.${ext}" alt="" style="${box(0, 0, 402, tall)}"></div><img src="${src}pocket-menu.${ext}" alt="" style="${box(0, 62, 402, 67)}"><div class="first" style="${box(0, 0, 402, 129, 'background:#f6f6ec')}"><img src="${src}pocket-menu-top.${ext}" alt="" style="${box(0, 62, 402, 67)}"></div>
      <img src="${src}pocket-status.${ext === 'jpg' ? 'webp' : ext}" alt="" style="${box(0, 0, 402, 62.2)}"><div style="${box(153.5, 14.5, 95, 37.5, 'border-radius:19px;background:#040406')}"></div><img src="${src}pocket-safari.${ext === 'jpg' ? 'webp' : ext}" alt="" style="${box(0, 762, 402, 112)}"></div></div>`).join('')}</div>`,
    find: el => [...el.querySelectorAll('.handheld')].map(e => ({ sheet: e.querySelector('.sheet'), first: e.querySelector('.first') })),
    draw(p, t) { list.forEach(([name, , , , , keys], i) => { const y = at(keys, t, glide); set(p[i].sheet, 'transform', `translateY(${(-y).toFixed(2)}px)`); set(p[i].first, 'opacity', name === 'pocket-1' ? (1 - part(y, 60, 160)).toFixed(3) : '0'); }); }
  });
  const POCKET = [[[1, 0], [2.7, 966], [5.4, 966], [6.8, 1660], [11, 1660], [14.2, 0]], [[2.2, 0], [3.7, 543], [7.2, 543], [8.4, 1052], [12.4, 1052], [14.8, 0]], [[3.2, 157], [4.7, 558], [8.2, 558], [9.9, 2011], [11.7, 2011], [12.8, 2500], [14.2, 2500], [17, 157]]]; // stops: headings and pictures start just below the menu
  // The start page of hydration.net, 1512 x 982. Every position and time below is measured on the site or copied from its code
  const curve = x => { let u = x; for (let i = 0; i < 6; i++) { const v = 1 - u; u -= (.6 * v * v * u + .9 * v * u * u + u ** 3 - x) / (.6 * v * v + .6 * v * u + 2.1 * u * u || 1); } const v = 1 - u; return 1.95 * v * v * u + 2.7 * v * u * u + u ** 3; }; // cubic-bezier(.2, .65, .3, .9)
  const part = (x, a, b) => Math.min(1, Math.max(0, (x - a) / (b - a))), out = x => 1 - (1 - x) ** 3;
  const set = (el, name, value) => { const old = el.now || (el.now = {}); if (old[name] !== value) el.style[name] = old[name] = value; };
  const line = (x, y, w, h, look, text, more = '') => `<span class="${look}" style="${box(x, y, w, h, `line-height:${h}px;${more}`)}">${text}</span>`;
  const TITLE = [['A secure home for', 'serif title', 224.2, 105, [333.8, 425, 473.3, 525.9, 576.8, 633.7, 677.7, 756.4, 815.8, 872.3, 967, 1045.7, 1077.7, 1134.2]], ['your onchain capital.', 'serif title thin', 307.1, 102, [278.1, 325.5, 381.2, 436.9, 511.5, 567.3, 626.1, 678, 736.6, 794.5, 820.2, 908.5, 960.3, 1018.2, 1075.8, 1101.5, 1128.9, 1186.8, 1213.2]]];
  const NAV = [['Productive yield', 391.4], ['Strategies', 522], ['Why Hydration', 614.5], ['Security', 735], ['HDX', 814.3], ['Community', 866.5], ['Docs', 966.2], ['Explorer', 1023.8]];
  const NUMBERS = [['$', 41.7, 'Total Capital Allocated'], ['$', 3.3, 'Total Yield Earned'], ['$', 3.5, 'Total Protocol Revenue Generated'], ['', 9.9, 'Total HOLLAR Issued']];
  const TOUR = Array(8).fill(0); // the page below its start, in eight pictures
  const TRIP = [[8.6, 0], [10.1, 1002], [11.6, 1002], [13.2, 3322], [14.6, 3322], [16.3, 5046], [17.6, 5046], [18.6, 5716], [20, 5716], [21, 6634], [22.4, 6634], [23.3, 7477], [24.6, 7477], [27.4, 0]]; // second, how far down
  const LOGO = `<svg width="118.3" height="23.5" viewBox="0 0 252 50" fill="#240E32"><path d="M90.8 39C90.8 39.3 90.6 39.4 90.1 39.4C87.2 39.2 84.9 39.2 82.1 39.4C81.6 39.4 81.3 39.3 81.3 39C81.3 38.8 81.6 38.5 82 38.3C82.7 38.1 82.9 37.4 82.9 35.8V27.5H70.8V35.8C70.8 37.4 70.9 38.1 71.6 38.3C72.1 38.5 72.3 38.8 72.3 39C72.3 39.3 72.1 39.4 71.6 39.4C68.7 39.2 66.4 39.2 63.5 39.4C63 39.4 62.8 39.3 62.8 39C62.8 38.8 63 38.6 63.5 38.3C64.2 38.1 64.3 37.4 64.3 35.8V14.3C64.3 12.7 64.2 12.1 63.5 11.8C63 11.6 62.8 11.4 62.8 11.2C62.8 10.8 63 10.7 63.5 10.7C66.4 10.9 68.7 10.9 71.6 10.7C72.1 10.7 72.3 10.8 72.3 11.2C72.3 11.4 72.1 11.6 71.6 11.8C70.9 12.1 70.8 12.7 70.8 14.3V25.8H82.9V14.3C82.9 12.7 82.7 12.1 82 11.8C81.6 11.6 81.3 11.4 81.3 11.2C81.3 10.8 81.6 10.7 82.1 10.7C84.9 10.9 87.2 10.9 90.1 10.7C90.6 10.7 90.8 10.8 90.8 11.2C90.8 11.4 90.6 11.6 90.1 11.8C89.5 12.1 89.3 12.7 89.3 14.3V35.8C89.3 37.4 89.5 38.1 90.1 38.3C90.6 38.5 90.8 38.8 90.8 39V39ZM114.5 17.2C114.5 17.6 114.3 17.8 113.9 17.9C113 18 112.1 19.1 111.3 21.1L104.2 39C103.7 40.3 103.2 41.2 102.9 42C102.5 42.7 102 43.5 101.4 44.3C100.2 46 98.6 46.8 96.7 47C94.7 47.2 93.3 46.7 92.5 45.5C91.9 44.5 91.9 43.7 92.5 43C92.7 42.7 93 42.5 93.3 42.4C94.9 41.8 95.2 42.1 96.3 42.6C96.9 42.8 97.4 43 97.7 43C99.4 43.2 100.9 42.1 101.9 39.6L93.3 20.4C92.7 19 92.6 18.8 92.3 18.4C92.1 18.2 91.9 18 91.7 17.9C91.2 17.7 91 17.5 91 17.2C91 17 91.2 16.8 91.7 16.9C94.7 17 96.8 17 99.8 16.9C100.3 16.8 100.6 17 100.6 17.2C100.6 17.5 100.3 17.7 99.9 17.9C99.1 18.2 99.1 18.8 99.8 20.4L104.6 32.9C107.5 25.8 109 21.8 109.3 21.1C110.1 19.2 110 18.1 108.8 17.9C107.9 17.6 107.9 16.9 108.9 16.9C110.2 16.9 111.1 17 111.5 17C111.7 17 112.5 16.9 113.8 16.9C114.2 16.8 114.5 17 114.5 17.2H114.5ZM137.3 38.6C137.3 38.9 137.1 39.1 136.6 39.1C133.8 39.2 131.8 39.3 130.4 39.4C130 39.5 129.7 39.3 129.7 38.8V35.8C128.3 38.5 125.9 39.9 122.6 39.9C119.6 39.9 117.1 38.8 115.3 36.5C113.5 34.2 112.7 31.1 112.8 27.1C112.9 23.5 114 20.8 116.2 18.8C118.4 16.9 121 16.1 124.2 16.5C126.7 16.7 128.6 18 129.7 20.1V16.2C129.7 14.8 129.4 13.9 128.9 13.7C128.4 13.5 128.2 13.3 128.2 13C128.2 12.7 128.4 12.5 128.9 12.3C131.1 11.9 133.1 11.3 135 10.3C135.4 10.1 135.7 10.3 135.7 10.7V35.6C135.7 37.1 135.9 37.7 136.6 38C137.1 38.2 137.3 38.5 137.3 38.6ZM129.8 28.8V26.9C129.6 21.2 127.4 18.2 124 18.4C122.4 18.4 121.2 19.4 120.3 21.3C119.4 23.2 119 25.6 119 28.4C119 31.3 119.6 33.5 120.7 35.1C121.8 36.7 123.2 37.5 124.8 37.4C127.8 37.3 129.6 34.3 129.8 28.8ZM156.4 18.7C157 19.9 157 21 156.3 22.1C155.8 22.9 155 23.4 154 23.3C152.6 23.3 151.9 22.3 151.7 21.4C151.6 20.4 150.8 19.3 149.3 19.3C147.5 19.3 146.5 21.3 146.5 25.2V35.8C146.5 37.4 146.9 38.1 147.9 38.4C148.4 38.5 148.6 38.7 148.6 39C148.6 39.3 148.3 39.4 147.8 39.4C144.8 39.2 142.6 39.2 139.7 39.4C139.2 39.4 138.9 39.3 138.9 39C138.9 38.8 139.2 38.5 139.7 38.3C140.2 38.1 140.5 37.3 140.5 35.8V22.7C140.5 21.2 140.2 20.4 139.7 20.2C139.2 20 138.9 19.8 138.9 19.5C138.9 19.2 139.1 19 139.5 19C141.5 18.5 143.5 17.8 145.4 16.9C145.8 16.6 146.1 16.7 146.2 17.3L146.4 20.5V20.6C147.4 17.8 149.1 16.3 151.7 16.3C154.1 16.3 155.6 17.1 156.4 18.7V18.7ZM177.9 38.9C177.9 39.2 177.6 39.4 177.1 39.4H176.6C175.6 39.4 175.5 39.4 174.4 39.3C173.9 39.2 173.5 39.1 173.2 39C172.2 38.4 171.1 37.7 170.8 35.8C169.5 38.4 166.7 39.9 163.5 39.9C159.2 39.9 156.7 37.7 156.6 34.5C156.3 29.7 160.7 27.6 164.4 26.8C166.9 26.1 169.7 25.4 170.7 24.7V24.1C170.7 19.4 170 17.4 167.3 17.4C161.9 17.4 165.7 24 160.9 23.7C159.9 23.7 159.2 23.1 158.9 22.2C158.5 21 158.8 19.8 159.9 18.7C161.4 17.1 163.8 16.3 167.3 16.3C173.4 16.3 176.6 18.9 176.6 24.6C176.6 25 176.6 26.6 176.6 29.6C176.7 32.6 176.7 34.5 176.7 35.3C176.7 36.9 176.8 37.8 177.1 38.2C177.5 38.5 177.9 38.6 177.9 38.9H177.9ZM170.6 32.4L170.7 26.6C170.3 26.8 169.6 27.2 168.5 27.6C167.5 28 166.5 28.5 165.7 28.9C164.1 29.7 162.5 31.4 162.6 33.6C162.8 35.4 164.3 36.5 166.2 36.5C168.9 36.5 170.6 34.6 170.6 32.4L170.6 32.4ZM190.4 37.8C189.4 39.2 187.9 39.8 185.8 39.8C182.4 39.8 180.7 38.1 180.7 34.6V18.5H179.3C178.9 18.5 178.7 18.2 178.7 17.6C178.7 17 178.8 16.9 179.3 16.9H179.8C181 16.9 182.1 16.4 183.1 15.6C184.2 14.7 184.9 13.7 185.3 12.5C185.4 12.1 185.6 11.9 186 11.9C186.4 11.9 186.7 12.1 186.7 12.6V16.9H189.9C190.2 16.9 190.4 17.1 190.4 17.6C190.4 18.2 190.3 18.5 189.9 18.5H186.7V34.9C186.7 36.4 187.1 37.3 187.9 37.4C188.1 37.5 188.7 37.3 189.5 37.1C190 36.8 190.2 36.8 190.4 36.9C190.6 37.1 190.6 37.4 190.4 37.8H190.4ZM201.4 39C201.4 39.3 201.2 39.4 200.7 39.4C199.2 39.3 198 39.3 196.8 39.3C195.6 39.3 194.4 39.3 193 39.4C192.5 39.4 192.3 39.3 192.3 39C192.3 38.8 192.5 38.5 193 38.3C193.7 38.1 193.8 37.4 193.8 35.8V22.7C193.8 21.2 193.7 20.5 193 20.2C192.5 20 192.3 19.8 192.3 19.5C192.3 19.3 192.5 19 193 18.9C195.2 18.4 197.2 17.8 199.1 16.9C199.6 16.6 199.9 16.7 199.9 17.2V35.8C199.9 37.4 200 38.1 200.7 38.3C201.2 38.5 201.4 38.8 201.4 39V39ZM193.8 14.2C192.2 12.9 192.2 10.8 193.8 9.6C195.3 8.3 197.8 8.3 199.3 9.6C200.9 10.8 200.9 12.9 199.3 14.2C197.8 15.4 195.3 15.4 193.8 14.2ZM223 19.7C225.1 22 226.2 24.8 226.2 28.1C226.2 31.4 225.1 34.3 223 36.6C220.9 38.8 218 39.9 214.6 39.9C211.1 39.9 208.3 38.8 206.2 36.6C204.1 34.3 203 31.5 203 28.1C203.1 24.8 204.1 22 206.2 19.7C208.4 17.5 211.1 16.3 214.6 16.3C218 16.3 220.9 17.5 223 19.7H223ZM209.3 29C209.8 32 210.7 34.4 212 36.2C213.3 38.1 214.9 38.8 216.7 38.6C220.3 37.9 220.9 32.7 220 27.2C219.4 24.2 218.5 21.9 217.2 20C215.9 18.2 214.4 17.4 212.6 17.7C208.9 18.4 208.3 23.6 209.3 29ZM252 39C252 39.3 251.8 39.4 251.2 39.4C248.5 39.2 246.3 39.2 243.6 39.4C243.1 39.4 242.9 39.3 242.9 39C242.9 38.8 243.1 38.5 243.6 38.3C244.3 38.1 244.4 37.4 244.4 35.8V25.8C244.4 21.4 242.9 19.2 240 19.2C238.4 19.2 237.1 19.9 236.3 21.1C235.5 22.4 235.1 23.9 235.1 25.6V35.8C235.1 37.3 235.4 38.1 236 38.3C236.4 38.5 236.6 38.8 236.6 39C236.6 39.3 236.4 39.4 235.9 39.4C234.6 39.3 233.3 39.3 232.1 39.3C230.9 39.3 229.6 39.3 228.3 39.4C227.8 39.4 227.5 39.3 227.5 39C227.5 38.8 227.8 38.6 228.2 38.3C228.8 38.1 229.1 37.3 229.1 35.8V22.7C229.1 21.2 228.8 20.4 228.2 20.2C227.7 20 227.5 19.8 227.5 19.5C227.5 19.2 227.7 19 228.1 18.9C230.1 18.5 232.1 17.8 234 16.9C234.4 16.6 234.7 16.7 234.7 17.2L235 20.5L235 20.8C236.4 17.8 238.9 16.3 242.3 16.3C247.9 16.3 250.4 19.4 250.4 25.8V35.8C250.4 37.4 250.6 38.1 251.3 38.3C251.8 38.5 252 38.8 252 39H252ZM45.1 28.4C45.7 27.8 46.4 27.1 47.2 26.4C48.8 24.7 48.8 22.1 47.2 20.5L45.4 18.7C39.2 24.9 29.9 26.2 22.5 22.5C27.5 23.4 32.7 22.7 37.4 20.2C40.5 18.5 41 14.4 38.6 11.9L28.3 1.7C26 -0.6 22.3 -0.6 20.1 1.7L9 12.7C16.3 9.6 25 11 30.9 17C21.9 12.6 10.7 14.2 3.3 21.6C2.7 22.2 2 22.9 1.2 23.6C-0.4 25.3 -0.4 27.9 1.2 29.5L3 31.3C9.2 25.1 18.4 23.8 25.9 27.5C20.9 26.6 15.6 27.3 11 29.8C7.9 31.5 7.3 35.6 9.8 38.1L20.1 48.3C22.3 50.6 26 50.6 28.3 48.3L39.4 37.3C32.1 40.4 23.4 39 17.5 33C26.5 37.4 37.6 35.8 45.1 28.4L45.1 28.4Z"/></svg>`, EXT = `<svg width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M6 3H3.75A.75.75 0 0 0 3 3.75v8.5c0 .414.336.75.75.75h8.5a.75.75 0 0 0 .75-.75V10M9 3h4v4M13 3 7.5 8.5" stroke="#240E32" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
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
    // Page: starts while it is still loading and everything enters as on the site, once. Then it scrolls: the picture fills the frame, the numbers count up, and on through
    // the page with a stop at each part, down to the footer and back up. Every next round starts with the page as it stands (again), so the entrance doesn't repeat
    // first: it starts here, right before the first letter, so it moves the moment the slide is in front
    // rest: with reduced motion the slide stands still at this second, with the page loaded
    page: {
      round: 29, again: 3.6, fresh: true, first: .7, rest: 3.6, html: src => `<div class="landing" style="${box(-1, -1, 1514, 984, 'overflow:hidden;border-radius:26px;background:#f6f6ec')}"><div style="${box(1, 1, 1512, 982)}"><div class="sheet" style="${box(0, 0, 1512, 982)}">
        <div class="view" style="${box(0, 0, 1512, 982)}"><div class="scene" style="${box(0, 0, 1512, 982)}"><img src="${src}water-a.${ext}" alt="" style="${box(0, 0, 1512, 982)}"><img class="ripple" src="${src}water-b.${ext}" alt="" style="${box(0, 690, 1512, 292)}"></div></div>
        <div class="intro" style="${box(0, 0, 1512, 982)}">${TITLE.map(([text, look, y, h, xs]) => { let i = 0; return [...text].map((c, n) => c === ' ' ? '' : line(xs[i++], y, 100, h, look, c).replace('<span', `<span data-n="${n}"`)).join(''); }).join('')}
          <div class="copy" style="${box(0, 0, 1512, 982)}">${line(423.4, 433.1, 680, 27, 'sans big', 'Earn sustainable yield through strategies built on productive')}${line(391.8, 461, 740, 27, 'sans big', 'assets, enhanced by DeFi, and protected by cutting-edge security.')}</div>
          <div class="go" style="${box(627.5, 520.9, 257, 48, 'border-radius:32px;background:#e53e76;line-height:48px')}">${line(71.1, 14, 130, 19, 'sans', 'Launch the app', 'color:#fff;font-size:16px')}</div></div>
        <div class="social" style="${box(0, 0, 1512, 982)}"><img src="${src}socials.svg" alt="" style="${box(121, 916, 268, 28)}"><div style="${box(1094.9, 910, 296.2, 40, 'border-radius:8px;background:#f6f6ec')}">${line(16, 12, 95, 16, 'sans', 'SUPPORTING', 'font-size:14px;font-weight:500')}<img src="${src}wallets.svg" alt="" style="${box(117.1, 4, 176, 32)}"></div></div>
        <div class="stats" style="${box(0, 0, 1512, 982)}">${line(681.6, 775.2, 160, 24, 'serif', 'Capital at work', 'font-size:20px;letter-spacing:-.4px')}${NUMBERS.map(([, , name], i) => `<div class="stat" style="${box(156 + 310 * i, 817.4, 280, 100)}">${line(0, 0, 280, 80, 'serif number', '')}${line(0, 79.3, 280, 17, 'serif', name, 'font-size:14.4px;letter-spacing:-.288px;opacity:.75')}</div>`).join('')}</div>
        ${TOUR.map((_, i) => `<img data-later src="${src}tour-${i + 1}.${ext}" alt="" style="${box(0, 981.5 + i * 934.63, 1512, 935.2)}">`).join('')}</div>
        <div style="${box(80, 16, 1352, 56, 'border-radius:32px;background:#f6f6ec')}"></div><div class="bar" style="${box(80, 16, 1352, 56, 'border-radius:32px;background:#fff;opacity:0')}"><div style="${box(1193, 4, 155, 48, 'border-radius:32px;background:#e53e76')}">${line(20.1, 14.5, 130, 19, 'sans', 'Launch the app', 'color:#fff;font-size:16px')}</div></div><div style="${box(96, 32.3, 118.3, 23.5)}">${LOGO}</div>${NAV.map(([text, x]) => line(x, 36, 120, 16, 'sans', text, 'font-size:14px;font-weight:500')).join('')}<div style="${box(1084.1, 38, 12, 12)}">${EXT}</div></div></div>`,
      find: el => { const one = q => el.querySelector(q); return { letters: [...el.querySelectorAll('.title')].map(e => [e, e.dataset.n * .032 + (e.classList.contains('thin') ? .32 : 0)]), copy: one('.copy'), go: one('.go'), view: one('.view'), scene: one('.scene'), ripple: one('.ripple'), intro: one('.intro'), social: one('.social'), stats: one('.stats'), sheet: one('.sheet'), bar: one('.bar'), stat: [...el.querySelectorAll('.stat')] }; },
      draw(p, t) {
        // Load: as on the site
        const enter = (el, wait, takes, y) => { const v = curve(part(t - .7, wait, wait + takes)); set(el, 'opacity', v.toFixed(3)); set(el, 'transform', `translateY(${(y * (1 - v)).toFixed(2)}px)`); return v; };
        p.letters.forEach(([el, wait]) => enter(el, wait, .45, 18)); enter(p.copy, .94, .65, 12); enter(p.go, 1.08, .65, 10); enter(p.scene, .55, 1.05, 22);
        set(p.ripple, 'opacity', (.5 - .5 * Math.cos(t * 2 * Math.PI / 3.175)).toFixed(3)); // 8 waves in one round, so nothing jumps
        // Further down: the whole page moves up under the menu, which turns white and gets its button
        const down = at(TRIP, t, glide); set(p.sheet, 'transform', `translateY(${(-down).toFixed(2)}px)`); set(p.bar, 'opacity', part(down, 380, 620).toFixed(3));
        // The start: s is how far its picture has grown, 0 to 1
        const s = at([[4.2, 0], [7.2, .72], [26.2, .72], [28.4, 0]], t, glide), open = 1 - part(s, 0, .16);
        set(p.view, 'clipPath', `inset(${(648.1 * open).toFixed(1)}px ${(105.8 * open).toFixed(1)}px 0 round ${(44 * open).toFixed(1)}px ${(44 * open).toFixed(1)}px 0 0)`); set(p.view, 'transform', `scale(${(1.002 + .13 * s).toFixed(4)})`);
        set(p.intro, 'transform', `translateY(${(18.9 * part(s, .32, .68)).toFixed(2)}px)`);
        const seen = enter(p.social, 1.18, .7, 10); set(p.social, 'opacity', (seen * (1 - part(s, .06, .23))).toFixed(3));
        set(p.stats, 'opacity', part(s, .22, .36).toFixed(3)); set(p.stats, 'transform', `translateY(${(42 * (1 - part(s, .22, .4))).toFixed(2)}px)`);
        p.stat.forEach((el, i) => {
          const v = out(part(s, .3 + i * .018, .58 + i * .018)), [sign, goal] = NUMBERS[i], n = v * goal, number = el.firstChild, text = sign + (n < .0005 ? '0' : n < 1 ? Math.round(n * 1000) + 'K' : n.toFixed(1) + 'M');
          set(el, 'opacity', (.25 + .75 * v).toFixed(3)); set(el, 'transform', `translateY(${(16 * (1 - v)).toFixed(2)}px)`); set(number, 'filter', v < 1 && s > .2 ? `blur(${(10 * (1 - v)).toFixed(1)}px)` : 'none'); if (number.textContent !== text) number.textContent = text;
        });
      }
    },
    pocket: pocket(2600, 1462, [['pocket-1', 2700, 292, 118, 1.4, POCKET[0]], ['pocket-2', 1864, 981.5, -52, 1.4, POCKET[1]], ['pocket-3', 3312, 1671, 118, 1.4, POCKET[2]]]),
    pocket_mobile: pocket(1400, 1400, [['pocket-1', 2700, 82, 62, 1.3, POCKET[0]], ['pocket-3', 3312, 726.5, 128, 1.3, POCKET[2]]]),
    // The other sections of the page in two columns that drift past each other (not on a slide since 2027-01-01)
    columns: pages([
      ['left', 160, 0, 1115, 1462, -264, 600, 0],
      ['right', 1325, 0, 1115, 1462, 893, 30, 0]
    ], 1.4),
    columns_mobile: pages([
      ['left', 60, 0, 960, 1400, -190, 380, 0],
      ['right', 1060, 0, 960, 1400, 630, 60, 0]
    ], 1.4),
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
    const card = layer.parentElement, src = layer.dataset.src.replace(/plaant-ui\/$/, /^(page|pocket|columns)$/.test(layer.dataset.phoneUi) ? 'hydration-ui/' : 'plaant-ui/'), slide = card.closest('.project-slide-item'); // slide: in the main page slider, only the one in front moves
    const { rest, fresh, again, first = 0 } = SCREENS[(PLACES[layer.dataset.phoneUi] || [['']])[0][0]] || {}; let screens = [], now = '', made, on = false, frame = 0, clock = first, last = 0, entered = false;
    const picture = () => [...card.querySelectorAll('img')].find(img => !layer.contains(img) && img.offsetParent && img.naturalWidth);
    // Lays the layer exactly over the picture, which fills the card and may be cropped or zoomed a little
    const fit = () => {
      const img = picture(); if (!img) return;
      const a = card.getBoundingClientRect(), b = img.getBoundingClientRect(), wide = square.matches ? [1400, 1400] : [2600, 1462], k = Math.max(b.width / wide[0], b.height / wide[1]);
      layer.style.transform = `translate(${b.left - a.left - card.clientLeft + (b.width - wide[0] * k) / 2}px,${b.top - a.top - card.clientTop + (b.height - wide[1] * k) / 2}px) scale(${k})`;
    };
    const build = () => { const name = layer.dataset.phoneUi + (square.matches ? '_mobile' : ''); return name === now ? made : (made = make(now = name)); }; // everyone who asks waits for the same one
    const make = async name => {
      layer.classList.remove('is-ready');
      await known; if (now !== name) return;
      layer.innerHTML = PLACES[name].map(([screen]) => `<div class="phone-ui-screen">${SCREENS[screen].html(src)}</div>`).join('');
      PLACES[name].forEach(([, m], i) => [...layer.children[i].children].forEach(part => tilt(part, m)));
      screens = PLACES[name].map(([screen], i) => ({ ...SCREENS[screen], parts: SCREENS[screen].find(layer.children[i]), late: i * 1.3 })); reset(); fit();
      // Shows only when its pictures and letters are there, so nothing flickers
      await Promise.all([...layer.querySelectorAll('img:not([data-later])')].map(img => img.decode().catch(() => {})).concat((name.startsWith('page') ? ['500 20px LandingSerif', 'italic 400 20px LandingSerif', '400 20px LandingSans'] : /^(columns|pocket)/.test(name) ? [] : ['600 20px PhoneUI', '500 20px PhoneUI']).map(f => document.fonts.load(f).catch(() => {}))));
      if (now === name) { layer.classList.add('is-ready'); fit(); }
    };
    const draw = () => screens.forEach(s => { const t = Math.max(0, clock - s.late); s.draw(s.parts, t < s.round ? t : s.again ? s.again + (t - s.again) % (s.round - s.again) : t % s.round); });
    const tick = time => { clock += Math.min(.05, (time - last) / 1000); if (again && clock > 3) entered = true; last = time; draw(); frame = requestAnimationFrame(tick); };
    const run = () => { cancelAnimationFrame(frame); layer.hidden = still.matches && !rest; if (still.matches && rest && screens.length) { clock = rest; draw(); } if (!on || still.matches || !layer.classList.contains('is-ready')) return; last = performance.now(); frame = requestAnimationFrame(tick); };
    const start = async anew => { if ((still.matches && !rest) || !picture()) return; await build(); if (anew && fresh) reset(); run(); };
    const reset = () => { clock = entered ? again : first; draw(); }; // the entrance plays once per visit
    layer.at = t => { cancelAnimationFrame(frame); on = false; clock = t; draw(); }; // for the checks
    // The landing page (fresh) starts when half of it shows. Once it is out of view it goes back to its start, so it never jumps when it returns
    const enough = slide || fresh ? .5 : .15;
    new IntersectionObserver(entries => { const e = entries.at(-1), before = on; on = e.isIntersecting && e.intersectionRatio >= enough; on ? before || start(true) : run(); if (fresh && !still.matches && e.intersectionRatio < .15) reset(); }, { threshold: fresh ? [.15, enough] : enough }).observe(card);
    // Its letters and pictures (about 100 KB) are there before the slide is: in the slider once someone uses the page, on the project page when it is a screen away
    let wanted = false; const ahead = () => { wanted = true; if (picture()) build().then(run); }; // no still picture yet: once it has loaded
    if (fresh && !navigator.connection?.saveData) {
      if (slide) (window.folioTouched || Promise.resolve()).then(ahead);
      else new IntersectionObserver((entries, near) => { if (entries.some(e => e.isIntersecting)) { near.disconnect(); ahead(); } }, { rootMargin: '100% 0px' }).observe(card);
    }
    card.querySelectorAll('picture img, :scope > img').forEach(img => img.addEventListener('load', () => { fit(); if (on) start(); else if (wanted) ahead(); }));
    new ResizeObserver(() => { fit(); if (on) start(); }).observe(card);
    [still, square].forEach(q => q.addEventListener('change', () => { if (on) start(); else if (wanted) ahead(); run(); }));
  });
})();
