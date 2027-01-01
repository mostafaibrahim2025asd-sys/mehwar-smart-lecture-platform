"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  HelpCircle,
  MessageSquare,
  Pause,
  Play,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  ThumbsUp,
  VolumeX,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import { SlideCanvas } from "@/components/studio/SlideCanvas";
import { WatermarkOverlay } from "@/components/study/WatermarkOverlay";
import { formatTime } from "@/lib/rbac";

type StudyTab = "tldr" | "synced" | "beyond" | "qna" | "quiz";

function StudentStudyContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const lectureId = String(params?.lectureId || "lec-cs301-04");
  const {
    lectures,
    qnaList,
    submitQuestion,
    upvoteQuestion,
    escalateQuestion,
    checkedInLectures,
    checkInAttendance,
  } = useAppStore();

  const lecture = lectures.find((l) => l.id === lectureId) || lectures[0];
  const initialPage = Number(searchParams?.get("page") || 1);
  const initialTime = Number(searchParams?.get("t") || 0);

  const [currentPage, setCurrentPage] = useState(
    initialPage >= 1 && initialPage <= lecture.slides.length ? initialPage : 1
  );
  const [currentTime, setCurrentTime] = useState(initialTime);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeTab, setActiveTab] = useState<StudyTab>("synced");

  // Q&A form state
  const [questionText, setQuestionText] = useState("");
  const [qnaFeedback, setQnaFeedback] = useState<{ type: "ok" | "err"; msg: string } | null>(
    null
  );

  // Micro-Quiz state
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const activeSlide =
    lecture.slides.find((s) => s.pageNumber === currentPage) || lecture.slides[0];

  const lectureQna = qnaList.filter((q) => q.lectureId === lecture.id);
  const isCheckedIn = checkedInLectures.includes(lecture.id);

  // Simulated synchronized playback timer (also works alongside real audio blob if present)
  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setCurrentTime((prev) => {
        if (prev >= lecture.durationSec) {
          setIsPlaying(false);
          return prev;
        }
        const next = prev + 1;
        // Auto-sync slide page with timeline sections
        const matchingSection = lecture.report.syncedSections.find(
          (s) => next >= s.startSec && next < s.endSec
        );
        if (matchingSection && matchingSection.pageNumber !== currentPage) {
          setCurrentPage(matchingSection.pageNumber);
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isPlaying, lecture.durationSec, lecture.report.syncedSections, currentPage]);

  const jumpToMoment = (pageNumber: number, timestampSec: number) => {
    setCurrentPage(pageNumber);
    setCurrentTime(timestampSec);
    if (lecture.audioEnabled) {
      setIsPlaying(true);
    }
  };

  const handleAskQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionText.trim()) return;
    const res = submitQuestion({
      lectureId: lecture.id,
      courseId: lecture.courseId,
      pageNumber: currentPage,
      timestampSec: currentTime,
      questionText: questionText.trim(),
    });
    if (res.blocked) {
      setQnaFeedback({ type: "err", msg: res.reason || "تم حجب السؤال." });
    } else {
      setQuestionText("");
      setQnaFeedback({
        type: "ok",
        msg: "تم إرسال سؤالك مجهول الهوية وربطه بالسلايد والدقيقة الحالية.",
      });
    }
  };

  return (
    <div
      className="max-w-7xl mx-auto px-4 py-6 space-y-5"
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* Top Lecture Header + Edit Transparency Badge */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="text-xs font-mono font-bold text-brand-600">
              محاضرة #{lecture.lectureNumber}
            </span>
            {lecture.report.isEditedAfterPublish && (
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300 font-semibold">
                تحديث شفاف (v{lecture.report.version}) بواسطة {lecture.report.lastEditedBy}
              </span>
            )}
            <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 font-semibold flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" />
              بث محمي بعلامة مائية ديناميكية
            </span>
          </div>
          <h1 className="text-xl font-bold">{lecture.title}</h1>
        </div>

        {!isCheckedIn ? (
          <button
            onClick={() => checkInAttendance(lecture.id)}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold self-start"
          >
            تأكيد حضور القاعة (Live Pulse)
          </button>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="w-4 h-4" />
            تم توثيق حضورك (+10 نقاط تفاعل)
          </span>
        )}
      </div>

      {/* Split-Screen Interactive Study Workspace */}
      <div className="grid lg:grid-cols-12 gap-5 items-start">
        {/* Right Side (7 cols): Protected Slide Viewer + Smart Audio Timeline */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative">
            <WatermarkOverlay lectureId={lecture.id} />
            <SlideCanvas slide={activeSlide} interactive={false} />
          </div>

          {/* Slide Stepper */}
          <div className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2.5">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage <= 1}
              className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 disabled:opacity-40 text-xs font-bold flex items-center gap-1"
            >
              <ChevronRight className="w-4 h-4" />
              السابقة
            </button>
            <span className="text-xs font-bold">
              سلايد {currentPage} من {lecture.slides.length}
            </span>
            <button
              onClick={() =>
                setCurrentPage((p) => Math.min(lecture.slides.length, p + 1))
              }
              disabled={currentPage >= lecture.slides.length}
              className="px-3 py-1.5 rounded-lg bg-brand-600 text-white disabled:opacity-40 text-xs font-bold flex items-center gap-1"
            >
              التالية
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>

          {/* Smart Synchronized Audio Timeline with Color-Coded Markers */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-3">
            {!lecture.audioEnabled ? (
              <div className="flex items-center gap-2 text-xs text-slate-500 py-2">
                <VolumeX className="w-4 h-4" />
                اختار دكتور المادة نشر التقرير التفاعلي النصي فقط بدون ملف صوتي لهذه المحاضرة.
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setIsPlaying((p) => !p)}
                    className="w-10 h-10 rounded-full bg-brand-600 hover:bg-brand-700 text-white flex items-center justify-center shrink-0 shadow-sm"
                  >
                    {isPlaying ? (
                      <Pause className="w-4 h-4" />
                    ) : (
                      <Play className="w-4 h-4 fill-white" />
                    )}
                  </button>

                  <div className="flex-1 space-y-1.5">
                    <div className="relative h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-brand-600 transition-all"
                        style={{
                          width: `${Math.min(100, (currentTime / Math.max(1, lecture.durationSec)) * 100)}%`,
                        }}
                      />
                      {/* Timeline Markers: Blue=Slide, Gold=Exam Cue, Green=Beyond Slides */}
                      {lecture.report.syncedSections.map((sec) => (
                        <button
                          key={sec.id}
                          title={`سلايد ${sec.pageNumber}: ${sec.heading}`}
                          onClick={() => jumpToMoment(sec.pageNumber, sec.startSec)}
                          className="absolute top-0 bottom-0 w-1.5 bg-blue-400 hover:bg-blue-600"
                          style={{
                            right: `${(sec.startSec / Math.max(1, lecture.durationSec)) * 100}%`,
                          }}
                        />
                      ))}
                      {lecture.report.beyondSlides.map((bs) => (
                        <button
                          key={bs.id}
                          title={`⭐ ${bs.quote}`}
                          onClick={() => jumpToMoment(bs.pageNumber, bs.timestampSec)}
                          className={`absolute top-0 bottom-0 w-2 ${
                            bs.type === "exam_cue" ? "bg-amber-400" : "bg-emerald-400"
                          }`}
                          style={{
                            right: `${(bs.timestampSec / Math.max(1, lecture.durationSec)) * 100}%`,
                          }}
                        />
                      ))}
                    </div>

                    <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
                      <span>{formatTime(currentTime)}</span>
                      <span>{formatTime(lecture.durationSec)}</span>
                    </div>
                  </div>
                </div>

                {/* Color Legend */}
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 pt-1">
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-500" /> بداية سلايد
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> تنبيه امتحان ⭐
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" /> إضافة من الدكتور
                  </span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Left Side (5 cols): Interactive 5-Tab AI Report & Micro-Quiz */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
          <div className="flex overflow-x-auto border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-1.5 gap-1">
            {[
              { id: "synced", label: "التفصيل المتزامن", icon: Clock },
              { id: "beyond", label: "إضافات الدكتور ⭐", icon: Star },
              { id: "tldr", label: "ملخص سريع", icon: Sparkles },
              { id: "qna", label: `النقاش (${lectureQna.length})`, icon: MessageSquare },
              { id: "quiz", label: "اختبر فهمك", icon: HelpCircle },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as StudyTab)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition-colors ${
                    activeTab === tab.id
                      ? "bg-white dark:bg-slate-900 text-brand-700 dark:text-brand-300 shadow-sm"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="p-4 max-h-[540px] overflow-y-auto space-y-3">
            {/* Tab 1: Synced Sections */}
            {activeTab === "synced" &&
              lecture.report.syncedSections.map((sec) => {
                const isActive = sec.pageNumber === currentPage;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => jumpToMoment(sec.pageNumber, sec.startSec)}
                    className={`w-full text-right p-3.5 rounded-xl border transition-all ${
                      isActive
                        ? "border-brand-500 bg-brand-50/70 dark:bg-brand-950/40"
                        : "border-slate-200 dark:border-slate-800 hover:border-brand-300"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-xs font-bold text-brand-700 dark:text-brand-300 flex items-center gap-1">
                        {sec.isStarredByLecturer && (
                          <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                        )}
                        سلايد {sec.pageNumber}: {sec.heading}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">
                        {formatTime(sec.startSec)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed mb-2">
                      {sec.arabicExplanation}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {sec.englishTerms.map((term) => (
                        <span
                          key={term}
                          dir="ltr"
                          className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                        >
                          {term}
                        </span>
                      ))}
                    </div>
                  </button>
                );
              })}

            {/* Tab 2: Beyond the Slides (Exam Cues & Verbal Additions) */}
            {activeTab === "beyond" &&
              lecture.report.beyondSlides.map((item) => (
                <div
                  key={item.id}
                  onClick={() => jumpToMoment(item.pageNumber, item.timestampSec)}
                  className="cursor-pointer p-4 rounded-xl border border-amber-200 dark:border-amber-800/60 bg-amber-50/60 dark:bg-amber-950/20 hover:border-amber-400 transition-colors"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-200/80 text-amber-900">
                      {item.type === "exam_cue"
                        ? "⭐ تنبيه امتحان"
                        : item.type === "verbal_correction"
                        ? "⚠️ تصحيح شفهي للكتاب"
                        : "💡 مثال إضافي خارج السلايد"}
                    </span>
                    <span className="text-[11px] font-mono text-amber-800 dark:text-amber-300">
                      سلايد {item.pageNumber} • {formatTime(item.timestampSec)}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white leading-relaxed mb-1.5">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {item.explanation}
                  </p>
                </div>
              ))}

            {/* Tab 3: TL;DR Quick Summary + Micro-Quiz Prompt */}
            {activeTab === "tldr" && (
              <div className="space-y-4">
                <div className="rounded-xl bg-brand-50 dark:bg-brand-950/30 p-4 border border-brand-200 dark:border-brand-800">
                  <h3 className="text-xs font-bold text-brand-800 dark:text-brand-300 mb-2 flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4" />
                    الخلاصة الذكية في 5 نقاط
                  </h3>
                  <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                    {lecture.report.tldrSummary.map((pt, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="font-bold text-brand-600">{i + 1}.</span>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  onClick={() => setActiveTab("quiz")}
                  className="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold"
                >
                  تأكد من فهمك عبر اختبار الـ 3 أسئلة (Active Recall)
                </button>
              </div>
            )}

            {/* Tab 4: Slide-Linked Anonymous Q&A */}
            {activeTab === "qna" && (
              <div className="space-y-4">
                <form onSubmit={handleAskQuestion} className="space-y-2">
                  <textarea
                    rows={2}
                    value={questionText}
                    onChange={(e) => setQuestionText(e.target.value)}
                    placeholder={`اسأل سؤالاً مجهول الهوية مربوطاً بسلايد ${currentPage} (${formatTime(currentTime)})...`}
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-slate-500">
                      هويتك مخفية عن الزملاء والمعيد • محمي بفلتر AI
                    </span>
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-lg bg-brand-600 text-white text-xs font-bold flex items-center gap-1"
                    >
                      <Send className="w-3.5 h-3.5" />
                      إرسال
                    </button>
                  </div>
                  {qnaFeedback && (
                    <p
                      className={`text-[11px] font-semibold ${
                        qnaFeedback.type === "err" ? "text-red-600" : "text-emerald-600"
                      }`}
                    >
                      {qnaFeedback.msg}
                    </p>
                  )}
                </form>

                <div className="space-y-3">
                  {lectureQna.map((q) => (
                    <div
                      key={q.id}
                      className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2"
                    >
                      <div className="flex items-center justify-between text-[11px] text-slate-500">
                        <span>
                          طالب مجهول • سلايد {q.pageNumber} ({formatTime(q.timestampSec)})
                        </span>
                        <button
                          onClick={() => upvoteQuestion(q.id)}
                          className="flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 hover:bg-brand-100 text-slate-700 dark:text-slate-200 font-bold"
                        >
                          <ThumbsUp className="w-3 h-3" />
                          {q.upvotesCount}
                        </button>
                      </div>
                      <p className="text-xs font-bold">{q.questionText}</p>
                      {q.taAnswer ? (
                        <div className="p-2.5 rounded-lg bg-purple-50 dark:bg-purple-950/30 text-xs space-y-1">
                          <span className="font-bold text-purple-700 dark:text-purple-300 block">
                            إجابة {q.answeredBy}:
                          </span>
                          <p>{q.taAnswer}</p>
                          {q.contradictionFlag && (
                            <div className="mt-2 p-2 rounded bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-[11px] flex items-start gap-1.5">
                              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                              <span>{q.contradictionReason}</span>
                            </div>
                          )}
                          {!q.escalatedToLecturer && (
                            <button
                              onClick={() => escalateQuestion(q.id)}
                              className="text-[11px] font-bold text-amber-700 hover:underline mt-1"
                            >
                              طلب مراجعة الدكتور (Escalate)
                            </button>
                          )}
                        </div>
                      ) : (
                        <p className="text-[11px] text-slate-400">
                          بانتظار اعتماد إجابة المعيد...
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab 5: Active Recall Micro-Quiz (Wrong answer jumps to exact timestamp!) */}
            {activeTab === "quiz" && (
              <div className="space-y-4">
                {lecture.report.quizzes.map((q, idx) => {
                  const picked = selectedAnswers[q.id];
                  const isCorrect = picked === q.correctIndex;
                  return (
                    <div
                      key={q.id}
                      className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2.5"
                    >
                      <p className="text-xs font-bold">
                        {idx + 1}. {q.question}
                      </p>
                      <div className="space-y-1.5">
                        {q.options.map((opt, oi) => (
                          <button
                            key={oi}
                            type="button"
                            onClick={() =>
                              setSelectedAnswers((prev) => ({ ...prev, [q.id]: oi }))
                            }
                            className={`w-full text-right px-3 py-2 rounded-lg text-xs border transition-colors ${
                              picked === oi
                                ? "border-brand-600 bg-brand-50 dark:bg-brand-950/40 font-bold"
                                : "border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                      {quizSubmitted && (
                        <div
                          className={`p-2.5 rounded-lg text-xs ${
                            isCorrect
                              ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
                              : "bg-red-50 text-red-800 dark:bg-red-950/40 dark:text-red-300"
                          }`}
                        >
                          <p className="font-bold mb-1">
                            {isCorrect ? "إجابة صحيحة!" : "إجابة غير دقيقة"}
                          </p>
                          <p>{q.explanation}</p>
                          {!isCorrect && (
                            <button
                              onClick={() =>
                                jumpToMoment(q.relatedPage, q.relatedTimestampSec)
                              }
                              className="mt-2 px-3 py-1 rounded-lg bg-red-600 text-white text-[11px] font-bold"
                            >
                              اسمع شرح الدكتور لهذه النقطة (سلايد {q.relatedPage} •{" "}
                              {formatTime(q.relatedTimestampSec)})
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
                <button
                  onClick={() => setQuizSubmitted(true)}
                  className="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold"
                >
                  تصحيح الاختبار وكشف نقاط الضعف
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function StudentStudyPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-12 text-center text-sm text-slate-500">
          جاري تحميل مساحة المذاكرة المتزامنة...
        </div>
      }
    >
      <StudentStudyContent />
    </Suspense>
  );
}
