<div align="center">

<img src="docs/banner.svg" alt="Mehwar — Smart Synchronized University Lecture Platform" width="100%" />

<br />

<p align="center">
  <strong>Turn every university lecture into a synchronized, bilingual, tamper-protected interactive study workspace.</strong>
</p>

<p align="center">
  <code>Next.js 15</code> &nbsp;·&nbsp;
  <code>TypeScript</code> &nbsp;·&nbsp;
  <code>Tailwind CSS</code> &nbsp;·&nbsp;
  <code>Gemini Multimodal AI</code> &nbsp;·&nbsp;
  <code>PostgreSQL / Supabase</code> &nbsp;·&nbsp;
  <code>MIT License</code>
</p>

<p align="center">
  <a href="demo/index.html"><strong>Interactive Preview</strong></a>
  &nbsp;·&nbsp;
  <a href="#-system-architecture">Architecture</a>
  &nbsp;·&nbsp;
  <a href="#-role-based-experience">Roles</a>
  &nbsp;·&nbsp;
  <a href="#-integrity-triangle--defensive-design">Integrity Matrix</a>
  &nbsp;·&nbsp;
  <a href="#-quick-start">Quick Start</a>
  &nbsp;·&nbsp;
  <a href="#-arabic-overview">النسخة العربية</a>
</p>

</div>

---

## 🎯 Overview

**Mehwar (مِحور)** is a full-stack university learning platform engineered to bridge the gap between live classroom instruction and effective student revision. Unlike fragmented workflows (PowerPoint + voice recorder + cloud drive + generic AI summarizers), Mehwar captures **slide transitions, live canvas annotations, and lecturer-starred exam cues** in lockstep with audio—then processes mixed **Arabic–English academic speech** into a structured, clickable study workspace.

### Why Mehwar Stands Out

| Capability | Traditional LMS / Tools | Mehwar (مِحور) |
| :--- | :--- | :--- |
| **Audio ↔ Slide Sync** | Static PDFs + disconnected long recordings | Every paragraph & exam cue jumps directly to the exact slide & second |
| **Bilingual Speech** | Breaks on Egyptian Arabic + English terms | Multimodal Gemini pipeline tuned for Arabic–English code-switching |
| **Beyond the Slides** | Summarizes only textbook text | Separates **lecturer verbal additions, corrections & exam cues** from slides |
| **Lecture Hall Reliability** | Fails when campus Wi-Fi drops | **Offline-First (`IndexedDB`)** local backup + **QR Mobile Wireless Mic** |
| **Mutual Trust & Integrity** | Leak anxiety for lecturers; opacity for students | Dynamic `MutationObserver` watermarks, Draft Review, Auto-Publish SLA & Audit Logs |

---

## 🏗 System Architecture

```mermaid
flowchart LR
    A["🎙 Lecturer Studio<br/>(PDF Canvas + Offline IndexedDB + QR Mic)"] -->|Audio + Slide Event Log| B["🤖 Gemini Multimodal Pipeline<br/>(Bilingual ASR + Slide Alignment)"]
    B --> C["📝 Draft Review Room<br/>(Audio Trimmer + 48h Auto-Publish)"]
    C -->|Encrypted Stream| D["🎓 Student Split-Screen<br/>(Watermark + Synced Report + Micro-Quiz)"]
    C -->|Auto Lecture Diff Brief| E["👩‍🏫 TA Lab<br/>(Clustered Q&A + AI Contradiction Flag)"]
    D <-->|Anonymous Slide-Linked Q&A| E
    C & D & E --> F["📊 Analytics & Audit Center<br/>(Slide Replay Heatmap + Append-Only Log)"]
```

---

## 🧩 Role-Based Experience

| Role | Workspace Route | Key Capabilities |
| :--- | :--- | :--- |
| **Lecturer** | `/studio/[lectureId]`<br/>`/review/[lectureId]` | Zero-friction slide presenter, laser/pen canvas, one-click **Exam Star ⭐**, QR wireless phone mic, Draft trimmer, text-only publish toggle, and **Slide Replay Heatmap**. |
| **Teaching Assistant** | `/ta-lab/[courseId]` | Auto-generated **Lecture Diff Brief**, AI-clustered student questions with 1-click approve, real-time **AI Contradiction Flag** against lecturer speech, and slide-linked section sheets. |
| **Student** | `/study/[lectureId]`<br/>`/dashboard` | Split-screen study view, global search inside lecture audio, **Beyond-the-Slides** exam cues, anonymous Q&A, and **Active Recall Micro-Quizzes** that jump to missed timestamps. |
| **Dept. Admin** | `/analytics/[courseId]` | Course adoption metrics, TA response SLA tracking, and immutable **Append-Only Audit Logs** for academic governance. |

---

## 🛡 Integrity Triangle & Defensive Design

Mehwar enforces fairness across all three academic parties through system-level guardrails:

- **Anti-Leak Protection:** No raw file downloads. Protected slides render an overlay watermark tied to the student's University ID and session hash, guarded by a `MutationObserver` that restores the watermark and logs tampering attempts automatically.
- **Transparent Governance:** Post-publish report edits display an explicit **Edit Badge** and record a snapshot in `audit_logs`. Drafts include a 48-hour auto-publish window to prevent indefinite withholding.
- **Collaborative Fallback Mode:** If a lecturer opts out of audio recording, the course seamlessly switches to `collaborative` mode—disabling audio capture while preserving AI document summaries, quizzes, and slide-linked Q&A.
- **AI Contradiction & Moderation Guards:** Automatically flags TA answers that contradict the lecturer's recorded explanation and filters abusive anonymous student posts before publication.

---

## ⚡ Quick Start

### Option 1 — Zero-Install Instant Preview
Open [`demo/index.html`](demo/index.html) directly in any modern browser to test the Student Split-Screen, Lecturer Studio canvas, TA Contradiction Guard, and Analytics Heatmap with zero setup.

### Option 2 — Full Next.js 15 Application
```bash
# 1. Install dependencies
npm install

# 2. Start development server (runs immediately in full Demo Mode)
npm run dev
```
Open `localhost:3000` in your browser.

### Optional Production Integrations (Gemini AI & Supabase)
Create a `.env.local` file in the root directory to enable live Gemini multimodal processing and PostgreSQL persistence:

```env
GEMINI_API_KEY=your_gemini_api_key
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Then execute [`supabase/schema.sql`](supabase/schema.sql) inside the Supabase SQL Editor to provision all 8 tables and Row-Level Security (RLS) policies.

---

## 📁 Project Structure

```text
├── docs/banner.svg                  # Repository hero banner
├── demo/index.html                  # Zero-install interactive browser preview
├── supabase/schema.sql              # PostgreSQL schema (8 tables + RLS policies)
├── .github/workflows/ci.yml         # Automated TypeScript & Next.js build CI
└── src/
    ├── app/
    │   ├── login/                   # University SSO & Academic Honor Code
    │   ├── dashboard/               # Role-adaptive dashboard + audio transcript search
    │   ├── courses/[courseId]/      # Course hub, Collaborative Mode toggle & sheets
    │   ├── studio/[lectureId]/      # Lecturer studio, Offline IndexedDB & QR Mic
    │   ├── mic/[sessionToken]/      # Mobile wireless microphone endpoint
    │   ├── review/[lectureId]/      # Lecturer draft review & audio trimmer
    │   ├── study/[lectureId]/       # Student split-screen workspace & Micro-Quiz
    │   ├── ta-lab/[courseId]/       # TA Diff Brief, Clustered Q&A & Contradiction Flag
    │   ├── analytics/[courseId]/    # Slide Replay Heatmap & Append-Only Audit Log
    │   └── api/                     # REST endpoints (AI pipeline, lectures, Q&A)
    ├── components/                  # Navbar, SlideCanvas, WatermarkOverlay
    ├── lib/                         # ai-pipeline, audio-engine, offline-db, watermark, store
    └── types/                       # Shared TypeScript domain interfaces
```

---

<a id="-arabic-overview"></a>
<details dir="rtl">
<summary><strong>🇪🇬 نبذة تعريفية بالمشروع باللغة العربية (اضغط للفتح)</strong></summary>
<br />

**مِحور (Mehwar)** هي منصة جامعية ذكية مصممة لتحويل المحاضرات اليومية إلى مساحة مذاكرة تفاعلية متزامنة تجمع **الدكتور** و**المعيد** و**الطالب** داخل مثلث نزاهة واحد:

- **للدكتور:** شرح مباشر من السلايدز أو الـ PDF مع تسجيل صوتي يعمل أوفلاين (`IndexedDB`)، ربط الموبايل كميكروفون لاسلكي عبر QR Code، غرفة مراجعة لقص الصوت قبل النشر، وخريطة حرارية (Heatmap) لأصعب السلايدز.
- **للمعيد:** ملخص تلقائي لفروق المحاضرة (`Lecture Diff Brief`)، تجميع الأسئلة المتشابهة بالذكاء الاصطناعي، وكاشف تعارض علمي (`AI Contradiction Flag`) لضمان توافق السكشن مع شرح الدكتور.
- **للطالب:** شاشة مقسومة تربط كل فقرة في التقرير بالثانية الدقيقة والسلايد المطابقة لها، استخراج إضافات وتنبيهات الدكتور خارج الكتاب، بحث نصي داخل صوت المحاضرات، واختبارات فهم تفاعلية (`Active Recall`).
- **الأمان والنزاهة:** علامة مائية ديناميكية محمية بـ `MutationObserver` لمنع التسريب، وسجل شفافية غير قابل للحذف (`Audit Log`).

</details>

---

<div align="center">
  <sub>Built with Next.js 15, TypeScript, Tailwind CSS, Gemini AI & Supabase · Licensed under <a href="LICENSE">MIT</a></sub>
</div>
