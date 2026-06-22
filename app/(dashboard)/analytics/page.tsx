"use client";

import React, { useState, useEffect } from "react";
import { useApp } from "@/context/AppContext";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  TrendingUp,
  Users,
  Boxes,
  PieChart as PieIcon,
  ChevronDown,
  Sparkles,
  ArrowUpRight,
  TrendingDown
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  Cell,
  PieChart,
  Pie
} from "recharts";

export default function AnalyticsPage() {
  const { sales, inventory, customers, user, analytics } = useApp();
  const router = useRouter();

  useEffect(() => {
    if (user && user.role !== "owner") {
      router.push("/pos");
    }
  }, [user, router]);

  const [selectedTimeframe, setSelectedTimeframe] = useState<"7d" | "30d" | "12m">("7d");

  if (!analytics) {
    return (
      <div className="flex h-[calc(100vh-130px)] items-center justify-center">
        <div className="flex flex-col items-center justify-center text-center space-y-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-xs font-bold text-muted-foreground">LOADING DATA FROM LIVE POSTGRESQL...</p>
        </div>
      </div>
    );
  }

  // Live Sales Trend Data
  const last7DaysSales = analytics.salesTrend["7d"];
  const last30DaysSales = analytics.salesTrend["30d"];
  const last12MonthsSales = analytics.salesTrend["12m"];

  function todayRevenueSum() {
    const todayStr = new Date().toISOString().split("T")[0];
    return sales.filter(s => s.date.startsWith(todayStr)).reduce((a, s) => a + s.total, 0);
  }

  const activeSalesData = selectedTimeframe === "7d" ? last7DaysSales : selectedTimeframe === "30d" ? last30DaysSales : last12MonthsSales;

  // Live Category contribution distribution
  const categorySales = analytics.categorySales;

  // Live Raw Materials cost list
  const inventoryDepletion = inventory.map(item => ({
    name: item.name,
    level: Math.round((item.quantity / (item.reorderLevel * 4 || 100)) * 100),
    cost: item.costPrice
  })).slice(0, 5);

  // Live Customer Loyalty Cohort growth
  const customerGrowthCurve = analytics.retentionCurve;


  return (
    <div className="space-y-6 max-w-7xl mx-auto h-[calc(100vh-130px)] md:h-[calc(100vh-115px)] flex flex-col overflow-hidden">
      
      {/* Header bar controls */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between shrink-0">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-foreground">
            Bakehouse Analytics Desk
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Visualize gross revenues, profit margin ratios, and ingredient consumption projections.
          </p>
        </div>

        {/* Timeframe selector */}
        <div className="flex rounded-xl bg-card border border-border p-1 shrink-0 shadow-2xs">
          {(["7d", "30d", "12m"] as const).map((tf) => (
            <button
              key={tf}
              onClick={() => setSelectedTimeframe(tf)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                selectedTimeframe === tf
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tf === "7d" ? "Last 7 Days" : tf === "30d" ? "Last 30 Days" : "Last 12 Months"}
            </button>
          ))}
        </div>
      </div>

      {/* Main Charts area */}
      <div className="flex-1 overflow-y-auto pr-1 pb-4 space-y-6">
        
        {/* Core Sales and Margin Area Chart */}
        <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-2xs space-y-4">
          <div className="flex justify-between items-center border-b border-border/40 pb-3">
            <h4 className="text-xs font-bold text-foreground uppercase tracking-widest flex items-center gap-2">
              <TrendingUp className="h-4.5 w-4.5 text-primary" />
              Revenue & Profit Margin Analytics (₦)
            </h4>
            <div className="flex gap-4 text-[10px] font-bold text-muted-foreground">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-primary" /> Gross Revenue</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-amber-800 dark:bg-amber-600" /> Net Profit Margin</span>
            </div>
          </div>

          <div className="h-80 w-full pr-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activeSalesData} margin={{ left: -15, top: 10 }}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorMarg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#92400E" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#92400E" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(146, 64, 14, 0.05)" />
                <XAxis dataKey="date" stroke="#888888" fontSize={9} axisLine={false} tickLine={false} />
                <YAxis stroke="#888888" fontSize={9} axisLine={false} tickLine={false} tickFormatter={(v) => `₦${v >= 1000 ? v/1000 + "k" : v}`} />
                <Tooltip formatter={(value: any) => [`₦${Number(value || 0).toLocaleString()}`, "Amount"]} />
                <Area type="monotone" dataKey="revenue" stroke="var(--color-primary)" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                <Area type="monotone" dataKey="margin" stroke="#92400E" strokeWidth={2} fillOpacity={1} fill="url(#colorMarg)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Lower Grid splits */}
        <div className="grid gap-6 md:grid-cols-2">
          
          {/* Best Selling Category Pie chart */}
          <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-2xs flex flex-col justify-between space-y-4">
            <h4 className="text-xs font-bold text-foreground uppercase tracking-widest flex items-center gap-2 border-b border-border/40 pb-3">
              <PieIcon className="h-4.5 w-4.5 text-secondary" />
              Category Contribution Ratio
            </h4>
            
            <div className="h-64 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categorySales}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {categorySales.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: any) => [`${v}%`, "Contribution"]} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-2 gap-3 text-[11px] font-semibold bg-muted/30 p-4 rounded-xl border border-border/30">
              {categorySales.map((cat, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full" style={{ backgroundColor: cat.color }} />
                  <span className="text-muted-foreground">{cat.name}: <strong className="text-foreground">{cat.value}%</strong></span>
                </div>
              ))}
            </div>
          </div>

          {/* Customer Retention Area Chart */}
          <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-2xs flex flex-col justify-between space-y-4">
            <h4 className="text-xs font-bold text-foreground uppercase tracking-widest flex items-center gap-2 border-b border-border/40 pb-3">
              <Users className="h-4.5 w-4.5 text-primary" />
              Loyalty Retention Curve (Cohort Growth)
            </h4>

            <div className="h-64 w-full pr-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={customerGrowthCurve} margin={{ left: -20, top: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(146, 64, 14, 0.05)" />
                  <XAxis dataKey="name" stroke="#888888" fontSize={9} axisLine={false} tickLine={false} />
                  <YAxis stroke="#888888" fontSize={9} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Line type="monotone" dataKey="totalUsers" stroke="var(--color-primary)" strokeWidth={2.5} dot={{ r: 4 }} name="Total CRM Base" />
                  <Line type="monotone" dataKey="returningUsers" stroke="#92400E" strokeWidth={2} dot={{ r: 4 }} name="Returning Cohorts" />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-accent/40 rounded-xl p-3 border border-primary/10 text-center">
              <p className="text-[10px] font-bold text-accent-foreground leading-relaxed flex items-center justify-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                Loyalty return indexes are up by 15.6% since social ordering optimization.
              </p>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
