import type { GaugeVerdicts } from '../../shared/ring-gauge/ring-gauge';
import type { CheckScoreId } from '../../site-check/check-example';

/** One finding card: the topic next to its number, what was noticed, one tip. */
export interface CheckFindingText {
  topic: string;
  finding: string;
  tip: string;
}

/**
 * Texts of the check console's result: the note, the three gauges and the findings.
 * Both languages share this shape. Every sentence speaks about the fixed example
 * (a plumbing and heating firm), never about the visitor's own site.
 */
export interface CheckResultText {
  /** Says that the values belong to an example firm. */
  note: string;
  /** Accessible name of the group of three gauges. */
  gaugesLabel: string;
  /** Label per gauge; the value comes from CHECK_EXAMPLE_SCORES. */
  scores: Readonly<Record<CheckScoreId, string>>;
  verdicts: GaugeVerdicts;
  /** Put after the value in the spoken reading, for example " of 100". */
  valueSuffix: string;
  findingsHeading: string;
  /** Accessible name of the list of findings. */
  findingsLabel: string;
  /** Bold lead-in of each tip. */
  tipLead: string;
  findings: readonly CheckFindingText[];
}

export const checkResultEn: CheckResultText = {
  note: 'An example for a plumbing and heating firm.',
  gaugesLabel: 'Scores of the example',
  scores: {
    mobile: 'Speed on phones',
    desktop: 'Speed on computers',
    google: 'How easily Google finds it',
  },
  verdicts: { good: 'good', fair: 'room to improve', weak: 'weak' },
  valueSuffix: ' out of 100',
  findingsHeading: 'What stood out',
  findingsLabel: 'Findings of the example',
  tipLead: 'What helps:',
  findings: [
    {
      topic: 'Speed',
      finding: 'On a phone, the home page takes a good six seconds to load. Many visitors have already left by then.',
      tip: 'Make the large banner picture smaller. That alone saves about two seconds.',
    },
    {
      topic: 'Google',
      finding:
        'Five pages have no short description for Google. Google then decides for itself what appears in the search results.',
      tip: 'Write two sentences per page: what you offer and where.',
    },
    {
      topic: 'Enquiries',
      finding: 'The contact form does not ask for photos or measurements.',
      tip: 'Add two fields. Then you no longer have to ask again before you can quote.',
    },
    {
      topic: 'Availability',
      finding: 'Anyone who writes in the evening instead of phoning gets no reply until the next morning.',
      tip: 'An assistant that answers straight away and takes down the whole enquiry.',
    },
  ],
};
