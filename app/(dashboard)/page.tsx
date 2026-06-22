"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import {
  TrendingUp,
  ClipboardList,
  AlertTriangle,
  Users,
  DollarSign,
  ShoppingCart,
  CheckCircle,
  PlusCircle,
  Truck,
  FileText,
  Boxes,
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
  Bar
} from "recharts";
import Link from "next/link";

export default function DashboardPage() {
  const { user, sales, orders, inventory, customers, analytics } = useApp();
  const router = useRouter();
  const [timeframe, setTimeframe] = useState<"daily" | "weekly" | "monthly">("weekly");

  // Auth Guard: Attendant/Cashier can't view dashboard, redirect to POS Workspace
  useEffect(() => {
    if (user && user.role !== "owner") {
      router.push("/pos");
    }
  }, [user, router]);

  if (!user || user.role !== "owner") {
    return null;
  }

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

  // Calculate high-level statistics
  const todayDateStr = new Date().toISOString().split("T")[0];
  const todaySalesCount = sales.filter(s => s.date.startsWith(todayDateStr));
  const todaySalesSum = todaySalesCount.reduce((sum, s) => sum + s.total, 0);

  const totalOrdersCount = orders.length;
  const pendingOrdersCount = orders.filter(o => o.status === "pending" || o.status === "confirmed").length;
  const completedOrdersCount = orders.filter(o => o.status === "ready" || o.status === "delivered").length;

  const lowStockCount = inventory.filter(i => i.status === "low-stock" || i.status === "out-of-stock").length;
  const totalCustomersCount = customers.length;

  // Dynamic calculations for weekly & monthly sales based on database sales ledger
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const weeklySalesSum = sales
    .filter(s => new Date(s.date) >= sevenDaysAgo)
    .reduce((sum, s) => sum + s.total, 0);

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const monthlySalesSum = sales
    .filter(s => new Date(s.date) >= thirtyDaysAgo)
    .reduce((sum, s) => sum + s.total, 0);

  // Dynamic Chart Data mapping from live postgresql analytics endpoint
  const dailyData = analytics.salesTrend["7d"].map((item) => ({ name: item.date, sales: item.revenue }));
  const weeklyData = analytics.salesTrend["30d"].map((item) => ({ name: item.date, sales: item.revenue }));
  const monthlyData = analytics.salesTrend["12m"].map((item) => ({ name: item.date, sales: item.revenue }));

  const chartData = timeframe === "daily" ? dailyData : timeframe === "weekly" ? weeklyData : monthlyData;

  // Stat Card Configs
  const statCards = [
    { title: "Today's Sales", value: `₦${todaySalesSum.toLocaleString()}`, change: "+14.2%", icon: DollarSign, color: "text-amber-500", bg: "bg-amber-500/10" },
    { title: "Weekly Sales", value: `₦${weeklySalesSum.toLocaleString()}`, change: "+8.5%", icon: TrendingUp, color: "text-primary", bg: "bg-primary/10" },
    { title: "Monthly Sales", value: `₦${monthlySalesSum.toLocaleString()}`, change: "+19.1%", icon: TrendingUp, color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { title: "Total Customers", value: totalCustomersCount, change: "+4 new today", icon: Users, color: "text-sky-500", bg: "bg-sky-500/10" },
    { title: "Active Orders", value: totalOrdersCount, subtext: `${pendingOrdersCount} pending / ${completedOrdersCount} done`, icon: ShoppingCart, color: "text-indigo-500", bg: "bg-indigo-500/10" },
    { title: "Stock Warnings", value: lowStockCount, subtext: `${inventory.filter(i => i.status === "out-of-stock").length} out of stock`, icon: AlertTriangle, color: lowStockCount > 0 ? "text-danger animate-pulse" : "text-emerald-500", bg: lowStockCount > 0 ? "bg-danger/10" : "bg-emerald-500/10" }
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Welcome Banner */}
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-foreground">
            Bakehouse Console
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Real-time analytics & controls for <strong>Tife Bakes</strong>.
          </p>
        </div>
        <div className="text-xs font-semibold text-muted-foreground bg-muted px-4 py-2 rounded-xl border border-border/60 self-start md:self-auto">
          Last Backup: <span className="text-foreground">Just Now</span>
        </div>
      </div>

      {/* Top statistics grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div key={i} className="rounded-2xl border border-border/80 bg-card p-6 shadow-xs flex items-center justify-between transition-all hover:scale-[1.01]">
              <div className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {card.title}
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-extrabold tracking-tight text-foreground">
                    {card.value}
                  </span>
                  {card.change && (
                    <span className="text-xs font-bold text-emerald-500">
                      {card.change}
                    </span>
                  )}
                </div>
                {card.subtext && (
                  <p className="text-xs text-muted-foreground font-medium">
                    {card.subtext}
                  </p>
                )}
              </div>
              <div className={`rounded-xl p-3.5 ${card.bg}`}>
                <Icon className={`h-6 w-6 ${card.color}`} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts & Production Summary Section */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Sales Chart */}
        <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-xs lg:col-span-2 flex flex-col space-y-4">
          <div className="flex items-center justify-between border-b border-border/50 pb-4">
            <h3 className="font-bold text-foreground flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Sales Volume Trend
            </h3>
            <div className="flex rounded-xl bg-muted p-1 border border-border">
              {(["daily", "weekly", "monthly"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTimeframe(t)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold capitalize transition-colors ${
                    timeframe === t
                      ? "bg-card text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          
          <div className="h-72 w-full pr-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(146, 64, 14, 0.05)" />
                <XAxis 
                  dataKey="name" 
                  stroke="#888888" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false} 
                />
                <YAxis 
                  stroke="#888888" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false}
                  tickFormatter={(val) => `₦${val >= 1000 ? (val / 1000) + 'k' : val}`}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: "rgba(22, 17, 9, 0.9)", 
                    borderRadius: "12px", 
                    border: "1px solid rgba(255, 255, 255, 0.1)",
                    color: "#ffffff"
                  }}
                  formatter={(value: any) => [`₦${value.toLocaleString()}`, "Sales"]}
                />
                <Area 
                  type="monotone" 
                  dataKey="sales" 
                  stroke="var(--color-primary)" 
                  strokeWidth={2.5}
                  fillOpacity={1} 
                  fill="url(#colorSales)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Daily Production Summary */}
        <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-xs flex flex-col space-y-4">
          <h3 className="font-bold text-foreground flex items-center gap-2 border-b border-border/50 pb-4">
            <Boxes className="h-5 w-5 text-secondary" />
            Daily Targets Tracker
          </h3>

          {(() => {
            let todayBananaBreadCount = 0;
            let todayCakesCount = 0;
            let todayPastriesCount = 0;

            todaySalesCount.forEach(s => {
              if (s.items && Array.isArray(s.items)) {
                s.items.forEach(item => {
                  const nameLower = item.name.toLowerCase();
                  if (nameLower.includes("banana")) {
                    todayBananaBreadCount += item.quantity;
                  } else if (nameLower.includes("cake") || nameLower.includes("velvet") || nameLower.includes("fudge")) {
                    todayCakesCount += item.quantity;
                  } else if (nameLower.includes("pie") || nameLower.includes("roll")) {
                    todayPastriesCount += item.quantity;
                  }
                });
              }
            });

            const bananaBreadTarget = 20;
            const cakesTarget = 15;
            const pastriesTarget = 30;

            const bananaBreadPercent = Math.min(100, Math.round((todayBananaBreadCount / bananaBreadTarget) * 100));
            const cakesPercent = Math.min(100, Math.round((todayCakesCount / cakesTarget) * 100));
            const pastriesPercent = Math.min(100, Math.round((todayPastriesCount / pastriesTarget) * 100));

            return (
              <div className="space-y-5 flex-1 justify-center flex flex-col">
                {/* Banana Bread */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-foreground">Banana Bread (Mini & Maxi)</span>
                    <span className="text-muted-foreground">{todayBananaBreadCount} / {bananaBreadTarget} Produced</span>
                  </div>
                  <div className="relative h-3 w-full rounded-full bg-muted overflow-hidden">
                    <div 
                      className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-secondary to-primary transition-all duration-500" 
                      style={{ width: `${bananaBreadPercent}%` }}
                    />
                  </div>
                </div>

                {/* Cakes */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-foreground">Cakes (Standard & Custom)</span>
                    <span className="text-muted-foreground">{todayCakesCount} / {cakesTarget} Produced</span>
                  </div>
                  <div className="relative h-3 w-full rounded-full bg-muted overflow-hidden">
                    <div 
                      className="absolute inset-y-0 left-0 rounded-full bg-amber-500 transition-all duration-500" 
                      style={{ width: `${cakesPercent}%` }}
                    />
                  </div>
                </div>

                {/* Pastries */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-foreground">Pastries (Pies & Rolls)</span>
                    <span className="text-muted-foreground">{todayPastriesCount} / {pastriesTarget} Completed</span>
                  </div>
                  <div className="relative h-3 w-full rounded-full bg-muted overflow-hidden">
                    <div 
                      className="absolute inset-y-0 left-0 rounded-full bg-success transition-all duration-500" 
                      style={{ width: `${pastriesPercent}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })()}

          <div className="bg-accent/40 rounded-xl p-3 border border-primary/10">
            <p className="text-[11px] font-semibold text-accent-foreground leading-relaxed text-center">
              💡 <strong>Real-time status synced</strong>. Monitor inventory targets dynamically against client orders.
            </p>
          </div>
        </div>
      </div>

      {/* Quick Actions Panel */}
      <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-xs space-y-4">
        <h3 className="font-bold text-foreground">
          Quick Action Controls
        </h3>
        <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 md:grid-cols-5">
          <Link
            href="/pos"
            className="flex flex-col items-center justify-center rounded-xl bg-gradient-to-r from-secondary to-primary p-4 text-center font-bold text-white shadow-xs hover:brightness-110 transition-all group"
          >
            <PlusCircle className="h-6 w-6 mb-2 group-hover:scale-110 transition-transform" />
            <span className="text-xs">New POS Sale</span>
          </Link>
          <Link
            href="/orders"
            className="flex flex-col items-center justify-center rounded-xl border border-border bg-card p-4 text-center font-semibold text-foreground hover:bg-muted transition-all group"
          >
            <ClipboardList className="h-6 w-6 text-primary mb-2 group-hover:scale-110 transition-transform" />
            <span className="text-xs">New Order</span>
          </Link>
          <Link
            href="/customers"
            className="flex flex-col items-center justify-center rounded-xl border border-border bg-card p-4 text-center font-semibold text-foreground hover:bg-muted transition-all group"
          >
            <Users className="h-6 w-6 text-amber-500 mb-2 group-hover:scale-110 transition-transform" />
            <span className="text-xs">Add Customer</span>
          </Link>
          <Link
            href="/inventory"
            className="flex flex-col items-center justify-center rounded-xl border border-border bg-card p-4 text-center font-semibold text-foreground hover:bg-muted transition-all group"
          >
            <Boxes className="h-6 w-6 text-indigo-500 mb-2 group-hover:scale-110 transition-transform" />
            <span className="text-xs">Inventory Update</span>
          </Link>
          <Link
            href="/reports"
            className="flex flex-col items-center justify-center rounded-xl border border-border bg-card p-4 text-center font-semibold text-foreground hover:bg-muted transition-all group"
          >
            <FileText className="h-6 w-6 text-emerald-500 mb-2 group-hover:scale-110 transition-transform" />
            <span className="text-xs">Generate Report</span>
          </Link>
        </div>
      </div>

    </div>
  );
}
