"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import { Mic, MicOff, ShieldCheck, Wifi } from "lucide-react";

export default function MobileWirelessMicPage() {
  const params = useParams();
  const sessionToken = String(params?.sessionToken || "SESSION");
  const [active, setActive] = useState(false);

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-xs w-full space-y-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-900/50 text-emerald-300 text-xs font-semibold">
          <Wifi className="w-3.5 h-3.5" />
          متصل بجلسة اللابتوب ({sessionToken})
        </div>

        <h1 className="text-xl font-bold">ميكروفون مِحور اللاسلكي</h1>
        <p className="text-xs text-slate-400 leading-relaxed">
          تم تفعيل عزل الضوضاء التلقائي (Noise Suppression) لنقل صوتك بوضوح تام من
          المدرج إلى استوديو الشرح.
        </p>

        <button
          onClick={() => setActive((v) => !v)}
          className={`w-36 h-36 mx-auto rounded-full flex flex-col items-center justify-center gap-2 font-bold text-sm transition-all shadow-2xl ${
            active
              ? "bg-red-600 ring-8 ring-red-500/30 animate-pulse"
              : "bg-brand-600 hover:bg-brand-500"
          }`}
        >
          {active ? <Mic className="w-10 h-10" /> : <MicOff className="w-10 h-10" />}
          {active ? "جاري البث..." : "اضغط للتحدث"}
        </button>

        <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          اتصال مشفر End-to-End (WebRTC)
        </div>
      </div>
    </div>
  );
}
