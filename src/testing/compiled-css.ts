/**
 * Compiled CSS of a stylesheet, for specs that check rules a DOM test cannot see
 * (media queries, motion settings). The specs are typed without @types/node, so
 * Node is reached through process.getBuiltinModule (Node 22.3+), and Sass through
 * Node's own require, so the test bundle does not carry it. Pattern of
 * keyframe-scope.spec.ts.
 */
interface SassCompiler {
  compile(path: string, options: { style: 'compressed' }): { css: string };
}
interface NodeBuiltins {
  cwd(): string;
  getBuiltinModule(id: 'node:module'): {
    createRequire(from: string): (id: string) => unknown;
  };
}

/** Compiles and compresses a stylesheet; `path` is relative to the project root. */
export function compiledCss(path: string): string {
  const node = (globalThis as unknown as { process: NodeBuiltins }).process;
  const load = node.getBuiltinModule('node:module').createRequire(node.cwd() + '/');
  const sass = load('sass') as SassCompiler;
  return sass.compile(`${node.cwd()}/${path}`, { style: 'compressed' }).css;
}

/**
 * Splits compressed CSS into what lies inside `@media (<query>) { … }` blocks and
 * what lies outside them. Sass writes `@media(<query>){` when compressing; nested
 * braces are matched by depth.
 */
export function splitMedia(css: string, query: string): { inside: string; outside: string } {
  const opener = `@media(${query}){`;
  let inside = '';
  let outside = '';
  let rest = css;
  for (let start = rest.indexOf(opener); start >= 0; start = rest.indexOf(opener)) {
    let depth = 1;
    let end = start + opener.length;
    while (depth > 0 && end < rest.length) {
      if (rest[end] === '{') depth++;
      if (rest[end] === '}') depth--;
      end++;
    }
    outside += rest.slice(0, start);
    inside += rest.slice(start + opener.length, end - 1);
    rest = rest.slice(end);
  }
  return { inside, outside: outside + rest };
}
