/**
 * Chatbot content for the local fallback, used when the API route is down or
 * has no key. Answers are built from the same data files as the page: don't
 * type facts in here.
 */

import type { QuickAction, KeywordPattern, ChatbotConfig } from '../types/chatbot';
import { experiences } from './experiences';
import { featuredProjects } from './featuredProjects';
import { otherProjects } from './otherProjects';
import { profile } from './profile';
import { socialLinks } from './links';

const email = socialLinks.email.replace('mailto:', '');

export const quickActions: QuickAction[] = [
  { id: 'view-projects', label: 'Projects', prompt: 'What have you built?' },
  { id: 'wrong-results', label: 'A wrong result', prompt: 'Tell me about a result that turned out to be wrong' },
  { id: 'ask-experience', label: 'Work history', prompt: 'Where have you worked?' },
  { id: 'contact-info', label: 'Contact', prompt: 'How can I contact you?' }
];

/** Search words for each project beyond its own title. */
const projectKeywords: Record<string, string[]> = {
  secuspark: ['security+', 'comptia', 'certification', 'exam', 'study', 'flashcards'],
  kinetomo: ['video', 'editor', 'timeline', 'captions'],
  'agentic-swarm': ['swarm', 'claude code', 'plugin', 'subagents'],
  'chainit-tool-servers': ['mcp', 'pactvera', 'sdk', 'tool server'],
  fieldliaison: ['field liaison', 'crm', 'liaison'],
  'cpr-metro': ['cpr', 'first aid', 'training company'],
  'back-tester': ['trading', 'futures', 'oil', 'backtest'],
  apicus: ['automation', 'zapier', 'n8n'],
  'usid-laws': ['age verification', 'laws'],
  cybercane: ['hackathon', 'phishing'],
  'npi-lookup-mcp': ['npi', 'provider'],
  'healthcare-cost-navigator': ['hospital', 'medicare', 'healthcare'],
  fats: ['applicant', 'job search'],
  'founder-dashboard': ['dashboard', 'telemetry'],
  'ffmpeg-fork': ['ffmpeg'],
  'calworks-analysis': ['calworks', 'census'],
  'pricing-extraction': ['pricing']
};

/** The page is written in the first person and the assistant isn't Pawel, so it quotes. */
const quote = (text: string) => `In Pawel’s words: “${text}”`;

const answerFor = (title: string, body: string, ...links: (string | undefined)[]) =>
  [`${title}. ${quote(body)}`, ...links.filter(Boolean)].join('\n\n');

const projectPatterns: KeywordPattern[] = [
  ...featuredProjects.map((p) => ({
    keywords: [p.title, ...(projectKeywords[p.id] ?? [])],
    priority: 12,
    response: answerFor(p.title, p.mobileDescription ?? p.description, p.liveUrl, p.githubUrl)
  })),
  ...otherProjects.map((p) => ({
    keywords: [p.title, ...(projectKeywords[p.id] ?? [])],
    priority: 12,
    response: answerFor(p.title, p.description, p.externalUrl, p.githubUrl)
  }))
];

const jobPatterns: KeywordPattern[] = experiences.map((job) => ({
  keywords: [job.company, ...(job.company.includes('Defense') ? ['ndu', 'defense', 'dod'] : [])],
  priority: 11,
  response: answerFor(`${job.title} at ${job.company}, ${job.duration}`, job.description.join(' '), job.url)
}));

export const keywordPatterns: KeywordPattern[] = [
  ...projectPatterns,
  ...jobPatterns,
  {
    keywords: ['wrong', 'mistake', 'failed', 'failure', 'honest', 'measure'],
    priority: 11,
    response: `${quote(profile.bio[1])} The back-tester entry on this page has more on the first one.`
  },
  {
    keywords: ['project', 'projects', 'built', 'build', 'portfolio', 'made'],
    priority: 10,
    response: `The main ones:\n\n${featuredProjects.map((p) => `${p.title}: ${p.tagline}`).join('\n')}\n\nThere are ${otherProjects.length} smaller ones too. Which one do you want to know about?`
  },
  {
    keywords: ['experience', 'worked', 'job', 'jobs', 'career', 'company'],
    priority: 10,
    response: `${experiences.map((job) => `${job.title}, ${job.company} (${job.duration})`).join('\n')}\n\nWhich one do you want to know about?`
  },
  {
    keywords: ['skills', 'stack', 'technologies', 'languages', 'tools'],
    priority: 10,
    response: `${profile.skillsIntro} ${profile.skills.join(', ')}.`
  },
  {
    keywords: ['agents', 'claude', 'codex', 'cursor'],
    priority: 9,
    response: quote(profile.bio[0])
  },
  {
    keywords: ['about', 'background', 'games', 'kongregate', 'scratch'],
    priority: 9,
    response: quote(profile.bio[2])
  },
  {
    keywords: ['polish', 'citizen', 'clearance', 'certifications', 'certified', 'azure'],
    priority: 9,
    response: quote(profile.bio[3])
  },
  {
    keywords: ['contact', 'email', 'hire', 'reach', 'linkedin', 'github'],
    priority: 10,
    response: `Email is the best way to reach Pawel: ${email}\n\nLinkedIn: ${socialLinks.linkedin}\n\nGitHub: ${socialLinks.github}`
  },
  {
    keywords: ['resume', 'cv'],
    priority: 10,
    response: `Pawel’s resume is at https://pawelbuilds.com/resume. You can print it or save it as a PDF from there. For anything it doesn’t cover, email him: ${email}`
  },
  {
    keywords: ['hello', 'hi', 'hey'],
    priority: 5,
    response: 'Hello. Ask me about Pawel’s projects, his work history or how to reach him.'
  },
  {
    keywords: [],
    priority: 0,
    response: `I don’t have an answer for that. I know about Pawel’s projects and work history. For anything else, email him: ${email}`
  }
];

export const chatbotConfig: ChatbotConfig = {
  maxUserMessageLength: 500,
  maxBotMessageLength: 1000,
  welcomeMessage:
    'I’m an AI assistant, not Pawel. I answer from the notes behind this site: his projects, his work history and how to reach him.'
};
