/**
 * Second-layer validation: only reject clearly off-topic prompts (math, English trivia).
 * Questions in any language about home repair are allowed so all users can use the app.
 */

const OFF_TOPIC_PATTERNS: RegExp[] = [
  /\d+\s*[\+\-\*\/x×]\s*\d+/,
  /\bcalculate\b/i,
  /\bsolve\s+(for|equation)\b/i,
  /\bcapital\s+of\b/i,
  /\bwho\s+is\b/i,
  /\bdefine\s+/i,
  /\bpopulation\s+of\b/i,
  /\bhow\s+many\s+countries\b/i,
  /\bwho\s+wrote\b/i,
  /\bwhat\s+is\s+the\s+meaning\s+of\b/i,
  /\bconvert\s+\d+\s*(to|into)/i,
  /\b(\d+)\s*[+\-*\/]\s*(\d+)\s*=/i,
];

export const OUT_OF_SCOPE_MESSAGE =
  "This question isn't about home repair. MyHomey only helps with do-it-yourself (DIY) problems around the house (e.g. leaks, squeaky doors, broken fixtures, painting, simple repairs).";

/**
 * Returns true only when the prompt is clearly off-topic (math, trivia). All other prompts,
 * including home repair questions in any language, are allowed.
 */
export function isPromptOutOfScope(prompt: string): boolean {
  const trimmed = prompt.trim();
  if (trimmed.length < 3) return true;
  return OFF_TOPIC_PATTERNS.some((re) => re.test(prompt));
}
