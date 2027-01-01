import { NextRequest, NextResponse } from "next/server";
import { INITIAL_QNA } from "@/lib/mock-data";

const BLOCKED_WORDS = ["غبي", "فاشل", "تافه", "شتيمة", "زفت"];

export async function GET() {
  // Strip student university ID for non-admin responses (Anonymous Q&A)
  const sanitized = INITIAL_QNA.map(({ authorUniversityId: _hidden, ...rest }) => rest);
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
