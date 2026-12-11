import { InjectionToken } from '@angular/core';
import { SITE_CONFIG } from '../config/site.config';

/**
 * Whether the solution pages show the block "So sieht das bei Ihnen aus": two screens
 * of an invented business and three captions. Read from
 * SITE_CONFIG.features.solutionScreens; a token so specs can render both states. Kept
 * in a file of its own: the solution page is part of the first load of its route, the
 * blocks and their texts are not.
 */
export const SOLUTION_SCREENS = new InjectionToken<boolean>('SOLUTION_SCREENS', {
  providedIn: 'root',
  factory: () => SITE_CONFIG.features.solutionScreens,
});
