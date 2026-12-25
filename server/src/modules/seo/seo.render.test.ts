import '../../test/env';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildSitemap, esc, productSharePage, summary } from './seo.render';

const product = {
  title: 'Chikankari "Cotton" Kurti',
  slug: 'chikankari-cotton-kurti',
  description: 'Fine cotton voile with hand-done <chikankari> embroidery. '.repeat(6),
  price: 3400,
  finalPrice: 2900,
  images: ['https://images.pexels.com/photos/1/pexels-photo-1.jpeg?auto=compress&w=1200'],
  totalStock: 4,
};

test('esc makes text safe inside HTML attributes', () => {
  assert.equal(
    esc(`<a href="x">Tom & 'Jerry'</a>`),
    '&lt;a href=&quot;x&quot;&gt;Tom &amp; &#39;Jerry&#39;&lt;/a&gt;',
  );
});

test('summary cuts long text at a word and adds an ellipsis', () => {
  const s = summary('word '.repeat(60), 50);
  assert.ok(s.length <= 50);
  assert.ok(s.endsWith('…'));
  assert.ok(!s.includes('wor…'));
  assert.equal(summary('  short   text '), 'short text');
});

test('sitemap lists full URLs with dates and priorities', () => {
  const xml = buildSitemap('https://ricoverse.com', [
    { path: '/', priority: 1 },
    { path: '/product/a&b', lastmod: new Date('2026-12-20T10:00:00Z'), priority: 0.8 },
  ]);
  assert.match(xml, /^<\?xml version="1.0"/);
  assert.match(xml, /<loc>https:\/\/ricoverse.com\/<\/loc>/);
  assert.match(xml, /<loc>https:\/\/ricoverse.com\/product\/a&amp;b<\/loc>/);
  assert.match(xml, /<lastmod>2026-12-20<\/lastmod>/);
  assert.match(xml, /<priority>0.8<\/priority>/);
});

test('share page has photo, price, sale note, escaped title and a redirect', () => {
  const html = productSharePage('https://ricoverse.com', product, 'https://x/default.jpg');
  assert.match(
    html,
    /property="og:image" content="https:\/\/images.pexels.com\/photos\/1\/pexels-photo-1.jpeg\?auto=compress&amp;w=1200"/,
  );
  assert.match(
    html,
    /property="og:title" content="Chikankari &quot;Cotton&quot; Kurti — ৳2,900 \| RICOVERSE"/,
  );
  assert.match(html, /On sale \(was ৳3,400\)/);
  assert.match(html, /&lt;chikankari&gt;/);
  assert.ok(!html.includes('<chikankari>'));
  assert.match(html, /content="0; url=https:\/\/ricoverse.com\/product\/chikankari-cotton-kurti"/);
  assert.match(html, /product:availability" content="in stock"/);
});

test('share page falls back to the default photo and says out of stock', () => {
  const html = productSharePage(
    'https://ricoverse.com',
    { ...product, images: [], totalStock: 0, finalPrice: 3400 },
    'https://x/default.jpg',
  );
  assert.match(html, /og:image" content="https:\/\/x\/default.jpg"/);
  assert.match(html, /out of stock/);
  assert.ok(!html.includes('On sale'));
});
