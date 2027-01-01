"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  LayoutDashboard,
  Moon,
  ShieldCheck,
  Sun,
  Users,
  Video,
  Wifi,
  WifiOff,
  BarChart3,
  LogIn,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import { ROLE_BADGE_STYLES, ROLE_LABELS } from "@/lib/rbac";
import { UserRole } from "@/types";

export function Navbar() {
  const pathname = usePathname();
  const { currentUser, switchRole, darkMode, toggleDarkMode } = useAppStore();
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    setIsOnline(navigator.onLine);
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  if (pathname?.startsWith("/mic/")) {
    return null;
  }

  const navLinks = [
    { href: "/dashboard", label: "لوحة التحكم", icon: LayoutDashboard },
    { href: "/courses/cs301", label: "المقررات", icon: BookOpen },
    { href: "/studio/lec-cs301-05", label: "استوديو الشرح", icon: Video },
    { href: "/ta-lab/cs301", label: "مركز المعيد", icon: Users },
    { href: "/analytics/cs301", label: "التحليلات والنزاهة", icon: BarChart3 },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 font-bold text-lg">
            <span className="w-9 h-9 rounded-xl bg-brand-600 text-white flex items-center justify-center shadow-sm">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <div className="leading-tight">
              <span className="block text-slate-900 dark:text-white">مِحور</span>
              <span className="block text-[10px] font-medium text-slate-500 dark:text-slate-400">
                المحاضرات المتزامنة
              </span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const active = pathname?.startsWith(item.href.split("/").slice(0, 2).join("/"));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? "bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300"
                      : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Online / Offline-First Status Indicator */}
          <span
            className={`hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
              isOnline
                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
                : "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300"
            }`}
            title="يدعم التسجيل الأوفلاين عبر IndexedDB"
          >
            {isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
            {isOnline ? "متصل" : "وضع أوفلاين"}
          </span>

          {/* Instant Role Switcher for Live Demoing */}
          <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 px-1.5 hidden md:inline">
              تبديل الدور:
            </span>
            <select
              aria-label="تبديل الدور للعرض"
              value={currentUser.role}
              onChange={(e) => switchRole(e.target.value as UserRole)}
              className="bg-white dark:bg-slate-900 text-xs font-semibold rounded-md px-2 py-1 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="student">طالب ({ROLE_LABELS.student})</option>
              <option value="lecturer">دكتور ({ROLE_LABELS.lecturer})</option>
              <option value="ta">معيد ({ROLE_LABELS.ta})</option>
              <option value="admin">رئيس القسم</option>
            </select>
          </div>

          <span
            className={`hidden xl:inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${
              ROLE_BADGE_STYLES[currentUser.role]
            }`}
          >
            {currentUser.fullName}
          </span>

          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title={darkMode ? "الوضع النهاري" : "الوضع الليلي"}
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <Link
            href="/login"
            className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="تسجيل الدخول / ميثاق الشرف"
          >
            <LogIn className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </header>
  );
}
