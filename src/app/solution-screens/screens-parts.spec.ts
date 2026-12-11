import { describe, it, expect } from 'vitest';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PhoneFrame } from './phone-frame/phone-frame';
import { WindowFrame } from './window-frame/window-frame';
import { ScreensBlock } from './screens-block/screens-block';
import { LangService } from '../services/lang.service';
import type { ScreensBlockText } from '../i18n/sections/screens.en';
import { screensDe } from '../i18n/sections/screens.de';
import { host } from '../../testing/fixture';
import { said } from '../../testing/solution-pages';

const TEXT: ScreensBlockText = {
  lead: 'Lead of a probe block.',
  phoneLabel: 'Probe phone.',
  windowLabel: 'Probe window.',
  captions: [
    { title: 'One', text: 'First.' },
    { title: 'Two', text: 'Second.' },
    { title: 'Three', text: 'Third.' },
  ],
};

/** The shared parts as a later block uses them: a block with a phone and a window. */
@Component({
  selector: 'app-screens-probe',
  imports: [PhoneFrame, WindowFrame, ScreensBlock],
  template: `
    <app-screens-block [text]="text()" [reversed]="reversed()" [phonePin]="phonePin()">
      <app-phone-frame phone time="08:15"><p class="probe-screen">Screen</p></app-phone-frame>
      <app-window-frame window title="Belege" [context]="context()" time="Mi 10:02"><p class="probe-body">Body</p></app-window-frame>
    </app-screens-block>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ScreensProbe {
  readonly text = signal<ScreensBlockText>(TEXT);
  readonly reversed = signal(false);
  readonly phonePin = signal(1);
  readonly context = signal('Haustechnik Muster');
}

function render() {
  TestBed.inject(LangService).applyRoute('de', 'anfrage-assistent');
  const fixture = TestBed.createComponent(ScreensProbe);
  fixture.detectChanges();
  return { fixture, el: host(fixture) };
}

describe('shared parts of the example screens', () => {
  it('puts the projected phone and window into their pictures, phone first', () => {
    const { el } = render();
    const [phone, desk] = Array.from(el.querySelectorAll('[role="img"]'));
    expect([phone.getAttribute('aria-label'), desk.getAttribute('aria-label')]).toEqual([TEXT.phoneLabel, TEXT.windowLabel]);
    expect(Array.from(el.querySelectorAll('ol.caps > li')).map((li) => said(li))).toEqual(['1 One First.', '2 Two Second.', '3 Three Third.']);
    expect(phone.querySelector('.probe-screen')?.closest('.screen')).not.toBeNull();
    expect(desk.querySelector('.probe-body')?.closest('.win__body')).not.toBeNull();
    expect(el.querySelector('.show')?.classList.contains('show--reversed')).toBe(false);
  });

  it('can set the window before the phone, in the document too, each picture keeping its content', () => {
    const { fixture, el } = render();
    fixture.componentInstance.reversed.set(true);
    fixture.detectChanges();
    expect(el.querySelector('.show')?.classList.contains('show--reversed')).toBe(true);
    const [first, second] = Array.from(el.querySelectorAll('.show > [role="img"]'));
    expect([first.getAttribute('aria-label'), second.getAttribute('aria-label')]).toEqual([TEXT.windowLabel, TEXT.phoneLabel]);
    expect(first.querySelector('.probe-body')?.closest('.win__body')).not.toBeNull();
    expect(second.querySelector('.probe-screen')?.closest('.screen')).not.toBeNull();
    expect(second.querySelector(':scope > .pin')).not.toBeNull();
    expect(el.querySelectorAll('.probe-body, .probe-screen')).toHaveLength(2);
  });

  it('puts the phone first again when the block is no longer reversed, each slot still rendered once', () => {
    const { fixture, el } = render();
    for (const reversed of [true, false, true, false]) {
      fixture.componentInstance.reversed.set(reversed);
      fixture.detectChanges();
      const labels = Array.from(el.querySelectorAll('.show > [role="img"]')).map((p) => p.getAttribute('aria-label'));
      expect(labels).toEqual(reversed ? [TEXT.windowLabel, TEXT.phoneLabel] : [TEXT.phoneLabel, TEXT.windowLabel]);
      expect(el.querySelectorAll('.probe-body')).toHaveLength(1);
      expect(el.querySelectorAll('.probe-screen')).toHaveLength(1);
      expect(el.querySelector('.pic--phone .probe-screen')).not.toBeNull();
      expect(el.querySelector('.pic--window .probe-body')).not.toBeNull();
    }
  });

  it('heads the block with the shared h2 unless the block brings its own', () => {
    const { fixture, el } = render();
    expect(said(el.querySelector('h2'))).toBe(screensDe.heading);
    fixture.componentInstance.text.set({ ...TEXT, heading: 'Eigene Überschrift' });
    fixture.detectChanges();
    expect(said(el.querySelector('h2'))).toBe('Eigene Überschrift');
  });

  it('numbers the pin on the phone 1, or as the block says', () => {
    const { fixture, el } = render();
    const pin = () => el.querySelector('[role="img"] > .pin');
    expect(said(pin())).toBe('1');
    fixture.componentInstance.phonePin.set(2);
    fixture.detectChanges();
    expect(said(pin())).toBe('2');
    expect(pin()?.getAttribute('aria-hidden')).toBe('true');
  });

  it('draws the status bar with its clock and hides the camera island and the system icons', () => {
    const { el } = render();
    expect(said(el.querySelector('.status__time'))).toBe('08:15');
    expect(el.querySelector('.status__island')?.getAttribute('aria-hidden')).toBe('true');
    expect(el.querySelector('.status__sys')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('writes title, context and time into the title bar, and leaves the context out when there is none', () => {
    const { fixture, el } = render();
    expect(said(el.querySelector('.bar__title'))).toBe('Belege · Haustechnik Muster');
    expect(said(el.querySelector('.bar__time'))).toBe('Mi 10:02');
    expect(el.querySelector('.bar__dots')?.getAttribute('aria-hidden')).toBe('true');
    expect(el.querySelector('.win')?.classList.contains('win--tight')).toBe(false);
    fixture.componentInstance.context.set('');
    fixture.detectChanges();
    expect(said(el.querySelector('.bar__title'))).toBe('Belege');
    expect(el.querySelector('.bar__context')).toBeNull();
  });
});
