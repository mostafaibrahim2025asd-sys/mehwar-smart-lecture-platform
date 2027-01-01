import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { checkContradictionWithAI } from "@/lib/ai-pipeline";

const ContradictionSchema = z.object({
  lecturerContext: z.string().min(1),
  taAnswer: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = ContradictionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "يرجى إرسال نص الشرح وإجابة المعيد للفحص" },
        { status: 400 }
      );
    }

    const result = await checkContradictionWithAI(parsed.data);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: "تعذر فحص التعارض العلمي", detail: String(error) },
      { status: 500 }
    );
  }
}
