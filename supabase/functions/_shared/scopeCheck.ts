/**
 * Second-layer validation: detect if the user's prompt is about home repair/DIY.
 * If not (e.g. math, trivia), the edge function can return out_of_scope so the app shows a friendly message.
 * Keep in sync with app/(tabs)/index.tsx client-side check.
 */

const HOME_REPAIR_KEYWORDS = [
  "fix", "repair", "leak", "leaky", "broken", "door", "window", "pipe", "paint", "wall", "ceiling", "floor",
  "light", "faucet", "toilet", "sink", "drain", "clog", "heating", "cooling", "filter", "lock", "hinge",
  "squeak", "roof", "gutter", "fence", "appliance", "cabinet", "tile", "grout", "crack", "hole", "squeaky",
  "dripping", "loose", "stuck", "wire", "fuse", "bulb", "switch", "outlet", "plug", "home", "house", "room",
  "basement", "attic", "garage", "patio", "deck", "furnace", "ac", "hvac", "water heater", "drywall", "insulation",
];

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
 * Returns true if the prompt is clearly not about home repair (e.g. math, trivia).
 * Photo-only submissions use a fixed prompt and should be allowed through (not checked here).
 */
export function isPromptOutOfScope(prompt: string): boolean {
  const trimmed = prompt.trim();
  if (trimmed.length < 3) return true;
  const lower = trimmed.toLowerCase();
  const hasRepairKeyword = HOME_REPAIR_KEYWORDS.some((k) => lower.includes(k));
  if (hasRepairKeyword) return false;
  return OFF_TOPIC_PATTERNS.some((re) => re.test(prompt));
}
