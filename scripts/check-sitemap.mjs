import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const base = 'https://curio-elq.pages.dev';
const xml = readFileSync('dist/sitemap.xml', 'utf8');
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => new URL(match[1].replaceAll('&amp;', '&')));
const paths = new Set(urls.map(url => url.pathname));
const noindex = html => /<meta\b[^>]*\bname=["']robots["'][^>]*\bcontent=["'][^"']*noindex/i.test(html);

assert.ok(urls.length > 0, 'sitemap has no URLs');
assert.equal(paths.size, urls.length, 'duplicate sitemap paths');
assert.ok(paths.has('/about/'), 'about page is missing');
for (const url of urls) {
  assert.equal(url.origin, base, 'unexpected sitemap origin');
  assert.ok(!/^\/(saved|history|privacy|culture)(\/|$)/.test(url.pathname), 'private or noindex page in sitemap: ' + url.pathname);
  const candidates = [decodeURIComponent(url.pathname), url.pathname]
    .map(path => join('dist', path.replace(/^\//, ''), 'index.html'));
  const file = candidates.find(existsSync);
  assert.ok(file, 'missing built page: ' + url.pathname);
  assert.ok(!noindex(readFileSync(file, 'utf8')), 'noindex page in sitemap: ' + url.pathname);
}

// Check the actual built shelf pages, including their canonical URLs.
function checkShelves(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const child = join(dir, entry.name);
    const file = join(child, 'index.html');
    if (!existsSync(file)) {
      checkShelves(child);
      continue;
    }
    const html = readFileSync(file, 'utf8');
    if (noindex(html)) continue;
    const canonical = html.match(/<link\b[^>]*\brel=["']canonical["'][^>]*\bhref=["']([^"']+)["']/i)?.[1];
    assert.ok(canonical, 'shelf lacks canonical URL: ' + child);
    const url = new URL(canonical);
    assert.equal(url.origin, base);
    assert.ok(paths.has(url.pathname), 'indexable shelf missing from sitemap: ' + url.pathname);
  }
}
assert.ok(existsSync('dist/shelf'), 'no built shelves');
checkShelves('dist/shelf');
console.log('Verified sitemap against ' + urls.length + ' built URLs and indexable shelves.');
