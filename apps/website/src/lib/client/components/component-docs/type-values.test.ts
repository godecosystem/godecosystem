import { badgeVariants } from '@repo/ui/badge';
import { buttonVariants } from '@repo/ui/button';
import { fireEvent, render, screen } from '@testing-library/svelte';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

import TypeValuesFixture from './type-values-test-fixture.svelte';
import { getTypeValues } from './type-values.js';

beforeAll(() => {
	vi.stubGlobal(
		'ResizeObserver',
		class {
			observe() {}
			unobserve() {}
			disconnect() {}
		}
	);
});

afterAll(() => vi.unstubAllGlobals());

describe('documented type values', () => {
	it('uses the component variant definitions', () => {
		expect(getTypeValues('BadgeVariant')).toEqual(Object.keys(badgeVariants.variants.variant));
		expect(getTypeValues('ButtonSize')).toEqual(Object.keys(buttonVariants.variants.size));
		expect(getTypeValues('BadgeVariant')).toContain('success');
	});

	it('does not expose values for unknown or non-enumerated types', () => {
		expect(getTypeValues('string')).toBeUndefined();
		expect(getTypeValues('toString')).toBeUndefined();
	});

	it('shows values on focus and on click', async () => {
		render(TypeValuesFixture);
		const trigger = screen.getByRole('button', { name: 'BadgeVariant values' });
		await fireEvent.focus(trigger);
		expect(await screen.findByText("'default', 'success'")).not.toBeNull();
		await fireEvent.blur(trigger);
		await fireEvent.click(trigger);
		expect(await screen.findByText("'default', 'success'")).not.toBeNull();
		expect(trigger.getAttribute('data-state')).not.toBe('closed');
	});
});
