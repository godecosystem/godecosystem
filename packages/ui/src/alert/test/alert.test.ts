import * as Alert from '@repo/ui/alert';
import { render, screen, within } from '@testing-library/svelte';
import { expect, it } from 'vitest';

import Fixture from './alert.test-fixture.svelte';

it('exports both short and prefixed component names', () => {
	expect(Alert.Root).toBe(Alert.Alert);
	expect(Alert.Header).toBe(Alert.AlertHeader);
	expect(Alert.Title).toBe(Alert.AlertTitle);
	expect(Alert.Description).toBe(Alert.AlertDescription);
	expect(Alert.Variants).toBe(Alert.alertVariants);
});

it('renders a composed alert with custom attributes, classes, icon, and paragraph ref', () => {
	render(Fixture);
	const alert = screen.getByRole('status');
	expect(alert.getAttribute('data-testid')).toBe('notice');
	expect(alert.classList.contains('custom-alert')).toBe(true);
	expect(alert.classList.contains('border-info')).toBe(true);
	expect(
		alert.querySelector('[data-slot="alert-header"]')?.classList.contains('custom-header')
	).toBe(true);
	expect(alert.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
	expect(within(alert).getByText('Information').classList.contains('custom-title')).toBe(true);
	expect(
		within(alert).getByText('Changes are saved.').classList.contains('custom-description')
	).toBe(true);
	expect(screen.getByText('P')).toBeTruthy();
});

it('defaults to an alert role and default styling', () => {
	render(Alert.Root);
	expect(screen.getByRole('alert').classList.contains('bg-card')).toBe(true);
});

it.each(['info', 'success', 'warning', 'destructive'] as const)(
	'applies the %s variant',
	(variant) => {
		render(Alert.Root, { variant });
		expect(screen.getByRole('alert').classList.contains(`border-${variant}`)).toBe(true);
	}
);
