/**
 * Content integrity tests
 *
 * Verifies that required legal, commercial, and contact content
 * is present in both pages and consistent across them.
 */

const fs = require('fs');
const path = require('path');
const cheerio = require('cheerio');

const ROOT = path.join(__dirname, '..');

function load(filename) {
  const html = fs.readFileSync(path.join(ROOT, filename), 'utf8');
  return cheerio.load(html);
}

// ─── index.html ──────────────────────────────────────────────────────────────

describe('index.html — required content', () => {
  let $;
  beforeAll(() => { $ = load('index.html'); });

  test('contains support email', () => {
    expect($('body').text()).toContain('thomaslarson1@mac.com');
  });

  test('email is in a mailto link', () => {
    const href = $('a[href^="mailto:"]').attr('href');
    expect(href).toBe('mailto:thomaslarson1@mac.com');
  });

  test('contains pricing ($0.99/year)', () => {
    expect($('body').text()).toContain('$0.99/year');
  });

  test('contains app name', () => {
    expect($('body').text()).toContain('Dreamwright');
  });

  test('contains response time expectation', () => {
    // App Store requires a meaningful support contact
    expect($('body').text()).toMatch(/24.48 hours/i);
  });
});

// ─── privacy-policy.html ─────────────────────────────────────────────────────

describe('privacy-policy.html — required legal content', () => {
  let $;
  beforeAll(() => { $ = load('privacy-policy.html'); });

  test('contains support email', () => {
    expect($('body').text()).toContain('thomaslarson1@mac.com');
  });

  test('contains data deletion contact and timeline', () => {
    const text = $('body').text();
    expect(text).toContain('thomaslarson1@mac.com');
    expect(text).toMatch(/30 days/i);
  });

  test('contains age restriction (COPPA)', () => {
    expect($('body').text()).toMatch(/under 13/i);
  });

  test('contains "Last updated" date', () => {
    expect($('body').text()).toMatch(/last updated/i);
  });

  test('contains link to support page', () => {
    const links = $('a').map((_, el) => $(el).attr('href')).get();
    const hasSupport = links.some(href =>
      href && href.includes('dreamwright-support')
    );
    expect(hasSupport).toBe(true);
  });

  test('mentions Anthropic/Claude AI processing', () => {
    expect($('body').text()).toMatch(/anthropic/i);
  });

  test('mentions Firebase data storage', () => {
    expect($('body').text()).toMatch(/firebase/i);
  });
});

// ─── Cross-page consistency ───────────────────────────────────────────────────

describe('cross-page consistency', () => {
  let index, policy;
  beforeAll(() => {
    index  = load('index.html');
    policy = load('privacy-policy.html');
  });

  test('support email is identical on both pages', () => {
    const indexEmail  = index('a[href^="mailto:"]').attr('href');
    const policyEmail = policy('a[href^="mailto:"]').attr('href');
    expect(indexEmail).toBeDefined();
    expect(policyEmail).toBeDefined();
    expect(indexEmail).toBe(policyEmail);
  });

  test('app name is consistent across pages', () => {
    expect(index('body').text()).toContain('Dreamwright');
    expect(policy('body').text()).toContain('Dreamwright');
  });
});
