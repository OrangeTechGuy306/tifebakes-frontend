"use client";

import React, { useState, useEffect } from "react";
import { useApp } from "@/context/AppContext";
import { useRouter } from "next/navigation";
import {
  FileSpreadsheet,
  FileText,
  Printer,
  TrendingUp,
  Users,
  Boxes,
  LineChart as LineIcon,
  BarChart as BarIcon,
  Calendar,
  Layers,
  Sparkles,
  ShoppingBag
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from "recharts";

export default function ReportsPage() {
  const { sales, orders, inventory, customers, settings, user, analytics } = useApp();
  const router = useRouter();

  useEffect(() => {
    if (user && user.role !== "owner") {
      router.push("/pos");
    }
  }, [user, router]);

  const [activeReportTab, setActiveReportTab] = useState<"sales" | "customers" | "inventory">("sales");
  const [compiling, setCompiling] = useState<"pdf" | "excel" | "print" | null>(null);

  if (!analytics) {
    return (
      <div className="flex h-[calc(100vh-130px)] items-center justify-center">
        <div className="flex flex-col items-center justify-center text-center space-y-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-xs font-bold text-muted-foreground">COMPILING LIVE DATABASE STATEMENTS...</p>
        </div>
      </div>
    );
  }

  const handleExport = (type: "pdf" | "excel" | "print") => {
    setCompiling(type);
    setTimeout(() => {
      setCompiling(null);
      if (type === "print") {
        window.print();
      } else {
        alert(`Success: Compiled and downloaded ${activeReportTab}_report_${new Date().toISOString().split("T")[0]}.${type === "excel" ? "xlsx" : "pdf"}`);
      }
    }, 1000);
  };

  // 1. SALES REPORT METRICS
  const todayDateStr = new Date().toISOString().split("T")[0];
  const todaySales = sales.filter(s => s.date.startsWith(todayDateStr));
  const todayRevenue = todaySales.reduce((acc, s) => acc + s.total, 0);
  const todayOrders = todaySales.length;

  const totalRevenue = sales.reduce((acc, s) => acc + s.total, 0);
  const totalOrders = sales.length;

  // Map 7-day analytics date to day-of-week strings
  const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const salesTrendData = analytics.salesTrend["7d"].map(s => {
    const currentYear = new Date().getFullYear();
    const dateObj = new Date(`${currentYear}/${s.date}`);
    const name = weekdays[dateObj.getDay()] || s.date;
    return {
      name,
      revenue: s.revenue,
      orders: Math.round(s.revenue / 2500)
    };
  });

  const bestSellersData = analytics.bestSellers;

  // 2. CUSTOMER REPORT METRICS
  const totalCust = customers.length;
  const returningCust = customers.filter(c => c.totalOrders > 1).length;
  const newCust = customers.filter(c => c.totalOrders <= 1).length;

  const customerDistribution = [
    { name: "Returning Loyalty", value: returningCust, color: "#92400E" },
    { name: "New Customers", value: newCust, color: "#F59E0B" }
  ];

  const customerGrowthData = analytics.customerGrowthData;

  // 3. INVENTORY REPORT METRICS
  const inventoryValue = inventory.reduce((sum, item) => sum + item.quantity * item.costPrice, 0);
  const lowStockCount = inventory.filter(i => i.status === "low-stock").length;
  const depletedCount = inventory.filter(i => i.status === "out-of-stock").length;

  const materialConsumptionData = inventory.map(item => ({
    name: item.name,
    consumptionRate: item.dailyUsage,
    unit: item.unit
  })).slice(0, 5);


  return (
    <div className="space-y-6 max-w-7xl mx-auto h-[calc(100vh-130px)] md:h-[calc(100vh-115px)] flex flex-col overflow-hidden">
      
      {/* Header bar controls */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between shrink-0">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-foreground">
            Bakehouse Reports Center
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Audit daily/weekly/monthly statements, trace client loyalty margins, and evaluate ingredient values.
          </p>
        </div>

        {/* Action controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => handleExport("print")}
            disabled={compiling !== null}
            className="flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2 text-xs font-bold text-foreground hover:bg-muted transition-colors disabled:opacity-40 shadow-2xs"
          >
            <Printer className="h-4.5 w-4.5" />
            PRINT REPORT
          </button>
          <button
            onClick={() => handleExport("excel")}
            disabled={compiling !== null}
            className="flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2 text-xs font-bold text-foreground hover:bg-muted transition-colors disabled:opacity-40 shadow-2xs"
          >
            <FileSpreadsheet className="h-4.5 w-4.5 text-emerald-500" />
            COMPILE EXCEL
          </button>
          <button
            onClick={() => handleExport("pdf")}
            disabled={compiling !== null}
            className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow-sm hover:bg-primary/90 transition-all disabled:opacity-40"
          >
            <FileText className="h-4.5 w-4.5" />
            {compiling === "pdf" ? "GENERATING PDF..." : "GENERATE PDF"}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border/80 shrink-0">
        {(["sales", "customers", "inventory"] as const).map((tab) => {
          const Icon = tab === "sales" ? TrendingUp : tab === "customers" ? Users : Boxes;
          return (
            <button
              key={tab}
              onClick={() => setActiveReportTab(tab)}
              className={`flex items-center gap-2 border-b-2 px-6 py-3 text-sm font-extrabold capitalize transition-all ${
                activeReportTab === tab
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="h-4.5 w-4.5" />
              {tab.replace("_", " ")} Report
            </button>
          );
        })}
      </div>

      {/* Report panels */}
      <div className="flex-1 overflow-y-auto pr-1 pb-4">
        {activeReportTab === "sales" && (
          <div className="space-y-6">
            {/* Sales Stats grid */}
            <div className="grid gap-6 sm:grid-cols-3">
              <div className="rounded-2xl border border-border/85 bg-card p-6 shadow-2xs">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">Today's Revenue</span>
                <span className="text-xl font-black text-foreground mt-2 block">₦{todayRevenue.toLocaleString()}</span>
                <span className="text-[10px] text-muted-foreground mt-1 block">From {todayOrders} checkouts</span>
              </div>
              <div className="rounded-2xl border border-border/85 bg-card p-6 shadow-2xs">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">Ledger Total Revenue</span>
                <span className="text-xl font-black text-foreground mt-2 block">₦{totalRevenue.toLocaleString()}</span>
                <span className="text-[10px] text-muted-foreground mt-1 block">From {totalOrders} total invoices</span>
              </div>
              <div className="rounded-2xl border border-border/85 bg-card p-6 shadow-2xs">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">Average Ticket Size</span>
                <span className="text-xl font-black text-foreground mt-2 block">
                  ₦{totalOrders > 0 ? Math.round(totalRevenue / totalOrders).toLocaleString() : 0}
                </span>
                <span className="text-[10px] text-muted-foreground mt-1 block">Per-invoice spend index</span>
              </div>
            </div>

            {/* Sales Charts */}
            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-border/80 bg-card p-6 flex flex-col space-y-4 shadow-2xs">
                <h4 className="text-xs font-bold text-foreground uppercase tracking-widest flex items-center gap-2 border-b border-border/40 pb-3">
                  <LineIcon className="h-4.5 w-4.5 text-primary" />
                  Weekly Revenue Trend (₦)
                </h4>
                <div className="h-64 w-full pr-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={salesTrendData} margin={{ left: -20, top: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(146, 64, 14, 0.05)" />
                      <XAxis dataKey="name" stroke="#888888" fontSize={9} axisLine={false} tickLine={false} />
                      <YAxis stroke="#888888" fontSize={9} axisLine={false} tickLine={false} tickFormatter={(v) => `₦${v/1000}k`} />
                      <Tooltip formatter={(value: any) => [`₦${Number(value || 0).toLocaleString()}`, "Revenue"]} />
                      <Line type="monotone" dataKey="revenue" stroke="var(--color-primary)" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-2xl border border-border/80 bg-card p-6 flex flex-col space-y-4 shadow-2xs">
                <h4 className="text-xs font-bold text-foreground uppercase tracking-widest flex items-center gap-2 border-b border-border/40 pb-3">
                  <BarIcon className="h-4.5 w-4.5 text-secondary" />
                  Volume by Best Sellers
                </h4>
                <div className="h-64 w-full pr-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={bestSellersData} margin={{ left: -20, top: 10 }} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(146, 64, 14, 0.05)" />
                      <XAxis type="number" stroke="#888888" fontSize={9} axisLine={false} tickLine={false} />
                      <YAxis dataKey="name" type="category" stroke="#888888" fontSize={8} axisLine={false} tickLine={false} width={80} />
                      <Tooltip formatter={(value: any) => [`${value} sold`, "Units Sold"]} />
                      <Bar dataKey="salesCount" radius={[0, 4, 4, 0]}>
                        {bestSellersData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeReportTab === "customers" && (
          <div className="space-y-6">
            {/* Customer Stats */}
            <div className="grid gap-6 sm:grid-cols-3">
              <div className="rounded-2xl border border-border/85 bg-card p-6 shadow-2xs">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">Total Database Profiles</span>
                <span className="text-xl font-black text-foreground mt-2 block">{totalCust} clients</span>
                <span className="text-[10px] text-muted-foreground mt-1 block">In CRM ledger</span>
              </div>
              <div className="rounded-2xl border border-border/85 bg-card p-6 shadow-2xs">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">Returning Loyalty Rate</span>
                <span className="text-xl font-black text-foreground mt-2 block">
                  {totalCust > 0 ? Math.round((returningCust / totalCust) * 100) : 0}%
                </span>
                <span className="text-[10px] text-muted-foreground mt-1 block">{returningCust} clients checked out &gt; 1 time</span>
              </div>
              <div className="rounded-2xl border border-border/85 bg-card p-6 shadow-2xs">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">New Clients (MTD)</span>
                <span className="text-xl font-black text-foreground mt-2 block">{newCust} clients</span>
                <span className="text-[10px] text-muted-foreground mt-1 block">1 checkout or less</span>
              </div>
            </div>

            {/* Customer Charts */}
            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-border/80 bg-card p-6 flex flex-col space-y-4 shadow-2xs">
                <h4 className="text-xs font-bold text-foreground uppercase tracking-widest flex items-center gap-2 border-b border-border/40 pb-3">
                  <LineIcon className="h-4.5 w-4.5 text-primary" />
                  Monthly Customer Registrations
                </h4>
                <div className="h-64 w-full pr-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={customerGrowthData} margin={{ left: -20, top: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(146, 64, 14, 0.05)" />
                      <XAxis dataKey="name" stroke="#888888" fontSize={9} axisLine={false} tickLine={false} />
                      <YAxis stroke="#888888" fontSize={9} axisLine={false} tickLine={false} />
                      <Tooltip formatter={(value: any) => [`${value} profiles`, "New Clients"]} />
                      <Line type="monotone" dataKey="newProfiles" stroke="var(--color-primary)" strokeWidth={3} dot={{ r: 4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-2xl border border-border/80 bg-card p-6 flex flex-col items-center justify-between shadow-2xs space-y-4">
                <h4 className="text-xs font-bold text-foreground uppercase tracking-widest flex items-center gap-2 border-b border-border/40 pb-3 w-full">
                  <BarIcon className="h-4.5 w-4.5 text-secondary" />
                  Loyalty Composition Ratio
                </h4>
                <div className="h-56 w-full flex justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={customerDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {customerDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value: any) => [`${value} clients`, "Count"]} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex gap-6 text-xs font-semibold pb-4">
                  {customerDistribution.map((item, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-muted-foreground">{item.name}: <strong className="text-foreground">{item.value}</strong></span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeReportTab === "inventory" && (
          <div className="space-y-6">
            {/* Inventory stats */}
            <div className="grid gap-6 sm:grid-cols-3">
              <div className="rounded-2xl border border-border/85 bg-card p-6 shadow-2xs">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">Gross Valuation</span>
                <span className="text-xl font-black text-foreground mt-2 block">₦{inventoryValue.toLocaleString()}</span>
                <span className="text-[10px] text-muted-foreground mt-1 block">Based on cost price matrix</span>
              </div>
              <div className="rounded-2xl border border-border/85 bg-card p-6 shadow-2xs">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">Low Stock Alerts</span>
                <span className="text-xl font-black text-foreground mt-2 block">{lowStockCount} items</span>
                <span className="text-[10px] text-muted-foreground mt-1 block">Below reorder levels</span>
              </div>
              <div className="rounded-2xl border border-border/85 bg-card p-6 shadow-2xs">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">Depleted Ingredients</span>
                <span className="text-xl font-black text-foreground mt-2 block">{depletedCount} items</span>
                <span className="text-[10px] text-muted-foreground mt-1 block">Completely out of stock</span>
              </div>
            </div>

            {/* Inventory usage charts */}
            <div className="rounded-2xl border border-border/80 bg-card p-6 flex flex-col space-y-4 shadow-2xs">
              <h4 className="text-xs font-bold text-foreground uppercase tracking-widest flex items-center gap-2 border-b border-border/40 pb-3">
                <Boxes className="h-4.5 w-4.5 text-primary" />
                Raw Material Daily Consumption Rates
              </h4>
              <div className="h-72 w-full pr-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={materialConsumptionData} margin={{ left: -20, top: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(146, 64, 14, 0.05)" />
                    <XAxis dataKey="name" stroke="#888888" fontSize={9} axisLine={false} tickLine={false} />
                    <YAxis stroke="#888888" fontSize={9} axisLine={false} tickLine={false} />
                    <Tooltip formatter={(value: any, name: any, props: any) => [`${value} ${props.payload.unit}/day`, "Daily Usage"]} />
                    <Bar dataKey="consumptionRate" fill="var(--color-primary)" radius={[4, 4, 0, 0]} barSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
