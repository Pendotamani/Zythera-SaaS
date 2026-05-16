import { useState } from "react";
import { useGetDashboardStats } from "@workspace/api-client-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import {
  ArrowUpRight,
  ArrowDownRight,
  DollarSign,
  Users,
  Activity,
  Building2,
  Lightbulb,
  SlidersHorizontal,
  TrendingUp,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useHotelData } from "@/contexts/HotelDataContext";
import { HotelDataModal } from "@/components/HotelDataModal";

function KpiCard({
  label,
  value,
  sub,
  subPositive,
  icon,
  empty,
}: {
  label: string;
  value?: string;
  sub?: string;
  subPositive?: boolean;
  icon: React.ReactNode;
  empty?: boolean;
}) {
  return (
    <div className="bg-white border border-border rounded-2xl p-5 hover:border-primary/30 hover:shadow-sm transition-all group">
      <div className="flex items-start justify-between mb-3">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <div className="w-9 h-9 rounded-xl bg-primary/8 group-hover:bg-primary/15 flex items-center justify-center transition-colors shrink-0">
          {icon}
        </div>
      </div>
      {empty || !value ? (
        <div className="space-y-1.5">
          <p className="text-sm text-muted-foreground/60 italic">No data available</p>
          <p className="text-xs text-muted-foreground/40">Add your hotel data to view</p>
        </div>
      ) : (
        <>
          <h3 className="text-2xl font-bold font-mono mb-1">{value}</h3>
          {sub && (
            <div
              className={`flex items-center text-xs font-medium ${
                subPositive === undefined
                  ? "text-muted-foreground"
                  : subPositive
                  ? "text-green-600"
                  : "text-red-500"
              }`}
            >
              {subPositive !== undefined &&
                (subPositive ? (
                  <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" />
                ) : (
                  <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />
                ))}
              {sub}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function Dashboard() {
  const { data: stats, isLoading } = useGetDashboardStats();
  const { hotelData, hasData } = useHotelData();
  const [showDataModal, setShowDataModal] = useState(false);

  const fmt = (v: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(v);

  const fmtPct = (v: number) => `${v.toFixed(1)}%`;

  const revenue = hasData && hotelData.monthlyRevenue != null ? hotelData.monthlyRevenue : stats?.revenueThisMonth;
  const profit =
    hasData && hotelData.monthlyRevenue != null && hotelData.monthlyCosts != null
      ? hotelData.monthlyRevenue - hotelData.monthlyCosts
      : stats?.netProfit;
  const occupancy = hasData && hotelData.occupancyPercent != null ? hotelData.occupancyPercent : stats?.occupancyRate;
  const adr = hasData && hotelData.averageRoomRate != null ? hotelData.averageRoomRate : stats?.avgDailyRate;
  const trend = hasData ? undefined : stats?.revenueTrend;

  const profitMargin =
    revenue != null && profit != null && revenue > 0
      ? ((profit / revenue) * 100).toFixed(1)
      : null;

  if (isLoading) {
    return (
      <div className="p-6 md:p-8 space-y-6 overflow-y-auto h-full">
        <Skeleton className="h-10 w-64 rounded-xl bg-muted" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl bg-muted" />
          ))}
        </div>
        <Skeleton className="h-80 rounded-2xl bg-muted" />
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
              ? "Based on your hotel data — personalized analysis active"
              : "Connect your hotel data for personalized insights"}
          </p>
        </div>
        <button
          onClick={() => setShowDataModal(true)}
          className={`flex items-center gap-2 text-sm font-semibold px-4 py-2.5 rounded-xl border transition-all shrink-0 ${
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

      {/* Empty state when no data at all */}
      {!hasData && !stats && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-5">
            <Building2 className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-xl font-semibold mb-2">Enter your hotel data to begin analysis</h2>
          <p className="text-muted-foreground text-sm max-w-sm mb-6 leading-relaxed">
            Add your revenue, occupancy, and cost figures to see personalized KPIs and AI-driven recommendations.
          </p>
          <button
            onClick={() => setShowDataModal(true)}
            className="bg-primary text-primary-foreground px-6 py-3 rounded-xl font-semibold hover:bg-primary/90 transition-all shadow-sm"
            data-testid="button-empty-state-add-data"
          >
            Enter Hotel Data
          </button>
        </div>
      )}

      {(hasData || stats) && (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5">
            <KpiCard
              label="Monthly Revenue"
              value={revenue != null ? fmt(revenue) : undefined}
              sub={
                trend != null
                  ? `${Math.abs(trend)}% vs last month`
                  : hasData
                  ? "Your data"
                  : undefined
              }
              subPositive={trend != null ? trend >= 0 : undefined}
              icon={<DollarSign className="w-4.5 h-4.5 text-primary" />}
            />
            <KpiCard
              label="Net Profit"
              value={profit != null ? fmt(profit) : undefined}
              sub={profitMargin != null ? `${profitMargin}% margin` : undefined}
              subPositive={profit != null ? profit >= 0 : undefined}
              icon={<TrendingUp className="w-4.5 h-4.5 text-primary" />}
            />
            <KpiCard
              label="Occupancy Rate"
              value={occupancy != null ? fmtPct(occupancy) : undefined}
              sub="Target: 85%"
              icon={<Users className="w-4.5 h-4.5 text-primary" />}
            />
            <KpiCard
              label="Avg Daily Rate (ADR)"
              value={adr != null ? fmt(adr) : undefined}
              sub={hasData ? "Per room / night" : "Optimized"}
              subPositive={!hasData ? true : undefined}
              icon={<Activity className="w-4.5 h-4.5 text-primary" />}
            />
          </div>

          {/* Charts row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Revenue chart */}
            <div className="bg-white border border-border rounded-2xl p-5 lg:col-span-2">
              <h3 className="font-semibold mb-5 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary" />
                Revenue vs Profit (12 months)
              </h3>
              {stats ? (
                <div className="h-[260px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={stats.revenueByMonth}
                      margin={{ top: 5, right: 5, left: 0, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="grRevenue" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.25} />
                          <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="grProfit" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                      <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v / 1000}k`} />
                      <RechartsTooltip
                        contentStyle={{ backgroundColor: "white", borderColor: "hsl(var(--border))", borderRadius: "12px", boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}
                        formatter={(v: number) => [fmt(v), undefined]}
                      />
                      <Area type="monotone" dataKey="revenue" name="Revenue" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#grRevenue)" />
                      <Area type="monotone" dataKey="profit" name="Profit" stroke="#10b981" strokeWidth={2} fill="url(#grProfit)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-[260px] flex items-center justify-center rounded-xl bg-muted/50 border border-dashed border-border">
                  <div className="text-center">
                    <TrendingUp className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">Historical trends not available</p>
                  </div>
                </div>
              )}
            </div>

            {/* AI Insights */}
            <div className="bg-white border border-border rounded-2xl p-5 flex flex-col">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Lightbulb className="w-4 h-4 text-primary" />
                </div>
                <h3 className="font-semibold">AI Insights</h3>
              </div>
              <div className="flex-1 space-y-3 overflow-y-auto">
                {stats?.aiInsights ? (
                  stats.aiInsights.map((insight, i) => (
                    <div
                      key={i}
                      className="p-3.5 bg-background border border-border rounded-xl text-xs leading-relaxed text-muted-foreground"
                    >
                      {insight}
                    </div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center h-full py-8 text-center">
                    <Lightbulb className="w-8 h-8 text-muted-foreground/30 mb-3" />
                    <p className="text-sm text-muted-foreground/60">
                      Add hotel data and chat with Zythera AI to get personalized insights
                    </p>
                  </div>
                )}
              </div>
              <div className="pt-4 mt-2 border-t border-border">
                <a
                  href="/chat"
                  className="w-full flex items-center justify-center gap-2 py-2.5 bg-primary/8 text-primary border border-primary/20 rounded-xl text-sm font-semibold hover:bg-primary/15 transition-colors"
                  data-testid="link-go-to-chat"
                >
                  Ask AI for insights
                </a>
              </div>
            </div>

            {/* Cost Breakdown */}
            {stats && (
              <div className="bg-white border border-border rounded-2xl p-5 lg:col-span-3">
                <h3 className="font-semibold mb-5">Cost Breakdown</h3>
                <div className="h-[220px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={stats.costBreakdown}
                      layout="vertical"
                      margin={{ top: 0, right: 50, left: 0, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} vertical={true} />
                      <XAxis type="number" hide />
                      <YAxis
                        dataKey="category"
                        type="category"
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                        width={130}
                      />
                      <RechartsTooltip
                        cursor={{ fill: "hsl(var(--muted))", opacity: 0.5 }}
                        contentStyle={{ backgroundColor: "white", borderColor: "hsl(var(--border))", borderRadius: "12px", boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}
                        formatter={(v: number, _: string, props: { payload?: { percentage?: number } }) => [
                          `${fmt(v)} (${props.payload?.percentage ?? 0}%)`,
                          "Cost",
                        ]}
                      />
                      <Bar
                        dataKey="amount"
                        fill="hsl(var(--primary))"
                        radius={[0, 6, 6, 0]}
                        barSize={20}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      <HotelDataModal open={showDataModal} onClose={() => setShowDataModal(false)} />
    </div>
  );
}
