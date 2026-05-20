// Supabase Edge Function: ai-agent
// Deploy with: supabase functions deploy ai-agent
// Set secrets (optional): supabase secrets set OPENAI_API_KEY=...

const corsHeaders: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

type AgentRequest = {
  message?: string;
  history?: Array<{ role: "user" | "assistant" | "system"; content: string }>;
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const body = (await req.json().catch(() => ({}))) as AgentRequest;
    const message = (body.message ?? "").trim();

    if (!message) {
      return Response.json(
        { reply: "Please provide a message." },
        { headers: corsHeaders, status: 400 },
      );
    }

    // Minimal default behavior (works without any model key):
    // You can replace this with OpenAI/Groq/Anthropic calls.
    const openAiKey = Deno.env.get("OPENAI_API_KEY");
    if (!openAiKey) {
      return Response.json(
        {
          reply:
            `AI agent is connected (Supabase Edge Function). ` +
            `Set OPENAI_API_KEY in Supabase secrets to enable real model replies.\n\n` +
            `You asked: ${message}`,
        },
        { headers: corsHeaders },
      );
    }

    // Example OpenAI Responses API call (kept short; adjust model as needed)
    const res = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${openAiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4.1-mini",
        input: message,
      }),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      return Response.json(
        { reply: `Model call failed (${res.status}). ${text}` },
        { headers: corsHeaders, status: 500 },
      );
    }

    const data = await res.json();
    const replyText =
      data?.output?.[0]?.content?.[0]?.text ??
      data?.output_text ??
      "No reply";

    return Response.json({ reply: replyText }, { headers: corsHeaders });
  } catch (err) {
    return Response.json(
      { reply: err instanceof Error ? err.message : "Unknown error" },
      { headers: corsHeaders, status: 500 },
    );
  }
});

