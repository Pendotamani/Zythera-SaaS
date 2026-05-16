import { Router, type IRouter } from "express";

const router: IRouter = Router();

router.get("/dashboard/stats", async (_req, res): Promise<void> => {
  const revenueByMonth = [
    { month: "Jul", revenue: 284000, profit: 71000 },
    { month: "Aug", revenue: 312000, profit: 86000 },
    { month: "Sep", revenue: 298000, profit: 79000 },
    { month: "Oct", revenue: 276000, profit: 65000 },
    { month: "Nov", revenue: 241000, profit: 52000 },
    { month: "Dec", revenue: 318000, profit: 94000 },
    { month: "Jan", revenue: 229000, profit: 43000 },
    { month: "Feb", revenue: 247000, profit: 58000 },
    { month: "Mar", revenue: 273000, profit: 68000 },
    { month: "Apr", revenue: 305000, profit: 82000 },
    { month: "May", revenue: 334000, profit: 98000 },
    { month: "Jun", revenue: 351000, profit: 107000 },
  ];

  const costBreakdown = [
    { category: "Labor & Staffing", amount: 124000, percentage: 38.5 },
    { category: "F&B Operations", amount: 58000, percentage: 18.0 },
    { category: "Property & Utilities", amount: 47000, percentage: 14.6 },
    { category: "Marketing & Sales", amount: 32000, percentage: 9.9 },
    { category: "Technology & PMS", amount: 18000, percentage: 5.6 },
    { category: "Other Operating", amount: 43000, percentage: 13.4 },
  ];

  const aiInsights = [
    "Revenue per available room is up 12% vs same period last year — rate optimization is working.",
    "Labor costs at 38.5% of revenue are above the 35% industry benchmark. Consider cross-training staff to reduce overtime dependency.",
    "Weekend occupancy is 94% while weekday sits at 61%. A mid-week corporate rate package could unlock $18K–24K in incremental monthly revenue.",
    "F&B margin has improved 3.2 points since introducing dynamic menu pricing — extend this to minibar pricing.",
    "Channel mix: OTA bookings at 54% are eroding margin by ~$28/room vs direct. A direct booking incentive campaign is recommended.",
  ];

  res.json({
    revenueThisMonth: 351000,
    revenueLastMonth: 334000,
    revenueTrend: 5.1,
    occupancyRate: 78.4,
    avgDailyRate: 287,
    costPerAvailableRoom: 122,
    netProfit: 107000,
    aiInsights,
    revenueByMonth,
    costBreakdown,
  });
});

export default router;
