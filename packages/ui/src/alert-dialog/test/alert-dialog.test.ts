import * as AlertDialog from '@repo/ui/alert-dialog';
import { fireEvent, render, screen, waitFor } from '@testing-library/svelte';
import { expect, it } from 'vitest';

import Fixture from './alert-dialog.test-fixture.svelte';

it('exports both short and prefixed component names', () => {
	expect(AlertDialog.Root).toBe(AlertDialog.AlertDialog);
	expect(AlertDialog.Portal).toBe(AlertDialog.AlertDialogPortal);
	expect(AlertDialog.Trigger).toBe(AlertDialog.AlertDialogTrigger);
	expect(AlertDialog.Content).toBe(AlertDialog.AlertDialogContent);
	expect(AlertDialog.Overlay).toBe(AlertDialog.AlertDialogOverlay);
	expect(AlertDialog.Title).toBe(AlertDialog.AlertDialogTitle);
	expect(AlertDialog.Description).toBe(AlertDialog.AlertDialogDescription);
	expect(AlertDialog.Header).toBe(AlertDialog.AlertDialogHeader);
	expect(AlertDialog.Body).toBe(AlertDialog.AlertDialogBody);
	expect(AlertDialog.Footer).toBe(AlertDialog.AlertDialogFooter);
	expect(AlertDialog.Action).toBe(AlertDialog.AlertDialogAction);
	expect(AlertDialog.Cancel).toBe(AlertDialog.AlertDialogCancel);
});

it('opens an accessible dialog and cancels without confirming', async () => {
	render(Fixture);
	await fireEvent.click(screen.getByRole('button', { name: 'Open confirmation' }));

	const dialog = screen.getByRole('alertdialog', { name: 'Delete item?' });
	expect(dialog.getAttribute('aria-describedby')).toBe(
		screen.getByText('This action cannot be undone.').id
	);
	expect(screen.getByText('Confirm deletion.').getAttribute('data-slot')).toBe(
		'alert-dialog-body'
	);
	expect(screen.getByRole('button', { name: 'Cancel' }).classList.contains('bg-card')).toBe(true);

	await fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
	await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
	expect(screen.getByText('Not deleted')).not.toBeNull();
});

it('runs the action with the requested button styles and leaves closing to the consumer', async () => {
	render(Fixture);
	await fireEvent.click(screen.getByRole('button', { name: 'Open confirmation' }));
	const action = screen.getByRole('button', { name: 'Delete' });
	expect(action.classList.contains('bg-destructive')).toBe(true);
	expect(action.classList.contains('h-7')).toBe(true);

	await fireEvent.click(action);
	expect(screen.getByText('Deleted')).not.toBeNull();
	expect(screen.getByRole('alertdialog', { name: 'Delete item?' })).not.toBeNull();
});

it('allows a consumer to close the dialog after confirming', async () => {
	render(Fixture, { closeOnAction: true });
	await fireEvent.click(screen.getByRole('button', { name: 'Open confirmation' }));
	await fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
	await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
	expect(screen.getByText('Deleted')).not.toBeNull();
});
