import { expect, test } from '@playwright/test';
import { addDays, plainDate } from '../src/lib/calendar/plain-date.js';
import { dateText } from '../src/lib/date-picker/date-text.js';

const locales = [
	'en-US', 'en-GB', 'ko-KR', 'ja-JP', 'zh-CN', 'zh-TW', 'de-DE', 'fr-FR', 'es-ES', 'pt-BR', 'it-IT',
	'ca-ES', 'nl-NL', 'sv-SE', 'fi-FI', 'pl-PL', 'cs-CZ', 'hu-HU', 'ru-RU', 'uk-UA', 'el-GR', 'tr-TR',
	'he-IL', 'ar-EG', 'ar-SA', 'fa-IR', 'hi-IN', 'bn-BD', 'mr-IN', 'th-TH', 'vi-VN', 'id-ID', 'lt-LT'
];

for (const locale of locales) {
	test(`reads what it writes in ${locale}`, () => {
		const { format, parse } = dateText(locale);
		// 13 days apart, so that every month and most day numbers come up.
		for (let day = plainDate('2026-01-01'); day < '2028-01-01'; day = addDays(day, 13)) {
			expect(parse(format(day)), format(day)).toBe(day);
		}
	});
}

const read = (locale: string, text: string) => dateText(locale).parse(text);

test('reads the ways people type a day', () => {
	for (const text of ['2026-12-30', '2026.12.30', '2026. 12. 30.', '20261230', '２０２６/１２/３０', '2026년 12월 30일']) {
		expect(read('ko-KR', text), text).toBe('2026-12-30');
	}
	for (const text of ['Dec 30, 2026', '30 december 2026', 'DEC. 30 2026', '12/30/2026']) {
		expect(read('en-US', text), text).toBe('2026-12-30');
	}
	expect(read('en-US', '1/2/2026')).toBe('2026-01-02');
	expect(read('en-GB', '1/2/2026')).toBe('2026-02-01');
});

test('does not guess', () => {
	const texts = ['', 'soon', '12/30', '12/30/26', '2026-02-30', '30/12/2026', '2026', 'market 1 2026', '1 2 3 2026', 'Dec 30 2026 2027'];
	for (const text of texts) expect(read('en-US', text), text).toBeUndefined();
});

test('writes a range without repeating itself', () => {
	const { formatRange } = dateText('en-US');
	const day = plainDate('2026-12-30');
	expect(formatRange(day, day)).toBe('December 30, 2026');
	expect(formatRange(day, plainDate('2026-12-31'))).toMatch(/^December 30\s–\s31, 2026$/);
});
