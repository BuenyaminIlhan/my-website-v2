import { orphanedAnimationNames } from './keyframe-scope';

/**
 * The specs are typed without @types/node, so the Node modules are reached through
 * process.getBuiltinModule (Node 22.3+) and described by the little we use of them.
 * Sass is loaded with Node's own require, so the test bundle does not have to carry it.
 */
interface SassCompiler {
  compile(path: string, options: { style: 'compressed' }): { css: string };
}
interface NodeBuiltins {
  cwd(): string;
  getBuiltinModule(id: 'node:fs'): {
    existsSync(path: string): boolean;
    readdirSync(path: string, options: { recursive: true }): string[];
    readFileSync(path: string, encoding: 'utf8'): string;
  };
  getBuiltinModule(id: 'node:module'): {
    createRequire(from: string): (id: string) => unknown;
  };
}
const nodeProcess = (globalThis as unknown as { process: NodeBuiltins }).process;
const fs = nodeProcess.getBuiltinModule('node:fs');
const requireFromRoot = nodeProcess.getBuiltinModule('node:module').createRequire(nodeProcess.cwd() + '/');

const KEYFRAMES = '@keyframes rise{from{opacity:0}}';

describe('keyframe scoping', () => {
  describe('orphanedAnimationNames', () => {
    it('passes an animation declared outside any at-rule', () => {
      expect(orphanedAnimationNames('.a{animation:rise 1s}' + KEYFRAMES)).toEqual([]);
    });

    it('finds an animation that opens a rule inside an at-rule', () => {
      expect(orphanedAnimationNames('@media (min-width:1px){.a{animation:rise 1s}}' + KEYFRAMES)).toEqual(['rise']);
    });

    it('finds an animation-name that opens a rule inside an at-rule', () => {
      expect(orphanedAnimationNames('@media (min-width:1px){.a{animation-name:rise}}' + KEYFRAMES)).toEqual(['rise']);
    });

    it('passes when the keyframes are not renamed at all', () => {
      const css = '@media (min-width:1px){@keyframes rise{from{opacity:0}}.a{animation:rise 1s}}';
      expect(orphanedAnimationNames(css)).toEqual([]);
    });

    it('ignores animation: none and other properties inside an at-rule', () => {
      const css = '.a{animation:rise 1s}@media (prefers-reduced-motion:reduce){.a{animation:none}.b{animation-delay:1s}}';
      expect(orphanedAnimationNames(css + KEYFRAMES)).toEqual([]);
    });
  });

  it('holds for every component stylesheet', () => {
    const sass = requireFromRoot('sass') as SassCompiler;
    const root = nodeProcess.cwd() + '/src/app';
    const sheets = fs.readdirSync(root, { recursive: true }).filter(name => name.endsWith('.scss'));
    expect(sheets.length).toBeGreaterThan(10);

    const problems: string[] = [];
    for (const sheet of sheets) {
      // Styles of a component without encapsulation are not renamed at all.
      const component = `${root}/${sheet.replace(/\.scss$/, '.ts')}`;
      if (fs.existsSync(component) && fs.readFileSync(component, 'utf8').includes('ViewEncapsulation.None')) continue;
      const names = orphanedAnimationNames(sass.compile(`${root}/${sheet}`, { style: 'compressed' }).css);
      if (names.length) problems.push(`${sheet}: ${names.join(', ')}`);
    }
    expect(problems).toEqual([]);
  });
});
