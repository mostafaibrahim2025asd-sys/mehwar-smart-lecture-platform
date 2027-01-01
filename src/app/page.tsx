"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Mic,
  ShieldCheck,
  Sparkles,
  Users,
  BarChart3,
} from "lucide-react";

export default function HomePage() {
  const pillars = [
    {
      title: "للدكتور (Zero-Friction Studio)",
      desc: "شرح مباشر من السلايدز أو الـ PDF مع تسجيل متزامن بضغطة زر، عمل أوفلاين، غرفة مراجعة قبل النشر، وخريطة حرارية لأصعب النقاط.",
      icon: Mic,
      href: "/studio/lec-cs301-05",
      cta: "جرّب استوديو الشرح",
    },
    {
      title: "للمعيد (TA Lab & Smart Q&A)",
      desc: "ملخص تلقائي لفروق المحاضرة (Diff Brief)، تجميع الأسئلة المتشابهة بالـ AI، وكاشف التعارض العلمي لضمان توافق السكشن مع المحاضرة.",
      icon: Users,
      href: "/ta-lab/cs301",
      cta: "افتح مركز المعيد",
    },
    {
      title: "للطالب (Split-Screen Workspace)",
      desc: "مزامنة لحظية بين الصوت والسلايد، استخراج إضافات وتنبيهات الدكتور خارج الكتاب، بحث داخل صوت المحاضرات، واختبار فهم تفاعلي.",
      icon: BookOpen,
      href: "/study/lec-cs301-04",
      cta: "ادخل مساحة المذاكرة",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 sm:py-16">
      <section className="text-center max-w-3xl mx-auto mb-14">
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300 mb-5">
          <Sparkles className="w-3.5 h-3.5" />
          المنصة الجامعية الذكية للمحاضرات المتزامنة
        </span>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight mb-5">
          كل محاضرة تتحول بضغطة زر إلى{" "}
          <span className="text-brand-600 dark:text-brand-400">
            مرجع تفاعلي متزامن
          </span>
        </h1>
        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed mb-8">
          منصة <strong>مِحور</strong> تجمع الدكتور والمعيد والطالب داخل مثلث
          نزاهة واحد: شرح مباشر مع تسجيل أوفلاين، دعم كامل للعامية المصرية
          الممزوجة بالمصطلحات الإنجليزية، وحماية ديناميكية ضد التسريب.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold shadow-sm transition-colors"
          >
            ادخل لوحة التحكم
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <Link
            href="/study/lec-cs301-04"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold transition-colors"
          >
            معاينة محاضرة AVL المتزامنة
          </Link>
          <Link
            href="/analytics/cs301"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-sm font-semibold transition-colors"
          >
            <BarChart3 className="w-4 h-4" />
            لوحة التحليلات والنزاهة
          </Link>
        </div>
      </section>

      {/* Integrity Triangle Cards */}
      <section className="grid md:grid-cols-3 gap-6 mb-14">
        {pillars.map((p) => {
          const Icon = p.icon;
          return (
            <div
              key={p.title}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between shadow-sm hover:border-brand-300 dark:hover:border-brand-700 transition-colors"
            >
              <div>
                <div className="w-11 h-11 rounded-xl bg-brand-50 dark:bg-brand-900/40 text-brand-600 dark:text-brand-400 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                  {p.title}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-5">
                  {p.desc}
                </p>
              </div>
              <Link
                href={p.href}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-600 dark:text-brand-400 hover:underline"
              >
                {p.cta}
                <ArrowLeft className="w-4 h-4" />
              </Link>
            </div>
          );
        })}
      </section>

      {/* Integrity & Defensive Features Strip */}
      <section className="rounded-2xl bg-slate-900 text-white p-6 sm:p-8">
        <div className="flex items-center gap-2.5 mb-4">
          <ShieldCheck className="w-6 h-6 text-emerald-400" />
          <h3 className="text-lg font-bold">
            هندسة النزاهة والحماية المدمجة في السيستم
          </h3>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-slate-300">
          {[
            "علامة مائية ديناميكية محمية بـ MutationObserver لمنع التسريب",
            "سجل شفافية غير قابل للتلاعب (Audit Log) وشارات تعديل",
            "تسجيل Offline-First عبر IndexedDB وميكروفون موبايل بالـ QR",
            "وضع تشاركي تلقائي (Collaborative Mode) عند عدم توفر التسجيل",
          ].map((item) => (
            <div key={item} className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
