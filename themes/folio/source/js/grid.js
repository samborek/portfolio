/* v2 grid (/v2/): masonry of every piece, newest first, with the same full-screen preview as the canvas. */
(function () {
    'use strict';

    var grid = document.getElementById('gr-grid');
    var dataEl = document.getElementById('cv-data');
    if (!grid || !dataEl) return;

    var items = JSON.parse(dataEl.textContent || '[]');
    if (!items.length) return;

    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Newest first. (Array.prototype.sort is stable, so pieces of the same age keep their order.)
    items.sort(function (a, b) { return (b.y || 0) - (a.y || 0); });

    // The recent big cases lead the page at large size: the site's own studies, then UI cases from
    // mid-2015 on. Everything else follows in the main grid.
    var FEATURED_FROM = 2015.5;
    function isFeatured(it) {
        return !!(it.shots && it.shots.length > 1) && (!!it.study || (!!it.ui && (it.y || 0) >= FEATURED_FROM));
    }
    var featured = items.filter(isFeatured).sort(function (a, b) {
        return (b.study ? 1 : 0) - (a.study ? 1 : 0) || (b.y || 0) - (a.y || 0);
    });
    var rest = items.filter(function (it) { return !isFeatured(it); });
    var featuredGrid = document.getElementById('gr-featured');

    function el(tag, cls, text) {
        var n = document.createElement(tag);
        if (cls) n.className = cls;
        if (text) n.textContent = text;
        return n;
    }

    // ---- Grid ----
    // Medium tiles: bigger than a dense wall of thumbnails, small enough to see several rows at once.
    function columnCount() {
        var w = window.innerWidth;
        return w >= 1800 ? 5 : w >= 1100 ? 4 : w >= 760 ? 3 : 2;
    }
    // Featured cases get one column fewer than the rest, so they stay the big tiles on the page.
    function featuredCount() { var w = window.innerWidth; return w >= 1800 ? 4 : w >= 1100 ? 3 : w >= 760 ? 2 : 1; }
    // Their columns are deliberately unequal: the cases nearly all share one shape, and equal columns
    // would line them up in plain rows. Uneven widths stagger the rows into an irregular wall.
    var FEATURED_WIDTHS = { 1: [1], 2: [1.18, 1], 3: [1.28, 1, 1.13], 4: [1.22, 1, 1.32, 1.08] };

    function makeTile(it, columns, share) {
        var a = el('a', 'gr-tile');
        a.href = it.href;
        a._it = it;
        if (/^https?:/.test(it.href)) { a.target = '_blank'; a.rel = 'noopener'; }
        a.setAttribute('aria-label', it.title);
        // Reserve the tile's shape before the image arrives, so nothing jumps while loading.
        a.style.aspectRatio = it.w + ' / ' + it.h;
        var img = el('img');
        img.alt = '';
        img.loading = 'lazy';
        img.decoding = 'async';
        img.onload = function () { img.classList.add('is-loaded'); };
        if (it.sm) {
            img.srcset = it.sm + ' 520w, ' + it.src + ' ' + it.w + 'w';
            img.sizes = Math.round(share ? 90 * share : 84 / columns) + 'vw';
        }
        img.src = it.src;
        if (img.complete) img.classList.add('is-loaded');
        a.appendChild(img);
        if (it.video && videoWatch) videoWatch.observe(a);
        if (it.shots && it.shots.length > 1) {
            a.classList.add('is-case');
            a.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') startPeek(a); });
            a.addEventListener('pointerleave', function () { stopPeek(a); });
        }
        return a;
    }

    // Case peek (same as on the canvas): while the pointer rests on a case tile, the case's shots
    // scroll past inside the tile, a small moving preview of what the full case contains.
    var PEEK_SPEED = 250; // px per second
    function startPeek(tile) {
        if (tile._peek || modalOpen || reducedMotion) return;
        var it = tile._it;
        var box = tile.getBoundingClientRect();
        var w = box.width, h = box.height;
        var peek = el('span', 'cv-peek');
        var track = el('span', 'cv-peek-track');
        var total = 0;
        it.shots.forEach(function (sh, i) {
            var img = el('img');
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
        tile.appendChild(peek);
        var dist = Math.max(0, total - h);
        var startY = Math.min(dist, Math.max(0, (Math.round(w * it.shots[0].h / it.shots[0].w) - h) / 2));
        var from = 'translate3d(0,' + (-startY) + 'px,0)', to = 'translate3d(0,' + (-dist) + 'px,0)';
        track.style.transform = from;
        // One direction only: scroll to the end, fade out over the cover, and start again from the top.
        var run = Math.max(1, dist - startY) / PEEK_SPEED * 1000;
        var fade = 350, whole = run + fade * 2;
        var anim = dist ? track.animate(
            [
                { transform: from, opacity: 0, offset: 0 },
                { transform: from, opacity: 1, offset: fade / whole },
                { transform: to, opacity: 1, offset: (fade + run) / whole },
                { transform: to, opacity: 0, offset: 1 }
            ],
            { duration: whole, iterations: Infinity, easing: 'linear' }
        ) : null;
        var state = { el: peek, anim: anim };
        tile._peek = state;
        if (anim) anim.pause();
        // Reveal only once the first image is decoded, so the strip appears exactly over the cover.
        var first = track.firstChild;
        var go = function () {
            if (tile._peek !== state) return; // pointer already left
            peek.classList.add('is-on');
            if (anim) anim.play();
        };
        if (first.decode) first.decode().then(go, go); else go();
    }

    function stopPeek(tile, now) {
        var p = tile._peek;
        if (!p) return;
        tile._peek = null;
        p.el.classList.remove('is-on');
        var end = function () { if (p.anim) p.anim.cancel(); p.el.remove(); };
        if (now) end(); else setTimeout(end, 320);
    }

    // Video tiles play while they are mostly on screen and stop when they leave.
    var videoWatch = reducedMotion || !('IntersectionObserver' in window) ? null : new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
            var tile = e.target;
            if (e.isIntersecting && !modalOpen) {
                if (tile._vid) return;
                var v = el('video');
                v.muted = true; v.loop = true; v.playsInline = true;
                v.src = tile._it.video;
                v.addEventListener('playing', function () { v.classList.add('is-playing'); });
                tile._vid = v;
                tile.appendChild(v);
                var p = v.play();
                if (p && p.catch) p.catch(function () {});
            } else if (tile._vid) {
                tile._vid.pause();
                tile._vid.remove();
                tile._vid = null;
            }
        });
    }, { threshold: 0.5 });

    // Each piece goes to the currently shortest column: reading left-to-right, top-to-bottom stays
    // roughly in order while the column bottoms stay level.
    // `widths` (optional) gives each column a relative width; without it the columns are equal.
    function fill(box, list, n, widths) {
        box.textContent = '';
        var cols = [];
        var total = 0;
        for (var i = 0; i < n; i++) {
            var c = el('div', 'gr-col');
            var w = widths ? widths[i] : 1;
            if (widths) c.style.flexGrow = w;
            total += w;
            box.appendChild(c);
            cols.push({ el: c, h: 0, w: w });
        }
        list.forEach(function (it) {
            var c = cols.reduce(function (a, b) { return b.h < a.h ? b : a; });
            c.el.appendChild(makeTile(it, n, widths ? c.w / total : 0));
            c.h += c.w * it.h / it.w;
        });
    }

    var builtFor = '';
    function build() {
        var key = columnCount() + '/' + featuredCount();
        if (key === builtFor) return;
        builtFor = key;
        if (videoWatch) videoWatch.disconnect();
        if (featuredGrid) fill(featuredGrid, featured, featuredCount(), FEATURED_WIDTHS[featuredCount()]);
        fill(grid, featuredGrid ? rest : items, columnCount());
    }

    // ---- Preview (markup and styles shared with the canvas page) ----
    var modal = document.getElementById('cv-modal');
    var modalFig = document.getElementById('cv-modal-fig');
    var modalStrip = document.getElementById('cv-modal-strip');
    var modalMedia = document.getElementById('cv-modal-media');
    var modalImg = document.getElementById('cv-modal-img');
    var modalTitle = document.getElementById('cv-modal-title');
    var modalMeta = document.getElementById('cv-modal-meta');
    var modalLink = document.getElementById('cv-modal-link');
    var modalLinkIcon = document.getElementById('cv-modal-link-icon');
    var modalLinkLabel = document.getElementById('cv-modal-link-label');
    var modalOpen = false;
    var modalTile = null;
    var modalAnim = null;
    var EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
    var LINK_LABELS = { 'Dribbble': 'View on Dribbble', 'Behance': 'View on Behance', 'Playground': 'Open playground' };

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
        if (st.credits.length) {
            var credits = el('div', 'cv-study-credits');
            credits.appendChild(el('span', 'cv-study-credits-label', it.creditsLabel || (st.external ? 'Made with' : 'Credits')));
            var list = el('div', 'cv-study-credits-list');
            st.credits.forEach(function (c) {
                var row = el('span');
                if (c.role) row.appendChild(el('span', 'cv-study-credit-role', c.role + ' : '));
                if (c.url) {
                    var link = el('a', '', c.name);
                    link.href = c.url; link.target = '_blank'; link.rel = 'noopener';
                    row.appendChild(link);
                } else {
                    row.appendChild(document.createTextNode(c.name));
                }
                list.appendChild(row);
            });
            credits.appendChild(list);
            body.appendChild(credits);
        }
        if (body.children.length) wrap.appendChild(body); else wrap.classList.add('is-bare');
        return wrap;
    }

    // Transform that puts the preview's first image exactly over the tile it came from.
    function fromTile() {
        var a = modalTile.getBoundingClientRect();
        var b = modalMedia.getBoundingClientRect();
        var r = parseFloat(getComputedStyle(modalTile).borderTopLeftRadius) || 0;
        return {
            transform: 'translate(' + (a.left - b.left) + 'px,' + (a.top - b.top) + 'px) scale(' + (a.width / b.width) + ',' + (a.height / b.height) + ')',
            borderRadius: (r * b.width / a.width).toFixed(2) + 'px / ' + (r * b.height / a.height).toFixed(2) + 'px'
        };
    }
    function atRest() {
        var r = getComputedStyle(modalMedia).borderTopLeftRadius;
        return { transform: 'none', borderRadius: r + ' / ' + r };
    }

    function openModal(tile) {
        if (!modal || modalOpen) return;
        var it = tile._it;
        stopPeek(tile, true);
        modalOpen = true;
        modalTile = tile;
        var gallery = !!(it.shots && it.shots.length > 1);
        var shots = gallery ? it.shots : [it];
        var first = shots[0];
        var st = it.study || (gallery ? { headline: it.tagline || '', text: it.desc ? [it.desc] : [], summary: '', scope: it.tools || [], credits: it.credits || [], website: '', external: true } : null);

        var vw = window.innerWidth, vh = window.innerHeight;
        var room = vh - 72 - 136;
        var shotW = st
            ? Math.round(Math.min(vw - Math.max(32, Math.min(160, vw * 0.11)), 1600))
            : Math.round(Math.min(vw * 0.92, 1600, room * it.w / it.h, Math.max(first.fw || 0, it.w * 1.25)));
        modal.classList.toggle('is-study', !!st);
        modalMedia.style.width = shotW + 'px';
        modalMedia.style.height = Math.round(shotW * it.h / it.w) + 'px';
        if (st) modalStrip.insertBefore(studyBlock(it, st, shotW), modalMedia);
        shots.slice(1).forEach(function (s, i) {
            var d = el('div', 'cv-modal-shot');
            d.style.setProperty('--i', i);
            d.style.width = shotW + 'px';
            d.style.height = Math.round(shotW * s.h / s.w) + 'px';
            var m;
            if (s.video && !reducedMotion) {
                m = el('video');
                m.muted = true; m.loop = true; m.playsInline = true; m.autoplay = true;
                m.preload = 'metadata'; m.poster = s.src; m.src = s.video;
            } else {
                m = el('img');
                m.alt = ''; m.decoding = 'async'; m.loading = 'lazy'; m.src = s.full || s.src;
            }
            d.appendChild(m);
            modalStrip.appendChild(d);
        });
        // Open with the image the tile already has, then swap in the full-resolution file.
        modalImg.src = tile.querySelector('img').currentSrc || it.src;
        var best = first.full || it.src;
        var hi = new Image();
        hi.onload = function () { if (modalTile === tile) modalImg.src = best; };
        hi.src = best;
        if (it.videoHd && !reducedMotion) {
            var v = el('video', 'cv-vid');
            v.muted = true; v.loop = true; v.playsInline = true; v.src = it.videoHd;
            v.addEventListener('playing', function () { v.classList.add('is-playing'); });
            modalMedia.appendChild(v);
            var p = v.play();
            if (p && p.catch) p.catch(function () {});
        }

        modalTitle.textContent = it.title;
        modalMeta.textContent = it.study ? it.meta : (it.meta ? it.source + ' · ' + it.meta : it.source);
        var href = it.study ? it.study.website : it.href;
        modalLink.hidden = !href;
        modalLink.parentNode.classList.toggle('is-plain', !href);
        modalLinkLabel.textContent = it.study ? 'Live site' : (LINK_LABELS[it.source] || 'Open');
        modalLinkIcon.innerHTML = '';
        modalLink.href = href || '#';
        modalLink.target = /^https?:/.test(href || '') ? '_blank' : '';
        modalLink.rel = 'noopener';

        document.documentElement.classList.add('gr-locked');
        modal.hidden = false;
        modalFig.scrollTop = 0;
        if (modalAnim) modalAnim.cancel();
        var start = fromTile();
        tile.style.opacity = '0';
        void modal.offsetWidth;
        modal.classList.add('is-open');
        modalAnim = modalMedia.animate(
            reducedMotion ? [{ opacity: 0 }, { opacity: 1 }] : [start, atRest()],
            { duration: reducedMotion ? 200 : 620, easing: EASE }
        );
        (modal.querySelector('.is-study .cv-modal-back') || modal.querySelector('.cv-modal-close')).focus({ preventScroll: true });
    }

    function closeModal() {
        if (!modal || !modalOpen) return;
        var tile = modalTile;
        var done = function () {
            modal.hidden = true;
            modalStrip.querySelectorAll('.cv-modal-shot, .cv-modal-text').forEach(function (n) { n.remove(); });
            modalMedia.querySelectorAll('video').forEach(function (n) { n.remove(); });
            modal.classList.remove('is-study');
            if (tile) tile.style.opacity = '';
            document.documentElement.classList.remove('gr-locked');
            modalOpen = false;
            modalTile = null;
        };
        modal.classList.remove('is-open');
        if (modalAnim) modalAnim.cancel();
        // Scrolled down a case: the cover is no longer in place to shrink back, so fade out instead.
        var fadeOnly = reducedMotion || modalFig.scrollTop > 12;
        modalAnim = (fadeOnly ? modalStrip : modalMedia).animate(
            fadeOnly ? [{ opacity: 1 }, { opacity: 0 }] : [atRest(), fromTile()],
            { duration: fadeOnly ? 240 : 460, easing: fadeOnly ? 'ease' : EASE, fill: 'forwards' }
        );
        modalAnim.onfinish = function () { done(); modalAnim.cancel(); };
    }

    document.addEventListener('click', function (e) {
        var tile = e.target.closest('.gr-tile');
        // Plain clicks open the preview; modified clicks keep the browser's open-in-new-tab behaviour.
        if (!tile || e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        openModal(tile);
    });

    if (modal) {
        modal.addEventListener('click', function (e) {
            if (!e.target.closest('.cv-modal-info, .cv-modal-text') || e.target.closest('[data-close]')) closeModal();
        });
    }
    window.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });

    var resizeTimer;
    window.addEventListener('resize', function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(build, 150);
    });

    build();
})();
