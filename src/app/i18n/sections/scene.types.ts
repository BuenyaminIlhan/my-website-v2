/** The three trades of the scene, as the switch "Ihr Betrieb" offers them. */
export const SCENE_TRADES = ['handwerk', 'buero', 'lager'] as const;
export type SceneTrade = (typeof SCENE_TRADES)[number];

/** The drawn icon of a source on the table. */
export type SceneIcon = 'note' | 'notebook' | 'whatsapp' | 'phone' | 'mail' | 'sheet' | 'calendar';

/** The seven places where information lies around: always in this order. */
export const SCENE_ICONS = ['note', 'notebook', 'whatsapp', 'phone', 'mail', 'sheet', 'calendar'] as const satisfies readonly SceneIcon[];

/** One piece lying around: where it came from and what it says. */
export interface SceneSource {
  /** Small label, e.g. "Zettel". */
  label: string;
  text: string;
}

/** One line of the case card: what it names and what it says. */
export interface SceneField {
  name: string;
  value: string;
}

/** Everything one trade shows. All names are invented, none is a real business. */
export interface SceneTradeText {
  /** Label of the button in the trade switch. */
  label: string;
  /** Exactly seven, in the order of SCENE_ICONS. */
  sources: readonly SceneSource[];
  /** Indexes of the three sources that belong to the same case (step 2). */
  found: readonly [number, number, number];
  card: {
    title: string;
    /** The lines that are complete. */
    fields: readonly SceneField[];
    /** The one line that is yellow: something to check. */
    check: SceneField;
  };
  /** What both screens show about the case, in one line. */
  status: string;
  /** The count of the result, e.g. "4 Vorgänge, 0 Zettel". */
  counter: string;
}

/** Texts of the scene "from paper chaos to one place" (concept of 2026-12-19, section 9). */
export interface SceneText {
  eyebrow: string;
  heading: string;
  lead: string;
  /** One sentence under the scene that names the technology behind it. */
  technology: string;
  /** Name of the group of five steps. */
  stepsLabel: string;
  /** Exactly five, one per step. */
  steps: readonly string[];
  stageLabel: string;
  tradeLabel: string;
  controls: { prev: string; play: string; pause: string; next: string; step: string };
  /** Label of the yellow line on the card. */
  checkLabel: string;
  office: string;
  team: string;
  /** Button in the result. */
  button: string;
  /** The last card of a video: one sentence. */
  endSentence: string;
  trades: Record<SceneTrade, SceneTradeText>;
}
