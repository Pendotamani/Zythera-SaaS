/**
 * Zythera Local Hotel AI Engine
 * ─────────────────────────────
 * 100% offline, zero external API calls.
 * Intent detection via keyword scoring + rich response templates.
 */

export interface HotelData {
  monthlyRevenue?: number;
  numberOfRooms?: number;
  occupancyPercent?: number;
  averageRoomRate?: number;
  monthlyCosts?: number;
}

// ── Intent scoring ────────────────────────────────────────────────────────

const INTENTS: Record<string, string[]> = {
  greeting:   ["hello", "hi", "hey", "good morning", "good afternoon", "good evening", "howdy", "greetings"],
  help:       ["help", "what can you", "what do you", "capabilities", "assist", "support", "topics", "questions"],
  revenue:    ["revenue", "income", "earn", "profit", "sales", "grow revenue", "increase revenue", "make more money", "top line", "gross"],
  occupancy:  ["occupancy", "empty room", "vacant", "booking", "reservation", "guests", "low occupancy", "fill rooms", "availability", "rooms available"],
  pricing:    ["price", "pricing", "rate", "adr", "average daily", "charge", "discount", "expensive", "cheap", "tariff", "rack rate", "yield", "dynamic pricing"],
  costs:      ["cost", "expense", "spend", "overhead", "reduce", "save money", "cut", "operating cost", "payroll", "utilities", "budget control", "lean"],
  staff:      ["staff", "employee", "team", "hire", "train", "training", "front desk", "housekeeping", "manager", "turnover", "workforce", "labour", "labor"],
  satisfaction:["complaint", "review", "rating", "guest experience", "feedback", "satisfaction", "tripadvisor", "google review", "service quality", "hospitality"],
  marketing:  ["marketing", "advertise", "promotion", "social media", "ota", "booking.com", "airbnb", "expedia", "visibility", "direct booking", "brand awareness", "digital", "instagram"],
  seasonal:   ["seasonal", "peak season", "off-peak", "low season", "high season", "summer", "winter", "holiday", "weekend", "festival", "event pricing", "shoulder"],
  luxury:     ["luxury", "premium", "upscale", "boutique", "five star", "5-star", "four star", "brand", "positioning", "high-end", "exclusive", "amenity"],
  ota:        ["ota", "commission", "booking.com", "expedia", "airbnb", "channel", "direct", "third party", "middleman", "parity", "channel mix"],
  revpar:     ["revpar", "rev par", "revenue per available", "per room", "room revenue", "room yield"],
  gm:         ["general manager", "gm", "owner", "management", "strategy", "business plan", "kpi", "goal", "performance", "benchmark"],
};

function scoreIntent(message: string): string {
  const lower = message.toLowerCase();
  const scores: Record<string, number> = {};

  for (const [intent, keywords] of Object.entries(INTENTS)) {
    scores[intent] = 0;
    for (const kw of keywords) {
      if (lower.includes(kw)) scores[intent] += kw.split(" ").length; // longer phrases score higher
    }
  }

  // Special-case: greetings only win if they have the highest clear score
  const best = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  if (best[0][1] === 0) return "general";
  return best[0][0];
}

// ── Formatters ────────────────────────────────────────────────────────────

const fmt = (v: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(v);

function personalize(data?: HotelData): string {
  if (!data || Object.keys(data).length === 0) return "";
  const lines: string[] = [];
  if (data.monthlyRevenue  != null) lines.push(`monthly revenue of ${fmt(data.monthlyRevenue)}`);
  if (data.occupancyPercent!= null) lines.push(`${data.occupancyPercent}% occupancy`);
  if (data.averageRoomRate != null) lines.push(`${fmt(data.averageRoomRate)} ADR`);
  if (data.numberOfRooms   != null) lines.push(`${data.numberOfRooms} rooms`);
  if (data.monthlyCosts    != null) lines.push(`${fmt(data.monthlyCosts)} monthly costs`);
  if (lines.length === 0) return "";
  return `\nBased on your hotel data (${lines.join(", ")}), here is my analysis:\n`;
}

// ── Response library ──────────────────────────────────────────────────────

function respondGreeting(data?: HotelData): string {
  const hasData = data && Object.keys(data).length > 0;
  return [
    "### Welcome to Zythera AI — your hotel financial consultant.",
    "",
    hasData
      ? "I have your hotel data loaded and ready for analysis. I can help you with:"
      : "I'm here to help you maximize your hotel's performance. I can help you with:",
    "",
    "- Revenue optimization and growth strategies",
    "- Occupancy rate improvement",
    "- Dynamic pricing and ADR management",
    "- Operating cost reduction",
    "- Staff management and productivity",
    "- Guest satisfaction and reviews",
    "- Marketing and direct bookings",
    "- Seasonal pricing strategy",
    "- Luxury positioning and branding",
    "- OTA vs direct booking mix",
    "",
    "What would you like to focus on today?",
  ].join("\n");
}

function respondHelp(): string {
  return [
    "### Here's what I can help you with:",
    "",
    "**Revenue & Profitability**",
    "- Growing total revenue and net profit",
    "- Improving RevPAR (Revenue Per Available Room)",
    "- Profit margin optimization",
    "",
    "**Occupancy & Pricing**",
    "- Filling empty rooms during low seasons",
    "- Dynamic pricing and rate strategy",
    "- Weekend vs weekday rate management",
    "",
    "**Operations**",
    "- Reducing operating costs",
    "- Staff management and scheduling",
    "- Technology and PMS optimization",
    "",
    "**Growth**",
    "- Direct booking strategies (reduce OTA dependency)",
    "- Marketing and social media",
    "- Luxury and boutique positioning",
    "- Guest satisfaction and reviews",
    "",
    "Just ask me anything — for example: *'How can I improve my occupancy rate?'*",
  ].join("\n");
}

function respondRevenue(data?: HotelData): string {
  const ctx = personalize(data);
  const profit = data?.monthlyRevenue != null && data?.monthlyCosts != null
    ? data.monthlyRevenue - data.monthlyCosts : null;
  const margin = profit != null && data?.monthlyRevenue
    ? ((profit / data.monthlyRevenue) * 100).toFixed(1) : null;

  return [
    "### Insight",
    ctx || "Revenue growth in hospitality comes from three levers: rate (ADR), volume (occupancy), and ancillary income.",
    margin ? `Your current profit margin is ${margin}% — ${parseFloat(margin) < 20 ? "below the 22–28% industry benchmark, indicating room to improve." : "solid, but there is still upside through rate and ancillary revenue."}` : "",
    "",
    "### Recommendation",
    "Focus on RevPAR (Revenue Per Available Room) as your north star. Improving both occupancy AND rate simultaneously creates compounding revenue growth.",
    "",
    "### Action Steps",
    "1. **Implement dynamic pricing** — adjust rates based on demand, competitor rates, and local events. Tools like RoomPriceGenie or Cloudbeds can automate this.",
    "2. **Grow ancillary revenue** — upsell room upgrades, spa packages, early check-in, and F&B add-ons at booking. Ancillary can add 15–25% to room revenue.",
    "3. **Reduce OTA dependency** — each direct booking saves 15–25% in OTA commission. A direct booking incentive (free breakfast, late check-out) pays for itself quickly.",
    "4. **Introduce a yield management calendar** — block peak dates at full rate, open discounts only on low-demand periods.",
    data?.numberOfRooms ? `5. **Room mix analysis** — with ${data.numberOfRooms} rooms, even a $20 ADR increase adds ${fmt(data.numberOfRooms * 20 * 30)} in monthly revenue at full occupancy.` : "5. **Review your room mix** — premium room categories should represent 20–30% of inventory to anchor pricing perception.",
  ].filter(Boolean).join("\n");
}

function respondOccupancy(data?: HotelData): string {
  const ctx = personalize(data);
  const occ = data?.occupancyPercent;
  const gap = occ != null ? Math.max(0, 82 - occ) : null;

  return [
    "### Insight",
    ctx || "",
    occ != null
      ? (occ < 65
          ? `Occupancy at ${occ}% is significantly below the 80–85% high-performer benchmark. The revenue impact is substantial — even 10 additional occupancy points at your current ADR materially changes profitability.`
          : occ < 80
          ? `Occupancy at ${occ}% is approaching the benchmark. Targeted strategies on your slowest nights can close the ${gap}-point gap to 80%.`
          : `Strong occupancy at ${occ}%. At this level, focus shifts to rate growth — holding occupancy while increasing ADR by $10–15 has a higher ROI than filling the last few rooms at a discount.`)
      : "Industry high performers maintain 80–85% occupancy. The gap between 65% and 80% represents 15 additional room-nights per month per 100 rooms.",
    "",
    "### Recommendation",
    "Deploy a three-phase approach: fix pricing on low-demand nights, improve OTA visibility, and create packages that attract new guest segments.",
    "",
    "### Action Steps",
    "1. **Last-minute rate strategy** — offer 10–15% discounts for same-day or 48-hour bookings on unsold inventory only. Never discount in advance; protect your rate integrity.",
    "2. **Mid-week corporate packages** — business travelers book Monday–Thursday. A corporate rate with simple amenities (fast wifi, early breakfast) can add 8–12 occupancy points on slow nights.",
    "3. **Increase OTA listing quality** — add 20+ professional photos, respond to every review, use all available promotional tools. Listing quality score directly impacts search ranking.",
    "4. **Launch a local packages strategy** — partner with nearby attractions, restaurants, and event venues. A weekend package with dining credit often converts hesitant guests.",
    "5. **Implement a waitlist** — for peak dates, capture demand you currently lose. A 5% conversion rate on waitlisted guests adds measurable revenue.",
  ].filter(Boolean).join("\n");
}

function respondPricing(data?: HotelData): string {
  const ctx = personalize(data);
  const adr = data?.averageRoomRate;

  return [
    "### Insight",
    ctx || "",
    adr != null
      ? `Your ADR of ${fmt(adr)} should be your base rate — dynamic pricing means this is your floor, not your ceiling. High-demand nights should command 30–50% above your base.`
      : "Most hotels leave 15–25% of potential rate revenue on the table by not implementing dynamic pricing. A static rate strategy is the most common pricing mistake.",
    "",
    "### Recommendation",
    "Move from fixed rates to a demand-based pricing model. Your rates should change daily based on occupancy pace, competitor rates, and local demand signals.",
    "",
    "### Action Steps",
    "1. **Set a rate floor and ceiling** — floor = your minimum acceptable rate (typically 20% below rack); ceiling = 2× rack for peak events. Never go below floor, never cap yourself on peak demand.",
    "2. **Monitor the pickup pace** — if you're 80%+ booked 14 days out, raise rates immediately. If you're under 50% booked 7 days out, activate tactical promotions.",
    "3. **Price weekends at 20–35% premium** — leisure travelers have lower price sensitivity on weekends. A consistent weekend premium is one of the easiest revenue wins.",
    "4. **Implement event-based pricing** — build a local event calendar (concerts, conferences, sports). Rate 2–4× rack on high-demand event nights.",
    "5. **Run competitor rate audits weekly** — use tools like OTA Insight or RateGain to track competitor rates. Aim to be within 5% of comparable properties.",
    adr ? `6. **ADR target** — a realistic 12-month goal is ${fmt(Math.round(adr * 1.12))} ADR (+12%), achievable through rate discipline and mix management.` : "",
  ].filter(Boolean).join("\n");
}

function respondCosts(data?: HotelData): string {
  const ctx = personalize(data);
  const costs = data?.monthlyCosts;
  const revenue = data?.monthlyRevenue;
  const costRatio = costs && revenue ? ((costs / revenue) * 100).toFixed(1) : null;

  return [
    "### Insight",
    ctx || "",
    costRatio
      ? `Your cost-to-revenue ratio is ${costRatio}%. ${parseFloat(costRatio) > 75 ? "This is above the 70–75% target for full-service hotels, indicating meaningful room for efficiency gains." : "This is within acceptable range, but optimization is always possible."}`
      : "For full-service hotels, operating costs typically run 70–78% of revenue. Labor alone accounts for 35–45%. The fastest wins come from labor efficiency and supplier renegotiation.",
    "",
    "### Recommendation",
    "Target three high-impact areas: labor scheduling optimization, energy management, and supplier contract review. Together these typically yield 3–8% cost reduction.",
    "",
    "### Action Steps",
    "1. **Labor scheduling audit** — implement demand-based scheduling using your occupancy forecast. A 10% reduction in labor hours during low-occupancy periods saves significantly without impacting service.",
    "2. **Energy management** — install smart thermostats in rooms (set back when vacant), switch to LED lighting, and audit HVAC maintenance. Energy represents 6–8% of revenue on average.",
    "3. **Renegotiate supplier contracts** — food & beverage, laundry, and amenities contracts should be renegotiated annually. A competitive bid process typically yields 8–15% savings.",
    "4. **Reduce food waste** — F&B waste averages 3–5% of F&B revenue. Implement inventory tracking and prep-to-demand systems. This alone can save thousands monthly.",
    costs ? `5. **Cost reduction target** — a realistic goal is reducing monthly operating costs by ${fmt(Math.round(costs * 0.06))}–${fmt(Math.round(costs * 0.10))} (6–10%) within 90 days through scheduling and supplier optimization.` : "5. **Track cost per occupied room (CPOR)** — this is your key efficiency metric. Industry benchmark is $85–$125 CPOR for mid-scale hotels.",
  ].filter(Boolean).join("\n");
}

function respondStaff(data?: HotelData): string {
  return [
    "### Insight",
    "Labor typically represents 35–42% of hotel operating costs and is the largest controllable expense. It also directly drives guest satisfaction — meaning the goal is efficiency without sacrificing service quality.",
    "",
    "### Recommendation",
    "Build a cross-trained, flexible workforce around a stable core team. Supplement with on-call staff for peak periods rather than maintaining full headcount year-round.",
    "",
    "### Action Steps",
    "1. **Cross-train all staff** — front desk agents who can handle concierge requests, housekeepers who can assist with F&B during peak periods. Cross-training reduces overtime and covers call-outs.",
    "2. **Implement demand-based scheduling** — use your occupancy forecast to plan staffing 14 days ahead. Overstaffing on slow nights is one of the most common cost leaks.",
    "3. **Reduce turnover with structured onboarding** — hotel turnover runs 70–80% annually. A 30-60-90 day onboarding plan and a clear career progression path cuts first-year attrition by 30–40%.",
    "4. **Empower front-line staff** — give front desk and housekeeping a small budget ($25–$50/guest) to resolve complaints on the spot. This prevents negative reviews and reduces escalation costs.",
    "5. **Recognize and reward performance** — employee of the month, tip-sharing programs, and flexible scheduling are low-cost retention tools with high impact.",
    "6. **Automate repetitive tasks** — use PMS automation for check-in reminders, housekeeping assignment, and billing. Technology should handle routine tasks so staff focus on guest interaction.",
  ].join("\n");
}

function respondSatisfaction(data?: HotelData): string {
  return [
    "### Insight",
    "A 1-point increase in your TripAdvisor or Google rating increases revenue by 0.5–1.5% on average. Guest experience is directly monetizable — it affects booking conversion rates, ADR, and OTA ranking.",
    "",
    "### Recommendation",
    "Focus on three moments: arrival (first impression), problem resolution (how you handle issues), and departure (final impression and review solicitation). These three touchpoints drive 80% of review content.",
    "",
    "### Action Steps",
    "1. **Systematize the welcome** — greet arriving guests by name, acknowledge loyalty, and proactively mention one thing they'll love. A 60-second upgrade pitch on arrival increases revenue and starts the stay positively.",
    "2. **Train 'service recovery' protocols** — every complaint is an opportunity. Staff empowered to resolve issues immediately retain 95% of upset guests vs. 64% when escalated to management.",
    "3. **Request reviews at the right moment** — ask for reviews at check-out or via a follow-up SMS/email 24 hours after departure. 70% of guests will leave a review if asked promptly.",
    "4. **Respond to every review** — respond to 100% of reviews (positive and negative) within 48 hours. This signals attentiveness and improves OTA algorithm ranking.",
    "5. **Create moments worth talking about** — a handwritten welcome note, a local specialty at check-in, a complimentary birthday upgrade. These small gestures generate organic reviews and repeat bookings.",
    "6. **Track NPS monthly** — send a 2-question post-stay survey (NPS score + open text). An NPS above 50 is excellent; below 30 indicates systemic service issues.",
  ].join("\n");
}

function respondMarketing(data?: HotelData): string {
  const ctx = personalize(data);
  return [
    "### Insight",
    ctx || "",
    "Most independent hotels spend 3–8% of revenue on marketing, but the mix is often wrong — too much on OTA visibility (which builds the OTA's brand, not yours) and too little on direct channel development.",
    "",
    "### Recommendation",
    "Shift marketing investment from OTA promotions to direct channel growth. Every percentage point gained in direct bookings saves 15–25% in commission — making direct booking the highest-ROI marketing investment.",
    "",
    "### Action Steps",
    "1. **Optimize your Google Business Profile** — free, high-impact. Add photos, respond to reviews, enable Google Hotel Ads. Google is now the #1 hotel search starting point.",
    "2. **Launch a best-rate guarantee** — your website must always be cheaper than OTAs (match OTA rate minus their 15–25% commission). Include one added value (free parking, breakfast, or late check-out).",
    "3. **Build an email list** — every guest email is a direct marketing asset. A monthly newsletter with exclusive offers can convert 3–5% of past guests into repeat bookings.",
    "4. **Invest in Instagram and TikTok** — visual content showing your property, local area, and behind-the-scenes operations drives awareness. 2 posts per week is sufficient for an independent property.",
    "5. **Partner with local businesses** — wedding venues, corporate offices, event spaces, universities. A referral arrangement brings guests at zero acquisition cost.",
    "6. **Run retargeting ads** — guests who visited your website but didn't book can be retargeted on Facebook/Instagram at $0.50–$2.00 per click. Conversion rates of 3–6% are common.",
  ].filter(Boolean).join("\n");
}

function respondSeasonal(data?: HotelData): string {
  return [
    "### Insight",
    "Seasonal revenue management is about maximizing yield during peak periods and maintaining minimum viable occupancy during off-peak. The goal is never to fill every room — it's to maximize total revenue across all 365 days.",
    "",
    "### Recommendation",
    "Build a 12-month rate calendar before the season starts. Pre-set rate tiers for peak, shoulder, and low seasons. This prevents reactive discounting and protects your annual RevPAR.",
    "",
    "### Action Steps",
    "1. **Create a demand calendar** — map your historical occupancy by month. Mark your top 20 peak dates (events, holidays, school breaks). These days should carry your highest rates.",
    "2. **Peak season strategy** — close discounts entirely, enforce minimum stay requirements (2–3 nights), and require non-refundable deposits to lock in revenue.",
    "3. **Shoulder season strategy** — offer added value packages (spa credits, dining vouchers, activities) rather than rate discounts. Preserves ADR while increasing booking appeal.",
    "4. **Low season strategy** — target new guest segments (remote workers for long stays, domestic travelers, local staycations). A 'work from hotel' package at monthly rates can fill rooms profitably.",
    "5. **Pre-sell future inventory** — gift cards, advance purchase rates, and loyalty credits sold in high season can fund occupancy in low season.",
    "6. **Negotiate group business for gaps** — corporate groups, wedding blocks, and retreats booked 6–12 months in advance provide a guaranteed occupancy base to build around.",
  ].join("\n");
}

function respondLuxury(data?: HotelData): string {
  return [
    "### Insight",
    "Luxury hotel positioning is about perceived value, not just price. Guests at premium price points are buying an experience, a story, and a status signal — not just a room. Rate compression happens when properties can't articulate what makes them worth more.",
    "",
    "### Recommendation",
    "Define your hotel's singular point of difference — one thing your property does better than anyone in your market. Build every touchpoint of the guest experience around communicating and delivering that difference.",
    "",
    "### Action Steps",
    "1. **Craft your brand narrative** — every luxury hotel needs a story: the history, the architecture, the owner's vision, or the local culture it embodies. This narrative should appear in every guest communication.",
    "2. **Elevate the physical experience** — invest in high-thread-count linens, premium amenities, and signature scent. Sensory memory drives repeat bookings and word-of-mouth referrals.",
    "3. **Personalize at scale** — capture guest preferences (pillow type, dietary requirements, celebration occasions) and use them proactively on return visits. Personalization is the true luxury differentiator.",
    "4. **Curate exclusive local experiences** — private winery access, chef's table dinners, guided heritage tours. These experiences can't be replicated and anchor premium pricing.",
    "5. **Manage online presence as carefully as the physical product** — luxury guests research extensively. Professional photography, curated social media, and a premium booking experience on your website are non-negotiable.",
    "6. **Price with confidence** — luxury brands don't discount. Use upgrades, added value, and recognition rewards for loyal guests instead of reducing rates. Rate integrity is central to luxury positioning.",
  ].join("\n");
}

function respondOTA(data?: HotelData): string {
  const ctx = personalize(data);
  return [
    "### Insight",
    ctx || "",
    "OTA commissions average 15–25% per booking. For a hotel generating $300K/month, even a 10% shift from OTA to direct bookings saves $4,500–$7,500 monthly — with zero additional guests needed.",
    "",
    "### Recommendation",
    "Treat direct booking as a revenue optimization strategy, not just a marketing preference. Every direct booking is effectively a 15–25% price increase on the same room night.",
    "",
    "### Action Steps",
    "1. **Rate parity with added value** — match your OTA rates on your website, but add something the OTA can't: free breakfast, room upgrade priority, flexible cancellation, or late check-out.",
    "2. **Capture the guest during the OTA browsing phase** — use Google Hotel Ads and meta-search (TripAdvisor, Trivago) to intercept OTA traffic before it converts. These channels charge 10–12% vs 25% on Booking.com.",
    "3. **Follow up with every OTA guest** — at check-in, offer to add them to your direct loyalty list for 'member-only' rates. At check-out, provide a card with your direct booking URL.",
    "4. **Build a direct loyalty program** — doesn't need to be complex. A 'Book Direct Club' with 10% off, priority upgrades, and free parking is enough to shift behavior.",
    "5. **Run a direct-only flash sale quarterly** — a 48-hour offer, available only on your website or email list, at 15% off your best available rate. This trains guests to check your site first.",
    data?.monthlyRevenue ? `6. **Potential saving** — at your revenue level, shifting 15% of bookings to direct could save approximately ${fmt(Math.round(data.monthlyRevenue * 0.15 * 0.20))} monthly in OTA commissions.` : "",
  ].filter(Boolean).join("\n");
}

function respondRevPAR(data?: HotelData): string {
  const ctx = personalize(data);
  const revpar = data?.averageRoomRate && data?.occupancyPercent
    ? data.averageRoomRate * (data.occupancyPercent / 100) : null;

  return [
    "### Insight",
    ctx || "",
    revpar != null
      ? `Your RevPAR is $${revpar.toFixed(0)}/night. RevPAR combines both occupancy and rate into a single performance metric — it's the most important KPI for hotel revenue management.`
      : "RevPAR (Revenue Per Available Room) = ADR × Occupancy Rate. It's the single most important metric in hotel revenue management because it balances both price and volume simultaneously.",
    "",
    "### Recommendation",
    "Grow RevPAR by improving the weaker of the two components (ADR or occupancy), then sustain gains by not letting the other deteriorate.",
    "",
    "### Action Steps",
    revpar != null ? `1. **Current RevPAR** — $${revpar.toFixed(0)}/night. At 85% occupancy and the same ADR, your target RevPAR would be $${(data!.averageRoomRate! * 0.85).toFixed(0)}/night.` : "1. **Calculate your RevPAR** — ADR × Occupancy Rate = RevPAR. Track this weekly and compare to the same period last year.",
    "2. **Benchmark against your comp set** — RevPAR index (your RevPAR ÷ average comp set RevPAR × 100) above 100 means you're outperforming. Below 100 means you're leaving revenue on the table.",
    "3. **Target RevPAR improvement of 10–15% annually** — this is achievable for most properties through rate discipline and occupancy management without adding capacity.",
    "4. **Track RevPAR by day of week** — most hotels have weekday vs weekend gaps of 20–40%. Closing this gap is a primary revenue management objective.",
    "5. **Don't sacrifice ADR for occupancy** — a common mistake is discounting to fill rooms, which lowers RevPAR. An empty room at zero revenue is often better than a discounted room that erodes your rate position.",
  ].filter(Boolean).join("\n");
}

function respondGeneral(data?: HotelData, attempt?: number): string {
  const ctx = personalize(data);
  const templates = [
    [
      "### Hotel Business Analysis",
      ctx || "Here's a strategic overview of what drives hotel financial performance:",
      "",
      "**The three financial drivers every hotel owner should master:**",
      "",
      "1. **RevPAR (Revenue Per Available Room)** — your north star metric. Combines occupancy and rate. Growing RevPAR by 10% annually is an achievable and highly impactful target.",
      "2. **GOP (Gross Operating Profit)** — revenue minus all operating costs. Industry benchmark is 25–35% for full-service hotels. Below 20% signals operational inefficiency.",
      "3. **NPS (Net Promoter Score)** — your guest satisfaction score. Above 50 is excellent; it correlates directly with repeat bookings and organic referrals.",
      "",
      "### What would you like to explore?",
      "Ask me about revenue, pricing, occupancy, costs, marketing, or staff management for specific recommendations.",
    ],
    [
      "### Strategic Hotel Performance Framework",
      ctx || "",
      "Hotel profitability comes down to four levers — improving any one of them moves the needle:",
      "",
      "- **Rate** (ADR) — are you charging what the market will bear?",
      "- **Volume** (Occupancy) — are you filling enough rooms on low-demand nights?",
      "- **Ancillary** — are you capturing revenue beyond the room rate?",
      "- **Cost** — are your operating costs in line with revenue?",
      "",
      "**Industry benchmarks to compare yourself against:**",
      "- Occupancy target: 80–85%",
      "- Profit margin target: 22–28%",
      "- Labor cost target: ≤35% of revenue",
      "- OTA mix target: ≤50% (more direct = more profit)",
      "",
      "Tell me more about what you're working on and I'll give you specific recommendations.",
    ],
    [
      "### Quick Performance Assessment",
      ctx || "Without your specific data, here are the most common areas where hotels leave money on the table:",
      "",
      "1. **No dynamic pricing** — most hotels using flat or seasonal rates leave 10–20% of potential rate revenue uncaptured.",
      "2. **High OTA dependency** — properties booking 60%+ through OTAs pay $40,000–$100,000+ annually in unnecessary commissions.",
      "3. **Reactive revenue management** — the best properties manage rates 90 days forward, not 7 days forward.",
      "4. **Underperforming ancillary revenue** — F&B, spa, and experiences should represent 20–40% of total revenue for full-service hotels.",
      "5. **Ignoring the direct channel** — a well-optimized direct booking channel typically costs 5–8% in marketing vs 15–25% in OTA commission.",
      "",
      "Which of these resonates most with your situation?",
    ],
  ];

  const idx = (attempt ?? 0) % templates.length;
  return templates[idx].filter(Boolean).join("\n");
}

// ── Conversation counter (lightweight context) ────────────────────────────

let _turnCount = 0;

// ── Main export ───────────────────────────────────────────────────────────

export function generateHotelResponse(
  message: string,
  hotelData?: HotelData
): string {
  _turnCount++;
  const intent = scoreIntent(message);

  switch (intent) {
    case "greeting":   return respondGreeting(hotelData);
    case "help":       return respondHelp();
    case "revenue":    return respondRevenue(hotelData);
    case "occupancy":  return respondOccupancy(hotelData);
    case "pricing":    return respondPricing(hotelData);
    case "costs":      return respondCosts(hotelData);
    case "staff":      return respondStaff(hotelData);
    case "satisfaction":return respondSatisfaction(hotelData);
    case "marketing":  return respondMarketing(hotelData);
    case "seasonal":   return respondSeasonal(hotelData);
    case "luxury":     return respondLuxury(hotelData);
    case "ota":        return respondOTA(hotelData);
    case "revpar":     return respondRevPAR(hotelData);
    case "gm":         return respondGeneral(hotelData, _turnCount);
    default:           return respondGeneral(hotelData, _turnCount);
  }
}

/** Reset conversation context (for new conversation) */
export function resetConversation(): void {
  _turnCount = 0;
}
