import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { processLectureWithAI } from "@/lib/ai-pipeline";

const ProcessSchema = z.object({
  lectureId: z.string().min(1),
  title: z.string().min(1),
  slides: z.array(
    z.object({
      pageNumber: z.number(),
      title: z.string(),
      subtitle: z.string().optional(),
      bullets: z.array(z.string()),
      replayCount: z.number().default(0),
    })
  ),
  events: z.array(
    z.object({
      id: z.string(),
      lectureId: z.string(),
      timestampSec: z.number(),
      pageNumber: z.number(),
      eventType: z.enum(["page_change", "annotation", "star_bookmark", "live_pulse"]),
      label: z.string().optional(),
    })
  ),
  transcriptNotes: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = ProcessSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "بيانات غير صالحة لمعالجة المحاضرة", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const report = await processLectureWithAI(parsed.data);
    return NextResponse.json({ status: "ok", report });
  } catch (error) {
    return NextResponse.json(
      { error: "حدث خطأ أثناء تشغيل محرك الذكاء الاصطناعي", detail: String(error) },
      { status: 500 }
    );
  }
}
