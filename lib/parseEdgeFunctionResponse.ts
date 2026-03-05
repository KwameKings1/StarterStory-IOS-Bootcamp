export interface OpenAICompletionResponse {
  name_of_solution: string;
  step_by_step_instructions: string[];
  recommendations: string[];
}

/** Normalize various edge function response shapes to OpenAICompletionResponse. */
export function parseEdgeFunctionResponse(raw: unknown): OpenAICompletionResponse {
  const extract = (obj: unknown): OpenAICompletionResponse | null => {
    if (obj === null || typeof obj !== 'object') return null;
    const o = obj as Record<string, unknown>;
    const name = (o.name_of_solution ?? o.nameOfSolution ?? o.title) as string | undefined;
    const steps = (o.step_by_step_instructions ?? o.stepByStepInstructions ?? o.steps ?? o.facts) as string[] | undefined;
    const recs = (o.recommendations ?? o.furtherImpact) as string[] | string | undefined;
    if (name == null && !Array.isArray(steps) && recs == null) return null;
    return {
      name_of_solution: typeof name === 'string' ? name : '',
      step_by_step_instructions: Array.isArray(steps) ? steps : [],
      recommendations: Array.isArray(recs) ? recs : typeof recs === 'string' ? [recs] : [],
    };
  };

  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw) as unknown;
      const out = extract(parsed);
      if (out) return out;
      if (parsed && typeof parsed === 'object' && 'text' in parsed && typeof (parsed as Record<string, unknown>).text === 'string') {
        return parseEdgeFunctionResponse((parsed as Record<string, unknown>).text);
      }
    } catch {
      throw new Error('Could not parse solution');
    }
  }

  if (raw !== null && typeof raw === 'object') {
    const o = raw as Record<string, unknown>;
    if (typeof o.text === 'string') {
      try {
        const inner = JSON.parse(o.text) as unknown;
        const out = extract(inner);
        if (out) return out;
      } catch {
        // fall through
      }
    }
    const out = extract(o) ?? extract(o.data) ?? extract(o.result) ?? extract(o.body);
    if (out) return out;
  }

  throw new Error('Invalid response from server: unexpected format');
}
