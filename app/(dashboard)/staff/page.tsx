"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp, Staff } from "@/context/AppContext";
import {
  UserCheck,
  Plus,
  Search,
  Mail,
  Phone,
  Shield,
  UserX,
  Edit2,
  Trash2,
  Lock,
  Unlock,
  AlertCircle
} from "lucide-react";
import { Dialog } from "@/components/ui/Dialog";

export default function StaffPage() {
  const { user, staff, addStaff, updateStaff, deleteStaff, toggleStaffStatus } = useApp();
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState("");

  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedStaffId, setSelectedStaffId] = useState<string | null>(null);

  // Form states
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Staff["role"]>("attendant");

  // Auth Guard: Owner only, redirect others to POS
  useEffect(() => {
    if (user && user.role !== "owner") {
      router.push("/pos");
    }
  }, [user, router]);

  if (!user || user.role !== "owner") {
    return null;
  }

  // Filter match
  const filteredStaff = staff.filter(s =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const openAddModal = () => {
    setEditMode(false);
    setName("");
    setPhone("");
    setEmail("");
    setRole("attendant");
    setModalOpen(true);
  };

  const openEditModal = (s: Staff) => {
    setEditMode(true);
    setSelectedStaffId(s.id);
    setName(s.name);
    setPhone(s.phone);
    setEmail(s.email);
    setRole(s.role);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !email) return;

    if (editMode && selectedStaffId) {
      updateStaff(selectedStaffId, { name, phone, email, role, status: "active" });
    } else {
      addStaff({ name, phone, email, role, status: "active" });
    }

    setModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (id === "s1") {
      alert("Error: Root owner profile cannot be deleted!");
      return;
    }
    if (confirm("Are you sure you want to delete this staff profile?")) {
      deleteStaff(id);
    }
  };

  const getRoleBadge = (r: Staff["role"]) => {
    switch (r) {
      case "owner":
        return "bg-secondary text-secondary-foreground border-secondary dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20";
      case "attendant":
        return "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20";
      case "cashier":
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
            Staff Directory & Access Control
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Add team profiles, customize terminal roles, and suspend terminal authorization logs.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow-sm hover:bg-primary/90 transition-all self-start md:self-auto"
        >
          <Plus className="h-4.5 w-4.5" />
          ADD STAFF PROFILE
        </button>
      </div>

      {/* Access warning indicator */}
      <div className="flex items-center gap-2.5 rounded-2xl border border-border/80 bg-accent/30 p-4 text-xs font-semibold text-accent-foreground shrink-0">
        <AlertCircle className="h-4.5 w-4.5 text-primary shrink-0" />
        <span>
          💡 <strong>Security Note:</strong> Suspending a staff member prevents their email from logging in at the terminal immediately.
        </span>
      </div>

      {/* Search Filter bar */}
      <div className="relative shrink-0">
        <Search className="absolute inset-y-0 left-0.5 ml-3.5 my-auto h-4.5 w-4.5 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search team directory by name or email credentials..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full rounded-xl border border-border bg-card py-3 pl-11 pr-4 text-sm font-medium outline-hidden focus:border-primary focus:ring-1 focus:ring-primary transition-all"
        />
      </div>

      {/* Directory Content grid list */}
      <div className="flex-1 overflow-y-auto pr-1 pb-4">
        {filteredStaff.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center bg-card rounded-2xl border border-border">
            <UserX className="h-10 w-10 text-muted-foreground mb-4" />
            <h3 className="font-semibold text-foreground">No matches found</h3>
            <p className="text-xs text-muted-foreground mt-1">Try updating your filters or register a new team member.</p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredStaff.map((member) => (
              <div
                key={member.id}
                className={`rounded-2xl border bg-card p-6 shadow-2xs hover:scale-[1.01] transition-all flex flex-col justify-between space-y-4 relative ${
                  member.status === "suspended"
                    ? "border-danger/30 bg-danger/5 opacity-75"
                    : "border-border/85 hover:border-primary/20"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex justify-between items-start">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                      member.status === "suspended" ? "bg-danger/20 text-danger" : "bg-primary/10 text-primary"
                    }`}>
                      <UserCheck className="h-5 w-5" />
                    </div>
                    
                    {/* Action buttons */}
                    <div className="flex gap-1">
                      {member.id !== "s1" && (
                        <button
                          onClick={() => toggleStaffStatus(member.id)}
                          className={`rounded-lg p-1.5 border border-transparent hover:border-border transition-colors ${
                            member.status === "suspended" ? "text-success hover:bg-success/10" : "text-amber-600 hover:bg-amber-500/10"
                          }`}
                          title={member.status === "suspended" ? "Unsuspend account" : "Suspend account"}
                        >
                          {member.status === "suspended" ? <Unlock className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                        </button>
                      )}
                      <button
                        onClick={() => openEditModal(member)}
                        className="rounded-lg p-1.5 hover:bg-muted text-muted-foreground hover:text-foreground transition-colors border border-transparent hover:border-border"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      {member.id !== "s1" && (
                        <button
                          onClick={() => handleDelete(member.id)}
                          className="rounded-lg p-1.5 hover:bg-danger/10 text-muted-foreground hover:text-danger transition-colors border border-transparent hover:border-border"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-bold text-foreground truncate flex items-center gap-2">
                      {member.name}
                      {member.status === "suspended" && (
                        <span className="rounded-md bg-danger/10 border border-danger/20 px-1.5 py-0.5 text-[8px] font-black text-danger uppercase tracking-wider">
                          SUSPENDED
                        </span>
                      )}
                    </h3>
                    <span className={`rounded-full border px-2 py-0.5 text-[8px] font-extrabold capitalize mt-1.5 inline-block ${getRoleBadge(member.role)}`}>
                      {member.role === "owner" ? "Owner (Full)" : member.role === "attendant" ? "Attendant (POS)" : "Cashier (Checkout)"}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs text-muted-foreground bg-muted/40 p-2.5 rounded-lg border border-border/20 font-semibold">
                    <div className="flex items-center gap-2">
                      <Mail className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{member.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="h-3.5 w-3.5 shrink-0" />
                      <span>{member.phone}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Staff Add/Edit Modal */}
      <Dialog
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editMode ? "Modify Staff Credentials" : "Register Team Member"}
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
              placeholder="e.g. Abiodun Shola"
              className="w-full rounded-xl border border-border bg-background py-2.5 px-3 text-sm font-semibold outline-hidden focus:border-primary"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-muted-foreground uppercase block mb-1">Phone Number</label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. 08022114433"
              className="w-full rounded-xl border border-border bg-background py-2.5 px-3 text-sm font-semibold outline-hidden focus:border-primary"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-muted-foreground uppercase block mb-1">Security Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. abiodun@tifebakes.com"
              className="w-full rounded-xl border border-border bg-background py-2.5 px-3 text-sm font-semibold outline-hidden focus:border-primary"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-muted-foreground uppercase block mb-1">System Access Level</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as Staff["role"])}
              className="w-full rounded-xl border border-border bg-background py-2.5 px-3 text-sm font-semibold outline-hidden focus:border-primary text-foreground"
            >
              <option value="owner">Owner (Full Permissions)</option>
              <option value="attendant">Sales Attendant (POS Workspace)</option>
              <option value="cashier">Cashier (POS Workspace & Sales Ledger)</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-primary py-3.5 px-4 text-xs font-bold text-primary-foreground shadow-sm hover:bg-primary/90 transition-all mt-2"
          >
            {editMode ? "SAVE UPDATES" : "REGISTER PROFILE"}
          </button>
        </form>
      </Dialog>

    </div>
  );
}
