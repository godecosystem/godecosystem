/** Resolve the current page by its SvelteKit route ID when its URL has parameters or a base path. */
export function findRoute<T>(
	routes: Record<string, T | undefined>,
	href: string,
	pathname: string,
	routeId: string | null
): T | null {
	const normalizedHref = href.length > 1 ? href.replace(/\/$/, '') : href;
	const exact = routes[normalizedHref];
	if (exact !== undefined) return exact;
	if (href !== pathname || !routeId) return null;

	const path = routeId.replace(/\/\([^/]+\)/g, '') || '/';
	return routes[path] ?? null;
}
