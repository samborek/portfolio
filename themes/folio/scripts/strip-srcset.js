'use strict';

// Social posts: the row on the project page and the moving wall on the main page show them small, from 180 to 480 points wide.
// images/work/sharp has every post as NAME.jpg (2032 px) with smaller copies, so each screen gets the one that fits.
// Made from the Social Media file in Figma by HydrationProjects/portfolio-sharp-pictures (posts.mjs, encode.py).
const fs = require('fs');
const path = require('path');

hexo.extend.helper.register('post_srcset', function (src) {
  const match = /^(.*)\.jpg$/i.exec(src || '');
  if (!match) return '';
  const roots = [hexo.source_dir, path.join(hexo.theme_dir, 'source')];
  const copies = [360, 560, 1016, 1524].filter(size => roots.some(root => fs.existsSync(path.join(root, `${match[1]}-${size}.jpg`))));
  if (!copies.length) return '';
  return [...copies.map(size => `${this.url_for(`${match[1]}-${size}.jpg`)} ${size}w`), `${this.url_for(src)} 2032w`].join(', ');
});
