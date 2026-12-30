import { Highlighter } from '@repo/ui/highlighter';
import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';

describe('Highlighter', () => {
	it('highlights case-insensitive literal matches', () => {
		render(Highlighter, { text: 'Svelte and svelte', query: 'SVELTE' });

		const matches = screen.getAllByText(/svelte/i);
		expect(matches).toHaveLength(2);
		expect(matches.every((match) => match.tagName === 'MARK')).toBe(true);
	});

	it('leaves text unmarked when the query is empty or unmatched', () => {
		const { container, rerender } = render(Highlighter, {
			text: 'Plain text',
			query: ''
		});

		expect(container.querySelector('mark')).toBeNull();
		expect(container.textContent).toBe('Plain text');

		rerender({ text: 'Plain text', query: 'missing' });
		expect(container.querySelector('mark')).toBeNull();
	});
});
