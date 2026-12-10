/**
 * The pure half of the button style guard: what is measured, how a measurement
 * is named, and how two sweeps are compared. No browser in here, so all of it
 * is covered by scripts/button-rules.test.mjs.
 */

/* Every property these rules are made of. `display` and `align-items` earn their
   place even though they sound harmless: both changed silently during the
   consolidation, and `display` decides how the box lays out at all. The list
   grew again when `.privacy-note` and `.success-msg` moved: a property that is
   moved but not measured makes this guard report "no differences" about exactly
   the value that was lost — `line-height`, `row-gap` and `text-underline-offset`
   were in that position once. The radii, the heights and `text-wrap-mode`
   joined when the old buttons took the pill shape of the new building blocks.
   Every name here must be one the browser actually returns. `white-space` was in
   this list and never came back (it is a shorthand now) — the reader skips what
   it cannot find, so a third of a property list could be dead and the run would
   still say "no differences". `neverReported` below is the tripwire.
   This is computed style only — not a pixel comparison, and a difference
   invisible here could still exist in a screenshot. */
export const PROPS = [
  'display', 'flex-direction', 'align-items', 'justify-content', 'row-gap', 'column-gap',
  'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
  'margin-top', 'margin-right', 'margin-bottom', 'margin-left',
  'background-color', 'background-image', 'color', 'font-family', 'font-weight',
  'font-size', 'line-height', 'letter-spacing', 'text-transform', 'text-wrap-mode',
  'text-decoration-line', 'text-underline-offset',
  'border-top-width', 'border-top-style', 'border-top-color',
  'border-right-width', 'border-right-style', 'border-right-color',
  'border-bottom-width', 'border-bottom-style', 'border-bottom-color',
  'border-left-width', 'border-left-style', 'border-left-color',
  'border-top-left-radius', 'border-top-right-radius',
  'border-bottom-right-radius', 'border-bottom-left-radius',
  'min-height', 'height',
  'transition-property', 'transition-duration', 'transition-timing-function',
  'transition-delay',
  'transform', 'cursor', 'opacity', 'overflow-x', 'position', 'isolation',
];

/* The new building blocks paint their hover on `::before` (a layer that fades
   in behind the label), so a sweep of the element alone reports a hover
   change there as "identical". */
export const PSEUDO_PROPS = [
  'content', 'display', 'position', 'top', 'right', 'bottom', 'left', 'z-index',
  'opacity', 'background-color', 'border-top-left-radius',
  'transition-property', 'transition-duration', 'transform',
];

/* The old global names the older pages still carry, and the new building
   blocks: the enquiry form, the check console, header and home page use those,
   and a change to the old classes must leave every one of them where it was. */
export const SELECTOR = '.btn-primary, .btn-ghost, .btn-compact, .sx-btn, .sx-link';

/* Results carry the browser under this key; it is not a measurement. */
export const META_KEY = '#meta';

/* The class list is part of the identity of a measured element, but
   `btn-compact` is a class an earlier refactor added — keeping it in the key
   would make every one of those buttons look like a removed element plus an
   added one instead of the same button before and after. */
export const normaliseClass = cls => cls.replace(/ ?btn-compact/, '').trim();

/** Name of one measurement: route, state, position, tag, id or classes, part. */
export function rowKey({ route, hover, index, nodeName, id, cls }, pseudo = '') {
  const name = id || normaliseClass(cls ?? '');
  return `${route}|${hover ? 'hover' : 'rest'}|${index}|${nodeName}|${name}${pseudo}`;
}

/** The listed properties `read(name)` knows; empty answers count as unknown. */
export function pickProps(read, props) {
  const out = {};
  for (const p of props) {
    const value = read(p);
    if (value !== undefined && value !== null && value !== '') out[p] = value;
  }
  return out;
}

/** Listed properties that appeared on no row at all: a silent hole in the list. */
export function neverReported(result) {
  const seen = { element: new Set(), pseudo: new Set() };
  for (const [key, row] of Object.entries(result)) {
    if (key === META_KEY) continue;
    const bucket = key.endsWith('::before') ? seen.pseudo : seen.element;
    for (const p of Object.keys(row)) bucket.add(p);
  }
  return [
    ...PROPS.filter(p => !seen.element.has(p)),
    ...PSEUDO_PROPS.filter(p => !seen.pseudo.has(p)).map(p => `::before ${p}`),
  ];
}

/* Marks on a row that was not measured in the state asked for: hovered, the
   pointer did not get there; at rest, it was on the element. */
export const NOT_REACHED = { hover: ['hover-reached', 'no'], rest: ['hover-at-rest', 'yes'] };

/** The row to store for a measurement, marked when it is not in the asked state. */
export function markedRow(element, hover, reached) {
  if (reached) return element;
  const [prop, value] = hover ? NOT_REACHED.hover : NOT_REACHED.rest;
  return { ...element, [prop]: value };
}

const isMarked = row => Object.values(NOT_REACHED).some(([prop, value]) => row?.[prop] === value);

/**
 * Browser name and major version of a sweep ("Firefox 159", "Chrome 131"), or
 * null where the note does not say both. Two major versions can report the
 * same rule differently, so only equal ones are compared.
 */
export function engineOf(meta) {
  const found = /^(\S+) (\d+)[.\s]/.exec(`${meta?.browser ?? ''} `);
  return found ? `${found[1]} ${found[2]}` : null;
}

function sameEngine(before, after) {
  /* Sweeps without the note (older files) are taken as is. */
  if (!before[META_KEY] || !after[META_KEY]) return true;
  const engine = engineOf(before[META_KEY]);
  return engine !== null && engine === engineOf(after[META_KEY]);
}

/** Everything that differs between two sweeps. */
export function compareSweeps(before, after) {
  const keys = obj => Object.keys(obj).filter(k => k !== META_KEY);
  const changes = [];
  for (const key of keys(before)) {
    if (!(key in after)) continue;
    const props = new Set([...Object.keys(before[key]), ...Object.keys(after[key])]);
    for (const prop of props) {
      if (before[key][prop] !== after[key][prop]) {
        changes.push({ key, prop, from: before[key][prop], to: after[key][prop] });
      }
    }
  }
  return {
    browsers: [before[META_KEY]?.browser, after[META_KEY]?.browser],
    sameEngine: sameEngine(before, after),
    total: keys(before).length,
    onlyBefore: keys(before).filter(k => !(k in after)),
    onlyAfter: keys(after).filter(k => !(k in before)),
    /* Rows not measured in their state look the same before and after and so
       would pass as "no change": they are counted and named instead. */
    unreached: [...new Set([...keys(before), ...keys(after)])]
      .filter(k => isMarked(before[k]) || isMarked(after[k])).sort(),
    changes,
  };
}

/** Changes grouped by element (route and index dropped) and state. */
export function summarise(changes) {
  const groups = new Map();
  for (const { key, prop } of changes) {
    const [route, state, , nodeName, ...name] = key.split('|');
    const who = `${nodeName} ${name.join('|')} (${state})`;
    const group = groups.get(who) ?? { who, routes: new Set(), props: new Set() };
    group.routes.add(route);
    group.props.add(prop);
    groups.set(who, group);
  }
  return [...groups.values()]
    .map(g => ({ who: g.who, routes: [...g.routes].sort(), props: [...g.props].sort() }))
    .sort((a, b) => a.who.localeCompare(b.who));
}

function listed(lines, title, keys) {
  if (!keys.length) return;
  lines.push('', `${title} — ${keys.length}:`);
  for (const k of keys.slice(0, 10)) lines.push('  ' + k);
  if (keys.length > 10) lines.push(`  ... and ${keys.length - 10} more`);
}

/**
 * The printed report and the exit code: 0 identical, 1 different, 2 not
 * comparable (other browser or major version, or rows not measured in their
 * state, which no comparison can vouch for).
 */
export function formatComparison(result, beforeName, afterName) {
  const lines = [`Compared ${result.total} measurements`];
  if (!result.sameEngine) {
    lines.push(`Not comparable: ${beforeName} was measured in ${result.browsers[0]}, ${afterName} in ${result.browsers[1]}.`,
      'Both sides need the same browser and the same major version.');
    return { lines, code: 2 };
  }
  const { onlyBefore, onlyAfter, changes, unreached = [] } = result;
  listed(lines, 'Not measured in their state (hover-reached: no, hover-at-rest: yes), so not compared', unreached);
  if (!onlyBefore.length && !onlyAfter.length && !changes.length) {
    lines.push(unreached.length ? 'No differences in the rest, but the rows above are unchecked.' : 'No button style differences.');
    return { lines, code: unreached.length ? 2 : 0 };
  }
  listed(lines, `Only in ${beforeName}`, onlyBefore);
  listed(lines, `Only in ${afterName}`, onlyAfter);
  if (changes.length) {
    lines.push('', `Changed properties — ${changes.length}:`);
    for (const c of changes.slice(0, 25)) lines.push(`  ${c.key}\n    ${c.prop}: ${c.from}  ->  ${c.to}`);
    if (changes.length > 25) lines.push(`  ... and ${changes.length - 25} more`);
    lines.push('', 'Summary by element:');
    for (const g of summarise(changes)) {
      lines.push(`  ${g.who}`, `    routes: ${g.routes.join(', ')}`, `    properties: ${g.props.join(', ')}`);
    }
  }
  return { lines, code: 1 };
}
