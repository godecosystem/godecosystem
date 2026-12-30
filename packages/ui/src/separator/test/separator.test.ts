import { Separator } from '@repo/ui/separator';
import { render, screen } from '@testing-library/svelte';
import { expect, it } from 'vitest';

it('exposes horizontal and vertical semantic separators', () => {
	render(Separator);
	expect(screen.getByRole('separator').getAttribute('data-orientation')).toBe('horizontal');
});

it('supports a decorative vertical divider', () => {
	const { container } = render(Separator, { orientation: 'vertical', decorative: true });
	expect(screen.queryByRole('separator')).toBeNull();
	const divider = container.querySelector('[data-slot="separator"]');
	expect(divider?.getAttribute('data-orientation')).toBe('vertical');
	expect(divider?.getAttribute('role')).toBe('none');
});
