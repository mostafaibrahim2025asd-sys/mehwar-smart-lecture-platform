"use client";

import React, { useRef, useState } from "react";
import { Eraser, Highlighter, PenTool, Pointer } from "lucide-react";
import { SlideContent } from "@/types";

interface SlideCanvasProps {
  slide: SlideContent;
  interactive?: boolean;
  onAnnotate?: (note: string) => void;
}

type ToolMode = "pointer" | "pen" | "highlighter";

export function SlideCanvas({
  slide,
  interactive = false,
  onAnnotate,
}: SlideCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [tool, setTool] = useState<ToolMode>("pointer");
  const [isDrawing, setIsDrawing] = useState(false);
  const [laserPos, setLaserPos] = useState<{ x: number; y: number } | null>(null);

  const getCoords = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * e.currentTarget.width,
      y: ((e.clientY - rect.top) / rect.height) * e.currentTarget.height,
    };
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!interactive || tool === "pointer") return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { x, y } = getCoords(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = tool === "pen" ? "#ef4444" : "rgba(250, 204, 21, 0.45)";
    ctx.lineWidth = tool === "pen" ? 3 : 16;
    ctx.lineCap = "round";
    setIsDrawing(true);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!interactive) return;
    if (tool === "pointer") {
      const rect = e.currentTarget.getBoundingClientRect();
      setLaserPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
      return;
    }
    if (!isDrawing) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { x, y } = getCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handleMouseUp = () => {
    if (isDrawing) {
      setIsDrawing(false);
      onAnnotate?.(`رسم توضيحي (${tool === "pen" ? "قلم" : "تظليل"}) على سلايد ${slide.pageNumber}`);
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  return (
    <div className="relative rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm overflow-hidden protected-surface">
      {/* Slide Header Bar */}
      <div className="flex items-center justify-between px-5 py-3 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700">
        <span className="text-xs font-bold text-brand-600 dark:text-brand-400">
          سلايد {slide.pageNumber}
        </span>

        {interactive && (
          <div className="flex items-center gap-1.5 z-30">
            <button
              type="button"
              onClick={() => setTool("pointer")}
              className={`px-2.5 py-1 rounded-lg text-xs flex items-center gap-1 ${
                tool === "pointer"
                  ? "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300 font-semibold"
                  : "text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700"
              }`}
            >
              <Pointer className="w-3.5 h-3.5" />
              ليزر
            </button>
            <button
              type="button"
              onClick={() => setTool("pen")}
              className={`px-2.5 py-1 rounded-lg text-xs flex items-center gap-1 ${
                tool === "pen"
                  ? "bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300 font-semibold"
                  : "text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700"
              }`}
            >
              <PenTool className="w-3.5 h-3.5" />
              قلم
            </button>
            <button
              type="button"
              onClick={() => setTool("highlighter")}
              className={`px-2.5 py-1 rounded-lg text-xs flex items-center gap-1 ${
                tool === "highlighter"
                  ? "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 font-semibold"
                  : "text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700"
              }`}
            >
              <Highlighter className="w-3.5 h-3.5" />
              تظليل
            </button>
            <button
              type="button"
              onClick={clearCanvas}
              className="px-2 py-1 rounded-lg text-xs text-slate-500 hover:bg-slate-200/70 dark:hover:bg-slate-700"
              title="مسح الرسومات"
            >
              <Eraser className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Slide Content + Drawing Canvas Layer */}
      <div className="relative p-6 sm:p-8 min-h-[340px] flex flex-col justify-center">
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-2">
          {slide.title}
        </h2>
        {slide.subtitle && (
          <p className="text-sm font-medium text-brand-600 dark:text-brand-400 mb-5">
            {slide.subtitle}
          </p>
        )}

        <ul className="space-y-3 text-slate-700 dark:text-slate-200 text-sm sm:text-base leading-relaxed">
          {slide.bullets.map((b, i) => (
            <li key={i} className="flex items-start gap-2.5">
              <span className="mt-2 w-2 h-2 rounded-full bg-brand-500 shrink-0" />
              <span dir="auto">{b}</span>
            </li>
          ))}
        </ul>

        {slide.formula && (
          <div className="mt-5 p-3.5 rounded-xl bg-brand-50 dark:bg-brand-950/50 border border-brand-200 dark:border-brand-800 text-center font-mono text-sm font-bold text-brand-800 dark:text-brand-200 code-ltr">
            {slide.formula}
          </div>
        )}

        {slide.codeSnippet && (
          <pre className="mt-5 p-4 rounded-xl bg-slate-900 text-emerald-300 text-xs sm:text-sm overflow-x-auto code-ltr font-mono leading-relaxed">
            <code>{slide.codeSnippet}</code>
          </pre>
        )}

        {interactive && (
          <>
            <canvas
              ref={canvasRef}
              width={900}
              height={460}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={() => {
                setIsDrawing(false);
                setLaserPos(null);
              }}
              className={`absolute inset-0 w-full h-full z-10 ${
                tool === "pointer" ? "cursor-crosshair" : "cursor-cell"
              }`}
            />
            {tool === "pointer" && laserPos && (
              <div
                className="pointer-events-none absolute z-20 w-4 h-4 -ml-2 -mt-2 rounded-full bg-red-500/80 shadow-[0_0_14px_4px_rgba(239,68,68,0.85)]"
                style={{ left: laserPos.x, top: laserPos.y }}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
