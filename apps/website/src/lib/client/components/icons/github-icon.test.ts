import { render } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';

import GithubIconContextFixture from './github-icon-context-fixture.svelte';
import GithubIcon from './github-icon.svelte';

describe('GithubIcon', () => {
	it('renders the filled icon with Lucide defaults', () => {
		const { container } = render(GithubIcon);
		const svg = container.querySelector('svg');

		expect(svg?.getAttribute('width')).toBe('24');
		expect(svg?.getAttribute('height')).toBe('24');
		expect(svg?.getAttribute('viewBox')).toBe('0 0 20 20');
		expect(svg?.getAttribute('fill')).toBe('currentColor');
		expect(svg?.getAttribute('stroke')).toBe('none');
		expect(svg?.getAttribute('aria-hidden')).toBe('true');
		expect(svg?.classList.contains('shrink-0')).toBe(true);
		expect(svg?.querySelector('path')).not.toBeNull();
	});

	it('forwards and updates Lucide and SVG props', async () => {
		const { container, rerender } = render(GithubIcon, {
			props: { size: 32, color: 'red', class: 'custom', 'aria-label': 'GitHub' }
		});
		const svg = container.querySelector('svg');

		expect(svg?.getAttribute('width')).toBe('32');
		expect(svg?.getAttribute('height')).toBe('32');
		expect(svg?.getAttribute('fill')).toBe('red');
		expect(svg?.getAttribute('aria-label')).toBe('GitHub');
		expect(svg?.hasAttribute('aria-hidden')).toBe(false);
		expect(svg?.classList.contains('custom')).toBe(true);

		await rerender({ size: 16, color: 'blue', width: 20 });
		expect(svg?.getAttribute('width')).toBe('20');
		expect(svg?.getAttribute('height')).toBe('16');
		expect(svg?.getAttribute('fill')).toBe('blue');
	});

	it('forwards stroke options and allows an explicit fill override', () => {
		const { container } = render(GithubIcon, {
			props: {
				color: 'red',
				fill: 'gold',
				stroke: 'black',
				strokeWidth: 3,
				nonScalingStroke: true
			}
		});
		const svg = container.querySelector('svg');

		expect(svg?.getAttribute('fill')).toBe('gold');
		expect(svg?.getAttribute('stroke')).toBe('black');
		expect(svg?.getAttribute('stroke-width')).toBe('3');
		expect(svg?.querySelector('path')?.getAttribute('vector-effect')).toBe(
			'non-scaling-stroke'
		);
	});

	it('uses Lucide context defaults', () => {
		const { container } = render(GithubIconContextFixture);
		const svg = container.querySelector('svg');

		expect(svg?.getAttribute('width')).toBe('30');
		expect(svg?.getAttribute('fill')).toBe('purple');
	});
});
