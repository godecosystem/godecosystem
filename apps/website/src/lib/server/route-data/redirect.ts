export function getSafeRedirectTo(redirectTo: string) {
	const isSafe = redirectTo.startsWith('/') && !redirectTo.startsWith('//');
	return isSafe ? redirectTo : '/';
}

export function handleLoginRedirect(url: URL, loginPath = '/login') {
	const redirectTo = url.pathname + url.search;
	return `${loginPath}?redirectTo=${encodeURIComponent(redirectTo)}`;
}
