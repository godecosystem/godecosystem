import { render, screen } from '@testing-library/svelte';
import { expect, it } from 'vitest';

import Fixture from './button-group.test-fixture.svelte';

it('provides group styles to items while allowing overrides', () => {
	render(Fixture);
	expect(screen.getByRole('group', { name: 'Actions' }).getAttribute('data-orientation')).toBe(
		'vertical'
	);
	const inherited = screen.getByRole('button', { name: 'Inherited' });
	const override = screen.getByRole('button', { name: 'Override' });
	expect(inherited.classList.contains('bg-secondary')).toBe(true);
	expect(inherited.classList.contains('h-7')).toBe(true);
	expect(override.classList.contains('bg-primary')).toBe(true);
	expect(override.classList.contains('h-11')).toBe(true);
});
