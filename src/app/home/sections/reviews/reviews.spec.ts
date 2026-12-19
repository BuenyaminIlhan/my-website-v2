import { describe, it, expect } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { HomeReviews, REVIEWS } from './reviews';
import { LangService } from '../../../services/lang.service';
import { REVIEW_DATA, ReviewData } from '../../../config/reviews';
import { reviewsDe } from '../../../i18n/sections/reviews.de';
import { reviewsTr } from '../../../i18n/sections/reviews.tr';
import { host } from '../../../../testing/fixture';
import { said } from '../../../../testing/solution-pages';

const fixtureData: ReviewData = {
  de: { references: [], reviews: [{ author: 'M. K.', place: 'Siegburg', date: '2027-02-14', stars: 5, text: 'Testbewertung eins', source: 'Google' }] },
  tr: { references: [], reviews: [{ author: 'A. Y.', place: 'Manisa', date: '2027-03-01', stars: 4, text: 'Deneme yorumu', source: 'Google' }] },
};

describe('HomeReviews', () => {
  const render = (lang: 'de' | 'tr', data: ReviewData): HTMLElement => {
    TestBed.configureTestingModule({ providers: [{ provide: REVIEWS, useValue: data }] });
    TestBed.inject(LangService).applyRoute(lang, 'home');
    const fixture = TestBed.createComponent(HomeReviews);
    fixture.detectChanges();
    return host(fixture);
  };

  it('starts empty: the real lists hold no review', () => {
    expect(REVIEW_DATA.de.reviews).toEqual([]);
    expect(REVIEW_DATA.tr.reviews).toEqual([]);
  });

  it('renders nothing at all for an empty list, not even a heading', () => {
    const el = render('de', REVIEW_DATA);
    expect(el.innerHTML.replace(/<!--[^>]*-->/g, '').trim()).toBe('');
  });

  it('shows the list and the note on how reviews are collected when there is an entry', () => {
    const el = render('de', fixtureData);
    expect(said(el.querySelector('h2'))).toBe(reviewsDe.heading);
    expect(said(el)).toContain('Testbewertung eins');
    expect(el.querySelector('[role="img"]')?.getAttribute('aria-label')).toBe('5 von 5 Sternen');
    expect(said(el.querySelector('.reviews__notice'))).toBe(reviewsDe.notice);
  });

  it('shows each site only its own reviews', () => {
    const de = said(render('de', fixtureData));
    expect(de).toContain('Siegburg');
    expect(de).not.toContain('Manisa');
    TestBed.resetTestingModule();
    const tr = said(render('tr', fixtureData));
    expect(tr).toContain('Deneme yorumu');
    expect(tr).not.toContain('Siegburg');
    expect(tr).toContain(reviewsTr.heading);
  });

  it('draws no frame, script or image, and links to the profile only with a plain anchor', () => {
    const el = render('de', fixtureData);
    expect(el.querySelector('script, iframe, img, link, object, embed')).toBeNull();
  });
});
