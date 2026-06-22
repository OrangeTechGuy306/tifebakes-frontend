"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Tablet,
  ClipboardList,
  Users,
  PackageSearch,
  CircleDollarSign,
  FileSpreadsheet,
  BarChart3,
  UserCheck,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Coffee
} from "lucide-react";
import { useApp } from "@/context/AppContext";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const pathname = usePathname();
  const { user, logout } = useApp();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const role = user?.role || "owner";

  // Sidebar navigation links definitions
  const allNavItems = [
    { name: "Dashboard", href: "/", icon: LayoutDashboard, roles: ["owner"] },
    { name: "POS Workspace", href: "/pos", icon: Tablet, roles: ["owner", "attendant", "cashier"] },
    { name: "Orders Board", href: "/orders", icon: ClipboardList, roles: ["owner", "attendant"] },
    { name: "Customers CRM", href: "/customers", icon: Users, roles: ["owner", "attendant"] },
    { name: "Inventory Raw", href: "/inventory", icon: PackageSearch, roles: ["owner"] },
    { name: "Sales Records", href: "/sales", icon: CircleDollarSign, roles: ["owner", "cashier"] },
    { name: "Reports Export", href: "/reports", icon: FileSpreadsheet, roles: ["owner"] },
    { name: "Analytics Visual", href: "/analytics", icon: BarChart3, roles: ["owner"] },
    { name: "Staff Directory", href: "/staff", icon: UserCheck, roles: ["owner"] },
    { name: "Settings Config", href: "/settings", icon: Settings, roles: ["owner"] }
  ];

  // Filter items matching user's active role
  const navItems = allNavItems.filter(item => item.roles.includes(role));

  const isLinkActive = (href: string) => {
    if (href === "/") {
      return pathname === href;
    }
    return pathname.startsWith(href);
  };

  return (
    <>
      {/* Mobile Sidebar Backdrop Overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-xs md:hidden"
        />
      )}

      {/* Main Navigation Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-45 flex flex-col border-r border-border/80 bg-card transition-all duration-300 md:static ${
          isOpen ? "translate-x-0" : "-translate-x-0 md:translate-x-0"
        } ${isCollapsed ? "w-20" : "w-64"}`}
      >
        {/* Sidebar Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-border/80 px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-secondary to-primary shadow-md">
              <Coffee className="h-5 w-5 text-white" />
            </div>
            {!isCollapsed && (
              <span className="text-base font-bold tracking-tight text-foreground bg-gradient-to-r from-secondary to-primary bg-clip-text text-transparent dark:from-white dark:to-primary">
                Tife Bakes
              </span>
            )}
          </Link>
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden rounded-lg p-1.5 hover:bg-muted text-muted-foreground hover:text-foreground md:block"
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        {/* Menu Items List */}
        <nav className="flex-1 space-y-1.5 px-4 py-6 overflow-y-auto no-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isLinkActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`relative flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 group ${
                  active
                    ? "text-primary-foreground bg-gradient-to-r from-secondary to-primary shadow-sm"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {/* Active Backdrop Highlight */}
                {active && (
                  <motion.div
                    layoutId="activeNavIndicator"
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-secondary to-primary -z-10"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                
                <Icon className={`h-5 w-5 shrink-0 ${active ? "text-white" : "text-muted-foreground group-hover:text-foreground"}`} />
                
                {!isCollapsed && (
                  <span className="truncate">{item.name}</span>
                )}

                {/* Collapsed Tooltip Indicator */}
                {isCollapsed && (
                  <div className="absolute left-16 z-50 rounded-lg bg-black px-2.5 py-1.5 text-xs text-white opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 shadow-md">
                    {item.name}
                  </div>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer Settings / User Info */}
        <div className="border-t border-border/80 p-4">
          <button
            onClick={logout}
            className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-muted-foreground hover:bg-danger/10 hover:text-danger transition-colors ${
              isCollapsed ? "justify-center" : ""
            }`}
          >
            <LogOut className="h-5 w-5 shrink-0" />
            {!isCollapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>
    </>
  );
};
