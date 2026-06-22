"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Check, Bell, ShieldAlert, Sparkles, Receipt, Trash } from "lucide-react";
import { useApp, SystemNotification } from "@/context/AppContext";

interface NotificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({ isOpen, onClose }) => {
  const { notifications, markNotificationRead, clearAllNotifications } = useApp();

  const unreadCount = notifications.filter(n => !n.read).length;

  const getIcon = (type: SystemNotification["type"]) => {
    switch (type) {
      case "low-stock":
        return <ShieldAlert className="h-5 w-5 text-danger" />;
      case "new-order":
        return <Sparkles className="h-5 w-5 text-primary" />;
      case "completed-order":
        return <Check className="h-5 w-5 text-success" />;
      case "payment-received":
        return <Receipt className="h-5 w-5 text-amber-500" />;
      default:
        return <Bell className="h-5 w-5 text-muted-foreground" />;
    }
  };

  const getBg = (type: SystemNotification["type"], read: boolean) => {
    if (read) return "bg-card/50 opacity-75";
    switch (type) {
      case "low-stock":
        return "bg-danger/10 border-l-4 border-danger";
      case "new-order":
        return "bg-primary/10 border-l-4 border-primary";
      case "completed-order":
        return "bg-success/10 border-l-4 border-success";
      case "payment-received":
        return "bg-amber-500/10 border-l-4 border-amber-500";
      default:
        return "bg-card";
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-xs"
          />

          <div className="absolute inset-y-0 right-0 flex max-w-full pl-10">
            {/* Slide-out Panel */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", duration: 0.3 }}
              className="w-screen max-w-md"
            >
              <div className="flex h-full flex-col border-l border-border bg-card/95 shadow-2xl glass-panel">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-border/80 p-6">
                  <div className="flex items-center gap-2">
                    <Bell className="h-5 w-5 text-primary animate-pulse" />
                    <h2 className="text-lg font-semibold tracking-tight text-foreground">
                      Notification Center
                    </h2>
                    {unreadCount > 0 && (
                      <span className="rounded-full bg-primary px-2.5 py-0.5 text-xs font-bold text-primary-foreground">
                        {unreadCount} new
                      </span>
                    )}
                  </div>
                  <button
                    onClick={onClose}
                    className="rounded-full p-1.5 hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Body / List */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  {notifications.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-64 text-center">
                      <div className="rounded-full bg-muted p-4 mb-4 text-muted-foreground">
                        <Bell className="h-8 w-8" />
                      </div>
                      <h3 className="font-medium text-foreground">All caught up!</h3>
                      <p className="text-sm text-muted-foreground mt-1">No system alerts to display.</p>
                    </div>
                  ) : (
                    notifications.map(n => (
                      <div
                        key={n.id}
                        onClick={() => !n.read && markNotificationRead(n.id)}
                        className={`flex flex-col rounded-xl p-4 transition-all duration-200 border border-border/40 hover:scale-[1.01] cursor-pointer ${getBg(
                          n.type,
                          n.read
                        )}`}
                      >
                        <div className="flex items-start gap-3">
                          <div className="mt-0.5 rounded-lg p-1.5 bg-background">
                            {getIcon(n.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground leading-snug break-words">
                              {n.message}
                            </p>
                            <span className="text-xs text-muted-foreground mt-1.5 block">
                              {new Date(n.timestamp).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit"
                              })}
                            </span>
                          </div>
                          {!n.read && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                markNotificationRead(n.id);
                              }}
                              className="text-xs text-primary hover:underline font-semibold"
                            >
                              Dismiss
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Footer Actions */}
                {notifications.length > 0 && (
                  <div className="border-t border-border/80 p-6 flex gap-4">
                    <button
                      onClick={clearAllNotifications}
                      className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-muted py-3 px-4 text-sm font-medium text-foreground hover:bg-muted/80 transition-colors border border-border/50"
                    >
                      <Trash className="h-4 w-4" />
                      Clear All Read
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
};
