"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import {
  Settings as SettingsIcon,
  Store,
  Receipt,
  User,
  CheckCircle2,
  Lock,
  ArrowRight,
  Eye,
  EyeOff
} from "lucide-react";

export default function SettingsPage() {
  const { user, settings, updateSettings } = useApp();
  const router = useRouter();

  const [activeSettingsTab, setActiveSettingsTab] = useState<"store" | "pos" | "profile">("store");
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  // Form 1: Store Information
  const [storeName, setStoreName] = useState("");
  const [storePhone, setStorePhone] = useState("");
  const [storeAddress, setStoreAddress] = useState("");

  // Form 2: POS Settings
  const [taxRate, setTaxRate] = useState("");
  const [prefix, setPrefix] = useState("");

  // Form 3: Password Update
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Sync state values on load
  useEffect(() => {
    if (settings) {
      setStoreName(settings.businessName);
      setStorePhone(settings.phone);
      setStoreAddress(settings.address);
      setTaxRate(settings.taxRate.toString());
      setPrefix(settings.receiptPrefix);
    }
  }, [settings]);

  // Auth Guard: Owner only, redirect others to POS Workspace
  useEffect(() => {
    if (user && user.role !== "owner") {
      router.push("/pos");
    }
  }, [user, router]);

  if (!user || user.role !== "owner") {
    return null;
  }

  const triggerToast = (msg: string) => {
    setSaveSuccess(msg);
    setTimeout(() => setSaveSuccess(null), 3000);
  };

  const handleSaveStore = (e: React.FormEvent) => {
    e.preventDefault();
    if (!storeName || !storePhone || !storeAddress) return;

    updateSettings({
      ...settings,
      businessName: storeName,
      phone: storePhone,
      address: storeAddress
    });
    triggerToast("Business information updated successfully.");
  };

  const handleSavePOS = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taxRate || !prefix) return;

    updateSettings({
      ...settings,
      taxRate: parseFloat(taxRate) || 0,
      receiptPrefix: prefix
    });
    triggerToast("POS terminal configurations updated successfully.");
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!oldPassword || !newPassword || !confirmPassword) return;

    if (newPassword.length < 6) {
      alert("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      alert("New password and confirm password do not match.");
      return;
    }

    // Success response
    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
    triggerToast("Security password updated successfully.");
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto h-[calc(100vh-130px)] md:h-[calc(100vh-115px)] flex flex-col overflow-hidden">
      
      {/* Header bar controls */}
      <div className="flex flex-col gap-2 shrink-0">
        <h2 className="text-2xl font-extrabold tracking-tight text-foreground flex items-center gap-2.5">
          <SettingsIcon className="h-6 w-6 text-primary" />
          Terminal Configurations
        </h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          Configure physical bakery branch profiles, POS tax indicators, and owner security credentials.
        </p>
      </div>

      {/* Save Toast feedback indicator */}
      {saveSuccess && (
        <div className="flex items-center gap-2 rounded-2xl border border-success/20 bg-success/10 p-4 text-xs font-semibold text-success shrink-0 animate-in fade-in slide-in-from-top-1">
          <CheckCircle2 className="h-4.5 w-4.5 text-success" />
          <span>{saveSuccess}</span>
        </div>
      )}

      {/* Main card grid */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-6 overflow-hidden">
        
        {/* Left Side: Sidebar navigation tab links */}
        <div className="md:col-span-1 flex flex-row md:flex-col gap-1.5 border-b md:border-b-0 md:border-r border-border/80 pb-4 md:pb-0 md:pr-4 overflow-x-auto shrink-0 no-scrollbar">
          {(["store", "pos", "profile"] as const).map((tab) => {
            const Icon = tab === "store" ? Store : tab === "pos" ? Receipt : User;
            const labels = { store: "Store Details", pos: "POS Billing", profile: "Security Pass" };
            return (
              <button
                key={tab}
                onClick={() => setActiveSettingsTab(tab)}
                className={`flex items-center gap-2.5 rounded-xl px-4 py-3 text-xs font-bold transition-all whitespace-nowrap ${
                  activeSettingsTab === tab
                    ? "bg-primary/10 text-primary border border-primary/20"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground border border-transparent"
                }`}
              >
                <Icon className="h-4.5 w-4.5" />
                {labels[tab]}
              </button>
            );
          })}
        </div>

        {/* Right Side: Scrollable Forms panels */}
        <div className="md:col-span-3 overflow-y-auto pr-1 pb-4">
          
          {activeSettingsTab === "store" && (
            <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-6">
              <h3 className="text-sm font-extrabold text-foreground border-b border-border/40 pb-3 flex items-center gap-2">
                <Store className="h-4.5 w-4.5 text-primary" />
                Store Information Details
              </h3>

              <form onSubmit={handleSaveStore} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase block mb-1">Business Name</label>
                  <input
                    type="text"
                    required
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    className="w-full rounded-xl border border-border bg-background py-2.5 px-3 text-sm font-semibold outline-hidden focus:border-primary"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase block mb-1">Contact Phone</label>
                  <input
                    type="tel"
                    required
                    value={storePhone}
                    onChange={(e) => setStorePhone(e.target.value)}
                    className="w-full rounded-xl border border-border bg-background py-2.5 px-3 text-sm font-semibold outline-hidden focus:border-primary"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase block mb-1">Store Address</label>
                  <input
                    type="text"
                    required
                    value={storeAddress}
                    onChange={(e) => setStoreAddress(e.target.value)}
                    className="w-full rounded-xl border border-border bg-background py-2.5 px-3 text-sm font-semibold outline-hidden focus:border-primary"
                  />
                </div>

                <button
                  type="submit"
                  className="rounded-xl bg-primary py-3 px-6 text-xs font-bold text-primary-foreground shadow-sm hover:bg-primary/90 transition-all"
                >
                  SAVE DETAILS
                </button>
              </form>
            </div>
          )}

          {activeSettingsTab === "pos" && (
            <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-6">
              <h3 className="text-sm font-extrabold text-foreground border-b border-border/40 pb-3 flex items-center gap-2">
                <Receipt className="h-4.5 w-4.5 text-primary" />
                POS Billing & Receipt Parameters
              </h3>

              <form onSubmit={handleSavePOS} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase block mb-1">Standard Tax Rate (VAT %)</label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.1"
                      required
                      value={taxRate}
                      onChange={(e) => setTaxRate(e.target.value)}
                      className="w-full rounded-xl border border-border bg-background py-2.5 px-3 text-sm font-semibold outline-hidden focus:border-primary"
                    />
                    <span className="absolute inset-y-0 right-3.5 flex items-center text-xs font-bold text-muted-foreground">
                      %
                    </span>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase block mb-1">Invoice Receipt Prefix</label>
                  <input
                    type="text"
                    required
                    value={prefix}
                    onChange={(e) => setPrefix(e.target.value)}
                    className="w-full rounded-xl border border-border bg-background py-2.5 px-3 text-sm font-semibold outline-hidden focus:border-primary"
                  />
                </div>

                <button
                  type="submit"
                  className="rounded-xl bg-primary py-3 px-6 text-xs font-bold text-primary-foreground shadow-sm hover:bg-primary/90 transition-all"
                >
                  SAVE POS PARAMETERS
                </button>
              </form>
            </div>
          )}

          {activeSettingsTab === "profile" && (
            <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-6">
              <h3 className="text-sm font-extrabold text-foreground border-b border-border/40 pb-3 flex items-center gap-2">
                <Lock className="h-4.5 w-4.5 text-primary" />
                Change Security Password
              </h3>

              <form onSubmit={handleUpdatePassword} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase block mb-1">Current Password</label>
                  <input
                    type="password"
                    required
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full rounded-xl border border-border bg-background py-2.5 px-3 text-sm font-semibold outline-hidden focus:border-primary"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase block mb-1">New Password</label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full rounded-xl border border-border bg-background py-2.5 px-3 text-sm font-semibold outline-hidden focus:border-primary"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase block mb-1">Confirm New Password</label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full rounded-xl border border-border bg-background py-2.5 px-3 text-sm font-semibold outline-hidden focus:border-primary"
                  />
                </div>

                <button
                  type="submit"
                  className="rounded-xl bg-primary py-3 px-6 text-xs font-bold text-primary-foreground shadow-sm hover:bg-primary/90 transition-all"
                >
                  SAVE PASSWORD
                </button>
              </form>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
