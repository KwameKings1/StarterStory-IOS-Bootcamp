// Supabase Edge Function: openai-completion
// Accepts: { prompt: string, imageUri?: string, imageBase64?: string, homeProfile?: string }
// - prompt: required text description (or fallback when image is used)
// - imageUri: optional URL (http/https) to fetch image from (e.g. Supabase Storage public URL)
// - imageBase64: optional base64-encoded image data (preferred when app sends a local photo)
// - homeProfile: optional context about the user's home (e.g. place type, who they live with, priorities) to tailor solutions
// Returns: { name_of_solution, step_by_step_instructions, recommendations } for the app's parseEdgeFunctionResponse

const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY");
const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SYSTEM_PROMPT = `You are a helpful home repair assistant. Given a problem description (and optionally an image), respond with a JSON object only, no other text, with these exact keys:
- "name_of_solution": string (short title for the repair solution)
- "step_by_step_instructions": array of strings (clear steps to fix the problem)
- "recommendations": array of strings (tips or follow-up recommendations)

If an image is provided, use it to better understand the problem (e.g. type of fixture, damage, location) and tailor the solution.`;

function buildSystemPrompt(homeProfile?: string): string {
  if (!homeProfile || typeof homeProfile !== "string" || !homeProfile.trim()) {
    return SYSTEM_PROMPT;
  }
  return `${SYSTEM_PROMPT}

Important: The user has provided the following home context. Use it to tailor your solution when applicable:
"${homeProfile.trim()}"

Examples: If they live with Pets, prefer pet-safe or pet-friendly products and warn about pet hazards. If they live with Kids or Elderly adults, mention child- or senior-safe practices. If they prioritize "Save money", suggest budget options; if "Long-term durability", emphasize quality and longevity; if "Quickest fix", give the fastest approach.`;
}

type RequestBody = {
  prompt?: string;
  imageUri?: string;
  imageBase64?: string;
  homeProfile?: string;
};

function toBase64Url(mime: string, base64: string): string {
  return `data:${mime};base64,${base64}`;
}

async function fetchImageAsBase64(url: string): Promise<{ base64: string; mime: string }> {
  const res = await fetch(url, { redirect: "follow" });
  if (!res.ok) throw new Error(`Failed to fetch image: ${res.status}`);
  const buf = await res.arrayBuffer();
  const base64 = btoa(String.fromCharCode(...new Uint8Array(buf)));
  const contentType = res.headers.get("content-type") || "image/jpeg";
  const mime = contentType.split(";")[0].trim();
  return { base64, mime };
}

function buildUserContent(prompt: string, imageDataUrl?: string): unknown[] {
  const parts: unknown[] = [{ type: "text", text: prompt || "What is the home repair problem?" }];
  if (imageDataUrl) {
    parts.push({ type: "image_url", image_url: { url: imageDataUrl } });
  }
  return parts;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: CORS_HEADERS });
  }

  try {
    if (!OPENAI_API_KEY) {
      return new Response(
        JSON.stringify({ error: "OPENAI_API_KEY not configured" }),
        { status: 500, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
      );
    }

    const body = (await req.json()) as RequestBody;
    const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
    if (!prompt) {
      return new Response(
        JSON.stringify({ error: "Missing or empty prompt" }),
        { status: 400, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
      );
    }

    let imageDataUrl: string | undefined;

    if (body.imageBase64 && typeof body.imageBase64 === "string") {
      imageDataUrl = toBase64Url("image/jpeg", body.imageBase64);
    } else if (body.imageUri && typeof body.imageUri === "string") {
      const uri = body.imageUri.trim();
      if (uri.startsWith("http://") || uri.startsWith("https://")) {
        const { base64, mime } = await fetchImageAsBase64(uri);
        imageDataUrl = toBase64Url(mime, base64);
      }
    }

    const userContent = buildUserContent(prompt, imageDataUrl);
    const systemContent = buildSystemPrompt(typeof body.homeProfile === "string" ? body.homeProfile : undefined);

    const openaiRes = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4o",
        messages: [
          { role: "system", content: systemContent },
          { role: "user", content: userContent },
        ],
        response_format: { type: "json_object" },
        max_tokens: 1500,
      }),
    });

    if (!openaiRes.ok) {
      const errText = await openaiRes.text();
      const status = openaiRes.status;
      const friendlyMessage =
        status === 401
          ? "Invalid or missing OpenAI API key. Add OPENAI_API_KEY in Supabase: Project Settings → Edge Functions → Secrets."
          : `OpenAI API error: ${status}`;
      return new Response(
        JSON.stringify({ error: friendlyMessage, details: errText }),
        { status: 502, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
      );
    }

    const openaiJson = await openaiRes.json();
    const content = openaiJson?.choices?.[0]?.message?.content;
    if (typeof content !== "string") {
      return new Response(
        JSON.stringify({ error: "Invalid OpenAI response shape" }),
        { status: 502, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
      );
    }

    const parsed = JSON.parse(content) as Record<string, unknown>;
    const result = {
      name_of_solution: parsed.name_of_solution ?? parsed.nameOfSolution ?? "",
      step_by_step_instructions: parsed.step_by_step_instructions ?? parsed.stepByStepInstructions ?? [],
      recommendations: parsed.recommendations ?? [],
    };

    return new Response(JSON.stringify(result), {
      headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(
      JSON.stringify({ error: (e as Error).message }),
      { status: 500, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
    );
  }
});
