/**
 * Turns the raw value of the console's input field into a small typed result.
 * Pure and free of browser APIs, so it runs the same during prerendering.
 */

/**
 * The example's address, shown on the stage for every run. Clearly made up, under
 * the reserved top level domain .example (RFC 2606), so it can never belong to a
 * real firm or read as the visitor's own site.
 */
export const EXAMPLE_SITE = 'muster-sanitaer.example';

/** A site host is cut after this many characters. */
export const MAX_SITE_LENGTH = 60;

/** A description is cut after this many characters (code points, not UTF-16 units). */
export const MAX_DESCRIPTION_LENGTH = 120;

export type CheckInput =
  /** The field was empty: the run uses the example site. */
  | { readonly kind: 'example'; readonly site: string }
  /** The field held a website address: `site` is the lowercased host, at most 60 characters. */
  | { readonly kind: 'site'; readonly site: string }
  /**
   * The field held a few words about the business. `text` is plain text, never markup:
   * bind it with interpolation or `textContent`, encode it when it goes into a link.
   */
  | { readonly kind: 'description'; readonly text: string }
  /** The field held control characters; nothing should run. */
  | { readonly kind: 'invalid'; readonly reason: 'control-character' };

/** Every input a run can start with. */
export type CheckRunInput = Exclude<CheckInput, { kind: 'invalid' }>;

const PROTOCOL = /^[a-z][a-z0-9+.-]*:\/\//i;
const HOST_END = /[/?#]/;
const DOMAIN = /^[a-z0-9äöüß-]+(\.[a-z0-9äöüß-]+)+$/;
const WHITESPACE = /\s/;
const WHITESPACE_RUNS = /\s+/g;
/* C0 and C1 controls (line breaks and tabs included) plus the bidi overrides and
   isolates, which can make a text read differently from what it contains. */
const CONTROL = /[\p{Cc}\u202A-\u202E\u2066-\u2069]/u;

export function parseCheckInput(raw: string): CheckInput {
  const value = raw.trim();
  if (!value) return { kind: 'example', site: EXAMPLE_SITE };
  if (CONTROL.test(value)) return { kind: 'invalid', reason: 'control-character' };
  const host = hostOf(value);
  if (WHITESPACE.test(value) || !DOMAIN.test(host)) {
    return { kind: 'description', text: toDescription(value) };
  }
  return { kind: 'site', site: host.slice(0, MAX_SITE_LENGTH) };
}

/** Host part without protocol, path, query or fragment, lowercased; one trailing dot dropped. */
function hostOf(value: string): string {
  const host = value.replace(PROTOCOL, '').split(HOST_END)[0].toLowerCase();
  return host.endsWith('.') ? host.slice(0, -1) : host;
}

function toDescription(value: string): string {
  const text = value.replace(WHITESPACE_RUNS, ' ');
  return Array.from(text).slice(0, MAX_DESCRIPTION_LENGTH).join('').trimEnd();
}
