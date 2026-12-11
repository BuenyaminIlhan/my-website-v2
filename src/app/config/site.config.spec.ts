import { describe, it, expect } from 'vitest';
import { SITE_CONFIG } from './site.config';

describe('SITE_CONFIG.features', () => {
  // Switching a feature on is a release decision: change this expectation in the same commit
  // as the switch, so nobody flips one by accident. Adding or removing a key fails here too.
  it('keeps every switch off except the help panel; switching one on or changing the key set needs a change here as well', () => {
    expect(SITE_CONFIG.features).toEqual({ chat: false, siteCheck: false, demos: false, intakeDemo: false, helpPanel: true, solutionScreens: false });
    expect(Object.keys(SITE_CONFIG.features).sort()).toEqual(['chat', 'demos', 'helpPanel', 'intakeDemo', 'siteCheck', 'solutionScreens']);
  });
});
