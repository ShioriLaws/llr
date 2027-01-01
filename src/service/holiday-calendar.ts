/**
 * Holiday calendar (fork: ShioriLaws/llr).
 *
 * Reads a plain Markdown note that lists holidays and long breaks, one per line:
 *
 *   - 2027-01-18 MLK Day
 *   - 2027-12-24〜2027-01-02 年末年始
 *   - 2027-07-05 ~ 2027-07-09
 *
 * Any text around the dates is a free label. Single dates and ranges (〜 ～ ~ .. – — to, or
 * a hyphen surrounded by spaces) are recognized. Invalid dates (e.g. 2027-02-30) are ignored,
 * never rolled over. The note's frontmatter is ignored.
 * Routines with `skip_holidays: true` are not shown on these dates.
 */

export interface HolidayRange {
    start: string; // YYYY-MM-DD
    end: string;   // YYYY-MM-DD, inclusive
}

const DATE = String.raw`(?<!\d)(\d{4})-(\d{1,2})-(\d{1,2})(?!\d)`;
const SEPARATOR = String.raw`\s*(?:〜|～|~|\.\.|–|—|to)\s*|\s+-\s+`;
const RANGE_OR_DATE = new RegExp(`${DATE}(?:(?:${SEPARATOR})${DATE})?`, 'g');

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
    // Frontmatter dates (created:, updated: ...) are metadata, not holidays.
    const body = text.replace(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/, '');
    for (const line of body.split(/\r?\n/)) {
        for (const match of line.matchAll(RANGE_OR_DATE)) {
            const start = normalizeDate(match[1], match[2], match[3]);
            if (!start) continue;
            const end = match[4] ? normalizeDate(match[4], match[5], match[6]) : start;
            if (!end) continue;
            ranges.push(start <= end ? { start, end } : { start: end, end: start });
        }
    }
    return ranges;
}

export function isHolidayDate(ranges: readonly HolidayRange[], dateStr: string): boolean {
    return ranges.some((range) => range.start <= dateStr && dateStr <= range.end);
}
