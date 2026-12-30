import { fireEvent, render, screen, waitFor } from '@testing-library/svelte';
import { afterAll, beforeAll, expect, it, vi } from 'vitest';

import Fixture from './command.test-fixture.svelte';

beforeAll(() => {
	Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
		configurable: true,
		value: vi.fn()
	});
});

afterAll(() => {
	Reflect.deleteProperty(HTMLElement.prototype, 'scrollIntoView');
});

it('filters commands, binds the query, and invokes an action', async () => {
	render(Fixture);
	expect(screen.getByRole('option', { name: 'Create' }).querySelector('svg')).toBeNull();
	const input = screen.getByRole('combobox', { name: 'Actions' });
	await fireEvent.input(input, { target: { value: 'export' } });
	await waitFor(() => expect(screen.queryByText('Create')).toBeNull());
	expect(screen.getByTestId('search').textContent).toBe('export');
	await fireEvent.click(screen.getByText('Export'));
	expect(screen.getByTestId('chosen').textContent).toBe('export');
});

it('shows the empty state when nothing matches', async () => {
	render(Fixture);
	await fireEvent.input(screen.getByRole('combobox', { name: 'Actions' }), {
		target: { value: 'nothing' }
	});
	await waitFor(() => expect(screen.getByText('No results')).not.toBeNull());
});

it('shows default loading text with centered padding', () => {
	render(Fixture, { loading: 'default' });
	const loading = screen.getByRole('progressbar');
	expect(loading.textContent?.trim()).toBe('Loading...');
	expect(loading.classList.contains('py-6')).toBe(true);
	expect(loading.classList.contains('text-center')).toBe(true);
});

it('renders custom loading children and allows class overrides', () => {
	render(Fixture, { loading: 'custom' });
	const loading = screen.getByRole('progressbar');
	expect(loading.querySelector('span')?.textContent).toBe('Fetching commands');
	expect(screen.queryByText('Loading...')).toBeNull();
	expect(loading.classList.contains('py-2')).toBe(true);
	expect(loading.classList.contains('text-left')).toBe(true);
	expect(loading.classList.contains('py-6')).toBe(false);
	expect(loading.classList.contains('text-center')).toBe(false);
});
