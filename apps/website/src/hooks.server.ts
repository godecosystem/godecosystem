import { dev } from '$app/env';
import { SITE_BASE_PATH } from '$app/env/private';
import { error, type RequestEvent } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit/hooks';

import { routeDefinitions } from '#lib/server/config/routes/routes.config.ts';
import { canAccessRoute } from '#lib/server/route-data/index.ts';

const base = SITE_BASE_PATH;

async function force404(event: RequestEvent): Promise<Response> {
	if (event.isDataRequest) error(404, 'Not found');

	const response = await event.fetch(`${base}/404`);
	return new Response(response.body, { status: 404, headers: response.headers });
}

function isConfiguredRoute(path: string): path is keyof typeof routeDefinitions {
	return Object.hasOwn(routeDefinitions, path);
}

export const handle: Handle = async ({ event, resolve }) => {
	const requestPath = event.url.pathname;
	const pathWithoutBase =
		base && (requestPath === base || requestPath.startsWith(`${base}/`))
			? requestPath.slice(base.length)
			: requestPath;
	const pathname = pathWithoutBase.replace(/__data\.json$/, '').replace(/\/$/, '') || '/';
	const routeId = event.route.id?.replace(/\/\([^/]+\)/g, '');
	const routePath = isConfiguredRoute(pathname)
		? pathname
		: routeId && isConfiguredRoute(routeId)
			? routeId
			: undefined;
	const route = routePath ? routeDefinitions[routePath] : undefined;

	if (route) {
		const user = event.locals.user;
		const accessRule =
			'accessRule' in route &&
			typeof route.accessRule === 'string' &&
			(route.accessRule === 'any' || route.accessRule === 'all')
				? route.accessRule
				: undefined;
		const hasAccess = canAccessRoute(
			route.access,
			{
				isLoggedIn: !!user,
				effectiveRoles: user?.roles ?? []
			},
			accessRule
		);

		if ((!dev && 'devOnly' in route && route.devOnly) || !hasAccess) {
			return force404(event);
		}
	}

	return resolve(event);
};
