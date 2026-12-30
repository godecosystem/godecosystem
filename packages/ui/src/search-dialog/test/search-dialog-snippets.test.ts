import { stripContent } from '@repo/utils/text';
import { describe, expect, it } from 'vitest';

describe('search dialog description truncation', () => {
	it.each([100, 200])(
		'centers the first match at index %i in a 120-character window',
		(position) => {
			const text = `${'a'.repeat(position)}needle${'b'.repeat(200)}`;
			const result = stripContent(text, { match: 'needle', totalCharacters: 120 });
			const content = result.slice(3, -3);

			expect(result).toBe(`...${text.slice(position - 57, position + 63)}...`);
			expect(content).toHaveLength(120);
			expect(content.indexOf('needle')).toBe(57);
		}
	);

	it('uses the first case-insensitive match and treats regex characters literally', () => {
		const text = `${'a'.repeat(100)}[Needle]${'b'.repeat(100)}[needle]`;

		expect(stripContent(text, { match: '[needle]', totalCharacters: 40 })).toBe(
			`...${text.slice(84, 124)}...`
		);
	});

	it('keeps the window at the beginning for an early match', () => {
		const text = `first needle ${'a'.repeat(100)}`;

		expect(stripContent(text, { match: 'needle', totalCharacters: 40 })).toBe(
			`${text.slice(0, 40)}...`
		);
	});

	it('shifts the window back to use the full budget for a match near the end', () => {
		const text = `${'a'.repeat(100)}needle end`;
		const result = stripContent(text, { match: 'needle', totalCharacters: 40 });

		expect(result).toBe(`...${text.slice(-40)}`);
		expect(result.slice(3)).toHaveLength(40);
	});

	it.each([undefined, '', 'missing'])('starts at the beginning without a match (%s)', (match) => {
		const text = 'a'.repeat(100);

		expect(stripContent(text, { match, totalCharacters: 40 })).toBe(`${text.slice(0, 40)}...`);
	});

	it.each(['', 'needle', 'a'.repeat(40)])('preserves content within the budget (%s)', (text) => {
		expect(stripContent(text, { match: 'needle', totalCharacters: 40 })).toBe(text);
	});

	it('keeps the beginning of a match that exceeds the budget', () => {
		const text = 'prefix abcdefghijklmnopqrstuvwxyz suffix';

		expect(
			stripContent(text, { match: 'abcdefghijklmnopqrstuvwxyz', totalCharacters: 10 })
		).toBe('...abcdefghij...');
	});

	it('honors an empty truncation suffix', () => {
		const text = `${'a'.repeat(100)}needle${'b'.repeat(100)}`;

		expect(
			stripContent(text, { match: 'needle', totalCharacters: 40, trailingCharacters: '' })
		).toBe(text.slice(83, 123));
	});

	it('does not exceed the content budget just because ellipses make the result longer', () => {
		expect(stripContent('12345', { totalCharacters: 4 })).toBe('1234...');
	});
});
