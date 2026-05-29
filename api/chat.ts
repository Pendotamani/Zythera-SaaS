// Vercel serverless function — POST /api/chat
// Used when the full Express/DB backend (Replit) is unavailable.
//
// Priority:
//   1. GEMINI_API_KEY  → Google Gemini 1.5 Flash
//   2. OPENAI_API_KEY  → OpenAI gpt-4o-mini (fallback)
//   3. Neither set     → 503 with friendly error message

interface ChatMessage {
  role: string;
  content: string;
}

interface HotelData {
  monthlyRevenue?: number;
  numberOfRooms?: number;
  occupancyPercent?: number;
  averageRoomRate?: number;
  monthlyCosts?: number;
}

function buildSystemPrompt(hotelData?: HotelData): string {
  const base =
    "You are Zythera, a professional hotel financial consultant and AI advisor. " +
    "Give actionable, structured advice on revenue optimization, cost reduction, " +
    "dynamic pricing, and profitability for hotel owners. Be concise, data-driven, " +
    "and professional. Format responses clearly with key insights and specific action items. " +
    "When hotel data is provided, reference the exact numbers in your analysis.";

  if (!hotelData || Object.keys(hotelData).length === 0) return base;

  const lines: string[] = [];
  if (hotelData.monthlyRevenue   != null) lines.push(`- Monthly Revenue: $${hotelData.monthlyRevenue.toLocaleString()}`);
  if (hotelData.numberOfRooms    != null) lines.push(`- Number of Rooms: ${hotelData.numberOfRooms}`);
  if (hotelData.occupancyPercent != null) lines.push(`- Occupancy Rate: ${hotelData.occupancyPercent}%`);
  if (hotelData.averageRoomRate  != null) lines.push(`- Avg Room Rate (ADR): $${hotelData.averageRoomRate}`);
  if (hotelData.monthlyCosts     != null) {
    lines.push(`- Monthly Operating Costs: $${hotelData.monthlyCosts.toLocaleString()}`);
    if (hotelData.monthlyRevenue != null) {
      const profit = hotelData.monthlyRevenue - hotelData.monthlyCosts;
      const margin = ((profit / hotelData.monthlyRevenue) * 100).toFixed(1);
      lines.push(`- Net Profit: $${profit.toLocaleString()} (${margin}% margin)`);
    }
  }

  return `${base}\n\nHotel owner data:\n${lines.join("\n")}\n\nReference these exact numbers in your recommendations.`;
}

// ── Gemini ────────────────────────────────────────────────────────────────

async function callGemini(
  message: string,
  systemPrompt: string,
  history: ChatMessage[]
): Promise<string> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY not set");

  // Gemini roles: "user" | "model"
  const contents = [
    ...history.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    })),
    { role: "user", parts: [{ text: message }] },
  ];

  const body = {
    system_instruction: { parts: [{ text: systemPrompt }] },
    contents,
    generationConfig: {
      maxOutputTokens: 1200,
      temperature: 0.7,
    },
  };

  const url =
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=" +
    key;

  const resp = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!resp.ok) {
    const err = await resp.text();
    throw new Error(`Gemini error ${resp.status}: ${err}`);
  }

  const data = (await resp.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };

  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("Empty Gemini response");
  return text;
}

// ── OpenAI fallback ───────────────────────────────────────────────────────

async function callOpenAI(
  message: string,
  systemPrompt: string,
  history: ChatMessage[]
): Promise<string> {
  const apiKey =
    process.env.OPENAI_API_KEY ||
    process.env.AI_INTEGRATIONS_OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY not set");

  const baseUrl =
    (process.env.AI_INTEGRATIONS_OPENAI_BASE_URL || "https://api.openai.com").replace(/\/$/, "");

  const messages = [
    { role: "system", content: systemPrompt },
    ...history.slice(-12).map((m) => ({ role: m.role, content: m.content })),
    { role: "user", content: message },
  ];

  const resp = await fetch(`${baseUrl}/v1/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      messages,
      max_tokens: 1200,
      temperature: 0.7,
    }),
  });

  if (!resp.ok) {
    const err = await resp.text();
    throw new Error(`OpenAI error ${resp.status}: ${err}`);
  }

  const data = (await resp.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };

  const text = data?.choices?.[0]?.message?.content;
  if (!text) throw new Error("Empty OpenAI response");
  return text;
}

// ── Handler ───────────────────────────────────────────────────────────────

export default async function handler(
  req: { method?: string; body?: Record<string, unknown> },
  res: {
    status: (code: number) => {
      json: (body: unknown) => void;
      end: () => void;
    };
    setHeader: (name: string, value: string) => void;
  }
): Promise<void> {
  // CORS pre-flight
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.status(200).end();
    return;
  }

  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const { message, hotelData, history = [] } = (req.body ?? {}) as {
    message?: unknown;
    hotelData?: HotelData;
    history?: ChatMessage[];
  };

  if (!message || typeof message !== "string") {
    res.status(400).json({ error: "message is required" });
    return;
  }

  const systemPrompt = buildSystemPrompt(hotelData);

  // Try Gemini first, then OpenAI, then return a helpful error
  let reply: string;
  try {
    if (process.env.GEMINI_API_KEY) {
      reply = await callGemini(message, systemPrompt, history);
    } else if (process.env.OPENAI_API_KEY || process.env.AI_INTEGRATIONS_OPENAI_API_KEY) {
      reply = await callOpenAI(message, systemPrompt, history);
    } else {
      res.status(503).json({
        reply:
          "AI temporarily unavailable — no API key configured. " +
          "Set GEMINI_API_KEY or OPENAI_API_KEY in your Vercel environment variables.",
      });
      return;
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[api/chat] AI call failed:", msg);

    // Try the other provider as fallback
    try {
      if (process.env.GEMINI_API_KEY && (process.env.OPENAI_API_KEY || process.env.AI_INTEGRATIONS_OPENAI_API_KEY)) {
        reply = await callOpenAI(message, systemPrompt, history);
      } else {
        res.status(502).json({ reply: "AI temporarily unavailable. Please try again in a moment." });
        return;
      }
    } catch {
      res.status(502).json({ reply: "AI temporarily unavailable. Please try again in a moment." });
      return;
    }
  }

  res.status(200).json({ reply });
}
