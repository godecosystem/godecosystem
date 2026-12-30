import { fireEvent, render, screen, within } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';

import * as Example from '../index';
import Fixture from './example.test-fixture.svelte';

vi.mock('svelte/transition', async (importOriginal) => ({
	...(await importOriginal<typeof import('svelte/transition')>()),
	slide: () => ({ duration: 0 })
}));

describe('Example', () => {
	it.each([
		{ Component: Example.Root, alias: Example.Example, slot: 'example' },
		{ Component: Example.Preview, alias: Example.ExamplePreview, slot: 'example-preview' },
		{ Component: Example.Controls, alias: Example.ExampleControls, slot: 'example-controls' },
		{ Component: Example.Source, alias: Example.ExampleSource, slot: 'example-source' }
	])('forwards attributes and class on $slot', ({ Component, alias, slot }) => {
		expect(Component).toBe(alias);
		const { container } = render(Component, { id: 'custom-id', class: 'custom-class' });
		const element = container.querySelector(`[data-slot="${slot}"]`);
		expect(element?.id).toBe('custom-id');
		expect(element?.classList.contains('custom-class')).toBe(true);
	});

	it('composes controls and independent source disclosures', async () => {
		render(Fixture);
		const first = within(screen.getByRole('region', { name: 'First example' }));
		const second = within(screen.getByRole('region', { name: 'Second example' }));

		await fireEvent.click(first.getByRole('button', { name: 'Toggle preview' }));
		expect(first.getByRole('button', { name: 'First preview' }).hasAttribute('disabled')).toBe(
			true
		);
		expect(
			second.getByRole('button', { name: 'Second preview' }).hasAttribute('disabled')
		).toBe(false);
		await fireEvent.click(first.getByRole('button', { name: 'First source' }));
		expect(
			first.getByRole('button', { name: 'First source' }).getAttribute('aria-expanded')
		).toBe('true');
		expect(first.getByText('first source')).not.toBeNull();
		expect(
			second.getByRole('button', { name: 'Second source' }).getAttribute('aria-expanded')
		).toBe('false');
		expect(second.queryByText('second source')).toBeNull();
	});
});
