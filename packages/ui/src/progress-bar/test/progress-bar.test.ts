import { ProgressBar } from '@repo/ui/progress-bar';
import { fireEvent, render, screen } from '@testing-library/svelte';
import { expect, it } from 'vitest';

import Fixture from './progress-bar.test-fixture.svelte';

it('updates and clamps the accessible value and fill', async () => {
	render(Fixture);
	const progress = screen.getByRole('progressbar', { name: 'Progress' });
	expect(progress.getAttribute('aria-valuenow')).toBe('25');
	expect(progress.style.getPropertyValue('--progress-bar-fraction')).toBe('0.25');
	await fireEvent.click(screen.getByRole('button', { name: 'Complete' }));
	expect(progress.getAttribute('aria-valuenow')).toBe('100');
	expect(progress.style.getPropertyValue('--progress-bar-fraction')).toBe('1');
});

it('rejects invalid maxima', () => {
	expect(() => render(ProgressBar, { value: 1, maxValue: 0 })).toThrow(RangeError);
});
