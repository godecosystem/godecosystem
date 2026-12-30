import type * as Tooltip from '@repo/ui/tooltip';
import { fireEvent, render, screen } from '@testing-library/svelte';
import type { ComponentProps } from 'svelte';
import { afterAll, beforeAll, describe, expect, expectTypeOf, it, vi } from 'vitest';

import Example from '../examples/example.svelte';
import Fixture from './tooltip.test-fixture.svelte';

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

afterAll(() => {
	vi.unstubAllGlobals();
});

describe('Tooltip', () => {
	it('shows the documentation example tooltip on focus', async () => {
		render(Example);
		await fireEvent.focus(screen.getByRole('button', { name: 'Hover for help' }));
		expect(await screen.findByText('Get help with your project.')).not.toBeNull();
	});

	it('exports prop types for each wrapper and its aliases', () => {
		expectTypeOf<Tooltip.RootProps>().toEqualTypeOf<ComponentProps<typeof Tooltip.Root>>();
		expectTypeOf<Tooltip.TriggerProps>().toEqualTypeOf<
			ComponentProps<typeof Tooltip.Trigger>
		>();
		expectTypeOf<Tooltip.ContentProps>().toEqualTypeOf<
			ComponentProps<typeof Tooltip.Content>
		>();
		expectTypeOf<Tooltip.PortalProps>().toEqualTypeOf<ComponentProps<typeof Tooltip.Portal>>();
		expectTypeOf<Tooltip.ProviderProps>().toEqualTypeOf<
			ComponentProps<typeof Tooltip.Provider>
		>();
		expectTypeOf<Tooltip.TooltipProps>().toEqualTypeOf<Tooltip.RootProps>();
		expectTypeOf<Tooltip.TooltipTriggerProps>().toEqualTypeOf<Tooltip.TriggerProps>();
		expectTypeOf<Tooltip.TooltipContentProps>().toEqualTypeOf<Tooltip.ContentProps>();
		expectTypeOf<Tooltip.TooltipPortalProps>().toEqualTypeOf<Tooltip.PortalProps>();
		expectTypeOf<Tooltip.TooltipProviderProps>().toEqualTypeOf<Tooltip.ProviderProps>();
		expectTypeOf<Tooltip.ContentProps>().toHaveProperty('showArrow');
		expectTypeOf<Tooltip.ContentProps>().toHaveProperty('portalProps');
	});

	it('portals content with an arrow by default', async () => {
		render(Fixture);
		expect(await screen.findByText('Helpful information')).not.toBeNull();
		expect(document.body.querySelector('[data-slot="tooltip-arrow"]')).not.toBeNull();
	});

	it('can hide the arrow', async () => {
		render(Fixture, { showArrow: false });
		expect(await screen.findByText('Helpful information')).not.toBeNull();
		expect(document.body.querySelector('[data-slot="tooltip-arrow"]')).toBeNull();
	});
});
