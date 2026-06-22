"use client";

import React, { useState, useEffect } from "react";
import { useApp, Customer } from "@/context/AppContext";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Users,
  Plus,
  Search,
  Phone,
  MapPin,
  FileText,
  DollarSign,
  TrendingUp,
  Briefcase,
  Edit2,
  Trash2,
  X,
  History,
  ShoppingBag
} from "lucide-react";
import { Dialog } from "@/components/ui/Dialog";

export default function CustomersPage() {
  const { customers, addCustomer, updateCustomer, deleteCustomer, sales, user } = useApp();
  const router = useRouter();

  useEffect(() => {
    if (user && user.role === "cashier") {
      router.push("/pos");
    }
  }, [user, router]);

  const [searchQuery, setSearchQuery] = useState("");
  
  // Dialog States
  const [modalOpen, setModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedCustId, setSelectedCustId] = useState<string | null>(null);

  // Form States
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");

  // Customer Detail Drawer State
  const [detailDrawerOpen, setDetailDrawerOpen] = useState(false);
  const [viewedCustomer, setViewedCustomer] = useState<Customer | null>(null);

  // Filter match
  const filteredCustomers = customers.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.phone.includes(searchQuery)
  );

  const openAddModal = () => {
    setEditMode(false);
    setName("");
    setPhone("");
    setAddress("");
    setNotes("");
    setModalOpen(true);
  };

  const openEditModal = (c: Customer, e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid opening detail drawer
    setEditMode(true);
    setSelectedCustId(c.id);
    setName(c.name);
    setPhone(c.phone);
    setAddress(c.address);
    setNotes(c.notes);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) return;

    if (editMode && selectedCustId) {
      updateCustomer(selectedCustId, { name, phone, address, notes });
    } else {
      addCustomer({ name, phone, address, notes });
    }

    setModalOpen(false);
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid opening drawer
    if (confirm("Are you sure you want to delete this customer profile?")) {
      deleteCustomer(id);
      if (viewedCustomer?.id === id) {
        setViewedCustomer(null);
        setDetailDrawerOpen(false);
      }
    }
  };

  const handleOpenDetail = (c: Customer) => {
    setViewedCustomer(c);
    setDetailDrawerOpen(true);
  };

  // Get historical transactions for viewed customer
  const customerSales = viewedCustomer 
    ? sales.filter(s => s.customerName.toLowerCase() === viewedCustomer.name.toLowerCase())
    : [];

  return (
    <div className="space-y-6 max-w-7xl mx-auto h-[calc(100vh-130px)] md:h-[calc(100vh-115px)] flex flex-col overflow-hidden">
      
      {/* Header Banner controls */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between shrink-0">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-foreground">
            Customer CRM Directory
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            View loyalty spending indexes, customize recipe preference notes, and inspect invoice histories.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow-sm hover:bg-primary/90 transition-all self-start md:self-auto"
        >
          <Plus className="h-4.5 w-4.5" />
          ADD CUSTOMER
        </button>
      </div>

      {/* Search Filter bar */}
      <div className="relative shrink-0">
        <Search className="absolute inset-y-0 left-0.5 ml-3.5 my-auto h-4.5 w-4.5 text-muted-foreground" />
        <input
          type="text"
          placeholder="Filter CRM list by name or phone identifier..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full rounded-xl border border-border bg-card py-3 pl-11 pr-4 text-sm font-medium outline-hidden focus:border-primary focus:ring-1 focus:ring-primary transition-all"
        />
      </div>

      {/* Directory Content grid list */}
      <div className="flex-1 overflow-y-auto pr-1 pb-4">
        {filteredCustomers.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center bg-card rounded-2xl border border-border">
            <Users className="h-10 w-10 text-muted-foreground mb-4" />
            <h3 className="font-semibold text-foreground">No customer records matching</h3>
            <p className="text-xs text-muted-foreground mt-1">Add a new client profile to seed the directory.</p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCustomers.map((cust) => (
              <div
                key={cust.id}
                onClick={() => handleOpenDetail(cust)}
                className="rounded-2xl border border-border/80 bg-card p-6 shadow-2xs hover:scale-[1.01] hover:border-primary/20 transition-all cursor-pointer flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex justify-between items-start">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Users className="h-5 w-5" />
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={(e) => openEditModal(cust, e)}
                        className="rounded-lg p-1.5 hover:bg-muted text-muted-foreground hover:text-foreground transition-colors border border-transparent hover:border-border"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={(e) => handleDelete(cust.id, e)}
                        className="rounded-lg p-1.5 hover:bg-danger/10 text-muted-foreground hover:text-danger transition-colors border border-transparent hover:border-border"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <Link
                      href={`/customers/${cust.id}`}
                      onClick={(e) => e.stopPropagation()}
                      className="font-bold text-foreground hover:text-primary hover:underline truncate block"
                    >
                      {cust.name}
                    </Link>
                    <span className="text-[10px] text-muted-foreground block mt-0.5">{cust.phone}</span>
                  </div>

                  {cust.notes && (
                    <p className="text-xs text-muted-foreground/80 leading-normal line-clamp-2 italic bg-muted/30 p-2 rounded-lg border border-border/20">
                      📝 {cust.notes}
                    </p>
                  )}
                </div>

                <div className="border-t border-border/40 pt-4 flex justify-between text-[11px] font-bold">
                  <div className="flex flex-col">
                    <span className="text-muted-foreground">Orders Count</span>
                    <span className="text-foreground mt-0.5">{cust.totalOrders} checkouts</span>
                  </div>
                  <div className="flex flex-col text-right">
                    <span className="text-muted-foreground">LTD Spending</span>
                    <span className="text-foreground mt-0.5">₦{cust.totalSpend.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CRM Add/Edit dialog modal */}
      <Dialog
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editMode ? "Modify Client Profile" : "Register Customer Profile"}
        size="sm"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-muted-foreground uppercase block mb-1">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Chioma Adeleke"
              className="w-full rounded-xl border border-border bg-background py-2.5 px-3 text-sm font-medium outline-hidden focus:border-primary"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-muted-foreground uppercase block mb-1">Phone Number</label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. 08031234567"
              className="w-full rounded-xl border border-border bg-background py-2.5 px-3 text-sm font-medium outline-hidden focus:border-primary"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-muted-foreground uppercase block mb-1">Delivery Address</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g. 14, Estate View, Mowe, Ogun State"
              className="w-full rounded-xl border border-border bg-background py-2.5 px-3 text-sm font-medium outline-hidden focus:border-primary"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-muted-foreground uppercase block mb-1">Preference Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Allergies, visual requirements, flavor parameters..."
              rows={3}
              className="w-full rounded-xl border border-border bg-background py-2.5 px-3 text-sm font-medium outline-hidden focus:border-primary"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-primary py-3 px-4 text-xs font-bold text-primary-foreground shadow-sm hover:bg-primary/90 transition-all mt-2"
          >
            {editMode ? "SAVE MODIFICATIONS" : "REGISTER CUSTOMER"}
          </button>
        </form>
      </Dialog>

      {/* CRM Customer Detail Sliding Drawer (Modal format here for simplicity/beauty) */}
      <Dialog
        isOpen={detailDrawerOpen}
        onClose={() => setDetailDrawerOpen(false)}
        title="CRM Customer Profile Insights"
        size="lg"
      >
        {viewedCustomer && (
          <div className="space-y-6">
            
            {/* Header info */}
            <div className="grid gap-4 sm:grid-cols-3 border-b border-border/50 pb-6">
              <div className="flex flex-col justify-between p-4 bg-muted/40 rounded-xl border border-border/30">
                <span className="text-[10px] font-bold text-muted-foreground uppercase">Lifetime Spending</span>
                <span className="text-lg font-black text-foreground mt-2">₦{viewedCustomer.totalSpend.toLocaleString()}</span>
              </div>
              <div className="flex flex-col justify-between p-4 bg-muted/40 rounded-xl border border-border/30">
                <span className="text-[10px] font-bold text-muted-foreground uppercase">Orders Placed</span>
                <span className="text-lg font-black text-foreground mt-2">{viewedCustomer.totalOrders} checkouts</span>
              </div>
              <div className="flex flex-col justify-between p-4 bg-muted/40 rounded-xl border border-border/30">
                <span className="text-[10px] font-bold text-muted-foreground uppercase">Average Cart Value</span>
                <span className="text-lg font-black text-foreground mt-2">
                  ₦{viewedCustomer.totalOrders > 0 
                    ? Math.round(viewedCustomer.totalSpend / viewedCustomer.totalOrders).toLocaleString()
                    : 0
                  }
                </span>
              </div>
            </div>

            {/* Profile info cards */}
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-foreground uppercase tracking-widest border-l-2 border-primary pl-2">Customer Profile</h4>
                
                <div className="space-y-3 text-xs">
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span className="text-foreground font-semibold">{viewedCustomer.phone}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <span className="text-foreground leading-relaxed">{viewedCustomer.address || "No delivery address logged."}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <FileText className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <span className="text-foreground leading-relaxed">{viewedCustomer.notes || "No custom recipes preferred."}</span>
                  </div>
                </div>
              </div>

              {/* Purchase history list */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-foreground uppercase tracking-widest border-l-2 border-primary pl-2 flex items-center gap-2">
                  <History className="h-4 w-4 text-muted-foreground" />
                  Recent POS Invoices
                </h4>

                <div className="space-y-3 overflow-y-auto max-h-48 pr-1">
                  {customerSales.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-6 text-center bg-muted/20 border border-border/30 rounded-xl">
                      <ShoppingBag className="h-5 w-5 text-muted-foreground" />
                      <span className="text-[10px] font-bold text-muted-foreground mt-2">No historical checkouts found.</span>
                    </div>
                  ) : (
                    customerSales.map((sale) => (
                      <div key={sale.id} className="flex justify-between items-center bg-card border border-border/60 p-3 rounded-xl hover:border-primary/20 transition-all text-xs font-semibold">
                        <div>
                          <div className="font-bold text-foreground">{sale.id}</div>
                          <div className="text-[9px] text-muted-foreground mt-0.5">
                            {new Date(sale.date).toLocaleDateString()} • {sale.paymentMethod.toUpperCase()}
                          </div>
                        </div>
                        <span className="font-extrabold text-foreground">₦{sale.total.toLocaleString()}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Quick Actions footer */}
            <div className="border-t border-border/50 pt-6 flex justify-end gap-3">
              <button
                onClick={(e) => {
                  setDetailDrawerOpen(false);
                  openEditModal(viewedCustomer, e);
                }}
                className="rounded-xl border border-border hover:bg-muted py-2.5 px-4 text-xs font-bold text-foreground transition-all"
              >
                EDIT PROFILE
              </button>
              <button
                onClick={() => setDetailDrawerOpen(false)}
                className="rounded-xl bg-muted py-2.5 px-4 text-xs font-bold text-foreground hover:bg-muted/80 transition-all"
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
