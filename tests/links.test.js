/**
 * Link integrity tests
 *
 * Verifies email format consistency and that external URLs
 * are well-formed. The live URL reachability check runs only
 * when LIVE_LINKS=true is set (e.g. in CI, not on every local run).
 */

const fs = require('fs');
const path = require('path');
const cheerio = require('cheerio');

const ROOT = path.join(__dirname, '..');
const LIVE = process.env.LIVE_LINKS === 'true';

function load(filename) {
  const html = fs.readFileSync(path.join(ROOT, filename), 'utf8');
  return cheerio.load(html);
}

const SUPPORT_EMAIL = 'thomaslarson1@mac.com';
const SUPPORT_URL   = 'https://trelarson.github.io/dreamwright-support';

// ─── Email link format ────────────────────────────────────────────────────────

describe('email links', () => {
  test('index.html mailto is correctly formatted', () => {
    const $ = load('index.html');
    const mailto = $('a[href^="mailto:"]').attr('href');
    expect(mailto).toBe(`mailto:${SUPPORT_EMAIL}`);
  });

  test('privacy-policy.html mailto is correctly formatted', () => {
    const $ = load('privacy-policy.html');
    const mailto = $('a[href^="mailto:"]').attr('href');
    expect(mailto).toBe(`mailto:${SUPPORT_EMAIL}`);
  });

  test('both pages use the same support email', () => {
    const index  = load('index.html');
    const policy = load('privacy-policy.html');
    expect(index('a[href^="mailto:"]').attr('href'))
      .toBe(policy('a[href^="mailto:"]').attr('href'));
  });
});

// ─── External URL format ──────────────────────────────────────────────────────

describe('external URLs — format', () => {
  test('privacy-policy.html support URL is well-formed', () => {
    const $ = load('privacy-policy.html');
    const links = $('a[href^="http"]').map((_, el) => $(el).attr('href')).get();
    expect(links).toContain(SUPPORT_URL);
  });

  test('no links contain placeholder text', () => {
    ['index.html', 'privacy-policy.html'].forEach(page => {
      const $ = load(page);
      $('a[href]').each((_, el) => {
        const href = $(el).attr('href');
        expect(href).not.toMatch(/example\.com|placeholder|TODO|FIXME/i);
      });
    });
  });
});

// ─── Live URL reachability (opt-in) ──────────────────────────────────────────

(LIVE ? describe : describe.skip)('external URLs — reachability (LIVE_LINKS=true)', () => {
  const fetch = require('node-fetch');

  test('support page URL is reachable', async () => {
    const res = await fetch(SUPPORT_URL, { method: 'HEAD', timeout: 10000 });
    expect(res.status).toBeLessThan(400);
  }, 15000);

  test('privacy policy URL is reachable', async () => {
    const url = `${SUPPORT_URL}/privacy-policy.html`;
    const res = await fetch(url, { method: 'HEAD', timeout: 10000 });
    expect(res.status).toBeLessThan(400);
  }, 15000);
});
