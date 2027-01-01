"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  Scissors,
  ShieldCheck,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import { formatTime } from "@/lib/rbac";

export default function DraftReviewPage() {
  const params = useParams();
  const router = useRouter();
  const lectureId = String(params?.lectureId || "lec-cs301-05");
  const { lectures, publishLectureDraft } = useAppStore();

  const lecture = lectures.find((l) => l.id === lectureId) || lectures[0];
  const [audioEnabled, setAudioEnabled] = useState(lecture.audioEnabled);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(lecture.durationSec);
  const [tldrText, setTldrText] = useState(lecture.report.tldrSummary.join("\n"));
  const [editNote, setEditNote] = useState("");

  const handlePublish = () => {
    const lines = tldrText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    publishLectureDraft({
      lectureId: lecture.id,
      audioEnabled,
      updatedTldr: lines,
      editNote: editNote.trim() || undefined,
    });
    router.push(`/study/${lecture.id}`);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-400">
            <Clock className="w-3.5 h-3.5" />
            غرفة مراجعة الدكتور (Draft Mode) — {lecture.autoPublishAt || "جاهز للنشر"}
          </span>
          <h1 className="text-2xl font-bold mt-1">{lecture.title}</h1>
        </div>
        <button
          onClick={handlePublish}
          className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center gap-2 shadow-sm"
        >
          <CheckCircle2 className="w-4 h-4" />
          اعتماد ونشر للطلبة والمعيد
        </button>
      </div>

      {/* Privacy & Audio Control Card (Negative Scenario #2 Solution) */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {audioEnabled ? (
              <Volume2 className="w-5 h-5 text-brand-600" />
            ) : (
              <VolumeX className="w-5 h-5 text-slate-400" />
            )}
            <div>
              <h2 className="font-bold text-sm">خيارات خصوصية الصوت قبل النشر</h2>
              <p className="text-xs text-slate-500">
                يمكنك نشر التقرير النصي فقط بدون الملف الصوتي، أو قص أي ثوانٍ عفوية.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setAudioEnabled((v) => !v)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
              audioEnabled
                ? "bg-brand-100 text-brand-800 dark:bg-brand-900/40 dark:text-brand-300"
                : "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            {audioEnabled ? "نشر: صوت + تقرير تفاعلي" : "نشر: تقرير نصي فقط (بدون صوت)"}
          </button>
        </div>

        {audioEnabled && (
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="flex items-center gap-1.5">
                <Scissors className="w-4 h-4 text-brand-600" />
                قص بداية أو نهاية التسجيل (Audio Trimmer)
              </span>
              <span className="font-mono text-slate-500">
                {formatTime(trimStart)} — {formatTime(trimEnd)}
              </span>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] text-slate-500 block mb-1">
                  بداية المقطع (ثانية)
                </label>
                <input
                  type="range"
                  min={0}
                  max={Math.max(10, lecture.durationSec - 10)}
                  value={trimStart}
                  onChange={(e) => setTrimStart(Number(e.target.value))}
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-500 block mb-1">
                  نهاية المقطع (ثانية)
                </label>
                <input
                  type="range"
                  min={trimStart + 5}
                  max={lecture.durationSec}
                  value={trimEnd}
                  onChange={(e) => setTrimEnd(Number(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Editable AI Report Summary + Audit Transparency Note */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <h2 className="font-bold text-sm">مراجعة وتعديل ملخص المحاضرة (TL;DR)</h2>
        <textarea
          rows={5}
          value={tldrText}
          onChange={(e) => setTldrText(e.target.value)}
          className="w-full p-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-brand-500"
        />

        <div>
          <label className="block text-xs font-bold mb-1.5">
            ملاحظة سجل الشفافية (اختياري — تظهر في Audit Log عند التعديل بعد النشر)
          </label>
          <input
            type="text"
            value={editNote}
            onChange={(e) => setEditNote(e.target.value)}
            placeholder="مثال: تم توضيح شروط مسألة الميدتيرم في القسم الثاني..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
          />
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500 pt-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          سيتم إرسال نشرة فروق المحاضرة (TA Diff Brief) للمعيد تلقائياً فور النشر.
        </div>
      </div>
    </div>
  );
}
