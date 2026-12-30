import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';

import Fixture from './marker.test-fixture.svelte';

describe('Marker', () => {
	it('composes a labeled divider and forwards consumer attributes and classes', () => {
		render(Fixture);
		const marker = screen.getByLabelText('Alternative actions');
		const content = screen.getByText('Or continue with');
		expect(marker.contains(content)).toBe(true);
		expect(marker.classList.contains('custom-marker')).toBe(true);
		expect(content.classList.contains('custom-content')).toBe(true);
	});
});
