"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, Lock, CheckCircle2 } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { UserRole } from "@/types";
import { ROLE_LABELS } from "@/lib/rbac";

export default function LoginPage() {
  const router = useRouter();
  const { loginAsRole } = useAppStore();
  const [role, setRole] = useState<UserRole>("student");
  const [email, setEmail] = useState("noor.tarek@cis.edu.eg");
  const [acceptedHonor, setAcceptedHonor] = useState(true);
  const [error, setError] = useState("");

  const handleRoleChange = (nextRole: UserRole) => {
    setRole(nextRole);
    const defaultEmails: Record<UserRole, string> = {
      student: "noor.tarek@cis.edu.eg",
      lecturer: "dr.ahmed.menshawy@cis.edu.eg",
      ta: "eng.sara.hosny@cis.edu.eg",
      admin: "chair.cs@cis.edu.eg",
    };
    setEmail(defaultEmails[nextRole]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.endsWith(".edu.eg") && !email.includes("@")) {
      setError("يرجى استخدام البريد الجامعي الرسمي (.edu.eg) للدخول.");
      return;
    }
    if (!acceptedHonor) {
      setError("يجب الموافقة على ميثاق الشرف الأكاديمي وحماية حقوق الملكية قبل الدخول.");
      return;
    }
    loginAsRole(role, email);
    router.push("/dashboard");
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-12">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-xl bg-brand-600 text-white flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold">بوابة الهوية الجامعية (SSO)</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              الدخول الموحد للطلبة، المعيدين، وأعضاء هيئة التدريس
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold mb-2">اختر الدور الأكاديمي</label>
            <div className="grid grid-cols-2 gap-2">
              {(["student", "lecturer", "ta", "admin"] as UserRole[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => handleRoleChange(r)}
                  className={`px-3 py-2.5 rounded-xl text-xs font-bold border transition-colors ${
                    role === r
                      ? "bg-brand-600 text-white border-brand-600"
                      : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-brand-400"
                  }`}
                >
                  {ROLE_LABELS[r]}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1.5">
              البريد الإلكتروني الجامعي
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              dir="ltr"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              required
            />
          </div>

          {/* Academic Honor Code Pledge */}
          <div className="rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 p-4">
            <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300 font-bold text-xs mb-2">
              <Lock className="w-4 h-4" />
              ميثاق الشرف الأكاديمي وحماية الملكية الفكرية
            </div>
            <p className="text-xs text-amber-900/80 dark:text-amber-200/80 leading-relaxed mb-3">
              أتعهد بعدم تسجيل الشاشة أو تسريب الصوتيات أو تداول محتوى المحاضرات
              خارج المنصة. وأتفهم أن كافة السلايدز والتسجيلات محمية بعلامة مائية
              ديناميكية مرتبطة برقمي الجامعي.
            </p>
            <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={acceptedHonor}
                onChange={(e) => setAcceptedHonor(e.target.checked)}
                className="rounded text-brand-600"
              />
              <span>أوافق على ميثاق الشرف الأكاديمي</span>
            </label>
          </div>

          {error && (
            <p className="text-xs font-semibold text-red-600 dark:text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <CheckCircle2 className="w-4 h-4" />
            تسجيل الدخول إلى مِحور
          </button>
        </form>
      </div>
    </div>
  );
}
