/** Page metadata and structured data, built from the same data files as the pages. */

import { socialLinks } from '../data/links';
import { experiences } from '../data/experiences';
import { profile } from '../data/profile';
import { work } from '../data/work';
import type { WorkPage } from '../types/work';

export const siteConfig = {
  name: profile.name,
  title: profile.pageTitle,
  description: profile.metaDescription,
  imageAlt:
    'The sentence “I build AI systems, then I measure whether they work.” in large dark letters over rows of small grey squares, with “Pawel Sloboda” and “pawelbuilds.com” under them.',
  url: 'https://pawelbuilds.com',
  author: profile.name,
  email: socialLinks.email.replace('mailto:', '')
} as const;

export function generatePersonSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: siteConfig.name,
    jobTitle: profile.role,
    description: siteConfig.description,
    url: siteConfig.url,
    email: siteConfig.email,
    sameAs: [socialLinks.github, socialLinks.linkedin, socialLinks.x],
    worksFor: {
      '@type': 'Organization',
      name: experiences[0].company,
      ...(experiences[0].url && { url: experiences[0].url })
    },
    knowsAbout: [...profile.skills]
  };
}

export function generateWebsiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteConfig.title,
    description: siteConfig.description,
    url: siteConfig.url,
    author: { '@type': 'Person', name: siteConfig.name },
    inLanguage: 'en-US'
  };
}

export function generatePortfolioSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: `${siteConfig.name}: work`,
    description: siteConfig.description,
    url: siteConfig.url,
    author: { '@type': 'Person', name: siteConfig.name, jobTitle: profile.role },
    workExample: work
      .filter((item) => item.kind === 'project')
      .map((item) => ({
        '@type': 'CreativeWork',
        name: item.title,
        description: item.summary,
        url: `${siteConfig.url}/work/${item.slug}`
      }))
  };
}

export function generateWorkSchema(item: WorkPage) {
  return {
    '@context': 'https://schema.org',
    '@type': item.kind === 'job' ? 'WebPage' : 'CreativeWork',
    name: item.title,
    description: item.summary,
    url: `${siteConfig.url}/work/${item.slug}`,
    author: { '@type': 'Person', name: siteConfig.name, url: siteConfig.url }
  };
}
