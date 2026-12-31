export interface QuickAction {
  id: string;
  /** Short name for the question. */
  label: string;
  /** The question sent when the button is pressed. */
  prompt: string;
}

export interface KeywordPattern {
  keywords: string[];
  /** Higher wins when two patterns match. */
  priority: number;
  response: string | ((userMessage: string) => string);
}

export interface ChatbotConfig {
  maxUserMessageLength: number;
  maxBotMessageLength: number;
  welcomeMessage: string;
}
