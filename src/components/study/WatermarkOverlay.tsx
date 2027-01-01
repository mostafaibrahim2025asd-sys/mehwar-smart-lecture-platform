"use client";

import React, { useEffect, useRef, useState } from "react";
import { buildWatermarkPayload } from "@/lib/watermark";
import { useAppStore } from "@/lib/store";

interface WatermarkOverlayProps {
  lectureId: string;
}

export function WatermarkOverlay({ lectureId }: WatermarkOverlayProps) {
  const { currentUser, logSecurityEvent } = useAppStore();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [tamperCount, setTamperCount] = useState(0);

  const payload = buildWatermarkPayload(
    currentUser.universityId,
    currentUser.fullName,
    lectureId
  );

  // MutationObserver detects DevTools attempts to delete or hide the watermark
  useEffect(() => {
    const el = containerRef.current;
    if (!el || !el.parentElement) return;

    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === "attributes" || m.type === "childList") {
          const style = window.getComputedStyle(el);
          if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") {
            el.style.display = "grid";
            el.style.visibility = "visible";
            el.style.opacity = "1";
            setTamperCount((c) => c + 1);
            logSecurityEvent({
              entityType: "security",
              entityId: lectureId,
              courseId: "cs301",
              actorName: `${currentUser.fullName} (${currentUser.universityId})`,
              actorRole: currentUser.role,
              action: "محاولة إخفاء العلامة المائية (Auto-Restored)",
              details: `تمت استعادة العلامة المائية تلقائياً عبر MutationObserver (Hash: ${payload.sessionHash}).`,
              severity: "critical",
            });
          }
        }
      }
    });

    observer.observe(el, { attributes: true, attributeFilter: ["style", "class"] });
    return () => observer.disconnect();
  }, [lectureId, currentUser, payload.sessionHash, logSecurityEvent]);

  const stamp = `${payload.universityId} • ${payload.fullName} • ${payload.sessionHash}`;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 grid grid-cols-2 grid-rows-3 overflow-hidden select-none"
    >
      {Array.from({ length: 6 }).map((_, idx) => (
        <div
          key={idx}
          className="flex items-center justify-center -rotate-12 text-[11px] font-mono font-semibold text-slate-900/[0.08] dark:text-white/[0.08] whitespace-nowrap"
        >
          {stamp}
        </div>
      ))}
      {tamperCount > 0 && (
        <div className="absolute bottom-2 left-2 bg-red-600 text-white text-[10px] px-2 py-0.5 rounded">
          تنبيه أمان: تم توثيق محاولة تعديل طبقة الحماية
        </div>
      )}
    </div>
  );
}
