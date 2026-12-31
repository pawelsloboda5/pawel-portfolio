/**
 * The questions in the hero. A visitor guesses each result before seeing it.
 * The order matters: the page opens with the first one, and with script off its answer
 * is the first thing under the headline. Every entry says where its number comes from
 * and when it was measured.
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
    body: 'The other three went from 30 to 94, 22 to 92 and 19 to 89. A Claude model graded the written programs.',
    source:
      'Four OpenAI models wrote scripts with and without the plugin, and a Claude model graded how safe each script was. The scripts were graded as written, not run.',
    date: 'June 2026'
  },
  {
    id: 'kinetomo',
    project: 'Kinetomo',
    href: '/work/kinetomo',
    question:
      'In a December 2026 test, plain Claude took 171 seconds to make a first cut of a talk. How long did Kinetomo, the video editor I built, take?',
    max: 171,
    start: 120,
    real: 49,
    unit: ' s',
    spoken: 'seconds',
    head: '49 seconds, against 171.',
    body: 'A small change afterwards took 15 seconds against 31. The test used one synthetic talk.',
    source: 'One synthetic talk, timed for Kinetomo and for plain Claude.',
    date: 'December 2026'
  },
  {
    id: 'cpr-metro',
    project: 'CPR Metro',
    href: '/work/cpr-metro',
    question:
      'In June 2026 the CPR Metro home page kept the browser busy for 430 milliseconds while it loaded. How long after I overhauled the site?',
    max: 430,
    start: 320,
    real: 190,
    unit: ' ms',
    spoken: 'milliseconds',
    head: '190 milliseconds, down from 430.',
    body: 'That is blocking time: how long a page is too busy to answer a tap while it loads.',
    source: 'The home page’s blocking time before and after the overhaul.',
    date: 'June 2026'
  }
];
