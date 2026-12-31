/**
 * Screenshots, by the work they belong to. Captions say what is shown and add a date
 * only where one is known. Alt text comes from featuredProjects.ts.
 */

import type { ImageMetadata } from 'astro';
import { featuredProjects } from './featuredProjects';
import kinetomoEditor from '../assets/shots/kinetomo-editor.webp';
import kinetomoTimeline from '../assets/shots/kinetomo-timeline.webp';
import secusparkInventory from '../assets/shots/secuspark-inventory.webp';
import fieldliaisonHome from '../assets/shots/fieldliaison-home.webp';
import cprmetroCard from '../assets/shots/cprmetro-card.webp';

export interface ShotData {
  src: ImageMetadata;
  alt: string;
  caption: string;
  /** A closer crop for phones, where a full desktop screenshot can't be read. */
  phone?: { src: ImageMetadata; alt: string };
}

const alt = (id: string) => featuredProjects.find((p) => p.id === id)?.imageAlt ?? '';

export const shots: Record<string, ShotData> = {
  kinetomo: {
    src: kinetomoEditor,
    alt: alt('kinetomo'),
    caption: 'The editor in September 2026, with test footage loaded.',
    phone: {
      src: kinetomoTimeline,
      alt: 'A close view of the Kinetomo timeline with three clips on one video track.'
    }
  },
  secuspark: {
    src: secusparkInventory,
    alt: alt('secuspark'),
    caption: 'The inventory screen.'
  },
  fieldliaison: {
    src: fieldliaisonHome,
    alt: alt('fieldliaison'),
    caption: 'The FieldLiaison home page.'
  },
  'cpr-metro': {
    src: cprmetroCard,
    alt: alt('cpr-metro'),
    caption: 'Part of the CPR Metro home page.'
  }
};
