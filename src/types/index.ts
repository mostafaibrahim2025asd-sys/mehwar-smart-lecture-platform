export type UserRole = "lecturer" | "ta" | "student" | "admin";

export type CourseMode = "recorded" | "collaborative";

export type LectureStatus =
  | "preparing"
  | "recording"
  | "processing"
  | "draft"
  | "published";

export type SlideEventType =
  | "page_change"
  | "annotation"
  | "star_bookmark"
  | "live_pulse";

export interface User {
  id: string;
  universityId: string;
  email: string;
  fullName: string;
  role: UserRole;
  department: string;
  honorCodeAccepted: boolean;
  reputationScore: number;
}

export interface SlideContent {
  pageNumber: number;
  title: string;
  subtitle?: string;
  bullets: string[];
  codeSnippet?: string;
  formula?: string;
  replayCount: number; // Used for Lecturer Heatmap Analytics
}

export interface SlideEvent {
  id: string;
  lectureId: string;
  timestampSec: number;
  pageNumber: number;
  eventType: SlideEventType;
  label?: string;
  payload?: Record<string, unknown>;
}

export interface SyncedSection {
  id: string;
  pageNumber: number;
  startSec: number;
  endSec: number;
  heading: string;
  arabicExplanation: string;
  englishTerms: string[];
  isStarredByLecturer?: boolean;
}

export interface BeyondSlidesItem {
  id: string;
  pageNumber: number;
  timestampSec: number;
  type: "exam_cue" | "extra_example" | "verbal_correction";
  quote: string;
  explanation: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  relatedPage: number;
  relatedTimestampSec: number;
  explanation: string;
}

export interface LectureReport {
  lectureId: string;
  tldrSummary: string[];
  syncedSections: SyncedSection[];
  beyondSlides: BeyondSlidesItem[];
  taDiffBrief: string;
  quizzes: QuizQuestion[];
  version: number;
  isEditedAfterPublish: boolean;
  lastEditedAt?: string;
  lastEditedBy?: string;
}

export interface QuestionQnA {
  id: string;
  lectureId: string;
  courseId: string;
  pageNumber: number;
  timestampSec: number;
  authorUniversityId: string; // Hidden from peers & TA, visible to Admin
  clusterGroupId?: string;
  clusterCount: number;
  questionText: string;
  aiSuggestedAnswer: string;
  taAnswer?: string;
  answeredBy?: string;
  contradictionFlag: boolean;
  contradictionReason?: string;
  escalatedToLecturer: boolean;
  upvotesCount: number;
  createdAt: string;
  answeredAt?: string;
}

export interface SectionSheet {
  id: string;
  courseId: string;
  lectureId: string;
  title: string;
  relatedPages: string;
  uploadedBy: string;
  uploadedAt: string;
  problemsCount: number;
}

export interface Lecture {
  id: string;
  courseId: string;
  lectureNumber: number;
  title: string;
  date: string;
  durationSec: number;
  status: LectureStatus;
  audioEnabled: boolean;
  audioBlobUrl?: string;
  autoPublishAt?: string;
  slides: SlideContent[];
  events: SlideEvent[];
  report: LectureReport;
  attendanceCount: number;
  livePulseCode?: string;
}

export interface Course {
  id: string;
  code: string;
  title: string;
  semester: string;
  lecturerName: string;
  taName: string;
  mode: CourseMode;
  attendanceDelayHours: number;
  enrolledCount: number;
  taAvgResponseHours: number;
}

export interface AuditLogEntry {
  id: string;
  entityType: "lecture" | "report" | "qna" | "security";
  entityId: string;
  courseId: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  details: string;
  createdAt: string;
  severity: "info" | "warning" | "critical";
}
