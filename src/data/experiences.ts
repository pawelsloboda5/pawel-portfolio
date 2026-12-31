/**
 * Work history, newest first.
 * Each number keeps its date, and a count of users is only given where one was measured.
 */

import type { Experience } from '../types/experience';
import { companyLinks } from './links';

export const experiences: Experience[] = [
  {
    id: 'chainit',
    company: 'ChainIT',
    title: 'Senior AI Systems Engineer',
    duration: 'April 2026 - Present',
    location: 'Remote',
    url: companyLinks.chainit,
    description: [
      'I build and run AI systems and developer tools for a company that works on identity, age verification and digital agreements.',
      'Two of those tools are public: servers that a customer’s AI coding agent can connect to without a login. They’re described under “What I’ve built”.'
    ],
    work: [
      {
        title: 'The tool gateway',
        text: 'I designed and built a gateway that lets AI coding agents search the company’s code, tickets and documents through one address, with sign-in, permissions, rate limits and an audit log. It can only read. In late September 2026, 28 outside developers made 4,616 calls through it in nine working days, and 82% were answered.'
      },
      {
        title: 'Permissions for AI agents',
        text: 'An AI agent will call any tool it can name, so hiding a tool isn’t a permission. I built checks that run when the call is made. New data sources stay hidden until someone approves them.'
      },
      {
        title: 'The code map',
        text: 'I built a service that reads 23 repositories into a map of what calls what, so an agent can look up who uses a function before changing it. Every answer names the commit it came from. It was slow and incomplete in late September 2026: it answered 49% of 294 calls.'
      },
      {
        title: 'Document search',
        text: 'I built search over six company sources for AI assistants, with a citation and a date on every result. The old test sets always scored 100%, so they couldn’t catch anything. I replaced them with 200 real questions from developers.'
      },
      {
        title: 'The company assistant',
        text: 'I was the main builder of a chat assistant that answers staff questions from the company’s own sources. Its links can only come from search results, so it can’t cite a page that doesn’t exist. Few people used it: one to eight a week from mid-July to late September 2026.'
      },
      {
        title: 'State company registers',
        text: 'I designed and mainly built a service that keeps its own copies of nine states’ company registers and answers whether a business is registered and active, with a source for every field. When the data is old or a word is unfamiliar, it says “unknown”. A teammate added the status tables for several states. Real customer sign-ups don’t use it yet (December 2026).'
      },
      {
        title: 'The internal home page',
        text: 'I designed and built the start page for the company’s internal tools. One search box finds tools, meeting notes, specs, people and documents, and it says when a source didn’t answer.'
      }
    ]
  },
  {
    id: 'freemanfiling',
    company: 'FreemanFiling',
    title: 'Lead Developer (contract)',
    duration: 'December 2025 - March 2026',
    location: 'Remote',
    description: [
      'I led development of a product that asks Medicaid questions in plain language, reads uploaded documents and saves progress at every step. A browser agent then fills in the state’s own website. In the California version it stops at review and signature, so a person sends the application. I wrote 96% of the commits in the product repository. A second developer wrote the rest.'
    ]
  },
  {
    id: 'social-impact-enterprises',
    company: 'Social Impact Enterprises',
    title: 'Full-Stack Engineer (contract)',
    duration: 'Until November 2025',
    description: [
      'I built a public website, and its AI assistant, for people looking for free and low-cost health care around Washington, DC. You could ask for a free dental cleaning that doesn’t require a Social Security number and get real clinics, sorted by distance and eligibility. A colleague designed some of the pages. The company has since closed the site.'
    ]
  },
  {
    id: 'national-defense-university',
    company: 'National Defense University',
    title: 'Software Engineer (contract)',
    duration: 'March 2025 - June 2025',
    description: [
      'A short contract at a university run by the Department of Defense. I led the move of 80 lab laptops from Windows 7 to Windows 11 and scripted their set-up.'
    ]
  }
];
