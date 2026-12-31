/**
 * Smaller projects.
 */

import type { OtherProject } from '../types/otherProject';
import { projectLinks, repoLinks } from './links';

export const otherProjects: OtherProject[] = [
  {
    id: 'cackpot',
    title: 'Cackpot',
    description:
      'Cackpot is a street-heist game for Windows, in development. The server judges every shot, and police respond to what you do. I write the rules and make the design decisions. AI coding agents build it under tests I set.',
    techStack: [],
    category: 'Games'
  },
  {
    id: 'seekle',
    title: 'Seekle',
    description:
      'Seekle is a sales-lead tool. AI agents read public posts and listings for signs that a company is ready to buy, and your votes on a few leads steer the next search. I led development. Two other people also wrote code. Its site is live.',
    techStack: [],
    externalUrl: projectLinks.seekle,
    category: 'AI'
  },
  {
    id: 'missionindex',
    title: 'MissionIndex',
    description:
      'MissionIndex is a demo I built in four days in March 2026. You ask one question, and it decides whether the answer is in a table or a document, then replies with a citation. It runs on demo data.',
    techStack: [],
    category: 'AI'
  },
  {
    id: 'apicus',
    title: 'Apicus',
    description:
      'Shows an automation consultant what a workflow is worth. Draw it on a canvas, enter a few numbers, and get the return and a PDF report, with pricing models for Zapier, Make and n8n. Another contributor made two commits to the April 2025 version. The code is public.',
    techStack: ['Next.js 15', 'React Flow', 'Azure OpenAI', 'Cosmos DB'],
    githubUrl: repoLinks.apicus,
    category: 'Web apps'
  },
  {
    id: 'usid-laws',
    title: 'USIDLaws',
    description:
      'A public reference for US ID and age-verification law, state by state. I built the platform it runs on. A teammate at ChainIT designed how it looks, built the state pages and has led the site since late August 2026.',
    techStack: ['Next.js 16', 'Cloudflare Workers', 'D1', 'Drizzle'],
    externalUrl: projectLinks.usidLaws,
    category: 'Web apps'
  },
  {
    id: 'cybercane',
    title: 'CyberCane',
    description:
      'A phishing filter for health clinics, built in 22 hours at a September 2025 hackathon. I led the team of three. It checks each message against fixed rules, then shows the closest known attack beside its verdict. It’s a prototype.',
    techStack: ['Next.js', 'FastAPI', 'PostgreSQL', 'pgvector', 'OpenAI'],
    githubUrl: repoLinks.cyberCane,
    externalUrl: projectLinks.cyberCaneDemo,
    category: 'AI'
  },
  {
    id: 'npi-lookup-mcp',
    title: 'NPI Lookup',
    description:
      'A tool server that lets an AI agent look up and check US health providers in the federal registry. Written in July 2025, and my first public Model Context Protocol server. The code is public.',
    techStack: ['Python', 'Model Context Protocol', 'Pydantic', 'RapidFuzz'],
    githubUrl: repoLinks.npiLookup,
    category: 'AI'
  },
  {
    id: 'healthcare-cost-navigator',
    title: 'Healthcare Cost Navigator',
    description:
      'Ask in plain English what a procedure costs at US hospitals and get an answer from public Medicare data. The model’s SQL goes through a read-only safety check before it runs. The code is public.',
    techStack: ['Python', 'FastAPI', 'PostgreSQL', 'PostGIS', 'pgvector', 'SQLGlot'],
    githubUrl: repoLinks.healthcareCostNavigator,
    category: 'AI'
  },
  {
    id: 'fats',
    title: 'FATS',
    description:
      'An applicant tracking system for applicants: it ranks the jobs, not you. A Claude skill that scores postings against your profile and drafts a resume for the ones you pick. A script flags numbers, skills, schools and certificates that aren’t in your profile, so you can check them before saving. The code is public.',
    techStack: ['Python', 'Claude skill'],
    githubUrl: repoLinks.fats,
    category: 'Tools'
  },
  {
    id: 'founder-dashboard',
    title: 'Founder dashboard',
    description:
      'A private dashboard that reads seven sources of SecuSpark data (September 2026) and shows where they disagree. Every percentage carries its raw count. A source that fails shows as a red block, never as a zero.',
    techStack: ['TypeScript', 'Next.js', 'React', 'Vercel'],
    category: 'Tools'
  },
  {
    id: 'ffmpeg-fork',
    title: 'FFmpeg, a small fork',
    description:
      'Threads shared one flag in FFmpeg’s report writer, so log lines sometimes lost their prefix. My fork adds a lock, and a recipe that builds the Windows version twice and fails unless both copies are identical. The code is public.',
    techStack: ['C', 'Docker'],
    githubUrl: repoLinks.ffmpegFork,
    category: 'Tools'
  },
  {
    id: 'calworks-analysis',
    title: 'CalWORKs analysis',
    description:
      'Uses Census survey data on 167,262 California households to estimate who qualifies for the state’s cash aid (2024). The code is public.',
    techStack: ['Python', 'pandas', 'Census PUMS'],
    githubUrl: repoLinks.calworks,
    category: 'Data'
  },
  {
    id: 'pricing-extraction',
    title: 'SaaS pricing extraction',
    description:
      'Finds a product’s official pricing page and turns the plans, limits and usage prices into typed records. It flags hidden prices and repairs broken model output. Part of the work behind Apicus. The code is public.',
    techStack: ['Python', 'OpenAI'],
    githubUrl: repoLinks.pricingExtraction,
    category: 'Data'
  },
  {
    id: 'back-tester',
    title: 'Crude-oil back-tester',
    description:
      'A Python back-tester for micro crude-oil futures. It has stops, position sizing and loss limits you can switch on, and it writes an HTML report for each run. The code is public.',
    techStack: ['Python', 'pandas', 'Numba', 'Plotly', 'Databento'],
    githubUrl: repoLinks.backTester,
    category: 'Data'
  }
];
