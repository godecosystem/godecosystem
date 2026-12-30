import { defineEnvVars } from '@sveltejs/kit/env';

export function getBasePath(value: string | undefined): '' | `/${string}` {
	if (!value) return '';
	if (!value.startsWith('/') || value.endsWith('/')) {
		throw new Error('SITE_BASE_PATH must start with "/" and must not end with "/".');
	}

	return `/${value.slice(1)}`;
}

export const variables = defineEnvVars({
	SITE_BASE_PATH: {
		static: true,
		schema: getBasePath,
		description: 'Base path used when building and deploying the site.'
	}
});
