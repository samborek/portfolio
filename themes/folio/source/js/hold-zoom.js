// Project pages, touch only: press and hold a slide to look closer.
// - Wide slides open a magnifier that follows the finger.
// - Tiles in a 2-column row enlarge to fit the screen instead.
// Letting go closes either one.
(() => {
  const HOLD_MS = 260;
  const MOVE_TOLERANCE = 10; // px the finger may drift before it counts as a scroll
  const ZOOM = 3;
  const LENS_GAP = 28; // px between the finger and the lens

  const roots = document.querySelectorAll('.project-image-stack, .project-gallery');
  if (!roots.length) return;

  const clamp = (value, min, max) => Math.min(Math.max(value, min), Math.max(min, max));

  let timer = null;
  let press = null; // finger is down, waiting for the hold
  let active = null; // magnifier or enlarged tile is open

  const visibleMedia = (container) =>
    Array.from(container.querySelectorAll('video, img')).find((el) => {
      if (!el.offsetWidth || getComputedStyle(el).visibility === 'hidden') return false;
      return el.tagName === 'VIDEO' ? el.readyState >= 2 || el.poster : el.complete && el.naturalWidth > 0;
    });

  // Videos are mirrored to a canvas, so the copy stays in sync with the slide.
  // One that hasn't loaded yet shows its poster, same as the slide does.
  const copyMedia = (media) => {
    const isVideo = media.tagName === 'VIDEO';
    if (!isVideo || media.readyState < 2) {
      const img = new Image();
      const best = url => /\.avif$/.test(media.currentSrc) ? url.replace(/(\/sharp\/.+)\.\w+$/, '$1.avif') : url; // this browser takes AVIF: the full picture too (scripts/avif.js)
      img.src = isVideo ? media.poster : media.dataset.zoomSrc && best(media.dataset.zoomSrc) || media.currentSrc || media.src; // zoomSrc: the full file when a smaller one is on screen
      img.alt = '';
      // A sharp slide shown from a smaller copy: the magnifier starts with that one and changes to the full picture as soon as it's here
      const plain = url => url.replace(/(-\d+)?\.\w+$/, '');
      if (!isVideo && /\/sharp\//.test(media.currentSrc) && media.currentSrc !== best(media.src) && !/-5200\./.test(media.currentSrc) && plain(media.currentSrc) === plain(media.src)) {
        const full = new Image();
        full.src = best(media.src);
        full.decode().then(() => { img.src = full.src; }, () => {});
      }
      return { el: img, stop() {} };
    }

    const canvas = document.createElement('canvas');
    canvas.width = media.videoWidth;
    canvas.height = media.videoHeight;
    const ctx = canvas.getContext('2d');
    let frame = 0;
    const draw = () => {
      ctx.drawImage(media, 0, 0, canvas.width, canvas.height);
      frame = requestAnimationFrame(draw);
    };
    draw();
    return { el: canvas, stop: () => cancelAnimationFrame(frame) };
  };

  const openLens = (container, media, x, y) => {
    const lens = document.createElement('div');
    lens.className = 'hold-lens';
    lens.setAttribute('aria-hidden', 'true');
    const copy = copyMedia(media);
    const style = getComputedStyle(media);
    copy.el.style.objectFit = style.objectFit;
    copy.el.style.objectPosition = style.objectPosition;
    lens.appendChild(copy.el);
    document.body.appendChild(lens);

    const size = lens.offsetWidth;
    const radius = lens.clientWidth / 2;

    const move = (fingerX, fingerY) => {
      const box = container.getBoundingClientRect();
      const rect = media.getBoundingClientRect(); // includes the slide's own slight scale

      // Stop at the slide edges, so the lens is always full of image
      const reachX = Math.min(radius / ZOOM, box.width / 2);
      const reachY = Math.min(radius / ZOOM, box.height / 2);
      const focusX = clamp(fingerX, box.left + reachX, box.right - reachX);
      const focusY = clamp(fingerY, box.top + reachY, box.bottom - reachY);

      copy.el.style.width = `${rect.width * ZOOM}px`;
      copy.el.style.height = `${rect.height * ZOOM}px`;
      copy.el.style.transform =
        `translate3d(${radius - (focusX - rect.left) * ZOOM}px, ${radius - (focusY - rect.top) * ZOOM}px, 0)`;

      // Sit above the finger, or below it when there's no room
      const above = fingerY - LENS_GAP - size;
      const top = above >= 8 ? above : fingerY + LENS_GAP * 1.5;
      lens.style.left = `${clamp(fingerX - size / 2, 8, window.innerWidth - size - 8)}px`;
      lens.style.top = `${clamp(top, 8, window.innerHeight - size - 8)}px`;
    };

    move(x, y);
    requestAnimationFrame(() => lens.classList.add('is-open'));

    return {
      move,
      close() {
        lens.classList.remove('is-open');
        setTimeout(() => {
          copy.stop();
          lens.remove();
        }, 180);
      },
    };
  };

  const openEnlarged = (container, media) => {
    const from = container.getBoundingClientRect();
    const scale = Math.min((window.innerWidth - 32) / from.width, (window.innerHeight - 96) / from.height);
    const width = from.width * scale;
    const height = from.height * scale;
    const left = (window.innerWidth - width) / 2;
    const top = (window.innerHeight - height) / 2;

    const layer = document.createElement('div');
    layer.className = 'hold-enlarge';
    layer.setAttribute('aria-hidden', 'true');
    const tile = document.createElement('div');
    tile.className = 'hold-enlarge-tile';
    const copy = copyMedia(media);
    tile.appendChild(copy.el);
    layer.appendChild(tile);
    document.body.appendChild(layer);

    Object.assign(tile.style, { left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` });
    // Grow out of the tile's own place on the page
    const atTile = `translate3d(${from.left - left}px, ${from.top - top}px, 0) scale(${1 / scale})`;
    tile.style.transform = atTile;
    tile.getBoundingClientRect();
    layer.classList.add('is-open');
    tile.style.transform = 'none';

    return {
      move() {},
      close() {
        layer.classList.remove('is-open');
        tile.style.transform = atTile;
        setTimeout(() => {
          copy.stop();
          layer.remove();
        }, 260);
      },
    };
  };

  const cancelPress = () => {
    clearTimeout(timer);
    press = null;
  };

  const end = () => {
    cancelPress();
    if (!active) return;
    active.close();
    active = null;
  };

  const onStart = (event) => {
    end();
    if (event.touches.length !== 1) return;
    const container = event.target.closest('.image-container, .raw-shader-image');
    if (!container || container.matches('[data-live]')) return; // live 3D slides follow the finger instead

    const touch = event.touches[0];
    press = { x: touch.clientX, y: touch.clientY };
    timer = setTimeout(() => {
      const media = visibleMedia(container);
      if (!press || !media) return;
      active = container.closest('.project-image-columns')
        ? openEnlarged(container, media)
        : openLens(container, media, press.x, press.y);
      if (navigator.vibrate) navigator.vibrate(8);
    }, HOLD_MS);
  };

  const onMove = (event) => {
    const touch = event.touches[0];
    if (active) {
      event.preventDefault(); // keep the page still while looking closer
      active.move(touch.clientX, touch.clientY);
      return;
    }
    if (press && Math.hypot(touch.clientX - press.x, touch.clientY - press.y) > MOVE_TOLERANCE) cancelPress();
  };

  roots.forEach((root) => {
    root.addEventListener('touchstart', onStart, { passive: true });
    root.addEventListener('touchmove', onMove, { passive: false });
    root.addEventListener('touchend', end);
    root.addEventListener('touchcancel', end);
    // No "save image" menu on top of the magnifier
    root.addEventListener('contextmenu', (event) => {
      if (press || active) event.preventDefault();
    });
  });
  window.addEventListener('blur', end);
})();
