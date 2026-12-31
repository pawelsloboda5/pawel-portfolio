/**
 * The questions in the hero. A visitor guesses each result before seeing it.
 * The order matters: the page opens with the first one, and with script off its answer
 * is the first thing under the headline. Every entry says where its number comes from,
 * when it was measured and what the test did not cover.
 */

import type { Call } from '../types/work';

export const calls: Call[] = [
  {
    id: 'agentic-swarm',
    project: 'agentic-swarm',
    href: '/work/agentic-swarm',
    question:
      'In June 2026 four AI models wrote programs that run many agents at once. One scored 20% for safety. What did it score with my plugin, agentic-swarm?',
    max: 100,
    start: 50,
    real: 77,
    unit: '%',
    head: '77%, up from 20%.',
    body: 'The other three went from 30 to 94, 22 to 92 and 19 to 89. A Claude model graded the written programs. No live runs were tested.',
    source: 'Four OpenAI models wrote scripts with and without the plugin, and a Claude model graded how safe each script was.',
    date: 'June 2026',
    limits: 'A model graded written programs. No live runs were tested.'
  },
  {
    id: 'kinetomo',
    project: 'Kinetomo',
    href: '/work/kinetomo',
    question:
      'December 2026, first scoreboard. Plain Claude finished 3 of 3 videos. How many did Kinetomo, the video editor I built, finish?',
    max: 3,
    start: 2,
    real: 0,
    unit: '',
    head: 'None.',
    body: 'I re-ordered the plan around finishing a video. Two days later it could finish one.',
    source: 'The first scoreboard, on which plain Claude finished 3 of 3 videos.',
    date: 'December 2026',
    limits: 'One scoreboard of three videos.'
  },
  {
    id: 'cybercane',
    project: 'CyberCane',
    href: '/#more',
    question:
      'In September 2025 my hackathon team built a phishing filter in 22 hours. We saved one test of its rules, on 1,565 phishing emails. How many did they catch?',
    max: 1565,
    start: 780,
    real: 1,
    unit: '',
    head: 'They caught 1.',
    body: 'They marked 71 more for review and passed the rest. The test covered only the fixed rules. We never scored the AI step.',
    source: 'The one saved evaluation of the filter’s fixed rules.',
    date: 'September 2025',
    limits: 'Only the fixed rules were tested. The AI step was never scored.'
  }
];
