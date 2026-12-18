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
      return route.fulfill({ headers: { 'Access-Control-Allow-Origin': origin }, json: { success: api.mode === 'success' } });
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
  await page.waitForSelector('.maintenance-grid');
  await page.locator('.menu-toggle').click();
  await page.locator('.nav-cta').click();
  assert.equal(await page.locator('form').count(), 0);
  await page.locator('.general-link').click();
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
  await page.locator('.maintenance-grid a').first().click();
  api.mode = 'success';
  await send.click();
  await page.waitForSelector('[role=status]');
  assert.match(api.requests[2], /Starter.*Standard Plus/);
  assert.equal(await message.inputValue(), '');
  await message.fill('Nova poruka');
  assert.equal(await page.locator('[role=status]').count(), 0);
});
