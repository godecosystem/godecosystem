import { SITE_BASE_PATH } from '$app/env/private';

import { appConfig } from '#lib/shared/config/app/app.config.js';

const siteRoot = new URL(`${SITE_BASE_PATH}/`, appConfig.origin);

export function getAbsoluteSiteUrl(path: string): string {
	return new URL(path.replace(/^\/+/, ''), siteRoot).href;
}
