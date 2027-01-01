/**
 * Holiday calendar (fork: ShioriLaws/llr).
 *
 * Reads a plain Markdown note that lists holidays and long breaks as bullet items that
 * START with a date or a date range:
 *
 *   - 2027-01-18 MLK Day
 *   - 2027-12-24〜2028-01-02 年末年始
 *   - 2027-07-05 ~ 2027-07-09
 *
 * Text after the date is a free label. Ranges use 〜 ～ ~ .. – — to, or a hyphen surrounded by
 * spaces. Only bullet lines beginning with a date count, so prose and examples elsewhere in the
 * note (headings, explanations, inline code) are never read as holidays.
 * Invalid dates (e.g. 2027-02-30, 2026-11-225) and reversed ranges are ignored, never rolled
 * over or swapped: a mistake should hide nothing rather than hide months.
 * Routines with `skip_holidays: true` are not shown on these dates.
 */

export interface HolidayRange {
    start: string; // YYYY-MM-DD
    end: string;   // YYYY-MM-DD, inclusive
}

const DATE = String.raw`(\d{4})-(\d{1,2})-(\d{1,2})(?!\d)`;
const SEPARATOR = String.raw`\s*(?:〜|～|~|\.\.|–|—|to)\s*|\s+-\s+`;
const HOLIDAY_ITEM = new RegExp(String.raw`^\s*[-*+]\s+${DATE}(?:(?:${SEPARATOR})${DATE})?`);

function normalizeDate(y: string, m: string, d: string): string | null {
    const year = Number(y);
    const month = Number(m);
    const day = Number(d);
    if (month < 1 || month > 12 || day < 1) return null;
    const date = new Date(year, month - 1, day);
    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function parseHolidayText(text: string): HolidayRange[] {
    const ranges: HolidayRange[] = [];
    for (const line of text.split(/\r?\n/)) {
        const match = HOLIDAY_ITEM.exec(line);
        if (!match) continue;
        const start = normalizeDate(match[1], match[2], match[3]);
        if (!start) continue;
        const end = match[4] ? normalizeDate(match[4], match[5], match[6]) : start;
        if (!end || end < start) continue;
        ranges.push({ start, end });
    }
    return ranges;
}

export function isHolidayDate(ranges: readonly HolidayRange[], dateStr: string): boolean {
    return ranges.some((range) => range.start <= dateStr && dateStr <= range.end);
}
