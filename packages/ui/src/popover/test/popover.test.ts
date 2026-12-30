import { fireEvent, render, screen, waitFor } from '@testing-library/svelte';
import { expect, it } from 'vitest';

import Example from '../examples/example.svelte';
import Fixture from './popover.test-fixture.svelte';

it('opens and closes the documentation example using buttons', async () => {
	render(Example);
	await fireEvent.click(screen.getByRole('button', { name: 'Open details' }));
	expect(screen.getByRole('dialog', { name: 'Details' })).not.toBeNull();
	await fireEvent.click(screen.getByRole('button', { name: 'Close' }));
	await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Details' })).toBeNull());
});

it('opens and closes accessible content', async () => {
	render(Fixture);
	await fireEvent.click(screen.getByRole('button', { name: 'Open details' }));
	expect(screen.getByRole('dialog', { name: 'Details' })).not.toBeNull();
	await fireEvent.click(screen.getByRole('button', { name: 'Close' }));
	await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Details' })).toBeNull());
});
