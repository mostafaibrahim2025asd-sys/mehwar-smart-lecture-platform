"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  FileUp,
  Layers,
  Sparkles,
  Users,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import { formatTime } from "@/lib/rbac";

export default function TaLabPage() {
  const params = useParams();
  const courseId = String(params?.courseId || "cs301");
  const {
    currentUser,
    courses,
    lectures,
    qnaList,
    answerQuestion,
    addSectionSheet,
  } = useAppStore();

  const course = courses.find((c) => c.id === courseId) || courses[0];
  const latestLecture =
    lectures.find((l) => l.courseId === course.id && l.status === "published") ||
    lectures[0];
  const courseQna = qnaList.filter((q) => q.courseId === course.id);

  const [draftAnswers, setDraftAnswers] = useState<Record<string, string>>({});
  const [checkingId, setCheckingId] = useState<string | null>(null);
  const [sheetTitle, setSheetTitle] = useState("");
  const [sheetPages, setSheetPages] = useState("سلايد 2 و 4");
  const [sheetSuccess, setSheetSuccess] = useState(false);

  const handleSubmitAnswer = async (qnaId: string, answerText: string) => {
    if (!answerText.trim()) return;
    setCheckingId(qnaId);
    try {
      const res = await fetch("/api/ai/contradiction-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lecturerContext: latestLecture.report.beyondSlides
            .map((b) => b.quote)
            .join(" | "),
          taAnswer: answerText,
        }),
      });
      const data = await res.json();
      answerQuestion({
        qnaId,
        answer: answerText.trim(),
        contradictionFlag: Boolean(data.hasContradiction),
        contradictionReason: data.reason,
      });
    } catch {
      answerQuestion({
        qnaId,
        answer: answerText.trim(),
        contradictionFlag: false,
      });
    } finally {
      setCheckingId(null);
    }
  };

  const handleUploadSheet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sheetTitle.trim()) return;
    addSectionSheet({
      courseId: course.id,
      lectureId: latestLecture.id,
      title: sheetTitle.trim(),
      relatedPages: sheetPages,
      uploadedBy: currentUser.fullName,
      problemsCount: 6,
    });
    setSheetTitle("");
    setSheetSuccess(true);
    setTimeout(() => setSheetSuccess(false), 3000);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="text-xs font-bold text-purple-600 dark:text-purple-400">
            مركز المعيد والتطبيق العملي ({course.code})
          </span>
          <h1 className="text-2xl font-bold mt-0.5">{course.title}</h1>
        </div>
        <div className="px-3.5 py-2 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 text-xs font-bold text-purple-800 dark:text-purple-300">
          متوسط سرعة الاستجابة (TA SLA): {course.taAvgResponseHours} ساعات
        </div>
      </div>

      {/* Auto-Generated TA Lecture Diff Brief (Negative Scenario #2 for TA) */}
      <div className="rounded-2xl border border-brand-200 dark:border-brand-800 bg-brand-50/70 dark:bg-brand-950/30 p-5">
        <div className="flex items-center gap-2 text-brand-800 dark:text-brand-300 font-bold text-sm mb-2">
          <Sparkles className="w-4 h-4" />
          نشرة فروق المحاضرة للمعيد (Auto Lecture Diff Brief)
        </div>
        <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
          {latestLecture.report.taDiffBrief}
        </p>
      </div>

      {/* AI Clustered Anonymous Questions Queue */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold flex items-center gap-2">
          <Layers className="w-5 h-5 text-purple-600" />
          الأسئلة المجمعة بالذكاء الاصطناعي (Smart Question Clustering)
        </h2>

        {courseQna.map((q) => (
          <div
            key={q.id}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-full bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300 text-xs font-bold">
                  مجمع من {q.clusterCount} طالب
                </span>
                <span className="text-xs text-slate-500">
                  سلايد {q.pageNumber} • الدقيقة {formatTime(q.timestampSec)}
                </span>
              </div>
              <span className="text-xs text-slate-400">
                {currentUser.role === "admin"
                  ? `الرقم الجامعي (للإدارة فقط): ${q.authorUniversityId}`
                  : "سائل مجهول الهوية (لضمان الحيادية)"}
              </span>
            </div>

            <p className="font-bold text-sm text-slate-900 dark:text-white">
              {q.questionText}
            </p>

            {/* AI Suggested Answer Box (1-Click Approve for Busy TAs) */}
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-brand-700 dark:text-brand-300 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  إجابة مقترحة من شرح الدكتور (AI Draft)
                </span>
                {!q.taAnswer && (
                  <button
                    onClick={() => handleSubmitAnswer(q.id, q.aiSuggestedAnswer)}
                    disabled={checkingId === q.id}
                    className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    اعتماد فوري بضغطة زر
                  </button>
                )}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {q.aiSuggestedAnswer}
              </p>
            </div>

            {/* Contradiction Alert if detected */}
            {q.contradictionFlag && (
              <div className="rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-800 p-3.5 flex items-start gap-2.5 text-xs text-red-800 dark:text-red-300">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                <div>
                  <span className="font-bold block mb-0.5">
                    كاشف التعارض العلمي (AI Contradiction Flag):
                  </span>
                  {q.contradictionReason}
                </div>
              </div>
            )}

            {/* Manual Answer Input with Live Contradiction Guard */}
            <div className="space-y-2">
              <textarea
                rows={2}
                value={draftAnswers[q.id] ?? q.taAnswer ?? ""}
                onChange={(e) =>
                  setDraftAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                }
                placeholder="أو اكتب إجابتك يدوياً (جرب كتابة: 'يكفي دوران واحد في الحذف' لاختبار كاشف التعارض)..."
                className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              />
              <button
                onClick={() =>
                  handleSubmitAnswer(q.id, draftAnswers[q.id] ?? q.taAnswer ?? "")
                }
                disabled={checkingId === q.id}
                className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold"
              >
                {checkingId === q.id
                  ? "جاري الفحص ضد شرح الدكتور..."
                  : q.taAnswer
                  ? "تحديث الإجابة وفحص التعارض"
                  : "نشر الإجابة للدفعة"}
              </button>
            </div>
          </div>
        ))}
      </section>

      {/* Upload Section Sheet Linked to Slides */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
        <h2 className="text-base font-bold mb-4 flex items-center gap-2">
          <FileUp className="w-5 h-5 text-brand-600" />
          رفع شيت سكشن جديد مربوط بالسلايدز
        </h2>
        <form onSubmit={handleUploadSheet} className="grid sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={sheetTitle}
            onChange={(e) => setSheetTitle(e.target.value)}
            placeholder="عنوان الشيت (مثال: شيت 5 — مسائل Dijkstra)"
            className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
            required
          />
          <input
            type="text"
            value={sheetPages}
            onChange={(e) => setSheetPages(e.target.value)}
            placeholder="أرقام السلايدز المرتبطة"
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
          />
          <button
            type="submit"
            className="sm:col-span-3 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold flex items-center justify-center gap-2"
          >
            <Users className="w-4 h-4" />
            ربط الشيت بالمحاضرة ونشره للطلبة
          </button>
        </form>
        {sheetSuccess && (
          <p className="text-xs font-bold text-emerald-600 mt-3">
            تم رفع الشيت وربطه بالسلايدز بنجاح!
          </p>
        )}
      </section>
    </div>
  );
}
