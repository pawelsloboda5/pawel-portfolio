export interface WorkItem {
  title: string;
  text: string;
}

export interface Experience {
  /** Used for anchors and keys. */
  id: string;
  company: string;
  title: string;
  /** For example "March 2025 - June 2025". */
  duration: string;
  /** Left out where sources disagree. */
  location?: string;
  description: string[];
  /** Named pieces of work at this job, each with its own paragraph. */
  work?: WorkItem[];
  url?: string;
}

export type ExperienceList = Experience[];
