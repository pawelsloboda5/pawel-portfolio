/**
 * Work history, newest first.
 * Client and employer detail stays out until the owner has cleared it.
 */

import type { Experience } from '../types/experience';
import { companyLinks } from './links';

export const experiences: Experience[] = [
  {
    company: 'ChainIT',
    title: 'Senior AI Systems Engineer',
    duration: 'April 2026 - Present',
    location: 'Remote',
    url: companyLinks.chainit,
    description: [
      'I build and run AI systems and developer tools for a company that works on identity, age verification and digital agreements.',
      'Two of those tools are public: servers that a customer’s AI coding agent can connect to without a login. They’re described under “What I’ve built”.'
    ]
  },
  {
    company: 'FreemanFiling',
    title: 'Lead Developer (contract)',
    duration: 'December 2025 - March 2026',
    location: 'Remote',
    description: [
      'Contract work for a client, together with other developers. The work belongs to the client, so the details stay off this page.'
    ]
  },
  {
    company: 'Social Impact Enterprises',
    title: 'Full-Stack Engineer',
    duration: 'Until November 2025',
    description: [
      'I worked on a public website that helped people look for free and low-cost health care around Washington, DC. The site is no longer online.'
    ]
  },
  {
    company: 'National Defense University',
    title: 'Software Engineer (contract)',
    duration: 'March 2025 - June 2025',
    description: [
      'A short software contract at a university run by the Department of Defense.'
    ]
  }
];
