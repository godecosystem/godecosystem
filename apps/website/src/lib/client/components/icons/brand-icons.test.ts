import { render } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';

import ChatgptIcon from './chatgpt-icon.svelte';
import ClaudeIcon from './claude-icon.svelte';
import LogoIcon from './logo-icon.svelte';
import MarkdownIcon from './markdown-icon.svelte';

describe('brand icons', () => {
	it.each([
		['markdown', MarkdownIcon],
		['chatgpt', ChatgptIcon],
		['claude', ClaudeIcon],
		['godeco', LogoIcon]
	] as const)('renders the %s icon with Lucide props', (name, Icon) => {
		const { container } = render(Icon, {
			props: { size: 32, color: 'red', class: 'custom', 'aria-label': name }
		});
		const svg = container.querySelector('svg');

		expect(svg?.getAttribute('width')).toBe('32');
		expect(svg?.getAttribute('height')).toBe('32');
		expect(svg?.getAttribute('stroke')).toBe('red');
		expect(svg?.getAttribute('aria-label')).toBe(name);
		expect(svg?.classList.contains('custom')).toBe(true);
		expect(svg?.classList.contains(`lucide-${name}`)).toBe(true);
		expect(svg?.querySelector('path')).not.toBeNull();
	});

	it('keeps the logo center open and colors the corner blocks', async () => {
		const { container, rerender } = render(LogoIcon, { props: { color: 'red' } });
		const svg = container.querySelector('svg');

		expect(svg?.getAttribute('fill')).toBe('red');
		expect(svg?.querySelector('path')?.getAttribute('fill')).toBe('none');
		expect(svg?.querySelector('path')?.getAttribute('stroke-linecap')).toBe('square');
		expect(svg?.querySelectorAll('rect')[0]?.getAttribute('fill')).toBe('none');
		expect(svg?.querySelectorAll('rect')[1]?.getAttribute('stroke')).toBe('none');
		expect(
			Array.from(svg?.querySelectorAll('rect') ?? []).every(
				(rect) => Number(rect.getAttribute('rx')) > 0
			)
		).toBe(true);

		await rerender({ color: 'blue', fill: 'gold' });
		expect(svg?.getAttribute('stroke')).toBe('blue');
		expect(svg?.getAttribute('fill')).toBe('gold');
	});
});
