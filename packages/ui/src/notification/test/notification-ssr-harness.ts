import { render } from 'svelte/server';

import Fixture from './notification-ssr.test-fixture.svelte';

export function renderNotification(message: string): string {
	return render(Fixture, { props: { message } }).body;
}
