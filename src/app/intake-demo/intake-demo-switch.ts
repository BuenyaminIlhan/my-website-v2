import { InjectionToken } from '@angular/core';
import { SITE_CONFIG } from '../config/site.config';

/**
 * Whether the hero shows the demo "Eingang wird Vorgang" and its lead sentence
 * instead of the check console. Read from SITE_CONFIG.features.intakeDemo; a token
 * so specs can render both states. Kept in a file of its own: the hero is part of the
 * first load, the demo and its data are not.
 */
export const INTAKE_DEMO = new InjectionToken<boolean>('INTAKE_DEMO', {
  providedIn: 'root',
  factory: () => SITE_CONFIG.features.intakeDemo,
});
