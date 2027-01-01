"use client";

import React, { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  HardDrive,
  Mic,
  QrCode,
  Radio,
  Sparkles,
  Square,
  Star,
  Users,
  X,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import { SlideCanvas } from "@/components/studio/SlideCanvas";
import { createAudioRecorder, AudioRecorderController } from "@/lib/audio-engine";
import { saveOfflineSession } from "@/lib/offline-db";
import { formatTime } from "@/lib/rbac";
import { SlideEvent } from "@/types";

export default function LecturerStudioPage() {
  const params = useParams();
  const router = useRouter();
  const lectureId = String(params?.lectureId || "lec-cs301-05");
  const { lectures, saveRecordedLecture } = useAppStore();

  const lecture = lectures.find((l) => l.id === lectureId) || lectures[0];
  const [currentPage, setCurrentPage] = useState(1);
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [audioLevel, setAudioLevel] = useState(0);
  const [micMode, setMicMode] = useState<"real" | "simulated">("real");
  const [events, setEvents] = useState<SlideEvent[]>([]);
  const [offlineSavedCount, setOfflineSavedCount] = useState(0);
  const [showQrModal, setShowQrModal] = useState(false);
  const [showPulseModal, setShowPulseModal] = useState(false);
  const [processingAI, setProcessingAI] = useState(false);

  const recorderRef = useRef<AudioRecorderController | null>(null);
  const activeSlide =
    lecture.slides.find((s) => s.pageNumber === currentPage) || lecture.slides[0];

  // Timer & Audio Level Meter while recording
  useEffect(() => {
    if (!isRecording) return;
    const interval = setInterval(() => {
      setElapsedSec((prev) => prev + 1);
      if (micMode === "real" && recorderRef.current) {
        setAudioLevel(recorderRef.current.getLevel());
      } else {
        setAudioLevel(Math.floor(25 + Math.random() * 55));
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [isRecording, micMode]);

  // Periodic Offline-First backup to IndexedDB every 10 seconds
  useEffect(() => {
    if (!isRecording || elapsedSec === 0 || elapsedSec % 10 !== 0) return;
    saveOfflineSession({
      id: `offline-${lecture.id}`,
      lectureId: lecture.id,
      title: lecture.title,
      savedAt: new Date().toISOString(),
      durationSec: elapsedSec,
      events,
      synced: false,
    })
      .then(() => setOfflineSavedCount((c) => c + 1))
      .catch(() => {});
  }, [elapsedSec, isRecording, lecture.id, lecture.title, events]);

  const recordEvent = (
    eventType: SlideEvent["eventType"],
    label: string,
    pageNum = currentPage
  ) => {
    const ev: SlideEvent = {
      id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      lectureId: lecture.id,
      timestampSec: elapsedSec,
      pageNumber: pageNum,
      eventType,
      label,
    };
    setEvents((prev) => [ev, ...prev]);
  };

  const handleStartRecording = async () => {
    const rec = createAudioRecorder();
    recorderRef.current = rec;
    try {
      await rec.start();
      setMicMode("real");
    } catch {
      // Fallback to simulated audio stream if browser has no mic permission during demo
      setMicMode("simulated");
    }
    setIsRecording(true);
    setElapsedSec(0);
    setEvents([
      {
        id: `ev-start-${Date.now()}`,
        lectureId: lecture.id,
        timestampSec: 0,
        pageNumber: currentPage,
        eventType: "page_change",
        label: `بدء الشرح والتسجيل - سلايد ${currentPage}`,
      },
    ]);
  };

  const handleStopAndProcess = async () => {
    setIsRecording(false);
    setProcessingAI(true);
    let audioUrl: string | undefined;

    if (micMode === "real" && recorderRef.current) {
      try {
        const res = await recorderRef.current.stop();
        audioUrl = res.url;
      } catch {
        // Ignore stop error
      }
    }

    try {
      const response = await fetch("/api/ai/process-lecture", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lectureId: lecture.id,
          title: lecture.title,
          slides: lecture.slides,
          events,
        }),
      });
      const data = await response.json();
      saveRecordedLecture({
        lectureId: lecture.id,
        durationSec: Math.max(elapsedSec, 65),
        events,
        audioBlobUrl: audioUrl,
        report: data.report,
      });
    } catch {
      saveRecordedLecture({
        lectureId: lecture.id,
        durationSec: Math.max(elapsedSec, 65),
        events,
        audioBlobUrl: audioUrl,
      });
    } finally {
      setProcessingAI(false);
      router.push(`/review/${lecture.id}`);
    }
  };

  const changePage = (next: number) => {
    if (next < 1 || next > lecture.slides.length) return;
    setCurrentPage(next);
    if (isRecording) {
      recordEvent("page_change", `الانتقال إلى سلايد ${next}`, next);
    }
  };

  const handleStarMoment = () => {
    recordEvent(
      "star_bookmark",
      `⭐ نقطة هامة للامتحان — سلايد ${currentPage} (${formatTime(elapsedSec)})`
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-5">
      {/* Zero-Friction Floating Studio Control Bar */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold text-brand-600 dark:text-brand-400">
            استوديو الشرح المباشر (Zero-Friction Mode)
          </span>
          <h1 className="text-base sm:text-lg font-bold">{lecture.title}</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Primary Start / Stop Recording Button */}
          {!isRecording ? (
            <button
              onClick={handleStartRecording}
              disabled={processingAI}
              className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-bold flex items-center gap-2 shadow-sm transition-colors"
            >
              <Mic className="w-4 h-4" />
              ابدأ الشرح والتسجيل المتزامن
            </button>
          ) : (
            <>
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs font-mono font-bold">
                <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse" />
                {formatTime(elapsedSec)}
                <span className="w-12 h-2 bg-red-200 dark:bg-red-900 rounded-full overflow-hidden">
                  <span
                    className="block h-full bg-red-600 transition-all"
                    style={{ width: `${audioLevel}%` }}
                  />
                </span>
              </div>

              <button
                onClick={handleStarMoment}
                className="px-3.5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-900 text-xs font-bold flex items-center gap-1.5"
              >
                <Star className="w-4 h-4 fill-slate-900" />
                نقطة هامة ⭐
              </button>

              <button
                onClick={handleStopAndProcess}
                className="px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold flex items-center gap-1.5"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                إنهاء وتوليد التقرير بالـ AI
              </button>
            </>
          )}

          <button
            onClick={() => setShowQrModal(true)}
            className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold flex items-center gap-1.5"
            title="استخدام الموبايل كميكروفون لاسلكي"
          >
            <QrCode className="w-4 h-4" />
            مايك الموبايل (QR)
          </button>

          <button
            onClick={() => setShowPulseModal(true)}
            className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold flex items-center gap-1.5"
          >
            <Users className="w-4 h-4" />
            حضور القاعة (Live Pulse)
          </button>
        </div>
      </div>

      {processingAI && (
        <div className="rounded-2xl bg-brand-50 dark:bg-brand-950/40 border border-brand-200 dark:border-brand-800 p-5 flex items-center gap-3 text-sm font-bold text-brand-800 dark:text-brand-200">
          <Sparkles className="w-5 h-5 animate-spin text-brand-600" />
          جاري تشغيل خط الذكاء الاصطناعي (تفريغ عربي/إنجليزي + مزامنة السلايدز + استخراج تنبيهات الامتحان)...
        </div>
      )}

      {/* Main Presenter Grid */}
      <div className="grid lg:grid-cols-4 gap-5">
        <div className="lg:col-span-3 space-y-4">
          <SlideCanvas
            slide={activeSlide}
            interactive
            onAnnotate={(note) => isRecording && recordEvent("annotation", note)}
          />

          {/* Slide Navigation Bar */}
          <div className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3">
            <button
              onClick={() => changePage(currentPage - 1)}
              disabled={currentPage <= 1}
              className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 disabled:opacity-40 text-xs font-bold flex items-center gap-1"
            >
              <ChevronRight className="w-4 h-4" />
              السلايد السابقة
            </button>

            <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
              صفحة {currentPage} من {lecture.slides.length}
            </span>

            <button
              onClick={() => changePage(currentPage + 1)}
              disabled={currentPage >= lecture.slides.length}
              className="px-3 py-1.5 rounded-lg bg-brand-600 text-white disabled:opacity-40 text-xs font-bold flex items-center gap-1"
            >
              السلايد التالية
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Live Event Log & Offline Safety Sidebar */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold flex items-center gap-1.5">
                <Radio className="w-4 h-4 text-brand-600" />
                سجل المزامنة اللحظي
              </h2>
              <span className="text-[11px] font-mono text-slate-400">
                {events.length} أحداث
              </span>
            </div>

            <div className="space-y-2 max-h-[340px] overflow-y-auto">
              {events.length === 0 ? (
                <p className="text-xs text-slate-500 leading-relaxed">
                  اضغط &quot;ابدأ الشرح والتسجيل&quot; لتسجيل توقيت تقليب الصفحات،
                  الرسومات، والنجوم المهمة ⭐ تلقائياً.
                </p>
              ) : (
                events.map((ev) => (
                  <div
                    key={ev.id}
                    className={`p-2.5 rounded-xl text-xs border ${
                      ev.eventType === "star_bookmark"
                        ? "bg-amber-50 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800 font-semibold"
                        : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    <span className="font-mono text-[10px] text-slate-400 block mb-0.5">
                      {formatTime(ev.timestampSec)} • سلايد {ev.pageNumber}
                    </span>
                    {ev.label}
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
            <span className="flex items-center gap-1">
              <HardDrive className="w-3.5 h-3.5 text-emerald-600" />
              حفظ محلي (IndexedDB)
            </span>
            <span className="font-bold text-emerald-600">
              {offlineSavedCount > 0 ? `محفوظ (${offlineSavedCount}x)` : "جاهز أوفلاين"}
            </span>
          </div>
        </div>
      </div>

      {/* QR Wireless Mobile Mic Modal */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-sm w-full p-6 border border-slate-200 dark:border-slate-700 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-base">ربط الموبايل كميكروفون لاسلكي</h3>
              <button onClick={() => setShowQrModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-square max-w-[180px] mx-auto mb-4 rounded-2xl bg-slate-100 dark:bg-slate-800 border-2 border-dashed border-brand-400 flex flex-col items-center justify-center p-4 text-center">
              <QrCode className="w-20 h-20 text-brand-600 mb-2" />
              <span className="text-[11px] font-mono text-slate-500">
                SESSION: {lecture.id.toUpperCase()}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 text-center mb-4 leading-relaxed">
              امسح الكود بموبايلك ليتحول لميكروفون لاسلكي عازل للضوضاء مرتبط مباشرة
              بجلسة اللابتوب في المدرج.
            </p>
            <Link
              href={`/mic/${lecture.id}`}
              target="_blank"
              className="block w-full text-center py-2.5 rounded-xl bg-brand-600 text-white text-xs font-bold hover:bg-brand-700"
            >
              فتح صفحة مايك الموبايل للمعاينة
            </Link>
          </div>
        </div>
      )}

      {/* Live Attendance Pulse Modal */}
      {showPulseModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-sm w-full p-6 border border-slate-200 dark:border-slate-700 shadow-xl text-center">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-base">كود حضور القاعة (Live Pulse)</h3>
              <button onClick={() => setShowPulseModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-500 mb-3">
              يمنح الطلبة الحاضرين في المدرج وصولاً فورياً للملخص ونقاط مشاركة
            </p>
            <div className="py-4 px-6 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-3xl font-mono font-extrabold tracking-widest text-emerald-700 dark:text-emerald-300 mb-4">
              {lecture.livePulseCode || "MH-2027"}
            </div>
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              عدد المسجلين حضورياً الآن: {lecture.attendanceCount} طالب
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
