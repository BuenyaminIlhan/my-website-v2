import type { CheckStepId } from '../../site-check/check-timeline';
import type { CheckScoreId } from '../../site-check/check-example';
import type { GaugeVerdicts } from '../../shared/ring-gauge/ring-gauge';

/**
 * Texts of the check console's frame: head, idle view, step rail, status line,
 * result heading and the note. Both languages share this shape. Later parts of the
 * console (stage, result, assistant) add their own blocks beside `frame`.
 *
 * Honesty rule of this release: nothing is fetched or measured. No text may claim
 * that the visitor's site is read or measured; the console shows an example.
 */
export interface CheckFrameText {
  /** Wordmark in the head; the stylesheet adds the amber underscore. */
  brand: string;
  /** Word beside the wordmark in the head chip. */
  live: string;
  title: string;
  intro: string;
  label: string;
  placeholder: string;
  /** The start button. */
  submit: string;
  hint: string;
  /** Shown under the field when the input cannot be used. */
  invalid: string;
  /** Accessible name of the step preview list in the idle view. */
  previewLabel: string;
  /** Accessible name of the step rail while running. */
  railLabel: string;
  /** Heading of the view while the example runs; visually hidden, for assistive tech. */
  runningHeading: string;
  steps: Readonly<Record<CheckStepId, string>>;
  /** Read out after a finished step on the rail, for assistive tech only. */
  stepDone: string;
  status: {
    idle: string;
    /** Between the start and the first step. */
    starting: string;
    /** "Step 2 of 4: Measure". `position` counts from 1. */
    step: (position: number, total: number, name: string) => string;
    done: string;
  };
  skip: string;
  /** Label that marks the result as an example, in text. */
  badge: string;
  resultHeading: string;
  /** Says that the values are fixed and that the input is not fetched. */
  note: string;
  restart: string;
}

/**
 * Texts of the stage that plays while the example runs: the log lines, the profile
 * panel, the gauges, the findings and the progress bar. All of it describes the
 * fixed example of a plumbing and heating firm, never the visitor's own site.
 * The scores themselves come from CHECK_EXAMPLE_SCORES.
 */
export interface CheckStageText {
  /** Lines of the log, in the order they appear. Commands get a "> " from the stylesheet. */
  log: {
    /** Command line of step 1, with the example address. */
    read: (site: string) => string;
    pages: string;
    services: string;
    area: string;
    /** Command line of step 2. */
    measure: string;
    /** The three example scores in one line. */
    values: (scores: Readonly<Record<CheckScoreId, number>>) => string;
    /** Command line of step 3. */
    findings: string;
    found: string;
    /** Command line of step 4. */
    assistant: string;
    ready: string;
  };
  /** Headings of the profile panel. */
  servicesLabel: string;
  areaLabel: string;
  /** Keywords that travel from the three service cards of the sketch. */
  services: readonly [string, string, string];
  /** Keywords that travel from the service area strip of the sketch. */
  area: readonly [string, string, string];
  /** What each gauge shows. */
  gauges: Readonly<Record<CheckScoreId, string>>;
  verdicts: GaugeVerdicts;
  /** The four finding tags. */
  findings: readonly [string, string, string, string];
  /** Label of the progress bar while it fills, and once it is full. */
  assistantBusy: string;
  assistantReady: string;
}

export interface CheckText {
  frame: CheckFrameText;
  stage: CheckStageText;
}

export const checkEn: CheckText = {
  frame: {
    brand: 'softlyx',
    live: 'live',
    title: 'An assistant in a minute, shown by example',
    intro:
      'A short example shows what Softlyx looks at on a website: how quickly it loads, how easily ' +
      'Google finds it and where enquiries slip away. At the end, a small assistant is waiting for you to try out.',
    label: 'Your web address',
    // Short enough to show in full in the 320px wide field.
    placeholder: 'www.your-firm.co.uk',
    submit: 'See an example',
    hint: 'No website to hand? Just tell us in one sentence what your business does.',
    invalid: 'This contains characters that cannot be used here. Please enter a web address or a short sentence.',
    previewLabel: 'How the example works',
    railLabel: 'Progress of the example',
    runningHeading: 'The example is running',
    steps: {
      read: 'Read',
      measure: 'Measure',
      findings: 'Findings',
      assistant: 'Assistant',
    },
    stepDone: 'done',
    status: {
      idle: 'ready',
      starting: 'starting the example',
      step: (position, total, name) => `Step ${position} of ${total}: ${name}`,
      done: 'finished',
    },
    skip: 'Skip',
    badge: 'Example',
    resultHeading: 'What your result could look like',
    note: 'This is an example with fixed values. Whatever you type is not fetched and stays in your browser.',
    restart: 'Start again',
  },
  stage: {
    log: {
      read: site => `reading ${site}`,
      pages: '12 pages read',
      services: 'services: bathrooms, heating, emergencies',
      area: 'service area: Siegburg, Troisdorf, Hennef',
      measure: 'measuring speed and search visibility',
      values: scores => `phone ${scores.mobile}, desktop ${scores.desktop}, Google ${scores.google}`,
      findings: 'looking for where enquiries get lost',
      found: '4 spots found',
      assistant: 'setting up the assistant',
      ready: 'ready',
    },
    servicesLabel: 'Services',
    areaLabel: 'Service area',
    services: ['Bathrooms', 'Heating', 'Emergencies'],
    area: ['Siegburg', 'Troisdorf', 'Hennef'],
    gauges: {
      mobile: 'Speed on phones',
      desktop: 'Speed on desktop',
      google: 'Visibility on Google',
    },
    verdicts: { good: 'good', fair: 'room to improve', weak: 'weak' },
    findings: ['Speed', 'Google', 'Enquiries', 'Contact'],
    assistantBusy: 'Setting up the assistant',
    assistantReady: 'Assistant ready',
  },
};
