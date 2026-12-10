import { encapsulateStyle } from '@angular/compiler';

/**
 * Angular scopes the styles of a component: it renames every `@keyframes` declared
 * in the stylesheet and every `animation` that refers to it. One case slips through.
 * In minified CSS, an `animation` or `animation-name` that is the first declaration
 * of a rule inside an at-rule (`@media (...){.a{animation:x 1s}}`) keeps the old
 * name, so the animation silently never runs in the production build.
 *
 * This runs Angular's own scoping over a compiled, minified stylesheet and returns
 * the names that were renamed in `@keyframes` but are still referred to by their
 * old name. An empty list means the stylesheet is safe.
 *
 * How to stay clear of it: declare the animation in a rule outside any at-rule and
 * switch it off inside `@media (prefers-reduced-motion: reduce)` with
 * `animation: none`, instead of declaring it inside
 * `@media (prefers-reduced-motion: no-preference)`.
 */
export function orphanedAnimationNames(minifiedCss: string): string[] {
  const scoped = encapsulateStyle(minifiedCss);
  const renamed = new Set<string>();
  for (const match of scoped.matchAll(/@keyframes\s+_ngcontent-%COMP%_([\w-]+)/g)) {
    renamed.add(match[1]);
  }
  const orphans = new Set<string>();
  for (const match of scoped.matchAll(/(?:^|[{;\s])(?:-webkit-)?animation(?:-name)?\s*:\s*([^;}]+)/g)) {
    for (const token of match[1].split(/[\s,]+/)) {
      if (renamed.has(token)) orphans.add(token);
    }
  }
  return [...orphans].sort();
}
