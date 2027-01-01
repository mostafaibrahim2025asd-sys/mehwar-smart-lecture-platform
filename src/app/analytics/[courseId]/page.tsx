"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Clock,
  Flame,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { useAppStore } from "@/lib/store";

export default function AnalyticsAuditPage() {
  const params = useParams();
  const courseId = String(params?.courseId || "cs301");
  const { courses, lectures, auditLogs } = useAppStore();

  const course = courses.find((c) => c.id === courseId) || courses[0];
  const primaryLecture =
    lectures.find((l) => l.courseId === course.id && l.status === "published") ||
    lectures[0];

  const [severityFilter, setSeverityFilter] = useState<
    "all" | "info" | "warning" | "critical"
  >("all");

  const maxReplay = Math.max(
    ...primaryLecture.slides.map((s) => s.replayCount),
    1
  );

  const filteredLogs = auditLogs.filter(
    (l) => severityFilter === "all" || l.severity === severityFilter
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <div>
        <span className="text-xs font-bold text-brand-600 dark:text-brand-400">
          لوحة التحليلات التعليمية وسجل النزاهة الأكاديمية ({course.code})
        </span>
        <h1 className="text-2xl font-bold mt-0.5">{course.title}</h1>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "نسبة التفاعل والحضور",
            value: `${Math.round((primaryLecture.attendanceCount / course.enrolledCount) * 100)}%`,
            sub: `${primaryLecture.attendanceCount} من ${course.enrolledCount} طالب`,
            icon: Activity,
          },
          {
            label: "أصعب سلايد (أكثر إعادة)",
            value: "سلايد #4",
            sub: "218 إعادة استماع (تتبع حذف AVL)",
            icon: Flame,
          },
          {
            label: "متوسط استجابة المعيد (SLA)",
            value: `${course.taAvgResponseHours} ساعات`,
            sub: "ضمن الحد المثالي (< 24 ساعة)",
            icon: Clock,
          },
          {
            label: "أحداث الأمان والنزاهة",
            value: `${auditLogs.length}`,
            sub: "سجل شفاف غير قابل للحذف",
            icon: ShieldCheck,
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm"
            >
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-semibold">{kpi.label}</span>
                <Icon className="w-4 h-4 text-brand-600" />
              </div>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
                {kpi.value}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">{kpi.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Slide Replay Heatmap for Lecturer */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-brand-600" />
              الخريطة الحرارية لإعادة الاستماع (Slide Replay Heatmap)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              تساعد الدكتور في معرفة السلايدز التي استصعبها الطلبة لإعادة شرحها في المحاضرة القادمة.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {primaryLecture.slides.map((slide) => {
            const pct = Math.round((slide.replayCount / maxReplay) * 100);
            const isHot = pct >= 70;
            return (
              <div key={slide.pageNumber} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold">
                    سلايد {slide.pageNumber}: {slide.title}
                  </span>
                  <span
                    className={`font-mono font-bold ${
                      isHot ? "text-red-600 dark:text-red-400" : "text-slate-500"
                    }`}
                  >
                    {slide.replayCount} إعادة {isHot ? "🔥 (يُنصح بإعادة الشرح)" : ""}
                  </span>
                </div>
                <div className="h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      isHot
                        ? "bg-gradient-to-l from-red-500 to-amber-500"
                        : "bg-brand-500"
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Immutable Transparency Audit Log */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-emerald-600" />
              سجل الشفافية والنزاهة (Append-Only Audit Log)
            </h2>
            <p className="text-xs text-slate-500">
              يوثق تلقائياً تعديلات التقارير بعد النشر، تنبيهات التعارض، ومحاولات إزالة العلامة المائية.
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            {(["all", "info", "warning", "critical"] as const).map((sev) => (
              <button
                key={sev}
                onClick={() => setSeverityFilter(sev)}
                className={`px-3 py-1 rounded-lg text-xs font-bold ${
                  severityFilter === sev
                    ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                }`}
              >
                {sev === "all"
                  ? "الكل"
                  : sev === "info"
                  ? "تعديلات"
                  : sev === "warning"
                  ? "تحذيرات"
                  : "أمان"}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2.5">
          {filteredLogs.map((log) => (
            <div
              key={log.id}
              className={`p-4 rounded-xl border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                log.severity === "critical"
                  ? "bg-red-50/70 dark:bg-red-950/30 border-red-200 dark:border-red-800"
                  : log.severity === "warning"
                  ? "bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800"
                  : "bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700"
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {log.severity === "critical" ? (
                    <ShieldAlert className="w-4 h-4 text-red-600" />
                  ) : log.severity === "warning" ? (
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                  ) : (
                    <ShieldCheck className="w-4 h-4 text-brand-600" />
                  )}
                  <span className="font-bold text-slate-900 dark:text-white">
                    {log.action}
                  </span>
                  <span className="text-[11px] text-slate-500">
                    — بواسطة {log.actorName}
                  </span>
                </div>
                <p className="text-slate-600 dark:text-slate-300">{log.details}</p>
              </div>
              <span className="text-[11px] font-mono text-slate-400 shrink-0">
                {log.createdAt}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
