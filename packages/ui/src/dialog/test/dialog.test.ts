import { fireEvent, render, screen, waitFor, within } from '@testing-library/svelte';
import { expect, it } from 'vitest';

import Fixture from './dialog.test-fixture.svelte';

it('opens an accessible dialog from its trigger', async () => {
	render(Fixture);
	await fireEvent.click(screen.getByRole('button', { name: 'Open details' }));

	expect(screen.getByRole('dialog', { name: 'Details' })).not.toBeNull();
	expect(screen.getByText('Dialog content')).not.toBeNull();
	expect(screen.getByRole('dialog').classList.contains('w-xl')).toBe(true);
});

it.each([
	['sm', 'w-sm'],
	['default', 'w-xl'],
	['lg', 'w-3xl']
] as const)('renders a centered, bordered %s panel', async (size, width) => {
	render(Fixture, { size });
	await fireEvent.click(screen.getByRole('button', { name: 'Open details' }));

	const { classList } = screen.getByRole('dialog');
	for (const className of [
		width,
		'border',
		'rounded-md',
		'top-1/2',
		'left-1/2',
		'-translate-1/2',
		'max-w-[calc(100%-2rem)]',
		'max-h-[min(32rem,calc(100%-2rem))]'
	]) {
		expect(classList.contains(className)).toBe(true);
	}
	expect(classList.contains('inset-0')).toBe(false);
});

it('renders fullscreen without centered-panel constraints and still closes', async () => {
	render(Fixture, { size: 'full' });
	await fireEvent.click(screen.getByRole('button', { name: 'Open details' }));

	const { classList } = screen.getByRole('dialog');
	expect(classList.contains('inset-0')).toBe(true);
	expect(classList.contains('overflow-auto')).toBe(true);
	expect(
		[...classList].some((className) =>
			/^(border|rounded-|shadow-|max-[wh]-|w-|top-|left-|-translate-|data-.*:zoom-)/.test(
				className
			)
		)
	).toBe(false);

	await fireEvent.click(within(screen.getByRole('dialog')).getByRole('button'));
	await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
});

it('lets consumer classes override size styles', async () => {
	render(Fixture, { size: 'lg', class: 'w-4xl rounded-none' });
	await fireEvent.click(screen.getByRole('button', { name: 'Open details' }));

	const { classList } = screen.getByRole('dialog');
	expect(classList.contains('w-4xl')).toBe(true);
	expect(classList.contains('rounded-none')).toBe(true);
	expect(classList.contains('w-3xl')).toBe(false);
	expect(classList.contains('rounded-md')).toBe(false);
});
