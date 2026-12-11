/**
 * Browser side of the layout guard, part two: the header, the phone menu, the
 * home page hero, the self-test defects, and `probe()`, which turns any probe
 * function into the source text a driver evaluates. Same rule as in
 * layout-probe.mjs: these functions run in the page and see only their arguments.
 */
import {
  measureColumns, measureContainers, measureDesk, measureIntake, measureLabels, measureParts, measureRows, measureSweep,
  pageHelpers, readViewport,
} from './layout-probe.mjs';

/**
 * The fixed header of every page. On a phone it holds the wordmark, the language
 * switch and the menu button; on a wide screen the wordmark, the navigation and
 * the language switch. Also measures where the content starts below it.
 */
export function measureHeader(h) {
  const hdr = document.querySelector('header.hdr');
  if (!hdr) return { missing: ['header.hdr'] };
  const menuBtn = hdr.querySelector('.menu-btn');
  const phone = !!menuBtn && h.shown(menuBtn);
  const brand = hdr.querySelector('.wm');
  /* The switch is written twice (before the menu button, after the menu) and
     shown once: measure the copy on screen. */
  const lang = [...hdr.querySelectorAll('.lang')].find(h.shown) ?? hdr.querySelector('.lang');
  const navItems = phone ? [] : [...hdr.querySelectorAll('.nav > *')].filter(h.shown);
  const missing = [];
  if (!brand) missing.push('header .wm');
  if (!lang) missing.push('header .lang');
  /* Four links and the contact button; the guide link exists in German only. */
  if (!phone && navItems.length < 4) missing.push('header .nav > * (expected >= 4, found ' + navItems.length + ')');
  const items = [brand, ...navItems, lang, phone ? menuBtn : null]
    .filter(el => el && h.shown(el))
    .map(el => ({ who: h.label(el), ...h.rect(el), lines: h.textBox(el)?.lines ?? 0 }));

  /* The first words of the page: the header is fixed, so nothing moves them
     out from under it but the page's own top padding. */
  const content = h.firstText(document.querySelector('main'));
  if (!content) missing.push('main: no visible text');
  return { missing, phone, bottom: Math.round(hdr.getBoundingClientRect().bottom), items, content };
}

/**
 * The hero of the home page. Side by side is read from the grid itself, never
 * from a copy of the CSS breakpoint: a guard that assumes the implementation
 * cannot catch it being wrong.
 */
export function measureHero(h) {
  const grid = document.querySelector('.hero__grid');
  const title = document.querySelector('.hero__title');
  const consoleEl = document.querySelector('.hero__console');
  const missing = ['.hero__grid', '.hero__title', '.hero__console']
    .filter(sel => !document.querySelector(sel));
  if (missing.length) return { missing };
  return {
    missing,
    sideBySide: getComputedStyle(grid).gridTemplateColumns.trim().split(/\s+/).length > 1,
    titleTop: Math.round(title.getBoundingClientRect().top),
    consoleTop: Math.round(consoleEl.getBoundingClientRect().top),
    fold: window.innerHeight,
    shown: h.shown(consoleEl),
  };
}

/**
 * The device pictures of the references page. Per project: how many of its devices
 * are shown, how many there are, and which shown ones leave the box of the line-up.
 * `sel` names the selectors of a project, its line-up and one device; a selector
 * that matches nothing comes back as `missing`, so the check cannot go blind.
 */
export function measureDevices(h, sel) {
  const projects = [...document.querySelectorAll(sel.project)];
  if (!projects.length) return { missing: sel.project, projects: [] };
  const miss = [];
  const out = projects.map(project => {
    const box = project.querySelector(sel.box);
    const all = [...project.querySelectorAll(sel.device)];
    if (!box) miss.push(sel.box);
    if (!all.length) miss.push(sel.device);
    const shown = all.filter(h.shown);
    const b = box ? h.rect(box) : null;
    const outside = !b ? [] : shown.filter(d => {
      const r = h.rect(d);
      return r.left < b.left - 0.5 || r.right > b.right + 0.5 || r.top < b.top - 0.5 || r.bottom > b.bottom + 0.5;
    }).map(d => h.label(d));
    const name = project.querySelector('h3')?.textContent.trim() ?? '';
    return { who: h.label(project) + ' ' + name, total: all.length, visible: shown.length, outside };
  });
  return { missing: miss[0] ?? null, projects: out };
}

/** Everything measured on one loaded page at one size, menu closed. */
export function measurePage(h, lib, opts) {
  return {
    sweep: lib.measureSweep(h),
    columns: lib.measureColumns(h),
    containers: lib.measureContainers(h, opts.containers),
    parts: lib.measureParts(h, opts.parts),
    labels: lib.measureLabels(h, opts.labels),
    rows: lib.measureRows(h, opts.rows ?? []),
    header: lib.measureHeader(h),
    devices: opts.devices ? lib.measureDevices(h, opts.devices) : null,
    desk: opts.home ? lib.measureDesk(h) : null,
    hero: opts.home ? lib.measureHero(h) : null,
    intake: opts.home ? lib.measureIntake(h) : null,
  };
}

/**
 * Opens the phone menu, measures it, closes it again. Null where the menu
 * button is not offered (wide screens). The open menu covers the page and is
 * invisible to the closed-state pass: under the old header its links were
 * clipped at 320/360 for a while with nothing to catch it.
 */
export async function measureMenu(h) {
  const btn = document.querySelector('header.hdr .menu-btn');
  const nav = document.querySelector('header.hdr .nav');
  if (!btn || !nav || !h.shown(btn)) return null;
  const wait = ms => new Promise(r => setTimeout(r, ms));

  btn.click();
  await wait(650);
  const edge = h.edge();
  const links = [...nav.querySelectorAll('a')].filter(h.shown);
  const clipped = links.filter(a => {
    const r = a.getBoundingClientRect();
    const t = h.textBox(a);
    return r.right > edge + 0.5 || r.left < -0.5 || a.scrollWidth > a.clientWidth + 1
      || (t && (t.right > r.right + 1 || t.left < r.left - 1));
  }).map(a => a.textContent.trim().slice(0, 20));
  const panel = h.rect(nav);
  const result = {
    open: nav.classList.contains('open') && h.shown(nav),
    links: links.length,
    clipped,
    panel,
    edge,
    sideways: Math.max(nav.scrollWidth - nav.clientWidth, document.documentElement.scrollWidth - edge),
    belowFold: Math.round(panel.bottom - window.innerHeight),
  };

  btn.click();
  await wait(650);
  result.closed = !nav.classList.contains('open');
  return result;
}

/**
 * Self-test: two defects the guard must report. A box wider than the page
 * appended to <main> (outside the home page's clipping host), and the check
 * console widened past the edge (inside it, where only the named-part rule
 * can see it).
 */
export function plantDefects(h) {
  const edge = h.edge();
  const wide = document.createElement('div');
  wide.className = 'layout-self-test';
  wide.textContent = 'layout self-test';
  wide.style.cssText = 'width:' + (edge + 48) + 'px;height:16px';
  document.querySelector('main').appendChild(wide);
  const consoleEl = document.querySelector('.hero__console');
  consoleEl.style.maxWidth = 'none';
  consoleEl.style.width = (edge + 80) + 'px';
  return ['layout-self-test', 'hero__console'];
}

/**
 * A jump to a section: either the page was loaded with the fragment, or
 * `opts.click` clicks the header link to it (through the phone menu where there
 * is one). Waits until the smooth scroll has stopped, then reports where the
 * target and its first words sit against the header's bottom edge.
 */
export async function measureJump(h, lib, opts) {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  if (opts.click) {
    const btn = document.querySelector('header.hdr .menu-btn');
    if (btn && h.shown(btn)) { btn.click(); await wait(650); }
    const link = [...document.querySelectorAll('header.hdr .nav a')]
      .find(a => (a.getAttribute('href') ?? '').endsWith('#' + opts.id));
    if (!link) return { id: opts.id, missing: 'header link to #' + opts.id };
    link.click();
  }
  /* Settled: scrollY unchanged over four samples 120ms apart. */
  let last = NaN, still = 0;
  for (let i = 0; i < 100 && still < 4; i++) {
    await wait(120);
    if (Math.abs(window.scrollY - last) < 0.5) still++;
    else { still = 0; last = window.scrollY; }
  }
  const target = document.getElementById(opts.id);
  if (!target) return { id: opts.id, missing: '#' + opts.id };
  return {
    id: opts.id,
    scrollY: Math.round(window.scrollY),
    settled: still >= 4,
    top: Math.round(target.getBoundingClientRect().top),
    text: h.firstText(target),
    header: Math.round(document.querySelector('header.hdr').getBoundingClientRect().bottom),
  };
}

const LIB = [
  measureSweep, measureColumns, measureContainers, measureParts, measureLabels, measureDesk,
  measureHeader, measureHero, measureDevices, measureIntake, measureRows,
];

/**
 * Source text for one probe: helpers and library are inlined, fonts awaited,
 * options passed as JSON. The result is an expression whose value (or promise)
 * is the probe's return value, for CDP's Runtime.evaluate and WebDriver's
 * execute/sync alike.
 */
export function probe(fn, opts = {}) {
  const lib = LIB.map(f => `${f.name}: ${f}`).join(',\n');
  return `(async () => {
    await document.fonts.ready;
    const h = (${pageHelpers})();
    const lib = {${lib}};
    return (${fn})(h, lib, ${JSON.stringify(opts)});
  })()`;
}

export { readViewport };
