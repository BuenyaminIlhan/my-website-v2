import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideLocationMocks } from '@angular/common/testing';
import { Router, provideRouter } from '@angular/router';
import { ContactWizard } from './contact-wizard';
import { presetState } from './form-preset';
import { LangService } from '../services/lang.service';

/* Success is announced by one permanent region, and every change of view the
   visitor caused moves the focus to the heading of the new view. */
describe('ContactWizard announcements and focus', () => {
  let fixture: ComponentFixture<ContactWizard>;
  let wizard: ContactWizard;
  let el: HTMLElement;
  let fetchMock: ReturnType<typeof vi.fn>;

  const create = () => {
    TestBed.inject(LangService).applyRoute('de', 'home');
    fixture = TestBed.createComponent(ContactWizard);
    wizard = fixture.componentInstance;
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  };
  const settle = async () => {
    await fixture.whenStable();
    fixture.detectChanges();
  };
  const region = () => el.querySelector<HTMLElement>('.sr-only[role="status"]');
  const focusedHeading = () => {
    const active = document.activeElement;
    return active instanceof HTMLElement && active.tagName === 'H3' ? active.textContent?.trim() : null;
  };
  const texts = () => TestBed.inject(LangService).t();

  beforeEach(() => {
    fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal('fetch', fetchMock);
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideLocationMocks()] });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    (document.activeElement as HTMLElement | null)?.blur();
  });

  it('has a permanent, empty status region from the start', () => {
    create();
    expect(region()).not.toBeNull();
    expect(region()?.textContent?.trim()).toBe('');
  });

  it('puts the success text into that same region after a successful send', async () => {
    create();
    const before = region();
    await wizard.send();
    await settle();
    expect(region()).toBe(before);
    expect(region()?.textContent).toContain(texts().contact.successTitle);
    expect(region()?.textContent).toContain(texts().contact.successSub);
  });

  it.each(['de', 'en'] as const)('announces title and text without doubled punctuation in %s', async lang => {
    TestBed.inject(LangService).applyRoute(lang, 'home');
    fixture = TestBed.createComponent(ContactWizard);
    wizard = fixture.componentInstance;
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
    await wizard.send();
    await settle();
    const { successTitle, successSub } = texts().contact;
    const text = region()?.textContent?.trim() ?? '';
    expect(text).toBe(`${successTitle} ${successSub}`);
    expect(text).not.toMatch(/[!?.]\./);
  });

  it('does not make the visible success box a second status region', async () => {
    create();
    await wizard.send();
    await settle();
    expect(el.querySelector('.wz-done')?.getAttribute('role')).toBeNull();
    expect(el.querySelectorAll('[role="status"]').length).toBe(1);
  });

  it('does not move the focus on first render', async () => {
    create();
    await settle();
    expect(document.activeElement).toBe(document.body);
  });

  it('does not move the focus when a project type is preselected elsewhere', async () => {
    create();
    const type = texts().wizard.types[0].key;
    await TestBed.inject(Router).navigateByUrl('/#contact', { state: presetState(type) });
    await settle();
    expect(wizard.projectType()).toBe(type);
    expect(document.activeElement).toBe(document.body);
  });

  it('focuses the heading of the next step after choosing a project type', async () => {
    create();
    wizard.selectType(texts().wizard.types[0].key);
    await settle();
    expect(focusedHeading()).toBe(texts().wizard.frameTitle);
    expect(document.activeElement?.getAttribute('tabindex')).toBe('-1');
  });

  it('focuses the new heading after next and after back', async () => {
    create();
    wizard.step.set(2);
    await settle();
    wizard.next();
    await settle();
    expect(focusedHeading()).toBe(texts().wizard.contactTitle);
    wizard.back();
    await settle();
    expect(focusedHeading()).toBe(texts().wizard.frameTitle);
  });

  it('focuses the success heading after a send and the first heading after another one', async () => {
    create();
    wizard.step.set(3);
    await settle();
    await wizard.send();
    await settle();
    expect(focusedHeading()).toBe(texts().contact.successTitle);
    wizard.reset();
    await settle();
    expect(focusedHeading()).toBe(texts().wizard.typeTitle);
  });

  it('keeps a space between label and description and between number and label', () => {
    create();
    const card = el.querySelector('.type-card');
    expect(card?.textContent?.replace(/\s+/g, ' ').trim())
      .toBe(`${texts().wizard.types[0].label} ${texts().wizard.types[0].desc}`);
    const first = el.querySelector('.wizard-progress li');
    expect(first?.textContent?.replace(/\s+/g, ' ').trim()).toBe(`1 ${texts().wizard.steps[0]}`);
  });

  it('keeps the error as an alert and the focus off the headings', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 500 });
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    create();
    wizard.step.set(3);
    await settle();
    await wizard.send();
    await settle();
    expect(el.querySelector('.wz-error')?.getAttribute('role')).toBe('alert');
    expect(focusedHeading()).toBeNull();
    expect(region()?.textContent?.trim()).toBe('');
  });
});
