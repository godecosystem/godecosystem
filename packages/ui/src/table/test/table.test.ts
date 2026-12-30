import { render, screen, within } from '@testing-library/svelte';
import { expect, it } from 'vitest';

import Fixture from './table.test-fixture.svelte';

it('renders accessible table sections and cells', () => {
	render(Fixture);
	const table = screen.getByRole('table', { name: 'Skills' });
	expect(within(table).getByRole('columnheader', { name: 'Name' })).not.toBeNull();
	expect(within(table).getByRole('cell', { name: 'TypeScript' })).not.toBeNull();
});
