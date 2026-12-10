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
 * the mouse away again. `reached` says whether the element really ended up
 * under the pointer (something on top of it, or no box at all, means no).
 */
import { findChrome, startChrome } from './browser-chrome.mjs';
import { findFirefox, startFirefox } from './browser-firefox.mjs';
import { PROPS, PSEUDO_PROPS, pickProps } from './button-rules.mjs';
import { describeAll, readStyles, settle } from './button-page.mjs';

const WIDTH = 1440;
const HEIGHT = 900;
/* Chrome: long enough for every transition on a button to have finished.
   Firefox waits for the transitions themselves, capped at SETTLE_CAP_MS. */
const HOVER_MS = 650;
const SETTLE_CAP_MS = 3000;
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
  if (chrome) {
    return chromeSweeper(await startChrome(chrome, { port: 9433, profile: 'cdp-button-style-check' }));
  }
  if (wanted === 'chrome') throw new Error('No Chrome found. Set CHROME_PATH to run the button guard.');
  const firefox = findFirefox(env);
  /* Its own driver port, so a layout guard left running cannot answer instead. */
  if (firefox) return firefoxSweeper(await startFirefox(firefox, env, { port: 9434 }));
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
    open: url => loaded(browser, url),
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
      const reached = hover ? await hoverOver(element) : true;
      return { ...(await browser.execute(read, [element])), reached };
    },

    /* Pointer to the top left corner and the page back to the top, so the
       next hover starts from the same place. */
    async release() {
      await browser.pointerTo(null);
      await browser.execute('window.scrollTo({ top: 0, left: 0, behavior: "instant" });');
    },

    close: () => browser.close(),
  };
}
