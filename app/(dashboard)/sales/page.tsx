"use client";

import React, { useState, useEffect } from "react";
import { useApp, SaleInvoice } from "@/context/AppContext";
import { useRouter } from "next/navigation";
import {
  CircleDollarSign,
  Search,
  SlidersHorizontal,
  ChevronDown,
  Printer,
  FileDown,
  X,
  Calendar,
  Receipt,
  FileSpreadsheet,
  FileText
} from "lucide-react";
import { Dialog } from "@/components/ui/Dialog";

export default function SalesPage() {
  const { sales, settings, user } = useApp();
  const router = useRouter();

  useEffect(() => {
    if (user && user.role === "attendant") {
      router.push("/pos");
    }
  }, [user, router]);

  const [searchQuery, setSearchQuery] = useState("");
  const [methodFilter, setMethodFilter] = useState<string>("all");

  // Selected invoice for detail preview modal
  const [selectedInvoice, setSelectedInvoice] = useState<SaleInvoice | null>(null);

  // Export mock visual indicators
  const [exporting, setExporting] = useState<"pdf" | "excel" | null>(null);

  // Filter match
  const filteredSales = sales.filter(sale => {
    const matchesSearch = sale.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          sale.customerName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesMethod = methodFilter === "all" || sale.paymentMethod === methodFilter;
    return matchesSearch && matchesMethod;
  });

  const totalRevenue = filteredSales.reduce((sum, s) => sum + s.total, 0);

  const handleExport = (type: "pdf" | "excel") => {
    setExporting(type);
    setTimeout(() => {
      setExporting(null);
      alert(`Success: Sales record spreadsheet compiled and downloaded as TifeBakes_Sales_${new Date().toISOString().split("T")[0]}.${type === "excel" ? "xlsx" : "pdf"}`);
    }, 1200);
  };

  const getMethodColor = (method: SaleInvoice["paymentMethod"]) => {
    switch (method) {
      case "cash":
        return "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20";
      case "pos":
        return "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20";
      case "transfer":
        return "bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-400 dark:border-indigo-500/20";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto h-[calc(100vh-130px)] md:h-[calc(100vh-115px)] flex flex-col overflow-hidden">
      
      {/* Header Board controls */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between shrink-0">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-foreground">
            Sales Invoice Ledger
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Audit historical bakery checkouts, verify payment methods, and compile ledger reports.
          </p>
        </div>

        {/* Export buttons */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => handleExport("excel")}
            disabled={exporting !== null}
            className="flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2 text-xs font-bold text-foreground hover:bg-muted transition-colors disabled:opacity-40 shadow-2xs"
          >
            <FileSpreadsheet className="h-4.5 w-4.5 text-emerald-500" />
            EXPORT EXCEL
          </button>
          <button
            onClick={() => handleExport("pdf")}
            disabled={exporting !== null}
            className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow-sm hover:bg-primary/90 transition-all disabled:opacity-40"
          >
            <FileText className="h-4.5 w-4.5" />
            {exporting === "pdf" ? "COMPILING PDF..." : "EXPORT PDF"}
          </button>
        </div>
      </div>

      {/* Aggregate Overview ribbon */}
      <div className="grid gap-4 sm:grid-cols-12 shrink-0">
        
        {/* Search */}
        <div className="sm:col-span-4 relative">
          <Search className="absolute inset-y-0 left-0.5 ml-3 my-auto h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by invoice ID or client..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-border bg-card py-2.5 pl-9 pr-3 text-xs font-semibold outline-hidden focus:border-primary focus:ring-1 focus:ring-primary transition-all"
          />
        </div>

        {/* Payment channel */}
        <div className="sm:col-span-3">
          <select
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            className="w-full rounded-xl border border-border bg-card py-2.5 px-3 text-xs font-semibold outline-hidden focus:border-primary text-foreground cursor-pointer"
          >
            <option value="all">All Payment Channels</option>
            <option value="cash">Cash</option>
            <option value="pos">POS Terminal</option>
            <option value="transfer">Bank Transfer</option>
          </select>
        </div>

        {/* Aggregates */}
        <div className="sm:col-span-5 flex justify-end items-center text-xs font-bold text-muted-foreground gap-4">
          <div className="text-right">
            <span className="text-[10px] text-muted-foreground uppercase tracking-wider block">Ledger Volume (Filtered)</span>
            <span className="text-foreground text-sm font-black mt-0.5 block">₦{totalRevenue.toLocaleString()}</span>
          </div>
          <div className="h-8 w-px bg-border/60" />
          <div>
            <span className="text-[10px] text-muted-foreground uppercase tracking-wider block">Invoices Audited</span>
            <span className="text-foreground text-sm font-black mt-0.5 block">{filteredSales.length} checkouts</span>
          </div>
        </div>

      </div>

      {/* Sales Ledger Grid list */}
      <div className="flex-1 border border-border bg-card rounded-2xl overflow-hidden flex flex-col">
        <div className="flex-1 overflow-auto">
          <table className="w-full text-left text-xs font-semibold">
            <thead className="bg-muted/80 text-[10px] text-muted-foreground uppercase tracking-widest border-b border-border/60 sticky top-0">
              <tr>
                <th className="py-4 px-6">Invoice ID</th>
                <th className="py-4 px-6">Customer</th>
                <th className="py-4 px-6">Checkout Date</th>
                <th className="py-4 px-6">Ordered Items</th>
                <th className="py-4 px-6">Payment Method</th>
                <th className="py-4 px-6">Cashier</th>
                <th className="py-4 px-6 text-right">Total Invoice</th>
                <th className="py-4 px-6 text-center">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60 text-foreground">
              {filteredSales.map((sale) => (
                <tr key={sale.id} className="hover:bg-muted/30 transition-colors">
                  <td className="py-4 px-6 font-bold text-primary">{sale.id}</td>
                  <td className="py-4 px-6 font-bold text-foreground">{sale.customerName}</td>
                  <td className="py-4 px-6 text-muted-foreground">
                    {new Date(sale.date).toLocaleString([], {
                      dateStyle: "short",
                      timeStyle: "short"
                    })}
                  </td>
                  <td className="py-4 px-6 text-muted-foreground truncate max-w-xs">
                    {sale.items.map(it => `${it.name} x${it.quantity}`).join(", ")}
                  </td>
                  <td className="py-4 px-6">
                    <span className={`rounded-full border px-2.5 py-0.5 text-[9px] font-extrabold capitalize ${getMethodColor(sale.paymentMethod)}`}>
                      {sale.paymentMethod}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-muted-foreground">{sale.cashierName}</td>
                  <td className="py-4 px-6 text-right font-extrabold text-foreground">₦{sale.total.toLocaleString()}</td>
                  <td className="py-4 px-6 text-center">
                    <button
                      onClick={() => setSelectedInvoice(sale)}
                      className="rounded-lg border border-border p-1 bg-card hover:bg-muted text-muted-foreground hover:text-foreground transition-all"
                      title="Inspect Receipt Invoice"
                    >
                      <Receipt className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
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
