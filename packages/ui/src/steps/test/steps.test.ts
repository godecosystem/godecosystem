import * as steps from '@repo/ui/steps';
import { render, screen, within } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';

import Fixture from './steps.test-fixture.svelte';

describe('Steps', () => {
	it('exports its compound components', () => {
		expect(steps.Steps).toBe(steps.Root);
		expect(steps.Step).toBe(steps.Item);
		expect(steps.StepHeader).toBe(steps.Header);
		expect(steps.StepNumber).toBe(steps.Number);
		expect(steps.StepTitle).toBe(steps.Title);
		expect(steps.StepBody).toBe(steps.Body);
	});

	it('renders styled list items with caller-composed headings and bodies', () => {
		render(Fixture);
		const list = screen.getByRole('list', { name: 'Instructions' });
		const items = within(list).getAllByRole('listitem');
		expect(list.getAttribute('start')).toBeNull();
		expect(list.classList.contains('custom-steps')).toBe(true);
		expect(items).toHaveLength(3);
		expect(items[0].id).toBe('first-step');
		expect(items[0].classList.contains('space-y-2')).toBe(true);
		expect(items[0].classList.contains('custom-step')).toBe(true);
		expect(
			items[0].querySelector('[data-slot="step-header"]')?.classList.contains('custom-header')
		).toBe(true);
		expect(
			items[0].querySelector('[data-slot="step-number"]')?.getAttribute('aria-hidden')
		).toBe('true');
		expect(within(items[0]).getByText('First').id).toBe('first');
		expect(within(items[0]).getByText('First body')).toBeTruthy();
		expect(screen.getByTestId('custom-number').classList.contains('custom-number')).toBe(true);
		expect(
			screen
				.getByTestId('custom-title')
				.closest('[data-slot="step-header"]')
				?.querySelector('[data-slot="step-number"]')
				?.getAttribute('aria-hidden')
		).toBe('true');
		expect(screen.getByTestId('custom-title').classList.contains('custom-title')).toBe(true);
		expect(screen.getByText('Custom').id).toBe('custom');
		expect(screen.getByTestId('custom-body').classList.contains('custom-body')).toBe(true);
	});

	it('updates the native start number and list order when props change', async () => {
		const { rerender } = render(Fixture);
		await rerender({ start: 4, items: ['Second', 'First', 'Third'] });
		const list = screen.getByRole('list', { name: 'Instructions' });
		expect(list.getAttribute('start')).toBe('4');
		expect(
			within(list)
				.getAllByRole('listitem')
				.map((item) => item.querySelector('[data-slot="step-title"]')?.textContent?.trim())
		).toEqual(['Second', 'First', 'Third', 'Custom']);
		await rerender({ start: 3, items: ['Third'] });
		expect(list.getAttribute('start')).toBe('3');
		expect(within(list).getAllByRole('listitem')).toHaveLength(2);
	});
});
