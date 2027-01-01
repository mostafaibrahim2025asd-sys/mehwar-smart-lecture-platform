"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  BookOpen,
  FileEdit,
  FileText,
  Play,
  ShieldAlert,
  Users,
  Video,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import { formatTime } from "@/lib/rbac";

export default function CourseDetailPage() {
  const params = useParams();
  const courseId = String(params?.courseId || "cs301");
  const { currentUser, courses, lectures, sheets, toggleCourseMode } = useAppStore();

  const course = courses.find((c) => c.id === courseId) || courses[0];
  const courseLectures = lectures.filter((l) => l.courseId === course.id);
  const courseSheets = sheets.filter((s) => s.courseId === course.id);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Course Header */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-1 rounded-lg bg-brand-600 text-white text-xs font-mono font-bold">
                {course.code}
              </span>
              <span className="text-xs text-slate-500">{course.semester}</span>
            </div>
            <h1 className="text-2xl font-bold">{course.title}</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              دكتور المادة: {course.lecturerName} • المعيد: {course.taName}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(currentUser.role === "lecturer" || currentUser.role === "admin") && (
              <button
                onClick={() =>
                  toggleCourseMode(
                    course.id,
                    course.mode === "recorded" ? "collaborative" : "recorded"
                  )
                }
                className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                التبديل إلى:{" "}
                {course.mode === "recorded"
                  ? "الوضع التشاركي (بدون تسجيل)"
                  : "وضع التسجيل المتزامن"}
              </button>
            )}
            <Link
              href={`/ta-lab/${course.id}`}
              className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold flex items-center gap-1.5"
            >
              <Users className="w-4 h-4" />
              مركز السكاشن والأسئلة
            </Link>
            {(currentUser.role === "lecturer" || currentUser.role === "ta") && (
              <Link
                href="/studio/lec-cs301-05"
                className="px-3.5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold flex items-center gap-1.5"
              >
                <Video className="w-4 h-4" />
                استوديو الشرح
              </Link>
            )}
          </div>
        </div>

        {/* Collaborative Fallback Mode Notice (Negative Scenario #4 Solution) */}
        {course.mode === "collaborative" && (
          <div className="mt-5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-4 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed">
              <p className="font-bold text-amber-900 dark:text-amber-200 mb-1">
                تم تفعيل وضع المذاكرة التشاركية (Collaborative Fallback Mode)
              </p>
              <p className="text-amber-800 dark:text-amber-300">
                احتراماً لرغبة دكتور المادة بعدم تسجيل الصوت داخل القاعة، تم تعطيل
                التسجيل الصوتي بالكامل؛ ويمكن للطلبة والمعيد الاستفادة من تلخيص
                الملفات المكتوبة والكويزات ونقاشات السلايدز دون توقف المنصة.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Lectures List */}
      <section>
        <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-brand-600" />
          المحاضرات
        </h2>

        {courseLectures.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-sm text-slate-500">
            لا توجد محاضرات مسجلة بعد في هذا المقرر — يمكنك رفع ملفات PDF للمذاكرة التشاركية.
          </div>
        ) : (
          <div className="grid gap-4">
            {courseLectures.map((lec) => {
              const isDraft = lec.status === "draft";
              if (currentUser.role === "student" && isDraft) {
                return (
                  <div
                    key={lec.id}
                    className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-4 flex items-center justify-between"
                  >
                    <div>
                      <p className="font-bold text-sm">
                        محاضرة #{lec.lectureNumber}: {lec.title}
                      </p>
                      <p className="text-xs text-amber-700 dark:text-amber-400 mt-1">
                        تم التسجيل — بانتظار اعتماد الدكتور ({lec.autoPublishAt})
                      </p>
                    </div>
                    <span className="text-xs px-3 py-1 rounded-full bg-amber-100 text-amber-800 font-bold">
                      قيد المراجعة
                    </span>
                  </div>
                );
              }

              return (
                <div
                  key={lec.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-mono font-bold text-brand-600">
                        LEC #{lec.lectureNumber}
                      </span>
                      <span className="text-xs text-slate-400">{lec.date}</span>
                      <span className="text-xs text-slate-400">
                        • {formatTime(lec.durationSec)}
                      </span>
                    </div>
                    <h3 className="font-bold text-base">{lec.title}</h3>
                    <p className="text-xs text-slate-500 mt-1">
                      {lec.report.beyondSlides.length} تنبيهات وإضافات من الدكتور •{" "}
                      {lec.report.quizzes.length} أسئلة كويز متاحة
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {isDraft ? (
                      <Link
                        href={`/review/${lec.id}`}
                        className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold flex items-center gap-1.5"
                      >
                        <FileEdit className="w-3.5 h-3.5" />
                        مراجعة المسودة
                      </Link>
                    ) : (
                      <Link
                        href={`/study/${lec.id}`}
                        className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold flex items-center gap-1.5"
                      >
                        <Play className="w-3.5 h-3.5" />
                        فتح مساحة المذاكرة
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Section Sheets Linked to Slides */}
      <section>
        <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5 text-purple-600" />
          شيتات السكشن والحلول المرتبطة بالمحاضرات
        </h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {courseSheets.map((sh) => (
            <div
              key={sh.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-center justify-between"
            >
              <div>
                <h3 className="font-bold text-sm">{sh.title}</h3>
                <p className="text-xs text-slate-500 mt-1">
                  مربوط بـ {sh.relatedPages} • {sh.problemsCount} مسائل • رفع: {sh.uploadedBy}
                </p>
              </div>
              <Link
                href={`/study/${sh.lectureId}`}
                className="text-xs font-bold text-purple-600 dark:text-purple-400 hover:underline shrink-0"
              >
                عرض السلايدز
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
