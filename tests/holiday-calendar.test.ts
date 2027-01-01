import { describe, expect, it } from 'vitest';
import { isHolidayDate, parseHolidayText } from '../src/service/holiday-calendar';

describe('holiday calendar (fork)', () => {
    it('reads bullet items that start with a date or a range', () => {
        const ranges = parseHolidayText([
            '# 休日',
            '- 2027-01-18 MLK Day',
            '- 2027-12-24〜2028-01-02 年末年始',
            '* 2027-07-05 ~ 2027-07-09 夏休み',
            '+ 2027-11-25 - 2027-11-26 Thanksgiving',
            '  - 2027-5-31 Memorial Day',
        ].join('\n'));

        expect(ranges).toEqual([
            { start: '2027-01-18', end: '2027-01-18' },
            { start: '2027-12-24', end: '2028-01-02' },
            { start: '2027-07-05', end: '2027-07-09' },
            { start: '2027-11-25', end: '2027-11-26' },
            { start: '2027-05-31', end: '2027-05-31' },
        ]);
    });

    it('treats a year-end range correctly', () => {
        const ranges = parseHolidayText('- 2026-12-24〜2027-01-02');
        expect(isHolidayDate(ranges, '2026-12-23')).toBe(false);
        expect(isHolidayDate(ranges, '2026-12-24')).toBe(true);
        expect(isHolidayDate(ranges, '2026-12-31')).toBe(true);
        expect(isHolidayDate(ranges, '2027-01-02')).toBe(true);
        expect(isHolidayDate(ranges, '2027-01-03')).toBe(false);
    });

    it('never reads prose, examples or frontmatter as holidays', () => {
        const ranges = parseHolidayText([
            '---',
            'created: 2027-01-01',
            '---',
            '書き方: `2027-01-18 MLK Day` や `2027-12-24〜2027-01-02 年末年始`',
            '## 2027-06-01 の見出し',
            '- 書き方の例: 2027-03-03',
            '- 2027-01-18 MLK Day',
        ].join('\n'));
        expect(ranges).toEqual([{ start: '2027-01-18', end: '2027-01-18' }]);
    });

    it('ignores invalid dates and reversed ranges instead of rolling over or swapping', () => {
        const ranges = parseHolidayText([
            '- 2026-11-225',
            '- 2027-02-30',
            '- 2027-13-01',
            '- 2027-12-24〜2027-01-02 (typo: should be 2028)',
        ].join('\n'));
        expect(ranges).toEqual([]);
        expect(isHolidayDate(ranges, '2027-06-01')).toBe(false);
    });
});
