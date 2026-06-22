"use client";

import React, { useState, useEffect } from "react";
import { useApp, RawMaterial } from "@/context/AppContext";
import { useRouter } from "next/navigation";
import {
  Boxes,
  Plus,
  Search,
  AlertTriangle,
  History,
  TrendingDown,
  TrendingUp,
  SlidersHorizontal,
  ChevronDown,
  ShieldCheck,
  Zap,
  Trash2,
  Settings
} from "lucide-react";
import { Dialog } from "@/components/ui/Dialog";

export default function InventoryPage() {
  const {
    inventory,
    inventoryLogs,
    restockMaterial,
    adjustMaterial,
    addInventoryItem,
    deleteInventoryItem,
    user
  } = useApp();
  
  const router = useRouter();

  useEffect(() => {
    if (user && user.role !== "owner") {
      router.push("/pos");
    }
  }, [user, router]);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Adjust / Restock Modal States
  const [qtyModalOpen, setQtyModalOpen] = useState(false);
  const [selectedMaterial, setSelectedMaterial] = useState<RawMaterial | null>(null);
  const [modalAction, setModalAction] = useState<"restock" | "adjust">("restock");
  const [inputQty, setInputQty] = useState("");

  // Add Item Modal States
  const [newItemOpen, setNewItemOpen] = useState(false);
  const [name, setName] = useState("");
  const [qty, setQty] = useState("");
  const [usage, setUsage] = useState("");
  const [unit, setUnit] = useState("kg");
  const [cost, setCost] = useState("");
  const [reorder, setReorder] = useState("");

  // Log View State
  const [logsOpen, setLogsOpen] = useState(false);

  // Filter match
  const filteredInventory = inventory.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Calculate stats
  const lowStockItems = inventory.filter(i => i.status === "low-stock");
  const outOfStockItems = inventory.filter(i => i.status === "out-of-stock");

  const totalValue = inventory.reduce((acc, item) => acc + item.quantity * item.costPrice, 0);

  const getStatusBadge = (status: RawMaterial["status"]) => {
    switch (status) {
      case "in-stock":
        return "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20";
      case "low-stock":
        return "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20 animate-pulse";
      case "out-of-stock":
        return "bg-danger/10 text-danger border-danger/20";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const handleOpenQtyModal = (item: RawMaterial, action: "restock" | "adjust") => {
    setSelectedMaterial(item);
    setModalAction(action);
    setInputQty("");
    setQtyModalOpen(true);
  };

  const handleQtySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMaterial || !inputQty) return;

    const val = parseFloat(inputQty);
    if (isNaN(val)) return;

    if (modalAction === "restock") {
      restockMaterial(selectedMaterial.id, val);
    } else {
      adjustMaterial(selectedMaterial.id, val);
    }

    setQtyModalOpen(false);
  };

  const handleCreateItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !qty || !usage || !cost || !reorder) return;

    addInventoryItem({
      name,
      quantity: parseFloat(qty),
      dailyUsage: parseFloat(usage),
      unit,
      costPrice: parseFloat(cost),
      reorderLevel: parseFloat(reorder)
    });

    setNewItemOpen(false);
    
    // Clear
    setName("");
    setQty("");
    setUsage("");
    setUnit("kg");
    setCost("");
    setReorder("");
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this raw material from inventory list?")) {
      deleteInventoryItem(id);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto h-[calc(100vh-130px)] md:h-[calc(100vh-115px)] flex flex-col overflow-hidden">
      
      {/* Header bar */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between shrink-0">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-foreground">
            Bakehouse Raw Materials
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Monitor baking parameters, record flour/sugar replenishments, and trace raw cost valuations.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setLogsOpen(true)}
            className="flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2 text-xs font-bold text-foreground hover:bg-muted transition-colors shadow-2xs"
          >
            <History className="h-4.5 w-4.5" />
            STOCK LOGS
          </button>
          <button
            onClick={() => setNewItemOpen(true)}
            className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow-sm hover:bg-primary/90 transition-all"
          >
            <Plus className="h-4.5 w-4.5" />
            ADD INGREDIENT
          </button>
        </div>
      </div>

      {/* Critical Stock Alert banners */}
      {(lowStockItems.length > 0 || outOfStockItems.length > 0) && (
        <div className="grid gap-4 sm:grid-cols-2 shrink-0 animate-in fade-in">
          {outOfStockItems.length > 0 && (
            <div className="flex items-center gap-3 rounded-2xl border border-danger/20 bg-danger/10 p-4 text-xs font-semibold text-danger">
              <AlertTriangle className="h-5 w-5 text-danger shrink-0 animate-bounce" />
              <div>
                <strong>CRITICAL: Out of Stock Alert!</strong>
                <p className="text-[10px] text-danger/80 mt-0.5 font-medium">
                  {outOfStockItems.map(i => i.name).join(", ")} completely depleted. Refill immediately to avoid baking disruption!
                </p>
              </div>
            </div>
          )}

          {lowStockItems.length > 0 && (
            <div className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-500/10 p-4 text-xs font-semibold text-amber-800 dark:text-amber-400">
              <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0" />
              <div>
                <strong>Stock Threshold Alert!</strong>
                <p className="text-[10px] text-amber-800/80 dark:text-amber-400/80 mt-0.5 font-medium">
                  {lowStockItems.map(i => i.name).join(", ")} fell below reorder limits. Replenishment advised.
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Filter and stats overview row */}
      <div className="grid gap-4 sm:grid-cols-12 shrink-0">
        
        {/* Search input */}
        <div className="sm:col-span-4 relative">
          <Search className="absolute inset-y-0 left-0.5 ml-3 my-auto h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search ingredients..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-border bg-card py-2.5 pl-9 pr-3 text-xs font-semibold outline-hidden focus:border-primary focus:ring-1 focus:ring-primary transition-all"
          />
        </div>

        {/* Status selector */}
        <div className="sm:col-span-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-xl border border-border bg-card py-2.5 px-3 text-xs font-semibold outline-hidden focus:border-primary text-foreground cursor-pointer"
          >
            <option value="all">All Stock Statuses</option>
            <option value="in-stock">In Stock</option>
            <option value="low-stock">Low Stock</option>
            <option value="out-of-stock">Depleted (Out of Stock)</option>
          </select>
        </div>

        {/* Aggregate Value display */}
        <div className="sm:col-span-5 flex justify-end items-center text-xs font-bold text-muted-foreground gap-4">
          <div className="text-right">
            <span className="text-[10px] text-muted-foreground uppercase tracking-wider block">Raw Inventory Value</span>
            <span className="text-foreground text-sm font-black mt-0.5 block">₦{totalValue.toLocaleString()}</span>
          </div>
          <div className="h-8 w-px bg-border/60" />
          <div>
            <span className="text-[10px] text-muted-foreground uppercase tracking-wider block">Active Ingredients</span>
            <span className="text-foreground text-sm font-black mt-0.5 block">{inventory.length} materials</span>
          </div>
        </div>

      </div>

      {/* Materials Table list */}
      <div className="flex-1 border border-border bg-card rounded-2xl overflow-hidden flex flex-col">
        <div className="flex-1 overflow-auto">
          <table className="w-full text-left text-xs font-semibold">
            <thead className="bg-muted/80 text-[10px] text-muted-foreground uppercase tracking-widest border-b border-border/60 sticky top-0">
              <tr>
                <th className="py-4 px-6">Material Name</th>
                <th className="py-4 px-6">Quantity</th>
                <th className="py-4 px-6">Status</th>
                <th className="py-4 px-6">Daily Usage</th>
                <th className="py-4 px-6">Est. Days Remaining</th>
                <th className="py-4 px-6 text-right">Cost per Unit</th>
                <th className="py-4 px-6 text-right">Reorder Level</th>
                <th className="py-4 px-6 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60 text-foreground">
              {filteredInventory.map((item) => {
                const daysRemaining = item.dailyUsage > 0 ? Math.floor(item.quantity / item.dailyUsage) : Infinity;
                return (
                  <tr key={item.id} className="hover:bg-muted/30 transition-colors">
                    <td className="py-4 px-6 font-bold text-foreground">{item.name}</td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-1">
                        <span className="font-extrabold text-foreground">{item.quantity}</span>
                        <span className="text-[10px] text-muted-foreground">{item.unit}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`rounded-full border px-2.5 py-0.5 text-[9px] font-extrabold capitalize ${getStatusBadge(item.status)}`}>
                        {item.status.replace("-", " ")}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-1 text-muted-foreground font-medium">
                        <span>{item.dailyUsage}</span>
                        <span className="text-[9px]">{item.unit}/day</span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      {daysRemaining === Infinity ? (
                        <span className="text-muted-foreground font-medium">No Usage</span>
                      ) : daysRemaining <= 3 ? (
                        <span className="text-danger font-extrabold">{daysRemaining} days (Refill!)</span>
                      ) : (
                        <span className="text-foreground font-medium">{daysRemaining} days</span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-right font-bold">₦{item.costPrice.toLocaleString()}</td>
                    <td className="py-4 px-6 text-right text-muted-foreground font-medium">
                      {item.reorderLevel} {item.unit}
                    </td>
                    <td className="py-4 px-6 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleOpenQtyModal(item, "restock")}
                          className="rounded-lg border border-border bg-card px-2.5 py-1 text-[10px] font-bold text-primary hover:bg-muted hover:border-primary/20 transition-all"
                        >
                          Restock
                        </button>
                        <button
                          onClick={() => handleOpenQtyModal(item, "adjust")}
                          className="rounded-lg border border-border bg-card px-2.5 py-1 text-[10px] font-bold text-muted-foreground hover:bg-muted hover:text-foreground transition-all"
                        >
                          Adjust
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="rounded-lg border border-border p-1 hover:bg-danger/10 hover:text-danger hover:border-danger/30 text-muted-foreground"
                          title="Delete from list"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Restock / Adjust Modal dialog */}
      <Dialog
        isOpen={qtyModalOpen}
        onClose={() => setQtyModalOpen(false)}
        title={modalAction === "restock" ? `Restock ${selectedMaterial?.name}` : `Adjust ${selectedMaterial?.name}`}
        size="sm"
      >
        <form onSubmit={handleQtySubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-muted-foreground uppercase block mb-1">
              {modalAction === "restock" ? "Quantity to Add" : "New Absolute Stock Level"}
            </label>
            <div className="relative">
              <input
                type="number"
                step="0.01"
                required
                value={inputQty}
                onChange={(e) => setInputQty(e.target.value)}
                placeholder={modalAction === "restock" ? "e.g. 50" : `Current: ${selectedMaterial?.quantity}`}
                className="w-full rounded-xl border border-border bg-background py-2.5 px-3 text-sm font-semibold outline-hidden focus:border-primary"
              />
              <span className="absolute inset-y-0 right-3.5 flex items-center text-xs font-bold text-muted-foreground">
                {selectedMaterial?.unit}
              </span>
            </div>
            <p className="text-[10px] text-muted-foreground mt-2 leading-relaxed font-semibold">
              {modalAction === "restock"
                ? `Adds this quantity directly to the available stock of ${selectedMaterial?.name}.`
                : `Forces the stock level of ${selectedMaterial?.name} to match this value in the records.`
              }
            </p>
          </div>
          <button
            type="submit"
            className="w-full rounded-xl bg-primary py-3 px-4 text-xs font-bold text-primary-foreground shadow-sm hover:bg-primary/90 transition-all mt-2"
          >
            CONFIRM STOCK CHANGES
          </button>
        </form>
      </Dialog>

      {/* Add New Material dialog modal */}
      <Dialog
        isOpen={newItemOpen}
        onClose={() => setNewItemOpen(false)}
        title="Add Material to Inventory"
        size="sm"
      >
        <form onSubmit={handleCreateItem} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-muted-foreground uppercase block mb-1">Material Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Yeast"
              className="w-full rounded-xl border border-border bg-background py-2.5 px-3 text-sm font-semibold outline-hidden focus:border-primary"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-muted-foreground uppercase block mb-1">Starting Stock</label>
              <input
                type="number"
                step="0.01"
                required
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                placeholder="e.g. 10"
                className="w-full rounded-xl border border-border bg-background py-2.5 px-3 text-sm font-semibold outline-hidden focus:border-primary"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-muted-foreground uppercase block mb-1">Unit</label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full rounded-xl border border-border bg-background py-2.5 px-3 text-sm font-semibold outline-hidden focus:border-primary text-foreground"
              >
                <option value="kg">kg (Kilogram)</option>
                <option value="pcs">pcs (Pieces)</option>
                <option value="litres">litres (Litres)</option>
                <option value="bunches">bunches</option>
                <option value="bottles">bottles</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-muted-foreground uppercase block mb-1">Daily Usage</label>
              <input
                type="number"
                step="0.01"
                required
                value={usage}
                onChange={(e) => setUsage(e.target.value)}
                placeholder="e.g. 1.5"
                className="w-full rounded-xl border border-border bg-background py-2.5 px-3 text-sm font-semibold outline-hidden focus:border-primary"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-muted-foreground uppercase block mb-1">Cost Price (₦)</label>
              <input
                type="number"
                required
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                placeholder="e.g. 1200"
                className="w-full rounded-xl border border-border bg-background py-2.5 px-3 text-sm font-semibold outline-hidden focus:border-primary"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-muted-foreground uppercase block mb-1">Reorder Limit Threshold</label>
            <input
              type="number"
              step="0.01"
              required
              value={reorder}
              onChange={(e) => setReorder(e.target.value)}
              placeholder="e.g. 3.0"
              className="w-full rounded-xl border border-border bg-background py-2.5 px-3 text-sm font-semibold outline-hidden focus:border-primary"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-primary py-3.5 px-4 text-xs font-bold text-primary-foreground shadow-sm hover:bg-primary/90 transition-all mt-2"
          >
            DISPATCH TO INVENTORY
          </button>
        </form>
      </Dialog>

      {/* Stock logs history overlay */}
      <Dialog
        isOpen={logsOpen}
        onClose={() => setLogsOpen(false)}
        title="Inventory Audit Trails"
        size="md"
      >
        <div className="space-y-4">
          <p className="text-xs text-muted-foreground font-medium">
            Timeline list of recent manual stock changes and checkout consumption logs.
          </p>

          <div className="space-y-3 overflow-y-auto max-h-[50vh] pr-1">
            {inventoryLogs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center bg-muted/20 border border-border/30 rounded-xl">
                <Boxes className="h-6 w-6 text-muted-foreground mb-2" />
                <span className="text-[10px] font-bold text-muted-foreground">No audit entries found.</span>
              </div>
            ) : (
              inventoryLogs.map((log) => (
                <div key={log.id} className="flex justify-between items-start bg-card border border-border/60 p-3 rounded-xl hover:border-primary/20 transition-all text-xs font-semibold">
                  <div>
                    <div className="font-bold text-foreground">
                      {log.materialName} • <span className="capitalize text-muted-foreground font-medium">{log.type}</span>
                    </div>
                    <div className="text-[9px] text-muted-foreground mt-0.5">
                      {new Date(log.date).toLocaleString()} • User: {log.user}
                    </div>
                  </div>
                  <span className={`font-extrabold ${log.quantity >= 0 ? "text-success" : "text-danger"}`}>
                    {log.quantity >= 0 ? `+${log.quantity}` : log.quantity}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </Dialog>

    </div>
  );
}
