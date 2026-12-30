import { render, screen, within } from '@testing-library/svelte';
import { expect, it } from 'vitest';

import Fixture from './breadcrumb.test-fixture.svelte';

it('composes an accessible trail with decorative separators and current page', () => {
	const { container } = render(Fixture);
	const navigation = screen.getByRole('navigation', { name: 'Location' });
	expect(within(navigation).getByRole('link', { name: 'Home' }).getAttribute('href')).toBe(
		'/home'
	);
	const page = within(navigation).getByRole('link', { name: 'Current' });
	expect(page.getAttribute('aria-current')).toBe('page');
	expect(page.hasAttribute('href')).toBe(false);
	const separators = container.querySelectorAll('[data-slot="breadcrumb-separator"]');
	expect(separators).toHaveLength(2);
	expect(separators[0]?.textContent).toBe('/');
	expect(separators[1]?.querySelector('svg')).not.toBeNull();
	for (const separator of separators) expect(separator.getAttribute('aria-hidden')).toBe('true');
	expect(
		container.querySelector('[data-slot="breadcrumb-ellipsis"]')?.getAttribute('aria-hidden')
	).toBe('true');
});
