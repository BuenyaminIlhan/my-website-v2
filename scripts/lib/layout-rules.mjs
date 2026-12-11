/**
 * Rules of the layout guard: plain functions from measurements (see
 * layout-probe*.mjs) to violation messages. No browser here, so every rule can
 * be tested with made-up numbers (layout-rules.test.mjs).
 */

/** Widest content column before the page counts as having lost its margin. */
export const MAX_MEASURE = 1440;
/** Narrowest gutter between a content column (.sx-wrap) and the window edge. */
export const MIN_GUTTER = 16;

/**
 * The browser must have produced exactly the size that was asked for. A wrong
 * size makes every other number meaningless, so this throws instead of
 * reporting: the run stops.
 */
export function assertViewport(vp, width, height) {
  if (vp.width !== width || vp.clientWidth !== width || vp.height !== height) {
    throw new Error(`asked for ${width}×${height}, the page has ${vp.width}×${vp.height}` +
      ` (clientWidth ${vp.clientWidth}). The measurements would be wrong; stopping.`);
  }
}

function pageRules(m, at) {
  const out = [];
  const { sweep, columns } = m;
  if (sweep.sideways > 0) out.push(`${at}: the page scrolls sideways by ${sweep.sideways}px`);
  for (const b of sweep.box) out.push(`${at}: ${b.who} by ${b.px}px`);
  for (const t of sweep.text) out.push(`${at}: ${t.who}, ${t.px}px of it cannot be seen`);
  /* A probe that matched no column measured nothing: that is not a pass. */
  if (columns.count === 0) out.push(`${at}: the content measure found no content column (.sx-section, .sx-wrap), so it measured nothing`);
  if (columns.widest.px > MAX_MEASURE) {
    out.push(`${at}: ${columns.widest.who} content is ${columns.widest.px}px wide (max ${MAX_MEASURE}), the page lost its margin`);
  }
  /* Both conditions, not either: a correctly capped column keeps its width
     while the viewport grows, so its share keeps falling on perfectly good CSS.
     The absolute floor makes this about a collapsed column, not a wide screen. */
  const n = columns.narrowest;
  if (n && n.share < 0.25 && n.px < 400) {
    out.push(`${at}: ${n.who} content is only ${n.px}px, ${Math.round(n.share * 100)}% of its own box, the padding ate it`);
  }
  if (columns.gutter && columns.gutter.px < MIN_GUTTER) {
    out.push(`${at}: ${columns.gutter.who} is ${columns.gutter.px}px from the window edge (min ${MIN_GUTTER})`);
  }
  if (m.containers) {
    out.push(`${at}: ${m.containers.kid} sticks ${m.containers.px}px past its ${m.containers.sel} content box`);
  }
  for (const p of m.parts.outside) {
    out.push(p.width <= 1
      ? `${at}: ${p.name} (${p.who}) has no width`
      : `${at}: ${p.name} (${p.who}) leaves the page: left ${p.left}, right ${p.right}`);
  }
  for (const sel of m.parts.missing) out.push(`${at}: nothing matches ${sel}, the check is blind`);
  for (const l of m.labels) out.push(`${at}: label "${l.text}" of ${l.who} runs ${l.px}px out of its box`);
  /* Rows that must keep one line: chip rows, title bars. */
  for (const r of m.rows ?? []) {
    if (r.split) out.push(`${at}: ${r.who} "${r.text}" wraps onto a second row`);
    for (const who of r.broken) out.push(`${at}: ${r.who} "${r.text}": ${who} breaks its words onto two lines`);
  }
  return out;
}

/** Items of one header row: inside the page, apart, on one line, one row. */
function headerRules(hd, at) {
  const out = [];
  for (const sel of hd.missing) out.push(`${at}: header: nothing matches ${sel}, the check is blind`);
  if (!hd.items) return out;
  const where = hd.phone ? 'phone header' : 'header';
  const items = [...hd.items].sort((a, b) => a.left - b.left);
  items.forEach((it, i) => {
    if (it.left < -0.5 || it.right > hd.edge + 0.5) out.push(`${at}: ${where}: ${it.who} leaves the page (left ${it.left}, right ${it.right})`);
    if (it.lines > 1) out.push(`${at}: ${where}: ${it.who} wraps onto ${it.lines} lines`);
    const next = items[i + 1];
    if (next && next.left < it.right - 0.5) {
      out.push(`${at}: ${where}: ${it.who} and ${next.who} overlap by ${Math.round(it.right - next.left)}px`);
    }
  });
  const lowestTop = Math.max(...items.map(it => it.top));
  const highestBottom = Math.min(...items.map(it => it.bottom));
  if (items.length && lowestTop >= highestBottom) out.push(`${at}: ${where}: items do not share one row`);
  if (hd.content && hd.content.top < hd.bottom - 0.5) {
    out.push(`${at}: the header (bottom ${hd.bottom}) covers ${hd.content.who} (top ${hd.content.top})`);
  }
  return out;
}

function homeRules(m, at) {
  const out = [];
  const { hero, desk } = m;
  for (const sel of hero.missing) out.push(`${at}: hero: nothing matches ${sel}, the check is blind`);
  if (!hero.missing.length) {
    /* What the scroll hint once guarded: the start of the page must be on the
       first screen, in every layout. */
    if (hero.titleTop >= hero.fold) out.push(`${at}: hero headline starts below the fold (${hero.titleTop} >= ${hero.fold})`);
    if (hero.sideBySide && hero.consoleTop >= hero.fold) {
      out.push(`${at}: check console starts below the fold beside the headline (${hero.consoleTop} >= ${hero.fold})`);
    }
  }
  if (desk.missing) out.push(`${at}: nothing matches #ablauf .desk, the check is blind`);
  for (const c of desk.cut) out.push(`${at}: desk cuts off ${c.who} "${c.text}" by ${c.px}px`);
  /* The intake demo, where the hero shows it: its stage must hold the whole scene. */
  const intake = m.intake;
  if (intake?.missing) out.push(`${at}: intake demo: nothing matches ${intake.missing}, the check is blind`);
  if (intake && intake.cut > 1) out.push(`${at}: intake demo stage (${intake.stage}px) cuts off its scene by ${intake.cut}px`);
  return out;
}

/** Narrower than this, a project shows one device; from it on, the whole line-up. */
export const DEVICE_LINEUP_FROM = 640;

/**
 * The device pictures of the references page (`measureDevices`). Below 640px each
 * project shows exactly one device, from 640px every device it has; and at every
 * width no shown device leaves the box of its line-up.
 */
function deviceRules(d, at, width) {
  if (d.missing) return [`${at}: devices: nothing matches ${d.missing}, the check is blind`];
  const out = [];
  for (const p of d.projects) {
    if (width < DEVICE_LINEUP_FROM && p.visible !== 1) {
      out.push(`${at}: ${p.who} shows ${p.visible} devices below ${DEVICE_LINEUP_FROM}px (expected exactly 1)`);
    }
    if (width >= DEVICE_LINEUP_FROM && p.visible !== p.total) {
      out.push(`${at}: ${p.who} shows ${p.visible} of its ${p.total} devices from ${DEVICE_LINEUP_FROM}px on`);
    }
    for (const who of p.outside) out.push(`${at}: ${p.who}: ${who} sticks out of its line-up`);
  }
  return out;
}

function menuRules(mm, at) {
  if (!mm) return [];
  const out = [];
  if (!mm.open) out.push(`${at}: the menu button did not open the menu`);
  if (mm.links < 4) out.push(`${at}: open menu shows ${mm.links} links (expected >= 4)`);
  if (mm.clipped.length) out.push(`${at}: open menu clips ${mm.clipped.join(', ')}`);
  if (mm.sideways > 0) out.push(`${at}: open menu scrolls sideways by ${mm.sideways}px`);
  if (mm.panel.left < -0.5 || mm.panel.right > mm.edge + 0.5) {
    out.push(`${at}: open menu leaves the page (left ${mm.panel.left}, right ${mm.panel.right})`);
  }
  /* The header is fixed: a panel taller than the screen cannot be scrolled to. */
  if (mm.belowFold > 0) out.push(`${at}: open menu runs ${mm.belowFold}px below the screen`);
  if (!mm.closed) out.push(`${at}: the menu button did not close the menu again`);
  return out;
}

/** All violations of one page at one size. `m` from measurePage, `menu` from measureMenu. */
export function judge(m, menu, ctx) {
  const at = ctx.at;
  const header = { ...m.header, edge: ctx.width };
  return [
    ...pageRules(m, at),
    ...headerRules(header, at),
    ...(ctx.home ? homeRules(m, at) : []),
    ...(m.devices ? deviceRules(m.devices, at, ctx.width) : []),
    ...menuRules(menu, at),
  ];
}

/**
 * A jump to a section (`measureJump`): once the smooth scroll has stopped, the
 * fixed header may not cover the target. Before the anchor offset existed the
 * router put every target at 0 and the header hid the form's step bar.
 */
export function judgeJump(j, at, edge = false) {
  const where = `${at} jump to #${j.id}`;
  if (j.missing) return [`${where}: nothing matches ${j.missing}, the check is blind`];
  const out = [];
  if (!j.settled) out.push(`${where}: the page was still scrolling after 12s`);
  /* `edge`: the target's own top edge is content (the form's step bar). A
     section instead starts with its padding, so there only its words count. */
  if (edge && j.top < j.header - 0.5) out.push(`${where}: the target starts at ${j.top}, under the header (bottom ${j.header})`);
  if (j.text && j.text.top < j.header - 0.5) {
    out.push(`${where}: the header (bottom ${j.header}) covers ${j.text.who} (top ${j.text.top})`);
  }
  return out;
}

/**
 * Self-test verdict: for every size, each planted marker must appear in at
 * least one violation. Returns the sizes and markers that went unreported.
 */
export function unreported(failuresBySize, markers) {
  const missed = [];
  for (const [size, failures] of Object.entries(failuresBySize)) {
    for (const mark of markers) {
      if (!failures.some(f => f.includes(mark))) missed.push(`${size}: ${mark}`);
    }
  }
  return missed;
}
