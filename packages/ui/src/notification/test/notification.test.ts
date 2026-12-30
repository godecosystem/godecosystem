import { fireEvent, render, screen, waitFor, within } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';

import * as Notification from '../index';
import Consumer from './notification-consumer.test-fixture.svelte';
import CustomFixture from './notification-custom.test-fixture.svelte';
import ItemFixture from './notification-item.test-fixture.svelte';
import RemoveFixture from './notification-remove.test-fixture.svelte';
import Fixture from './notification.test-fixture.svelte';

describe('Notification', () => {
	it('exports its composable parts and context getter', () => {
		expect(Notification.NotificationProvider).toBe(Notification.Provider);
		expect(Notification.NotificationList).toBe(Notification.List);
		expect(Notification.NotificationEmpty).toBe(Notification.Empty);
		expect(Notification.NotificationItem).toBe(Notification.Item);
		expect(Notification.NotificationItemSource).toBe(Notification.ItemSource);
		expect(Notification.NotificationItemRemove).toBe(Notification.ItemRemove);
		expect(Notification.NotificationClearAll).toBe(Notification.ClearAll);
		expect(Notification.getNotifications).toBeTypeOf('function');
	});

	it('keeps providers isolated and displays all notification statuses', async () => {
		render(Fixture);
		const first = within(screen.getByRole('region', { name: 'First' }));
		const second = within(screen.getByRole('region', { name: 'Second' }));
		for (const name of ['Add success', 'Add info', 'Add warning', 'Add error']) {
			await fireEvent.click(first.getByRole('button', { name }));
		}
		expect(first.getByLabelText('Count').textContent).toBe('4');
		expect(second.getByLabelText('Count').textContent).toBe('0');
		await fireEvent.click(first.getByRole('button', { name: 'Open notifications' }));
		expect(first.getByRole('button', { name: 'Open notifications' }).dataset.slot).toBe(
			'notification-trigger'
		);
		const dialog = within(screen.getByRole('dialog', { name: 'First notifications' }));
		expect(screen.getByRole('dialog', { name: 'First notifications' }).dataset.slot).toBe(
			'notification-content'
		);
		for (const text of ['First saved', 'First info', 'First warning', 'First error']) {
			expect(dialog.getByText(text)).toBeTruthy();
		}
		expect(dialog.getByRole('list').getAttribute('data-slot')).toBe('notification-list');
		expect(dialog.getAllByRole('listitem').map((item) => item.dataset.slot)).toEqual([
			'notification-item',
			'notification-item',
			'notification-item',
			'notification-item'
		]);
		expect(dialog.getByRole('button', { name: 'Clear all' }).dataset.slot).toBe(
			'notification-clear-all'
		);
		expect(dialog.getByRole('button', { name: 'Close' }).dataset.slot).toBe(
			'notification-close'
		);
		await fireEvent.click(dialog.getByRole('button', { name: 'Close' }));
		await waitFor(() =>
			expect(screen.queryByRole('dialog', { name: 'First notifications' })).toBeNull()
		);
		expect(first.getByLabelText('Count').textContent).toBe('4');
	});

	it('removes an individual generated notification without clearing others', async () => {
		render(Fixture);
		const first = within(screen.getByRole('region', { name: 'First' }));
		await fireEvent.click(first.getByRole('button', { name: 'Add success' }));
		await fireEvent.click(first.getByRole('button', { name: 'Add info' }));
		await fireEvent.click(first.getByRole('button', { name: 'Remove success' }));
		expect(first.getByLabelText('Count').textContent).toBe('1');
		await fireEvent.click(first.getByRole('button', { name: 'Open notifications' }));
		const dialog = within(screen.getByRole('dialog', { name: 'First notifications' }));
		expect(dialog.queryByText('First saved')).toBeNull();
		expect(dialog.getByText('First info')).toBeTruthy();
	});

	it('clears all entries without affecting other providers and allows re-adding a keyed entry', async () => {
		render(Fixture);
		const first = within(screen.getByRole('region', { name: 'First' }));
		const second = within(screen.getByRole('region', { name: 'Second' }));
		await fireEvent.click(first.getByRole('button', { name: 'Add warning' }));
		await fireEvent.click(first.getByRole('button', { name: 'Add info' }));
		await fireEvent.click(second.getByRole('button', { name: 'Add warning' }));
		await fireEvent.click(first.getByRole('button', { name: 'Open notifications' }));
		const dialog = within(screen.getByRole('dialog', { name: 'First notifications' }));
		await fireEvent.click(dialog.getByRole('button', { name: 'Clear all' }));
		expect(dialog.getByText('No notifications.')).toBeTruthy();
		expect(dialog.getByRole('button', { name: 'Clear all' }).hasAttribute('disabled')).toBe(
			true
		);
		expect(second.getByLabelText('Count').textContent).toBe('1');
		await fireEvent.click(first.getByRole('button', { name: 'Add warning' }));
		expect(first.getByLabelText('Count').textContent).toBe('1');
		expect(dialog.getByText('First warning')).toBeTruthy();
		await fireEvent.click(first.getByRole('button', { name: 'Remove warning' }));
		expect(dialog.getByText('No notifications.')).toBeTruthy();
		await fireEvent.click(first.getByRole('button', { name: 'Add warning' }));
		expect(dialog.getByText('First warning')).toBeTruthy();
	});

	it('renders a separate empty state and custom item snippets', async () => {
		render(CustomFixture);
		const empty = screen.getByText('All caught up.');
		expect(empty.dataset.slot).toBe('notification-empty');
		expect(empty.classList.contains('custom-empty')).toBe(true);
		expect(empty.getAttribute('aria-label')).toBe('Notification empty state');
		expect(empty.closest('ul')).toBeNull();
		expect(screen.queryByRole('list')).toBeNull();
		await fireEvent.click(screen.getByRole('button', { name: 'Info' }));
		expect(screen.queryByText('All caught up.')).toBeNull();
		await fireEvent.click(screen.getByRole('button', { name: 'Warning' }));
		expect(screen.getByText('info')).toBeTruthy();
		expect(screen.getByText('An update is available.')).toBeTruthy();
		const item = screen.getByText('An update is available.').closest('li');
		expect(item).not.toBeNull();
		if (!item) throw new Error('Notification item was not rendered.');
		expect(item.dataset.slot).toBe('notification-item');
		const source = within(item).getByText('Source: Updates');
		expect(source.dataset.slot).toBe('notification-item-source');
		expect(source.classList.contains('custom-source')).toBe(true);
		const remove = within(item).getByRole('button', { name: 'Remove An update is available.' });
		expect(remove.dataset.slot).toBe('notification-item-remove');
		await fireEvent.click(remove);
		expect(screen.queryByText('An update is available.')).toBeNull();
		expect(screen.getByText('Another entry.')).toBeTruthy();
		await fireEvent.click(screen.getByRole('button', { name: 'Remove Another entry.' }));
		expect(screen.getByText('All caught up.')).toBeTruthy();
	});

	it('does not render an empty state unless it is composed explicitly', async () => {
		const { container } = render(CustomFixture, { showEmpty: false });
		expect(container.querySelector('[data-slot="notification-empty"]')).toBeNull();
		expect(screen.queryByRole('list')).toBeNull();
		await fireEvent.click(screen.getByRole('button', { name: 'Info' }));
		expect(screen.getByRole('list')).toBeTruthy();
		await fireEvent.click(
			screen.getByRole('button', { name: 'Remove An update is available.' })
		);
		expect(screen.queryByRole('list')).toBeNull();
		expect(container.querySelector('[data-slot="notification-empty"]')).toBeNull();
	});

	it('removes the default item with its own control', async () => {
		render(Fixture);
		const first = within(screen.getByRole('region', { name: 'First' }));
		await fireEvent.click(first.getByRole('button', { name: 'Add success' }));
		await fireEvent.click(first.getByRole('button', { name: 'Add info' }));
		await fireEvent.click(first.getByRole('button', { name: 'Open notifications' }));
		const dialog = within(screen.getByRole('dialog', { name: 'First notifications' }));
		await fireEvent.click(dialog.getByRole('button', { name: 'Remove First saved' }));
		expect(dialog.queryByText('First saved')).toBeNull();
		expect(dialog.getByText('First info')).toBeTruthy();
	});

	it('uses the current id when an item changes', async () => {
		render(RemoveFixture);
		await fireEvent.click(screen.getByRole('button', { name: 'Add entries' }));
		await fireEvent.click(screen.getByRole('button', { name: 'Select second' }));
		await fireEvent.click(screen.getByRole('button', { name: 'Remove selected' }));
		expect(screen.getByLabelText('Remaining').textContent).toBe('first');
	});

	it('exposes current item status and message to custom content', async () => {
		const { container } = render(ItemFixture);
		const item = screen.getByTestId('default-item');
		expect(item.dataset.slot).toBe('notification-item');
		expect(item.dataset.status).toBe('warning');
		expect(item.classList.contains('custom-item')).toBe(true);
		expect(within(item).getByText('A warning')).toBeTruthy();
		expect(container.querySelector('[data-slot="notification-item-source"]')).toBeNull();
		expect(
			screen.getByText('info: Information').closest('[data-slot="notification-item"]')
		).toBeTruthy();
		await fireEvent.click(screen.getByRole('button', { name: 'Update' }));
		expect(
			screen
				.getByText('error: Updated')
				.closest('[data-slot="notification-item"]')
				?.getAttribute('data-status')
		).toBe('error');
		expect(screen.getByText('Source: Settings').dataset.slot).toBe('notification-item-source');
		await fireEvent.click(screen.getByRole('button', { name: 'Clear source' }));
		expect(screen.queryByText('Source: Settings')).toBeNull();
	});

	it('requires a provider rather than falling back to shared state', () => {
		expect(() => render(Consumer, { name: 'Missing provider' })).toThrow();
	});
});
