/**
 * What the button style guard runs INSIDE the page: the style reader and the
 * wait for transitions. Plain functions and source strings, the same for both
 * browsers. (The stand-ins for the enquiry form's old success and error screens
 * are gone with the global classes they measured: the form draws those screens
 * with its own wz-* names and the sx-* building blocks.)
 */

/* Runs in the page (its source is sent as text, so it must not use anything
   from this module). Empty values count as unknown; the tripwire in
   button-rules.mjs turns a property that is never known into a failure. */
export function readStyles(el, props, pseudoProps) {
  const pick = (style, list) => {
    const out = {};
    for (const p of list) {
      const value = style.getPropertyValue(p);
      if (value !== '') out[p] = value;
    }
    return out;
  };
  return {
    element: pick(getComputedStyle(el), props),
    before: pick(getComputedStyle(el, '::before'), pseudoProps),
  };
}

/* Runs in the page. Waits two frames (so a new :hover has been styled and its
   transitions exist), then for every transition on the element, its pseudo
   elements and its children to finish. Endless animations are not waited for,
   and the whole wait is capped, so a stuck one cannot hang the run. */
export function settle(el, capMs) {
  const frame = () => new Promise(r => requestAnimationFrame(() => r()));
  return frame().then(frame).then(() => {
    const running = el.getAnimations({ subtree: true })
      .filter(a => a.effect?.getComputedTiming().iterations !== Infinity)
      .map(a => a.finished.catch(() => null));
    const cap = new Promise(r => setTimeout(r, capMs));
    return Promise.race([Promise.all(running), cap]).then(() => running.length);
  });
}

/* Runs in the page. A point in the viewport whose topmost element neither sits
   inside a measured element nor holds one: the pointer parks there, so nothing
   measured at rest is hovered (a pointer left at 0,0 sat on the header's first
   link). Scans a grid from the bottom up, where pages have the least chrome;
   null when every point is taken. */
export function emptyPoint(selector, width, height, step) {
  for (let y = height - 1 - step; y > 0; y -= step) {
    for (let x = Math.floor(width / 2); x < width; x += step) {
      const el = document.elementFromPoint(x, y);
      if (el && !el.closest(selector) && !el.querySelector(selector)) return { x, y };
    }
  }
  return null;
}

/** Page source for "describe every element the selector matches, in order". */
export const describeAll = selector => `[...document.querySelectorAll(${JSON.stringify(selector)})]
  .map(el => ({ nodeName: el.nodeName, id: el.id, cls: el.getAttribute('class') ?? '' }))`;
