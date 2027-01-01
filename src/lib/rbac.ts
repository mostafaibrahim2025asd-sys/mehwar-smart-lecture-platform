import { UserRole } from "@/types";

export const ROLE_LABELS: Record<UserRole, string> = {
  lecturer: "دكتور المادة",
  ta: "معيد السكشن",
  student: "طالب جامعي",
  admin: "رئيس القسم / الإدارة",
};

export const ROLE_BADGE_STYLES: Record<UserRole, string> = {
  lecturer: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
  ta: "bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300",
  student: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
  admin: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
};

export function canAccessStudio(role: UserRole): boolean {
  return role === "lecturer" || role === "ta" || role === "admin";
}

export function canReviewDraft(role: UserRole): boolean {
  return role === "lecturer" || role === "admin";
}

export function canAccessTaLab(role: UserRole): boolean {
  return role === "ta" || role === "lecturer" || role === "admin";
}

export function canAccessAnalytics(role: UserRole): boolean {
  return role === "lecturer" || role === "admin";
}

export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}
