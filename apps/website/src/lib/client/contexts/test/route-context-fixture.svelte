<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';

	import type { RouteGroupInput } from '../../../shared/route-data';
	import { setRouteContext } from '../route-context.svelte';

	let groups: RouteGroupInput[] = $state([
		{
			title: 'Main',
			href: '/',
			landingRoute: { href: '/', title: 'Home', description: 'Home', icon: 'House' },
			routes: [],
			subGroups: {
				Examples: {
					title: 'Examples',
					routes: [
						{
							href: '/features/view',
							title: 'Example',
							description: 'Example',
							icon: 'Layers'
						}
					]
				}
			}
		}
	]);

	const routes = setRouteContext({ getRouteGroups: () => groups });
</script>

<div data-testid="route-context-fixture">
	<span data-testid="active-route">{routes.activeRoute?.title ?? 'none'}</span>
	<span data-testid="active-icon">{routes.activeRoute?.icon ? 'resolved' : 'missing'}</span>
	<span data-testid="nested-route">{routes.getGroup('Main.Examples')?.routes[0]?.title}</span>
	<button onclick={() => goto(resolve('/(app)/features/view'))}>Navigate to example</button>
	<button onclick={() => (groups = [])}>Clear route groups</button>
</div>
