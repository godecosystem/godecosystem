import { render } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../index';

describe('Card', () => {
	it.each([
		{ Component: Card, slot: 'card' },
		{ Component: CardHeader, slot: 'card-header' },
		{ Component: CardTitle, slot: 'card-title' },
		{ Component: CardDescription, slot: 'card-description' },
		{ Component: CardContent, slot: 'card-content' },
		{ Component: CardFooter, slot: 'card-footer' }
	])('renders the $slot section', ({ Component, slot }) => {
		const { container } = render(Component, { class: 'custom-class' });
		const element = container.querySelector(`[data-slot="${slot}"]`);
		expect(element).not.toBeNull();
		expect(element?.classList.contains('custom-class')).toBe(true);
	});
});
