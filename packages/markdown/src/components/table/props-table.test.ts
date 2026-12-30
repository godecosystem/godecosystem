import { cleanup, fireEvent, render, screen, within } from '@testing-library/svelte';
import { afterEach, expect, it } from 'vitest';

import PropsTableFixture from './props-table-test-fixture.svelte';

afterEach(cleanup);

it('shows property details in a popover', async () => {
	render(PropsTableFixture);
	await fireEvent.click(screen.getByRole('button', { name: 'disabled details' }));
	const dialog = within(screen.getByRole('dialog', { name: 'Property details' }));
	expect(dialog.getByText('boolean')).not.toBeNull();
	expect(dialog.getByText('Prevents interaction.')).not.toBeNull();
	expect(dialog.getByText('false')).not.toBeNull();
});

it('uses expanded type details in the popover when provided', async () => {
	render(PropsTableFixture);
	await fireEvent.click(screen.getByRole('button', { name: 'variant details' }));
	const dialog = within(screen.getByRole('dialog', { name: 'Property details' }));
	expect(dialog.getByText('BadgeVariant')).not.toBeNull();
	expect(dialog.getByText(/default, success/)).not.toBeNull();
});
