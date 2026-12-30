import { cleanup } from '@testing-library/svelte';
import { afterEach, vi } from 'vitest';

vi.stubGlobal(
	'ResizeObserver',
	class {
		observe() {}
		unobserve() {}
		disconnect() {}
	}
);

afterEach(cleanup);
