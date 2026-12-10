/**
 * What the button style guard runs INSIDE the page: the stand-ins for states no
 * prerendered route shows, the style reader and the wait for transitions.
 * Plain functions and source strings, the same for both browsers.
 */

/* The success screen needs a real fetch to appear, which a guard must not
   make. The stand-in carries the component's own encapsulation attribute —
   without it no component rule would match and the measurement would be
   meaningless. Since the enquiry form moved to the new building blocks its
   template no longer carries these class names, so the stand-ins are now what
   measures the global rules for them in styles.scss. */
export const INJECT = `(() => {
  const wiz = document.querySelector('app-contact-wizard');
  if (!wiz) return 'no-wizard';
  if (wiz.querySelector('.success-msg')) return 'already-there';
  const inner = wiz.querySelector('*');
  if (!inner) return 'empty-wizard';
  const attr = [...inner.attributes].map(x => x.name).find(n => n.startsWith('_ngcontent'));
  if (!attr) return 'no-encapsulation-attribute';
  const make = (tag, cls, id) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (id) el.id = id;
    el.setAttribute(attr, '');
    return el;
  };

  /* Which class the success button carries is read from the build, not
     assumed: it was renamed from .btn-ghost to .btn-quiet precisely so the
     global ghost could not reach it, and a stand-in hard-coded to either
     name measures the wrong thing on the other side of that rename. The id
     stays stable so both sides line up in the diff.
     Grouping rules (@media) expose no selectorText, so their children are
     walked too, and the match is on a token boundary — .btn-quiet-x is not
     .btn-quiet. If NEITHER name is defined the run fails rather than
     guessing, because then the stand-in would measure an unstyled element
     and report it as "no change". */
  const defines = cls => {
    const hit = list => [...list].some(rule => {
      if (rule.selectorText) {
        return new RegExp('\\\\' + cls + '(?![\\\\w-])').test(rule.selectorText);
      }
      return rule.cssRules ? hit(rule.cssRules) : false;
    });
    return [...document.styleSheets].some(sheet => {
      try { return hit(sheet.cssRules); } catch { return false; }
    });
  };
  const quiet = defines('.btn-quiet');
  if (!quiet && !defines('.btn-ghost')) return 'no-success-button-class-defined';

  /* The success screen replaces the wizard block rather than sitting inside
     it, so this one really does hang off the component root. */
  const box = make('div', 'success-msg');
  const icon = make('span', 'success-icon');
  icon.textContent = 'OK';
  const h3 = make('h3');
  h3.textContent = 'SYNTHETIC SUCCESS HEADING';
  const para = make('p');
  para.textContent = 'SYNTHETIC SUCCESS PARAGRAPH';
  const btn = make('button', quiet ? 'btn-quiet' : 'btn-ghost', 'synthetic-success-button');
  btn.textContent = 'SYNTHETIC SUCCESS BUTTON';
  box.append(icon, h3, para, btn);
  wiz.append(box);

  /* Everything below is behind a wizard step, so a freshly loaded page shows
     none of it. The parent chain is rebuilt rather than hung off the
     component root: .error-msg is a flex child of the form (same display and
     direction as .wizard), and the two buttons are flex children of
     .wizard-nav. Parentage decides display through blockification, which is
     the property this guard cares about most. .btn-back rides along for the
     same reason: it lives behind step 2 and appears on no route either. */
  const wizard = make('div', 'wizard');
  const err = make('p', 'error-msg', 'synthetic-error-msg');
  err.textContent = 'SYNTHETIC ERROR LINE ';
  const errLink = make('a', null, 'synthetic-error-link');
  errLink.textContent = 'MAILTO FALLBACK';
  errLink.href = '#';
  err.append(errLink);
  const nav = make('div', 'wizard-nav');
  for (const cls of ['btn-submit', 'btn-next', 'btn-back']) {
    const b = make('button', cls, 'synthetic-' + cls);
    b.textContent = 'SYNTHETIC ' + cls.toUpperCase();
    nav.append(b);
  }
  /* The shared rule carries a :disabled block (dimmed, not-allowed) that no
     other stand-in can show: hover can be forced or pointed at, that state
     cannot, and the real submit button is enabled at rest. So one stand-in is
     genuinely disabled. */
  const off = make('button', 'btn-submit', 'synthetic-btn-submit-disabled');
  off.disabled = true;
  off.textContent = 'SYNTHETIC DISABLED SUBMIT';
  nav.append(off);
  wizard.append(err, nav);
  wiz.append(wizard);

  return 'ok';
})()`;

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

/** Page source for "describe every element the selector matches, in order". */
export const describeAll = selector => `[...document.querySelectorAll(${JSON.stringify(selector)})]
  .map(el => ({ nodeName: el.nodeName, id: el.id, cls: el.getAttribute('class') ?? '' }))`;
