// Vercel serverless function — /api/chat
// Used when the full Express backend (Replit) is unavailable.
// Requires OPENAI_API_KEY environment variable to be set in Vercel.

interface ChatMessage {
  role: "user" | "assistant" | "system";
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
    "and professional. Format your responses clearly with key insights and specific " +
    "action items. When hotel data is provided, use the exact numbers in your analysis.";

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

export default async function handler(req: any, res: any) {
  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey =
    process.env.OPENAI_API_KEY ||
    process.env.AI_INTEGRATIONS_OPENAI_API_KEY;

  if (!apiKey) {
    return res
      .status(503)
      .json({ reply: "AI temporarily unavailable — API key not configured." });
  }

  const { message, hotelData, history = [] } = req.body ?? {};

  if (!message || typeof message !== "string") {
    return res.status(400).json({ error: "message is required" });
  }

  const systemPrompt = buildSystemPrompt(hotelData);

  const messages: ChatMessage[] = [
    { role: "system", content: systemPrompt },
    ...((history as ChatMessage[]).slice(-12)),
    { role: "user", content: message },
  ];

  const baseUrl =
    process.env.AI_INTEGRATIONS_OPENAI_BASE_URL || "https://api.openai.com";

  try {
    const response = await fetch(`${baseUrl}/v1/chat/completions`, {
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

    if (!response.ok) {
      const err = await response.text();
      console.error("OpenAI error:", err);
      return res.status(502).json({ reply: "AI temporarily unavailable. Please try again." });
    }

    const data: any = await response.json();
    const reply: string =
      data?.choices?.[0]?.message?.content ?? "AI temporarily unavailable.";

    res.setHeader("Access-Control-Allow-Origin", "*");
    return res.status(200).json({ reply });
  } catch (err) {
    console.error("Chat handler error:", err);
    return res.status(500).json({ reply: "AI temporarily unavailable. Please try again in a moment." });
  }
}
