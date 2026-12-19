import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { DeferBlockBehavior, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HomeScene } from './scene';
import { LangService } from '../../../services/lang.service';
import { sceneDe } from '../../../i18n/sections/scene.de';
import { sceneTr } from '../../../i18n/sections/scene.tr';
import { host } from '../../../../testing/fixture';
import { stubIntersectionObserver, IntersectionObserverStub } from '../../../../testing/browser-stubs';

const squash = (value: string | null | undefined) => (value ?? '').replace(/\s+/g, ' ').trim();

describe('HomeScene (what is prerendered)', () => {
  let io: IntersectionObserverStub;
  beforeEach(() => { io = stubIntersectionObserver(); });
  afterEach(() => io.restore());

  const render = async (lang: 'de' | 'tr'): Promise<HTMLElement> => {
    TestBed.configureTestingModule({ providers: [provideRouter([])], deferBlockBehavior: DeferBlockBehavior.Manual });
    TestBed.configureTestingModule({ imports: [HomeScene] });
    await TestBed.compileComponents();
    TestBed.inject(LangService).applyRoute(lang, 'home');
    const fixture = TestBed.createComponent(HomeScene);
    fixture.detectChanges();
    return host(fixture);
  };

  describe.each([['de', sceneDe], ['tr', sceneTr]] as const)('in %s', (lang, text) => {
    it('has one h2, the five step texts as a numbered list, the result and the sentence on the technology', async () => {
      const el = await render(lang);
      expect(el.querySelectorAll('h2')).toHaveLength(1);
      expect(el.querySelectorAll('h1')).toHaveLength(0);
      expect(el.querySelector('section')?.getAttribute('aria-labelledby')).toBe(el.querySelector('h2')?.id);
      const list = el.querySelector('ol.steps');
      expect(list?.getAttribute('aria-label')).toBe(text.stepsLabel);
      expect(Array.from(list?.querySelectorAll('li') ?? []).map(li => squash(li.textContent))).toEqual([...text.steps]);
      expect(squash(el.querySelector('.ph__counter')?.textContent)).toBe(text.trades.handwerk.counter);
      expect(squash(el.querySelector('.ph a')?.textContent)).toBe(text.button);
      expect(squash(el.querySelector('.tech')?.textContent)).toBe(text.technology);
    });
  });

  it('marks the last step as current until the stage runs', async () => {
    const el = await render('de');
    expect(el.querySelector('ol.steps li[aria-current="step"]')?.textContent).toBe(sceneDe.steps[4]);
  });
});
