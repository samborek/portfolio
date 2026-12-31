'use strict';

// Pictures in images/work/sharp have an AVIF twin (NAME.avif next to NAME.jpg or NAME.webp): the same picture from the same original,
// a third to a half of the size. A few flat screens don't: saved without loss they are smaller still. Pages offer it first, and a browser that can't read AVIF takes the JPEG or WebP as before.
// Works on the finished HTML, after page-weight.js has listed the sizes. Twins are made by HydrationProjects/portfolio-sharp-pictures/encode.py (AVIF=1).
// If an AVIF can't be opened after all, main.js takes the offer away and the picture falls back too.
const fs = require('fs');
const path = require('path');
const SIZES = [360, 560, 1016, 1524, 1600, 2600, 5200];

hexo.extend.filter.register('after_render:html', function (html) {
  const roots = [hexo.source_dir, path.join(hexo.theme_dir, 'source')];
  const has = src => roots.some(root => fs.existsSync(path.join(root, decodeURIComponent(src))));
  const twin = src => { const file = (src || '').replace(/\.(jpg|webp)$/, '.avif'); return file !== src && /^\/images\/work\/sharp\//.test(file) && has(file) ? file : ''; };
  const read = (tag, name) => (tag.match(new RegExp(`\\s${name}="([^"]*)"`)) || [])[1];

  const offer = img => {
    const src = read(img, 'src'), full = twin(src), list = read(img, 'srcset');
    if (!full) return '';
    if (!list) return `<source type="image/avif" srcset="${full}">`;
    const width = +(list.split(',').map(part => part.trim().split(' ')).find(([file]) => file === src) || [])[1]?.replace('w', '');
    if (!width) return '';
    const files = SIZES.map(size => [full.replace('.avif', `-${size}.avif`), size]).filter(([file]) => has(file)).concat([[full, width]]).sort((a, b) => a[1] - b[1]);
    return `<source type="image/avif" srcset="${files.map(([file, size]) => `${file} ${size}w`).join(', ')}" sizes="${read(img, 'sizes') || '100vw'}">`;
  };

  return html.replace(/<template\b[\s\S]*?<\/template>|<picture\b[^>]*>[\s\S]*?<\/picture>|<img\b[^>]*>/g, part => {
    // The next project's slides wait as plain pictures: footer-next.ejs takes the offer from data-avif
    if (part.startsWith('<template')) return part.replace(/<img\b[^>]*>/g, img => { const list = read(offer(img), 'srcset'); return list ? img.replace('<img', `<img data-avif="${list}"`) : img; });
    if (part.startsWith('<picture')) {
      return part
        .replace(/<source\b[^>]*>/g, tag => { const file = twin(read(tag, 'srcset')); return file ? tag.replace(read(tag, 'srcset'), file).replace('<source', '<source type="image/avif"') + tag : tag; })
        .replace(/<img\b[^>]*>/, img => offer(img) + img);
    }
    const source = offer(part);
    return source ? `<picture class="pic">${source}${part.replace('this.parentElement.classList', "this.closest('.image-container').classList")}</picture>` : part;
  });
}, 30);
