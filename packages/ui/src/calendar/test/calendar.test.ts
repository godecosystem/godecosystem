import { CalendarDate, type DateValue } from '@internationalized/date';
import { fireEvent, render, screen, waitFor } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';

import RangeExample from '../calendar-range-example.svelte';
import CalendarFixture from './calendar.test-fixture.svelte';

function day(container: HTMLElement, date: string): HTMLElement {
	const element = container.querySelector<HTMLElement>(`[data-bits-day][data-value="${date}"]`);
	if (!element) throw new Error(`Calendar day ${date} is missing.`);
	return element;
}

describe('Calendar', () => {
	it('selects and deselects a date and navigates between months', async () => {
		const { container } = render(CalendarFixture);
		await fireEvent.click(day(container, '2026-11-17'));
		expect(screen.getByLabelText('Selected date').textContent).toBe('2026-11-17');
		await fireEvent.click(day(container, '2026-11-17'));
		expect(screen.getByLabelText('Selected date').textContent).toBe('');
		await fireEvent.click(screen.getByRole('button', { name: 'Next' }));
		expect(screen.getByLabelText('Displayed date').textContent).toBe('2026-12-15');
		await fireEvent.click(screen.getByRole('button', { name: 'Previous' }));
		expect(screen.getByLabelText('Displayed date').textContent).toBe('2026-11-15');
	});

	it('binds multiple dates and honors the selection limit', async () => {
		const { container } = render(CalendarFixture, { multiple: true, maxDays: 2 });
		await fireEvent.click(day(container, '2026-11-17'));
		await fireEvent.click(day(container, '2026-11-18'));
		expect(screen.getByLabelText('Selected dates').textContent).toBe('2026-11-17,2026-11-18');
		await fireEvent.click(day(container, '2026-11-19'));
		expect(screen.getByLabelText('Selected dates').textContent).toBe('2026-11-19');
		await fireEvent.click(day(container, '2026-11-19'));
		expect(screen.getByLabelText('Selected dates').textContent).toBe('');
	});

	it('preserves date bounds, disabled dates, and unavailable date markers', async () => {
		const { container } = render(CalendarFixture, {
			minValue: new CalendarDate(2026, 11, 10),
			maxValue: new CalendarDate(2026, 11, 25),
			isDateDisabled: (date: DateValue) => date.day === 17,
			isDateUnavailable: (date: DateValue) => date.day === 18
		});
		await fireEvent.click(day(container, '2026-11-09'));
		await fireEvent.click(day(container, '2026-11-17'));
		await fireEvent.click(day(container, '2026-11-26'));
		expect(screen.getByLabelText('Selected date').textContent).toBe('');
		expect(day(container, '2026-11-18').hasAttribute('data-unavailable')).toBe(true);
		await fireEvent.click(day(container, '2026-11-18'));
		expect(screen.getByLabelText('Selected date').textContent).toBe('');
		await fireEvent.click(day(container, '2026-11-20'));
		expect(screen.getByLabelText('Selected date').textContent).toBe('2026-11-20');
	});

	it('uses the displayed month for partial dropdown captions across year boundaries', () => {
		const { container, unmount } = render(CalendarFixture, {
			initialPlaceholder: new CalendarDate(2026, 12, 15),
			numberOfMonths: 2,
			captionLayout: 'dropdown-months'
		});
		const headers = container.querySelectorAll('header');
		expect(headers[1].textContent).toContain('2027');
		unmount();
		const other = render(CalendarFixture, {
			initialPlaceholder: new CalendarDate(2026, 12, 15),
			numberOfMonths: 2,
			captionLayout: 'dropdown-years'
		});
		expect(other.container.querySelectorAll('header')[1].textContent).toContain('Jan');
	});

	it('renders custom days with working selection and replaces the layout when requested', async () => {
		const { container, unmount } = render(CalendarFixture, { customDays: true });
		expect(day(container, '2026-11-17').textContent).toContain('17 event');
		await fireEvent.click(day(container, '2026-11-17'));
		expect(screen.getByLabelText('Selected date').textContent).toBe('2026-11-17');
		unmount();
		render(CalendarFixture, { customLayout: true, numberOfMonths: 2 });
		expect(screen.getByText('Custom layout: 2 months')).toBeTruthy();
		expect(screen.queryByRole('grid')).toBeNull();
	});

	it('selects a range in the range example and renders custom prices', async () => {
		const { container } = render(RangeExample, { prices: true });
		expect(day(container, '2026-11-16').textContent).toContain('$100');
		expect(day(container, '2026-11-21').textContent).toContain('$120');
		await fireEvent.click(day(container, '2026-11-20'));
		await fireEvent.click(day(container, '2026-11-24'));
		expect(screen.getByLabelText('Selected range').textContent).toContain(
			'2026-11-20 – 2026-11-24'
		);
	});

	it('supports keyboard selection and readonly calendars', async () => {
		const { container, unmount } = render(CalendarFixture, { readonly: true });
		await fireEvent.click(day(container, '2026-11-17'));
		expect(screen.getByLabelText('Selected date').textContent).toBe('');
		await unmount();
		const editable = render(CalendarFixture);
		await fireEvent.keyDown(day(editable.container, '2026-11-17'), { key: 'Enter' });
		expect(screen.getByLabelText('Selected date').textContent).toBe('2026-11-17');
	});

	it('changes the second month and year without shifting the wrong month', async () => {
		render(CalendarFixture, {
			initialPlaceholder: new CalendarDate(2026, 12, 15),
			numberOfMonths: 2,
			captionLayout: 'dropdown',
			years: [2025, 2026, 2027, 2028]
		});
		const months = screen.getAllByRole('combobox', { name: 'Select a month' });
		const years = screen.getAllByRole('combobox', { name: 'Select a year' });
		expect(months[0].textContent).toContain('Dec');
		expect(months[1].textContent).toContain('Jan');
		expect(years[1].textContent).toContain('2027');
		await fireEvent.click(months[1]);
		await fireEvent.pointerUp(screen.getByRole('option', { name: 'Mar' }));
		expect(screen.getByLabelText('Displayed date').textContent).toBe('2027-02-15');
		await waitFor(() => expect(screen.queryByRole('option', { name: 'Mar' })).toBeNull());
		await fireEvent.click(screen.getAllByRole('combobox', { name: 'Select a year' })[1]);
		await fireEvent.pointerUp(screen.getByRole('option', { name: '2028' }));
		expect(screen.getByLabelText('Displayed date').textContent).toBe('2028-02-15');
	});

	it('renders a localized fixed-week grid and disables dropdowns when disabled', () => {
		const { container } = render(CalendarFixture, {
			locale: 'fr-FR',
			weekStartsOn: 1,
			fixedWeeks: true,
			captionLayout: 'dropdown',
			disabled: true
		});
		expect(container.querySelectorAll('tbody tr')).toHaveLength(6);
		expect(screen.getAllByRole('columnheader')[0].textContent).toBe('lun.');
		expect(screen.getByRole('combobox', { name: 'Select a month' })).toHaveProperty(
			'disabled',
			true
		);
		expect(screen.getByRole('combobox', { name: 'Select a year' })).toHaveProperty(
			'disabled',
			true
		);
	});
});
