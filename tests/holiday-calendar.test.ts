import { describe, expect, it } from 'vitest';
import { isHolidayDate, parseHolidayText } from '../src/service/holiday-calendar';

describe('holiday calendar (fork)', () => {
    it('reads single dates and ranges with free labels', () => {
        const ranges = parseHolidayText([
            '# 休日',
            '- 2027-01-18 MLK Day',
            '- 2027-12-24〜2027-01-02 年末年始',
            '- 2027-07-05 ~ 2027-07-09 夏休み',
            '- 2027-11-25 - 2027-11-26 Thanksgiving',
            '- 2027-5-31 Memorial Day',
        ].join('\n'));

        expect(ranges).toEqual([
            { start: '2027-01-18', end: '2027-01-18' },
            { start: '2027-01-02', end: '2027-12-24' }, // reversed input is swapped
            { start: '2027-07-05', end: '2027-07-09' },
            { start: '2027-11-25', end: '2027-11-26' },
            { start: '2027-05-31', end: '2027-05-31' },
        ]);
    });

    it('treats a year-end range written across years correctly', () => {
        const ranges = parseHolidayText('- 2026-12-24〜2027-01-02');
        expect(isHolidayDate(ranges, '2026-12-23')).toBe(false);
        expect(isHolidayDate(ranges, '2026-12-24')).toBe(true);
        expect(isHolidayDate(ranges, '2026-12-31')).toBe(true);
        expect(isHolidayDate(ranges, '2027-01-02')).toBe(true);
        expect(isHolidayDate(ranges, '2027-01-03')).toBe(false);
    });

    it('ignores invalid dates instead of rolling them over', () => {
        expect(parseHolidayText('- 2026-11-225\n- 2027-02-30\n- 2027-13-01')).toEqual([]);
    });

    it('ignores dates in the frontmatter', () => {
        const ranges = parseHolidayText('---\ncreated: 2027-01-01\n---\n- 2027-01-18 MLK Day\n');
        expect(ranges).toEqual([{ start: '2027-01-18', end: '2027-01-18' }]);
    });
});
