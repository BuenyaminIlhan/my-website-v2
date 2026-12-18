import { describe, it, expect } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LangService } from '../../services/lang.service';
import { sectionText } from './section-text';

describe('sectionText', () => {
  const texts = { de: { title: 'Hallo' }, en: { title: 'Hello' }, tr: { title: 'Merhaba' } };

  it('follows the current language and is callable in an injection context', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const lang = TestBed.inject(LangService);
    lang.applyRoute('de', 'home');
    const text = TestBed.runInInjectionContext(() => sectionText(texts));

    expect(text().title).toBe('Hallo');
    lang.applyRoute('en', 'home');
    expect(text().title).toBe('Hello');
    lang.applyRoute('tr', 'home');
    expect(text().title).toBe('Merhaba');
  });
});
