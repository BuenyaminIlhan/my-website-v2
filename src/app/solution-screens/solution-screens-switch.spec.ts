import { describe, it, expect } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { SOLUTION_SCREENS } from './solution-screens-switch';
import { SITE_CONFIG } from '../config/site.config';

describe('SOLUTION_SCREENS', () => {
  it('follows the switch in the site configuration, which is off', () => {
    expect(TestBed.inject(SOLUTION_SCREENS)).toBe(SITE_CONFIG.features.solutionScreens);
    expect(TestBed.inject(SOLUTION_SCREENS)).toBe(false);
  });

  it('can be set for a spec', () => {
    TestBed.configureTestingModule({ providers: [{ provide: SOLUTION_SCREENS, useValue: true }] });
    expect(TestBed.inject(SOLUTION_SCREENS)).toBe(true);
  });
});
