/**
 * Words about Pawel himself. The hero, the About section, the page metadata
 * and the chatbot all read from here, so they can't disagree.
 */

export const profile = {
  name: 'Pawel Sloboda',
  role: 'Senior AI Systems Engineer',
  pageTitle: 'Pawel Sloboda | AI systems engineer',
  metaDescription:
    'I build AI systems and developer tools, then measure whether they work. Senior AI Systems Engineer at ChainIT, and maker of SecuSpark, Kinetomo and agentic-swarm.',
  portraitAlt:
    'Pawel Sloboda in a black T-shirt, in front of a dark teal backdrop.',

  hero: {
    tagline: 'I build AI systems, then I measure whether they work.',
    intro: 'I’m a Senior AI Systems Engineer at ChainIT. Where a project went wrong, you can turn it over.'
  },

  bio: [
    'I write software by directing AI coding agents, mostly Claude Code, Codex and Cursor, and I do it at high volume. The agents are fast, and they sound sure of themselves when they’re wrong. So I set the design and the rules, build the checks, and review what comes back.',
    'My own results get the same treatment. In January 2026 a 21,289% trading return turned out to be a bad data file. In December 2026 my video editor lost its first test to plain Claude, which finished three videos out of three. Mine finished none.',
    'I started in Scratch and Stencyl, then moved to HTML5 and JavaScript. As a young teenager I published browser games on Kongregate, where they were played tens of thousands of times. I came back to coding in 2022.',
    'I speak English and Polish. I’m a US citizen, and I previously held a DoD Public Trust determination (not active). I also hold two Microsoft certifications, AZ-900 and AI-900.'
  ],

  skillsIntro: 'Tools behind the work on this page:',
  skills: [
    'TypeScript and React',
    'Next.js and Astro',
    'Python and FastAPI',
    'PostgreSQL and Supabase',
    'OpenAI and Claude',
    'Tool servers for AI agents (MCP)',
    'Cloudflare Workers',
    'Playwright tests and TLA+ models'
  ],

  contact:
    'Ask me about anything on this page, or send me a problem you’re stuck on. Email is the best way to reach me.'
} as const;
