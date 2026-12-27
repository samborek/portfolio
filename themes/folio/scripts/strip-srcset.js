'use strict';

// Smaller copies for the social post strip: phones and normal screens get the 360 or 560 px file,
// sharp screens still get the full one. Uses the _wall-360 and _wall files made for the main page wall,
// and only when both exist next to the original.
const fs = require('fs');
const path = require('path');

hexo.extend.helper.register('strip_srcset', function (src) {
  const match = /^(.*)\.webp$/i.exec(src || '');
  if (!match) return '';
  const roots = [hexo.source_dir, path.join(hexo.theme_dir, 'source')];
  const exists = (rel) => roots.some((root) => fs.existsSync(path.join(root, rel)));
  const small = match[1] + '_wall-360.webp', medium = match[1] + '_wall.webp';
  if (!exists(small) || !exists(medium)) return '';
  const url = this.url_for.bind(this);
  return `${url(small)} 360w, ${url(medium)} 560w, ${url(src)} 1016w`;
});
