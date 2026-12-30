import { fireEvent, render, screen, waitFor } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';

import Fixture from './navigation-menu.test-fixture.svelte';

describe('NavigationMenu', () => {
	it('opens its submenu and marks the active destination', async () => {
		render(Fixture);
		const trigger = screen.getByRole('button', { name: 'Resources' });
		expect(trigger.getAttribute('aria-expanded')).toBe('false');
		await fireEvent.click(trigger);
		await waitFor(() => expect(trigger.getAttribute('aria-expanded')).toBe('true'));
		expect(screen.getByRole('link', { name: 'Getting started' }).getAttribute('href')).toBe(
			'/guide'
		);
		expect(screen.getByRole('link', { name: 'About' }).getAttribute('aria-current')).toBe(
			'page'
		);
		await fireEvent.click(trigger);
		await waitFor(() => expect(trigger.getAttribute('aria-expanded')).toBe('false'));
	});
});
