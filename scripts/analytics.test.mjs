import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const script = readFileSync(new URL('../public/analytics.js', import.meta.url), 'utf8');
function run({ hostname = 'curio-elq.pages.dev', pathname = '/', disabled = false, storageFails = false } = {}) {
  const tags = [];
  const window = {
    location: { hostname, pathname, origin: 'https://' + hostname, search: '?private=yes', hash: '#secret' },
    localStorage: { getItem() { if (storageFails) throw Error('unavailable'); return disabled ? '1' : null; } }
  };
  const document = {
    referrer: 'https://example.org/private?token=secret',
    createElement: () => ({}),
    head: { appendChild: tag => tags.push(tag) }
  };
  runInNewContext(script, { window, document, URL, Date });
  return { window, tags };
}

test('only the public production site loads analytics', () => {
  for (const options of [{ hostname: 'preview.curio-elq.pages.dev' }, { pathname: '/saved/' },
    { pathname: '/history/' }, { pathname: '/privacy/' }, { disabled: true }, { storageFails: true }]) {
    assert.equal(run(options).tags.length, 0);
  }
});
test('page views omit query strings, fragments and referrer paths', () => {
  const { window, tags } = run({ pathname: '/p/example/' });
  assert.equal(tags.length, 1);
  assert.match(tags[0].src, /gtag\/js\?id=G-Q5G11NL0WQ$/);
  const config = window.dataLayer[1];
  assert.equal(config[0], 'config');
  assert.equal(config[2].page_location, 'https://curio-elq.pages.dev/p/example/');
  assert.equal(config[2].page_referrer, 'https://example.org');
});
