import { GradientFade, gradientFadeVariants } from '@repo/ui/gradient-fade';
import { render } from '@testing-library/svelte';
import { expect, it } from 'vitest';

it('renders a decorative, non-sticky upward fade by default', () => {
	const { container } = render(GradientFade);
	const fade = container.querySelector('[data-slot="gradient-fade"]');

	expect(fade?.getAttribute('aria-hidden')).toBe('true');
	expect(fade?.classList.contains('bg-linear-to-t')).toBe(true);
	expect(fade?.classList.contains('sticky')).toBe(false);
});

it.each([
	['top', 'bg-linear-to-t'],
	['top-right', 'bg-linear-to-tr'],
	['right', 'bg-linear-to-r'],
	['bottom-right', 'bg-linear-to-br'],
	['bottom', 'bg-linear-to-b'],
	['bottom-left', 'bg-linear-to-bl'],
	['left', 'bg-linear-to-l'],
	['top-left', 'bg-linear-to-tl']
] as const)('renders the %s direction', (direction, expectedClass) => {
	const { container } = render(GradientFade, { direction, class: 'h-12', id: 'fade' });
	const fade = container.querySelector('#fade');

	expect(fade?.classList.contains(expectedClass)).toBe(true);
	expect(fade?.classList.contains('h-12')).toBe(true);
	expect(fade?.classList.contains('h-6')).toBe(false);
});

it('updates the gradient when the direction changes', async () => {
	const { container, rerender } = render(GradientFade);
	await rerender({ direction: 'bottom' });

	const fade = container.querySelector('[data-slot="gradient-fade"]');
	expect(fade?.classList.contains('bg-linear-to-b')).toBe(true);
	expect(fade?.classList.contains('bg-linear-to-t')).toBe(false);
});

it('exports variants for use outside the component', () => {
	expect(gradientFadeVariants({ direction: 'right', class: 'h-12' })).toContain('bg-linear-to-r');
	expect(gradientFadeVariants({ direction: 'right', class: 'h-12' })).toContain('h-12');
	expect(gradientFadeVariants({ direction: 'right', class: 'h-12' })).not.toContain('h-6');
});
