/**
 * Dynamic Visual & Forensic Audio Watermarking Utilities
 * Prevents unauthorized screen recording & social media leaks.
 */

export interface WatermarkPayload {
  universityId: string;
  fullName: string;
  sessionHash: string;
  timestamp: string;
}

export function generateSessionHash(universityId: string, lectureId: string): string {
  const raw = `${universityId}:${lectureId}:${new Date().toISOString().slice(0, 10)}`;
  let hash = 0;
  for (let i = 0; i < raw.length; i++) {
    hash = (hash << 5) - hash + raw.charCodeAt(i);
    hash |= 0;
  }
  return `MH-${Math.abs(hash).toString(16).toUpperCase().slice(0, 8)}`;
}

export function buildWatermarkPayload(
  universityId: string,
  fullName: string,
  lectureId: string
): WatermarkPayload {
  return {
    universityId,
    fullName,
    sessionHash: generateSessionHash(universityId, lectureId),
    timestamp: new Date().toLocaleTimeString("ar-EG", {
      hour: "2-digit",
      minute: "2-digit",
    }),
  };
}
