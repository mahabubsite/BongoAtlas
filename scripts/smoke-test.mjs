#!/usr/bin/env node
/**
 * BongoAtlas Production & Local Smoke-Test Script
 * Usage:
 *   node scripts/smoke-test.mjs http://127.0.0.1:3000
 *   node scripts/smoke-test.mjs https://your-app.vercel.app
 */

const baseUrl = (process.argv[2] || process.env.APP_URL || 'http://127.0.0.1:3000').replace(/\/+$/, '');

const checks = [
  {
    name: 'Homepage HTML (GET /)',
    method: 'GET',
    path: '/',
    expectStatus: [200],
    validate: (text, res) =>
      (res.headers.get('content-type') || '').includes('text/html') && text.includes('BongoAtlas'),
  },
  {
    name: 'Bangla SPA Route (GET /bn)',
    method: 'GET',
    path: '/bn',
    expectStatus: [200],
    validate: (text, res) =>
      (res.headers.get('content-type') || '').includes('text/html') && text.includes('<div id="root">'),
  },
  {
    name: 'SPA Deep Link Refresh (GET /en/districts/dhaka)',
    method: 'GET',
    path: '/en/districts/dhaka',
    expectStatus: [200],
    validate: (text) => text.includes('<div id="root">'),
  },
  {
    name: 'SPA Place Deep Link (GET /bn/places/lalbagh-fort)',
    method: 'GET',
    path: '/bn/places/lalbagh-fort',
    expectStatus: [200],
    validate: (text) => text.includes('<div id="root">'),
  },
  {
    name: 'Admin SPA Route (GET /admin)',
    method: 'GET',
    path: '/admin',
    expectStatus: [200],
    validate: (text) => text.includes('<div id="root">'),
  },
  {
    name: 'Static Logo Asset (GET /assets/aistudio/Lgoo_7dfd3233.png)',
    method: 'GET',
    path: '/assets/aistudio/Lgoo_7dfd3233.png',
    expectStatus: [200],
    validate: (_text, res) => (res.headers.get('content-type') || '').includes('image/png'),
  },
  {
    name: 'Database & Runtime Health (GET /api/health)',
    method: 'GET',
    path: '/api/health',
    expectStatus: [200],
    validate: (text) => {
      const json = JSON.parse(text);
      return json.ok === true && json.database?.ok === true;
    },
  },
  {
    name: 'Bootstrap Payload (GET /api/bootstrap)',
    method: 'GET',
    path: '/api/bootstrap',
    expectStatus: [200],
    validate: (text) => {
      const json = JSON.parse(text);
      return (
        Array.isArray(json.divisions) &&
        json.divisions.length >= 8 &&
        Array.isArray(json.districts) &&
        json.districts.length >= 64 &&
        Array.isArray(json.places) &&
        json.places.length >= 12
      );
    },
  },
  {
    name: 'Dynamic SEO Sitemap (GET /sitemap.xml)',
    method: 'GET',
    path: '/sitemap.xml',
    expectStatus: [200],
    validate: (text) => text.includes('<urlset') && text.includes('/bn/places/'),
  },
  {
    name: 'Robots Policy (GET /robots.txt)',
    method: 'GET',
    path: '/robots.txt',
    expectStatus: [200],
    validate: (text) => text.includes('User-agent: *') && text.includes('Sitemap:'),
  },
  {
    name: 'Map Configuration (GET /api/map/config)',
    method: 'GET',
    path: '/api/map/config',
    expectStatus: [200],
    validate: (text) => {
      const json = JSON.parse(text);
      return Array.isArray(json.historicalRegions) && Array.isArray(json.historicalRoutes);
    },
  },
  {
    name: 'Place Detail API (GET /api/places/lalbagh-fort)',
    method: 'GET',
    path: '/api/places/lalbagh-fort',
    expectStatus: [200],
    validate: (text) => {
      const json = JSON.parse(text);
      return Boolean(json.place?.slug === 'lalbagh-fort');
    },
  },
  {
    name: 'Travel Destinations API (GET /api/travel/destinations)',
    method: 'GET',
    path: '/api/travel/destinations',
    expectStatus: [200],
    validate: (text) => {
      const json = JSON.parse(text);
      return Array.isArray(json.destinations || json.places || json);
    },
  },
  {
    name: 'History Quiz Hub API (GET /api/quiz/hub)',
    method: 'GET',
    path: '/api/quiz/hub',
    expectStatus: [200],
    validate: (text) => {
      const json = JSON.parse(text);
      return Array.isArray(json.categories) && json.categories.length > 0;
    },
  },
  {
    name: 'Admin Auth Gate (GET /api/admin/overview unauthenticated -> 401)',
    method: 'GET',
    path: '/api/admin/overview',
    expectStatus: [401],
    validate: (text) => {
      const json = JSON.parse(text);
      return Boolean(json.error);
    },
  },
  {
    name: 'Admin Image Upload Auth Gate (POST /api/admin/upload-image unauthenticated -> 401)',
    method: 'POST',
    path: '/api/admin/upload-image',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ dataUrl: 'data:image/png;base64,iVBORw0KGgo=' }),
    expectStatus: [401],
    validate: (text) => {
      const json = JSON.parse(text);
      return Boolean(json.error);
    },
  },
];

async function run() {
  console.log(`\nBongoAtlas Smoke Test -> ${baseUrl}\n${'='.repeat(64)}`);
  let passed = 0;
  let failed = 0;

  for (const c of checks) {
    const start = performance.now();
    try {
      const res = await fetch(`${baseUrl}${c.path}`, {
        method: c.method,
        headers: c.headers,
        body: c.body,
      });
      const text = await res.text();
      const ms = Math.round(performance.now() - start);
      const statusOk = c.expectStatus.includes(res.status);
      let bodyOk = false;
      try {
        bodyOk = statusOk ? Boolean(c.validate(text, res)) : false;
      } catch {
        bodyOk = false;
      }

      if (statusOk && bodyOk) {
        passed += 1;
        console.log(`PASS  [${res.status}] ${String(ms).padStart(4)}ms  ${c.name}`);
      } else {
        failed += 1;
        console.error(
          `FAIL  [${res.status}] ${String(ms).padStart(4)}ms  ${c.name} (expected ${c.expectStatus.join('/')})`
        );
      }
    } catch (err) {
      failed += 1;
      console.error(`FAIL  [ERR]        ${c.name} -> ${err.message}`);
    }
  }

  console.log(`${'='.repeat(64)}\nResult: ${passed}/${checks.length} passed, ${failed} failed.\n`);
  if (failed > 0) process.exit(1);
}

run();
