import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';

const dist = path.resolve('dist');
const server = await import(pathToFileURL(path.join(dist, 'server/entry-server.js')).href);
const routes = server.getRoutes();
const config = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
const baseline = process.env.GASFITTER_SEO_BASELINE
  ? JSON.parse(fs.readFileSync(process.env.GASFITTER_SEO_BASELINE, 'utf8')) : null;
const decode = value => value?.replaceAll('&amp;', '&').replaceAll('&quot;', '"')
  .replaceAll('&#x27;', "'").replaceAll('&#39;', "'").replaceAll('&lt;', '<').replaceAll('&gt;', '>');
const attributes = tag => Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)]
  .map(([, name, double, single]) => [name, decode(double ?? single)]));
const tags = (html, name) => [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, 'gi'))].map(match => attributes(match[0]));
const canonical = html => tags(html, 'link').filter(tag => tag.rel === 'canonical').map(tag => tag.href);
const meta = (html, name) => tags(html, 'meta').filter(tag => tag.name === name || tag.property === name).map(tag => tag.content);
const title = html => decode(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]);
const fileFor = route => path.join(dist, route.replace(/^\//, ''), 'index.html');
const pageFor = route => fs.readFileSync(fileFor(route), 'utf8');
const sitemapUrls = [...fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => decode(match[1]));

test('every published sitemap URL has its own HTML and unchanged www canonical', () => {
  assert.equal(new Set(sitemapUrls).size, sitemapUrls.length);
  for (const url of sitemapUrls) {
    const parsed = new URL(url);
    assert.equal(parsed.origin, 'https://www.gasfitter.ca');
    const html = pageFor(parsed.pathname);
    assert.deepEqual(canonical(html), [url], url);
    assert.ok(title(html), url);
    assert.equal(meta(html, 'description').length, 1, url);
    assert.ok(!meta(html, 'robots').some(value => /noindex/i.test(value)), url);
    assert.ok(!html.includes('404 / PAGE NOT FOUND'), url);
  }
  for (const route of routes) assert.ok(sitemapUrls.includes(`https://www.gasfitter.ca${route}`), route);
  for (const route of ['/gas-line-planner/', '/what-to-do-if-you-smell-gas-at-home/', '/tank-vs-tankless-gas-water-heaters/', '/what-is-a-direct-vent-gas-fireplace/', '/how-long-do-gas-furnaces-last/']) {
    assert.ok(sitemapUrls.includes(`https://www.gasfitter.ca${route}`), route);
  }
});

test('known React routes retain slash, no-slash and index.html rendering', () => {
  for (const route of routes) {
    const expected = server.render(route);
    assert.equal(server.render(route === '/' ? '/' : route.slice(0, -1)), expected, route);
    assert.equal(server.render(`${route}index.html`), expected, route);
    assert.ok(!expected.includes('404 / PAGE NOT FOUND'), route);
  }
});

test('core pages have distinct descriptive search/social metadata with matching schema', () => {
  const titles = [];
  const descriptions = [];
  for (const [route, expected] of Object.entries(server.corePageMetadata)) {
    const html = pageFor(route);
    titles.push(title(html));
    descriptions.push(meta(html, 'description')[0]);
    assert.equal(title(html), `${expected.title} | Gas Fitter Canada`, route);
    for (const name of ['description', 'og:description', 'twitter:description']) assert.deepEqual(meta(html, name), [expected.description], `${route} ${name}`);
    for (const name of ['og:title', 'twitter:title']) assert.deepEqual(meta(html, name), [expected.title], `${route} ${name}`);
    const schema = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(match => JSON.parse(match[1]));
    assert.ok(schema.some(item => item['@type'] === 'WebPage' && item.name === expected.title && item.description === expected.description && item.url === `https://www.gasfitter.ca${route}`), route);
  }
  assert.equal(new Set(titles).size, titles.length);
  assert.equal(new Set(descriptions).size, descriptions.length);
  assert.match(title(pageFor('/')), /^Gas Fitting/);
  assert.doesNotMatch(title(pageFor('/')), /licensed|every connection/i);
});

test('global navigation and the service hub directly expose existing destinations', () => {
  for (const route of routes) {
    const html = pageFor(route);
    const nav = html.match(/<nav>([\s\S]*?)<\/nav>/)?.[1] ?? '';
    for (const href of ['/services/', '/locations/', '/blog/']) assert.ok(tags(nav, 'a').some(a => a.href === href), `${route}: ${href}`);
  }
  const links = tags(pageFor('/services/'), 'a').map(a => a.href);
  for (const route of ['/furnaces/', '/boilers/', '/hot-water-tanks/', '/heat-pumps/', '/fireplaces/', '/outdoor-gas/', '/gas-fitting/', '/gas-piping/', '/underground-gas-lines/', '/gas-lines-vancouver/', '/gas-line-planner/']) assert.ok(links.includes(route), route);
  assert.ok(tags(pageFor('/'), 'a').some(a => a.href === '/#contact'));
  assert.ok(pageFor('/older-boiler-no-heat-burnaby-repair-assessment/').includes('mailto:bee@beewarm.ca'));
});

test('unknown paths use a nonindexable not-found document and an explicit final 404 route', () => {
  const html = fs.readFileSync(path.join(dist, '404.html'), 'utf8');
  assert.deepEqual(canonical(html), []);
  assert.ok(meta(html, 'robots').some(value => /noindex/i.test(value)));
  assert.match(title(html), /Page not found/);
  assert.ok(html.includes('404 / PAGE NOT FOUND'));
  assert.ok(!sitemapUrls.some(url => /\/404(?:\.html|\/)?$/.test(url)));
  assert.deepEqual(config.routes[0], { handle: 'filesystem' });
  const fallback = config.routes.at(-1);
  assert.equal(fallback.status, 404);
  assert.equal(fallback.dest, '/404.html');
  assert.ok(!config.routes.some(route => route.dest === '/index.html'));
  for (const input of ['/seo-audit-missing-page-20261212/', '/missing/deep/path/', '/missing-file.png', '/services/not-a-real-page/?check=1', '/constructor/', '/toString/', '/__proto__/']) {
    const pathname = new URL(input, 'https://www.gasfitter.ca').pathname;
    assert.ok(new RegExp(`^(?:${fallback.src})$`).test(pathname), pathname);
    const rendered = server.render(pathname);
    assert.ok(rendered.includes('404 / PAGE NOT FOUND'), pathname);
    assert.ok(!rendered.includes('Every connection.'), pathname);
  }
  // This checks source/build routing intent. Hosted HTTP status still requires deployment verification.
});

test('baseline content, imported guides, planner and publication controls remain intact', { skip: !baseline }, () => {
  assert.deepEqual(sitemapUrls, baseline.pages.map(page => page.url));
  for (const page of baseline.pages) {
    const html = pageFor(page.path);
    assert.equal(decode(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1]), page.h1, page.path);
    assert.deepEqual([...html.matchAll(/"datePublished"\s*:\s*"([^"]+)"/g)].map(match => match[1]), page.datePublished, page.path);
    if (page.path !== '/services/') assert.deepEqual(html.match(/<article\b[^>]*>[\s\S]*?<\/article>/g) ?? [], page.articleBlocks, page.path);
    if (!server.corePageMetadata[page.path]) {
      assert.equal(title(html), page.title, page.path);
      assert.deepEqual(meta(html, 'description'), [page.description], page.path);
    }
  }
  for (const [file, expected] of Object.entries(baseline.unchangedFiles)) {
    const actual = createHash('sha256').update(fs.readFileSync(file)).digest('hex');
    assert.equal(actual, expected, file);
  }
});
