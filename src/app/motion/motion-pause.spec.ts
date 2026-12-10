import { describe, it, expect, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { ChangeDetectionStrategy, Component, PLATFORM_ID } from '@angular/core';
import { MOTION_ATTRIBUTE, MOTION_PAUSED, MotionPause, onMotionSwitch } from './motion-pause';

interface NodeBuiltins {
  cwd(): string;
  getBuiltinModule(id: 'node:fs'): { readFileSync(path: string, encoding: 'utf8'): string };
}
const node = (globalThis as unknown as { process: NodeBuiltins }).process;
const source = node.getBuiltinModule('node:fs').readFileSync(`${node.cwd()}/src/app/motion/motion-pause.ts`, 'utf8');
/** The code without its comments: a comment may say what it does not use. */
const code = source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/[^\n]*/g, '$1');

describe('MotionPause', () => {
  const root = () => document.documentElement;

  afterEach(() => root().removeAttribute(MOTION_ATTRIBUTE));

  it('starts with motion allowed and no marker on the page', () => {
    expect(TestBed.inject(MotionPause).paused()).toBe(false);
    expect(root().hasAttribute(MOTION_ATTRIBUTE)).toBe(false);
  });

  it('pauses and resumes on toggle, and marks <html> at once', () => {
    const pause = TestBed.inject(MotionPause);
    pause.toggle();
    expect(pause.paused()).toBe(true);
    expect(root().getAttribute(MOTION_ATTRIBUTE)).toBe(MOTION_PAUSED);
    pause.toggle();
    expect(pause.paused()).toBe(false);
    expect(root().hasAttribute(MOTION_ATTRIBUTE)).toBe(false);
  });

  it('is one state for the whole app', () => {
    TestBed.inject(MotionPause).toggle();
    expect(TestBed.inject(MotionPause).paused()).toBe(true);
  });

  it('never marks the server document', () => {
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
    const pause = TestBed.inject(MotionPause);
    pause.toggle();
    expect(pause.paused()).toBe(true);
    expect(root().hasAttribute(MOTION_ATTRIBUTE)).toBe(false);
  });

  it('keeps the switch in memory only: no storage, no cookie', () => {
    for (const api of ['localStorage', 'sessionStorage', 'document.cookie', 'indexedDB', 'caches', 'Storage']) {
      expect(code).not.toContain(api);
    }
    expect(code).not.toMatch(/\bcookie\b/i);
  });
});

describe('onMotionSwitch', () => {
  @Component({ selector: 'app-switch-probe', template: '', changeDetection: ChangeDetectionStrategy.OnPush })
  class Probe {
    readonly seen: boolean[] = [];
    constructor() {
      onMotionSwitch(paused => this.seen.push(paused));
    }
  }

  it('reports the current value and every change of the switch', () => {
    const fixture = TestBed.createComponent(Probe);
    fixture.detectChanges();
    const pause = TestBed.inject(MotionPause);
    pause.toggle();
    fixture.detectChanges();
    pause.toggle();
    fixture.detectChanges();
    expect(fixture.componentInstance.seen).toEqual([false, true, false]);
    document.documentElement.removeAttribute(MOTION_ATTRIBUTE);
  });

  it('stops reporting once its component is gone', () => {
    const fixture = TestBed.createComponent(Probe);
    fixture.detectChanges();
    const seen = fixture.componentInstance.seen;
    fixture.destroy();
    TestBed.inject(MotionPause).toggle();
    TestBed.tick();
    expect(seen).toEqual([false]);
    document.documentElement.removeAttribute(MOTION_ATTRIBUTE);
  });
});
