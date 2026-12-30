import { render } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';

import { Badge, badgeVariants } from '../index';

describe('Badge', () => {
	it.each(['success', 'warning', 'destructive'] as const)(
		'%s has a colored border',
		(variant) => {
			const { container } = render(Badge, { variant });
			const badge = container.querySelector('[data-slot="badge"]');
			expect(badge?.classList.contains('border')).toBe(true);
			expect(badge?.classList.contains(`border-${variant}`)).toBe(true);
			expect(badgeVariants({ variant })).toContain(`border-${variant}`);
		}
	);

	it('renders a link when href is provided', () => {
		const { container } = render(Badge, { href: '/categories' });
		expect(container.querySelector('a')?.getAttribute('href')).toBe('/categories');
	});

	it.each([
		['default', 'h-6'],
		['lg', 'h-7']
	] as const)('size %s applies its height', (size, heightClass) => {
		const { container } = render(Badge, { size });
		const badge = container.querySelector('[data-slot="badge"]');
		expect(badge?.classList.contains(heightClass)).toBe(true);
	});

	it('defaults to the default size', () => {
		const { container } = render(Badge, {});
		const badge = container.querySelector('[data-slot="badge"]');
		expect(badge?.classList.contains('h-6')).toBe(true);
		expect(badge?.classList.contains('px-3')).toBe(true);
	});
});
