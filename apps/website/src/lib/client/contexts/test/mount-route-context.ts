import { mount } from 'svelte';

import RouteContextFixture from './route-context-fixture.svelte';

export function mountRouteContext() {
	const target = document.createElement('div');
	document.body.appendChild(target);
	mount(RouteContextFixture, { target });
}
