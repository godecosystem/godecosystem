import { resolve } from 'node:path';

import adapter from '@sveltejs/adapter-auto';
import staticAdapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, loadEnv, searchForWorkspaceRoot } from 'vite';

import { getBasePath } from './src/env.ts';
import { addonDocs } from './vite-plugins/addon-docs.ts';
import { routeIcons } from './vite-plugins/route-icons.ts';

export default defineConfig(({ mode }) => {
	const env = loadEnv(mode, process.cwd(), '');
	const base = getBasePath(env.SITE_BASE_PATH);
	return {
		resolve: {
			alias: {
				$css: resolve(process.cwd(), 'src/app.css')
			}
		},
		server: {
			fs: {
				allow: [resolve(searchForWorkspaceRoot(process.cwd()), 'packages/fonts')]
			}
		},
		plugins: [
			addonDocs(env.GODECO_MODULES, env.GITHUB_TOKEN),
			tailwindcss(),
			routeIcons({
				filePaths: [
					'src/lib/server/config/routes/routes.config.ts',
					'src/lib/server/config/routes/docs.config.ts'
				]
			}),
			sveltekit({
				preprocess: vitePreprocess(),
				adapter:
					env.GITHUB_PAGES === 'true'
						? staticAdapter({ fallback: '404.html' })
						: adapter(),
				prerender: {
					entries: ['*', '/doc-search.json'],
					handleUnseenRoutes: ({ routes }) => {
						const unexpected = routes.filter(
							(route) =>
								route !== '/(app)/docs/[...slug]' &&
								route !== '/(app)/docs/[...slug].md'
						);
						if (unexpected.length)
							throw new Error(`Routes not prerendered: ${unexpected.join(', ')}`);
						console.warn('No addon documentation routes to prerender.');
					}
				},
				paths: { base }
			})
		]
	};
});
