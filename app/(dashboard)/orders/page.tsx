"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useApp, Order } from "@/context/AppContext";
import {
  ClipboardList,
  Plus,
  Search,
  Calendar,
  Phone,
  MessageCircle,
  Globe,
  PlusCircle,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  X,
  FileText
} from "lucide-react";
import { Dialog } from "@/components/ui/Dialog";
import { motion, AnimatePresence } from "framer-motion";

export default function OrdersPage() {
  const { orders, addOrder, updateOrderStatus, deleteOrder, user } = useApp();
  const router = useRouter();

  // Role Access Guard: Cashiers redirected, Owners/Attendants allowed
  useEffect(() => {
    if (user && user.role === "cashier") {
      router.push("/pos");
    }
  }, [user, router]);

  const [activeDragCol, setActiveDragCol] = useState<string | null>(null);

  const handleDragStart = (e: React.DragEvent, id: string) => {
    e.dataTransfer.setData("text/plain", id);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent, colKey: string) => {
    e.preventDefault();
    if (activeDragCol !== colKey) {
      setActiveDragCol(colKey);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setActiveDragCol(null);
  };

  const handleDrop = (e: React.DragEvent, status: Order["status"]) => {
    e.preventDefault();
    setActiveDragCol(null);
    const id = e.dataTransfer.getData("text/plain");
    if (id) {
      updateOrderStatus(id, status);
    }
  };

  if (!user || user.role === "cashier") {
    return null;
  }

  const [viewMode, setViewMode] = useState<"kanban" | "list">("kanban");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sourceFilter, setSourceFilter] = useState<string>("all");

  // New Order Form state
  const [newOrderOpen, setNewOrderOpen] = useState(false);
  const [custName, setCustName] = useState("");
  const [custPhone, setCustPhone] = useState("");
  const [prodOrdered, setProdOrdered] = useState("");
  const [qty, setQty] = useState(1);
  const [amt, setAmt] = useState("");
  const [pickupDate, setPickupDate] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [source, setSource] = useState<Order["source"]>("walk-in");

  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!custName || !custPhone || !prodOrdered || !amt) return;

    addOrder({
      customerName: custName,
      phoneNumber: custPhone,
      productOrdered: prodOrdered,
      quantity: Number(qty),
      amount: parseFloat(amt) || 0,
      pickupDate,
      deliveryDate,
      source,
      status: "pending"
    });

    setNewOrderOpen(false);
    
    // Reset fields
    setCustName("");
    setCustPhone("");
    setProdOrdered("");
    setQty(1);
    setAmt("");
    setPickupDate("");
    setDeliveryDate("");
    setSource("walk-in");
  };

  // Search & Filters matching
  const filteredOrders = orders.filter(o => {
    const matchesSearch = o.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          o.productOrdered.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          o.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || o.status === statusFilter;
    const matchesSource = sourceFilter === "all" || o.source === sourceFilter;
    return matchesSearch && matchesStatus && matchesSource;
  });

  const getSourceIcon = (src: Order["source"]) => {
    switch (src) {
      case "whatsapp":
        return <MessageCircle className="h-3.5 w-3.5 text-emerald-500" />;
      case "instagram":
        return (
          <svg className="h-3.5 w-3.5 text-pink-500" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
            <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
          </svg>
        );
      case "facebook":
        return (
          <svg className="h-3.5 w-3.5 text-blue-600" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c4.56-.93 8-4.96 8-9.75z"/>
          </svg>
        );
      case "website":
        return <Globe className="h-3.5 w-3.5 text-indigo-500" />;
      case "phone":
        return <Phone className="h-3.5 w-3.5 text-amber-500" />;
      default:
        return <ClipboardList className="h-3.5 w-3.5 text-muted-foreground" />;
    }
  };

  const getStatusColor = (status: Order["status"]) => {
    switch (status) {
      case "pending":
        return "bg-slate-100 text-slate-700 border-slate-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700";
      case "confirmed":
        return "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20";
      case "baking":
        return "bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-500/10 dark:text-orange-400 dark:border-orange-500/20";
      case "ready":
        return "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20";
      case "delivered":
        return "bg-sky-100 text-sky-800 border-sky-200 dark:bg-sky-500/10 dark:text-sky-400 dark:border-sky-500/20";
      case "cancelled":
        return "bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  // Kanban workflow stages
  const kanbanColumns = [
    { key: "pending", name: "Pending Orders" },
    { key: "confirmed", name: "Confirmed" },
    { key: "baking", name: "Baking Queue" },
    { key: "ready", name: "Ready for Pickup" },
    { key: "delivered", name: "Delivered" }
  ] as const;

  // Move card left or right in state
  const handleShiftStatus = (order: Order, direction: "next" | "prev") => {
    const statusOrder: Order["status"][] = ["pending", "confirmed", "baking", "ready", "delivered"];
    const curIndex = statusOrder.indexOf(order.status);
    if (direction === "next" && curIndex < statusOrder.length - 1) {
      updateOrderStatus(order.id, statusOrder[curIndex + 1]);
    } else if (direction === "prev" && curIndex > 0) {
      updateOrderStatus(order.id, statusOrder[curIndex - 1]);
    }
  };

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto h-[calc(100vh-130px)] md:h-[calc(100vh-115px)] flex flex-col overflow-hidden">
      
      {/* Top Banner Control Board */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between shrink-0">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-foreground">
            Bakehouse Orders Queue
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Manage bakery production queues, WhatsApp placement tracks, and delivery workflows.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* List vs Kanban Switcher */}
          <div className="flex rounded-xl bg-muted p-1 border border-border">
            <button
              onClick={() => setViewMode("kanban")}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                viewMode === "kanban" ? "bg-card text-foreground shadow-xs" : "text-muted-foreground"
              }`}
            >
              Kanban Board
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                viewMode === "list" ? "bg-card text-foreground shadow-xs" : "text-muted-foreground"
              }`}
            >
              List View
            </button>
          </div>

          <button
            onClick={() => setNewOrderOpen(true)}
            className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow-sm hover:bg-primary/90 transition-all"
          >
            <Plus className="h-4.5 w-4.5" />
            NEW ORDER
          </button>
        </div>
      </div>

      {/* Filter Options bar */}
      <div className="grid gap-3 grid-cols-2 md:grid-cols-4 bg-card border border-border/80 p-4 rounded-2xl shadow-2xs shrink-0">
        <div className="relative col-span-2 md:col-span-1">
          <Search className="absolute inset-y-0 left-0.5 ml-3 my-auto h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by customer/item..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-border bg-background py-2 pl-9 pr-3 text-xs font-semibold outline-hidden focus:border-primary focus:ring-1 focus:ring-primary transition-all"
          />
        </div>

        <div>
          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="w-full rounded-xl border border-border bg-background py-2 px-3 text-xs font-semibold outline-hidden focus:border-primary cursor-pointer text-foreground"
          >
            <option value="all">All Placement Channels</option>
            <option value="walk-in">Walk-in</option>
            <option value="whatsapp">WhatsApp</option>
            <option value="phone">Phone Call</option>
            <option value="instagram">Instagram</option>
            <option value="facebook">Facebook</option>
            <option value="website">Website</option>
          </select>
        </div>

        <div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-xl border border-border bg-background py-2 px-3 text-xs font-semibold outline-hidden focus:border-primary cursor-pointer text-foreground animate-in fade-in"
          >
            <option value="all">All Production States</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="baking">Baking</option>
            <option value="ready">Ready</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <div className="flex items-center justify-end text-[11px] font-bold text-muted-foreground">
          Showing {filteredOrders.length} of {orders.length} orders
        </div>
      </div>

      {/* Main Board view panel */}
      <div className="flex-1 overflow-hidden">
        {viewMode === "kanban" ? (
          /* Kanban Board Scroll Container */
          <div className="h-full overflow-x-auto overflow-y-hidden pb-4 pr-1">
            <div className="flex gap-4 min-w-[1200px] h-full">
              {kanbanColumns.map((col) => {
                const columnOrders = filteredOrders.filter(o => o.status === col.key);
                return (
                  <div
                    key={col.key}
                    onDragOver={(e) => handleDragOver(e, col.key)}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => handleDrop(e, col.key)}
                    className={`flex-1 flex flex-col rounded-2xl p-4 h-full overflow-hidden transition-all duration-200 ${
                      activeDragCol === col.key
                        ? "bg-primary/10 border-2 border-dashed border-primary/50 shadow-md scale-[1.01]"
                        : "bg-muted/40 dark:bg-zinc-950/30 border border-border/60"
                    }`}
                  >
                    {/* Lane Header */}
                    <div className="flex items-center justify-between border-b border-border/40 pb-3 mb-4 shrink-0">
                      <span className="text-xs font-bold text-foreground flex items-center gap-2">
                        {col.name}
                        <span className="rounded-md bg-muted px-2 py-0.5 text-[10px] font-extrabold text-muted-foreground">
                          {columnOrders.length}
                        </span>
                      </span>
                    </div>

                    {/* Lane Scrollable body */}
                    <div className="flex-1 overflow-y-auto space-y-3 pr-1 pb-4">
                      <AnimatePresence initial={false}>
                        {columnOrders.map((order) => (
                          <motion.div
                            key={order.id}
                            layout
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, x: -30 }}
                          >
                            <div
                              draggable
                              onDragStart={(e) => handleDragStart(e, order.id)}
                              className="rounded-xl border border-border/80 bg-card p-4 shadow-3xs flex flex-col space-y-3 relative group hover:border-primary/30 transition-all duration-200 cursor-grab active:cursor-grabbing"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-extrabold text-primary tracking-wide">
                                  {order.id}
                                </span>
                                <span className="flex items-center gap-1.5 rounded-full bg-accent px-2 py-0.5 text-[9px] font-extrabold text-accent-foreground capitalize border border-primary/10">
                                  {getSourceIcon(order.source)}
                                  {order.source}
                                </span>
                              </div>

                              <div>
                                <h4 className="text-xs font-bold text-foreground tracking-tight leading-snug">
                                  {order.customerName}
                                </h4>
                                <p className="text-[11px] font-semibold text-muted-foreground leading-normal mt-1 block">
                                  {order.productOrdered}
                                </p>
                              </div>

                              {/* Metadata */}
                              <div className="text-[9px] font-bold text-muted-foreground space-y-1 bg-muted/40 p-2 rounded-lg border border-border/30">
                                <div className="flex items-center justify-between">
                                  <span className="flex items-center gap-1">
                                    <Calendar className="h-3 w-3 text-muted-foreground" />
                                    Due:
                                  </span>
                                  <span className="text-foreground">
                                    {order.pickupDate || order.deliveryDate || "N/A"}
                                  </span>
                                </div>
                                <div className="flex items-center justify-between border-t border-border/20 pt-1">
                                  <span>Total Value:</span>
                                  <span className="text-foreground">₦{order.amount.toLocaleString()}</span>
                                </div>
                              </div>

                              {/* Kanban Control Arrows (touch-ready status modifications) */}
                              <div className="flex justify-between items-center border-t border-border/30 pt-2.5 mt-1 shrink-0">
                                <button
                                  onClick={() => handleShiftStatus(order, "prev")}
                                  disabled={order.status === "pending"}
                                  className="rounded-lg border border-border/80 bg-background p-1.5 hover:bg-muted text-muted-foreground hover:text-foreground transition-colors disabled:opacity-30"
                                  title="Backtrack workflow stage"
                                >
                                  <ChevronLeft className="h-4 w-4" />
                                </button>
                                
                                <button
                                  onClick={() => deleteOrder(order.id)}
                                  className="text-[10px] font-bold text-muted-foreground hover:text-danger hover:underline transition-colors"
                                >
                                  Cancel
                                </button>

                                <button
                                  onClick={() => handleShiftStatus(order, "next")}
                                  disabled={order.status === "delivered"}
                                  className="rounded-lg border border-border/80 bg-background p-1.5 hover:bg-muted text-muted-foreground hover:text-foreground transition-colors disabled:opacity-30"
                                  title="Advance workflow stage"
                                >
                                  <ChevronRight className="h-4 w-4" />
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* List View Data Grid */
          <div className="h-full border border-border bg-card rounded-2xl overflow-hidden flex flex-col">
            <div className="flex-1 overflow-auto">
              <table className="w-full text-left text-xs font-semibold">
                <thead className="bg-muted/80 text-[10px] text-muted-foreground uppercase tracking-widest border-b border-border/60 sticky top-0">
                  <tr>
                    <th className="py-4 px-6">ID</th>
                    <th className="py-4 px-6">Customer</th>
                    <th className="py-4 px-6">Source</th>
                    <th className="py-4 px-6">Ordered Items</th>
                    <th className="py-4 px-6">Due Date</th>
                    <th className="py-4 px-6">Status</th>
                    <th className="py-4 px-6 text-right">Amount</th>
                    <th className="py-4 px-6 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60 text-foreground">
                  {filteredOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-muted/30 transition-colors">
                      <td className="py-4 px-6 font-bold text-primary">{order.id}</td>
                      <td className="py-4 px-6">
                        <div>
                          <div className="font-bold text-foreground">{order.customerName}</div>
                          <div className="text-[10px] text-muted-foreground mt-0.5">{order.phoneNumber}</div>
                        </div>
                      </td>
                      <td className="py-4 px-6 capitalize">
                        <span className="flex items-center gap-1.5">
                          {getSourceIcon(order.source)}
                          {order.source}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-muted-foreground">{order.productOrdered}</td>
                      <td className="py-4 px-6">{order.pickupDate || order.deliveryDate || "Today"}</td>
                      <td className="py-4 px-6">
                        <span className={`rounded-full border px-2.5 py-0.5 text-[9px] font-extrabold capitalize ${getStatusColor(order.status)}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right font-extrabold">₦{order.amount.toLocaleString()}</td>
                      <td className="py-4 px-6 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleShiftStatus(order, "next")}
                            disabled={order.status === "delivered"}
                            className="rounded-lg border border-border p-1 bg-card hover:bg-muted text-muted-foreground hover:text-foreground disabled:opacity-40"
                          >
                            <ChevronRight className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => deleteOrder(order.id)}
                            className="rounded-lg border border-border p-1 hover:bg-danger/10 hover:text-danger hover:border-danger/30 text-muted-foreground"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* New Order Builder Dialog modal */}
      <Dialog
        isOpen={newOrderOpen}
        onClose={() => setNewOrderOpen(false)}
        title="Add Social / Custom Order"
        size="md"
      >
        <form onSubmit={handleCreateOrder} className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="text-xs font-bold text-muted-foreground uppercase block mb-1">Customer Name</label>
            <input
              type="text"
              required
              value={custName}
              onChange={(e) => setCustName(e.target.value)}
              placeholder="e.g. Chioma Adeleke"
              className="w-full rounded-xl border border-border bg-background py-2.5 px-3 text-sm font-medium outline-hidden focus:border-primary"
            />
          </div>
          
          <div>
            <label className="text-xs font-bold text-muted-foreground uppercase block mb-1">Phone Number</label>
            <input
              type="tel"
              required
              value={custPhone}
              onChange={(e) => setCustPhone(e.target.value)}
              placeholder="e.g. 08031234567"
              className="w-full rounded-xl border border-border bg-background py-2.5 px-3 text-sm font-medium outline-hidden focus:border-primary"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-muted-foreground uppercase block mb-1">Order Placement Channel</label>
            <select
              value={source}
              onChange={(e) => setSource(e.target.value as Order["source"])}
              className="w-full rounded-xl border border-border bg-background py-2.5 px-3 text-sm font-medium outline-hidden focus:border-primary text-foreground"
            >
              <option value="walk-in">Walk-in</option>
              <option value="whatsapp">WhatsApp Message</option>
              <option value="phone">Phone Call</option>
              <option value="instagram">Instagram DM</option>
              <option value="facebook">Facebook Page</option>
              <option value="website">Website Portal</option>
            </select>
          </div>

          <div className="col-span-2">
            <label className="text-xs font-bold text-muted-foreground uppercase block mb-1">Product Description</label>
            <input
              type="text"
              required
              value={prodOrdered}
              onChange={(e) => setProdOrdered(e.target.value)}
              placeholder="e.g. Chocolate Fudge Cake x1 (Write: 'Happy Birthday')"
              className="w-full rounded-xl border border-border bg-background py-2.5 px-3 text-sm font-medium outline-hidden focus:border-primary"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-muted-foreground uppercase block mb-1">Quantity</label>
            <input
              type="number"
              required
              min={1}
              value={qty}
              onChange={(e) => setQty(Number(e.target.value))}
              className="w-full rounded-xl border border-border bg-background py-2.5 px-3 text-sm font-medium outline-hidden focus:border-primary"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-muted-foreground uppercase block mb-1">Amount Due (₦)</label>
            <input
              type="number"
              required
              value={amt}
              onChange={(e) => setAmt(e.target.value)}
              placeholder="e.g. 6000"
              className="w-full rounded-xl border border-border bg-background py-2.5 px-3 text-sm font-medium outline-hidden focus:border-primary"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-muted-foreground uppercase block mb-1">Pickup Date</label>
            <input
              type="date"
              value={pickupDate}
              onChange={(e) => setPickupDate(e.target.value)}
              className="w-full rounded-xl border border-border bg-background py-2.5 px-3 text-sm font-medium outline-hidden focus:border-primary"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-muted-foreground uppercase block mb-1">Delivery Date (if shipping)</label>
            <input
              type="date"
              value={deliveryDate}
              onChange={(e) => setDeliveryDate(e.target.value)}
              className="w-full rounded-xl border border-border bg-background py-2.5 px-3 text-sm font-medium outline-hidden focus:border-primary"
            />
          </div>

          <button
            type="submit"
            className="col-span-2 w-full rounded-xl bg-primary py-3.5 px-4 text-xs font-bold text-primary-foreground shadow-sm hover:bg-primary/90 transition-all mt-2"
          >
            DISPATCH ORDER TO PRODUCTION
          </button>
        </form>
      </Dialog>

    </div>
  );
}
