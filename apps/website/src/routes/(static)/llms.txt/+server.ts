import { getAbsoluteSiteUrl } from '#lib/server/config/site-url.ts';
import { getSeoRouteGroups } from '#lib/server/route-data/seo.ts';
import { appConfig } from '#lib/shared/config/app/app.config.ts';
import type { RouteGroupInput } from '#lib/shared/route-data/index.ts';

import type { RequestHandler } from './$types';

export const prerender = true;

export const GET = (() => {
	const groups = getSeoRouteGroups();
	const body = `# ${appConfig.name}
> ${appConfig.description}

${groups
	.map((group) => formatGroup(group))
	.filter(Boolean)
	.join('\n')}
`;

	return new Response(body, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'public, max-age=3600'
		}
	});
}) satisfies RequestHandler;

function formatGroup(group: RouteGroupInput): string {
	const landingRoute = group.landingRoute;
	const groupRoutes =
		landingRoute && !group.routes.some((route) => route.href === landingRoute.href)
			? [landingRoute, ...group.routes]
			: group.routes;
	const routes = groupRoutes.map(
		(route) => `- [${route.title}](${getAbsoluteSiteUrl(route.href)}): ${route.description}`
	);
	const subGroups = Object.values(group.subGroups ?? {})
		.map((subGroup) => formatGroup(subGroup))
		.filter(Boolean);
	const contents = [...routes, ...subGroups].join('\n');

	return contents ? `## ${group.title}\n${contents}` : '';
}
