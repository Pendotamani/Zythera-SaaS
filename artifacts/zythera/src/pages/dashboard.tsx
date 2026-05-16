import { useGetDashboardStats } from "@workspace/api-client-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { ArrowUpRight, ArrowDownRight, DollarSign, Users, Building, Activity, Lightbulb } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { data: stats, isLoading } = useGetDashboardStats();

  if (isLoading || !stats) {
    return (
      <div className="p-8 space-y-8">
        <h1 className="text-3xl font-bold tracking-tight">Command Center</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-32 rounded-xl bg-card" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-96 rounded-xl bg-card lg:col-span-2" />
          <Skeleton className="h-96 rounded-xl bg-card" />
        </div>
      </div>
    );
  }

  const formatCurrency = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
  const formatPercent = (value: number) => `${value.toFixed(1)}%`;

  const isPositiveTrend = stats.revenueTrend >= 0;

  return (
    <div className="p-8 space-y-8 overflow-y-auto h-full">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Command Center</h1>
          <p className="text-muted-foreground font-mono text-sm uppercase tracking-widest">Financial Overview</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-muted-foreground">Net Profit</p>
          <p className="text-2xl font-bold text-primary font-mono">{formatCurrency(stats.netProfit)}</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-card border border-border p-6 rounded-xl relative overflow-hidden group hover:border-primary/30 transition-colors">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <DollarSign className="w-16 h-16 text-primary" />
          </div>
          <p className="text-sm font-medium text-muted-foreground mb-1">Total Revenue</p>
          <h3 className="text-3xl font-bold font-mono mb-2">{formatCurrency(stats.revenueThisMonth)}</h3>
          <div className={`flex items-center text-sm font-mono ${isPositiveTrend ? 'text-green-500' : 'text-red-500'}`}>
            {isPositiveTrend ? <ArrowUpRight className="w-4 h-4 mr-1" /> : <ArrowDownRight className="w-4 h-4 mr-1" />}
            {Math.abs(stats.revenueTrend)}% vs last month
          </div>
        </div>

        <div className="bg-card border border-border p-6 rounded-xl relative overflow-hidden group hover:border-primary/30 transition-colors">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Users className="w-16 h-16 text-primary" />
          </div>
          <p className="text-sm font-medium text-muted-foreground mb-1">Occupancy Rate</p>
          <h3 className="text-3xl font-bold font-mono mb-2">{formatPercent(stats.occupancyRate)}</h3>
          <div className="flex items-center text-sm font-mono text-muted-foreground">
            Target: 85.0%
          </div>
        </div>

        <div className="bg-card border border-border p-6 rounded-xl relative overflow-hidden group hover:border-primary/30 transition-colors">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Activity className="w-16 h-16 text-primary" />
          </div>
          <p className="text-sm font-medium text-muted-foreground mb-1">Avg Daily Rate (ADR)</p>
          <h3 className="text-3xl font-bold font-mono mb-2">{formatCurrency(stats.avgDailyRate)}</h3>
          <div className="flex items-center text-sm font-mono text-green-500">
            <ArrowUpRight className="w-4 h-4 mr-1" />
            Optimized
          </div>
        </div>

        <div className="bg-card border border-border p-6 rounded-xl relative overflow-hidden group hover:border-primary/30 transition-colors">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Building className="w-16 h-16 text-primary" />
          </div>
          <p className="text-sm font-medium text-muted-foreground mb-1">Cost Per Room (CPAR)</p>
          <h3 className="text-3xl font-bold font-mono mb-2">{formatCurrency(stats.costPerAvailableRoom)}</h3>
          <div className="flex items-center text-sm font-mono text-red-500">
            <ArrowUpRight className="w-4 h-4 mr-1" />
            Requires attention
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <div className="bg-card border border-border p-6 rounded-xl lg:col-span-2">
          <h3 className="font-semibold text-lg mb-6 tracking-wide">Revenue vs Profit (YTD)</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.revenueByMonth} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4ade80" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#4ade80" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `$${val/1000}k`} />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                  itemStyle={{ fontFamily: 'var(--font-mono)' }}
                  formatter={(value: number) => [formatCurrency(value), undefined]}
                />
                <Area type="monotone" dataKey="revenue" name="Revenue" stroke="hsl(var(--primary))" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
                <Area type="monotone" dataKey="profit" name="Profit" stroke="#4ade80" strokeWidth={2} fillOpacity={1} fill="url(#colorProfit)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Insights */}
        <div className="bg-card border border-border p-6 rounded-xl flex flex-col">
          <div className="flex items-center gap-2 mb-6">
            <Lightbulb className="w-5 h-5 text-primary" />
            <h3 className="font-semibold text-lg tracking-wide">Zythera AI Insights</h3>
          </div>
          <div className="flex-1 space-y-4">
            {stats.aiInsights.map((insight, i) => (
              <div key={i} className="p-4 bg-secondary/50 rounded-lg border border-border/50 text-sm leading-relaxed">
                {insight}
              </div>
            ))}
            <div className="mt-auto pt-4">
              <button className="w-full py-3 bg-primary/10 text-primary border border-primary/20 rounded-md text-sm font-semibold hover:bg-primary/20 transition-colors">
                Generate Full Report
              </button>
            </div>
          </div>
        </div>

        {/* Cost Breakdown */}
        <div className="bg-card border border-border p-6 rounded-xl lg:col-span-3">
          <h3 className="font-semibold text-lg mb-6 tracking-wide">Cost Breakdown</h3>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.costBreakdown} layout="vertical" margin={{ top: 0, right: 50, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={true} vertical={false} />
                <XAxis type="number" hide />
                <YAxis dataKey="category" type="category" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} width={120} />
                <RechartsTooltip 
                  cursor={{fill: 'transparent'}}
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                  formatter={(value: number, name: string, props: any) => [`${formatCurrency(value)} (${props.payload.percentage}%)`, 'Cost']}
                />
                <Bar dataKey="amount" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
