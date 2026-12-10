/**
 * Which routes and sizes a layout run measures. LAYOUT_ROUTES=/,/en and
 * LAYOUT_WIDTHS=900,1000 narrow a run to one spot. An entry that matches
 * nothing (a typo, a width the guard does not sample) is an error, never a
 * quiet empty run: a guard that measured nothing must not say "no violations".
 */

const split = (text) =>
  (text ?? '')
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);

/**
 * @param {Record<string, string|undefined>} env
 * @param {{routes: {path: string}[], viewports: number[][], jumpSizes: number[][]}} all
 * @returns {{partial: boolean, routes: object[], viewports: number[][], jumpSizes: number[][], problems: string[]}}
 */
export function selectLayout(env, all) {
  const widthEntries = split(env.LAYOUT_WIDTHS);
  const pathEntries = split(env.LAYOUT_ROUTES);
  const problems = [];

  const knownWidths = new Set([...all.viewports, ...all.jumpSizes].map(([width]) => width));
  const widths = [];
  for (const entry of widthEntries) {
    const width = /^\d+$/.test(entry) ? Number(entry) : NaN;
    if (knownWidths.has(width)) widths.push(width);
    else problems.push(`LAYOUT_WIDTHS entry "${entry}" matches no sampled width (known: ${[...knownWidths].sort((a, b) => a - b).join(', ')})`);
  }
  const knownPaths = all.routes.map((route) => route.path);
  for (const entry of pathEntries) {
    if (!knownPaths.includes(entry)) problems.push(`LAYOUT_ROUTES entry "${entry}" matches no route (known: ${knownPaths.join(', ')})`);
  }

  const routes = pathEntries.length ? all.routes.filter((route) => pathEntries.includes(route.path)) : all.routes;
  const bySelectedWidth = (list) => (widthEntries.length ? list.filter(([width]) => widths.includes(width)) : list);
  const viewports = bySelectedWidth(all.viewports);
  if (routes.length === 0 || viewports.length === 0) problems.push('the selection leaves no route or no size to measure');

  return {
    partial: widthEntries.length > 0 || pathEntries.length > 0,
    routes,
    viewports,
    jumpSizes: bySelectedWidth(all.jumpSizes),
    problems,
  };
}

/** Throws when a run measured nothing at all. */
export function assertMeasured(bySize) {
  if (Object.keys(bySize).length === 0) throw new Error('nothing was measured: no route and size combination ran');
}
