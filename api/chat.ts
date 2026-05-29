// Vercel serverless function — POST /api/chat
// Uses the same local hotel AI engine as the frontend.
// No external API calls, no API keys required.

interface HotelData {
  monthlyRevenue?: number;
  numberOfRooms?: number;
  occupancyPercent?: number;
  averageRoomRate?: number;
  monthlyCosts?: number;
}

const INTENTS: Record<string, string[]> = {
  greeting:     ["hello", "hi", "hey", "good morning", "good afternoon", "greetings"],
  help:         ["help", "what can you", "capabilities", "assist", "topics"],
  revenue:      ["revenue", "income", "earn", "profit", "sales", "grow revenue", "increase revenue"],
  occupancy:    ["occupancy", "empty room", "vacant", "booking", "reservation", "guests", "low occupancy", "fill rooms"],
  pricing:      ["price", "pricing", "rate", "adr", "charge", "discount", "dynamic pricing", "tariff"],
  costs:        ["cost", "expense", "spend", "overhead", "reduce", "save money", "cut", "operating cost"],
  staff:        ["staff", "employee", "team", "hire", "train", "front desk", "housekeeping", "turnover"],
  satisfaction: ["complaint", "review", "rating", "guest", "feedback", "satisfaction", "tripadvisor", "service"],
  marketing:    ["marketing", "advertise", "promotion", "social media", "ota", "booking.com", "direct booking", "visibility"],
  seasonal:     ["seasonal", "peak", "off-peak", "low season", "high season", "summer", "winter", "holiday"],
  luxury:       ["luxury", "premium", "upscale", "boutique", "five star", "5-star", "brand", "positioning"],
  ota:          ["ota", "commission", "channel", "direct", "third party", "parity", "channel mix"],
  revpar:       ["revpar", "rev par", "revenue per available", "room revenue", "room yield"],
};

function scoreIntent(message: string): string {
  const lower = message.toLowerCase();
  const scores: Record<string, number> = {};
  for (const [intent, keywords] of Object.entries(INTENTS)) {
    scores[intent] = keywords.filter((kw) => lower.includes(kw)).reduce((s, kw) => s + kw.split(" ").length, 0);
  }
  const best = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  return best[0][1] === 0 ? "general" : best[0][0];
}

const fmt = (v: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(v);

function ctx(data?: HotelData): string {
  if (!data) return "";
  const lines: string[] = [];
  if (data.monthlyRevenue   != null) lines.push(`monthly revenue of ${fmt(data.monthlyRevenue)}`);
  if (data.occupancyPercent != null) lines.push(`${data.occupancyPercent}% occupancy`);
  if (data.averageRoomRate  != null) lines.push(`${fmt(data.averageRoomRate)} ADR`);
  if (data.numberOfRooms    != null) lines.push(`${data.numberOfRooms} rooms`);
  if (data.monthlyCosts     != null) lines.push(`${fmt(data.monthlyCosts)} monthly costs`);
  return lines.length ? `Based on your hotel data (${lines.join(", ")}):\n` : "";
}

function buildResponse(intent: string, data?: HotelData): string {
  const c = ctx(data);
  switch (intent) {
    case "greeting":
      return "### Welcome to Zythera AI\n\nI'm your hotel financial consultant. I can help with:\n\n- Revenue optimization\n- Occupancy improvement\n- Dynamic pricing strategy\n- Operating cost reduction\n- Guest satisfaction\n- Marketing and direct bookings\n- Seasonal strategy\n\nWhat would you like to focus on?";

    case "help":
      return "### What I can help you with\n\n**Revenue & Profit** — growing RevPAR, profit margin, ancillary revenue\n**Occupancy** — filling rooms, mid-week strategy, last-minute promotions\n**Pricing** — dynamic rates, ADR growth, event pricing\n**Costs** — labor optimization, supplier negotiation, energy management\n**Marketing** — direct bookings, OTA mix, social media, Google visibility\n**Staff** — scheduling, training, retention, cross-training\n**Guests** — satisfaction, reviews, service recovery\n\nJust ask me anything.";

    case "revenue":
      return `### Revenue Insight\n${c}\nRevenue grows through three levers: rate (ADR), volume (occupancy), and ancillary income. Most hotels underperform on all three.\n\n### Recommendation\nFocus on RevPAR as your north star — it combines rate and volume into one metric.\n\n### Action Steps\n1. **Dynamic pricing** — rates should change daily based on demand. Even a basic pick-up pace rule (raise rates when 80%+ booked 14 days out) adds 8–15% to annual revenue.\n2. **Ancillary upsells** — room upgrades, early check-in, F&B packages at booking. Ancillary can add 15–25% to room revenue with zero additional guests.\n3. **Reduce OTA mix** — every direct booking saves 15–25% in commission. A direct booking incentive (free breakfast, late check-out) pays for itself immediately.${data?.numberOfRooms ? `\n4. **Rate impact** — at ${data.numberOfRooms} rooms, a $20 ADR increase adds ${fmt(data.numberOfRooms * 20 * 30)} monthly at full occupancy.` : ""}`;

    case "occupancy":
      return `### Occupancy Insight\n${c}${data?.occupancyPercent != null ? `Your occupancy at ${data.occupancyPercent}% vs the 80–85% benchmark means ` : ""}Empty rooms are perishable revenue. Every unsold room night is permanently lost.\n\n### Recommendation\nTarget low-demand nights specifically. Filling weekday and off-peak nights is where occupancy gains are made.\n\n### Action Steps\n1. **Mid-week corporate rates** — offer business traveler packages (fast wifi, early breakfast, flexible check-out) targeting Mon–Thu. This segment books in advance and has stable demand.\n2. **Last-minute promotions** — for rooms unsold within 48 hours, a 10–15% discount protects ADR while recovering marginal revenue.\n3. **OTA listing optimization** — 20+ professional photos, all promotional tools activated, 100% review response rate. Listing quality directly impacts search ranking.\n4. **Local packages** — partner with nearby attractions, restaurants, and event venues for weekend packages.`;

    case "pricing":
      return `### Pricing Insight\n${c}Most hotels use flat or seasonal rates and leave 15–25% of rate revenue uncaptured. Dynamic pricing isn't just for airlines.\n\n### Recommendation\nMove to demand-based pricing. Set a rate floor (never go below), a standard rate, and a ceiling (2× standard for peak events). Adjust daily based on occupancy pace.\n\n### Action Steps\n1. **Rate floor and ceiling** — floor = minimum acceptable rate; ceiling = 2× rack for high-demand events. Never discount below floor.\n2. **Occupancy-pace rules** — if 80%+ booked 14 days out, raise rates 10–15%. If under 50% booked 7 days out, activate targeted promotions.\n3. **Weekend premium** — consistently price weekends at 20–35% above weekday rates. Leisure travelers have lower price sensitivity.\n4. **Event calendar** — track local events 90 days forward. Rate 2–4× rack on event nights.${data?.averageRoomRate ? `\n5. **12-month ADR target** — ${fmt(Math.round(data.averageRoomRate * 1.12))} (+12%) is realistic through rate discipline alone.` : ""}`;

    case "costs":
      return `### Cost Insight\n${c}${data?.monthlyCosts && data?.monthlyRevenue ? `Your cost ratio is ${((data.monthlyCosts / data.monthlyRevenue) * 100).toFixed(1)}% — ` : ""}Labor (35–42% of revenue), energy (6–8%), and F&B (15–20%) are the three largest controllable cost centers.\n\n### Recommendation\nTarget labor scheduling efficiency first — it's the largest cost and fastest to impact.\n\n### Action Steps\n1. **Demand-based scheduling** — forecast occupancy 14 days ahead and staff to match. Overstaffing on low-occupancy nights is the most common cost leak.\n2. **Energy management** — smart thermostats in vacant rooms, LED lighting, HVAC maintenance. Typically saves 6–12% of energy costs.\n3. **Supplier renegotiation** — F&B, laundry, and amenity contracts should go to competitive bid annually. Average savings: 8–15%.\n4. **Cross-training** — staff who can work multiple roles reduce overtime and cover call-outs at zero additional cost.${data?.monthlyCosts ? `\n5. **Target** — realistic 90-day cost reduction of ${fmt(Math.round(data.monthlyCosts * 0.07))}–${fmt(Math.round(data.monthlyCosts * 0.10))} (7–10%) through scheduling and supplier optimization.` : ""}`;

    case "marketing":
      return `### Marketing Insight\n${c}Most independent hotels over-invest in OTA promotions (which build the OTA's brand) and under-invest in their own direct channel. The ROI gap is significant.\n\n### Recommendation\nEvery dollar spent growing direct bookings returns 15–25% more than the same dollar spent on OTA visibility.\n\n### Action Steps\n1. **Google Business Profile** — free, high-impact. Professional photos, review responses, Google Hotel Ads activation.\n2. **Best-rate guarantee** — your website should always match OTA rates plus one added benefit (breakfast, parking, flexibility).\n3. **Email list** — capture every guest email. A monthly newsletter with an exclusive offer converts 3–5% to repeat bookings.\n4. **Instagram content** — 2 posts per week showing property, local area, and behind-the-scenes. Visual content drives brand awareness at minimal cost.\n5. **Referral partnerships** — corporate offices, wedding venues, universities near you. Zero acquisition cost per referred guest.`;

    case "satisfaction":
      return "### Guest Satisfaction Insight\nA 1-point TripAdvisor or Google rating increase raises revenue by 0.5–1.5%. Guest satisfaction is directly monetizable.\n\n### Recommendation\nFocus on three moments: arrival (first impression), problem resolution, and departure (review solicitation).\n\n### Action Steps\n1. **Service recovery protocol** — empower front-line staff with a $25–$50 budget to resolve complaints immediately. Guests whose issues are resolved on-the-spot are 95% likely to return.\n2. **Review solicitation** — ask for reviews at check-out or via SMS 24 hours after departure. 70% of guests asked promptly will leave a review.\n3. **Respond to every review** — 100% response rate within 48 hours signals attentiveness and improves OTA ranking.\n4. **Create a signature moment** — one unexpected touch (handwritten welcome note, local specialty treat, room preference remembered) generates organic word-of-mouth.";

    case "seasonal":
      return "### Seasonal Strategy Insight\nSeasonal revenue management is about maximizing yield in peak periods and maintaining viable occupancy in slow periods — not filling every room at any price.\n\n### Recommendation\nBuild a 12-month rate calendar before the season starts. Pre-set rate tiers for peak, shoulder, and low season.\n\n### Action Steps\n1. **Peak season** — close discounts, enforce 2–3 night minimum stays, require non-refundable deposits. Scarcity pricing maximizes total revenue.\n2. **Shoulder season** — offer added-value packages (spa credits, dining vouchers) rather than rate cuts. Preserves ADR while adding booking appeal.\n3. **Low season** — target new segments: remote workers (monthly work-from-hotel packages), domestic staycations, local corporate accounts.\n4. **Group business** — book corporate groups and wedding blocks 6–12 months in advance to create a guaranteed occupancy base.";

    case "luxury":
      return "### Luxury Positioning Insight\nLuxury guests are buying an experience, a story, and a status signal — not just a room. Rate compression happens when properties cannot articulate their premium.\n\n### Recommendation\nDefine your singular point of difference and build every touchpoint around it.\n\n### Action Steps\n1. **Brand narrative** — every luxury hotel needs a story: the history, the architecture, or the owner's vision. This narrative anchors the premium.\n2. **Sensory experience** — premium linens, signature scent, curated amenities. Sensory memory drives repeat bookings and referrals.\n3. **Personalization** — capture guest preferences and use them proactively on return visits. This is the true luxury differentiator.\n4. **Exclusive local access** — private winery dinners, heritage tours, chef's table. Experiences that cannot be replicated anchor premium pricing.\n5. **Rate integrity** — luxury brands don't discount. Use upgrades and added value for loyal guests instead.";

    case "ota":
      return `### OTA Insight\n${c}OTA commissions average 15–25% per booking.${data?.monthlyRevenue ? ` At your revenue level, a 10% shift to direct saves approximately ${fmt(Math.round(data.monthlyRevenue * 0.10 * 0.20))}/month.` : " For a hotel generating $300K/month, a 10% direct shift saves $4,500–$7,500 monthly."}\n\n### Recommendation\nTreat direct booking as a revenue strategy, not just a marketing preference.\n\n### Action Steps\n1. **Match OTA rates + one benefit** — your website rate equals the OTA rate, plus free breakfast, room upgrade priority, or flexible cancellation.\n2. **Intercept OTA traffic** — Google Hotel Ads and meta-search (TripAdvisor, Trivago) charge 10–12% vs 25% on Booking.com. Use these to convert searchers directly.\n3. **Follow up with OTA guests** — at check-in, invite them to join your direct booking list for member-only rates.\n4. **Direct-only flash sales** — quarterly 48-hour promotions available only via your website train guests to check your site first.`;

    case "revpar":
      return `### RevPAR Insight\n${c}${data?.averageRoomRate && data?.occupancyPercent ? `Your RevPAR is $${(data.averageRoomRate * data.occupancyPercent / 100).toFixed(0)}/night.` : "RevPAR = ADR × Occupancy Rate. It's the single most important hotel KPI."} RevPAR combines both price and volume, preventing you from optimizing one at the expense of the other.\n\n### Recommendation\nGrow RevPAR by improving whichever component (ADR or occupancy) is weaker, without letting the other deteriorate.\n\n### Action Steps\n1. **Benchmark your RevPAR** — compare to your competitive set. RevPAR index above 100 = outperforming; below 100 = opportunity.\n2. **Target 10–15% annual RevPAR growth** — achievable through rate discipline and occupancy management.\n3. **Track RevPAR by day of week** — weekday vs weekend gaps of 20–40% are common and represent clear opportunity.\n4. **Don't sacrifice ADR for occupancy** — discounting to fill rooms lowers RevPAR. An empty room at zero revenue is often better than a deeply discounted room.`;

    case "staff":
      return "### Staff Management Insight\nLabor is 35–42% of hotel operating costs and the largest controllable expense — but also the primary driver of guest satisfaction. The goal is efficiency without service compromise.\n\n### Recommendation\nBuild a flexible, cross-trained core team supplemented with on-call staff for peak periods.\n\n### Action Steps\n1. **Demand-based scheduling** — forecast occupancy 14 days ahead and staff to match. Overstaffing on slow nights is one of the most common cost leaks.\n2. **Cross-training** — front desk handling concierge requests, housekeepers assisting F&B during peaks. Reduces overtime and covers call-outs.\n3. **Reduce turnover** — hotel turnover runs 70–80% annually. A structured 30-60-90 day onboarding plan cuts first-year attrition by 30–40%.\n4. **Empower front-line staff** — a $25–$50 per-guest resolution budget enables instant complaint handling, preventing negative reviews.\n5. **Automate routine tasks** — PMS automation for check-in reminders, housekeeping assignment, and billing frees staff for guest-facing work.";

    default:
      return `### Hotel Performance Overview\n\nHotel profitability is driven by four levers:\n\n- **Rate (ADR)** — are you charging what the market will bear?\n- **Volume (Occupancy)** — are you filling rooms on low-demand nights?\n- **Ancillary** — are you capturing revenue beyond room rate?\n- **Cost efficiency** — are operating costs in line with revenue?\n\n**Industry benchmarks:**\n- Occupancy target: 80–85%\n- Profit margin target: 22–28%\n- Labor cost: ≤35% of revenue\n- OTA mix: ≤50% (more direct = more profit)\n\nAsk me about any of these areas for specific recommendations.`;
  }
}

export default async function handler(
  req: { method?: string; body?: Record<string, unknown> },
  res: {
    status: (code: number) => { json: (body: unknown) => void; end: () => void };
    setHeader: (name: string, value: string) => void;
  }
): Promise<void> {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") { res.status(200).end(); return; }
  if (req.method !== "POST")   { res.status(405).json({ error: "Method not allowed" }); return; }

  const { message, hotelData } = (req.body ?? {}) as { message?: unknown; hotelData?: HotelData };

  if (!message || typeof message !== "string") {
    res.status(400).json({ error: "message is required" });
    return;
  }

  const intent = scoreIntent(message);
  const reply  = buildResponse(intent, hotelData);

  res.status(200).json({ reply });
}
