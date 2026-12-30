'use strict';

// Better alt text for search engines and screen readers, from source/_data/image_alts.yml.
// Templates fall back to the bare project name ("Hydration") for slide images, and Playground
// stills have none. At build time this swaps those for the description listed for that file.
// It never touches a hand-written alt, an aria-hidden image, or an empty alt outside /playground/
// (empty there means "decorative", e.g. the social wall copies and the next-project link).

function escapeAttr(value) {
  return String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

function unescapeAttr(value) {
  return value.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
}

hexo.extend.filter.register('after_render:html', function (str) {
  const data = hexo.locals.get('data') || {};
  const alts = data.image_alts;
  if (!alts || !str.includes('<img')) return str;

  // Alts that only name a project count as generic and may be replaced
  const generic = new Set();
  hexo.locals.get('pages').forEach(function (page) {
    if (page.title) generic.add(String(page.title).trim());
    if (page.short_title) generic.add(String(page.short_title).trim());
  });

  const root = hexo.config.root || '/';

  const lookup = function (src) {
    let path = src.split(/[?#]/)[0].replace(/^https?:\/\/[^/]+/, '');
    if (root !== '/' && path.startsWith(root)) path = '/' + path.slice(root.length);
    try { path = decodeURI(path); } catch (e) { /* keep as is */ }
    path = path.replace(/^\/images\/work\/sharp\/(.+)\.\w+$/, '/images/work/$1.webp'); // the sharp slides are listed under their plain name
    return alts[path] || alts[path.replace(/_dark(\.\w+)$/, '$1')] || null;
  };

  return str.replace(/<img\b[^>]*>/gi, function (tag) {
    if (/\saria-hidden="true"/i.test(tag)) return tag;
    const srcMatch = tag.match(/\ssrc="([^"]+)"/i);
    if (!srcMatch) return tag;
    const alt = lookup(srcMatch[1]);
    if (!alt) return tag;

    const altMatch = tag.match(/\salt="([^"]*)"/i);
    const current = altMatch ? unescapeAttr(altMatch[1]).trim() : null;
    const isPlayground = srcMatch[1].includes('/playground/');
    const replaceable = current === null || generic.has(current) || (current === '' && isPlayground);
    if (!replaceable) return tag;

    const attr = ' alt="' + escapeAttr(alt) + '"';
    return altMatch ? tag.replace(altMatch[0], attr) : tag.replace(/^<img\b/i, '<img' + attr);
  });
});
