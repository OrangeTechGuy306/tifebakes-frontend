"use client";

import React, { useState } from "react";
import { Bell, Sun, Moon, LogOut, Menu, User, ChevronDown, Check } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { useRouter } from "next/navigation";

interface NavbarProps {
  onToggleSidebar: () => void;
  onOpenNotifications: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar, onOpenNotifications }) => {
  const { user, login, logout, theme, toggleTheme, notifications } = useApp();
  const router = useRouter();
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleRoleChange = async (role: "owner" | "attendant" | "cashier") => {
    const emailMap = {
      owner: "tife@tifebakes.com",
      attendant: "abiodun@tifebakes.com",
      cashier: "sarah@tifebakes.com"
    };
    const loggedInUser = await login(emailMap[role], "password123");
    setRoleDropdownOpen(false);
    
    if (loggedInUser) {
      // Redirect appropriately on role change
      if (loggedInUser.role === "attendant" || loggedInUser.role === "cashier") {
        router.push("/pos");
      } else {
        router.push("/");
      }
    }
  };

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/80 bg-card/85 backdrop-blur-md transition-colors duration-200">
      <div className="flex h-16 items-center justify-between px-6">
        
        {/* Left Side: Sidebar Toggle & App Brand for Mobile */}
        <div className="flex items-center gap-4">
          <button
            onClick={onToggleSidebar}
            className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground md:hidden"
            aria-label="Toggle sidebar"
          >
            <Menu className="h-5 w-5" />
          </button>
          
          <div className="flex flex-col">
            <h1 className="text-sm font-semibold tracking-wide uppercase text-secondary dark:text-primary">
              Tife Bakes POS
            </h1>
            <span className="text-[10px] text-muted-foreground">
              Mowe Branch • Terminal #01
            </span>
          </div>
        </div>

        {/* Right Side: Quick Role Switcher, Notification, Theme, Profile */}
        <div className="flex items-center gap-3">
          
          {/* Quick-Change Demo Role Selector */}
          <div className="relative">
            <button
              onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
              className="flex items-center gap-2 rounded-xl bg-accent px-3 py-1.5 text-xs font-semibold text-accent-foreground border border-primary/20 hover:bg-primary/10 transition-all duration-200 shadow-xs"
            >
              <User className="h-3.5 w-3.5" />
              <span>Role: <strong className="capitalize">{user?.role || "Guest"}</strong></span>
              <ChevronDown className="h-3 w-3 opacity-60" />
            </button>

            {roleDropdownOpen && (
              <>
                <div 
                  className="fixed inset-0 z-10" 
                  onClick={() => setRoleDropdownOpen(false)}
                />
                <div className="absolute right-0 mt-2 z-20 w-44 rounded-xl border border-border bg-card p-1 shadow-lg glass-panel animate-in fade-in slide-in-from-top-1">
                  <div className="px-3 py-1.5 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                    Switch Test User
                  </div>
                  {(["owner", "attendant", "cashier"] as const).map((r) => (
                    <button
                      key={r}
                      onClick={() => handleRoleChange(r)}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors hover:bg-muted ${
                        user?.role === r ? "text-primary bg-primary/5" : "text-foreground"
                      }`}
                    >
                      <span className="capitalize">{r === "owner" ? "Owner (Full)" : r === "attendant" ? "Attendant (POS)" : "Cashier (Checkout)"}</span>
                      {user?.role === r && <Check className="h-3.5 w-3.5 text-primary" />}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Theme Toggler */}
          <button
            onClick={toggleTheme}
            className="rounded-xl p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors duration-200"
            aria-label="Toggle visual theme"
          >
            {theme === "dark" ? (
              <Sun className="h-5 w-5 text-amber-400" />
            ) : (
              <Moon className="h-5 w-5 text-secondary" />
            )}
          </button>

          {/* Notifications Drawer Toggle */}
          <button
            onClick={onOpenNotifications}
            className="relative rounded-xl p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors duration-200"
            aria-label="Open notifications"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-danger text-[9px] font-extrabold text-white animate-bounce">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Divider */}
          <div className="hidden h-6 w-px bg-border sm:block" />

          {/* User Status / Logout */}
          <div className="hidden items-center gap-3 sm:flex">
            <div className="flex flex-col text-right">
              <span className="text-xs font-semibold text-foreground">
                {user?.name || ""}
              </span>
              <span className="text-[10px] text-muted-foreground capitalize">
                {user?.role || "Staff"}
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="rounded-xl border border-border p-2 text-muted-foreground hover:bg-danger/10 hover:text-danger transition-colors duration-200"
              title="Sign out of system"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
          
        </div>
      </div>
    </header>
  );
};
