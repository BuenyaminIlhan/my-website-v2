import { describe, it, expect } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { INTAKE_DEMO } from './intake-demo-switch';
import { SITE_CONFIG } from '../config/site.config';

describe('INTAKE_DEMO', () => {
  it('follows the switch in the site configuration, which is off', () => {
    expect(TestBed.inject(INTAKE_DEMO)).toBe(SITE_CONFIG.features.intakeDemo);
    expect(TestBed.inject(INTAKE_DEMO)).toBe(false);
  });

  it('can be set for a spec', () => {
    TestBed.configureTestingModule({ providers: [{ provide: INTAKE_DEMO, useValue: true }] });
    expect(TestBed.inject(INTAKE_DEMO)).toBe(true);
  });
});
