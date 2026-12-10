import { describe, it, expect } from 'vitest';

/* Every in-app address is built in i18n/route-map.ts, from routes.json. Anything that
   glues a slash and a locale prefix or a slug together on its own drifts from it the
   first time a route changes. These checks keep the route map the one place. */
interface NodeBuiltins {
  cwd(): string;
  getBuiltinModule(id: 'node:fs'): {
    readdirSync(path: string, options: { recursive: true }): string[];
    readFileSync(path: string, encoding: 'utf8'): string;
  };
}
const node = (globalThis as unknown as { process: NodeBuiltins }).process;
const fs = node.getBuiltinModule('node:fs');

const APP = `${node.cwd()}/src/app`;
const ROUTE_MAP = 'i18n/route-map.ts';

/** Source without comments, so a sentence about a rule is not mistaken for a violation. */
const withoutComments = (code: string): string =>
  code
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/(^|\s)\/\/[^\n]*/g, '$1');

/** A call of the removed LangService.link(), which prefixed paths by hand. */
const LANG_LINK = /\blang\.link\(/;
/** A hard-wired in-app address in a template: routerLink="/…" or [routerLink]="'/…'". */
const HARD_ROUTER_LINK = /(?:\[routerLink\]="\s*['`]\/|\brouterLink="\/)/;
/** '/' glued to something with +, or a template literal that starts with a slash and a value. */
const GLUED_SLASH = /['"]\/['"]\s*\+|\+\s*['"]\/['"]|`\/\$\{|\}\/\$\{/;

/** What a source breaks, by rule; empty for a clean one. */
function violations(code: string): string[] {
  const text = withoutComments(code);
  const found: string[] = [];
  if (LANG_LINK.test(text)) found.push('lang.link(');
  if (HARD_ROUTER_LINK.test(text)) found.push('hard-wired routerLink');
  if (GLUED_SLASH.test(text)) found.push('path built by gluing a slash');
  return found;
}

const sources = (): string[] =>
  fs.readdirSync(APP, { recursive: true })
    .filter(file => /\.(ts|html)$/.test(file) && !/\.spec\.ts$/.test(file) && file !== ROUTE_MAP);

describe('addresses are built by the route map only', () => {
  it('finds the files it is meant to scan, the route map apart', () => {
    const files = sources();
    expect(files.length).toBeGreaterThan(50);
    expect(files).toContain('services/lang.service.ts');
    expect(files).toContain('service-page/service-page.html');
    expect(files).not.toContain(ROUTE_MAP);
  });

  it('has no hand-built in-app address outside i18n/route-map.ts', () => {
    const offenders = sources().flatMap(file =>
      violations(fs.readFileSync(`${APP}/${file}`, 'utf8')).map(rule => `${file}: ${rule}`));
    expect(offenders).toEqual([]);
  });

  describe('the check itself', () => {
    it.each([
      ['lang.link in a template', `<a [routerLink]="lang.link('/')">x</a>`, 'lang.link('],
      ['lang.link in code', `const a = this.lang.link('/blog');`, 'lang.link('],
      ['a fixed routerLink', `<a routerLink="/blog">x</a>`, 'hard-wired routerLink'],
      ['a bound literal routerLink', `<a [routerLink]="'/blog'">x</a>`, 'hard-wired routerLink'],
      ['a slash glued in front', `return '/' + path;`, 'path built by gluing a slash'],
      ['a slash glued behind', `return base + '/' + slug;`, 'path built by gluing a slash'],
      ['a template literal path', 'return `/${lang}/${slug}`;', 'path built by gluing a slash'],
    ])('catches %s', (_, code, rule) => {
      expect(violations(code)).toContain(rule);
    });

    it.each([
      ['an address from the route map', `<a [routerLink]="lang.homePath()">x</a>`],
      ['a link bound to a value', `<a [routerLink]="path">x</a>`],
      ['a comment that names the pattern', `/* never lang.link('/') or '/' + path */\nconst a = 1;`],
      ['an absolute web address', `const url = 'https://example.org/' + id;`],
    ])('lets %s pass', (_, code) => {
      expect(violations(code)).toEqual([]);
    });
  });
});
