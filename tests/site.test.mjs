import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { chromium } from 'playwright-core';

const origin = 'https://mistek.invalid';
const headers = Object.fromEntries(JSON.parse(readFileSync('vercel.json')).headers[0].headers
  .map(({ key, value }) => [key, value]));
const files = new Map(readdirSync('dist', { recursive: true, withFileTypes: true })
  .filter(entry => entry.isFile())
  .map(entry => {
    const path = entry.parentPath + '/' + entry.name;
    return [path.slice(4).replaceAll('\\', '/'), readFileSync(path)];
  }));
let browser;
before(async () => {
  browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' });
});
after(async () => browser?.close());

async function fixture(t, width = 1366, height = 820) {
  const page = await browser.newPage({
    viewport: { width, height }, reducedMotion: 'reduce', serviceWorkers: 'block',
  });
  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error' && !msg.text().includes('404 (Not Found)')) errors.push(msg.text());
  });
  page.on('pageerror', error => errors.push(error.message));
  t.after(async () => {
    await page.context().close();
    assert.deepEqual(errors, []);
  });
  page.setDefaultTimeout(5000);
  // All traffic stays in this fixture, including failed or delayed requests.
  const api = { requests: [], mode: 'error' };
  await page.context().route('**/*', async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.href === 'https://api.web3forms.com/submit') {
      api.requests.push(request.postData());
      if (api.mode === 'timeout') return;
      const success = api.mode === 'hold'
        ? await new Promise(resolve => { api.release = resolve; })
        : api.mode === 'success';
      return route.fulfill({ headers: { 'Access-Control-Allow-Origin': origin }, json: { success } });
    }
    if (url.origin !== origin || request.method() !== 'GET') return route.abort();
    const path = url.pathname;
    const body = files.get(path) ?? files.get(path === '/' ? '/index.html' : path + '.html');
    const contentType = ({ js: 'text/javascript', css: 'text/css', webp: 'image/webp', png: 'image/png' })[path.split('.').pop()] || 'text/html; charset=utf-8';
    return route.fulfill({ headers, contentType, status: body ? 200 : 404, body: body ?? files.get('/404.html') });
  });
  const visit = async path => {
    const response = await page.goto(origin + path);
    await page.waitForSelector('#root:not([data-page]) main');
    return response.status();
  };
  return { page, api, visit };
}

test('Six static pages, navigation, headings, accordion and 404 recovery', async t => {
  const { page, visit } = await fixture(t);
  for (const path of ['/', '/usluge', '/portfolio', '/cenovnik', '/kontakt', '/o-nama', '/missing']) {
    const missing = path === '/missing';
    assert.equal(await visit(path), missing ? 404 : 200);
    const html = files.get(missing ? '/404.html' : path === '/' ? '/index.html' : path + '.html').toString();
    assert.match(html, /<main>/);
    assert.ok(html.includes('<title>' + await page.title() + '</title>'));
    assert.equal(await page.locator('h1').count(), 1);
    assert.equal(await page.locator('link[rel=canonical]').count(), missing ? 0 : 1);
    assert.equal(await page.locator('meta[name=robots]').getAttribute('content'), missing ? 'noindex' : 'index,follow');
    const links = await page.locator('.main-nav a').evaluateAll(items => items.map(a => a.href));
    assert.equal(new Set(links).size, 6);
    if (path === '/usluge') {
      for (const button of await page.locator('.service-trigger').all()) {
        await button.click();
        assert.equal(await button.getAttribute('aria-expanded'), 'true');
        assert.equal(await page.locator('.service-detail:visible').count(), 1);
      }
    }
    if (path === '/portfolio') {
      assert.equal(await page.locator('main a[target=_blank]').count(), 1);
      assert.match(await page.locator('.project-preview img').evaluate(img => img.currentSrc), /ironpride-wide/);
    }
  }
  await page.locator('.not-found-actions a').first().click();
  await page.waitForSelector('.hero');
  assert.equal(await page.locator('meta[name=robots]').getAttribute('content'), 'index,follow');
});

test('All 12 packages persist across reload, history and independent URL entry', async t => {
  const { page, visit } = await fixture(t);
  for (const [i, build] of ['Starter', 'Business', 'Pro', 'Premium'].entries()) {
    await page.setViewportSize({ width: i % 2 ? 390 : 1366, height: 844 });
    for (const [j, maintenance] of ['Standard Plus', 'Standard Gold', 'Samo hosting'].entries()) {
      const verify = async () => {
        const text = await page.locator('.selection-summary').textContent();
        assert.ok(text.includes(build) && text.includes(maintenance), text);
        assert.equal(await page.locator('button[aria-pressed=true]').count(), 2);
      };
      await visit('/cenovnik?upit=opsti');
      await page.locator('.build-card button').nth(i).click();
      await page.locator('.maintenance-grid a').nth(j).click();
      await verify();
      const link = page.url().slice(origin.length);
      await page.reload();
      await page.waitForSelector('#root:not([data-page]) main');
      await verify();
      await page.goBack();
      await page.waitForSelector('.maintenance-grid');
      await page.goBack();
      await page.waitForSelector('.build-grid');
      await page.goForward();
      await page.waitForSelector('.maintenance-grid');
      await page.goForward();
      await verify();
      await visit('/kontakt?upit=opsti');
      await visit(link);
      await verify();
    }
  }
  await page.locator('.menu-toggle').click();
  await page.locator('.main-nav [aria-current]').click();
  assert.match(await page.locator('.selection-summary').innerText(), /Premium.*Samo hosting/);
  await visit('/kontakt?izrada=pro');
  await page.waitForSelector('form');
  assert.match(await page.locator('.selection-summary').innerText(), /Pro.*Održavanje nije odabrano/);
  await visit('/cenovnik?izrada=pro&korak=2');
  await page.locator('.menu-toggle').click();
  await page.locator('.nav-cta').click();
  await page.waitForSelector('form');
  assert.match(await page.locator('.selection-summary').innerText(), /Pro.*Održavanje nije odabrano/);
  await page.getByRole('button', { name: 'Opšti upit' }).click();
  assert.match(await page.locator('.selection-summary').textContent(), /Opšti upit/);
});

test('Keyboard, landscape menu, focus, premium badge and forced colors', async t => {
  const { page, visit } = await fixture(t, 568, 320);
  await visit('/');
  const toggle = page.locator('.menu-toggle');
  await toggle.focus();
  await page.keyboard.press('Enter');
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press('Tab');
    assert.ok(await page.locator('.main-nav a').nth(i).evaluate(a => document.activeElement === a));
  }
  const rect = await page.locator('.nav-cta').boundingBox();
  assert.ok(rect.y >= 0 && rect.y + rect.height <= 320);
  await page.keyboard.press('Escape');
  assert.ok(await toggle.evaluate(e => e === document.activeElement));
  await page.setViewportSize({ width: 390, height: 844 });
  await visit('/cenovnik');
  await page.locator('.build-card button').first().click();
  await page.waitForSelector('h1:focus');
  await page.waitForFunction(() => document.querySelector('.plan-flag').getBoundingClientRect().top >= document.querySelector('.maintenance-grid').getBoundingClientRect().top);
  await page.locator('.maintenance-grid a').first().click();
  await page.emulateMedia({ forcedColors: 'active' });
  assert.equal(await page.locator('textarea').evaluate(e => getComputedStyle(e).forcedColorAdjust), 'auto');
});

test('General inquiry, validation, rejection, timeout, success and editing', async t => {
  const { page, visit, api } = await fixture(t, 390, 844);
  await visit('/kontakt');
  const message = page.locator('textarea');
  const send = page.locator('[type=submit]');
  await send.click();
  assert.equal(api.requests.length, 0);
  await page.fill('[name=name]', 'Test');
  await page.fill('[name=email]', 'test@example.invalid');
  await message.fill('Proba');
  await send.click();
  await page.waitForSelector('[role=alert]');
  assert.match(api.requests[0], /Opšti upit/);
  assert.equal(await message.inputValue(), 'Proba');
  await message.fill('Izmena');
  assert.equal(await page.locator('[role=alert]').count(), 0);
  api.mode = 'timeout';
  await send.click();
  assert.ok(await message.isDisabled());
  assert.ok(await page.locator('.topic-pill').first().isDisabled());
  await page.waitForSelector('[role=alert]', { timeout: 20000 });
  assert.match(await page.locator('[role=alert]').textContent(), /isteklo/);
  assert.equal(await message.inputValue(), 'Izmena');
  await page.locator('.topic-pill').nth(1).click();
  await page.getByRole('button', { name: /Standard Plus/ }).click();
  api.mode = 'success';
  await send.click();
  await page.waitForSelector('[role=status]');
  assert.match(api.requests[2], /Starter.*Standard Plus/);
  assert.equal(await message.inputValue(), '');
  await message.fill('Nova poruka');
  assert.equal(await page.locator('[role=status]').count(), 0);
});

async function assertFeedbackVisible(page, role) {
  const feedback = page.getByRole(role);
  await feedback.waitFor();
  await page.waitForFunction(selector => {
    const rect = document.querySelector(selector).getBoundingClientRect();
    const header = document.querySelector('.site-header').getBoundingClientRect();
    return rect.top >= header.bottom - 1 && rect.bottom <= innerHeight + 1;
  }, '[role="' + role + '"]');
}

test('Optimized favicon and original social image', async () => {
  const favicon = files.get('/favicon.png');
  assert.ok(favicon.length < 15 * 1024);
  assert.equal(favicon.readUInt32BE(16), 96);
  assert.equal(favicon.readUInt32BE(20), 96);
  const social = files.get('/Mistek_Digital_Web_Orbital_Logo.png');
  assert.equal(social.length, 1623898);
  for (const [path, body] of files) {
    if (!path.endsWith('.html')) continue;
    const html = body.toString();
    assert.match(html, /rel="icon"[^>]*href="\/favicon\.png"/);
    assert.match(html, /property="og:image"[^>]*Mistek_Digital_Web_Orbital_Logo\.png/);
    assert.match(html, /name="twitter:image"[^>]*Mistek_Digital_Web_Orbital_Logo\.png/);
  }
});

test('Contact navigation and partial package inquiries on mobile and desktop', async t => {
  const { page, visit, api } = await fixture(t);
  for (const width of [390, 1366]) {
    await page.setViewportSize({ width, height: 844 });
    for (const path of ['/', '/usluge', '/portfolio', '/o-nama', '/cenovnik?izrada=starter&korak=2']) {
      await visit('/cenovnik?izrada=starter&korak=2');
      if (!path.startsWith('/cenovnik')) await visit(path);
      if (width <= 720) await page.locator('.menu-toggle').click();
      await page.locator('.main-nav .nav-cta').click();
      assert.equal(new URL(page.url()).pathname, '/kontakt');
      assert.match(await page.locator('.selection-summary').innerText(), /Starter.*Održavanje nije odabrano/);
    }
  }
  await visit('/kontakt?izrada=pro');
  await page.reload();
  await page.waitForSelector('#root:not([data-page]) main');
  await page.fill('[name=name]', 'Test');
  await page.fill('[name=email]', 'test@example.invalid');
  await page.fill('textarea', 'Proba');
  api.mode = 'success';
  await page.locator('[type=submit]').click();
  await assertFeedbackVisible(page, 'status');
  assert.match(api.requests[0], /Pro.*Održavanje nije odabrano/);
  assert.match(await page.getByRole('status').textContent(), /Pro.*Održavanje nije odabrano/);
});

test('Delayed success and rejection identify the submitted package after navigation', async t => {
  const { page, visit, api } = await fixture(t, 390, 844);
  for (const success of [true, false]) {
    await visit('/kontakt?izrada=pro&odrzavanje=standard-gold');
    await page.fill('[name=name]', 'Test');
    await page.fill('[name=email]', 'test@example.invalid');
    await page.fill('textarea', 'Proba');
    api.mode = 'hold';
    await page.locator('[type=submit]').click();
    await page.waitForSelector('fieldset[disabled]');
    await page.locator('a.flow-step').first().click();
    await page.locator('.build-card button').first().click();
    await page.locator('.maintenance-grid a').first().click();
    assert.match(await page.locator('.selection-summary').innerText(), /Starter.*Standard Plus/);
    assert.match(await page.locator('.form-message').innerText(), /prethodni upit: Pro.*Standard Gold/);
    assert.equal(await page.locator('[type=submit]').isDisabled(), true);
    assert.match(api.requests.at(-1), /Pro.*Standard Gold/);
    assert.equal(typeof api.release, 'function');
    api.release(success);
    const role = success ? 'status' : 'alert';
    await assertFeedbackVisible(page, role);
    const feedback = await page.getByRole(role).innerText();
    assert.match(feedback, /Pro.*Standard Gold/);
    assert.match(feedback, /Trenutni izbor nije poslat/);
    assert.doesNotMatch(feedback, /Starter|Standard Plus/);
    assert.match(await page.locator('.selection-summary').innerText(), /Starter.*Standard Plus/);
    assert.equal(await page.locator('textarea').inputValue(), success ? '' : 'Proba');
    assert.equal(await page.locator('[type=submit]').isEnabled(), true);
    await page.locator('textarea').fill('Novi upit');
    assert.equal(await page.getByRole(role).count(), 0);
  }
});

test('Inline package controls keep focus and scroll, feedback is in view', async t => {
  const { page, visit, api } = await fixture(t, 390, 844);
  await visit('/kontakt?izrada=pro&odrzavanje=standard-gold');
  const hosting = page.getByRole('button', { name: /Samo hosting/ });
  await hosting.focus();
  await hosting.scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => scrollY);
  assert.ok(before > 0);
  await page.keyboard.press('Enter');
  assert.ok(await hosting.evaluate(e => e === document.activeElement));
  await page.waitForFunction(() => document.querySelector('.selection-summary').textContent.includes('Samo hosting'));
  assert.equal(new URL(page.url()).pathname, '/kontakt');
  assert.ok(Math.abs(await page.evaluate(() => scrollY) - before) < 80);
  const visible = await hosting.boundingBox();
  assert.ok(visible.y >= 68 && visible.y + visible.height <= 844);

  await page.fill('[name=name]', 'Test');
  await page.fill('[name=email]', 'test@example.invalid');
  await page.fill('textarea', 'Proba');
  const send = page.locator('[type=submit]');
  api.mode = 'error';
  await send.click();
  await assertFeedbackVisible(page, 'alert');
  assert.match(await page.getByRole('alert').innerText(), /Samo hosting/);
  api.mode = 'success';
  await send.click();
  await assertFeedbackVisible(page, 'status');
  assert.match(await page.getByRole('status').innerText(), /Samo hosting/);

  // The opaque neutral borders contrast with the dark form background.
  const ratios = await page.locator('.topic-pill:not(.is-selected), .contact-form label').evaluateAll(elements =>
    elements.map(element => {
      const border = getComputedStyle(element).borderBottomColor.match(/\d+/g).slice(0, 3).map(Number);
      function luminance(rgb) {
        const [r, g, b] = rgb.map(value => {
          const channel = value / 255;
          return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      }
      return (luminance(border) + 0.05) / (luminance([41, 41, 41]) + 0.05);
    }));
  assert.ok(ratios.every(ratio => ratio >= 3), String(ratios));
});

test('Responsive pricing, visible maintenance options and unobstructed hero CTA', async t => {
  const { page, visit } = await fixture(t);
  for (const width of [320, 360, 390, 412, 480, 520, 521, 568, 720, 721, 768, 900, 901, 960, 1024, 1100, 1180, 1181, 1366, 1920]) {
    await page.setViewportSize({ width, height: 844 });
    await visit('/cenovnik?upit=opsti');
    const cards = await page.locator('.build-card').evaluateAll(elements => elements.map(element => {
      const price = element.querySelector('.plan-price strong');
      const priceBox = price.getBoundingClientRect();
      const cardBox = element.getBoundingClientRect();
      return [
        priceBox.height / parseFloat(getComputedStyle(price).lineHeight),
        priceBox.right <= cardBox.right,
        parseFloat(getComputedStyle(element.querySelector('li')).fontSize),
        element.scrollWidth <= element.clientWidth + 1,
        Math.round(cardBox.y),
      ];
    }));
    assert.ok(cards.every(([lines, fits, size, noOverflow]) => lines < 1.05 && fits && size >= 13 && noOverflow), width + ': ' + JSON.stringify(cards));
    const note = await page.locator('.build-card .plan-note').first().evaluate(element => {
      const text = element.firstChild;
      const amount = text.textContent.match(/65\s€$/);
      const range = document.createRange();
      range.setStart(text, amount.index);
      range.setEnd(text, text.length);
      return range.getClientRects().length;
    });
    assert.equal(note, 1, 'Additional page price wraps at ' + width);
    const firstRowCards = cards.filter(card => card[4] === cards[0][4]).length;
    assert.equal(firstRowCards, width <= 520 ? 1 : width <= 1180 ? 2 : 4);
    await page.locator('.build-card button').first().click();
    await page.waitForSelector('.maintenance-grid');
    const maintenance = await page.locator('.maintenance-grid').evaluate(grid => ({
      width: grid.clientWidth, scrollWidth: grid.scrollWidth,
      cards: [...grid.querySelectorAll('article')].map(card => {
        const rect = card.getBoundingClientRect();
        return [rect.left, rect.right, rect.top, rect.bottom, card.querySelector('.plan-price strong').textContent];
      }),
    }));
    assert.ok(maintenance.scrollWidth <= maintenance.width + 1, JSON.stringify(maintenance));
    assert.match(maintenance.cards[2][4], /10 €/);
    assert.ok(maintenance.cards.every(([left, right]) => left >= 0 && right <= width));
    if (width <= 720) assert.ok(maintenance.cards.every((card, i) => !i || card[2] >= maintenance.cards[i - 1][3]));
    await visit('/');
    const overlap = await page.evaluate(() => {
      const rail = document.querySelector('.hero-rail');
      const button = document.querySelector('.hero-actions .button');
      if (getComputedStyle(rail).display === 'none') return false;
      const a = rail.getBoundingClientRect(), b = button.getBoundingClientRect();
      return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
    });
    assert.equal(overlap, false, String(width));
  }
});

test('Prerender hydrates without mismatch across a calendar-year change', async t => {
  const { page, visit } = await fixture(t);
  const buildYear = Number(files.get('/index.html').toString().match(/data-year="(\d+)"/)[1]);
  for (const year of [buildYear - 1, buildYear + 1]) {
    await page.clock.setFixedTime(new Date(year, 0, 15, 12));
    for (const path of ['/', '/usluge', '/portfolio', '/cenovnik', '/kontakt', '/o-nama', '/missing']) {
      await visit(path);
      await page.waitForFunction(year => document.querySelector('.footer-bottom').textContent.includes('© ' + year), year);
      if (path === '/') assert.match(await page.locator('.hero-rail').innerText(), new RegExp('STUDIO / ' + year));
    }
  }
});

