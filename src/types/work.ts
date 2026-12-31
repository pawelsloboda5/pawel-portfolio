/** A number in display type, with the sentence that continues from it. */
export interface Figure {
  value: string;
  /** Reads on from the value, for example "to make a first cut." */
  label: string;
  /** When the number was true. It must also appear in the label. */
  date: string;
}

export interface BarPairData {
  label: string;
  unit: string;
  mine: { name: string; value: number };
  other: { name: string; value: number };
  date: string;
  /** One line under the pair, for example who won. */
  note?: string;
}

export interface MeasuredPanel {
  tested: string;
  cantTell?: string;
  before?: string;
}

export type Evidence = 'work-items' | 'bars' | 'duel' | 'swarm' | 'months' | 'servers' | 'shot';

export interface WorkPage {
  id: string;
  /** The page is /work/<slug>. */
  slug: string;
  kind: 'job' | 'project';
  /** The name in running text. */
  title: string;
  /** How a sentence refers to it, when the title doesn't read well after “Read about”. */
  linkName?: string;
  /** The question the work answers. It is the page's heading and the row on the home page. */
  question: string;
  /** Built, live, or used by people, in words. */
  state: string;
  /** When the latest number on the page was true. Left out when the page has no number. */
  latest?: string;
  /** One line for the page title and the share text. */
  summary: string;
  say: string;
  figure?: Figure;
  /** Set when the figure turned out to be wrong. Pages show both numbers, never the first alone. */
  correction?: { was: { value: string; label: string }; now: Figure };
  description: string[];
  evidence: Evidence[];
  bars?: BarPairData[];
  /** Titled rows for the evidence block. */
  rows?: { title: string; text: string }[];
  /** Facts shown as a plain list on the page. */
  facts?: string[];
  wentWrong?: string[];
  measured?: MeasuredPanel;
  builtWith: string[];
  links: { label: string; href: string }[];
}

/** One question in the hero. A visitor guesses `real` before seeing it. */
export interface Call {
  id: string;
  /** The project the result belongs to, and where to read more. */
  project: string;
  href?: string;
  question: string;
  /** The slider runs from 0 to max. */
  max: number;
  /** Where the slider starts. */
  start: number;
  real: number;
  unit: '' | '%';
  /** The answer in one short sentence. */
  head: string;
  /** What it means. */
  body: string;
  /** Where the number comes from. */
  source: string;
  /** When it was measured. It must also appear in the question or the body. */
  date: string;
  /** What the test did not cover. */
  limits: string;
}
