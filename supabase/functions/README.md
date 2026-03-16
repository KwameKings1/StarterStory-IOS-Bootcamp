# MyHomey Edge Functions

## openai-completion

This function powers the app’s home-repair solution flow. It includes **second-layer scope validation**: if the user’s prompt is clearly not about home repair (e.g. math, trivia), it returns `{ out_of_scope: true, message: "..." }` so the app can show a friendly message instead of a solution.

### Scope check (second-layer validation)

- **Shared module:** `_shared/scopeCheck.ts` — `isPromptOutOfScope(prompt)` and `OUT_OF_SCOPE_MESSAGE`.
- **In `openai-completion/index.ts`:** After parsing the request body, the function checks the text prompt (photo-only submissions are not checked). If off-topic, it responds with `out_of_scope` and does not call OpenAI.

### If you already have an openai-completion function

To add only the scope check to your existing function:

1. Copy `_shared/scopeCheck.ts` into your Supabase project’s `supabase/functions/_shared/scopeCheck.ts`.
2. In your function, after you parse the request body and have `prompt`:
   - Import: `import { isPromptOutOfScope, OUT_OF_SCOPE_MESSAGE } from "../_shared/scopeCheck.ts";`
   - Add this block (use the same `PHOTO_ONLY_PROMPT` constant if your app sends it for photo-only):

   ```ts
   const PHOTO_ONLY_PROMPT = "I have a home repair problem (see attached photo).";
   if (prompt !== PHOTO_ONLY_PROMPT && isPromptOutOfScope(prompt)) {
     return new Response(
       JSON.stringify({ out_of_scope: true, message: OUT_OF_SCOPE_MESSAGE }),
       { status: 200, headers: { "Content-Type": "application/json" } }
     );
   }
   ```

3. Deploy: `supabase functions deploy openai-completion`.

### Deploying this function as-is

From the project root (where `supabase` folder lives):

```bash
supabase functions deploy openai-completion
supabase secrets set OPENAI_API_KEY=your-openai-key
```

Ensure your app’s env has `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` set.
