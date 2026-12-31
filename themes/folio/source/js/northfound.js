// Live slides for Northfound: the logo draws itself, and the real landing page runs in its own slide. No video.
// The shapes come from the Figma file "Northfound" (page Brand, frame Logo). Each scene is a drawing for a moment t in seconds, and starts over after `round`.
// Runs only while its slide is on screen. With reduced motion each scene shows one finished moment (`still`).
(() => {
  const SRC = document.currentScript.dataset.src || '/images/work/northfound/';
  // The mark in its own 211.346 box, on a 32-part grid (U). Every curve is part of a true circle, so it sits exactly on the lines of the construction slide:
  // the stem is 11 parts, the big curve a quarter circle of 21 around (32, 11), the star the gap between four circles of 5.5 around (5.5 or 16.5, 1 or 12)
  const S = 211.346, U = S / 32, CX = 11 * U, CY = 6.5 * U, R = 5.5 * U; // size, one part, middle and reach of the star
  const NECK = [11.010423, 11.661556]; // where the big curve meets the star
  const to = (x, y) => `${(x * U).toFixed(4)} ${(y * U).toFixed(4)}`, arc = (r, turn, x, y) => `A${(r * U).toFixed(4)} ${(r * U).toFixed(4)} 0 0 ${turn} ${to(x, y)}`;
  const MARK = `M${to(32, 32)}${arc(21, 1, ...NECK)}${arc(5.5, 1, 16.5, 6.5)}${arc(5.5, 1, 11, 1)}${arc(5.5, 1, 5.5, 6.5)}${arc(5.5, 1, 11, 12)}L${to(11, 32)}L${to(0, 32)}L0 0L${to(32, 0)}Z`;
  const BODY = `M${to(11, 12)}L${to(11, 32)}L${to(0, 32)}L0 0L${to(32, 0)}L${to(32, 32)}${arc(21, 1, ...NECK)}`; // everything but the star
  const WORD = ['M302.9 193.2V58.3H323.3L389.1 136.4C390.6 138.2 392.1 140 393.5 142C395 143.8 396.5 145.6 397.9 147.5C397.5 144.7 397.3 141.4 397.2 137.5C397 133.5 397 129.6 397 125.6V58.3H421.6V193.2H404.1L335.8 112.1C334.3 110.3 332.8 108.5 331.2 106.7C329.8 104.7 328.4 102.8 327 100.9C327.4 103.7 327.6 107.1 327.7 111.1C327.9 115 327.9 118.9 327.9 122.9V193.2H302.9Z','M490.4 195.8C480.2 195.8 471 193.4 462.9 188.6C454.8 183.9 448.4 177.6 443.8 169.7C439.3 161.8 437 152.9 437 143.3C437 133.7 439.3 124.9 443.8 116.9C448.4 108.9 454.8 102.6 462.9 97.8C471 93 480.2 90.7 490.4 90.7C500.8 90.7 510 93 518 97.8C526.1 102.6 532.4 108.9 536.9 116.9C541.5 124.9 543.8 133.7 543.8 143.3C543.8 152.9 541.5 161.8 536.9 169.7C532.4 177.6 526.1 183.9 518 188.6C510 193.4 500.8 195.8 490.4 195.8ZM490.4 172C496 172 500.8 170.7 504.9 168.2C509 165.5 512.2 161.9 514.3 157.6C516.7 153.2 517.8 148.4 517.8 143.3C517.8 138 516.7 133.2 514.3 128.8C512.2 124.5 509 121 504.9 118.4C500.8 115.7 496 114.4 490.4 114.4C484.9 114.4 480.1 115.7 476 118.4C471.9 121 468.6 124.5 466.3 128.8C464.1 133.2 463.1 138 463.1 143.3C463.1 148.4 464.1 153.2 466.3 157.6C468.6 161.9 471.9 165.5 476 168.2C480.1 170.7 484.9 172 490.4 172Z','M557.3 193.2V93H582.5V112.1C584.2 104.9 587.6 99.4 592.8 95.7C597.9 91.8 604.8 90.2 613.6 90.7V115.2H609.9C602.5 115.2 596.2 117.5 591 122.3C585.9 127 583.3 133.6 583.3 142V193.2H557.3Z','M664.4 193.2C654.5 193.2 646.9 190.8 641.7 185.9C636.4 181 633.8 173.1 633.8 162.2V115.2H619.7V93H633.8V72.7L659.8 70V93H681V115.2H659.8V160.9C659.8 167 662.5 170.1 667.9 170.1H678.7V193.2H664.4Z','M691.6 193.2V52.5H717.7V106.9C723.1 96.1 733.1 90.7 747.9 90.7C755.1 90.7 761.6 92.3 767.4 95.7C773.2 99 777.8 103.8 781.1 110C784.4 116.1 786.1 123.4 786.1 131.9V193.2H760.1V138.3C760.1 129.6 758.1 123.3 754.1 119.4C750.1 115.4 744.9 113.4 738.5 113.4C733 113.4 728.1 115.4 723.8 119.4C719.7 123.3 717.7 129.6 717.7 138.3V193.2H691.6Z','M808 193.2V115.2H793.9V93H808V86.2C808 76.1 811 67.9 817.1 61.7C823.1 55.6 831.2 52.5 841.4 52.5H852.2V74.7H845.4C837.8 74.7 834 78.7 834 86.6V93H854.5V115.2H834V193.2H808Z','M909.8 195.8C899.5 195.8 890.3 193.4 882.2 188.6C874.1 183.9 867.8 177.6 863.1 169.7C858.6 161.8 856.4 152.9 856.4 143.3C856.4 133.7 858.6 124.9 863.1 116.9C867.8 108.9 874.1 102.6 882.2 97.8C890.3 93 899.5 90.7 909.8 90.7C920.2 90.7 929.4 93 937.4 97.8C945.5 102.6 951.8 108.9 956.3 116.9C960.9 124.9 963.2 133.7 963.2 143.3C963.2 152.9 960.9 161.8 956.3 169.7C951.8 177.6 945.5 183.9 937.4 188.6C929.4 193.4 920.2 195.8 909.8 195.8ZM909.8 172C915.3 172 920.1 170.7 924.2 168.2C928.4 165.5 931.5 161.9 933.7 157.6C936 153.2 937.2 148.4 937.2 143.3C937.2 138 936 133.2 933.7 128.8C931.5 124.5 928.4 121 924.2 118.4C920.1 115.7 915.3 114.4 909.8 114.4C904.3 114.4 899.4 115.7 895.3 118.4C891.2 121 888 124.5 885.7 128.8C883.5 133.2 882.4 138 882.4 143.3C882.4 148.4 883.5 153.2 885.7 157.6C888 161.9 891.2 165.5 895.3 168.2C899.4 170.7 904.3 172 909.8 172Z','M1013.9 195.6C1006.7 195.6 1000.2 193.9 994.4 190.5C988.6 187.2 984 182.4 980.7 176.3C977.4 170 975.7 162.7 975.7 154.3V93H1001.7V147.9C1001.7 156.5 1003.4 162.8 1006.9 166.8C1010.4 170.8 1015.3 172.8 1021.8 172.8C1027.3 172.8 1032.1 170.8 1036.2 166.8C1040.5 162.8 1042.6 156.5 1042.6 147.9V93H1068.6V193.2H1043.3V178.2C1040.9 184 1037.3 188.4 1032.6 191.3C1027.9 194.1 1021.7 195.6 1013.9 195.6Z','M1085.9 193.2V93H1111.5V107.6C1116.8 96.3 1127 90.7 1142.2 90.7C1149.4 90.7 1155.9 92.3 1161.7 95.7C1167.5 99 1172 103.8 1175.4 110C1178.7 116.1 1180.4 123.4 1180.4 131.9V193.2H1154.3V138.3C1154.3 129.6 1152.3 123.3 1148.4 119.4C1144.4 115.4 1139.2 113.4 1132.8 113.4C1127.2 113.4 1122.3 115.4 1118.1 119.4C1114 123.3 1111.9 129.6 1111.9 138.3V193.2H1085.9Z','M1242.5 195.8C1233.4 195.8 1225.1 193.4 1217.5 188.8C1210 184.1 1204 177.8 1199.5 169.9C1195.2 161.9 1193 153.1 1193 143.5C1193 136.3 1194.3 129.6 1196.8 123.3C1199.4 116.8 1203 111.2 1207.5 106.5C1212 101.6 1217.2 97.8 1223.1 95.1C1229.1 92.3 1235.6 90.9 1242.5 90.9C1251.2 90.9 1257.9 92.5 1262.8 95.7C1267.7 98.9 1271.5 103.1 1274.2 108.4V52.5H1300.2V193.2H1274.9V176.9C1272.2 182.5 1268.4 187.1 1263.4 190.5C1258.5 194 1251.5 195.8 1242.5 195.8ZM1246.8 172.2C1252.6 172.2 1257.5 170.9 1261.6 168.4C1265.9 165.7 1269.1 162.1 1271.5 157.8C1273.8 153.4 1274.9 148.6 1274.9 143.5C1274.9 138.2 1273.8 133.4 1271.5 129C1269.1 124.7 1265.9 121.1 1261.6 118.4C1257.5 115.7 1252.6 114.4 1246.8 114.4C1241.3 114.4 1236.4 115.7 1232.1 118.4C1228 121 1224.8 124.5 1222.5 128.8C1220.2 133.2 1219 138 1219 143.3C1219 148.3 1220.2 153.1 1222.5 157.6C1224.8 161.9 1228 165.5 1232.1 168.2C1236.4 170.9 1241.3 172.2 1246.8 172.2Z']; // N o r t h f o u n d, next to a mark at 16.2, 20
  const NIGHT = '#00192c', DEEP = '#003a56', TEAL = '#156478', SKY = '#98d6f7', MIST = '#cfe8f5', LINE = '#5d889e';

  const clamp = x => Math.min(1, Math.max(0, x));
  const io = x => x < .5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2, out = x => 1 - (1 - x) ** 4, glide = x => (1 - Math.cos(Math.PI * x)) / 2;
  const back = x => 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2;
  const part = (t, from, long, ease = io) => ease(clamp((t - from) / long)); // 0 to 1 between two moments
  const mix = (a, b, p) => a + (b - a) * p;
  const at = (keys, t, ease = glide) => { let i = 1; while (i < keys.length - 1 && t > keys[i][0]) i++; const [a, u] = keys[i - 1], [b, v] = keys[i]; return mix(u, v, ease(clamp((t - a) / (b - a)))); };

  // The star with its middle handles pulled in or out (m = 1 is the real one, eight arcs of 45 degrees)
  const MID = R * (1 - Math.SQRT1_2), TIP = R * 4 / 3 * Math.tan(Math.PI / 16), PULL = TIP * Math.SQRT1_2; // middle points, handles at the tips and at the middle points
  const star = (m = 1) => {
    const d = MID, h = PULL * m, e = R - TIP, p = (x, y) => `${(CX + x).toFixed(3)} ${(CY + y).toFixed(3)}`, tips = [[0, -1], [1, 0], [0, 1], [-1, 0]], mids = [[1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1], [-1, -1, 1, -1]];
    return 'M' + p(0, -R) + mids.map(([x, y, u, v], i) => { const [a, b] = tips[i], [f, g] = tips[(i + 1) % 4]; return `C${p(a * e, b * e)} ${p(x * d - u * h, y * d - v * h)} ${p(x * d, y * d)}C${p(x * d + u * h, y * d + v * h)} ${p(f * e, g * e)} ${p(f * R, g * R)}`; }).join('') + 'Z';
  };

  let ids = 0;
  // Phones show square slides: the middle of the wide drawing
  const svg = (square, body, more = '') => `<svg viewBox="${square ? '448 0 1152 1152' : '0 0 2048 1152'}" preserveAspectRatio="xMidYMid slice" fill="none" ${more}>${body}</svg>`;
  const mist = id => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${MIST}"/><stop offset="1" stop-color="#fff"/></linearGradient>`;
  // A line that draws itself: p from 0 to 1 draws it, q from 0 to 1 takes it away from its start
  const trace = (line, p, q = 0) => { line.style.visibility = p <= .001 || q >= .999 ? 'hidden' : ''; line.style.strokeDasharray = `${Math.max(0, p - q)} 2`; line.style.strokeDashoffset = -q; };
  const each = (el, name) => [...el.querySelectorAll(name)], one = (el, name) => el.querySelector(name);

  const SCENES = {
    // Two cards, as in the Figma frame "Logo pair Mist". Left: the logo with one star of empty space around it, standing still (the user found it too much in motion).
    // Right: the lines and circles the mark is built from, then the mark. Phones show the cards one above the other
    pair: {
      round: 11.6, still: 6, color: 'transparent',
      html(square, id) {
        // Left, in the frame's own pixels: outer edge, mark, name, outer edge
        const q = 162.1 / S, X = [90, 145.81, 307.9, 366.02, 1132.19, 1188], Y = [439, 494.81, 657.18, 712.99], mid = (l, i) => (l[i] + l[i + 1]) / 2;
        const guides = X.map(x => `M${x} 0V1152`).join('') + Y.map(y => `M0 ${y}H1278`).join(''), stars = [mid(Y, 0), mid(Y, 2)].flatMap(y => [0, 2, 4].map(i => [mid(X, i), y]));
        const space = `<svg viewBox="0 0 1278 1152" preserveAspectRatio="xMidYMid slice" fill="none"><path d="M${X[0]} ${Y[0]}H${X[5]}V${Y[3]}H${X[0]}ZM${X[1]} ${Y[1]}V${Y[2]}H${X[4]}V${Y[1]}Z" fill="${SKY}" opacity=".45"/><path d="${guides}" stroke="${LINE}" stroke-width="2"/>
          <g fill="${DEEP}">${stars.map(([x, y]) => `<g transform="translate(${x} ${y}) scale(${q}) translate(${-CX} ${-CY})"><path d="${star()}"/></g>`).join('')}
          <g transform="translate(${X[1]} ${Y[1]}) scale(${q})"><path d="${MARK}"/><path transform="translate(-16.2 -20)" d="${WORD.join('')}"/></g></g></svg>`;
        // Right: the mark is 640 wide here, its middle at 1024|576. `far` is how far the lines go: the card, on phones a bit more, as its height varies there
        const k = 640 / S, x = 704, y = 256, sx = x + CX * k, sy = y + CY * k, cx = x + 640, cy = y + 11 * U * k, r = R * k, [w, h] = square ? [1330, 1074] : [750 / .66, 1152 / .66], L = 1024 - w / 2, T = 576 - h / 2, far = square ? 400 : 0, a = L - far, b = L + w + far, c = T - far, d = T + h + far;
        const slope = (x0, dir) => { const s = [c, d, dir * (a - x0), dir * (b - x0)].sort((m, n) => m - n); return `M${x0 + dir * s[1]} ${s[1]}L${x0 + dir * s[2]} ${s[2]}`; }; // 45 degrees through x0|0, cut at the card's edge
        const lines = [`M${x} ${c}V${d}`, `M${b} ${y}H${a}`, `M${sx} ${d}V${c}`, `M${a} ${y + 640}H${b}`, `M${cx} ${c}V${d}`, `M${b} ${sy}H${a}`, `M${a} ${cy}H${b}`, slope(sx - sy, 1), slope(sx + sy, -1), slope(cx + cy, -1)];
        const rounds = [[cx, cy, 21 * U * k], [1024, 576, 320 * Math.SQRT2], [sx, sy, r], [sx, sy, r * (Math.SQRT2 - 1)], [sx + r, sy - r, r], [sx + r, sy + r, r], [sx - r, sy + r, r], [sx - r, sy - r, r]];
        const built = `<svg viewBox="${L} ${T} ${w} ${h}" preserveAspectRatio="xMidYMid slice" fill="none"><clipPath id="${id}"><circle cx="${sx}" cy="${sy}" r="0"/></clipPath><g clip-path="url(#${id})"><path transform="translate(${x} ${y}) scale(${k})" d="${MARK}" fill="${DEEP}"/></g>
          <path class="edge" transform="translate(${x} ${y}) scale(${k})" d="${MARK}" pathLength="1" stroke="${DEEP}" stroke-width="${6 / k}" stroke-linejoin="round"/>
          <g stroke="${LINE}" stroke-width="3">${lines.map(l => `<path class="line" pathLength="1" d="${l}"/>`).join('')}${rounds.map(([a, b, c]) => `<path class="ring" pathLength="1" d="M${a - c} ${b}A${c} ${c} 0 1 1 ${a + c} ${b}A${c} ${c} 0 1 1 ${a - c} ${b}"/>`).join('')}</g></svg>`;
        return `<div class="nf-pair" style="--card:${MIST}"><div>${space}</div><div>${built}</div></div>`;
      },
      find: el => ({ lines: each(el, '.line'), rings: each(el, '.ring'), edge: one(el, '.edge'), hole: one(el, 'clipPath circle') }),
      draw(p, t) {
        p.lines.forEach((l, i) => trace(l, part(t, .15 + i * .11, 1.1), part(t, 8.7 + i * .05, .9)));
        p.rings.forEach((l, i) => trace(l, part(t, 1.1 + i * .16, 1.3), part(t, 8.5 + i * .07, 1)));
        trace(p.edge, part(t, 2.3, 1.8)); p.edge.style.opacity = 1 - part(t, 4.6, .4);
        p.hole.setAttribute('r', (900 * (part(t, 3.7, 1.3) - part(t, 10.4, .9))).toFixed(1));
      }
    },

    // A star lands, the mark opens around it and the name slides out from behind
    logo: {
      round: 8.8, still: 5, color: MIST,
      html(square, id) {
        return svg(square, `<defs>${mist(id + 'm')}<clipPath id="${id}"><circle cx="${CX}" cy="${CY}" r="0"/></clipPath><clipPath id="${id}w"><rect x="290" y="30" width="1030" height="175"/></clipPath></defs><rect width="2048" height="1152" fill="url(#${id}m)"/>
          <g transform="${square ? 'translate(1024 576) scale(.76) translate(-1024 -576)' : ''}"><g class="mark"><g clip-path="url(#${id})"><path d="${MARK}" fill="#000"/></g><path class="star" d="${star()}" fill="${TEAL}"/></g>
          <g transform="translate(361.7 450.3)" clip-path="url(#${id}w)">${WORD.map(d => `<path class="letter" d="${d}" fill="#000"/>`).join('')}</g></g>`);
      },
      find: el => ({ mark: one(el, '.mark'), star: one(el, '.star'), hole: one(el, 'clipPath circle'), door: one(el, 'clipPath rect'), letters: each(el, '.letter') }),
      draw(p, t) {
        const open = part(t, 1.1, 1.1) - part(t, 7.1, .8), side = part(t, 1.7, 1) - part(t, 6.7, .9), born = part(t, .2, .9, back) - part(t, 7.9, .6);
        const x = mix(1024 - S / 2, 377.9, side), edge = Math.max(290, x + S + 24 - 361.7); // the name only shows to the right of the mark
        p.mark.setAttribute('transform', `translate(${x.toFixed(2)} ${mix(576 - S / 2, 470.3, side).toFixed(2)})`);
        p.door.setAttribute('x', edge.toFixed(2)); p.door.setAttribute('width', (1320 - edge).toFixed(2));
        p.star.setAttribute('transform', `rotate(${(90 * (part(t, .2, 1, out) - 1) + 90 * part(t, 7.9, .7)).toFixed(2)} ${CX} ${CY}) translate(${CX} ${CY}) scale(${Math.max(0, born).toFixed(4)}) translate(${-CX} ${-CY})`);
        p.star.style.opacity = 1 - part(t, 1.7, .5) + part(t, 7, .4);
        p.hole.setAttribute('r', (225 * open).toFixed(2));
        p.letters.forEach((l, i) => l.setAttribute('transform', `translate(0 ${(190 * (1 - part(t, 1.95 + i * .055, .95, out)) + 190 * part(t, 6.4 + (9 - i) * .03, .6)).toFixed(2)})`));
      }
    },

    // Close to the star: points, handles, a little pull, then the view backs out to the finished mark
    wireframe: {
      round: 12.4, still: 8, color: NIGHT,
      html(square, id) {
        const grid = Array.from({ length: 33 }, (_, i) => `M${i * 64} 0V1152`).join('') + Array.from({ length: 19 }, (_, i) => `M0 ${8 + i * 64}H2048`).join('');
        return svg(square, `<defs><radialGradient id="${id}" cx=".5" cy="1.02" r=".98"><stop offset=".1" stop-color="#fff"/><stop offset="1" stop-color="${SKY}"/></radialGradient></defs><path class="grid" d="${grid}" stroke="${SKY}"/>
          <g class="view"><g class="help" stroke="${SKY}"><path d="M${CX} -90V160M-80 ${CY}H240M${CX - 95} ${CY - 95}l190 190M${CX + 95} ${CY - 95}l-190 190"/><circle cx="${CX}" cy="${CY}" r="${R}"/><circle cx="${CX}" cy="${CY}" r="${R * (Math.SQRT2 - 1)}"/></g>
          <path class="tint" fill="${SKY}" fill-rule="evenodd"/><path class="full" d="${MARK}" fill="url(#${id})"/><g class="wires" stroke="${SKY}" stroke-linejoin="round"><path class="outer" d="${BODY}" pathLength="1"/><path class="star" pathLength="1"/></g></g>
          <g class="arms" stroke="#fff" stroke-width="2">${'<path/>'.repeat(4)}</g><g class="ends" fill="#fff">${'<circle r="8"/>'.repeat(8)}</g><g class="nodes" fill="${NIGHT}" stroke="#fff" stroke-width="4">${'<rect width="18" height="18"/>'.repeat(9)}</g>`);
      },
      find: el => Object.assign(Object.fromEntries(['grid', 'view', 'help', 'tint', 'full', 'wires', 'outer', 'star'].map(n => [n, one(el, '.' + n)])), { arms: each(el, '.arms path'), ends: each(el, '.ends circle'), nodes: each(el, '.nodes rect') }),
      draw(p, t) {
        const far = part(t, 4.6, 1.9) - part(t, 9.4, 1.7), k = 9.6 * (2.04 / 9.6) ** far, x = mix(1024, 1024 + (CX - S / 2) * 2.04, far), y = mix(520, 576 + (CY - S / 2) * 2.04, far), spot = (a, b) => [x + (a - CX) * k, y + (b - CY) * k];
        const seen = part(t, .9, .8) - part(t, 11.2, .7), pull = 1 + .4 * (part(t, 2.5, .7) - part(t, 3.4, .8)), fill = part(t, 5.7, .9) - part(t, 9.2, .8), near = 1 - part(t, 4.9, .9) + part(t, 10, .8), shape = star(pull);
        p.view.setAttribute('transform', `translate(${(x - CX * k).toFixed(3)} ${(y - CY * k).toFixed(3)}) scale(${k.toFixed(5)})`);
        p.wires.setAttribute('stroke-width', 4 / k); p.help.setAttribute('stroke-width', 2 / k); p.help.setAttribute('stroke-dasharray', `${10 / k} ${10 / k}`);
        p.grid.style.opacity = .08 * near; p.help.style.opacity = .4 * near * seen;
        p.star.setAttribute('d', shape); p.tint.setAttribute('d', BODY + 'Z' + shape); p.tint.style.opacity = .1 * seen * (1 - fill);
        trace(p.star, part(t, .2, 1.4) - part(t, 11.2, .9)); trace(p.outer, part(t, .9, 1.5) - part(t, 11.1, .9));
        p.wires.style.opacity = 1 - part(t, 6.2, .6) + part(t, 9.1, .5); p.full.style.opacity = fill;
        const grow = part(t, 1.6, .7) - part(t, 11, .5), show = i => Math.max(0, part(t, 1 + i * .07, .5, back) - part(t, 11 + i * .03, .3)) * near;
        [[1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1], [-1, -1, 1, -1]].forEach(([a, b, u, v], i) => {
          const h = PULL * pull * grow, [ax, ay] = spot(CX + a * MID - u * h, CY + b * MID - v * h), [bx, by] = spot(CX + a * MID + u * h, CY + b * MID + v * h);
          p.arms[i].setAttribute('d', `M${ax} ${ay}L${bx} ${by}`); p.arms[i].style.opacity = near * clamp(grow * 3);
          [[ax, ay], [bx, by]].forEach(([c, d], j) => { const e = p.ends[i * 2 + j]; e.setAttribute('cx', c); e.setAttribute('cy', d); e.style.opacity = near * clamp(grow * 3); });
        });
        [[0, -R], [MID, -MID], [R, 0], [MID, MID], [0, R], [-MID, MID], [-R, 0], [-MID, -MID], [-CX, -CY]].forEach(([a, b], i) => { const [c, d] = spot(CX + a, CY + b); p.nodes[i].setAttribute('transform', `translate(${c} ${d}) scale(${show(i)}) translate(-9 -9)`); });
      }
    },

    // Four colour pairs in a 2 by 2 grid, passed on clockwise, so the two dark ones always sit diagonally
    versions: {
      round: 12, still: 0, color: '#0d0d0e',
      looks: id => [['#0d0d0e', `url(#${id})`, '#fff'], [SKY, NIGHT, NIGHT], [NIGHT, SKY, SKY], [TEAL, '#fff', '#fff']],
      html(square, id) {
        const tiles = (square ? [[448, 0], [1024, 0], [1024, 576], [448, 576]] : [[0, 0], [1024, 0], [1024, 576], [0, 576]]).map(([x, y]) => square ? [x, y, 576, 576, .34] : [x, y, 1024, 576, .5]);
        const layer = (w, h, s) => `<svg class="look" width="${w}" height="${h}"><rect class="bg" width="${w}" height="${h}"/><g transform="translate(${w / 2} ${h / 2}) scale(${s}) translate(-658 -125.7)"><path class="m" transform="translate(16.2 20)" d="${MARK}"/><g class="w">${WORD.map(d => `<path d="${d}"/>`).join('')}</g></g></svg>`;
        return svg(square, `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#5a92d4"/><stop offset=".4" stop-color="#84c8ff"/><stop offset=".53" stop-color="#b2d6ff"/><stop offset=".9" stop-color="#fff"/></linearGradient></defs>${tiles.map(([x, y, w, h, s]) => `<svg class="tile" x="${x}" y="${y}" width="${w}" height="${h}">${layer(w, h, s)}${layer(w, h, s)}</svg>`).join('')}`, `data-id="${id}"`);
      },
      find(el) { return { looks: this.looks(one(el, 'svg').dataset.id), tiles: each(el, '.tile').map(tile => ({ wide: tile.width.baseVal.value, layers: each(tile, '.look').map(l => ({ el: l, bg: one(l, '.bg'), m: one(l, '.m'), w: one(l, '.w') })) })) }; },
      draw(p, t) {
        p.tiles.forEach((tile, i) => {
          const step = Math.floor(t / 3) % 4, go = part(t % 3, 1.7 + i * .1, .9);
          if (tile.step !== step) { tile.step = step; tile.layers.forEach((l, j) => { const [bg, m, w] = p.looks[(i + step + j) % 4]; l.bg.setAttribute('fill', bg); l.m.setAttribute('fill', m); l.w.setAttribute('fill', w); }); }
          tile.layers[1].el.setAttribute('width', (tile.wide * go).toFixed(2)); tile.layers[1].el.style.visibility = go ? '' : 'hidden';
        });
      }
    },

    // The palette. One colour after the other takes more room; the pointer picks one
    colours: {
      round: 12, still: 1, color: NIGHT,
      html: () => `<div class="nf-colours">${[['Night', NIGHT, '#fff', '0 25 44', 560], ['Deep', '#003a56', '#fff', '0 58 86', 400], ['Teal', TEAL, '#fff', '21 100 120', 320], ['Sky', SKY, NIGHT, '152 214 247', 288], ['Mist', MIST, NIGHT, '207 232 245', 240], ['White', '#ffffff', NIGHT, '255 255 255', 240]].map(([name, bg, fg, rgb, w], i) => `<div style="--w:${w};--i:${i};background:${bg};color:${fg}"><b>${name}</b><span>${bg.toUpperCase()}<br>${rgb}</span></div>`).join('')}</div>`,
      find: el => ({ box: one(el, '.nf-colours'), list: each(el, '.nf-colours > div') }),
      draw(p, t) { p.box.classList.toggle('is-in', t > .05); const n = t < 2 ? -1 : Math.floor((t - 2) / 1.6); if (p.n !== n) { p.n = n; p.list.forEach((c, i) => c.classList.toggle('is-wide', i === n)); } }
    },

    // Two iPhones between ice and mountains. Every layer moves at its own depth with the scroll, leans with the mouse and floats a little.
    // Kept subtle on purpose: the slide should feel deep, not busy.
    // Pictures and places come from HydrationProjects/portfolio-northfound-assets/phones/layers.py
    phones: {
      round: Infinity, color: 'linear-gradient(180deg,#a9d3ec 0%,#cfe8f5 48%,#eef8fc 100%)', depth: true, pointer: true,
      // Places on the wide and the square slide: centre x and y in %, width in % of the slide height, turn.
      // move: how far it runs ahead of the page (minus: stays behind), in % of the height. turn: extra turn on the way. lean: sideways with the mouse. float: up and down by itself, and how many seconds that takes. tilt: how much it turns to the mouse, in degrees
      // small: width of the smaller copy (NAME-small.webp) and of the picture itself. Phones and normal computer screens take the copy, unfolded phones (over 500 px wide) the one that fits.
      // Rocks after a new render: cwebp -q 80 -alpha_q 90 -m 6 -sharp_yuv -resize WIDTH 0 NAME.webp -o NAME-small.webp. The iPhones: HydrationProjects/portfolio-sharp-pictures/nfphones.py
      layers: [
        { name: 'peak-left', at: [[.96, 78.19, 67.12, 0], [-2.54, 79.09, 49.46, 0]], move: -2.5, lean: -.15 },
        { name: 'peak-right', at: [[93.51, 73.83, 85.18, 0], [94.68, 75.37, 63.88, 0]], move: -3.5, lean: -.25 },
        { mist: true },
        { name: 'crystal', small: [900, 1626], at: [[60.95, 49.07, 107.41, -8], [46.78, 53.87, 92.07, -20]], move: -1.5, turn: 1, lean: -.3, float: [.25, 13] },
        { name: 'left-iphone', small: [487, 730], at: [[36.33, 43.96, 33.29, 0], [27, 44.29, 31.52, 0]], move: 1.5, turn: -.3, lean: .3, float: [.3, 9], tilt: 1.2 },
        { name: 'right-iphone', small: [487, 730], at: [[63.65, 56, 33.33, 0], [72.98, 55.67, 31.57, 0]], move: 4, turn: .4, lean: .6, float: [-.35, 10.6], tilt: 1.6 },
        { name: 'rock', small: [450, 899], at: [[12.55, 91.67, 61.7, -6], [11.48, 89.35, 33.05, -14]], move: 7, turn: -2.5, lean: 1, float: [.4, 11.4] },
        { name: 'shard', small: [300, 582], at: [[12.02, 27.08, 32.07, 20], [95.03, 8.06, 25.1, 20]], move: 5.5, turn: 5, lean: .8, float: [-.5, 9.8] }
      ],
      html(square) {
        return `<div class="nf-depth">${this.layers.map(l => { if (l.mist) return '<i></i>'; const [x, y, w] = l.at[+square], url = `${SRC}phones/${l.name}`; return `<img ${l.small ? `srcset="${url}-small.webp ${l.small[0]}w, ${url}.webp ${l.small[1]}w" sizes="${square ? `(min-width: 501px) ${w.toFixed()}vw, ${l.small[0] / 3}px` : (w * .5623).toFixed() + 'vw'}" ` : ''}src="${url}.webp" alt="" draggable="false" style="left:${x}%;top:${y}%;width:${square ? w : w * 1462 / 2600}%">`; }).join('')}</div>`;
      },
      find(el) { const imgs = each(el, 'img'); return { stage: el, layers: this.layers.filter(l => l.name).map((l, i) => ({ ...l, el: imgs[i], base: l.at[+phone.matches][3] })), life: 0, s: null }; },
      // s: where the slide is on its way through the screen, 1 as it comes in below, 0 in the middle, -1 as it leaves. life: 0 is the still picture, 1 is fully moving
      draw(p, t, lean, box, dt = 0) {
        const r = box.getBoundingClientRect(), h = r.height || 1, s = Math.max(-1, Math.min(1, (r.top + h / 2 - innerHeight / 2) / ((innerHeight + h) / 2)));
        p.s = p.s === null ? s : p.s + (s - p.s) * (1 - Math.exp(-dt * 10)); p.life = Math.min(1, p.life + dt / 1.2);
        const k = glide(p.life), u = box.clientHeight / 100;
        for (const l of p.layers) {
          const swing = l.float ? l.float[0] * Math.sin(t * 2 * Math.PI / l.float[1]) : 0, x = -lean.x * l.lean * k, y = (p.s * l.move + swing - lean.y * l.lean * .6) * k, turn = l.base + (p.s * (l.turn || 0) + swing * .5) * k;
          l.el.style.transform = `translate(-50%,-50%) translate(${(x * u).toFixed(2)}px,${(y * u).toFixed(2)}px)` + (l.tilt ? ` perspective(${(u * 160).toFixed()}px) rotateY(${(lean.x * l.tilt * k).toFixed(3)}deg) rotateX(${((p.s * 1.2 - lean.y * l.tilt * .6) * k).toFixed(3)}deg)` : '') + ` rotate(${turn.toFixed(3)}deg)`;
        }
      }
    },

    // The real landing page, scrolling by itself. Built by HydrationProjects/portfolio-northfound-assets/build_landing.py
    landing: {
      round: 25, color: '#e8f8ff', page: true,
      html: square => `<div class="nf-page${square ? ' nf-page--phone' : ''}"><iframe src="${SRC}landing/index.html?v=4" title="Northfound landing page" tabindex="-1" aria-hidden="true" inert scrolling="no"></iframe></div>`,
      find: el => ({ page: one(el, '.nf-page'), frame: one(el, 'iframe') }),
      // Opens once the top of the page is there and the slide is on screen. Pictures further down keep loading meanwhile
      begin(p) { const win = p.frame.contentWindow; if (p.ready || !win) return;
        if (win.northfoundIntro ? ![...win.document.querySelectorAll('.hero img')].every(i => i.complete) : !p.loaded || performance.now() - p.loaded < 2500) return; // no entrance (it failed or is switched off): open without it
        if (this.laptop) { if (!p.ice.complete) return; p.page.closest('.nf-stage').style.visibility = ''; }
        p.ready = true; p.keys = null; if (win.northfoundIntro) win.northfoundIntro(); p.page.classList.add('is-ready'); },
      fit(p, box) { const phone = p.page.classList.contains('nf-page--phone'), w = phone ? 390 : 1440, k = (phone ? box.clientWidth * .6 : box.clientWidth) / w; p.frame.style.width = w + 'px'; p.frame.style.height = (phone ? 760 : Math.ceil(box.clientHeight / k) + 1) + 'px'; p.frame.style.transform = `scale(${k})`; p.page.style.setProperty('--k', k); p.keys = null; },
      draw(p, t) {
        const win = p.frame.contentWindow, doc = win && win.document; if (!p.ready || !doc) return;
        if (!p.keys) {
          const top = name => { const el = doc.querySelector(name); return el ? el.getBoundingClientRect().top + win.scrollY : 0; }, end = doc.documentElement.scrollHeight - win.innerHeight, cards = Math.min(end, top('.features-heading') - 70), road = Math.min(end, top('.roadmap-title') - 60);
          p.keys = [[0, 0], [1.5, 0], [3.4, cards], [4, cards], [7.8, mix(cards, road, .72)], [9.8, road], [17.5, Math.max(road, top('.site-footer') - win.innerHeight * .9)], [19.8, end], [23.8, end]]; // the entrance takes 1.7 s; its last bit fades into the scroll
        }
        p.page.classList.toggle('is-away', t > 24);
        if (t > 24.7) { p.again = true; win.scrollTo({ top: 0, behavior: 'instant' }); return; }
        if (p.again) { p.again = false; if (win.northfoundIntro) win.northfoundIntro(); } const y = at(p.keys, t); if (Math.abs(y - (p.y ?? -9)) > .1) { p.y = y; win.scrollTo({ top: y, behavior: 'instant' }); }
      }
    }
  };

  // The same page on a laptop frozen in ice. The still picture lies below, the page is turned to fit the screen, and the ice (screen edge, notch, frost, cracks) lies on top.
  // Picture and places come from HydrationProjects/portfolio-northfound-assets/laptop/layers.py. All places in pixels of that picture
  SCENES.laptop = { ...SCENES.landing, color: 'transparent', laptop: true, view: [1250, 809],
    crop: [247, 147, 2303, 1295], whole: [455, -230, 1760, 1760], across: .54, // crop: the part on the wide slide, set in Figma. whole: the square on phones with the whole laptop, its picture has more ice above. across: which part of it shows when the slide is narrower (as object-position in style.css)
    screen: [[637.6, 303.3], [2124.7, 120.5], [2142.2, 1159.2], [649.8, 1323.0]], ice: [626, 109, 1528, 1225],
    html() { return `<div class="nf-laptop"><div class="nf-screen"></div><div class="nf-page"><iframe src="${SRC}landing/index.html?v=4" title="Northfound landing page" tabindex="-1" aria-hidden="true" inert scrolling="no"></iframe></div><img src="${SRC}landing_laptop_ice.webp" alt="" draggable="false"></div>`; },
    find: el => ({ page: one(el, '.nf-page'), frame: one(el, 'iframe'), blank: one(el, '.nf-screen'), ice: one(el, 'img') }),
    fit(p, box) {
      const w = box.clientWidth, h = box.clientHeight, [cx, cy, wide, high] = phone.matches ? this.whole : this.crop, k = Math.max(w / wide, h / high), left = (w - wide * k) * this.across - cx * k, top = (h - high * k) / 2 - cy * k;
      const [W, H] = this.view, [a, b, c, d] = this.screen.map(([x, y]) => [left + x * k, top + y * k]);
      // The flat page onto the four corners of the screen, as seen in perspective
      const sx = a[0] - b[0] + c[0] - d[0], sy = a[1] - b[1] + c[1] - d[1], ux = b[0] - c[0], uy = b[1] - c[1], vx = d[0] - c[0], vy = d[1] - c[1], n = ux * vy - vx * uy, g = (sx * vy - vx * sy) / n, f = (ux * sy - sx * uy) / n;
      const turn = `matrix3d(${[(b[0] - a[0] + g * b[0]) / W, (b[1] - a[1] + g * b[1]) / W, 0, g / W, (d[0] - a[0] + f * d[0]) / H, (d[1] - a[1] + f * d[1]) / H, 0, f / H, 0, 0, 1, 0, a[0], a[1], 0, 1].map(v => +v.toFixed(9)).join()})`;
      for (const el of [p.frame, p.blank]) { el.style.width = W + 'px'; el.style.height = H + 'px'; el.style.transform = turn; }
      const [x, y, iw, ih] = this.ice; Object.assign(p.ice.style, { left: left + x * k + 'px', top: top + y * k + 'px', width: iw * k + 'px', height: ih * k + 'px' }); p.keys = null;
    }
  };

  const still = window.folioReducedMotion === true, phone = matchMedia('(max-width: 768px)');
  const mouse = { x: 0, y: 0 };
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mouse.x = e.clientX; mouse.y = e.clientY; } }, { passive: true });

  // Starting the landing page costs a few short stops the first time a browser draws it. So it starts, opens and scrolls only while the page itself stands still
  let moved = -1e4; addEventListener('scroll', () => { moved = performance.now(); }, { capture: true, passive: true });
  const rested = ms => performance.now() - moved > ms, rest = (ms, then) => { if (rested(ms)) then(); else setTimeout(rest, 60, ms, then); };

  const start = () => document.querySelectorAll('[data-northfound]').forEach(box => {
    const name = box.dataset.northfound, scene = SCENES[name], slide = box.closest('.project-slide-item'); // slide: in the main page slider, only the one in front moves
    if (!scene || box.querySelector('.nf-stage') || (still && (scene.page || scene.depth))) return; // the landing page and the iPhones keep their picture with reduced motion
    const stage = Object.assign(document.createElement('div'), { className: 'nf-stage' }), lean = { x: 0, y: 0 };
    stage.setAttribute('aria-hidden', 'true'); stage.style.background = scene.color; box.append(stage);
    let parts = null, shape = null, on = false, frame = 0, clock = 0, last = 0;
    const build = () => {
      if (shape === phone.matches) return; shape = phone.matches; clock = 0;
      stage.innerHTML = scene.html(shape, `nf${++ids}`); parts = scene.find(stage);
      if (scene.page) { const mine = parts; mine.frame.addEventListener('load', () => { mine.keys = null; mine.loaded = performance.now(); }); scene.fit(mine, box); }
      scene.draw(parts, still ? scene.still : 0, lean, box);
      if (scene.laptop) { stage.style.visibility = 'hidden'; return; } // the still picture stays below, and shows its own page until the real one is ready
      if (!scene.depth) { box.classList.add('is-live'); return; }
      // The still picture stays until every layer is there. Out of sight they start in full motion, in sight they ease into it
      const mine = parts; stage.style.visibility = 'hidden'; box.classList.remove('is-live');
      Promise.all(mine.layers.map(l => l.el.decode())).then(() => { if (mine !== parts) return; mine.ready = true; if (!on) mine.life = 1; scene.draw(mine, clock, lean, box); stage.style.visibility = ''; box.classList.add('is-live'); }, () => {});
    };
    const tick = now => {
      frame = requestAnimationFrame(tick); const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (scene.page && !rested(200)) return;
      if (scene.depth && !parts.ready) return; if (scene.page && !parts.ready) scene.begin(parts); else clock = (clock + dt) % scene.round;
      if (scene.pointer) { const r = box.getBoundingClientRect(), x = (mouse.x - r.left) / r.width * 2 - 1, y = (mouse.y - r.top) / r.height * 2 - 1, over = Math.abs(x) < 1 && Math.abs(y) < 1, k = 1 - Math.exp(-dt * 4); lean.x += ((over ? x : 0) - lean.x) * k; lean.y += ((over ? y : 0) - lean.y) * k; }
      scene.draw(parts, clock, lean, box, dt);
    };
    const run = () => { cancelAnimationFrame(frame); frame = 0; if (!on || still || document.hidden) return; last = performance.now(); frame = requestAnimationFrame(tick); };
    // Drawings are light and get ready early, so nobody sees the still picture change into the first moment. The landing page and the iPhones load when they are close
    if (scene.page || scene.depth) new IntersectionObserver(([e], me) => { if (e.isIntersecting && !(slide && scene.page)) { me.disconnect(); if (scene.page) rest(200, () => { if (!parts) build(); }); else build(); } }, { rootMargin: slide ? '0px' : '60% 0px', threshold: slide ? .5 : 0 }).observe(box); else build();
    new IntersectionObserver(([e]) => { on = scene.depth && !slide ? e.isIntersecting : e.intersectionRatio >= (slide ? .5 : .3); if (on && !parts) { if (scene.page) rest(450, () => { if (on && !parts) { build(); run(); } }); else build(); } if (parts) run(); }, { threshold: [0, .3, .5, .7] }).observe(box);
    phone.addEventListener('change', () => { if (parts) build(); });
    document.addEventListener('visibilitychange', run);
    if (scene.page) new ResizeObserver(() => { if (parts) scene.fit(parts, box); }).observe(box);
    if (!slide && !scene.page && !scene.depth && !still) { box.style.cursor = 'pointer'; box.addEventListener('click', () => { clock = 0; }); } // a click starts it over
    (window.folioNorthfoundTest = window.folioNorthfoundTest || {})[name] = t => { build(); on = false; run(); scene.draw(parts, t, lean, box); }; // for checks
  });
  // After the carousels have made their copies of the slides
  const ready = () => requestAnimationFrame(start);
  if (document.readyState === 'complete' || !document.querySelector('.custom-shader-carousel')) ready(); else addEventListener('load', ready);
})();
