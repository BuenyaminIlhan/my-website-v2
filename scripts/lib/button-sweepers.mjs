/**
 * The two ways the button guard reaches a page. Both answer the same calls:
 *   name, open(url), evaluate(source), elements(selector),
 *   measure(handle, hover) -> { element, before, reached }, release(handle), close()
 *
 * Chrome forces `:hover` through the DevTools protocol (CSS.forcePseudoState)
 * and reads the element through CSS.getComputedStyleForNode, exactly as this
 * guard always did. Firefox cannot force a state from outside, so it hovers for
 * real: the element is scrolled into view, the mouse is moved onto it through
 * WebDriver actions, the run waits for the transitions to end, reads, and moves
 * the mouse away again. `reached` says whether the element was measured in
 * the state asked for: hovered, it really ended up under the pointer (something
 * on top of it, or no box at all, means no); at rest, it was NOT under the
 * pointer. Between hovers and after every page load the pointer parks on a
 * point that touches no measured element.
 */
import { findChrome, startChrome } from './browser-chrome.mjs';
import { findFirefox, startFirefox } from './browser-firefox.mjs';
import { PROPS, PSEUDO_PROPS, SELECTOR, pickProps } from './button-rules.mjs';
import { describeAll, emptyPoint, readStyles, settle } from './button-page.mjs';

const WIDTH = 1440;
const HEIGHT = 900;
/* Chrome: long enough for every transition on a button to have finished.
   Firefox waits for the transitions themselves, capped at SETTLE_CAP_MS. */
const HOVER_MS = 650;
const SETTLE_CAP_MS = 3000;
/* Grid step when looking for an empty point to park the pointer on. */
const PARK_STEP = 40;
/* Hydration and fonts; the same for both browsers. */
const LOAD_MS = 2000;
const sleep = ms => new Promise(r => setTimeout(r, ms));

/** BUTTON_BROWSER=chrome|firefox picks one; otherwise Chrome when found, else Firefox. */
export async function startSweeper(env = process.env) {
  const wanted = (env.BUTTON_BROWSER ?? '').toLowerCase();
  if (wanted && wanted !== 'chrome' && wanted !== 'firefox') {
    throw new Error(`BUTTON_BROWSER=${wanted}: use chrome or firefox`);
  }
  const chrome = wanted === 'firefox' ? undefined : findChrome(env);
  /* Each start gets a fresh profile and a port nobody else holds (lib/browser-launch.mjs),
     so a browser left running by this or the layout guard cannot answer instead. */
  if (chrome) return chromeSweeper(await startChrome(chrome));
  if (wanted === 'chrome') throw new Error('No Chrome found. Set CHROME_PATH to run the button guard.');
  const firefox = findFirefox(env);
  if (firefox) return firefoxSweeper(await startFirefox(firefox, env));
  throw new Error('No browser found. Set CHROME_PATH for Chrome, or GECKODRIVER_PATH and FIREFOX_PATH for Firefox.');
}

async function loaded(browser, url) {
  await browser.open(url);
  await sleep(LOAD_MS);
  await browser.evaluate('document.fonts.ready.then(() => true)');
}

async function chromeSweeper(browser) {
  const { send } = browser;
  try {
    await send('DOM.enable');
    await send('CSS.enable');
    await send('Runtime.enable');
    await browser.setViewport(WIDTH, HEIGHT);
  } catch (error) {
    await browser.close();
    throw error;
  }
  const readBefore = `function () { return (${readStyles})(this, [], ${JSON.stringify(PSEUDO_PROPS)}).before; }`;
  const force = (nodeId, hover) => send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: hover ? ['hover'] : [] });

  return {
    name: browser.name,
    open: url => loaded(browser, url),
    evaluate: source => browser.evaluate(source),

    async elements(selector) {
      const doc = await send('DOM.getDocument', { depth: -1 });
      const { nodeIds } = await send('DOM.querySelectorAll', { nodeId: doc.root.nodeId, selector });
      const found = [];
      for (const nodeId of nodeIds) {
        const { node } = await send('DOM.describeNode', { nodeId });
        const attrs = node.attributes ?? [];
        const attr = name => {
          for (let i = 0; i < attrs.length; i += 2) if (attrs[i] === name) return attrs[i + 1];
          return '';
        };
        found.push({ handle: nodeId, nodeName: node.nodeName, id: attr('id'), cls: attr('class') });
      }
      return found;
    },

    async measure(nodeId, hover) {
      await force(nodeId, hover);
      if (hover) await sleep(HOVER_MS);
      const { computedStyle } = await send('CSS.getComputedStyleForNode', { nodeId });
      const element = pickProps(p => computedStyle.find(c => c.name === p)?.value, PROPS);
      /* Forced :hover applies to the pseudo element too; only the page can read it. */
      const { object } = await send('DOM.resolveNode', { nodeId });
      const { result } = await send('Runtime.callFunctionOn',
        { objectId: object.objectId, functionDeclaration: readBefore, returnByValue: true });
      return { element, before: result.value, reached: true };
    },

    release: nodeId => force(nodeId, false),
    close: () => browser.close(),
  };
}

async function firefoxSweeper(browser) {
  try {
    await browser.setViewport(WIDTH, HEIGHT);
  } catch (error) {
    await browser.close();
    throw error;
  }
  const read = `return (${readStyles})(arguments[0], ${JSON.stringify(PROPS)}, ${JSON.stringify(PSEUDO_PROPS)});`;

  /* The pointer to a point that touches nothing measured. Where there is none
     it stays put; the rest check in measure() then notes what it hovers. */
  async function park() {
    const at = await browser.evaluate(`(${emptyPoint})(${JSON.stringify(SELECTOR)}, innerWidth, innerHeight, ${PARK_STEP})`);
    if (at) await browser.pointerAt(at.x, at.y);
  }

  /* Scroll, point, wait. False when the pointer cannot get there: an element
     without a box makes the action fail, one under another element is never
     :hover. */
  async function hoverOver(element) {
    await browser.execute(
      'arguments[0].scrollIntoView({ block: "center", inline: "center", behavior: "instant" });', [element]);
    try {
      await browser.pointerTo(element);
    } catch {
      return false;
    }
    await browser.execute(`return (${settle})(arguments[0], ${SETTLE_CAP_MS});`, [element]);
    return browser.execute('return arguments[0].matches(":hover");', [element]);
  }

  return {
    name: browser.name,
    async open(url) {
      await loaded(browser, url);
      await park();
    },
    evaluate: source => browser.evaluate(source),

    async elements(selector) {
      const refs = await browser.findAll(selector);
      const described = await browser.evaluate(describeAll(selector));
      if (refs.length !== described.length) {
        throw new Error(`${selector}: ${refs.length} element references but ${described.length} elements`);
      }
      return refs.map((handle, i) => ({ handle, ...described[i] }));
    },

    async measure(element, hover) {
      const reached = hover
        ? await hoverOver(element)
        : !(await browser.execute('return arguments[0].matches(":hover");', [element]));
      return { ...(await browser.execute(read, [element])), reached };
    },

    /* The page back to the top and the pointer parked, so the next hover starts
       from the same place and nothing stays hovered. */
    async release() {
      await browser.execute('window.scrollTo({ top: 0, left: 0, behavior: "instant" });');
      await park();
    },

    close: () => browser.close(),
  };
}
