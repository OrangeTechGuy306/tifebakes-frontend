"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useApp } from "@/context/AppContext";
import {
  Users,
  Phone,
  MapPin,
  FileText,
  DollarSign,
  TrendingUp,
  ArrowLeft,
  ShoppingBag,
  History,
  Printer,
  Receipt,
  Calendar,
  Sparkles
} from "lucide-react";
import Link from "next/link";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { Dialog } from "@/components/ui/Dialog";

export default function CustomerProfilePage() {
  const router = useRouter();
  const params = useParams();
  const { customers, sales, settings, user } = useApp();

  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);

  // Role Access Guard: Cashiers redirected, Owners/Attendants allowed
  useEffect(() => {
    if (user && user.role === "cashier") {
      router.push("/pos");
    }
  }, [user, router]);

  if (!user || user.role === "cashier") {
    return null;
  }

  const customerId = params.id as string;
  const customer = customers.find(c => c.id === customerId);

  if (!customer) {
    return (
      <div className="text-center py-20 bg-card rounded-2xl border border-border space-y-4">
        <Users className="h-10 w-10 text-muted-foreground mx-auto" />
        <h3 className="text-lg font-bold text-foreground">Customer Profile Not Found</h3>
        <p className="text-xs text-muted-foreground">The profile may have been deleted or the link is invalid.</p>
        <Link href="/customers" className="inline-flex items-center gap-2 text-xs font-bold text-primary hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" /> Return to Directory
        </Link>
      </div>
    );
  }

  // Get historical transactions for customer
  const customerSales = sales.filter(s => s.customerName.toLowerCase() === customer.name.toLowerCase());

  // Purchase chart data points
  const chartData = customerSales.slice().reverse().map((sale, i) => ({
    index: `Inv #${sale.id.slice(-4)}`,
    revenue: sale.total,
    date: new Date(sale.date).toLocaleDateString([], { month: "short", day: "numeric" })
  }));

  return (
    <div className="space-y-6 max-w-7xl mx-auto h-[calc(100vh-130px)] md:h-[calc(100vh-115px)] flex flex-col overflow-hidden">
      
      {/* Breadcrumbs & Header */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between shrink-0">
        <div className="space-y-1">
          <Link
            href="/customers"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-foreground transition-colors mb-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to CRM Directory
          </Link>
          <h2 className="text-2xl font-extrabold tracking-tight text-foreground flex items-center gap-2">
            <Users className="h-6 w-6 text-primary" />
            {customer.name}
          </h2>
        </div>

        <div className="text-xs font-semibold text-muted-foreground bg-muted px-4 py-2 rounded-xl border border-border/60">
          Client ID: <span className="text-foreground">{customer.id}</span>
        </div>
      </div>

      {/* Profile statistics cards */}
      <div className="grid gap-6 sm:grid-cols-3 shrink-0">
        <div className="rounded-2xl border border-border/85 bg-card p-6 shadow-2xs">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">Lifetime Spending</span>
          <span className="text-2xl font-black text-foreground mt-2 block">₦{customer.totalSpend.toLocaleString()}</span>
          <span className="text-[10px] text-muted-foreground mt-1 block">Accumulated total spendings</span>
        </div>
        <div className="rounded-2xl border border-border/85 bg-card p-6 shadow-2xs">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">Checkout Audits</span>
          <span className="text-2xl font-black text-foreground mt-2 block">{customer.totalOrders} checkouts</span>
          <span className="text-[10px] text-muted-foreground mt-1 block">Invoicing checkout counter</span>
        </div>
        <div className="rounded-2xl border border-border/85 bg-card p-6 shadow-2xs">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">Average Cart Size</span>
          <span className="text-2xl font-black text-foreground mt-2 block">
            ₦{customer.totalOrders > 0 ? Math.round(customer.totalSpend / customer.totalOrders).toLocaleString() : 0}
          </span>
          <span className="text-[10px] text-muted-foreground mt-1 block">Value per checkout receipt</span>
        </div>
      </div>

      {/* Main layout split */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 overflow-hidden">
        
        {/* Left pane: Contact details & charts */}
        <div className="lg:col-span-7 flex flex-col space-y-6 overflow-y-auto pr-1 pb-4">
          
          {/* Customer Metadata Card */}
          <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-2xs space-y-4">
            <h3 className="text-sm font-extrabold text-foreground uppercase tracking-widest border-l-2 border-primary pl-2">
              Customer Profile Details
            </h3>

            <div className="space-y-4 text-xs font-semibold">
              <div className="flex items-center gap-3">
                <div className="rounded-lg p-2 bg-muted text-muted-foreground">
                  <Phone className="h-4.5 w-4.5" />
                </div>
                <div>
                  <span className="text-[10px] text-muted-foreground uppercase tracking-wider block">Phone Number</span>
                  <span className="text-foreground font-bold mt-0.5 block">{customer.phone}</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="rounded-lg p-2 bg-muted text-muted-foreground mt-0.5">
                  <MapPin className="h-4.5 w-4.5" />
                </div>
                <div>
                  <span className="text-[10px] text-muted-foreground uppercase tracking-wider block">Delivery Address</span>
                  <span className="text-foreground font-bold mt-0.5 block leading-relaxed">{customer.address || "No delivery address logged."}</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="rounded-lg p-2 bg-muted text-muted-foreground mt-0.5">
                  <FileText className="h-4.5 w-4.5" />
                </div>
                <div>
                  <span className="text-[10px] text-muted-foreground uppercase tracking-wider block">Preference Notes</span>
                  <span className="text-foreground font-bold mt-0.5 block leading-relaxed">{customer.notes || "No custom recipes preferred."}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Spend visualization Area Chart */}
          {chartData.length > 0 && (
            <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-2xs space-y-4">
              <h3 className="text-sm font-extrabold text-foreground uppercase tracking-widest border-l-2 border-primary pl-2 flex items-center gap-2">
                <TrendingUp className="h-4.5 w-4.5 text-primary" />
                Customer Purchase Value Trend (₦)
              </h3>
              <div className="h-56 w-full pr-4">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ left: -15, top: 10 }}>
                    <defs>
                      <linearGradient id="colorCust" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(146, 64, 14, 0.05)" />
                    <XAxis dataKey="index" stroke="#888888" fontSize={9} axisLine={false} tickLine={false} />
                    <YAxis stroke="#888888" fontSize={9} axisLine={false} tickLine={false} />
                    <Tooltip formatter={(value: any) => [`₦${Number(value || 0).toLocaleString()}`, "Invoice Total"]} />
                    <Area type="monotone" dataKey="revenue" stroke="var(--color-primary)" strokeWidth={2.5} fillOpacity={1} fill="url(#colorCust)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>

        {/* Right pane: Sales Ledger past transactions */}
        <div className="lg:col-span-5 flex flex-col bg-card border border-border rounded-2xl overflow-hidden h-full">
          <div className="p-5 border-b border-border/80 bg-muted/30">
            <h3 className="font-extrabold text-foreground flex items-center gap-2">
              <History className="h-5 w-5 text-primary" />
              Checkout Invoice Ledger
            </h3>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {customerSales.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-48 text-center">
                <div className="rounded-full bg-muted p-3.5 text-muted-foreground mb-3">
                  <ShoppingBag className="h-6 w-6" />
                </div>
                <h4 className="text-sm font-semibold text-foreground">No transactions logged</h4>
                <p className="text-[11px] text-muted-foreground mt-0.5">Purchases checked out in POS will show here.</p>
              </div>
            ) : (
              customerSales.map((sale) => (
                <div key={sale.id} className="flex justify-between items-center border-b border-border/40 pb-3 gap-4">
                  <div className="min-w-0">
                    <h5 className="text-xs font-bold text-foreground truncate">{sale.id}</h5>
                    <span className="text-[10px] text-muted-foreground mt-0.5 block flex items-center gap-1">
                      <Calendar className="h-3 w-3 inline" />
                      {new Date(sale.date).toLocaleDateString()} • {sale.paymentMethod.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-extrabold text-foreground">
                      ₦{sale.total.toLocaleString()}
                    </span>
                    <button
                      onClick={() => setSelectedInvoice(sale)}
                      className="rounded-lg border border-border p-1 bg-card hover:bg-muted text-muted-foreground hover:text-foreground transition-all"
                      title="Inspect Receipt Invoice"
                    >
                      <Receipt className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* Invoice receipt inspection modal */}
      <Dialog
        isOpen={selectedInvoice !== null}
        onClose={() => setSelectedInvoice(null)}
        title="Inspect Checkout Invoice"
        size="sm"
      >
        {selectedInvoice && (
          <div className="space-y-6">
            
            {/* Thermal Invoice Print Layout */}
            <div className="border border-border/80 bg-slate-50 dark:bg-zinc-950 p-6 rounded-2xl font-mono text-xs text-foreground space-y-4 max-w-sm mx-auto shadow-inner relative overflow-hidden">
              <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-muted via-border to-muted" />

              <div className="text-center space-y-1">
                <h5 className="font-black text-sm uppercase tracking-wide">{settings.businessName}</h5>
                <p className="text-[10px] text-muted-foreground">{settings.address}</p>
                <p className="text-[10px] text-muted-foreground">Tel: {settings.phone}</p>
              </div>

              <div className="border-y border-dashed border-border/85 py-2.5 space-y-1 text-[10px]">
                <div className="flex justify-between">
                  <span>DATE: {new Date(selectedInvoice.date).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>INV NO: {selectedInvoice.id}</span>
                </div>
                <div className="flex justify-between">
                  <span>CASHIER: {selectedInvoice.cashierName}</span>
                </div>
                <div className="flex justify-between">
                  <span>CUSTOMER: {selectedInvoice.customerName}</span>
                </div>
              </div>

              {/* Items grid list */}
              <div className="space-y-2 border-b border-dashed border-border/85 pb-2.5 text-[10px]">
                <div className="grid grid-cols-12 font-bold text-muted-foreground border-b border-border/30 pb-1">
                  <span className="col-span-6">ITEM</span>
                  <span className="col-span-2 text-center">QTY</span>
                  <span className="col-span-4 text-right">TOTAL</span>
                </div>
                {selectedInvoice.items.map((it: any, i: number) => (
                  <div key={i} className="grid grid-cols-12 py-0.5">
                    <span className="col-span-6 truncate font-medium">{it.name}</span>
                    <span className="col-span-2 text-center">{it.quantity}</span>
                    <span className="col-span-4 text-right font-semibold">₦{it.total.toLocaleString()}</span>
                  </div>
                ))}
              </div>

              {/* Aggregates */}
              <div className="space-y-1.5 font-bold text-[10px]">
                <div className="flex justify-between text-muted-foreground">
                  <span>SUBTOTAL:</span>
                  <span>₦{selectedInvoice.subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>VAT ({settings.taxRate}%):</span>
                  <span>₦{selectedInvoice.tax.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm border-t border-border/40 pt-1 text-foreground">
                  <span>GRAND TOTAL:</span>
                  <span>₦{selectedInvoice.total.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-[10px] text-muted-foreground pt-1.5 border-t border-dashed border-border/60">
                  <span>PAY METHOD:</span>
                  <span className="uppercase">{selectedInvoice.paymentMethod}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>TENDERED:</span>
                  <span>₦{selectedInvoice.amountReceived.toLocaleString()}</span>
                </div>
                {selectedInvoice.paymentMethod === "cash" && (
                  <div className="flex justify-between text-success">
                    <span>CHANGE DUE:</span>
                    <span>₦{selectedInvoice.change.toLocaleString()}</span>
                  </div>
                )}
              </div>

              <div className="text-center text-[9px] text-muted-foreground pt-4 border-t border-border/20">
                *** THANK YOU FOR YOUR PATRONAGE! ***
              </div>
            </div>

            {/* Print Action Buttons */}
            <div className="flex gap-4">
              <button
                onClick={() => window.print()}
                className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-muted py-3 text-xs font-semibold hover:bg-muted/80 text-foreground transition-colors border border-border/50"
              >
                <Printer className="h-4 w-4" />
                PRINT THERMAL
              </button>
              <button
                onClick={() => setSelectedInvoice(null)}
                className="flex-1 rounded-xl bg-primary py-3 text-xs font-bold text-primary-foreground hover:bg-primary/90 transition-all"
              >
                CLOSE WINDOW
              </button>
            </div>

          </div>
        )}
      </Dialog>

    </div>
  );
}
