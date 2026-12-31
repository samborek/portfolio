'use strict';

// Lighter pages, done at build time:
// 1. Phones get a smaller copy of the big work pictures: NAME-1600.webp next to NAME.webp. New picture? Make the copy with
//    cwebp -q 80 -m 6 -sharp_yuv -resize 1600 0 NAME.webp -o NAME-1600.webp   (without it, phones load the big one as before).
//    The moving post wall has NAME_wall-360.webp in the same way. Computers with a normal (not Retina) screen up to 1600 px wide take the copy too
//    High quality slides are in images/work/sharp: NAME (up to 3840 px) with the copies NAME-2600 and NAME-1600, JPEG or lossless WebP. The browser
//    takes the one that fits its screen. A square for phones (NAME_mobile) has a copy NAME_mobile-2100 for unfolded phones: about 670 points wide,
//    3 pixels per point. The Hydration screens that are zoomed on phones have a copy NAME-5200 for them too. The pictures are made by HydrationProjects/portfolio-sharp-pictures/encode.py from the originals, never from a compressed copy
// 2. The 3D slides ask for their scripts once per slide. The page keeps the first request and drops the repeats.
const fs = require('fs');
const path = require('path');

hexo.extend.filter.register('after_render:html', function (html) {
  const roots = [hexo.source_dir, path.join(hexo.theme_dir, 'source')];
  // The posts on the moving wall are small on phones: two columns
  const sizes = [[/_wall\.webp$/, 360, 180], [/\.webp$/, 1600, 400]]; // which pictures, width of the copy, width on a phone
  const PHONE = '(max-width: 500px)', UNFOLDED = '(min-width: 501px) and (max-width: 768px)'; // an unfolded iPhone Duo is 669 points wide
  const has = src => roots.some(root => fs.existsSync(path.join(root, decodeURIComponent(src))));
  const bytes = src => fs.statSync(roots.map(root => path.join(root, decodeURIComponent(src))).find(file => fs.existsSync(file))).size;

  // On the main page the 3D slides are far down, so main.js fetches their scripts with the visitor's first move
  const home = /<body class="index-page/.test(html), late = home ? 'type="text/plain" data-late=' : 'defer src=';

  // Sharp slides: how wide they are drawn. On phones the zoomed squares (mobile-drag.ejs) show a wide slide at about 2.5 times the screen
  const zoomed = html.includes('.ui-slide {');
  const sharp = (tag, src, width, room) => {
    const name = src.replace(/\.\w+$/, '');
    const copies = [1600, 2600].filter(size => size < width).map(size => [['.jpg', '.webp'].map(end => `${name}-${size}${end}`).find(has), size])
      .filter(([copy]) => copy && bytes(copy) < bytes(src)); // a flat screen saved without loss can be smaller whole than its copy: then everyone gets the whole one
    const big = ['.jpg', '.webp'].map(end => `${name}-5200${end}`).find(has); // Hydration's zoomed screens on an unfolded phone
    if (!copies.length && !big) return tag;
    const list = [...copies, [src, width], ...(big ? [[big, 5200]] : [])].map(([file, size]) => `${file} ${size}w`).join(', ');
    return tag.replace(/^<img\b/, `<img srcset="${list}" sizes="${room || `${PHONE} ${zoomed ? big || name.includes('hydration_looper_details') ? 1100 : 800 : 420}px, (max-width: 768px) ${zoomed ? 250 : 100}vw, ${home ? 'min(100vw, 1230px)' : '(max-width: 1100px) 100vw, 75vw'}`}"`);
  };

  const seen = new Set();
  return html
    .replace(/<script defer src="([^"]+)"><\/script>\n?/g, (tag, src) => seen.has(src) ? '' : (seen.add(src), `<script ${late}"${src}"></script>\n`))
    .replace(/<source media="\(max-width: 768px\)" srcset="([^"\s]+)(\.\w+)">/g, (tag, name, end) =>
      has(`${name}-2100${end}`) ? tag.replace('(max-width: 768px)', UNFOLDED).replace(name, `${name}-2100`) + tag : tag)
    .replace(/<img\b[^>]*>/g, tag => {
      let room = ''; // a picture that is always smaller than the screen says so itself, with data-sizes
      tag = tag.replace(/\sdata-sizes="([^"]*)"/, (all, said) => { room = said; return ''; });
      if (/\ssrcset\s*=/.test(tag)) return tag;
      const fine = (tag.match(/\ssrc\s*=\s*"(\/images\/work\/sharp\/[^"?#]+\.(?:jpg|webp))"/) || [])[1];
      if (fine) return sharp(tag, fine, +(tag.match(/\swidth="(\d+)"/) || [])[1] || 0, room);
      const src = (tag.match(/\ssrc\s*=\s*"(\/images\/work\/[^"?#]+\.webp)"/) || [])[1];
      const width = +(tag.match(/\swidth="(\d+)"/) || [])[1];
      if (!src || !width) return tag;
      const [end, copy, phone] = sizes.find(([end]) => end.test(src)), small = src.replace(/\.webp$/, `-${copy}.webp`);
      if (copy >= width || !has(small)) return tag;
      return tag.replace(/^<img\b/, `<img srcset="${small} ${copy}w, ${src} ${width}w" sizes="${room || `(max-width: 768px) ${phone}px, ${/_wall\.webp$/.test(src) ? width + 'px' : '100vw'}`}"`);
    });
}, 20); // after image-dimensions.js, which adds the width

// 3. The published style.css goes out without comments and indentation (the file in the theme keeps them)
hexo.extend.filter.register('after_generate', async function () {
  if (!/^(g|d)/.test(this.env.cmd || '')) return; // not in the local preview
  const css = await new Promise((done, fail) => {
    const parts = [];
    this.route.get('css/style.css').on('data', part => parts.push(Buffer.from(part))).on('end', () => done(Buffer.concat(parts).toString())).on('error', fail);
  });
  this.route.set('css/style.css', css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '\n').trim());
});

// 4. The published scripts go out without their comment lines (the files in the theme keep them), and the 3D data goes out
//    packed (gzip) when that makes it clearly smaller: gradients.js unpacks it. A script that no longer reads as valid stays as it was.
const vm = require('vm');
const zlib = require('zlib');

hexo.extend.filter.register('after_generate', async function () {
  if (!/^(g|d)/.test(this.env.cmd || '')) return; // not in the local preview
  const read = file => new Promise((done, fail) => {
    const parts = [];
    this.route.get(file).on('data', part => parts.push(Buffer.from(part))).on('end', () => done(Buffer.concat(parts))).on('error', fail);
  });
  for (const file of this.route.list()) {
    if (/^js\/[^/]+(?<!\.min)\.js$/.test(file)) {
      const code = (await read(file)).toString(), short = code.replace(/^[ \t]*\/\/.*\n/gm, '');
      try { new vm.Script(short); } catch { continue; }
      this.route.set(file, short);
    } else if (file === 'images/work/gradients/gradients.bin') {
      const data = await read(file), packed = zlib.gzipSync(data, { level: 9 });
      if (packed.length < data.length * .9) this.route.set(file, packed);
    }
  }
});

// 5. Opening a project page asks the server for as little as possible:
//    - every stylesheet and script gets an address that changes with its content (?v=...), so the browser keeps it for good (vercel.json)
//      and never asks again whether it is still current. This replaces version numbers written by hand in the published pages
//    - the two small stylesheets only project pages use go straight into those pages: nothing extra to wait for before they show
const crypto = require('crypto');

hexo.extend.filter.register('after_generate', async function () {
  if (!/^(g|d)/.test(this.env.cmd || '')) return; // not in the local preview
  const read = file => new Promise((done, fail) => {
    const parts = [];
    this.route.get(file).on('data', part => parts.push(Buffer.from(part))).on('end', () => done(Buffer.concat(parts))).on('error', fail);
  });
  const files = this.route.list(), stamps = {}, small = {};
  for (const file of files) if (/^(js|css)\/.+\.(js|css)$/.test(file)) stamps[file] = crypto.createHash('sha256').update(await read(file)).digest('hex').slice(0, 10);
  for (const file of ['css/hold-zoom.css', 'css/phone-ui.css']) if (stamps[file]) small[file] = (await read(file)).toString().replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '\n').trim();
  for (const file of files.filter(name => name.endsWith('.html') && !name.startsWith('images/'))) {
    const page = (await read(file)).toString();
    this.route.set(file, page
      .replace(/<link rel="stylesheet" href="\/(css\/[\w-]+\.css)(?:\?v=\w+)?">/g, (tag, name) => small[name] ? `<style>${small[name]}</style>` : tag)
      .replace(/(["'])\/((?:js|css)\/[\w./-]+\.(?:js|css))(?:\?v=\w+)?\1/g, (all, quote, name) => stamps[name] ? `${quote}/${name}?v=${stamps[name]}${quote}` : all));
  }
}, 20); // after the steps above, which change what is in those files
