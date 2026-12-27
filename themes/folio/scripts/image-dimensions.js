'use strict';

// Add intrinsic width/height to local <img> tags at build time so the browser
// can reserve the right space before the image loads (no layout shift).
// CSS still controls the rendered size; see `:where(img[width][height])` in style.css.
const fs = require('fs');
const path = require('path');

const cache = new Map();

function readSize(file) {
  const buf = fs.readFileSync(file);
  // PNG
  if (buf.length > 24 && buf.readUInt32BE(0) === 0x89504e47) {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  }
  // GIF
  if (buf.toString('ascii', 0, 3) === 'GIF') {
    return { width: buf.readUInt16LE(6), height: buf.readUInt16LE(8) };
  }
  // WebP
  if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
    const chunk = buf.toString('ascii', 12, 16);
    if (chunk === 'VP8X') return { width: 1 + buf.readUIntLE(24, 3), height: 1 + buf.readUIntLE(27, 3) };
    if (chunk === 'VP8 ') return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
    if (chunk === 'VP8L') {
      const bits = buf.readUInt32LE(21);
      return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
    }
    return null;
  }
  // JPEG: walk the segments to the start-of-frame marker
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let offset = 2;
    while (offset + 9 < buf.length) {
      if (buf[offset] !== 0xff) { offset++; continue; }
      const marker = buf[offset + 1];
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        return { width: buf.readUInt16BE(offset + 7), height: buf.readUInt16BE(offset + 5) };
      }
      if (marker === 0xd8 || (marker >= 0xd0 && marker <= 0xd7) || marker === 0x01 || marker === 0xff) { offset += marker === 0xff ? 1 : 2; continue; }
      offset += 2 + buf.readUInt16BE(offset + 2);
    }
  }
  // SVG: only when the root tag states its own width and height, so the reserved box matches what the browser draws anyway
  const head = buf.toString('utf8', 0, Math.min(buf.length, 4096));
  const svg = head.match(/<svg\b[^>]*>/i);
  if (svg) {
    const num = (name) => {
      const m = svg[0].match(new RegExp('\\s' + name + '\\s*=\\s*["\']\\s*([\\d.]+)(px)?\\s*["\']'));
      return m ? Math.round(parseFloat(m[1])) : 0;
    };
    const width = num('width'), height = num('height');
    if (width && height) return { width, height };
  }
  return null;
}

hexo.extend.filter.register('after_render:html', function (html) {
  const roots = [hexo.source_dir, path.join(hexo.theme_dir, 'source')];

  const sizeFor = (src) => {
    if (cache.has(src)) return cache.get(src);
    let size = null;
    let rel;
    try { rel = decodeURIComponent(src.split(/[?#]/)[0]); } catch (e) { rel = null; }
    if (rel && /\.(png|jpe?g|webp|gif|svg)$/i.test(rel)) {
      for (const root of roots) {
        const file = path.join(root, rel);
        if (!file.startsWith(root) || !fs.existsSync(file)) continue;
        try { size = readSize(file); } catch (e) { size = null; }
        break;
      }
    }
    cache.set(src, size);
    return size;
  };

  return html.replace(/<img\b[^>]*>/g, (tag) => {
    if (/\s(width|height)\s*=/.test(tag)) return tag;
    const match = tag.match(/\ssrc\s*=\s*"(\/[^"/][^"]*)"/);
    if (!match) return tag;
    const size = sizeFor(match[1]);
    if (!size || !size.width || !size.height) return tag;
    return tag.replace(/^<img\b/, `<img width="${size.width}" height="${size.height}"`);
  });
});
