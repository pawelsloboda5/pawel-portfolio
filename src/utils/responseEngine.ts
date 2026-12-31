/**
 * Response Engine
 * Keyword matching and response generation for chatbot
 */

import type { KeywordPattern } from '../types/chatbot';
import { keywordPatterns, chatbotConfig } from '../data/chatbotData';
import { normalizeText, truncateMessage } from './chatbotHelpers';

/**
 * Match score for a keyword pattern
 */
interface PatternMatch {
  pattern: KeywordPattern;
  score: number;
  matchedKeywords: string[];
}

/**
 * Calculate match score for a pattern against user message
 */
function calculateMatchScore(userMessage: string, pattern: KeywordPattern): PatternMatch {
  const normalizedMessage = normalizeText(userMessage);
  const words = normalizedMessage.split(' ');
  const matchedKeywords: string[] = [];
  let score = 0;
  
  // Check each keyword in the pattern
  for (const keyword of pattern.keywords) {
    const normalizedKeyword = normalizeText(keyword);
    
    // Exact word match (highest score)
    if (words.includes(normalizedKeyword)) {
      score += 10;
      matchedKeywords.push(keyword);
    }
    // Phrase or partial match. Short keywords must match a whole word, or "hi" matches "this".
    else if (normalizedKeyword.length > 3 && normalizedMessage.includes(normalizedKeyword)) {
      score += 5;
      matchedKeywords.push(keyword);
    }
  }
  
  // Apply priority multiplier
  score *= pattern.priority;
  
  return {
    pattern,
    score,
    matchedKeywords
  };
}

/**
 * Find best matching pattern for user message
 */
function findBestMatch(userMessage: string): PatternMatch | null {
  const matches: PatternMatch[] = [];
  
  // Calculate scores for all patterns
  for (const pattern of keywordPatterns) {
    const match = calculateMatchScore(userMessage, pattern);
    if (match.score > 0 || pattern.keywords.length === 0) {
      // Include patterns with matches or fallback pattern (empty keywords)
      matches.push(match);
    }
  }
  
  // Sort by score (highest first)
  matches.sort((a, b) => b.score - a.score);
  
  // Return best match, or fallback if no matches
  return matches.length > 0 ? matches[0] : null;
}

/**
 * Generate response for user message
 */
export function generateResponse(userMessage: string): string {
  // Find best matching pattern
  const match = findBestMatch(userMessage);
  
  if (!match) {
    // This should never happen due to fallback pattern, but just in case
    return "I'm having trouble understanding that. Can you try rephrasing your question?";
  }
  
  // Get response from pattern
  let response: string;
  if (typeof match.pattern.response === 'function') {
    response = match.pattern.response(userMessage);
  } else {
    response = match.pattern.response;
  }
  
  // Truncate if too long
  response = truncateMessage(response, chatbotConfig.maxBotMessageLength);
  
  return response;
}
