import { useMemo, useState } from "react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip as RechartsTooltip, ResponsiveContainer,
  BarChart, Bar,
} from "recharts";
import {
  ArrowUpRight, ArrowDownRight, DollarSign, Users,
  Activity, Lightbulb, SlidersHorizontal, TrendingUp,
  BarChart2, Lock,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useHotelData, type HotelData } from "@/contexts/HotelDataContext";
import { HotelDataModal } from "@/components/HotelDataModal";
import { useGetDashboardStats } from "@workspace/api-client-react";

// ─── Data generators (pure client-side, no API needed) ────────────────────

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
// Hotel industry seasonal index (Jan=0)
const SEASONAL = [0.81,0.83,0.92,0.98,1.03,1.11,1.19,1.23,1.12,0.99,0.87,1.09];

function buildChartData(monthlyRevenue: number, monthlyCosts: number) {
  const profitFactor = (monthlyRevenue - monthlyCosts) / monthlyRevenue;
  return MONTHS.map((month, i) => ({
    month,
    revenue: Math.round(monthlyRevenue * SEASONAL[i]),
    profit: Math.max(0, Math.round(monthlyRevenue * SEASONAL[i] * profitFactor)),
  }));
}

function buildInsights(data: HotelData): string[] {
  const out: string[] = [];
  const { occupancyPercent, monthlyRevenue, monthlyCosts, averageRoomRate, numberOfRooms } = data;

  if (occupancyPercent != null) {
    if (occupancyPercent < 65)
      out.push(`Occupancy at ${occupancyPercent}% is well below the 80% benchmark. Mid-week corporate rates and last-minute discount windows could add 12–18 occupancy points within 90 days.`);
    else if (occupancyPercent < 80)
      out.push(`Occupancy at ${occupancyPercent}% has upside to the 85% top-performer target. Event-based pricing and targeted OTA promotions on your slowest nights can close this gap.`);
    else
      out.push(`Strong occupancy at ${occupancyPercent}%. At this level, revenue growth is best captured through rate increases — a $15 ADR lift at ${occupancyPercent}% occupancy compounds quickly.`);
  }

  if (monthlyRevenue != null && monthlyCosts != null) {
    const profit = monthlyRevenue - monthlyCosts;
    const margin = (profit / monthlyRevenue) * 100;
    if (margin < 15)
      out.push(`Net margin of ${margin.toFixed(1)}% is below the 20–28% hospitality norm. A labor model review and supplier renegotiation could add $${Math.round(monthlyRevenue * 0.03).toLocaleString()}/month without touching rates.`);
    else if (margin < 25)
      out.push(`Profit margin of ${margin.toFixed(1)}% is within industry range. Reducing OTA mix by 10 points (shift to direct) could unlock $${Math.round(monthlyRevenue * 0.025).toLocaleString()}/month in saved commissions.`);
    else
      out.push(`Excellent margin of ${margin.toFixed(1)}% — top-quartile performance. Reinvesting in RevPAR drivers (room upgrades, F&B, loyalty) now protects this margin under compression.`);
  }

  if (averageRoomRate != null && occupancyPercent != null) {
    const revpar = averageRoomRate * (occupancyPercent / 100);
    const target = averageRoomRate * 0.85;
    if (revpar < target)
      out.push(`RevPAR is $${revpar.toFixed(0)}/night vs a $${target.toFixed(0)} target (85% occ). Dynamic pricing around local events and competitor rate monitoring can close this gap without discounting.`);
  }

  if (numberOfRooms != null && monthlyRevenue != null) {
    const rpr = monthlyRevenue / numberOfRooms;
    out.push(`Monthly revenue per room: $${Math.round(rpr).toLocaleString()}. Shifting 10% of bookings from OTA to direct saves ~$${Math.round(rpr * numberOfRooms * 0.024).toLocaleString()}/month in commission.`);
  }

  if (out.length === 0) {
    out.push("Enter occupancy rate, ADR, and revenue figures above to unlock personalized performance analysis.");
    out.push("Industry benchmark: Hotels actively managing revenue strategy outperform peers by 15–22% in RevPAR annually.");
    out.push("Key ratios to track: Profit margin (target 22–28%), occupancy (target 80–85%), RevPAR growth vs prior year.");
  }

  return out;
}

function buildCostBreakdown(monthlyCosts: number) {
  return [
    { category: "Labor & Staffing",   amount: Math.round(monthlyCosts * 0.385), percentage: 38.5 },
    { category: "F&B Operations",     amount: Math.round(monthlyCosts * 0.180), percentage: 18.0 },
    { category: "Property & Utilities",amount: Math.round(monthlyCosts * 0.146), percentage: 14.6 },
    { category: "Marketing & Sales",  amount: Math.round(monthlyCosts * 0.099), percentage:  9.9 },
    { category: "Technology & PMS",   amount: Math.round(monthlyCosts * 0.056), percentage:  5.6 },
    { category: "Other Operating",    amount: Math.round(monthlyCosts * 0.134), percentage: 13.4 },
  ];
}

// ─── Sub-components ────────────────────────────────────────────────────────

function KpiCard({
  label, value, sub, subPositive, icon, locked,
}: {
  label: string; value?: string; sub?: string;
  subPositive?: boolean; icon: React.ReactNode; locked?: boolean;
}) {
  return (
    <div className={`bg-white border rounded-2xl p-5 transition-all group ${locked ? "border-border/50 opacity-70" : "border-border hover:border-primary/30 hover:shadow-sm"}`}>
      <div className="flex items-start justify-between mb-3">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${locked ? "bg-muted" : "bg-primary/8 group-hover:bg-primary/15"}`}>
          {locked ? <Lock className="w-4 h-4 text-muted-foreground/50" /> : icon}
        </div>
      </div>
      {locked || !value ? (
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground/50 italic">—</p>
          <p className="text-xs text-muted-foreground/35">Enter hotel data</p>
        </div>
      ) : (
        <>
          <h3 className="text-2xl font-bold font-mono mb-1">{value}</h3>
          {sub && (
            <div className={`flex items-center text-xs font-medium ${subPositive === undefined ? "text-muted-foreground" : subPositive ? "text-green-600" : "text-red-500"}`}>
              {subPositive !== undefined && (subPositive ? <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" /> : <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />)}
              {sub}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function LockedChart({ label, cta }: { label: string; cta?: string }) {
  return (
    <div className="h-[260px] flex flex-col items-center justify-center rounded-xl bg-gradient-to-b from-muted/40 to-muted/20 border border-dashed border-border gap-3">
      <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center">
        <BarChart2 className="w-5 h-5 text-muted-foreground/40" />
      </div>
      <div className="text-center px-4">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        {cta && <p className="text-xs text-muted-foreground/60 mt-1">{cta}</p>}
      </div>
    </div>
  );
}

// ─── Main component ────────────────────────────────────────────────────────

export default function Dashboard() {
  const { hotelData, hasData } = useHotelData();
  const [showDataModal, setShowDataModal] = useState(false);

  // Try API stats — graceful fallback if backend unavailable (Vercel)
  const { data: apiStats, isLoading } = useGetDashboardStats();

  const fmt = (v: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(v);
  const fmtPct = (v: number) => `${v.toFixed(1)}%`;

  // ── Derived values (hotel data takes precedence over API stats) ──────────
  const revenue  = hotelData.monthlyRevenue  ?? apiStats?.revenueThisMonth;
  const costs    = hotelData.monthlyCosts;
  const occupancy= hotelData.occupancyPercent ?? apiStats?.occupancyRate;
  const adr      = hotelData.averageRoomRate  ?? apiStats?.avgDailyRate;

  const profit = useMemo(() => {
    if (hotelData.monthlyRevenue != null && hotelData.monthlyCosts != null)
      return hotelData.monthlyRevenue - hotelData.monthlyCosts;
    return apiStats?.netProfit ?? null;
  }, [hotelData, apiStats]);

  const profitMargin = revenue != null && profit != null && revenue > 0
    ? ((profit / revenue) * 100).toFixed(1) : null;

  // ── Chart data ───────────────────────────────────────────────────────────
  const chartData = useMemo(() => {
    if (hotelData.monthlyRevenue != null && hotelData.monthlyCosts != null)
      return buildChartData(hotelData.monthlyRevenue, hotelData.monthlyCosts);
    return apiStats?.revenueByMonth ?? null;
  }, [hotelData, apiStats]);

  // ── AI Insights ──────────────────────────────────────────────────────────
  const insights = useMemo(() => {
    if (hasData) return buildInsights(hotelData);
    return apiStats?.aiInsights ?? null;
  }, [hasData, hotelData, apiStats]);

  // ── Cost Breakdown ───────────────────────────────────────────────────────
  const costBreakdown = useMemo(() => {
    if (hotelData.monthlyCosts != null) return buildCostBreakdown(hotelData.monthlyCosts);
    return apiStats?.costBreakdown ?? null;
  }, [hotelData, apiStats]);

  const revenueTrend = !hasData ? (apiStats?.revenueTrend ?? null) : null;

  if (isLoading && !hasData) {
    return (
      <div className="p-4 md:p-8 space-y-6 overflow-y-auto h-full">
        <Skeleton className="h-10 w-64 rounded-xl" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}
        </div>
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 space-y-6 overflow-y-auto h-full pb-20 md:pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
            {hasData ? "Your Hotel Insights" : "Financial Dashboard"}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {hasData
              ? "Personalized analysis based on your hotel data"
              : "Enter your hotel data for live personalized analytics"}
          </p>
        </div>
        <button
          onClick={() => setShowDataModal(true)}
          className={`flex items-center gap-2 text-sm font-semibold px-4 py-2.5 rounded-xl border transition-all shrink-0 min-h-[42px] ${
            hasData
              ? "bg-green-50 text-green-700 border-green-200 hover:bg-green-100"
              : "bg-primary text-primary-foreground border-transparent hover:bg-primary/90 shadow-sm"
          }`}
          data-testid="button-dashboard-hotel-data"
        >
          <SlidersHorizontal className="w-4 h-4" />
          {hasData ? "Update Hotel Data" : "Enter Hotel Data"}
          {hasData && <span className="w-2 h-2 rounded-full bg-green-500" />}
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <KpiCard
          label="Monthly Revenue" locked={revenue == null}
          value={revenue != null ? fmt(revenue) : undefined}
          sub={revenueTrend != null ? `${Math.abs(revenueTrend)}% vs last month` : hasData ? "Your data" : undefined}
          subPositive={revenueTrend != null ? revenueTrend >= 0 : undefined}
          icon={<DollarSign className="w-4 h-4 text-primary" />}
        />
        <KpiCard
          label="Net Profit" locked={profit == null}
          value={profit != null ? fmt(profit) : undefined}
          sub={profitMargin != null ? `${profitMargin}% margin` : undefined}
          subPositive={profit != null ? profit >= 0 : undefined}
          icon={<TrendingUp className="w-4 h-4 text-primary" />}
        />
        <KpiCard
          label="Occupancy Rate" locked={occupancy == null}
          value={occupancy != null ? fmtPct(occupancy) : undefined}
          sub={occupancy != null ? (occupancy >= 80 ? "Above target ✓" : "Target: 80–85%") : undefined}
          subPositive={occupancy != null ? occupancy >= 80 : undefined}
          icon={<Users className="w-4 h-4 text-primary" />}
        />
        <KpiCard
          label="Avg Daily Rate (ADR)" locked={adr == null}
          value={adr != null ? fmt(adr) : undefined}
          sub={adr != null ? "Per room / night" : undefined}
          icon={<Activity className="w-4 h-4 text-primary" />}
        />
      </div>

      {/* Charts + Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-5">
        {/* Revenue vs Profit chart */}
        <div className="bg-white border border-border rounded-2xl p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-semibold flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-primary" />
              Revenue vs Profit — 12 Months
            </h3>
            {hasData && chartData && (
              <span className="text-xs text-muted-foreground bg-primary/8 text-primary border border-primary/20 px-2.5 py-1 rounded-full font-medium">
                Based on your data
              </span>
            )}
          </div>
          {chartData ? (
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="grRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="hsl(338 80% 52%)" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="hsl(338 80% 52%)" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="grPro" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#10b981" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(340 20% 90%)" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false}
                    tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} width={48} />
                  <RechartsTooltip
                    contentStyle={{ backgroundColor: "#fff", borderColor: "hsl(340 20% 90%)", borderRadius: 12, boxShadow: "0 4px 16px rgba(0,0,0,0.08)", fontSize: 12 }}
                    formatter={(v: number, name: string) => [fmt(v), name === "revenue" ? "Revenue" : "Profit"]}
                  />
                  <Area type="monotone" dataKey="revenue" name="revenue" stroke="hsl(338 80% 52%)" strokeWidth={2.5} fill="url(#grRev)" dot={false} />
                  <Area type="monotone" dataKey="profit"  name="profit"  stroke="#10b981" strokeWidth={2.5} fill="url(#grPro)"  dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <LockedChart
              label="Revenue vs Profit Chart"
              cta="Enter your monthly revenue and costs to generate this chart"
            />
          )}
          {/* Legend */}
          {chartData && (
            <div className="flex items-center gap-5 mt-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-primary inline-block rounded" />Revenue</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-emerald-500 inline-block rounded" />Profit</span>
              {hasData && <span className="ml-auto text-primary/70 italic">Seasonal projections based on your numbers</span>}
            </div>
          )}
        </div>

        {/* AI Insights */}
        <div className="bg-white border border-border rounded-2xl p-5 flex flex-col min-h-[340px]">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
              <Lightbulb className="w-4 h-4 text-primary" />
            </div>
            <h3 className="font-semibold">AI Insights</h3>
            {hasData && <span className="ml-auto text-[10px] font-semibold text-green-700 bg-green-50 border border-green-100 px-2 py-0.5 rounded-full">Personalized</span>}
          </div>
          <div className="flex-1 space-y-2.5 overflow-y-auto">
            {insights && insights.length > 0 ? (
              insights.map((insight, i) => (
                <div key={i} className="p-3.5 bg-background border border-border rounded-xl text-xs leading-relaxed text-foreground/80">
                  {insight}
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center flex-1 py-8 text-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center">
                  <Lightbulb className="w-5 h-5 text-muted-foreground/40" />
                </div>
                <p className="text-sm text-muted-foreground">
                  Enter hotel data to generate personalized AI insights
                </p>
              </div>
            )}
          </div>
          <div className="pt-3 mt-3 border-t border-border">
            <a href="/chat"
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-primary/8 text-primary border border-primary/20 rounded-xl text-sm font-semibold hover:bg-primary/15 transition-colors"
              data-testid="link-go-to-chat"
            >
              Chat with AI for deeper analysis
            </a>
          </div>
        </div>

        {/* Cost Breakdown */}
        <div className="bg-white border border-border rounded-2xl p-5 lg:col-span-3">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-semibold">Cost Breakdown</h3>
            {costs != null && (
              <span className="text-xs font-medium text-muted-foreground">
                Total: {fmt(costs)}/month
              </span>
            )}
          </div>
          {costBreakdown ? (
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={costBreakdown} layout="vertical" margin={{ top: 0, right: 60, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(340 20% 90%)" horizontal={false} />
                  <XAxis type="number" hide />
                  <YAxis dataKey="category" type="category" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={145} />
                  <RechartsTooltip
                    cursor={{ fill: "hsl(340 25% 96%)" }}
                    contentStyle={{ backgroundColor: "#fff", borderColor: "hsl(340 20% 90%)", borderRadius: 12, boxShadow: "0 4px 16px rgba(0,0,0,0.08)", fontSize: 12 }}
                    formatter={(v: number, _: string, props: { payload?: { percentage?: number } }) => [
                      `${fmt(v)} — ${props.payload?.percentage ?? 0}% of costs`, "Amount"
                    ]}
                  />
                  <Bar dataKey="amount" fill="hsl(338 80% 52%)" radius={[0, 6, 6, 0]} barSize={22}
                    label={{ position: "right", formatter: (v: number) => fmt(v), fontSize: 11, fill: "hsl(220 10% 50%)" }}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <LockedChart
              label="Cost Breakdown Chart"
              cta="Enter your monthly operating costs to see how they break down by category"
            />
          )}
        </div>
      </div>

      <HotelDataModal open={showDataModal} onClose={() => setShowDataModal(false)} />
    </div>
  );
}
