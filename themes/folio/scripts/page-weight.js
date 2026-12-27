'use strict';

// Lighter pages, done at build time:
// 1. Phones get a smaller copy of the big work pictures: NAME-1600.webp next to NAME.webp. New picture? Make the copy with
//    cwebp -q 80 -m 6 -sharp_yuv -resize 1600 0 NAME.webp -o NAME-1600.webp   (without it, phones load the big one as before).
//    The moving post wall has NAME_wall-360.webp in the same way. Computers with a normal (not Retina) screen up to 1600 px wide take the copy too
// 2. The 3D slides ask for their scripts once per slide. The page keeps the first request and drops the repeats.
const fs = require('fs');
const path = require('path');

hexo.extend.filter.register('after_render:html', function (html) {
  const roots = [hexo.source_dir, path.join(hexo.theme_dir, 'source')];
  // The posts on the moving wall are tiny on phones
  const sizes = [[/_wall\.webp$/, 360, 120], [/\.webp$/, 1600, 400]]; // which pictures, width of the copy, width on a phone
  const has = src => roots.some(root => fs.existsSync(path.join(root, decodeURIComponent(src))));

  // On the main page the 3D slides are far down, so main.js fetches their scripts with the visitor's first move
  const home = /<body class="index-page/.test(html), late = home ? 'type="text/plain" data-late=' : 'defer src=';

  const seen = new Set();
  return html
    .replace(/<script defer src="([^"]+)"><\/script>\n?/g, (tag, src) => seen.has(src) ? '' : (seen.add(src), `<script ${late}"${src}"></script>\n`))
    .replace(/<img\b[^>]*>/g, tag => {
      let room = ''; // a picture that is always smaller than the screen says so itself, with data-sizes
      tag = tag.replace(/\sdata-sizes="([^"]*)"/, (all, said) => { room = said; return ''; });
      if (/\ssrcset\s*=/.test(tag)) return tag;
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
