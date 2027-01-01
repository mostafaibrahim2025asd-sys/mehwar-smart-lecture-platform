"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  AuditLogEntry,
  Course,
  CourseMode,
  Lecture,
  QuestionQnA,
  SectionSheet,
  SlideEvent,
  User,
  UserRole,
} from "@/types";
import {
  DEMO_USERS,
  INITIAL_AUDIT_LOGS,
  INITIAL_COURSES,
  INITIAL_LECTURES,
  INITIAL_QNA,
  INITIAL_SHEETS,
} from "@/lib/mock-data";

interface AppState {
  currentUser: User;
  isAuthenticated: boolean;
  darkMode: boolean;
  courses: Course[];
  lectures: Lecture[];
  qnaList: QuestionQnA[];
  sheets: SectionSheet[];
  auditLogs: AuditLogEntry[];
  checkedInLectures: string[];
  loginAsRole: (role: UserRole, customEmail?: string) => void;
  switchRole: (role: UserRole) => void;
  logout: () => void;
  toggleDarkMode: () => void;
  toggleCourseMode: (courseId: string, mode: CourseMode) => void;
  saveRecordedLecture: (params: {
    lectureId: string;
    durationSec: number;
    events: SlideEvent[];
    audioBlobUrl?: string;
    report?: Lecture["report"];
  }) => void;
  publishLectureDraft: (params: {
    lectureId: string;
    audioEnabled: boolean;
    updatedTldr: string[];
    editNote?: string;
  }) => void;
  submitQuestion: (params: {
    lectureId: string;
    courseId: string;
    pageNumber: number;
    timestampSec: number;
    questionText: string;
  }) => { blocked: boolean; reason?: string };
  upvoteQuestion: (qnaId: string) => void;
  answerQuestion: (params: {
    qnaId: string;
    answer: string;
    contradictionFlag: boolean;
    contradictionReason?: string;
  }) => void;
  escalateQuestion: (qnaId: string) => void;
  addSectionSheet: (sheet: Omit<SectionSheet, "id" | "uploadedAt">) => void;
  checkInAttendance: (lectureId: string) => void;
  logSecurityEvent: (entry: Omit<AuditLogEntry, "id" | "createdAt">) => void;
}

const AppContext = createContext<AppState | null>(null);

const STORAGE_KEY = "mehwar_platform_state_v1";

// Simple AI Moderation filter for Scenario #3 (Student Spam/Abuse)
const BLOCKED_WORDS = ["غبي", "فاشل", "تافه", "شتيمة", "زفت"];

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User>(DEMO_USERS.student);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [courses, setCourses] = useState<Course[]>(INITIAL_COURSES);
  const [lectures, setLectures] = useState<Lecture[]>(INITIAL_LECTURES);
  const [qnaList, setQnaList] = useState<QuestionQnA[]>(INITIAL_QNA);
  const [sheets, setSheets] = useState<SectionSheet[]>(INITIAL_SHEETS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [checkedInLectures, setCheckedInLectures] = useState<string[]>([
    "lec-cs301-04",
  ]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.currentUser) setCurrentUser(parsed.currentUser);
        if (typeof parsed.darkMode === "boolean") setDarkMode(parsed.darkMode);
        if (parsed.courses) setCourses(parsed.courses);
        if (parsed.lectures) setLectures(parsed.lectures);
        if (parsed.qnaList) setQnaList(parsed.qnaList);
        if (parsed.sheets) setSheets(parsed.sheets);
        if (parsed.auditLogs) setAuditLogs(parsed.auditLogs);
      }
    } catch {
      // Ignore corrupt storage
    }
  }, []);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          currentUser,
          darkMode,
          courses,
          lectures,
          qnaList,
          sheets,
          auditLogs,
        })
      );
    } catch {
      // Storage quota fallback
    }
  }, [currentUser, darkMode, courses, lectures, qnaList, sheets, auditLogs]);

  const appendAudit = (entry: Omit<AuditLogEntry, "id" | "createdAt">) => {
    const newEntry: AuditLogEntry = {
      ...entry,
      id: `aud-${Date.now()}`,
      createdAt: new Date().toLocaleString("ar-EG", {
        hour: "2-digit",
        minute: "2-digit",
        day: "2-digit",
        month: "2-digit",
      }),
    };
    setAuditLogs((prev) => [newEntry, ...prev]);
  };

  const loginAsRole = (role: UserRole, customEmail?: string) => {
    const base = DEMO_USERS[role];
    setCurrentUser({
      ...base,
      email: customEmail?.trim() || base.email,
      honorCodeAccepted: true,
    });
    setIsAuthenticated(true);
  };

  const switchRole = (role: UserRole) => {
    setCurrentUser(DEMO_USERS[role]);
    setIsAuthenticated(true);
  };

  const logout = () => setIsAuthenticated(false);

  const toggleDarkMode = () => setDarkMode((prev) => !prev);

  const toggleCourseMode = (courseId: string, mode: CourseMode) => {
    setCourses((prev) =>
      prev.map((c) => (c.id === courseId ? { ...c, mode } : c))
    );
    appendAudit({
      entityType: "lecture",
      entityId: courseId,
      courseId,
      actorName: currentUser.fullName,
      actorRole: currentUser.role,
      action:
        mode === "collaborative"
          ? "تفعيل الوضع التشاركي (Collaborative Fallback)"
          : "تفعيل وضع التسجيل المتزامن (Recorded Mode)",
      details: `تم تحويل نمط المادة إلى ${mode === "collaborative" ? "مذاكرة تشاركية بدون تسجيل صوتي" : "تسجيل محاضرات متزامن"}.`,
      severity: "info",
    });
  };

  const saveRecordedLecture: AppState["saveRecordedLecture"] = ({
    lectureId,
    durationSec,
    events,
    audioBlobUrl,
    report,
  }) => {
    setLectures((prev) =>
      prev.map((lec) => {
        if (lec.id !== lectureId) return lec;
        return {
          ...lec,
          durationSec: Math.max(lec.durationSec, durationSec),
          events: events.length > 0 ? events : lec.events,
          audioBlobUrl: audioBlobUrl || lec.audioBlobUrl,
          status: "draft",
          autoPublishAt: "متبقي 48 ساعة للنشر التلقائي",
          report: report || lec.report,
        };
      })
    );
    appendAudit({
      entityType: "lecture",
      entityId: lectureId,
      courseId: "cs301",
      actorName: currentUser.fullName,
      actorRole: currentUser.role,
      action: "حفظ تسجيل محاضرة جديدة (Draft)",
      details: `تم حفظ التسجيل المتزامن (${durationSec} ثانية) وتوليد مسودة التقرير بالذكاء الاصطناعي.`,
      severity: "info",
    });
  };

  const publishLectureDraft: AppState["publishLectureDraft"] = ({
    lectureId,
    audioEnabled,
    updatedTldr,
    editNote,
  }) => {
    setLectures((prev) =>
      prev.map((lec) => {
        if (lec.id !== lectureId) return lec;
        const wasPublished = lec.status === "published";
        return {
          ...lec,
          status: "published",
          audioEnabled,
          report: {
            ...lec.report,
            tldrSummary: updatedTldr,
            version: lec.report.version + 1,
            isEditedAfterPublish: wasPublished || lec.report.isEditedAfterPublish,
            lastEditedAt: new Date().toLocaleTimeString("ar-EG", {
              hour: "2-digit",
              minute: "2-digit",
            }),
            lastEditedBy: currentUser.fullName,
          },
        };
      })
    );
    appendAudit({
      entityType: "report",
      entityId: lectureId,
      courseId: "cs301",
      actorName: currentUser.fullName,
      actorRole: currentUser.role,
      action: "اعتماد ونشر المحاضرة للطلبة",
      details:
        editNote ||
        `تم نشر المحاضرة (${audioEnabled ? "صوت + تقرير تفاعلي" : "تقرير نصي فقط دون صوت"}).`,
      severity: "info",
    });
  };

  const submitQuestion: AppState["submitQuestion"] = ({
    lectureId,
    courseId,
    pageNumber,
    timestampSec,
    questionText,
  }) => {
    const hasAbuse = BLOCKED_WORDS.some((w) => questionText.includes(w));
    if (hasAbuse) {
      appendAudit({
        entityType: "security",
        entityId: lectureId,
        courseId,
        actorName: `طالب (${currentUser.universityId})`,
        actorRole: "student",
        action: "حجب تعليق غير لائق تلقائياً (AI Moderation)",
        details: "تم منع نشر سؤال يحتوي على ألفاظ مخالفة لميثاق الشرف الأكاديمي.",
        severity: "warning",
      });
      return {
        blocked: true,
        reason:
          "تم حجب السؤال بواسطة فلتر النزاهة التلقائي لاحتوائه على ألفاظ غير لائقة أكاديمياً.",
      };
    }

    const newQ: QuestionQnA = {
      id: `qna-${Date.now()}`,
      lectureId,
      courseId,
      pageNumber,
      timestampSec,
      authorUniversityId: currentUser.universityId,
      clusterCount: 1,
      questionText,
      aiSuggestedAnswer: `إجابة مقترحة بالـ AI بناءً على سلايد ${pageNumber}: راجع النقطة الأساسية المرتبطة بالسلايد وتأكد من ربطها بتعريف الدكتور عند الدقيقة ${Math.floor(timestampSec / 60)}.`,
      contradictionFlag: false,
      escalatedToLecturer: false,
      upvotesCount: 1,
      createdAt: "الآن",
    };
    setQnaList((prev) => [newQ, ...prev]);
    return { blocked: false };
  };

  const upvoteQuestion = (qnaId: string) => {
    setQnaList((prev) =>
      prev.map((q) =>
        q.id === qnaId ? { ...q, upvotesCount: q.upvotesCount + 1 } : q
      )
    );
  };

  const answerQuestion: AppState["answerQuestion"] = ({
    qnaId,
    answer,
    contradictionFlag,
    contradictionReason,
  }) => {
    setQnaList((prev) =>
      prev.map((q) =>
        q.id === qnaId
          ? {
              ...q,
              taAnswer: answer,
              answeredBy: currentUser.fullName,
              contradictionFlag,
              contradictionReason,
              escalatedToLecturer: contradictionFlag ? true : q.escalatedToLecturer,
              answeredAt: "الآن",
            }
          : q
      )
    );
    if (contradictionFlag) {
      appendAudit({
        entityType: "qna",
        entityId: qnaId,
        courseId: "cs301",
        actorName: "محرك كاشف التعارض (AI Guard)",
        actorRole: "admin",
        action: "رصد تعارض في إجابة المعيد",
        details: contradictionReason || "تعارض محتمل مع نص محاضرة الدكتور.",
        severity: "warning",
      });
    }
  };

  const escalateQuestion = (qnaId: string) => {
    setQnaList((prev) =>
      prev.map((q) =>
        q.id === qnaId ? { ...q, escalatedToLecturer: true } : q
      )
    );
    appendAudit({
      entityType: "qna",
      entityId: qnaId,
      courseId: "cs301",
      actorName: currentUser.fullName,
      actorRole: currentUser.role,
      action: "تصعيد سؤال لمراجعة الدكتور",
      details: "تم طلب تدخل دكتور المادة لحسم نقطة خلافية في قسم الأسئلة.",
      severity: "info",
    });
  };

  const addSectionSheet: AppState["addSectionSheet"] = (sheet) => {
    setSheets((prev) => [
      {
        ...sheet,
        id: `sh-${Date.now()}`,
        uploadedAt: new Date().toISOString().slice(0, 10),
      },
      ...prev,
    ]);
  };

  const checkInAttendance = (lectureId: string) => {
    if (!checkedInLectures.includes(lectureId)) {
      setCheckedInLectures((prev) => [...prev, lectureId]);
      setLectures((prev) =>
        prev.map((l) =>
          l.id === lectureId
            ? { ...l, attendanceCount: l.attendanceCount + 1 }
            : l
        )
      );
    }
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        isAuthenticated,
        darkMode,
        courses,
        lectures,
        qnaList,
        sheets,
        auditLogs,
        checkedInLectures,
        loginAsRole,
        switchRole,
        logout,
        toggleDarkMode,
        toggleCourseMode,
        saveRecordedLecture,
        publishLectureDraft,
        submitQuestion,
        upvoteQuestion,
        answerQuestion,
        escalateQuestion,
        addSectionSheet,
        checkInAttendance,
        logSecurityEvent: appendAudit,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppStore() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppStore must be used inside AppProvider");
  return ctx;
}
