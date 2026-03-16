import OpenAI from "https://deno.land/x/openai@v4.24.0/mod.ts";
import { isPromptOutOfScope, OUT_OF_SCOPE_MESSAGE } from "../_shared/scopeCheck.ts";

const PHOTO_ONLY_PROMPT = "I have a home repair problem (see attached photo).";

interface RequestBody {
  prompt?: string;
  imageUri?: string;
  imageBase64?: string;
  homeProfile?: string;
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const body = (await req.json()) as RequestBody;
    const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";

    if (!prompt) {
      return new Response(
        JSON.stringify({ error: "Missing prompt" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Second-layer validation: reject clearly off-topic questions (math, trivia, etc.)
    // Skip for photo-only submissions (user sent only an image; assume it's home repair).
    if (prompt !== PHOTO_ONLY_PROMPT && isPromptOutOfScope(prompt)) {
      return new Response(
        JSON.stringify({
          out_of_scope: true,
          message: OUT_OF_SCOPE_MESSAGE,
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // --- Your existing OpenAI logic below ---
    const apiKey = Deno.env.get("OPENAI_API_KEY");
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: "OPENAI_API_KEY not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const openai = new OpenAI({ apiKey });

    const systemPrompt = `You are a helpful expert for do-it-yourself (DIY) home repair. Only answer questions about fixing problems in and around the house (e.g. leaks, squeaky doors, broken fixtures, painting, simple repairs). If the user's question is not about home repair, respond with valid JSON that includes "out_of_scope": true and "message" explaining that MyHomey only helps with DIY home repair.

Respond with valid JSON only, no markdown or extra text. Use this exact structure:
{
  "name_of_solution": "Short title of the solution",
  "step_by_step_instructions": ["Step 1...", "Step 2...", ...],
  "recommendations": ["Recommendation 1", "Recommendation 2", ...]
}`;

    const userContent = body.homeProfile
      ? `Home context: ${body.homeProfile}\n\nQuestion: ${prompt}`
      : prompt;

    const messages: Array<{ role: "system" | "user"; content: string | Array<{ type: string; text?: string; image_url?: { url: string } }> }> = [
      { role: "system", content: systemPrompt },
      { role: "user", content: userContent },
    ];

    if (body.imageBase64) {
      messages[1].content = [
        { type: "text", text: userContent },
        { type: "image_url", image_url: { url: `data:image/jpeg;base64,${body.imageBase64}` } },
      ];
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages,
      response_format: { type: "json_object" },
    });

    const rawContent = completion.choices[0]?.message?.content;
    if (!rawContent) {
      return new Response(
        JSON.stringify({ error: "Empty response from model" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const parsed = JSON.parse(rawContent) as Record<string, unknown>;

    // If the model detected out-of-scope, return that shape for the app to handle
    if (parsed?.out_of_scope === true) {
      return new Response(
        JSON.stringify({
          out_of_scope: true,
          message: typeof parsed.message === "string" ? parsed.message : OUT_OF_SCOPE_MESSAGE,
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Return the solution shape the app expects
    return new Response(JSON.stringify(parsed), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error(e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
