export interface FeaturedProject {
  id: string;
  title: string;
  /** One line under the name. */
  tagline: string;
  description: string;
  /** A shorter description, also quoted by the assistant. */
  mobileDescription?: string;
  techStack: string[];
  /** Empty when there is no public page. */
  liveUrl: string;
  githubUrl?: string;
  /** What the project's screenshot shows. The picture itself is in src/data/shots.ts. */
  imageAlt?: string;
  /** Results and lessons. */
  outcomes?: string[];
  features?: string[];
}

export type FeaturedProjectsList = FeaturedProject[];
