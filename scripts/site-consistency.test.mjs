/**
 * Pins what has to stay in step across files that cannot import each other: the
 * server's mail script and the two forms, and every plain file that repeats
 * SITE_CONFIG.baseUrl. Neither PHP nor Apache runs here, so these read the files as
 * text.
 *
 *   node --test scripts/site-consistency.test.mjs
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { readBaseUrl, readSites } from './site-config-reader.mjs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const BASE = readBaseUrl('de');
const HOST = BASE ? new URL(BASE).host : '';

test('sites.json names a base URL for softlyx.de', () => {
  assert.equal(BASE, 'https://softlyx.de');
});

test('the mail script traps the honeypot field the enquiry form actually sends', () => {
  const php = read('public/send_mail/send_mail.php');
  assert.match(php, /if \(field\('hp_contact_ref'\) !== ''\)/);
  for (const form of ['contact-wizard']) {
    assert.match(read(`src/app/${form}/${form}.html`), /name="hp_contact_ref"/, `${form}.html`);
    assert.match(read(`src/app/${form}/${form}.ts`), /hp_contact_ref: this\.honeypot\(\)/, `${form}.ts`);
  }
});

/* The legacy name is delivered, flagged, until a fixed date — after it, a trap again.
   Moving "website" back into the trap above would drop autofilled inquiries from old
   tabs again; delivering it without an end date would let replaying bots through. */
test('the legacy honeypot name is flagged until a fixed date, then trapped', () => {
  const php = read('public/send_mail/send_mail.php');
  assert.match(php, /const LEGACY_HONEYPOT_UNTIL = '\d{4}-\d{2}-\d{2}';/);
  assert.match(php, /\$legacyTrap = field\('website'\);/);
  assert.match(php, /if \(\$legacyTrap !== '' && date\('Y-m-d'\) > LEGACY_HONEYPOT_UNTIL\) \{\s*http_response_code\(200\);/);
  assert.match(php, /\$subject = '\[Honeypot-Verdacht\] ' \. \$subject;/);
  assert.doesNotMatch(php, /field\('hp_contact_ref'\)[^;\n]*website/, 'the legacy name must not join the immediate trap');
});

test('every domain redirect in .htaccess targets the configured address', () => {
  const htaccess = read('public/.htaccess');
  const targets = [...htaccess.matchAll(/^RewriteRule \S+ (https?:\/\/[^/%\s$]+)/gm)]
    .map((m) => m[1])
    .filter((origin) => !origin.endsWith('//softlyx.tr'));
  assert.ok(targets.length >= 4, `expected the index.html, robots/sitemap, domain and HTTPS rules, found ${targets.length}`);
  for (const target of targets) assert.equal(target, BASE);
});

/* Each RewriteRule with the host conditions written directly above it, and whether
   each condition carries [OR] — without it Apache ANDs the hosts and the rule never fires. */
const hostRules = () => {
  const rules = [];
  let hosts = [];
  for (const line of read('public/.htaccess').split(/\r?\n/)) {
    const cond = line.match(/^RewriteCond %\{HTTP_HOST\} (\S+)(?: \[([^\]]*)\])?/);
    if (cond) hosts.push({ pattern: new RegExp(cond[1], 'i'), or: /(^|,)OR(,|$)/.test(cond[2] ?? '') });
    else if (line.startsWith('RewriteRule ')) { if (hosts.length) rules.push({ line, hosts }); hosts = []; }
  }
  return rules;
};

test('every host-bound redirect moves all three old hosts and never the configured one', () => {
  const rules = hostRules();
  assert.ok(rules.length >= 3, `expected the index.html, robots/sitemap and domain rules, found ${rules.length}`);
  for (const { line, hosts } of rules) {
    // The host conditions form one OR chain: every one but the last carries [OR].
    hosts.forEach((h, i) => assert.equal(h.or, i < hosts.length - 1, `${line}: host condition ${i + 1} [OR]`));
    // A typo in a host pattern would silently switch the move off for that host.
    for (const old of ['ilhan-buenyamin.com', 'www.ilhan-buenyamin.com', 'www.softlyx.de']) {
      assert.ok(hosts.some((h) => h.pattern.test(old)), `${line} does not move ${old}`);
    }
    // Matching the target host itself would loop.
    assert.equal(hosts.some((h) => h.pattern.test(HOST)), false, `${line} matches ${HOST}`);
  }
});

test('the plain files that repeat the address use the configured one', () => {
  const index = read('src/index.html');
  const absolute = [...index.matchAll(/(?:href|content)="(https?:\/\/[^/"]+)\//g)].map((m) => m[1]);
  assert.equal(absolute.length, 4, 'canonical, og:url, og:image, twitter:image');
  for (const origin of absolute) assert.equal(origin, BASE, 'src/index.html');

  const subjects = [...read('public/send_mail/send_mail.php').matchAll(/\$subject = '[^']* über ([^']+)';/g)];
  assert.equal(subjects.length, 3, 'one subject per form');
  for (const [, host] of subjects) assert.equal(host, HOST, 'send_mail.php subject');
});

test('the installed app is as dark as the page and tells the same offer', () => {
  const ground = /--sx-bg:\s*(#[0-9a-f]{6})/i.exec(read('src/styles/_next-tokens.scss'))?.[1];
  const themeColor = /<meta name="theme-color" content="([^"]+)">/.exec(read('src/index.html'))?.[1];
  assert.ok(ground, 'no --sx-bg in the tokens');
  assert.equal(themeColor, ground, 'theme-color in index.html');
  for (const [file, texts] of [
    ['public/manifest.json', 'src/app/i18n/de.ts'], ['public/manifest.en.json', 'src/app/i18n/en.ts'], ['public-tr/manifest.tr.json', 'src/app/i18n/tr.ts'],
  ]) {
    const manifest = JSON.parse(read(file));
    // A light splash screen before a dark page is the flash the dark-only page avoids.
    assert.equal(manifest.background_color, ground, `${file} background_color`);
    assert.equal(manifest.theme_color, ground, `${file} theme_color`);
    const homeDesc = /homeDesc: '([^']+)'/.exec(read(texts))?.[1];
    assert.equal(manifest.description, homeDesc, `${file} description`);
    assert.doesNotMatch(manifest.name, /[–—]/, `${file} name has a dash`);
  }
});

test('the page shell carries the texts of the new home page, not the old offer', () => {
  // Every prerendered page overwrites these, but a page that fails to do so must not
  // fall back to an offer that no longer exists.
  const html = read('src/index.html');
  const texts = read('src/app/i18n/de.ts');
  const title = /homeTitle: '([^']+)'/.exec(texts)?.[1];
  const description = /homeDesc: '([^']+)'/.exec(texts)?.[1];
  // The texts hold a plain "&" (the home title names "Bonn & Köln"); HTML has to escape it.
  const unescape = text => text?.replaceAll('&amp;', '&');
  const content = (attr, name) => unescape(new RegExp(`<meta ${attr}="${name}" content="([^"]*)">`).exec(html)?.[1]);
  assert.equal(unescape(/<title>([^<]*)<\/title>/.exec(html)?.[1]), title, 'title');
  assert.equal(content('name', 'description'), description, 'description');
  for (const [attr, name] of [['property', 'og:title'], ['name', 'twitter:title']]) assert.equal(content(attr, name), title, name);
  for (const [attr, name] of [['property', 'og:description'], ['name', 'twitter:description']]) assert.equal(content(attr, name), description, name);
  for (const [attr, name] of [['property', 'og:image:alt'], ['name', 'twitter:image:alt']]) {
    assert.match(content(attr, name) ?? '', /Software, die mitdenkt/, name);
  }
  assert.doesNotMatch(html.slice(0, html.indexOf('</head>')), /[–—]/, 'a dash in the head');
});

test('nothing in the sources refers to the removed IP endpoint, and the file is gone', () => {
  // The privacy policy no longer names it and no page calls it, so the endpoint must not
  // ship. A reference coming back would bring the endpoint back with it.
  const gone = 'public/api/ip.php';
  assert.equal(existsSync(new URL(`../${gone}`, import.meta.url)), false, `${gone} still exists`);
  const hits = [];
  const walk = (dir) => {
    for (const entry of readdirSync(new URL(`../${dir}/`, import.meta.url), { withFileTypes: true })) {
      const path = `${dir}/${entry.name}`;
      if (entry.isDirectory()) walk(path);
      else if (/\.(ts|html|scss|css|json|mjs|js|php|txt|xml|webmanifest)$|^\.htaccess$/.test(entry.name) && /api\/ip(\.php)?\b/.test(read(path))) hits.push(path);
    }
  };
  for (const dir of ['src', 'public']) walk(dir);
  assert.deepEqual(hits, [], 'files that still refer to api/ip.php');
});

test('every font face loads a WOFF2 file that exists', () => {
  // TTF went out uncompressed and was three times the size (2026-12-18).
  const css = read('src/styles.scss');
  const urls = [...css.matchAll(/@font-face\s*{[^}]*?src:\s*url\("([^"]+)"\)\s*format\("([^"]+)"\)/g)];
  assert.ok(urls.length >= 2, 'no font faces found');
  for (const [, url, format] of urls) {
    assert.match(url, /\.woff2$/, url);
    assert.equal(format, 'woff2', url);
    assert.ok(existsSync(new URL(`../public${url}`, import.meta.url)), `public${url} is missing`);
  }
});

test('.htaccess gives scripts a lifetime and compresses text only behind module guards', () => {
  const htaccess = read('public/.htaccess');
  // Apache labels .js as text/javascript on this host; application/javascript alone matched nothing.
  assert.match(htaccess, /^\s*ExpiresByType text\/javascript "access plus 1 year"$/m);
  const deflate = /<IfModule mod_deflate\.c>\s*<IfModule mod_filter\.c>([\s\S]*?)<\/IfModule>\s*<\/IfModule>/.exec(htaccess);
  assert.ok(deflate, 'compression block missing or not guarded by both modules');
  for (const type of ['text/css', 'text/javascript', 'font/ttf']) assert.ok(deflate[1].includes(type), type);
  // Outside the guarded block the directive must not appear: without mod_filter it is a 500.
  const directives = (text) => (text.match(/^\s*AddOutputFilterByType /gm) ?? []).length;
  assert.equal(directives(htaccess), directives(deflate[1]));
  // Every block that is opened is closed again.
  assert.equal((htaccess.match(/<IfModule /g) ?? []).length, (htaccess.match(/<\/IfModule>/g) ?? []).length);
});

test('the build configuration site-tr builds softlyx.tr where the scripts look for it, without the files of softlyx.de', () => {
  const angular = JSON.parse(read('angular.json'));
  const build = angular.projects['my-website-v2'].architect.build;
  const tr = build.configurations['site-tr'];
  const sites = readSites();
  // The Angular builder writes into <outputPath>/browser; sitemap and head check read sites.json.
  assert.equal(`${tr.outputPath}/browser`, sites.tr.outDir);
  assert.equal(build.options.outputPath ?? 'dist/my-website-v2', sites.de.outDir.replace(/\/browser$/, ''));
  assert.deepEqual(tr.fileReplacements, [{ replace: 'src/app/config/site-id.ts', with: 'src/app/config/site-id.tr.ts' }]);
  assert.match(read('src/app/config/site-id.ts'), /export const SITE_ID: SiteId = 'de';/);
  assert.match(read('src/app/config/site-id.tr.ts'), /export const SITE_ID: SiteId = 'tr';/);
  // Apache rules, the PHP mailer, the Search Console token, robots.txt and the manifests of
  // softlyx.de do not belong on softlyx.tr; its own robots.txt and manifest come from public-tr.
  const fromPublic = tr.assets.find((a) => a.input === 'public');
  for (const file of ['.htaccess', 'send_mail/**', 'google*.html', 'robots.txt', 'manifest*.json']) {
    assert.ok(fromPublic.ignore.includes(file), `site-tr ships ${file}`);
  }
  assert.ok(tr.assets.some((a) => a.input === 'public-tr' && a.glob === '**/*'));
  assert.ok(existsSync(new URL('../public-tr/manifest.tr.json', import.meta.url)));
});

test('npm run build:tr builds with site-tr, then writes and checks the sitemap of softlyx.tr', () => {
  const scripts = JSON.parse(read('package.json')).scripts;
  assert.match(scripts['build:tr'], /^ng build --configuration production,site-tr && node scripts\/generate-sitemap\.mjs tr && /);
  assert.match(scripts['build:tr'], /scripts\/head-check\.mjs tr$/);
});

test('.htaccess sends the security headers behind a mod_headers guard, CSP minimum enforced', () => {
  const htaccess = read('public/.htaccess');
  const block = /<IfModule mod_headers\.c>([\s\S]*?)<\/IfModule>/.exec(htaccess);
  assert.ok(block, 'mod_headers block present');
  const headers = new Map([...block[1].matchAll(/^\s*Header always set (\S+) "(.*)"$/gm)].map((m) => [m[1], m[2]]));
  assert.equal(headers.get('Strict-Transport-Security'), 'max-age=31536000; includeSubDomains');
  assert.equal(headers.get('X-Content-Type-Options'), 'nosniff');
  assert.equal(headers.get('Referrer-Policy'), 'strict-origin-when-cross-origin');
  assert.match(headers.get('Permissions-Policy'), /camera=\(\)/);
  for (const part of ["frame-ancestors 'self'", "base-uri 'self'", "object-src 'none'", "form-action 'self'"]) {
    assert.ok(headers.get('Content-Security-Policy').includes(part), part);
  }
  assert.match(headers.get('Content-Security-Policy-Report-Only'), /^default-src 'self'/);
});
