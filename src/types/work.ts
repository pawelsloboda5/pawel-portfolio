/** A plate's two colours. `a` is the front's background and the back's text; `b` is the reverse. */
export interface Colours {
  a: `#${string}`;
  b: `#${string}`;
}

/** A number in display type, with the sentence that continues from it. */
export interface Figure {
  value: string;
  /** Reads on from the value, for example "to make a first cut." */
  label: string;
  /** When the number was true. It must also appear in the label. */
  date: string;
}

export interface BackSide {
  /** The figure the back corrects, shown struck out. */
  was?: { value: string; label: string };
  now: Figure;
  why: string[];
}

export interface Plate {
  id: string;
  /** The name in running text. */
  title: string;
  /** The name as set on the plate, one entry per line. */
  lines: string[];
  colours: Colours;
  state: string;
  say: string;
  figure?: Figure;
  back?: BackSide;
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

export interface WorkPage extends Plate {
  /** The page is /work/<slug>. */
  slug: string;
  kind: 'job' | 'project';
  /** How a sentence refers to it, when the title doesn't read well after “Read about”. */
  linkName?: string;
  /** One line for the page title and the share text. */
  summary: string;
  /** Heading of the evidence block. */
  question?: string;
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
