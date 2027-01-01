import { NextRequest, NextResponse } from "next/server";
import { INITIAL_LECTURES } from "@/lib/mock-data";

export async function GET() {
  return NextResponse.json({
    lectures: INITIAL_LECTURES,
    mode: process.env.NEXT_PUBLIC_SUPABASE_URL ? "supabase" : "demo-local",
  });
}

export async function POST(req: NextRequest) {
  const payload = await req.json();
  return NextResponse.json(
    {
      status: "accepted",
      message: "تم تسجيل المحاضرة في قائمة المعالجة",
      receivedAt: new Date().toISOString(),
      lectureId: payload.lectureId || `lec-${Date.now()}`,
    },
    { status: 201 }
  );
}
