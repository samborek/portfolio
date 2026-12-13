/* Looped work canvas: columns of mixed widths, each wrapping vertically, the whole set wrapping horizontally. */
(function () {
    'use strict';

    var stage = document.getElementById('cv-stage');
    var cardTpl = document.getElementById('cv-card-tpl');
    var dataEl = document.getElementById('cv-data');
    if (!stage || !dataEl) return;

    var items = JSON.parse(dataEl.textContent || '[]');
    if (!items.length) return;

    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    // Tunables
    var COL_WIDTHS = [300, 220, 360, 440, 400, 440, 250, 340, 270, 380, 240, 320, 210, 290]; // px at desktop scale
    var MAX_SPEED = 1100;    // px/s when the pointer is at the viewport edge
    var CARD_COL = 4;        // index into COL_WIDTHS of the column that carries the info card
    var NEAR_PULL = 620;     // px of column height a featured piece will trade to sit one column closer to the card
    var SPREAD = 0.8;        // 0 = all columns equally long, 1 = strict rings (far columns get very short)
    var YEAR_SPAN = [2012, 2026]; // oldest and newest work, for the recency ranking
    var DEAD_ZONE = 0.14;    // fraction of half-viewport around the centre with no travel
    var EASE = 3.2;          // velocity smoothing (higher = snappier)
    var FRICTION = 2.6;      // drag-release inertia decay

    var cols = [];   // { el, x, w, h, phase }
    var centred = false;
    var originX = 0;         // world offset that puts the info card dead centre (originY is 0)
    var reset = null;        // in-flight "back to centre" animation
    var recenter = document.getElementById('cv-recenter');
    var zoomBtn = document.getElementById('cv-zoom');
    var totalW = 0;
    var maxColW = 0;
    var vw = 0;
    var vh = 0;
    var gap = 14;

    var ox = 0, oy = 0;          // world offset
    var vx = 0, vy = 0;          // current velocity (px/s)
    var tx = 0, ty = 0;          // target velocity — stays zero until the pointer asks for travel
    var pointerInside = false;
    var overCard = false;
    var dragging = false;
    var dragMoved = 0;
    var lastX = 0, lastY = 0, lastT = 0;
    var inertia = false;
    var modalOpen = false;
    var indexOpen = false;
    var mouseX = 0, mouseY = 0;
    var cursor = document.getElementById('cv-cursor');

    function mod(n, m) { return ((n % m) + m) % m; }

    function makeTile(it, w, h) {
        var a = document.createElement('a');
        a.className = 'cv-tile';
        a.href = it.href;
        a.tabIndex = -1;
        a.draggable = false;
        a._it = it;
        if (/^https?:/.test(it.href)) { a.target = '_blank'; a.rel = 'noopener'; }
        a.style.width = w + 'px';
        a.style.height = (h || Math.round(w * it.h / it.w)) + 'px';
        var img = document.createElement('img');
        img.alt = '';
        img.decoding = 'async';
        img.loading = 'lazy';
        img.draggable = false;
        img.onload = function () { img.classList.add('is-loaded'); };
        // Small tiles (phones, narrow columns) get a 520px file instead of the 1100px one: far less
        // to decode and keep in memory while the canvas is being dragged.
        if (it.sm) {
            img.srcset = it.sm + ' 520w, ' + it.src + ' ' + it.w + 'w';
            img.sizes = w + 'px';
        }
        img.src = it.src;
        if (img.complete) img.classList.add('is-loaded');
        var cap = document.createElement('span');
        cap.className = 'cv-cap';
        var t = document.createElement('strong');
        t.textContent = it.title;
        var s = document.createElement('span');
        s.textContent = it.meta ? it.source + ' · ' + it.meta : it.source;
        cap.appendChild(t);
        cap.appendChild(s);
        a.appendChild(img);
        if (it.shots && it.shots.length > 1) {
            // Marks tiles that open into a full case, with how many shots are inside.
            var tag = document.createElement('span');
            tag.className = 'cv-case';
            tag.innerHTML = '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="14" height="12" rx="2"/><path d="M7 4h12a2 2 0 0 1 2 2v10"/></svg>';
            tag.appendChild(document.createTextNode('Case \u00b7 ' + it.shots.length));
            a.appendChild(tag);
            a.classList.add('is-case');
            a.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') startPeek(a); });
            a.addEventListener('pointerleave', function () { stopPeek(a); });
        }
        if (it.video) {
            var badge = document.createElement('span');
            badge.className = 'cv-play';
            badge.innerHTML = '<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>';
            a.appendChild(badge);
        }
        a.appendChild(cap);
        return a;
    }

    // Case peek: while the pointer rests on a case tile, the case's shots scroll past inside the
    // tile — a small moving preview of what the full case contains.
    var PEEK_SPEED = 250; // px per second, in the tile's own pixels
    function startPeek(tile) {
        if (tile._peek || dragging || modalOpen || reducedMotion) return;
        var it = tile._it;
        // Canvas tiles carry their size inline; index thumbnails are measured.
        var w = parseFloat(tile.style.width), h = parseFloat(tile.style.height);
        if (!w || !h) { var box = tile.getBoundingClientRect(); w = box.width; h = box.height; }
        var peek = document.createElement('span');
        peek.className = 'cv-peek';
        var track = document.createElement('span');
        track.className = 'cv-peek-track';
        var total = 0;
        it.shots.forEach(function (sh, i) {
            var img = document.createElement('img');
            img.alt = '';
            img.decoding = 'async';
            img.draggable = false;
            // Each image reserves its height up front, so the scroll distance is known before anything loads.
            var ih = Math.round(w * sh.h / sh.w);
            img.style.height = ih + 'px';
            img.src = i === 0 ? (tile.querySelector('img').currentSrc || sh.src) : sh.src;
            track.appendChild(img);
            total += ih;
        });
        peek.appendChild(track);
        tile.insertBefore(peek, tile.querySelector('.cv-case'));
        var dist = Math.max(0, total - h);
        var startY = Math.min(dist, Math.max(0, (Math.round(w * it.shots[0].h / it.shots[0].w) - h) / 2));
        track.style.transform = 'translate3d(0,' + (-startY) + 'px,0)';
        // One direction only: scroll to the end, fade out over the cover, and start again from the top.
        var run = Math.max(1, dist - startY) / PEEK_SPEED * 1000;
        var fade = 350, total2 = run + fade * 2;
        var from = 'translate3d(0,' + (-startY) + 'px,0)', to = 'translate3d(0,' + (-dist) + 'px,0)';
        var anim = dist ? track.animate(
            [
                { transform: from, opacity: 0, offset: 0 },
                { transform: from, opacity: 1, offset: fade / total2 },
                { transform: to, opacity: 1, offset: (fade + run) / total2 },
                { transform: to, opacity: 0, offset: 1 }
            ],
            { duration: total2, iterations: Infinity, easing: 'linear' }
        ) : null;
        var state = { el: peek, anim: anim };
        tile._peek = state;
        if (anim) anim.pause();
        // Reveal only once the first image is decoded, and start scrolling only then: the strip
        // appears exactly over the cover, with no flash of an empty or half-loaded frame.
        var first = track.firstChild;
        var go = function () {
            if (tile._peek !== state) return; // pointer already left
            peek.classList.add('is-on');
            if (anim) anim.play();
        };
        if (first.decode) first.decode().then(go, go); else go();
    }

    function stopPeek(tile) {
        var p = tile._peek;
        if (!p) return;
        tile._peek = null;
        p.el.classList.remove('is-on');
        setTimeout(function () { if (p.anim) p.anim.cancel(); p.el.remove(); }, 320);
    }

    // Video tiles play on their own while they are on screen (see syncVideos); the clip is only
    // fetched once its tile is actually visible.
    function makeVideo(src) {
        var v = document.createElement('video');
        v.className = 'cv-vid';
        v.muted = true;
        v.loop = true;
        v.playsInline = true;
        v.preload = 'auto';
        v.src = src;
        v.addEventListener('playing', function () { v.classList.add('is-playing'); });
        return v;
    }

    function playTile(tile) {
        if (tile._vid || modalOpen || reducedMotion) return;
        var v = makeVideo(tile._it.video);
        v.addEventListener('playing', function () { tile.classList.add('is-playing'); });
        tile._vid = v;
        tile.insertBefore(v, tile.querySelector('.cv-play'));
        var p = v.play();
        if (p && p.catch) p.catch(function () {});
    }

    function stopTile(tile) {
        var v = tile._vid;
        if (!v) return;
        tile._vid = null;
        tile.classList.remove('is-playing');
        v.classList.remove('is-playing');
        v.pause();
        setTimeout(function () { v.removeAttribute('src'); v.load(); v.remove(); }, 380);
    }

    // A full case is a piece that opens into a whole set of shots (site studies and Behance cases).
    function isCase(it) { return !!(it.shots && it.shots.length > 1); }

    // Only recent UI cases ring the info card. Older cases, and cases that aren't UI work (icons,
    // illustration, 3D), keep their "Case" badge but are placed by date like any other piece.
    var RING_FROM = 2015.5;
    function inRing(it) { return isCase(it) && (!!it.study || (!!it.ui && (it.y || 0) >= RING_FROM)); }

    // Ranking for placement around the info card: full cases first, then UI work, then everything
    // else (3D, icons, illustration, playground) — and within each group, newer sits closer.
    function weight(it) {
        var r = Math.max(0, Math.min(1, ((it.y || YEAR_SPAN[0]) - YEAR_SPAN[0]) / (YEAR_SPAN[1] - YEAR_SPAN[0])));
        if (inRing(it)) {
            // The ring round the card: the site's own studies first, then the other cases — newer
            // ones nearer, and bigger ones (more shots) nearer among cases of a similar age.
            var size = Math.min(1, it.shots.length / 12);
            return 3 + (it.study ? 2 : 0) + r + 0.3 * size;
        }
        return it.ui ? 1 + r : r;
    }

    function build() {
        vw = window.innerWidth;
        vh = window.innerHeight;
        // Tiles are deliberately large: only a handful fit on screen, the rest has to be explored.
        var scale = Math.max(0.68, Math.min(1.8, vw / 1000));
        gap = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--cv-gap')) * 16 || 14;
        var widths = COL_WIDTHS.map(function (w) { return Math.round(w * scale); });

        // Greedy fill: each piece goes to the currently shortest column, so column loops stay similar in length.
        var n = widths.length;
        var buckets = widths.map(function (w, i) {
            var d = Math.abs(i - CARD_COL);
            return { w: w, h: 0, items: [], lead: 0, dist: Math.min(d, n - d) };
        });
        // Pieces are pulled toward the info card's column: each column further away costs one more
        // "tile" of height, so nearby columns fill first.
        var pull = NEAR_PULL * scale;
        // The info card leads its column; reserve roughly its height so the greedy fill stays balanced.
        if (cardTpl) { buckets[CARD_COL].card = true; buckets[CARD_COL].h = 440 + gap; }
        // In the three columns around the card only the site's own studies run full width; every other
        // piece there is laid two-up at half width, so the recent studies are clearly the biggest tiles.
        if (cardTpl) [-1, 0, 1].forEach(function (o) { buckets[CARD_COL + o].split = true; });
        var tileH = function (it, b) {
            if (b.split && !it.study) return (Math.round(((b.w - gap) / 2) * it.h / it.w) + gap) / 2; // half a row
            return Math.round(b.w * it.h / it.w) + gap;
        };
        var put = function (it, b) { b.items.push(it); b.h += tileH(it, b); if (inRing(it)) b.lead += tileH(it, b); };

        // Project covers (pieces that carry `shots`) get fixed seats in the wide columns around the card:
        // left, right, below, above — in the order they are listed (most recent first).
        var projects = items.filter(function (it) { return it.study; });
        var above = null;
        if (cardTpl) {
            var seats = [buckets[CARD_COL - 1], buckets[CARD_COL + 1], buckets[CARD_COL]];
            projects.slice(0, 3).forEach(function (it, i) { put(it, seats[i]); });
            above = projects[3] || null;
            if (above) buckets[CARD_COL].h += tileH(above, buckets[CARD_COL]);
            projects = projects.slice(4);
        } else {
            projects = [];
        }
        // Heaviest first, so the pieces that most belong near the card claim the nearest columns.
        var ranked = items.slice().sort(function (a, b) { return weight(b) - weight(a); });
        ranked.forEach(function (it) {
            if (it.study && projects.indexOf(it) < 0) return; // already seated
            // Everything pays the same price per column of distance, so — taken in rank order — pieces
            // fill outward from the card in rings: full cases first, then everything else newest to oldest.
            var w = inRing(it) ? 1 : SPREAD;
            var cost = function (c) { return c.h + c.dist * pull * w; };
            put(it, buckets.reduce(function (a, c) { return cost(c) < cost(a) ? c : a; }));
        });
        // The column loops, so its last piece sits directly above the card.
        if (above) buckets[CARD_COL].items.push(above);

        // No column may end up empty or nearly so (it would loop the same piece, or show a blank
        // stripe): top any short column up with the lightest pieces from the longest ones.
        var MIN_PER_COL = 6;
        for (var guard = 0; guard < 200; guard++) {
            var needy = buckets.filter(function (b) { return b.items.length < MIN_PER_COL; })[0];
            if (!needy) break;
            var donor = buckets.filter(function (b) { return b !== needy && b.items.length > MIN_PER_COL; })
                .sort(function (a, b) { return b.h - a.h; })[0];
            if (!donor) break;
            var spare = donor.items.filter(function (it) { return !inRing(it); })
                .sort(function (x, y) { return weight(x) - weight(y); })[0];
            if (!spare) break;
            donor.items.splice(donor.items.indexOf(spare), 1);
            donor.h -= tileH(spare, donor);
            put(spare, needy);
        }

        // Arrange each column around the card's row. Its cases form a block with the heaviest in the
        // middle and lighter ones alternating below and above; everything else continues the same
        // alternation outward (the column loops, so the end of its list sits directly above the start).
        // In the card's own column the card is the middle: cases alternate straight below and above it.
        var byWeight = function (x, y) { return weight(y) - weight(x); };
        var arrange = function (b) {
            var cases = b.items.filter(inRing).sort(byWeight);
            var others = b.items.filter(function (it) { return !inRing(it); }).sort(byWeight);
            var down = [], up = [];
            cases.forEach(function (it, i) {
                if (b.card) (i % 2 ? up : down).push(it);       // 0 below the card, 1 above, 2 below…
                else if (i > 0) (i % 2 ? down : up).push(it);   // 0 is the centre piece
            });
            if (b.split) {
                // Half-size pieces sit two to a row, so each run between full-width studies must be
                // even. Shift one piece across the centre study if needed, and hand a leftover to
                // another column rather than letting it stretch to full width.
                if (!b.card && up.length % 2) down.unshift(up.shift());
                var fullWidth = b.card ? cases.filter(function (it) { return it.study; }).length : 0;
                var halves = (b.card ? cases.length - fullWidth : down.length) + others.length;
                if (halves % 2 && others.length) {
                    var extra = others.pop();
                    b.h -= tileH(extra, b);
                    leftovers.push(extra);
                }
            }
            var below = [], aboveRun = [];
            others.forEach(function (it, i) { (i % 2 ? aboveRun : below).push(it); });
            b.focusIt = null;
            if (b.card) {
                b.items = down.concat(below, aboveRun.reverse(), up.reverse());
            } else {
                up.reverse();
                b.items = up.concat(cases.slice(0, 1), down, below, aboveRun.reverse());
                b.focusIt = cases[0] || null; // lined up level with the card once real positions are known
            }
        };
        var leftovers = [];
        buckets.filter(function (b) { return b.split; }).forEach(arrange);
        var plain = buckets.filter(function (b) { return !b.split; });
        leftovers.forEach(function (it) {
            put(it, plain.reduce(function (a, c) { return c.h + c.dist * pull < a.h + a.dist * pull ? c : a; }));
        });
        plain.forEach(arrange);

        var periodW = widths.reduce(function (s, w) { return s + w + gap; }, 0);
        maxColW = Math.max.apply(null, widths);
        // Zoomed out with the lens on, the screen shows a much larger piece of the canvas (REACH times
        // the viewport), so the loops have to be long enough to fill that.
        var reps = Math.max(1, Math.ceil((vw * REACH + maxColW) / periodW));
        totalW = periodW * reps;

        stage.textContent = '';
        overCard = false;
        cols = [];
        // Everything lives in one "world" element. Travelling moves only this element; the tiles
        // inside keep their own transforms unless they wrap round or the lens reshapes them.
        world = document.createElement('div');
        world.className = 'cv-world';
        stage.appendChild(world);
        for (var r = 0; r < reps; r++) {
            var x = r * periodW;
            buckets.forEach(function (b, i) {
                var colEl = document.createElement('div');
                colEl.className = 'cv-col';
                colEl.style.width = b.w + 'px';
                world.appendChild(colEl);

                var makeCard = function (primary) {
                    var cardEl = cardTpl.content.firstElementChild.cloneNode(true);
                    // Only the very first copy is exposed to assistive tech and tab order.
                    if (!primary) {
                        cardEl.setAttribute('aria-hidden', 'true');
                        cardEl.querySelectorAll('a').forEach(function (a) { a.tabIndex = -1; });
                    }
                    // The card steers like any other tile; travel only pauses over its links so they can be clicked.
                    cardEl.querySelectorAll('a').forEach(function (a) {
                        a.addEventListener('pointerenter', function () { overCard = true; });
                        a.addEventListener('pointerleave', function () { overCard = false; });
                    });
                    var toIndex = cardEl.querySelector('[data-index-open]');
                    if (toIndex) toIndex.addEventListener('click', function (e) { e.preventDefault(); openIndex(); });
                    colEl.appendChild(cardEl);
                    return cardEl;
                };

                // One pass through the column = the card (if any) + its pieces. Its length is the loop.
                var firstCard = b.card ? makeCard(r === 0) : null;
                var cardH = firstCard ? firstCard.offsetHeight : 0; // depends on its text, so measured
                // Rows: a full-width tile, or (in split columns) two half-width tiles sharing a height.
                var rows = [];
                var half = Math.floor((b.w - gap) / 2);
                var waiting = null;
                b.items.forEach(function (it) {
                    if (b.split && !it.study) {
                        if (!waiting) { waiting = it; return; }
                        var rh = Math.round((half * waiting.h / waiting.w + half * it.h / it.w) / 2);
                        rows.push({ h: rh, cells: [{ it: waiting, w: half, dx: 0 }, { it: it, w: half, dx: b.w - half }] });
                        waiting = null;
                    } else {
                        // Keep the order: an unpaired piece goes in at full width before the next full row.
                        if (waiting) { rows.push({ h: Math.round(b.w * waiting.h / waiting.w), cells: [{ it: waiting, w: b.w, dx: 0 }] }); waiting = null; }
                        rows.push({ h: Math.round(b.w * it.h / it.w), cells: [{ it: it, w: b.w, dx: 0 }] });
                    }
                });
                if (waiting) rows.push({ h: Math.round(b.w * waiting.h / waiting.w), cells: [{ it: waiting, w: b.w, dx: 0 }] });

                var loop = rows.reduce(function (sum, row) { return sum + row.h + gap; }, cardH ? cardH + gap : 0);
                var pad = Math.max.apply(null, rows.map(function (row) { return row.h; }).concat(cardH)) + gap; // room for a tile poking in from above
                // (An empty column has no loop length; never let that turn into endless copies.)
                var copies = loop > 0 ? Math.min(12, Math.max(1, Math.ceil((vh * REACH + pad) / loop))) : 1;

                // Every tile is its own small layer, placed by render(); nothing in the column is in flow.
                var tiles = [];
                var top = 0;
                var focusMid = null;
                for (var c = 0; c < copies; c++) {
                    if (b.card) {
                        tiles.push({ el: c === 0 ? firstCard : makeCard(false), top: top, h: cardH, w: b.w, dx: 0 });
                        top += cardH + gap;
                    }
                    rows.forEach(function (row) {
                        row.cells.forEach(function (cell) {
                            var t = makeTile(cell.it, cell.w, row.h);
                            colEl.appendChild(t);
                            tiles.push({ el: t, top: top, h: row.h, w: cell.w, dx: cell.dx, vid: !!cell.it.video });
                            if (c === 0 && cell.it === b.focusIt) focusMid = top + row.h / 2;
                        });
                        top += row.h + gap;
                    });
                }

                // At the origin (oy = 0) the card sits dead centre; every other column lines the middle
                // of its heaviest case up with it, so the strongest work surrounds the card.
                var phase = b.card ? (vh - cardH) / 2
                    : focusMid != null ? vh / 2 - focusMid
                    : vh / 2;
                cols.push({ el: colEl, x: x, w: b.w, H: loop * copies, pad: pad, phase: phase, tiles: tiles });
                if (b.card && r === 0) {
                    originX = (vw - b.w) / 2 + maxColW - x;
                    if (!centred) { centred = true; ox = originX; oy = 0; }
                }
                x += b.w + gap;
            });
        }
        rx = ox; ry = oy;
        colPad = maxColW;
        render(true);
    }

    // What is drawn (rx, ry) eases toward where the canvas logically is (ox, oy). All input — drag,
    // wheel, travel, inertia — moves the logical position, so every kind of motion gets the same
    // slightly weighted glide instead of following raw input events step for step.
    var rx = 0, ry = 0;
    var SMOOTH = 18;         // higher = tighter to the finger, lower = more glide
    var drawnX = NaN, drawnY = NaN;

    function glide(dt) {
        var kz = reducedMotion ? 1 : 1 - Math.exp(-9 * dt);
        zr += (zoom - zr) * kz;
        if (Math.abs(zoom - zr) < 0.0005) zr = zoom;
        var k = reducedMotion ? 1 : 1 - Math.exp(-SMOOTH * dt);
        rx += (ox - rx) * k;
        ry += (oy - ry) * k;
        if (Math.abs(ox - rx) < 0.05) rx = ox;
        if (Math.abs(oy - ry) < 0.05) ry = oy;
    }

    // ---- Zoom + lens ----
    // zoom 1 is the normal flat grid. Zooming out shrinks everything around the screen centre and
    // fades in a fisheye "lens" (like the Apple Watch app grid): pieces keep full size in the middle
    // and get smaller and closer together toward the edges.
    var ZOOM_MIN = 0.35;                // furthest zoom-out (pinch / ctrl-wheel can stop anywhere above it)
    var ZOOM_STEPS = [1, 0.6, 0.35];    // what the zoom button and the - / + keys step through
    var LENS_MIN = 0.5;                 // tile scale at the far edge of the lens, at full strength
    var LENS_R0 = 0.35, LENS_R1 = 1.25; // lens starts/ends at these fractions of the half-screen
    var zoom = 1;                       // where the zoom is heading
    var zr = 1;                         // drawn zoom (eases toward `zoom`)
    var drawnZ = NaN;
    var colPad = 0;
    var world = null;
    var ax = 0, ay = 0;                 // canvas position the tiles' own transforms are relative to
    var REBASE = 4000;                  // re-anchor before the world offset gets large

    // How far out (in half-screens) the canvas is still visible at full zoom-out, i.e. the inverse of
    // the lens mapping at the screen corner. Used to size the loops and the live area.
    var REACH = (function () {
        var A = 1 - LENS_MIN, corner = Math.SQRT2;
        var r = (corner + A * ((LENS_R1 - LENS_R0) / 2 - LENS_R1)) / (1 - A);
        return Math.max(1, r / corner) / ZOOM_MIN;
    })();

    function render(force) {
        // Only touch the DOM when the canvas actually moved. Rewriting identical transforms every
        // frame kept the layers under the preview's blur "dirty", which made it re-blur constantly.
        if (!force && rx === drawnX && ry === drawnY && zr === drawnZ) return;
        drawnX = rx; drawnY = ry; drawnZ = zr;
        var z = zr;
        var hx = vw / 2, hy = vh / 2;
        // Move the world. A tile's own transform only needs rewriting when its place *within* the
        // world changes (it wrapped round, came into view, or the lens resized it) — so in the normal
        // flat view a frame of travel is this single style write, and the compositor does the rest.
        var cx = rx - ax, cy = ry - ay;
        var rebased = force || Math.abs(cx) > REBASE || Math.abs(cy) > REBASE;
        if (rebased) { ax = rx; ay = ry; cx = 0; cy = 0; }
        world.style.transform = 'translate3d(' + cx.toFixed(2) + 'px,' + cy.toFixed(2) + 'px,0)';
        var lens = Math.max(0, Math.min(1, (1 - z) / (1 - ZOOM_MIN))) * (1 - LENS_MIN); // 0 = flat
        var span = LENS_R1 - LENS_R0;
        // Extra canvas beyond the screen edge that can be pulled into view.
        var ex = (vw * REACH - vw) / 2, ey = (vh * REACH - vh) / 2;
        var margin = vh * 0.5; // on-screen slack, so images are ready before a tile arrives
        for (var i = 0; i < cols.length; i++) {
            var c = cols[i];
            var x = mod(c.x + rx + ex, totalW) - colPad - ex;
            if (x > vw + ex) { // outside even the zoomed-out view: park the whole column
                if (!c.hidden) { c.el.style.display = 'none'; c.hidden = true; }
                continue;
            }
            if (c.hidden) { c.el.style.display = ''; c.hidden = false; }
            var base = ry + c.phase + c.pad + ey;
            for (var k = 0; k < c.tiles.length; k++) {
                var t = c.tiles[k];
                var y = mod(t.top + base, c.H) - c.pad - ey;
                var px = (x + t.dx + t.w / 2 - hx) * z;  // tile centre relative to screen centre, zoomed
                var nx = px / hx;
                var py = (y + t.h / 2 - hy) * z;
                var s = 1, squeeze = 1;
                if (lens > 0) {
                    var ny = py / hy;
                    var r = Math.sqrt(nx * nx + ny * ny);
                    if (r > LENS_R0) {
                        // Scale falls off with a smoothstep; positions use its integral, so shrunken
                        // neighbours close up instead of leaving growing gaps.
                        var u = Math.min(1, (r - LENS_R0) / span);
                        // Size is read slightly further out than the tile's centre: a tile is big compared
                        // to the lens, and sizing it by its outer half keeps it from overlapping the next one.
                        var us = Math.min(1, (r + 0.12 - LENS_R0) / span);
                        s = 1 - lens * us * us * (3 - 2 * us);
                        var lost = span * (u * u * u - u * u * u * u / 2) + Math.max(0, r - LENS_R1);
                        squeeze = (r - lens * lost) / r;
                    }
                }
                var S = z * s;
                var w = t.w * S, h = t.h * S;
                var left = hx + px * squeeze - w / 2;
                var top = hy + py * squeeze - h / 2;
                if (left > vw + margin || left + w < -margin || top > vh + margin || top + h < -margin) {
                    // Off screen: taken out of rendering entirely (no layer, no paint, image not fetched).
                    if (t.off !== true) { t.el.style.display = 'none'; t.off = true; }
                    t.on = false;
                    continue;
                }
                if (t.vid) {
                    t.on = left < vw && left + w > 0 && top < vh && top + h > 0;
                    t.far = px * px + py * py;
                }
                var fresh = t.off !== false;
                if (fresh) { t.el.style.display = ''; t.off = false; }
                var lx = left - cx, ly = top - cy;
                if (fresh || rebased || S !== t.S || Math.abs(lx - t.lx) > 0.3 || Math.abs(ly - t.ly) > 0.3) {
                    t.lx = lx; t.ly = ly; t.S = S;
                    t.el.style.transform = 'translate3d(' + lx.toFixed(2) + 'px,' + ly.toFixed(2) + 'px,0)' + (S === 1 ? '' : ' scale(' + S.toFixed(4) + ')');
                }
            }
        }
    }

    // Move to the next preset further out (dir 1) or further in (dir -1). With `wrap`, stepping out
    // from the furthest preset returns to normal, so one button can cycle through all of them.
    function stepZoom(dir, wrap) {
        var i = 0;
        ZOOM_STEPS.forEach(function (z, k) { if (Math.abs(z - zoom) < Math.abs(ZOOM_STEPS[i] - zoom)) i = k; });
        var n = i + dir;
        if (n >= ZOOM_STEPS.length) n = wrap ? 0 : ZOOM_STEPS.length - 1;
        if (n < 0) n = 0;
        setZoom(ZOOM_STEPS[n]);
    }

    // Autoplay: every so often, play the video tiles that are on screen and stop the rest. Only the
    // few nearest the centre play at once, so a zoomed-out view full of clips can't swamp the device.
    var MAX_PLAYING = finePointer ? 8 : 4;
    function syncVideos() {
        if (reducedMotion) return;
        var want = [];
        var paused = modalOpen || indexOpen || document.hidden;
        for (var i = 0; i < cols.length; i++) {
            var c = cols[i];
            for (var k = 0; k < c.tiles.length; k++) {
                var t = c.tiles[k];
                if (!t.vid) continue;
                if (!paused && !c.hidden && t.on) want.push(t);
                else if (t.el._vid) stopTile(t.el);
            }
        }
        want.sort(function (a, b) { return a.far - b.far; });
        want.forEach(function (t, n) {
            if (n < MAX_PLAYING) playTile(t.el);
            else if (t.el._vid) stopTile(t.el);
        });
    }
    setInterval(syncVideos, 300);

    function setZoom(v) {
        zoom = Math.max(ZOOM_MIN, Math.min(1, v));
        var out = zoom <= ZOOM_MIN + 0.001; // at the furthest step the button offers to zoom back in
        if (zoomBtn) {
            zoomBtn.classList.toggle('is-out', out);
            zoomBtn.setAttribute('aria-label', out ? 'Reset zoom' : 'Zoom out');
        }
    }

    function setTargetFromPointer(px, py) {
        var nx = (px - vw / 2) / (vw / 2);
        var ny = (py - vh / 2) / (vh / 2);
        var d = Math.sqrt(nx * nx + ny * ny);
        if (d < DEAD_ZONE) { tx = 0; ty = 0; return; }
        if (cursor) {
            cursor.style.setProperty('--cv-angle', (Math.atan2(ny, nx) * 180 / Math.PI).toFixed(1) + 'deg');
            cursor.style.setProperty('--cv-push', (0.85 + 0.45 * Math.min(1, (d - DEAD_ZONE) / (1 - DEAD_ZONE))).toFixed(2));
        }
        // Ease in from the dead zone so travel starts gently and builds toward the edges.
        var k = Math.min(1, (d - DEAD_ZONE) / (1 - DEAD_ZONE));
        var speed = MAX_SPEED * k * k;
        // Travel toward the pointer: content slides the opposite way.
        tx = -(nx / d) * speed;
        ty = -(ny / d) * speed;
    }

    var prev = performance.now();
    function frame(now) {
        var dt = Math.min(0.05, (now - prev) / 1000);
        prev = now;
        if (reset) {
            var t = Math.min(1, (now - reset.t0) / reset.dur);
            var k = 1 - Math.pow(1 - t, 4); // ease-out quart
            ox = reset.x0 + reset.dx * k;
            oy = reset.y0 + reset.dy * k;
            vx = 0; vy = 0;
            if (t >= 1) reset = null;
        } else if (!dragging) {
            if (inertia) {
                var f = Math.exp(-FRICTION * dt);
                vx *= f; vy *= f;
                if (Math.abs(vx) + Math.abs(vy) < 20) inertia = false;
            } else {
                var gx = tx, gy = ty;
                // Never travels on its own: only while a mouse is inside the window, off the card.
                if (overCard || !pointerInside || !finePointer || reducedMotion || modalOpen || indexOpen) { gx = 0; gy = 0; }
                syncCursor(gx !== 0 || gy !== 0);
                var e = 1 - Math.exp(-EASE * dt);
                vx += (gx - vx) * e;
                vy += (gy - vy) * e;
            }
            ox += vx * dt;
            oy += vy * dt;
        }
        else syncCursor(false);
        glide(dt);
        if (recenter) {
            var away = !modalOpen && !indexOpen && !reset && (Math.abs(wrapDelta(originX - ox, totalW)) > 160 || Math.abs(oy) > 160);
            if (away !== recenterOn) {
                recenterOn = away;
                recenter.classList.toggle('is-on', away);
                recenter.tabIndex = away ? 0 : -1;
            }
        }
        render();
        requestAnimationFrame(frame);
    }

    var recenterOn = false;
    // Shortest signed distance on a loop of length m.
    function wrapDelta(d, m) { d = mod(d, m); return d > m / 2 ? d - m : d; }

    function goToCentre() {
        inertia = false;
        // Horizontally the grid is one loop, so take the short way round. Vertically each column loops
        // on its own length, so only the true origin lines everything up again.
        reset = { t0: performance.now(), dur: reducedMotion ? 1 : 1100, x0: ox, y0: oy, dx: wrapDelta(originX - ox, totalW), dy: -oy };
    }

    if (recenter) {
        recenter.addEventListener('click', goToCentre);
        recenter.addEventListener('pointerenter', function () { overCard = true; });
        recenter.addEventListener('pointerleave', function () { overCard = false; });
    }

    // The arrow replaces the native cursor only while the pointer is actually steering.
    var cursorOn = false;
    function syncCursor(on) {
        if (!cursor) return;
        if (on) cursor.style.transform = 'translate3d(' + mouseX + 'px,' + mouseY + 'px,0)';
        if (on === cursorOn) return;
        cursorOn = on;
        cursor.classList.toggle('is-on', on);
        stage.classList.toggle('is-travel', on);
    }

    // ---- Input ----
    window.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'mouse') {
            pointerInside = true;
            mouseX = e.clientX; mouseY = e.clientY;
            if (!dragging) setTargetFromPointer(e.clientX, e.clientY);
        }
        if (!dragging || pinch) return;
        var now = performance.now();
        var dx = e.clientX - lastX, dy = e.clientY - lastY;
        var dt = Math.max(0.001, (now - lastT) / 1000);
        ox += dx; oy += dy;
        dragMoved += Math.abs(dx) + Math.abs(dy);
        // Track release velocity, lightly smoothed.
        vx = vx * 0.6 + (dx / dt) * 0.4;
        vy = vy * 0.6 + (dy / dt) * 0.4;
        lastX = e.clientX; lastY = e.clientY; lastT = now;
    });

    document.documentElement.addEventListener('pointerleave', function () { pointerInside = false; });
    window.addEventListener('blur', function () { pointerInside = false; });

    stage.addEventListener('pointerdown', function (e) {
        if (e.button !== 0 || modalOpen) return;
        reset = null;
        dragging = true;
        inertia = false;
        dragMoved = 0;
        vx = 0; vy = 0;
        lastX = e.clientX; lastY = e.clientY; lastT = performance.now();
        stage.classList.add('is-dragging');
    });

    // Two fingers on the canvas pinch-zoom it.
    var touches = {};
    var pinch = null;
    function touchDist() {
        var k = Object.keys(touches);
        return Math.hypot(touches[k[0]].x - touches[k[1]].x, touches[k[0]].y - touches[k[1]].y);
    }
    stage.addEventListener('pointerdown', function (e) {
        if (e.pointerType !== 'touch' || modalOpen) return;
        touches[e.pointerId] = { x: e.clientX, y: e.clientY };
        if (Object.keys(touches).length === 2) {
            pinch = { d: touchDist(), z: zoom };
            dragging = false;
            dragMoved = 99; // a pinch never opens the tile under a finger
            stage.classList.remove('is-dragging');
        }
    });
    window.addEventListener('pointermove', function (e) {
        if (!touches[e.pointerId]) return;
        touches[e.pointerId] = { x: e.clientX, y: e.clientY };
        if (pinch && Object.keys(touches).length === 2) setZoom(pinch.z * touchDist() / pinch.d);
    });
    function touchEnd(e) {
        delete touches[e.pointerId];
        if (Object.keys(touches).length < 2) pinch = null;
    }
    window.addEventListener('pointerup', touchEnd);
    window.addEventListener('pointercancel', touchEnd);

    if (zoomBtn) {
        zoomBtn.addEventListener('click', function () { stepZoom(1, true); });
        zoomBtn.addEventListener('pointerenter', function () { overCard = true; });
        zoomBtn.addEventListener('pointerleave', function () { overCard = false; });
    }

    function endDrag() {
        if (!dragging) return;
        dragging = false;
        stage.classList.remove('is-dragging');
        var max = 2400;
        vx = Math.max(-max, Math.min(max, vx));
        vy = Math.max(-max, Math.min(max, vy));
        inertia = dragMoved > 6 && (Math.abs(vx) + Math.abs(vy) > 60);
    }
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    // A drag must not open the tile it started on.
    stage.addEventListener('click', function (e) {
        if (dragMoved > 6) { e.preventDefault(); e.stopPropagation(); return; }
        var tile = e.target.closest && e.target.closest('.cv-tile');
        // Plain clicks open the preview; modified clicks keep the browser's open-in-new-tab behaviour.
        if (tile && !e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); openModal(tile); }
    }, true);
    stage.addEventListener('dragstart', function (e) { e.preventDefault(); });

    window.addEventListener('wheel', function (e) {
        // With the preview or the index open the wheel belongs to them (they scroll natively).
        if (modalOpen || indexOpen) return;
        e.preventDefault();
        // Trackpad pinch and ctrl/cmd + wheel zoom the canvas instead of moving it.
        if (e.ctrlKey || e.metaKey) { setZoom(zoom * Math.exp(-e.deltaY * 0.012)); return; }
        reset = null;
        var unit = e.deltaMode === 1 ? 32 : 1;
        ox -= e.deltaX * unit;
        oy -= e.deltaY * unit;
    }, { passive: false });

    window.addEventListener('keydown', function (e) {
        if (modalOpen) {
            if (e.key === 'Escape') closeModal();
            return;
        }
        var step = 120;
        if (indexOpen) { if (e.key === 'Escape') closeIndex(); return; }
        if (e.key === 'Home' || e.key === '0') { goToCentre(); return; }
        if (e.key === '-' || e.key === '_') { stepZoom(1, false); return; }
        if (e.key === '=' || e.key === '+') { stepZoom(-1, false); return; }
        if (e.key === 'ArrowLeft') ox += step;
        else if (e.key === 'ArrowRight') ox -= step;
        else if (e.key === 'ArrowUp') oy += step;
        else if (e.key === 'ArrowDown') oy -= step;
    });

    var resizeTimer;
    window.addEventListener('resize', function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function () { if (modalOpen) closeModal(true); build(); }, 150);
    });

    // ---- Detail preview: the clicked tile grows into a full-screen view and shrinks back on close ----
    var modal = document.getElementById('cv-modal');
    var modalImg = document.getElementById('cv-modal-img');
    var modalMedia = document.getElementById('cv-modal-media');
    var modalLinkIcon = document.getElementById('cv-modal-link-icon');
    var modalLinkLabel = document.getElementById('cv-modal-link-label');
    var modalVid = null;
    var modalStrip = document.getElementById('cv-modal-strip');
    var modalFig = document.getElementById('cv-modal-fig');
    var gallery = false;
    var modalPlain = false;
    var indexReturn = false;
    var modalTitle = document.getElementById('cv-modal-title');
    var modalMeta = document.getElementById('cv-modal-meta');
    var modalLink = document.getElementById('cv-modal-link');
    var modalTile = null;
    var modalAnim = null;
    var OPEN_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
    var LINK_LABELS = { 'Dribbble': 'View on Dribbble', 'Behance': 'View on Behance', 'Case study': 'Read case study', 'Playground': 'Open playground' };
    var LINK_ICONS = {
        'Dribbble': '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M8.2 3.9c2.6 3.3 4.7 7.6 6.2 12.9"/><path d="M3.1 10.7c5.2.200 9.9-.800 13.7-4.4"/><path d="M6 18.7c2.9-4.6 7.7-7.2 14.9-6.2"/></svg>',
        'Behance': '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M2 6h5.6c2 0 3.3 1.1 3.3 2.9 0 1.1-.5 2-1.5 2.5 1.4.400 2.1 1.5 2.1 2.9 0 2.1-1.5 3.7-4 3.7H2zm2.3 4.8h2.9c.9 0 1.4-.5 1.4-1.4S8.1 8 7.2 8H4.3zm0 5.2h3.1c1 0 1.7-.6 1.7-1.7 0-1-.7-1.6-1.8-1.6h-3zM14.5 7h5v1.3h-5zM17.2 9.7c2.7 0 4.1 2 4.1 4.4v.600h-6.2c.1 1.2.9 1.9 2.1 1.9.9 0 1.5-.4 1.8-1.1h2.1c-.5 1.8-2 2.8-3.9 2.8-2.6 0-4.3-1.7-4.3-4.3s1.7-4.3 4.3-4.3zm-2 3.5h4c-.1-1.1-.8-1.8-1.9-1.8-1.1 0-1.9.700-2.1 1.8z"/></svg>'
    };

    // Corner radius that, once the media is scaled down onto the tile, looks exactly like the tile's
    // own radius — so the corners ease continuously instead of snapping at the end.
    function tileRadius() {
        var from = modalTile.getBoundingClientRect();
        var to = modalMedia.getBoundingClientRect();
        // The tile may be drawn smaller than its layout size (zoom / lens), and its corners with it.
        var r = (parseFloat(getComputedStyle(modalTile).borderTopLeftRadius) || 0) * from.width / (modalTile.offsetWidth || from.width);
        return (r * to.width / from.width).toFixed(2) + 'px / ' + (r * to.height / from.height).toFixed(2) + 'px';
    }

    function modalRadius() {
        var r = getComputedStyle(modalMedia).borderTopLeftRadius;
        return r + ' / ' + r;
    }

    function tileToImgTransform() {
        var from = modalTile.getBoundingClientRect();
        var to = modalMedia.getBoundingClientRect();
        return 'translate(' + (from.left - to.left) + 'px,' + (from.top - to.top) + 'px) scale(' + (from.width / to.width) + ',' + (from.height / to.height) + ')';
    }

    function el(tag, cls, text) {
        var n = document.createElement(tag);
        if (cls) n.className = cls;
        if (text) n.textContent = text;
        return n;
    }

    // Study header, laid out like the old case-study page: Back + scope row, centred title and
    // intro, centred description, credits line. Copy comes from the project's page in source/work/.
    function studyBlock(it, st, width) {
        var wrap = el('section', 'cv-modal-text');
        wrap.style.width = width + 'px';

        var top = el('div', 'cv-study-top');
        var scope = el('ul', 'cv-study-scope');
        st.scope.forEach(function (s) { scope.appendChild(el('li', '', s)); });
        top.appendChild(scope);
        wrap.appendChild(top);

        wrap.appendChild(el('h2', 'cv-study-title', it.name || it.title));
        if (st.headline) wrap.appendChild(el('p', 'cv-study-intro', st.headline));

        var body = el('div', 'cv-study-body');
        (st.text.length ? st.text : [st.summary]).forEach(function (t) { if (t) body.appendChild(el('p', '', t)); });
        if (!body.children.length && !st.credits.length) wrap.classList.add('is-bare');
        if (st.credits.length) {
            var credits = el('div', 'cv-study-credits');
            credits.appendChild(el('span', 'cv-study-credits-label', it.creditsLabel || (st.external ? 'Made with' : 'Credits')));
            var list = el('div', 'cv-study-credits-list');
            st.credits.forEach(function (c) {
                var row = el('span');
                if (c.role) row.appendChild(el('span', 'cv-study-credit-role', c.role + ' : '));
                if (c.url) {
                    var link = el('a', '', c.name);
                    link.href = c.url;
                    link.target = '_blank';
                    link.rel = 'noopener';
                    row.appendChild(link);
                } else {
                    row.appendChild(document.createTextNode(c.name));
                }
                list.appendChild(row);
            });
            credits.appendChild(list);
            body.appendChild(credits);
        }
        if (body.children.length || st.credits.length) wrap.appendChild(body);
        return wrap;
    }

    // `plain` opens without growing out of a tile (used from the index, where there is no tile on screen).
    function openModal(tile, plain) {
        if (!modal || modalOpen) return;
        var it = tile._it;
        modalPlain = !!plain;
        modalOpen = true;
        modalTile = tile;
        inertia = false; vx = 0; vy = 0;

        gallery = !!(it.shots && it.shots.length > 1);
        var shots = gallery ? it.shots : [it];
        // Anything with a full set of shots opens as a study. Site case studies bring their own copy;
        // Behance cases only have a title, so they get the same header without the text.
        var st = it.study || (gallery ? { headline: it.tagline || '', text: it.desc ? [it.desc] : [], summary: '', scope: it.tools || [], credits: it.credits || [], website: '', external: true } : null);
        var first = shots[0];
        // Fit the first shot inside the viewport, between the close button and the caption bar. It is
        // never drawn wider than its full-resolution source, so it stays sharp. In a gallery it is kept
        // a little shorter so the next shot peeks in from below.
        var room = window.innerHeight - 72 - 136 - (gallery ? 56 : 0);
        // A study follows the old page instead: full-width shots under the header, whatever their height.
        var shotW = st
            ? Math.round(Math.min(window.innerWidth - Math.max(32, Math.min(160, window.innerWidth * 0.11)), 1600))
            : Math.round(Math.min(window.innerWidth * 0.92, 1600, room * it.w / it.h, Math.max(first.fw || 0, it.w * 1.25)));
        modal.classList.toggle('is-gallery', gallery);
        modal.classList.toggle('is-study', !!st);
        modalMedia.style.width = shotW + 'px';
        modalMedia.style.height = Math.round(shotW * it.h / it.w) + 'px';
        // The study intro leads; the cover and the other shots follow.
        if (st) modalStrip.insertBefore(studyBlock(it, st, shotW), modalMedia);
        shots.slice(1).forEach(function (s, i) {
            var d = document.createElement('div');
            d.className = 'cv-modal-shot';
            d.style.setProperty('--i', i);
            d.style.width = shotW + 'px';
            d.style.height = Math.round(shotW * s.h / s.w) + 'px';
            if (s.video && !reducedMotion) {
                // Animated pieces (GIFs on Behance) play as looping video, with the still as poster.
                var v = document.createElement('video');
                v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = true;
                v.preload = 'metadata';
                v.poster = s.src;
                v.src = s.video;
                d.appendChild(v);
            } else {
                var im = document.createElement('img');
                im.alt = '';
                im.decoding = 'async';
                im.loading = 'lazy';
                im.src = s.full || s.src;
                d.appendChild(im);
            }
            modalStrip.appendChild(d);
        });
        // Open with the tile's own image (already loaded), then swap in the full-resolution file.
        if (first.full) {
            var hi = new Image();
            hi.onload = function () { if (modalTile === tile) modalImg.src = first.full; };
            hi.src = first.full;
        }
        modalImg.src = it.src;
        modalTitle.textContent = it.title;
        // Projects open as the study itself, so the bar just names them; other pieces name their source.
        modalMeta.textContent = it.study ? it.meta : (it.meta ? it.source + ' · ' + it.meta : it.source);
        if (!finePointer) modalMeta.textContent += ' · Hold image to zoom';
        var href = it.study ? it.study.website : it.href;
        modalLink.hidden = !href;
        modalLink.parentNode.classList.toggle('is-plain', !href);
        modalLinkLabel.textContent = it.study ? 'Live site' : (LINK_LABELS[it.source] || 'Open');
        modalLinkIcon.innerHTML = it.study ? '' : (LINK_ICONS[it.source] || '');
        modalLink.href = href || '#';
        var external = /^https?:/.test(href || '');
        modalLink.target = external ? '_blank' : '';
        modalLink.rel = external ? 'noopener' : '';

        modal.hidden = false;
        // Must come after un-hiding: a hidden scroller ignores scrollTop, which left the last position in place.
        modalFig.scrollTop = 0;
        if (modalAnim) modalAnim.cancel();
        document.body.classList.add('cv-modal-open');
        if (tile._vid) stopTile(tile);
        if (tile._peek) stopPeek(tile);
        // Only full-quality clips play enlarged; low-res hover teasers would look soft, so those stay as stills.
        if (it.videoHd && !reducedMotion) {
            modalVid = makeVideo(it.videoHd);
            modalMedia.appendChild(modalVid);
            var pl = modalVid.play();
            if (pl && pl.catch) pl.catch(function () {});
        }
        var start = plain ? '' : tileToImgTransform();
        var startRadius = plain ? '' : tileRadius();
        if (!plain) tile.style.opacity = '0';
        void modal.offsetWidth;
        modal.classList.add('is-open');
        modalAnim = modalMedia.animate(
            reducedMotion || plain
                ? [{ opacity: 0, transform: 'translateY(2rem)' }, { opacity: 1, transform: 'none' }]
                : [{ transform: start, borderRadius: startRadius }, { transform: 'none', borderRadius: modalRadius() }],
            { duration: reducedMotion ? 200 : 620, easing: OPEN_EASE }
        );
        modal.querySelector('.cv-modal-close').focus({ preventScroll: true });
    }

    function closeModal(instant) {
        if (!modal || !modalOpen) return;
        var tile = modalTile;
        var done = function () {
            modal.hidden = true;
            if (modalVid) { modalVid.pause(); modalVid.remove(); modalVid = null; }
            if (loupe) loupeHide();
            modalStrip.querySelectorAll('.cv-modal-shot, .cv-modal-text').forEach(function (n) { n.remove(); });
            modal.classList.remove('is-gallery');
            modal.classList.remove('is-study');
            gallery = false;
            if (tile) tile.style.opacity = '';
            modalOpen = false;
            modalTile = null;
        };
        // Opened from the index: bring the index back right away, under the closing preview, so the
        // canvas never shows in between.
        if (modalPlain && indexReturn) { indexReturn = false; openIndex(true); }
        modal.classList.remove('is-open');
        document.body.classList.remove('cv-modal-open');
        if (modalAnim) modalAnim.cancel();
        if (instant || !tile || !tile.isConnected) { done(); return; }
        // Scrolled down the gallery: the cover is no longer in place to shrink back, so fade out instead.
        if (modalFig.scrollTop > 12 || modalPlain) {
            modalAnim = modalStrip.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease', fill: 'forwards' });
            modalAnim.onfinish = function () { done(); modalAnim.cancel(); };
            return;
        }
        modalAnim = modalMedia.animate(
            reducedMotion
                ? [{ opacity: 1 }, { opacity: 0 }]
                : [{ transform: 'none', borderRadius: modalRadius() }, { transform: tileToImgTransform(), borderRadius: tileRadius() }],
            { duration: reducedMotion ? 150 : 460, easing: OPEN_EASE, fill: 'forwards' }
        );
        modalAnim.onfinish = function () { done(); modalAnim.cancel(); };
    }

    // ---- Loupe: press and hold an image in the preview to magnify what is under the pointer ----
    var loupe = document.getElementById('cv-loupe');
    var loupeImg = null;      // image being magnified
    var loupeTimer = 0;
    var loupeOn = false;
    var loupeUsed = false;    // swallow the click that ends a hold
    var loupeStart = null;
    var HOLD_MS = 220;

    function loupeMove(x, y) {
        var r = loupeImg.getBoundingClientRect();
        var touch = !finePointer;
        var size = touch ? 200 : 280;
        // Magnify up to the image's real resolution, within sensible bounds.
        var z = Math.max(1.8, Math.min(touch ? 4 : 3, (loupeImg.naturalWidth || r.width) / r.width));
        var rx = Math.max(0, Math.min(r.width, x - r.left));
        var ry = Math.max(0, Math.min(r.height, y - r.top));
        loupe.style.width = loupe.style.height = size + 'px';
        loupe.style.backgroundSize = (r.width * z) + 'px ' + (r.height * z) + 'px';
        loupe.style.backgroundPosition = (size / 2 - rx * z) + 'px ' + (size / 2 - ry * z) + 'px';
        // On touch the lens floats above the finger so it isn't covered.
        var ly = touch ? y - size - 28 : y - size / 2;
        if (ly < 8) ly = touch ? y + 44 : 8;
        var lx = Math.max(8, Math.min(window.innerWidth - size - 8, x - size / 2));
        loupe.style.transform = 'translate3d(' + lx + 'px,' + ly + 'px,0)';
    }

    function loupeShow(x, y) {
        if (!loupeImg || !modalOpen) return;
        loupeOn = true;
        loupeUsed = true;
        loupe.style.backgroundImage = 'url("' + (loupeImg.currentSrc || loupeImg.src) + '")';
        loupeMove(x, y);
        loupe.classList.add('is-on');
        modal.classList.add('is-zooming');
    }

    function loupeHide() {
        clearTimeout(loupeTimer);
        loupeStart = null;
        if (!loupeOn) return;
        loupeOn = false;
        loupe.classList.remove('is-on');
        modal.classList.remove('is-zooming');
    }

    if (modal && loupe) {
        modal.addEventListener('pointerdown', function (e) {
            var holder = e.target.closest && e.target.closest('.cv-modal-media, .cv-modal-shot');
            var img = holder && holder.querySelector('img');
            loupeUsed = false;
            if (!img || holder.querySelector('video') || (e.pointerType === 'mouse' && e.button !== 0)) return;
            loupeImg = img;
            loupeStart = { x: e.clientX, y: e.clientY };
            clearTimeout(loupeTimer);
            loupeTimer = setTimeout(function () { if (loupeStart) loupeShow(loupeStart.x, loupeStart.y); }, HOLD_MS);
        });
        window.addEventListener('pointermove', function (e) {
            if (loupeOn) { loupeMove(e.clientX, e.clientY); return; }
            // Moved before the hold completed: it's a scroll or a drag, not a hold.
            if (loupeStart && Math.abs(e.clientX - loupeStart.x) + Math.abs(e.clientY - loupeStart.y) > 10) {
                clearTimeout(loupeTimer);
                loupeStart = null;
            }
        });
        window.addEventListener('pointerup', loupeHide);
        window.addEventListener('pointercancel', loupeHide);
        // While the lens is out, the finger moves the lens instead of scrolling the preview.
        modal.addEventListener('touchmove', function (e) { if (loupeOn) e.preventDefault(); }, { passive: false });
        modal.addEventListener('contextmenu', function (e) { if (e.target.closest('.cv-modal-media, .cv-modal-shot')) e.preventDefault(); });
    }

    if (modal) {
        // Anything outside the caption bar closes: the backdrop, the gaps, or a shot itself.
        modal.addEventListener('click', function (e) {
            if (loupeUsed) { loupeUsed = false; return; } // that click was the end of a hold-to-zoom
            if (!e.target.closest('.cv-modal-info, .cv-modal-text') || e.target.closest('[data-close]')) closeModal();
        });
    }

    // ---- Index: a plain list of everything, full cases first, newest first ----
    var indexEl = document.getElementById('cv-index');
    var indexBtn = document.getElementById('cv-index-btn');
    var indexBuilt = false;

    // Clips in the index grid play while their thumbnail is on screen (hidden panels never intersect).
    var indexVideoWatch = reducedMotion || !('IntersectionObserver' in window) ? null : new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
            var thumb = e.target;
            if (e.isIntersecting && indexOpen) {
                if (thumb._vid) return;
                var v = document.createElement('video');
                v.className = 'cv-vid';
                v.muted = true; v.loop = true; v.playsInline = true;
                v.src = thumb._it.video;
                v.addEventListener('playing', function () { v.classList.add('is-playing'); });
                thumb._vid = v;
                thumb.appendChild(v);
                var p = v.play();
                if (p && p.catch) p.catch(function () {});
            } else if (thumb._vid) {
                thumb._vid.pause();
                thumb._vid.remove();
                thumb._vid = null;
            }
        });
    }, { threshold: 0.5 });

    // `tile` lays the entry out as a grid cell (picture on top, title under it) for the group panels.
    function indexEntry(it, isCase, tile) {
        var b = el('button', tile ? 'cv-index-tile' : isCase ? 'cv-index-case' : 'cv-index-shot');
        b.type = 'button';
        var img = document.createElement('img');
        img.alt = '';
        img.loading = 'lazy';
        img.decoding = 'async';
        img.src = it.sm || it.src;
        if (tile) {
            // Grid cells behave like canvas tiles: clips play while on screen, cases scroll on hover.
            var thumb = el('span', 'cv-index-thumb');
            thumb._it = it;
            thumb.appendChild(img);
            b.appendChild(thumb);
            if (it.video && indexVideoWatch) indexVideoWatch.observe(thumb);
            if (isCase) {
                b.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') startPeek(thumb); });
                b.addEventListener('pointerleave', function () { stopPeek(thumb); });
            }
        } else {
            b.appendChild(img);
        }
        var text = el('span');
        text.appendChild(el('span', 'cv-index-name', it.name || it.title));
        // Cases carry a short description (the study's summary, or the project's own Behance text).
        var desc = isCase && !tile ? it.short || (it.study ? (it.study.summary || it.study.headline) : it.desc) : '';
        if (desc) text.appendChild(el('span', 'cv-index-desc', desc));
        // Cases show their description only; single shots keep the line saying where they come from.
        if (!tile && !isCase) text.appendChild(el('span', 'cv-index-meta', it.source));
        b.appendChild(text);
        b.addEventListener('click', function () {
            // Reuse the preview; it needs any tile that carries this piece.
            var tile = [].find.call(stage.querySelectorAll('.cv-tile'), function (t) { return t._it === it; });
            if (!tile) return;
            closeIndex(true);
            indexReturn = true;
            openModal(tile, true);
        });
        return b;
    }

    // Everything that is not a case: a handful of the newest shots as rows, the rest folded into a
    // few cards (a fanned stack of thumbnails each) that open their list on click.
    var INDEX_RECENT = 6;
    var INDEX_CASES_FROM = 2016;
    function buildIndex() {
        indexBuilt = true;
        var byYear = function (a, b) { return (b.y || 0) - (a.y || 0); };
        // Site case studies lead, then the Behance cases, each newest first.
        var filed = items.filter(function (it) { return it.indexGroup === '3d'; }); // cases shown in the 3D group instead
        var cases = items.filter(function (it) { return isCase(it) && filed.indexOf(it) < 0; }).sort(function (a, b) { return (b.study ? 1 : 0) - (a.study ? 1 : 0) || byYear(a, b); });
        var shots = items.filter(function (it) { return !isCase(it) || filed.indexOf(it) >= 0; }).sort(byYear);
        var casesBox = document.getElementById('cv-index-cases');
        var shotsBox = document.getElementById('cv-index-shots');
        // Only the studies and the cases from 2016 on are listed; older ones fold into a group below.
        var oldCases = cases.filter(function (it) { return !it.study && (it.y || 0) < INDEX_CASES_FROM; });
        cases = cases.filter(function (it) { return oldCases.indexOf(it) < 0; });
        cases.forEach(function (it) { casesBox.appendChild(indexEntry(it, true)); });
        document.getElementById('cv-index-cases-n').textContent = cases.length;

        var recent = shots.filter(function (it) { return it.source === 'Dribbble' && it.ui; }).slice(0, INDEX_RECENT);
        recent.forEach(function (it) { shotsBox.appendChild(indexEntry(it, false)); });
        var rest = shots.filter(function (it) { return recent.indexOf(it) < 0; });
        document.getElementById('cv-index-shots-n').textContent = rest.length + oldCases.length;

        var groups = [
            { name: 'Other cases', list: oldCases, cases: true },
            { name: 'UI & product shots', list: rest.filter(function (it) { return it.source === 'Dribbble' && it.ui; }) },
            { name: '3D, icons & illustration', list: rest.filter(function (it) { return it.source !== 'Playground' && !it.ui; }) },
            { name: 'Playground experiments', list: rest.filter(function (it) { return it.source === 'Playground'; }) }
        ].filter(function (g) { return g.list.length; });
        var groupsBox = document.getElementById('cv-index-groups');
        var panelsBox = document.getElementById('cv-index-panels');
        var cards = [];
        groups.forEach(function (g, i) {
            var card = el('button', 'cv-index-group');
            card.type = 'button';
            card.setAttribute('aria-expanded', 'false');
            card.setAttribute('aria-controls', 'cv-index-panel-' + i);
            var fan = el('span', 'cv-index-fan');
            g.list.slice(0, 3).reverse().forEach(function (it) {
                var img = document.createElement('img');
                img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
                img.src = it.sm || it.src;
                fan.appendChild(img);
            });
            card.appendChild(fan);
            card.appendChild(el('span', 'cv-index-group-name', g.name));
            card.appendChild(el('span', 'cv-index-group-n', g.list.length + ' pieces'));
            groupsBox.appendChild(card);

            var panel = el('div', 'cv-index-panel');
            panel.id = 'cv-index-panel-' + i;
            panel.hidden = true;
            panelsBox.appendChild(panel);
            cards.push({ card: card, panel: panel, list: g.list, cases: !!g.cases, built: false });
        });
        // One group open at a time; its rows are only created the first time it opens.
        cards.forEach(function (c) {
            c.card.addEventListener('click', function () {
                var open = c.card.getAttribute('aria-expanded') !== 'true';
                cards.forEach(function (o) { o.card.setAttribute('aria-expanded', 'false'); o.panel.hidden = true; });
                if (!open) return;
                if (!c.built) { c.built = true; c.list.forEach(function (it) { c.panel.appendChild(indexEntry(it, c.cases, true)); }); }
                c.card.setAttribute('aria-expanded', 'true');
                c.panel.hidden = false;
            });
        });
    }

    // `overModal` lets the index come back while the preview is still closing on top of it.
    function openIndex(overModal) {
        if (!indexEl || indexOpen || (modalOpen && overModal !== true)) return;
        if (!indexBuilt) buildIndex();
        indexOpen = true;
        inertia = false; vx = 0; vy = 0;
        indexEl.hidden = false;
        void indexEl.offsetWidth;
        indexEl.classList.add('is-open');
        document.body.classList.add('cv-index-open');
    }

    function closeIndex(instant) {
        if (!indexEl || !indexOpen) return;
        indexOpen = false;
        indexEl.querySelectorAll('.cv-index-thumb').forEach(function (t) {
            if (t._vid) { t._vid.pause(); t._vid.remove(); t._vid = null; }
            if (t._peek) stopPeek(t);
        });
        indexEl.classList.remove('is-open');
        document.body.classList.remove('cv-index-open');
        if (instant) { indexEl.hidden = true; return; }
        setTimeout(function () { if (!indexOpen) indexEl.hidden = true; }, 300);
    }

    if (indexEl && indexBtn) {
        indexBtn.addEventListener('click', openIndex);
        indexBtn.addEventListener('pointerenter', function () { overCard = true; });
        indexBtn.addEventListener('pointerleave', function () { overCard = false; });
        indexEl.addEventListener('click', function (e) {
            if (e.target.closest('[data-index-close]')) closeIndex();
        });
    }

    build();
    requestAnimationFrame(frame);
    if (location.hash === '#index') openIndex();
    window.addEventListener('hashchange', function () { if (location.hash === '#index') openIndex(); });
})();
