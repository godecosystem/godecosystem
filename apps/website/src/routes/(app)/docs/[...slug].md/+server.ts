import { getDocSlugs, getDocSource } from '#lib/server/addon-docs/index.js';

import type { EntryGenerator, RequestHandler } from './$types';

export const prerender = true;
export const entries: EntryGenerator = getDocSlugs;

export const GET: RequestHandler = ({ params }) =>
	new Response(getDocSource(params.slug), {
		headers: { 'Content-Type': 'text/markdown; charset=utf-8' }
	});
