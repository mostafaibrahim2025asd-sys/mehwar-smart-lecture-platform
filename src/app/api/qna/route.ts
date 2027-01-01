import { NextRequest, NextResponse } from "next/server";
import { INITIAL_QNA } from "@/lib/mock-data";

const BLOCKED_WORDS = ["غبي", "فاشل", "تافه", "شتيمة", "زفت"];

export async function GET() {
  // Strip student university ID for non-admin responses (Anonymous Q&A)
  const sanitized = INITIAL_QNA.map((q) => ({
    id: q.id,
    lectureId: q.lectureId,
    courseId: q.courseId,
    pageNumber: q.pageNumber,
    timestampSec: q.timestampSec,
    clusterGroupId: q.clusterGroupId,
    clusterCount: q.clusterCount,
    questionText: q.questionText,
    aiSuggestedAnswer: q.aiSuggestedAnswer,
    taAnswer: q.taAnswer,
    answeredBy: q.answeredBy,
    contradictionFlag: q.contradictionFlag,
    contradictionReason: q.contradictionReason,
    escalatedToLecturer: q.escalatedToLecturer,
    upvotesCount: q.upvotesCount,
    createdAt: q.createdAt,
    answeredAt: q.answeredAt,
  }));
  return NextResponse.json({ questions: sanitized });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const text: string = body.questionText || "";
  if (BLOCKED_WORDS.some((w) => text.includes(w))) {
    return NextResponse.json(
      {
        blocked: true,
        error: "تم حجب السؤال بواسطة فلتر النزاهة الأكاديمية.",
      },
      { status: 422 }
    );
  }
  return NextResponse.json({ blocked: false, status: "created" }, { status: 201 });
}
