# Edge Functions

## openai-completion

Accepts `prompt` (required) and optional image input (`imageUri` or `imageBase64`), calls OpenAI (GPT-4o with vision when an image is present), and returns a solution in the format expected by the app.

### Request body

- **prompt** (string, required): Text description of the home repair problem.
- **imageUri** (string, optional): Public URL of an image (e.g. Supabase Storage). Only `http://` and `https://` URLs are fetched; local URIs are ignored.
- **imageBase64** (string, optional): Base64-encoded image data. Used when the app sends a photo taken on device.

### Deploy

1. Install Supabase CLI and link your project (if not already).
2. Set the OpenAI API key secret:
   ```bash
   supabase secrets set OPENAI_API_KEY=your_openai_api_key
   ```
3. Deploy the function:
   ```bash
   supabase functions deploy openai-completion
   ```

### Local development

```bash
supabase functions serve openai-completion
```

Set `OPENAI_API_KEY` in `.env.local` or via `supabase secrets set` for local serve.

### Troubleshooting "Edge Function returned a non-2xx status code"

1. **Deploy the function** – If you haven’t deployed yet: `supabase functions deploy openai-completion`
2. **Set the OpenAI API key** – In Supabase: Project Settings → Edge Functions → Secrets, add `OPENAI_API_KEY`. Or: `supabase secrets set OPENAI_API_KEY=sk-your-key`
3. **Same project** – Ensure the app’s `EXPO_PUBLIC_SUPABASE_URL` points to the project where the function is deployed.
4. **Logs** – Edge Functions → openai-completion → Logs in the dashboard for 500/502 or "OPENAI_API_KEY not configured".
