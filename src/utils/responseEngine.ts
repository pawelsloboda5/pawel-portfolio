/**
 * Picks a written answer for a question by matching keywords. The assistant uses it when
 * the model can't be reached or a limit has been hit, and for the answers shown with
 * script off.
 */

import type { KeywordPattern } from '../types/chatbot';
import { keywordPatterns, chatbotConfig } from '../data/chatbotData';

export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function score(message: string, pattern: KeywordPattern): number {
  const normalized = normalizeText(message);
  const words = normalized.split(' ');
  let total = 0;
  for (const keyword of pattern.keywords) {
    const wanted = normalizeText(keyword);
    if (words.includes(wanted)) total += 10;
    // Short keywords must match a whole word, or "hi" matches "this".
    else if (wanted.length > 3 && normalized.includes(wanted)) total += 5;
  }
  return total * pattern.priority;
}

export function generateResponse(message: string): string {
  let best: KeywordPattern | undefined;
  let bestScore = 0;
  for (const pattern of keywordPatterns) {
    const s = score(message, pattern);
    if (s > bestScore) {
      best = pattern;
      bestScore = s;
    }
  }
  best ??= keywordPatterns.find((pattern) => pattern.keywords.length === 0);
  if (!best) return 'I don’t have an answer for that.';

  const response = typeof best.response === 'function' ? best.response(message) : best.response;
  const max = chatbotConfig.maxBotMessageLength;
  return response.length <= max ? response : `${response.slice(0, max - 3)}...`;
}
