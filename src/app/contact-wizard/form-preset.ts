import { ProjectTypeKey } from '../i18n/translations';

/** Key under which a link to the enquiry form puts its preselected kind of project. */
export const PRESET_STATE_KEY = 'projectType';

/** Navigation state of a link that preselects a kind of project in the enquiry form. */
export type PresetState = Readonly<Record<typeof PRESET_STATE_KEY, ProjectTypeKey>>;

/**
 * The state a link hands to RouterLink's [state] input so that the enquiry form starts
 * with this kind of project chosen. The router writes it into the history entry of
 * that one navigation, see ContactWizard for why it travels this way.
 */
export function presetState(type: ProjectTypeKey): PresetState {
  return { [PRESET_STATE_KEY]: type };
}

/**
 * The kind of project a history entry preselects, or null. The state comes from
 * history.state, which anything on the page can write: only a key the form offers is
 * taken, everything else is dropped.
 */
export function readPreset(state: unknown, known: readonly ProjectTypeKey[]): ProjectTypeKey | null {
  if (typeof state !== 'object' || state === null) return null;
  const value: unknown = (state as Record<string, unknown>)[PRESET_STATE_KEY];
  return known.find(key => key === value) ?? null;
}
