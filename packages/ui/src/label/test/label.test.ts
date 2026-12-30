import { render, screen } from '@testing-library/svelte';
import { expect, it } from 'vitest';

import Fixture from './label.test-fixture.svelte';

it('associates the label with its control', () => {
	render(Fixture);
	expect(screen.getByLabelText('Name').tagName).toBe('INPUT');
});
