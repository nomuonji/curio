import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const dataDir = 'src/data/world-elsewhere';
const dataFiles = new Set(['seed.json', 'art.json', 'thought.json', 'living.json', 'hack.json', 'culture.json']);
const files = (await readdir(dataDir)).filter(file => dataFiles.has(file));
const entries = (await Promise.all(files.map(async file =>
  JSON.parse(await readFile(dataDir + '/' + file, 'utf8')),
))).flat();
const economyLabels = {
  paid: '報酬あり',
  funded: '助成・制作支援あり',
  sales: '販売・委託の窓口あり',
  commission: '受託の相談窓口あり',
  offset: '食住などの費用を補える',
  'out-of-pocket': '参加者負担',
  unconfirmed: '未確認',
};
// Preserve existing entries while allowing further additions.
const requiredIds = [
  "acc-next-gwangju",
  "berlin-school-sound",
  "better-sg",
  "casa-wabi-puerto",
  "chindon-street-advertising",
  "civic-tech-toronto",
  "code-for-boston",
  "codebridge",
  "colorama-berlin",
  "dechen-writing",
  "det-self-sustaining",
  "ems-stockholm",
  "erraid-community-week",
  "floating-berlin",
  "fruitmarket-books",
  "g0v",
  "glasgow-zine-library",
  "grandchamp-retreat",
  "hechale-mexico",
  "iona-abbey-work",
  "la-art-book-fair",
  "labri",
  "melbourne-esperanto",
  "metadecidim",
  "mondragon-otalora",
  "oklab-berlin",
  "plum-village-day",
  "pluscarden",
  "recurse",
  "restart-project",
  "risolab-nyc",
  "saari-residence",
  "sadhana-forest-india",
  "rokkoku-kitchen-screening",
  "sticky-institute",
  "suderbyn",
  "sunseed",
  "svanholm",
  "taize-week",
  "torri-superiore",
  "trama-viseu",
  "treasure-hill-taipei",
  "twin-oaks",
  "wat-pah-nanachat",
  "waterperry-economics",
  "wheelmap",
  "zku"
];
for (const id of requiredIds) assert.ok(entries.some(entry => entry.id === id), 'required feature retained: ' + id);
const allIds = new Set(entries.map(entry => entry.id));
const rokkoku = entries.find(entry => entry.id === 'rokkoku-kitchen-screening');
assert.ok(rokkoku?.sources.some(source => source.url === 'https://rokkokukitchen.com/screening/'), 'screening fees link to the rights holder');
assert.match(rokkoku.cost, /33,000円.*55,000円.*550円/, 'regional screening fee tiers remain visible');
assert.match(rokkoku.economy.detail, /75,000円.*55,000円.*12,000円.*8,000円/, 'illustration distinguishes revenue and costs');
assert.equal(50 * 1500 - 55000 - 12000, 8000, 'illustrative balance is correct');
const sticky = entries.find(entry => entry.id === 'sticky-institute');
assert.equal(sticky?.economy?.kind, 'sales');
assert.match(sticky.entry, /AI生成物を含む作品は不可/, 'AI-generated material cannot be consigned');
assert.match(sticky.entry, /A\$10以上は委員会が審査/, 'higher-price titles require review');
assert.match(sticky.entry, /豪ドル.*PayPal.*海外委託者には不要/, 'international terms remain visible');
assert.match(sticky.economy.detail, /6カ月超.*部分払いはなく.*海外への返送は不可/, 'payment and international returns remain distinct');
assert.equal(8 * 800 * 80 / 100, 5120, 'illustrative proceeds in cents');
assert.equal(5120 - 3000 - 2000, 120, 'illustrative balance excludes other fees');
for (const entry of entries) {
  assert.ok(entry.sources?.length, entry.id + ' keeps original source links');
  assert.ok(entry.scene && entry.idea && entry.entry && entry.duration && entry.cost, entry.id + ' keeps complete facts');
  if (entry.image) {
    assert.ok(entry.image.alt && entry.image.note && entry.image.credit, entry.id + ' image needs Japanese alt/context/credit');
    assert.match(entry.image.src, /^\/media\/world\//, entry.id + ' local image avoids third-party request');
    assert.ok(entry.image.width && entry.image.height, entry.id + ' local image declares exact dimensions');
    assert.match(entry.image.sourceUrl, /^https:\/\/commons\.wikimedia\.org\//);
    assert.match(entry.image.licenseUrl, /^https:\/\/creativecommons\.org\/licenses\//);
  }
  for (const video of entry.videos ?? []) {
    assert.match(video.id, /^[A-Za-z0-9_-]{11}$/);
    assert.match(video.sourceUrl, /^https:\/\/www\.youtube\.com\/watch\?v=/);
    assert.ok(video.credit && video.title, entry.id + ' official video has visible attribution and title');
  }
}
const laFair = entries.find(entry => entry.id === 'la-art-book-fair');
assert.equal(laFair?.status, 'not-held', '2027 cancellation must not advertise an application');
assert.match(laFair.entry, /2027年.*開催はありません/, 'cancellation is clear before following the link');
assert.equal(laFair.sources[0].url, 'https://printedmatterartbookfairs.org/', 'current organizer notice is the primary source');
const chindon = entries.find(entry => entry.id === 'chindon-street-advertising');
assert.equal(chindon?.economy?.kind, 'commission', 'advertising services are commissioned');
assert.equal(economyLabels.commission, '受託の相談窓口あり', 'commission is distinct from selling goods');
assert.ok(allIds.has('melbourne-esperanto') && allIds.has('sticky-institute'), 'Melbourne pair records retained');

const port = Number(process.env.CURIO_WORLD_TEST_PORT || 4177);
const base = 'http://127.0.0.1:' + port;
const server = spawn('node', ['node_modules/astro/astro.js', 'preview', '--host', '127.0.0.1', '--port', String(port)], { stdio: 'inherit' });
let browser;
try {
  for (let retry = 0; retry < 60; retry++) {
    if (server.exitCode !== null) throw new Error('preview exited: ' + server.exitCode);
    if (await fetch(base + '/world/').then(response => response.ok).catch(() => false)) break;
    if (retry === 59) throw new Error('preview failed');
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  browser = await chromium.launch({
    headless: true,
    ...(process.env.CURIO_CHROMIUM_EXECUTABLE ? { executablePath: process.env.CURIO_CHROMIUM_EXECUTABLE } : {}),
  });

  for (const width of [320, 390, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: 844 }, javaScriptEnabled: false });
    await context.route('**/*', route => new URL(route.request().url()).origin === base ? route.continue() : route.abort());
    const page = await context.newPage();
    await page.goto(base + '/');
    await page.getByRole('link', { name: /世界の入り口/ }).first().click();
    assert.equal(new URL(page.url()).pathname, '/world/');
    assert.equal(await page.getByRole('heading', { name: '世界の入り口。' }).count(), 1);
    assert.equal(await page.locator('.world-card').count(), entries.length, 'all grouped records visible');
    assert.equal(await page.locator('.front-door').count(), 3, 'curated media rail stays compact');
    assert.equal(await page.locator('.quick-list').getAttribute('href'), '#world-list', 'quick list jump remains reachable');

    const firstPhoto = page.locator('.front-door').first().locator('img');
    const photoBox = await firstPhoto.boundingBox();
    if (width <= 390) assert.ok(photoBox && photoBox.y < 300, 'real place photo begins in the first mobile fold');
    assert.ok(photoBox, 'featured media has a visible box at ' + width + 'px');
    await firstPhoto.evaluate(image => image.decode());
    const photoInfo = await firstPhoto.evaluate(image => ({
      width: image.naturalWidth,
      height: image.naturalHeight,
      declaredWidth: Number(image.getAttribute('width')),
      declaredHeight: Number(image.getAttribute('height')),
      alt: image.alt,
    }));
    assert.equal(photoInfo.width, photoInfo.declaredWidth, 'featured image naturalWidth matches declared width');
    assert.equal(photoInfo.height, photoInfo.declaredHeight, 'featured image naturalHeight matches declared height');
    assert.ok(photoInfo.alt, 'featured photo has descriptive alt text');

    const pairIds = ['melbourne-esperanto', 'sticky-institute'];
    for (const id of pairIds) {
      assert.ok(allIds.has(id), 'Melbourne pair ID retained: ' + id);
      const link = page.locator('.city-pair a[href="#' + id + '"]');
      await link.click();
      assert.equal(new URL(page.url()).hash, '#' + id);
      assert.equal(await page.locator('article#' + id).count(), 1);
    }

    const categoryLinks = page.getByRole('navigation', { name: '活動テーマ' }).getByRole('link');
    assert.equal(await categoryLinks.count(), new Set(entries.map(entry => entry.category)).size);
    for (const link of await categoryLinks.all()) {
      const target = await link.getAttribute('href');
      assert.equal(await page.locator('section' + target).count(), 1, 'theme anchor resolves');
    }

    for (const entry of entries) {
      const card = page.locator('article#' + entry.id);
      assert.equal(await card.count(), 1, 'one canonical card for ' + entry.id);
      if (entry.id === 'la-art-book-fair') {
        assert.match(await card.locator('.card-status').textContent(), /開催なし/, 'cancellation is visible on the closed card');
        assert.match(await card.locator('.card-facts').textContent(), /2027年は開催なし/, 'no outdated event date is shown');
      }
      if (entry.id === 'ems-stockholm') {
        assert.equal(entry.status, 'research', 'expired residency is not shown as an open application');
        assert.match(await card.locator('.detail-copy').textContent(), /2026年12月1〜31日で終了/);
      }
      if (entry.id === 'berlin-school-sound') {
        const fees = await card.locator('.card-facts').textContent();
        for (const value of ['€1,100', '€1,300', '12月15日', '決済価格'])
          assert.ok(fees.includes(value), 'conflicting course prices are visible: ' + value);
      }
      if (entry.id === 'sticky-institute') {
        const details = card.locator('.detail-copy');
        await card.locator('summary').click();
        const text = await details.innerText();
        for (const value of ['AI生成物を含む作品は不可', 'A$10以上', 'PayPal', '海外への返送は不可', 'A$51.20'])
          assert.ok(text.includes(value), 'consignment condition visible: ' + value);
        await card.locator('summary').click();
      }
      if (entry.id === 'trama-viseu') {
        const details = await card.locator('.detail-copy').textContent();
        assert.match(details, /2027年1月3日まで/, 'TRAMA registration deadline follows the organizer');
        assert.doesNotMatch(details, /12月31日まで/, 'expired deadline is absent');
        assert.match(await card.locator('.card-facts').textContent(), /自己都合の取消・不参加は返金なし/, 'cancellation condition is visible');
      }
      if (entry.id === 'hechale-mexico') {
        const details = await card.locator('.detail-copy').textContent();
        assert.match(details, /2027年3〜11月.*随時審査/, 'rolling review is visible');
        assert.doesNotMatch(details, /12月30日|2月28日締切/, 'obsolete intake deadlines are absent');
        const fees = await card.locator('.card-facts').textContent();
        for (const amount of ['US$1,300', 'US$1,900', 'US$2,100', 'US$2,800', 'US$700'])
          assert.ok(fees.includes(amount), 'room-specific fee or scholarship visible: ' + amount);
      }
      assert.equal(await card.locator('.card-activity p').textContent(), entry.scene, entry.id + ' concise activity matches source');
      assert.equal(await card.locator('.card-facts dd').nth(0).textContent(), entry.duration, entry.id + ' duration visible before opening');
      assert.equal(await card.locator('.card-facts dd').nth(1).textContent(), entry.cost, entry.id + ' cost visible before opening');
      assert.ok((await card.locator('.economy-badge').textContent()).includes(economyLabels[entry.economy?.kind ?? 'unconfirmed']), entry.id + ' economy class is explicit');
      assert.equal(await card.locator('.sources a').count(), entry.sources.length, entry.id + ' source count retained');
      for (let index = 0; index < entry.sources.length; index++) {
        assert.equal(await card.locator('.sources a').nth(index).getAttribute('href'), entry.sources[index].url, entry.id + ' exact source URL preserved');
      }
      const detail = card.locator('.detail-copy');
      const detailText = await detail.textContent();
      for (const value of [entry.scene, entry.idea, entry.entry, entry.duration, entry.cost]) {
        assert.ok(detailText.includes(value), entry.id + ' retains full detail text');
      }
      assert.match(detailText, /活動とお金/);
      assert.match(detailText, /空席・参加可否の保証なし/);

      if (entry.image) {
        const image = card.locator('.card-image img');
        assert.equal(await image.getAttribute('alt'), entry.image.alt, entry.id + ' card image alt preserved');
        assert.equal(Number(await image.getAttribute('width')), entry.image.width, entry.id + ' width metadata matches');
        assert.equal(Number(await image.getAttribute('height')), entry.image.height, entry.id + ' height metadata matches');
        const caption = await card.locator('.card-image figcaption').innerText();
        assert.ok(caption.includes(entry.image.note), entry.id + ' photo context note visible');
        assert.ok(caption.includes(entry.image.credit), entry.id + ' photo creator/license attribution visible');
        assert.equal(await card.locator('.card-image figcaption a').first().getAttribute('href'), entry.image.sourceUrl);
        assert.equal(await card.locator('.card-image figcaption a').last().getAttribute('href'), entry.image.licenseUrl);
      }
    }

    const samples = new Map(entries.map(entry => [entry.economy?.kind ?? 'unconfirmed', entry]));
    for (const entry of samples.values()) {
      const card = page.locator('article#' + entry.id);
      const detail = card.locator('.detail-copy');
      assert.equal(await card.locator('details').getAttribute('open'), null, entry.id + ' details start closed');
      await card.locator('summary').click();
      assert.notEqual(await card.locator('details').getAttribute('open'), null, entry.id + ' details open by native summary');
      assert.ok(await detail.isVisible());
      assert.match(await detail.innerText(), /空席・参加可否の保証なし/);
      await card.locator('summary').click();
      assert.equal(await card.locator('details').getAttribute('open'), null, entry.id + ' details close again');
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no horizontal overflow at ' + width);
    await context.close();
    console.log('World feature: ' + entries.length + ' records, sources, full details, and responsive layout at ' + width + 'px');
  }

  // The guide-specific selector must not share ReaderState's autoplay handler.
  const mediaContext = await browser.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: true });
  const embedRequests = [];
  mediaContext.on('request', request => {
    const url = new URL(request.url());
    if (url.hostname.includes('youtube')) embedRequests.push(request.url());
  });
  await mediaContext.route('**/*', route => new URL(route.request().url()).origin === base ? route.continue() : route.abort());
  const mediaPage = await mediaContext.newPage();
  await mediaPage.goto(base + '/world/');
  assert.equal(await mediaPage.locator('.world-video-frame iframe').count(), 0, 'video players are absent before reader action');
  assert.deepEqual(embedRequests, [], 'no YouTube request before reader action');

  for (const entry of entries.filter(item => item.videos?.length)) {
    const card = mediaPage.locator('article#' + entry.id);
    for (const [videoIndex, video] of entry.videos.entries()) {
      const figure = card.locator('.card-video').nth(videoIndex);
      const fallback = figure.locator('a[href="' + video.sourceUrl + '"]');
      assert.equal(await fallback.count(), 1, entry.id + ' has a direct official video fallback');
      assert.ok(await fallback.isVisible());
      const button = figure.locator('[data-world-play-video]');
      assert.equal(await button.getAttribute('data-embed-id'), video.id);
      const frame = figure.locator('iframe');
      const [embedRequest] = await Promise.all([
        mediaPage.waitForRequest(request => {
          const url = new URL(request.url());
          return url.hostname === 'www.youtube-nocookie.com' && url.pathname === '/embed/' + video.id;
        }, { timeout: 15000 }),
        button.click().then(() => frame.scrollIntoViewIfNeeded()),
      ]);
      const embedUrl = await frame.getAttribute('src');
      assert.equal(new URL(embedUrl).hostname, 'www.youtube-nocookie.com');
      assert.equal(new URL(embedUrl).pathname, '/embed/' + video.id);
      assert.notEqual(new URL(embedUrl).searchParams.get('autoplay'), '1', 'player never autoplays');
      assert.equal(await frame.getAttribute('title'), video.title, 'iframe gets accessible title');
      assert.equal(await mediaPage.evaluate(() => document.activeElement?.tagName), 'IFRAME', 'explicit activation transfers keyboard focus to player');
      assert.ok(await fallback.isVisible(), 'direct official fallback remains visible after player opens');
      assert.equal(embedRequest.url(), embedUrl, 'explicit activation sends the expected embed request');
    }
  }
  await mediaContext.close();
} finally {
  if (browser) await browser.close();
  server.kill();
}
