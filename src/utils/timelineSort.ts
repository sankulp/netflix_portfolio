import { TimelineItem } from '../types';

const MONTHS: Record<string, number> = {
  jan: 1, january: 1,
  feb: 2, february: 2,
  mar: 3, march: 3,
  apr: 4, april: 4,
  may: 5,
  jun: 6, june: 6,
  jul: 7, july: 7,
  aug: 8, august: 8,
  sep: 9, sept: 9, september: 9,
  oct: 10, october: 10,
  nov: 11, november: 11,
  dec: 12, december: 12,
};

function parseDateToken(token: string): number {
  const cleaned = token.trim().toLowerCase();
  const yearMatch = cleaned.match(/\b(19|20)\d{2}\b/);
  if (!yearMatch) return 0;
  const year = parseInt(yearMatch[0], 10);

  let month = 12; // default end-of-year if only year given
  for (const [mName, mNum] of Object.entries(MONTHS)) {
    if (cleaned.includes(mName)) {
      month = mNum;
      break;
    }
  }
  return year * 100 + month;
}

function getDateSortScore(dateRange?: string): { end: number; start: number } {
  if (!dateRange) return { end: 0, start: 0 };
  const lower = dateRange.toLowerCase();
  const isOngoing =
    lower.includes('present') ||
    lower.includes('current') ||
    lower.includes('ongoing') ||
    lower.includes('till date');

  const parts = dateRange.split(/[-–—to]+/i).map((p) => p.trim()).filter(Boolean);
  const start = parts.length > 0 ? parseDateToken(parts[0]) : parseDateToken(dateRange);
  const end = isOngoing
    ? Number.MAX_SAFE_INTEGER
    : parts.length > 1
    ? parseDateToken(parts[parts.length - 1])
    : start;

  return { end, start };
}

export function sortTimelineDescending(items: TimelineItem[]): TimelineItem[] {
  return [...items].sort((a, b) => {
    const scoreA = getDateSortScore(a.dateRange);
    const scoreB = getDateSortScore(b.dateRange);
    if (scoreB.end !== scoreA.end) return scoreB.end - scoreA.end;
    return scoreB.start - scoreA.start;
  });
}

export function formatSummaryLines(summaryPoints?: string[] | string): string[] {
  if (!summaryPoints) return [];
  if (Array.isArray(summaryPoints)) {
    return summaryPoints.map((s) => s.trim()).filter(Boolean);
  }
  return summaryPoints
    .split(/\n|•/)
    .map((s) => s.trim())
    .filter(Boolean);
}
