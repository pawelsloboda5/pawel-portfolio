/**
 * SEO Utilities
 * Helper functions and configurations for SEO optimization
 */

import { socialLinks } from '../data/links';
import { experiences } from '../data/experiences';
import { featuredProjects } from '../data/featuredProjects';
import { profile } from '../data/profile';

/**
 * Site Configuration
 */
export const siteConfig = {
  name: 'Pawel Sloboda',
  title: profile.pageTitle,
  description: profile.metaDescription,
  imageAlt: 'Logo: the letters PS between code brackets, in purple on black.',
  url: 'https://pawelbuilds.com',
  author: 'Pawel Sloboda',
  email: 'pawelsloboda5@gmail.com',
  keywords: [
    'Pawel Sloboda',
    'AI systems engineer',
    'Model Context Protocol',
    'AI coding agents',
    'SecuSpark',
    'Kinetomo',
    'agentic-swarm',
    'ChainIT'
  ],
  social: {
    github: socialLinks.github,
    linkedin: socialLinks.linkedin,
    email: socialLinks.email
  }
} as const;

/**
 * Generate JSON-LD structured data for Person/Profile
 */
export function generatePersonSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: siteConfig.name,
    jobTitle: profile.role,
    description: siteConfig.description,
    url: siteConfig.url,
    email: siteConfig.email,
    image: `${siteConfig.url}/my-picture.png`,
    sameAs: [
      socialLinks.github,
      socialLinks.linkedin
    ],
    worksFor: {
      '@type': 'Organization',
      name: experiences[0].company,
      ...(experiences[0].url && { url: experiences[0].url })
    },
    knowsAbout: [...profile.skills]
  };
}

/**
 * Generate JSON-LD structured data for Website
 */
export function generateWebsiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteConfig.title,
    description: siteConfig.description,
    url: siteConfig.url,
    author: {
      '@type': 'Person',
      name: siteConfig.name
    },
    inLanguage: 'en-US'
  };
}

/**
 * Generate JSON-LD structured data for Portfolio
 */
export function generatePortfolioSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: `${siteConfig.name} - Portfolio`,
    description: siteConfig.description,
    url: siteConfig.url,
    author: {
      '@type': 'Person',
      name: siteConfig.name,
      jobTitle: profile.role
    },
    workExample: featuredProjects.map(project => ({
      '@type': 'CreativeWork',
      name: project.title,
      description: project.tagline,
      ...((project.liveUrl || project.githubUrl) && { url: project.liveUrl || project.githubUrl }),
      ...(project.imageUrl && { image: `${siteConfig.url}${project.imageUrl}` })
    }))
  };
}

/**
 * Generate Open Graph meta tags
 */
export function generateOpenGraphTags(options: {
  title?: string;
  description?: string;
  image?: string;
  url?: string;
  type?: 'website' | 'article' | 'profile';
}) {
  return {
    'og:title': options.title || siteConfig.title,
    'og:description': options.description || siteConfig.description,
    'og:type': options.type || 'website',
    'og:url': options.url || siteConfig.url,
    'og:image': options.image || `${siteConfig.url}/portfolio-logo.png`,
    'og:image:alt': siteConfig.imageAlt,
    'og:site_name': siteConfig.name
  };
}

/**
 * Generate Twitter Card meta tags
 */
export function generateTwitterCardTags(options: {
  title?: string;
  description?: string;
  image?: string;
}) {
  return {
    'twitter:card': 'summary_large_image',
    'twitter:title': options.title || siteConfig.title,
    'twitter:description': options.description || siteConfig.description,
    'twitter:image': options.image || `${siteConfig.url}/portfolio-logo.png`,
    'twitter:image:alt': siteConfig.imageAlt
  };
}

/**
 * Generate canonical URL
 */
export function generateCanonicalUrl(path: string = ''): string {
  return `${siteConfig.url}${path}`;
}

/**
 * Generate meta keywords string
 */
export function generateKeywords(): string {
  return siteConfig.keywords.join(', ');
}
