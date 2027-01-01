# مِحور (Mehwar) — المنصة الجامعية الذكية للمحاضرات المتزامنة

منصة جامعية متكاملة تجمع **الدكتور** و**المعيد** و**الطالب** داخل بيئة تعليمية واحدة متزامنة ومبنية على **هندسة النزاهة الأكاديمية (Defensive System Design)**.

---

## الميزات التنافسية (Why Mehwar?)

- **المزامنة اللحظية بين الصوت والسلايدز (Slide-Synced Timeline):** كل حركة سلايد أو رسم توضيحي أو علامة نجمة ⭐ يضغطها الدكتور أثناء الشرح تُسجل زمنياً (`slide_events`). الضغط على أي فقرة في التقرير يفتح نفس السلايد ويشغل صوت الدكتور عند نفس الثانية.
- **استخراج ما بين السطور (Beyond the Slides):** فصل ذكي بين محتوى الكتاب وبين إضافات الدكتور الشفهية، الأمثلة الخارجية، وتنبيهات الامتحان.
- **دعم اللهجة المصرية المختلطة بالإنجليزية (Arabic-English Code-Switching):** عبر خط معالجة مبني على `Gemini Multimodal API` مع وضع عرض محلي جاهز بدون مفتاح (Demo Mode).
- **تسجيل أوفلاين بدون انقطاع (Offline-First):** حفظ تلقائي للتسجيل وأحداث الشرح داخل المتصفح عبر `IndexedDB`، مع ميزة ربط موبايل الدكتور كميكروفون لاسلكي عبر QR Code.
- **هندسة النزاهة الثلاثية (Integrity Triangle):**
  - علامة مائية ديناميكية بالرقم الجامعي محمية بـ `MutationObserver` لمنع التسريب.
  - غرفة مراجعة للدكتور (Draft Mode) لقص الصوت أو النشر النصي فقط، مع مهلة نشر تلقائي 48 ساعة.
  - سجل شفافية غير قابل للتعديل (`Audit Log`) يوثق التعديلات بعد النشر بشارة `Edit Badge`.
  - وضع تشاركي تلقائي (`Collaborative Fallback Mode`) في حال رغبة الدكتور بعدم تسجيل الصوت.
  - كاشف التعارض العلمي (`AI Contradiction Flag`) الذي ينبه المعيد لو تعارضت إجابته مع شرح الدكتور.
  - أسئلة مجهولة الهوية أمام الزملاء والمعيد مع فلتر محتوى AI وتجميع الأسئلة المتشابهة (`Smart Clustering`).

---

## معاينة فورية بدون تثبيت (Zero-Install Live Demo)

يمكنك تجربة المنصة تفاعلياً مباشرة في المتصفح (حتى لو لم يكن `Node.js` مثبتاً على جهازك):
- افتح الملف [`demo/index.html`](demo/index.html) بالضغط المزدوج عليه في أي متصفح (Chrome / Edge).

---

## تشغيل مشروع Next.js الكامل محلياً

### 1. المتطلبات
- **Node.js 20+** و **npm**
- **Git** (لرفع المشروع على GitHub)

### 2. التثبيت والتشغيل
```bash
npm install
npm run dev
```
ثم افتح المتصفح على: `http://localhost:3000`

### 3. متغيرات البيئة (اختياري — المشروع يعمل فورياً في Demo Mode بدونها)
أنشئ ملف `.env.local` في المجلد الرئيسي وأضف القيم التالية عند ربط Gemini و Supabase:
```env
GEMINI_API_KEY=your_gemini_api_key_here
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key_here
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. إعداد قاعدة البيانات (Supabase / PostgreSQL)
نفّذ ملف [`supabase/schema.sql`](supabase/schema.sql) داخل Supabase SQL Editor لإنشاء الجداول الثمانية وسياسات Row-Level Security (RLS).

---

## هيكل المشروع (Architecture)

```text
├── demo/index.html                  # نسخة معاينة تفاعلية كاملة تعمل بدون تثبيت
├── supabase/schema.sql              # مخطط PostgreSQL الكامل + سياسات الأمان RLS
├── .github/workflows/ci.yml         # فحص وبناء تلقائي عبر GitHub Actions
├── src/
│   ├── app/
│   │   ├── login/                   # بوابة الهوية الجامعية SSO وميثاق الشرف
│   │   ├── dashboard/               # لوحة التحكم التكيفية + البحث داخل صوت المحاضرات
│   │   ├── courses/[courseId]/      # صفحة المقرر + الوضع التشاركي + شيتات السكشن
│   │   ├── studio/[lectureId]/      # استوديو الشرح والتسجيل + IndexedDB + QR Mic
│   │   ├── mic/[sessionToken]/      # ميكروفون الموبايل اللاسلكي
│   │   ├── review/[lectureId]/      # غرفة مراجعة الدكتور وقص الصوت
│   │   ├── study/[lectureId]/       # مساحة مذاكرة الطالب Split-Screen + Micro-Quiz
│   │   ├── ta-lab/[courseId]/       # مركز المعيد + Diff Brief + كاشف التعارض
│   │   ├── analytics/[courseId]/    # الخريطة الحرارية + سجل الشفافية Audit Log
│   │   └── api/                     # Backend API Routes (AI, Lectures, Q&A)
│   ├── components/                  # Navbar, SlideCanvas, WatermarkOverlay
│   ├── lib/                         # ai-pipeline, audio-engine, offline-db, watermark, store
│   └── types/                       # تعريفات TypeScript الشاملة
```

---

## خطوات رفع المشروع على GitHub

افتح PowerShell داخل مجلد المشروع ونفذ الأوامر التالية (بعد إنشاء مستودع فارغ على GitHub):

```bash
git init
git add .
git commit -m "Initial commit: Mehwar Smart Synchronized Lecture Platform"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git push -u origin main
```

---

## الرخصة
هذا المشروع مرخص تحت رخصة [MIT](LICENSE).
