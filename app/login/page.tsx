"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { Eye, EyeOff, Lock, Mail, Coffee, ShieldCheck, UserCheck, KeyRound } from "lucide-react";
import Link from "next/link";

export default function LoginPage() {
  const { user, login } = useApp();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      if (user.role === "owner") {
        router.push("/");
      } else {
        router.push("/pos");
      }
    }
  }, [user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill in all credentials.");
      return;
    }

    setLoading(true);
    setError("");

    const loggedInUser = await login(email, password);
    setLoading(false);
    
    if (loggedInUser) {
      if (loggedInUser.role === "owner") {
        router.push("/");
      } else {
        router.push("/pos");
      }
    } else {
      setError("Invalid credentials. Please verify your email and password.");
    }
  };

  const handleQuickLogin = async (role: "owner" | "attendant" | "cashier") => {
    const defaultEmails = {
      owner: "tife@tifebakes.com",
      attendant: "abiodun@tifebakes.com",
      cashier: "sarah@tifebakes.com"
    };
    setEmail(defaultEmails[role]);
    setPassword("password123");
    
    setLoading(true);
    const loggedInUser = await login(defaultEmails[role], "password123");
    setLoading(false);
    
    if (loggedInUser) {
      if (loggedInUser.role === "owner") {
        router.push("/");
      } else {
        router.push("/pos");
      }
    } else {
      setError("Quick login failed.");
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center p-4 overflow-hidden bg-background text-foreground transition-colors duration-200">
      
      {/* Visual background decoration (Glassmorphic radial blur) */}
      <div className="absolute top-1/4 left-1/4 -z-10 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 -z-10 h-96 w-96 rounded-full bg-secondary/15 blur-3xl dark:bg-amber-800/10" />

      <div className="w-full max-w-md rounded-2xl border border-border/80 bg-card/65 p-8 shadow-2xl glass-panel relative">
        
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-secondary to-primary shadow-lg mb-4 text-white">
            <Coffee className="h-6 w-6" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Welcome to Tife Bakes
          </h2>
          <p className="text-sm text-muted-foreground mt-1.5">
            Bakery POS & Management Console
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-danger/30 bg-danger/10 p-3 text-xs font-semibold text-danger">
            {error}
          </div>
        )}

        {/* Credentials Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Email Input */}
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-muted-foreground">
                <Mail className="h-4.5 w-4.5" />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. tife@tifebakes.com"
                className="w-full rounded-xl border border-border bg-background py-3 pl-11 pr-4 text-sm font-medium outline-hidden ring-primary focus:border-primary focus:ring-1 transition-all"
              />
            </div>
          </div>

          {/* Password Input */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
                Security Password
              </label>
              <Link
                href="/forgot-password"
                className="text-xs font-semibold text-primary hover:underline"
              >
                Forgot Password?
              </Link>
            </div>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-muted-foreground">
                <Lock className="h-4.5 w-4.5" />
              </span>
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-xl border border-border bg-background py-3 pl-11 pr-11 text-sm font-medium outline-hidden ring-primary focus:border-primary focus:ring-1 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
              </button>
            </div>
          </div>

          {/* Remember Me Toggle */}
          <div className="flex items-center">
            <input
              id="remember-me"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded-sm border-border text-primary ring-offset-background focus:ring-primary"
            />
            <label
              htmlFor="remember-me"
              className="ml-2.5 text-xs font-semibold text-muted-foreground cursor-pointer select-none"
            >
              Remember terminal credentials
            </label>
          </div>

          {/* Login Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-secondary to-primary py-3.5 px-4 text-sm font-bold text-white shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-50 hover:brightness-110"
          >
            {loading ? "AUTHENTICATING ACCOUNT..." : "LOG IN TO TERMINAL"}
          </button>
        </form>

        {/* Review Mode Panel (Quick Login Shortcuts) */}
        <div className="mt-8 border-t border-border/80 pt-6">
          <div className="text-center text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-4">
            Test Account Shortcuts
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            <button
              onClick={() => handleQuickLogin("owner")}
              className="flex flex-col items-center justify-center rounded-xl border border-border bg-card/80 py-2.5 text-center transition-all hover:bg-primary/5 hover:border-primary group"
            >
              <ShieldCheck className="h-4 w-4 text-primary mb-1 group-hover:scale-110 transition-transform" />
              <span className="text-[10px] font-bold">Owner</span>
              <span className="text-[8px] text-muted-foreground mt-0.5">Tife</span>
            </button>
            
            <button
              onClick={() => handleQuickLogin("attendant")}
              className="flex flex-col items-center justify-center rounded-xl border border-border bg-card/80 py-2.5 text-center transition-all hover:bg-primary/5 hover:border-primary group"
            >
              <UserCheck className="h-4 w-4 text-amber-500 mb-1 group-hover:scale-110 transition-transform" />
              <span className="text-[10px] font-bold">Attendant</span>
              <span className="text-[8px] text-muted-foreground mt-0.5">Abiodun</span>
            </button>

            <button
              onClick={() => handleQuickLogin("cashier")}
              className="flex flex-col items-center justify-center rounded-xl border border-border bg-card/80 py-2.5 text-center transition-all hover:bg-primary/5 hover:border-primary group"
            >
              <KeyRound className="h-4 w-4 text-success mb-1 group-hover:scale-110 transition-transform" />
              <span className="text-[10px] font-bold">Cashier</span>
              <span className="text-[8px] text-muted-foreground mt-0.5">Sarah</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
