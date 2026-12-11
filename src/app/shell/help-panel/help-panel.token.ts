import { InjectionToken } from '@angular/core';
import { SITE_CONFIG } from '../../config/site.config';

/**
 * Whether the help panel is rendered. Read from SITE_CONFIG.features.helpPanel; a token
 * so a spec can switch it off without touching the release switch itself.
 */
export const HELP_PANEL = new InjectionToken<boolean>('HELP_PANEL', {
  providedIn: 'root',
  factory: () => SITE_CONFIG.features.helpPanel,
});
