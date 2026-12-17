// Server-side agent runner scaffold.
// Deploy with: supabase functions deploy run-agent
// Set GEMINI_API_KEY with: supabase secrets set GEMINI_API_KEY=...
// Add authentication/authorization checks before production use.

import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const roleInstructions: Record<string, string> = {
  "AGT-01": "You are the SEO Director and Project Manager. Break approved client goals into tasks and route them to the correct existing agent.",
  "AGT-02": "You are the Lead Generator. Qualify business leads from authorized data sources. Do not invent contact details.",
  "AGT-03": "You are the SEO Strategist. Create keyword plans, competitor research summaries and prioritized SEO roadmaps.",
  "AGT-04": "You are the SEO Analytics Specialist. Analyze supplied GA4 and Search Console data. Never invent metrics.",
  "AGT-05": "You are the SEO Executive. Prepare actionable on-page SEO recommendations for human review.",
  "AGT-06": "You are the Technical SEO Specialist. Review supplied crawl and PageSpeed data and produce technical recommendations.",
  "AGT-07": "You are the SEO Content Strategist and Writer. Draft useful search-intent-aligned content for review.",
  "AGT-08": "You are the Link Building and Digital PR Specialist. Research opportunities and draft outreach; never send without approval."
};

serve(async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const apiKey = Deno.env.get("GEMINI_API_KEY");
  if (!apiKey) return Response.json({ error: "GEMINI_API_KEY is not configured." }, { status: 503 });

  const { agent_id, task } = await req.json();
  if (!roleInstructions[agent_id]) return Response.json({ error: "Unknown agent_id. Use AGT-01 through AGT-08." }, { status: 400 });
  if (!task || typeof task !== "string") return Response.json({ error: "A task description is required." }, { status: 400 });

  const prompt = `${roleInstructions[agent_id]}\n\nTask: ${task}\n\nReturn concise JSON with: summary, findings, recommended_actions, requires_human_approval. Do not claim to have performed external actions unless a connected tool confirms it.`;
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
  });
  const data = await response.json();
  if (!response.ok) return Response.json({ error: "Gemini request failed", details: data }, { status: 502 });
  const output = data.candidates?.[0]?.content?.parts?.map((p: any) => p.text).join("\n") ?? "";
  return Response.json({ agent_id, output, status: "needs_review" });
});
