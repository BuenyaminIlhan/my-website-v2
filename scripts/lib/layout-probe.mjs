/**
 * Browser side of the layout guard (scripts/layout-check.mjs).
 *
 * Every function here runs INSIDE the page. The drivers send it as source text
 * (see `probe()` at the bottom), so a function may use nothing from outside its
 * own body except the helpers object it is handed, and its options must survive
 * JSON. The measuring lives here once; Chrome and Firefox only carry it.
 */

/** Small DOM helpers shared by every probe. Returns a plain object. */
export function pageHelpers() {
  const edge = () => document.documentElement.clientWidth;

  const label = el => {
    const cls = (el.getAttribute('class') ?? '').trim().split(/\s+/)[0];
    return el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (cls ? '.' + cls : '');
  };

  /* Rendered and not hidden on purpose. opacity:0 still counts: the reveal
     animation keeps sections below the fold at opacity 0, and their layout is
     exactly what has to be measured. */
  const shown = el => {
    if (!el.getClientRects().length) return false;
    const style = getComputedStyle(el);
    return style.visibility !== 'hidden' && style.display !== 'none';
  };

  const rect = el => {
    const r = el.getBoundingClientRect();
    const f = n => Math.round(n * 10) / 10;
    return { left: f(r.left), right: f(r.right), top: f(r.top), bottom: f(r.bottom), width: f(r.width), height: f(r.height) };
  };

  const clipsItself = style =>
    ['hidden', 'clip', 'auto', 'scroll'].includes(style.overflowX) ||
    ['hidden', 'clip', 'auto', 'scroll'].includes(style.overflowY);

  const ownText = el => [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());

  /* The boxes of the words themselves, not of the element: a label that runs
     past its pill is visible here even where nothing scrolls. Lines are counted
     by vertical overlap, so an icon or a smaller span does not add a line. */
  const textBox = el => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    const rects = [];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (!node.textContent.trim()) continue;
      range.selectNodeContents(node);
      rects.push(...[...range.getClientRects()].filter(r => r.width > 0 && r.height > 0));
    }
    if (!rects.length) return null;
    rects.sort((a, b) => a.top - b.top);
    let lines = 0;
    let lineBottom = -Infinity;
    for (const r of rects) {
      if (r.top >= lineBottom - 2) { lines++; lineBottom = r.bottom; } else lineBottom = Math.max(lineBottom, r.bottom);
    }
    return {
      left: Math.min(...rects.map(r => r.left)), right: Math.max(...rects.map(r => r.right)),
      top: Math.min(...rects.map(r => r.top)), bottom: Math.max(...rects.map(r => r.bottom)), lines,
    };
  };

  /* Layout position inside a container, from offsets: transforms (the rotated
     desk notes, the reveal slide) do not move it. Null when the container is not
     in the element's offsetParent chain. */
  const layoutIn = (el, container) => {
    let x = 0, y = 0;
    for (let n = el; n !== container; n = n.offsetParent) {
      if (!n || !container.contains(n)) return null;
      x += n.offsetLeft; y += n.offsetTop;
    }
    return { left: x, top: y, right: x + el.offsetWidth, bottom: y + el.offsetHeight };
  };

  /* The first words inside `root` a visitor can see, in document order. */
  const firstText = root => {
    for (const el of root ? root.querySelectorAll('*') : []) {
      if (!ownText(el) || !shown(el) || el.closest('[aria-hidden="true"]')) continue;
      const r = el.getBoundingClientRect();
      if (r.width > 1 && r.height > 1) return { who: label(el), top: Math.round(r.top) };
    }
    return null;
  };

  return { edge, label, shown, rect, clipsItself, ownText, textBox, layoutIn, firstText };
}

/** What the page really is: the size the drivers must have produced. */
export function readViewport() {
  return {
    width: window.innerWidth,
    height: window.innerHeight,
    clientWidth: document.documentElement.clientWidth,
    reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
  };
}

/**
 * One pass over every element. Three signals, each for a way content has been
 * lost here before:
 * - text that does not fit its own box (the clipped contact headline at 320px);
 * - a box sticking past the edge with no ancestor that clips it on purpose.
 *   html and body do not count as such an ancestor: their overflow-x moves to the
 *   viewport, so what they "clip" is simply gone for the visitor;
 * - words or controls past the edge whatever clips them. The home page clips its
 *   whole host (overflow-x: clip), so the second signal alone is blind there.
 */
export function measureSweep(h) {
  const edge = h.edge();
  /* Every offender, not only the worst: one large known bleed must not hide a
     new small one. The report keeps the five largest of each kind. */
  const found = { box: new Map(), text: new Map() };
  const note = (kind, px, el, why) => {
    const who = h.label(el) + ' (' + why + ')';
    found[kind].set(who, Math.max(found[kind].get(who) ?? 0, Math.round(px)));
  };
  const control = el => ['A', 'BUTTON', 'INPUT', 'SELECT', 'TEXTAREA', 'LABEL', 'SUMMARY'].includes(el.tagName);

  for (const el of document.querySelectorAll('body *')) {
    if (el.closest('[inert]') || !h.shown(el)) continue;
    const r = el.getBoundingClientRect();
    /* Zero-size boxes and the 1px screen-reader-only pattern. */
    if (r.width <= 1 || r.height <= 1) continue;
    const style = getComputedStyle(el);
    const holdsText = h.ownText(el);

    /* Inline boxes have no client width of their own (Firefox still reports a
       scroll width for them), so only block-level and inline-block boxes. */
    if (holdsText && style.display !== 'inline' && !h.clipsItself(style) && el.scrollWidth > el.clientWidth + 1) {
      note('box', el.scrollWidth - el.clientWidth, el, 'text does not fit its box');
    }
    let clipped = false;
    for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
      if (h.clipsItself(getComputedStyle(a))) { clipped = true; break; }
    }
    const past = Math.max(r.right - edge, -r.left);
    if (!clipped && past > 0.5) note('box', past, el, 'sticks out');
    if ((holdsText || control(el)) && past > 0.5) note('text', past, el, 'past the edge');
  }
  const top = map => [...map].map(([who, px]) => ({ who, px })).sort((a, b) => b.px - a.px).slice(0, 5);
  return {
    sideways: document.documentElement.scrollWidth - edge,
    box: top(found.box),
    text: top(found.text),
  };
}

/**
 * Content measure. `.sx-section` / `.sx-wrap` (every page, header and footer
 * included) are the content columns. `count` says how many were found: zero means
 * the selector names a class the pages no longer use, and the rules report that.
 */
export function measureColumns(h) {
  const edge = h.edge();
  let widest = { px: 0, who: null };
  let narrowest = { share: Infinity, px: null, who: null };
  let gutter = { px: Infinity, who: null };
  let count = 0;
  for (const el of document.querySelectorAll('.sx-section, .sx-wrap')) {
    if (!h.shown(el)) continue;
    count++;
    const cs = getComputedStyle(el);
    const box = el.getBoundingClientRect();
    const inner = box.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const who = h.label(el);
    /* .sx-section is full-bleed with a gutter; its .sx-wrap is the column. */
    if (!el.matches('.sx-section') && inner > widest.px) widest = { px: Math.round(inner), who };
    /* A collapsed column is the other half of the same failure: padding that
       grows with the viewport can outgrow an inner max-width and squeeze the text
       to nothing. A SHARE of the element's own box, only where there is text. */
    const share = box.width > 0 ? inner / box.width : 1;
    if (el.textContent.trim() && share < narrowest.share) narrowest = { share: +share.toFixed(2), px: Math.round(inner), who };
    if (el.matches('.sx-wrap')) {
      const side = Math.min(box.left, edge - box.right);
      if (side < gutter.px) gutter = { px: Math.round(side), who };
    }
  }
  return {
    count,
    widest,
    narrowest: narrowest.share === Infinity ? null : narrowest,
    gutter: gutter.px === Infinity ? null : gutter,
  };
}

/**
 * A grid or flex child can be pushed past its parent's OWN content box without
 * anything being clipped, and the page-level checks then see nothing. Proved by
 * mutation on the old contact grid (18px overhang at 901px, guard green). A named
 * list rather than every container: decorative bleeds would need exemptions.
 */
export function measureContainers(h, selectors) {
  let worst = null;
  for (const sel of selectors) {
    for (const box of document.querySelectorAll(sel)) {
      if (!h.shown(box)) continue;
      const cs = getComputedStyle(box);
      const r = box.getBoundingClientRect();
      const right = r.right - parseFloat(cs.paddingRight) - parseFloat(cs.borderRightWidth);
      const left = r.left + parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth);
      for (const kid of box.children) {
        if (!h.shown(kid) || ['absolute', 'fixed'].includes(getComputedStyle(kid).position)) continue;
        const k = kid.getBoundingClientRect();
        const over = Math.round(Math.max(k.right - right, left - k.left));
        if (over > 2 && (!worst || over > worst.px)) worst = { px: over, sel, kid: h.label(kid) };
      }
    }
  }
  return worst;
}

/**
 * Named parts that must sit fully inside the page. With `required`, a selector
 * that matches nothing is reported, so a renamed class cannot switch a check off.
 * `required: { unless: sel }` requires the part only where `sel` matches nothing:
 * the hero shows either the check console or the intake demo, and each is required
 * exactly when the other is absent. `required: { when: sel }` requires it only where
 * `sel` matches: the parts of a block that a release switch may leave out (the
 * example screens of the solution pages) are required wherever the block is there.
 * Parts that are not rendered at this width (the dial below 900px) are skipped.
 */
export function measureParts(h, parts) {
  const edge = h.edge();
  const out = [];
  const missing = [];
  const needs = r => r === true ||
    (!!r && !!r.unless && !document.querySelector(r.unless)) ||
    (!!r && !!r.when && !!document.querySelector(r.when));
  for (const [name, sel, required] of parts) {
    const els = [...document.querySelectorAll(sel)];
    if (needs(required) && !els.length) missing.push(sel);
    for (const el of els) {
      if (!h.shown(el)) continue;
      const r = h.rect(el);
      if (r.left < -0.5 || r.right > edge + 0.5 || r.width <= 1) out.push({ name, who: h.label(el), ...r });
    }
  }
  return { outside: out, missing };
}

/** The desk's notes and list rows must lie inside the desk, which clips them. */
export function measureDesk(h) {
  const desk = document.querySelector('#ablauf .desk');
  if (!desk || !h.shown(desk)) return { missing: !desk, cut: [] };
  const cut = [];
  for (const el of desk.querySelectorAll('.note, .row')) {
    const b = h.layoutIn(el, desk);
    if (!b) continue;
    const px = Math.max(-b.left, -b.top, b.right - desk.clientWidth, b.bottom - desk.clientHeight);
    if (px > 0.5) cut.push({ who: h.label(el), px: Math.round(px), text: el.textContent.trim().slice(0, 24) });
  }
  return { missing: false, cut };
}

/**
 * The intake demo in the hero, where it is rendered: its stage must hold the whole
 * scene (wide: at least 392px; narrow: as tall as the scene), so nothing of the
 * picture is cut off. Null where the demo is not on the page.
 */
export function measureIntake(h) {
  const demo = document.querySelector('app-intake-demo');
  if (!demo) return null;
  const stage = demo.querySelector('.stage');
  const scene = stage?.querySelector('.scene');
  if (!stage || !scene) return { missing: stage ? '.scene' : '.stage', cut: 0 };
  if (!h.shown(stage)) return { missing: null, cut: 0 };
  return { missing: null, cut: Math.round(scene.offsetHeight - stage.clientHeight), stage: stage.clientHeight };
}

/**
 * Rows that must keep one line: a row of chips, a window's title bar. Every shown
 * child in the flow must share one row with the others, and its own words must stay
 * on one line. Reports each row that breaks either.
 */
export function measureRows(h, selectors) {
  const out = [];
  for (const sel of selectors) {
    for (const row of document.querySelectorAll(sel)) {
      if (!h.shown(row)) continue;
      const kids = [...row.children].filter(k => h.shown(k) && !['absolute', 'fixed'].includes(getComputedStyle(k).position));
      const rects = kids.map(k => k.getBoundingClientRect());
      const split = rects.length > 1 && Math.max(...rects.map(r => r.top)) >= Math.min(...rects.map(r => r.bottom)) - 0.5;
      const broken = kids.filter(k => (h.textBox(k)?.lines ?? 1) > 1).map(k => h.label(k));
      if (split || broken.length) {
        out.push({ who: h.label(row), split, broken, text: row.textContent.trim().replace(/\s+/g, ' ').slice(0, 32) });
      }
    }
  }
  return out;
}

/** Labels of buttons, chips and switches: the words must stay inside the pill. */
export function measureLabels(h, selector) {
  const clipped = [];
  for (const el of document.querySelectorAll(selector)) {
    if (!h.shown(el) || getComputedStyle(el).display === 'inline') continue;
    const r = el.getBoundingClientRect();
    if (r.width <= 1 || r.height <= 1) continue;
    const t = h.textBox(el);
    const spill = t ? Math.max(t.right - r.right, r.left - t.left, t.bottom - r.bottom, r.top - t.top) : 0;
    const scrolls = el.scrollWidth - el.clientWidth;
    const px = Math.max(spill, h.clipsItself(getComputedStyle(el)) ? scrolls : 0);
    if (px > 1) clipped.push({ who: h.label(el), px: Math.round(px), text: el.textContent.trim().slice(0, 24) });
  }
  return clipped;
}
