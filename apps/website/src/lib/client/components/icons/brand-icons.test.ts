import { render } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';

import ChatgptIcon from './chatgpt-icon.svelte';
import ClaudeIcon from './claude-icon.svelte';
import MarkdownIcon from './markdown-icon.svelte';

describe('brand icons', () => {
	it.each([
		['markdown', MarkdownIcon],
		['chatgpt', ChatgptIcon],
		['claude', ClaudeIcon]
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
});
