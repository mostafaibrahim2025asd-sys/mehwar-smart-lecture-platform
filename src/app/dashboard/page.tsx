"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Clock,
  FileEdit,
  Play,
  Search,
  Sparkles,
  Users,
  Video,
  BarChart3,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import { ROLE_LABELS, formatTime } from "@/lib/rbac";

export default function DashboardPage() {
  const { currentUser, courses, lectures, qnaList } = useAppStore();
  const [searchQuery, setSearchQuery] = useState("");

  // Global Smart Search across audio-synced sections and beyond-the-slides cues
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const hits: Array<{
      lectureId: string;
      lectureTitle: string;
      pageNumber: number;
      timestampSec: number;
      snippet: string;
      badge: string;
    }> = [];

    for (const lec of lectures) {
      if (currentUser.role === "student" && lec.status !== "published") continue;
      for (const sec of lec.report.syncedSections) {
        if (
          sec.heading.toLowerCase().includes(q) ||
          sec.arabicExplanation.toLowerCase().includes(q) ||
          sec.englishTerms.some((t) => t.toLowerCase().includes(q))
        ) {
          hits.push({
            lectureId: lec.id,
            lectureTitle: lec.title,
            pageNumber: sec.pageNumber,
            timestampSec: sec.startSec,
            snippet: sec.arabicExplanation,
            badge: "شرح متزامن",
          });
        }
      }
      for (const bs of lec.report.beyondSlides) {
        if (
          bs.quote.toLowerCase().includes(q) ||
          bs.explanation.toLowerCase().includes(q)
        ) {
          hits.push({
            lectureId: lec.id,
            lectureTitle: lec.title,
            pageNumber: bs.pageNumber,
            timestampSec: bs.timestampSec,
            snippet: bs.quote,
            badge: "⭐ إضافة دكتور",
          });
        }
      }
    }
    return hits;
  }, [searchQuery, lectures, currentUser.role]);

  const unansweredCount = qnaList.filter((q) => !q.taAnswer).length;
  const contradictionCount = qnaList.filter((q) => q.contradictionFlag).length;
  const draftLectures = lectures.filter((l) => l.status === "draft");

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Greeting & Role Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl bg-gradient-to-l from-brand-700 to-brand-900 text-white p-6 shadow-sm">
        <div>
          <span className="text-xs font-semibold text-brand-200">
            {ROLE_LABELS[currentUser.role]} • {currentUser.department} ({currentUser.universityId})
          </span>
          <h1 className="text-2xl font-bold mt-1">أهلاً بك، {currentUser.fullName}</h1>
          <p className="text-sm text-brand-100 mt-1">
            {currentUser.role === "lecturer" &&
              "جاهز لبدء محاضرة متزامنة جديدة أو مراجعة مسودة محاضرتك الأخيرة قبل النشر التلقائي."}
            {currentUser.role === "ta" &&
              `لديك ${unansweredCount} سؤال مجمع بانتظار اعتماد الإجابة، و${contradictionCount} تنبيه تعارض علمي.`}
            {currentUser.role === "student" &&
              "ابحث داخل صوت ونصوص محاضراتك، أو أكمل مذاكرة محاضرة الأشجار المتوازنة (AVL)."}
            {currentUser.role === "admin" &&
              "يمكنك متابعة نسب التبني الأكاديمي وسجل الشفافية والنزاهة لجميع المقررات."}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {(currentUser.role === "lecturer" || currentUser.role === "ta") && (
            <Link
              href="/studio/lec-cs301-05"
              className="px-4 py-2.5 rounded-xl bg-white text-brand-800 font-bold text-sm flex items-center gap-2 hover:bg-brand-50 transition-colors"
            >
              <Video className="w-4 h-4" />
              ابدأ محاضرة الآن
            </Link>
          )}
          {currentUser.role === "lecturer" && draftLectures.length > 0 && (
            <Link
              href={`/review/${draftLectures[0].id}`}
              className="px-4 py-2.5 rounded-xl bg-amber-400 text-slate-900 font-bold text-sm flex items-center gap-2 hover:bg-amber-300 transition-colors"
            >
              <FileEdit className="w-4 h-4" />
              مراجعة مسودة ({draftLectures.length})
            </Link>
          )}
          {currentUser.role === "ta" && (
            <Link
              href="/ta-lab/cs301"
              className="px-4 py-2.5 rounded-xl bg-white text-brand-800 font-bold text-sm flex items-center gap-2"
            >
              <Users className="w-4 h-4" />
              افتح مركز المعيد
            </Link>
          )}
          {(currentUser.role === "lecturer" || currentUser.role === "admin") && (
            <Link
              href="/analytics/cs301"
              className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold text-sm flex items-center gap-2"
            >
              <BarChart3 className="w-4 h-4" />
              التحليلات وسجل النزاهة
            </Link>
          )}
        </div>
      </div>

      {/* Global Smart Search Inside Lecture Audio & Notes */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
        <label className="flex items-center gap-2 text-sm font-bold mb-2.5">
          <Sparkles className="w-4 h-4 text-brand-600" />
          البحث الذكي داخل صوت المحاضرات والسلايدز (جرب مثلاً: T2 أو الحذف أو Red-Black)
        </label>
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="اكتب أي مصطلح عربي أو إنجليزي للوصول للثانية الدقيقة التي شرحها الدكتور..."
            className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        {searchResults.length > 0 && (
          <div className="mt-4 space-y-2.5">
            {searchResults.map((hit, i) => (
              <Link
                key={i}
                href={`/study/${hit.lectureId}?page=${hit.pageNumber}&t=${hit.timestampSec}`}
                className="block p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-brand-400 bg-slate-50/70 dark:bg-slate-800/40 transition-colors"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-xs font-bold text-brand-700 dark:text-brand-300">
                    {hit.lectureTitle} — سلايد {hit.pageNumber}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 font-semibold">
                      {hit.badge}
                    </span>
                    <span className="text-xs font-mono text-slate-500 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatTime(hit.timestampSec)}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                  {hit.snippet}
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Role-Specific Alerts */}
      {contradictionCount > 0 && (currentUser.role === "lecturer" || currentUser.role === "ta" || currentUser.role === "admin") && (
        <div className="rounded-2xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-4 flex items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-amber-900 dark:text-amber-200">
                تنبيه كاشف التعارض العلمي (AI Contradiction Flag)
              </h3>
              <p className="text-xs text-amber-800 dark:text-amber-300 mt-0.5">
                رصد النظام تعارضاً بين إجابة المعيد على سؤال الحذف في شجرة AVL وتصحيح الدكتور الشفهي في المحاضرة 4.
              </p>
            </div>
          </div>
          <Link
            href="/ta-lab/cs301"
            className="shrink-0 px-3.5 py-2 rounded-lg bg-amber-600 text-white text-xs font-bold hover:bg-amber-700"
          >
            مراجعة التنبيه
          </Link>
        </div>
      )}

      {/* Courses Grid */}
      <section>
        <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-brand-600" />
          المقررات الدراسية المسجلة ({courses.length})
        </h2>
        <div className="grid md:grid-cols-2 gap-5">
          {courses.map((course) => {
            const courseLectures = lectures.filter((l) => l.courseId === course.id);
            return (
              <div
                key={course.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-2.5 py-1 rounded-lg bg-brand-50 dark:bg-brand-900/40 text-brand-700 dark:text-brand-300 text-xs font-extrabold font-mono">
                      {course.code}
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        course.mode === "recorded"
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
                          : "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300"
                      }`}
                    >
                      {course.mode === "recorded"
                        ? "وضع التسجيل المتزامن"
                        : "الوضع التشاركي (بدون تسجيل صوتي)"}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
                    {course.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                    {course.lecturerName} • المعيد: {course.taName} • {course.enrolledCount} طالب
                  </p>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
                  <span className="text-xs font-medium text-slate-500">
                    {courseLectures.length} محاضرات متاحة
                  </span>
                  <Link
                    href={`/courses/${course.id}`}
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-600 dark:text-brand-400 hover:underline"
                  >
                    فتح المقرر
                    <ArrowLeft className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Lectures Quick Access */}
      <section>
        <h2 className="text-lg font-bold mb-4">أحدث المحاضرات المتزامنة</h2>
        <div className="space-y-3">
          {lectures.map((lec) => {
            const isDraft = lec.status === "draft";
            if (currentUser.role === "student" && isDraft) return null;
            return (
              <div
                key={lec.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold text-slate-400">
                      محاضرة #{lec.lectureNumber}
                    </span>
                    <span
                      className={`text-[11px] px-2 py-0.5 rounded-full font-bold ${
                        isDraft
                          ? "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300"
                          : "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
                      }`}
                    >
                      {isDraft ? `مسودة (${lec.autoPublishAt})` : "منشورة ومتزامنة"}
                    </span>
                    {lec.report.isEditedAfterPublish && (
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300 font-semibold">
                        مُحدَّث بشفافية (v{lec.report.version})
                      </span>
                    )}
                  </div>
                  <h3 className="font-bold text-slate-900 dark:text-white">{lec.title}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    المدة: {formatTime(lec.durationSec)} • {lec.slides.length} سلايد • الحضور: {lec.attendanceCount} طالب
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {isDraft ? (
                    <Link
                      href={`/review/${lec.id}`}
                      className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold flex items-center gap-1.5"
                    >
                      <FileEdit className="w-3.5 h-3.5" />
                      مراجعة ونشر المسودة
                    </Link>
                  ) : (
                    <Link
                      href={`/study/${lec.id}`}
                      className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold flex items-center gap-1.5"
                    >
                      <Play className="w-3.5 h-3.5" />
                      ابدأ المذاكرة التفاعلية
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
