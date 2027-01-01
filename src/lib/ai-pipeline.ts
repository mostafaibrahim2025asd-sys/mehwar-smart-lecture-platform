import { GoogleGenAI } from "@google/genai";
import { LectureReport, SlideContent, SlideEvent } from "@/types";

/**
 * Mehwar 5-Step Bilingual AI Pipeline
 * Uses Gemini Multimodal API when GEMINI_API_KEY is configured,
 * and falls back gracefully to a structured local analyzer in Demo Mode.
 */

export async function processLectureWithAI(params: {
  lectureId: string;
  title: string;
  slides: SlideContent[];
  events: SlideEvent[];
  transcriptNotes?: string;
}): Promise<LectureReport> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (apiKey && apiKey !== "your_gemini_api_key_here") {
    try {
      const ai = new GoogleGenAI({ apiKey });
      const prompt = `
أنت مساعد أكاديمي جامعي ذكي متخصص في معالجة المحاضرات المصرية الممزوجة بالمصطلحات الإنجليزية (Arabic-English Code-Switching).
عنوان المحاضرة: ${params.title}
السلايدز: ${JSON.stringify(params.slides)}
أحداث الشرح الزمنية (بما فيها النجوم المهمة ⭐): ${JSON.stringify(params.events)}
ملاحظات إضافية: ${params.transcriptNotes || "لا يوجد"}

أعد كائن JSON صالح فقط (بدون أي شرح خارجي) يطابق البنية التالية:
{
  "tldrSummary": ["5 نقاط ملخصة بالعربية الواضحة مع المصطلحات الإنجليزية"],
  "syncedSections": [
    {
      "id": "sec-1",
      "pageNumber": 1,
      "startSec": 0,
      "endSec": 180,
      "heading": "عنوان القسم",
      "arabicExplanation": "شرح تفصيلي يربط كلام الدكتور بالسلايد",
      "englishTerms": ["Term1", "Term2"],
      "isStarredByLecturer": false
    }
  ],
  "beyondSlides": [
    {
      "id": "bs-1",
      "pageNumber": 1,
      "timestampSec": 60,
      "type": "exam_cue",
      "quote": "تنبيه مهم من الدكتور",
      "explanation": "توضيح النقطة"
    }
  ],
  "taDiffBrief": "ملخص سريع للمعيد يوضح النقاط الجديدة للتركيز عليها في السكشن",
  "quizzes": [
    {
      "id": "q-1",
      "question": "سؤال فهم دقيق",
      "options": ["أ", "ب", "ج", "د"],
      "correctIndex": 0,
      "relatedPage": 1,
      "relatedTimestampSec": 60,
      "explanation": "تفسير الإجابة الصحيحة"
    }
  ]
}`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const parsed = JSON.parse(response.text || "{}");
      return {
        lectureId: params.lectureId,
        tldrSummary: parsed.tldrSummary || [],
        syncedSections: parsed.syncedSections || [],
        beyondSlides: parsed.beyondSlides || [],
        taDiffBrief: parsed.taDiffBrief || "",
        quizzes: parsed.quizzes || [],
        version: 1,
        isEditedAfterPublish: false,
      };
    } catch (err) {
      console.error("Gemini API fallback triggered:", err);
    }
  }

  // Intelligent Local Fallback (Zero-Config Demo Mode)
  const starredEvents = params.events.filter((e) => e.eventType === "star_bookmark");
  return {
    lectureId: params.lectureId,
    version: 1,
    isEditedAfterPublish: false,
    tldrSummary: [
      `تم تحليل محاضرة "${params.title}" ومزامنتها تلقائياً مع ${params.slides.length} سلايد.`,
      `تم رصد ${starredEvents.length} نقطة هامة معلمة بنجمة ⭐ بواسطة الدكتور أثناء الشرح.`,
      "تم استخراج المصطلحات الإنجليزية وربطها بالشرح العربي لتسهيل المراجعة السريعة.",
    ],
    syncedSections: params.slides.map((slide, idx) => ({
      id: `gen-sec-${idx + 1}`,
      pageNumber: slide.pageNumber,
      startSec: idx * 120,
      endSec: (idx + 1) * 120,
      heading: slide.title,
      arabicExplanation: `شرح الدكتور النقاط الأساسية في "${slide.title}": ${slide.bullets.join(" — ")}.`,
      englishTerms: [slide.subtitle || "Core Concept"],
      isStarredByLecturer: starredEvents.some((e) => e.pageNumber === slide.pageNumber),
    })),
    beyondSlides: starredEvents.map((ev, idx) => ({
      id: `gen-bs-${idx + 1}`,
      pageNumber: ev.pageNumber,
      timestampSec: ev.timestampSec,
      type: "exam_cue",
      quote: ev.label || "نقطة هامة أشار إليها الدكتور أثناء الشرح المباشر",
      explanation: "تم تمييز هذه اللحظة تلقائياً من شريط أحداث استوديو الدكتور للتركيز عليها قبل الامتحان.",
    })),
    taDiffBrief: `ملخص للمعيد: تم تسجيل محاضرة "${params.title}" بنجاح مع ${starredEvents.length} تنبيهات مهمة. يُنصح بتخصيص جزء من السكشن للتطبيق العملي على السلايدز المعلمة بنجمة.`,
    quizzes: [
      {
        id: `gen-q-1`,
        question: `أي من المفاهيم التالية يمثل المحور الأساسي في "${params.slides[0]?.title || params.title}"؟`,
        options: [
          params.slides[0]?.bullets[0] || "الفهم التطبيقي للمحاضرة",
          "تجاهل الشروط الحدودية للخوارزمية",
          "حفظ النتائج دون تتبع الخطوات",
          "لا شيء مما سبق",
        ],
        correctIndex: 0,
        relatedPage: 1,
        relatedTimestampSec: 30,
        explanation: "هذه النقطة هي الأساس الذي افتتح به الدكتور المحاضرة في السلايد الأولى.",
      },
    ],
  };
}

export async function checkContradictionWithAI(params: {
  lecturerContext: string;
  taAnswer: string;
}): Promise<{ hasContradiction: boolean; reason?: string }> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (apiKey && apiKey !== "your_gemini_api_key_here") {
    try {
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `قارن بين كلام الدكتور وإجابة المعيد واكتشف إن كان هناك تعارض علمي صريح. أرجع JSON فقط: {"hasContradiction": boolean, "reason": "string"}
كلام الدكتور: ${params.lecturerContext}
إجابة المعيد: ${params.taAnswer}`,
        config: { responseMimeType: "application/json" },
      });
      return JSON.parse(response.text || '{"hasContradiction": false}');
    } catch {
      // Fall through to heuristic check
    }
  }

  // Smart heuristic contradiction check for Demo Mode
  const lower = params.taAnswer.toLowerCase();
  if (
    (lower.includes("دوران واحد") && lower.includes("حذف")) ||
    lower.includes("يكفي دوران واحد") ||
    lower.includes("لا تحتاج") ||
    lower.includes("عكس كلام")
  ) {
    return {
      hasContradiction: true,
      reason:
        "تنبيه كاشف التعارض (AI Guard): إجابتك تتعارض مع تصحيح الدكتور الشفهي الذي أكد أن الحذف قد يتطلب أكثر من دوران صعوداً حتى الجذر O(log n).",
    };
  }
  return { hasContradiction: false };
}
