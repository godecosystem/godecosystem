import { expect, type Page, test } from 'playwright/test';

async function defaultBottomInset(page: Page): Promise<number> {
	return page.evaluate(
		() =>
			new Promise<number>((resolve, reject) => {
				const observer = new IntersectionObserver(
					([entry]) => {
						observer.disconnect();
						if (entry.rootBounds) resolve(innerHeight - entry.rootBounds.bottom);
						else reject(new Error('IntersectionObserver root bounds are unavailable.'));
					},
					{ rootMargin: '-15% 0px -15% 0px' }
				);
				observer.observe(document.documentElement);
			})
	);
}

test('shares observers between views with matching settings', async ({ page }) => {
	await page.addInitScript(() => {
		const NativeObserver = window.IntersectionObserver;
		window.IntersectionObserver = class extends NativeObserver {
			readonly #testId: string;

			constructor(
				callback: IntersectionObserverCallback,
				options?: IntersectionObserverInit
			) {
				super(callback, options);
				const root = document.documentElement;
				root.dataset.viewObserverCount = String(
					Number(root.dataset.viewObserverCount ?? 0) + 1
				);
				this.#testId = root.dataset.viewObserverCount;
			}

			observe(target: Element): void {
				target.setAttribute('data-test-observer', this.#testId);
				super.observe(target);
			}
		};
	});
	await page.goto('/features/view');
	const initial = page.locator('[data-view-example="hero"]');
	const scroll = page.locator('[data-view-example="repeat"]');
	const margin = page.locator('[data-view-example="once"]');
	await expect(initial).toHaveAttribute('data-test-observer', /\d+/);
	await expect(scroll).toHaveAttribute('data-test-observer', /\d+/);
	await expect(margin).toHaveAttribute('data-test-observer', /\d+/);
	const firstId = await initial.getAttribute('data-test-observer');
	expect(await scroll.getAttribute('data-test-observer')).toBe(firstId);
	expect(await margin.getAttribute('data-test-observer')).toBe(firstId);
});

test('renders the before-state on the server and transitions through view', async ({ page }) => {
	await page.setViewportSize({ width: 1400, height: 900 });
	await page.addInitScript(() => {
		function recordFirstVisibleFrame() {
			const target = document.querySelector('[data-view-example="hero"]');
			if (target && getComputedStyle(target).visibility === 'visible') {
				target.setAttribute('data-first-visible-opacity', getComputedStyle(target).opacity);
			} else {
				requestAnimationFrame(recordFirstVisibleFrame);
			}
		}
		requestAnimationFrame(recordFirstVisibleFrame);
		document.addEventListener('transitionrun', (event) => {
			if (event.propertyName === 'opacity' && event.target instanceof Element) {
				event.target.setAttribute('data-opacity-transition', '');
			}
		});
	});
	const response = await page.goto('/features/view');
	expect(response).not.toBeNull();
	expect(await response?.text()).toContain('data-view-state="before"');

	const initial = page.locator('[data-view-example="hero"]');
	await expect(initial).not.toHaveAttribute('data-view-state', /.+/);
	await expect(initial).toHaveAttribute('data-opacity-transition', '');
	const firstVisibleOpacity = await initial.getAttribute('data-first-visible-opacity');
	expect(firstVisibleOpacity).not.toBeNull();
	expect(Number(firstVisibleOpacity)).toBeLessThan(0.2);

	const target = page.locator('[data-view-example="exit"]');
	await target.evaluate((node) => {
		if (node instanceof HTMLElement) node.style.translate = 'none';
	});
	await expect(target).toHaveAttribute('data-view-state', 'before');
	await expect(target).toHaveCSS('opacity', '0');
	const position = await target.evaluate((node) => {
		const rect = node.getBoundingClientRect();
		return { top: rect.top + window.scrollY, height: rect.height };
	});
	const inset = await defaultBottomInset(page);
	await page.evaluate(
		({ top, height, inset }) => window.scrollTo(0, top - innerHeight + inset + height * 0.25),
		{ ...position, inset }
	);
	await expect(target).toHaveAttribute('data-view-state', 'before');
	await page.evaluate(
		({ top, height, inset }) => window.scrollTo(0, top - innerHeight + inset + height * 0.75),
		{ ...position, inset }
	);
	await expect(target).not.toHaveAttribute('data-view-state', /.+/);
	await expect(target).toHaveCSS('opacity', '1');
	await page.evaluate(() => {
		const spacer = document.createElement('div');
		spacer.style.height = '100vh';
		document.body.append(spacer);
	});
	await page.evaluate(() => window.scrollBy(0, window.innerHeight));
	await expect(target).toHaveAttribute('data-view-state', 'after');
	await expect(target).toHaveCSS('opacity', '0');
});

test('renders the View child normally without JavaScript', async ({ browser }) => {
	const context = await browser.newContext({ javaScriptEnabled: false });
	try {
		const page = await context.newPage();
		await page.goto('/features/view');
		const target = page.locator('[data-view-example="repeat"]');
		await expect(target).toHaveAttribute('data-view-state', 'before');
		await expect(target).toHaveCSS('display', 'flex');
		await expect(target).toHaveCSS('opacity', '1');
	} finally {
		await context.close();
	}
});

test('uses a half-visible threshold and native percentage margins', async ({ page }) => {
	await page.setViewportSize({ width: 1200, height: 800 });
	await page.addInitScript(() => {
		const NativeObserver = window.IntersectionObserver;
		window.IntersectionObserver = class extends NativeObserver {
			readonly #margin: string;
			readonly #threshold: string;

			constructor(
				callback: IntersectionObserverCallback,
				options?: IntersectionObserverInit
			) {
				super(callback, options);
				this.#margin = this.rootMargin;
				this.#threshold = this.thresholds.join(',');
			}

			observe(target: Element): void {
				target.setAttribute('data-test-margin', this.#margin);
				target.setAttribute('data-test-threshold', this.#threshold);
				super.observe(target);
			}
		};
	});
	await page.goto('/features/view');
	const target = page.locator('[data-view-example="repeat"]');
	await target.evaluate((node) => {
		if (node instanceof HTMLElement) node.style.translate = 'none';
	});
	await expect(target).toHaveAttribute('data-test-margin', '-15% 0px -15% 0px');
	await expect(target).toHaveAttribute('data-test-threshold', '0.5');
	const margin = await target.getAttribute('data-test-margin');
	const threshold = await target.getAttribute('data-test-threshold');
	if (!margin || !threshold) throw new Error('View settings were not observed.');
	await expect(
		page.getByText('viewport inset', { exact: true }).locator('..').locator('p').first()
	).toHaveText(margin.split(' ')[0].replace('-', ''));
	await expect(
		page.getByText('visible to trigger', { exact: true }).locator('..').locator('p').first()
	).toHaveText(`${Number(threshold) * 100}%`);
	await page.setViewportSize({ width: 1200, height: 600 });
	await expect(target).toHaveAttribute('data-test-margin', '-15% 0px -15% 0px');
	await page.setViewportSize({ width: 900, height: 800 });
	await expect(target).toHaveAttribute('data-test-margin', '-15% 0px -15% 0px');
	const position = await target.evaluate((node) => {
		const rect = node.getBoundingClientRect();
		return { top: rect.top + window.scrollY, height: rect.height };
	});
	const inset = await defaultBottomInset(page);
	await page.evaluate(
		({ top, height, inset }) => window.scrollTo(0, top - innerHeight + inset + height * 0.25),
		{ ...position, inset }
	);
	await expect(target).toHaveAttribute('data-view-state', 'before');
	await page.evaluate(
		({ top, height, inset }) => window.scrollTo(0, top - innerHeight + inset + height * 0.75),
		{ ...position, inset }
	);
	await expect(target).not.toHaveAttribute('data-view-state', /.+/);
});

test('reveals pending content if hydration fails', async ({ page }) => {
	await page.route('**/*', async (route) => {
		if (route.request().resourceType() === 'script') await route.abort();
		else await route.continue();
	});
	await page.goto('/features/view');
	const target = page.locator('[data-view-example="exit"]');
	await expect(page.locator('[data-view-example="hero"]')).toHaveCSS('visibility', 'hidden');
	await expect(target).toHaveCSS('visibility', 'hidden');
	await expect(target).toHaveAttribute('data-view-failed', '', { timeout: 8000 });
	await expect(target).toHaveCSS('visibility', 'visible');
	await expect(target).toHaveCSS('opacity', '1');
});

test('does not hide content again if hydration arrives after the watchdog', async ({ page }) => {
	let resumeScripts: (() => void) | undefined;
	const scriptsReady = new Promise<void>((resolve) => {
		resumeScripts = resolve;
	});
	await page.route('**/*', async (route) => {
		if (route.request().resourceType() === 'script') await scriptsReady;
		await route.continue();
	});
	try {
		await page.goto('/features/view', { waitUntil: 'commit' });
		const target = page.locator('[data-view-example="exit"]');
		await expect(target).toHaveCSS('visibility', 'hidden');
		await expect(target).toHaveAttribute('data-view-failed', '', { timeout: 8000 });
		await expect(target).toHaveCSS('visibility', 'visible');
		resumeScripts?.();
		await expect(target).not.toHaveAttribute('data-view-pending', /.+/);
		await expect(target).toHaveCSS('opacity', '1');
		await target.scrollIntoViewIfNeeded();
		await expect(target).toHaveCSS('opacity', '1');
	} finally {
		resumeScripts?.();
	}
});

test('keeps View content visible with reduced motion and keyboard focus', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/features/view');
	const target = page.locator('[data-view-example="repeat"]');
	await expect(target).toHaveAttribute('data-view-state', 'before');
	await expect(target).toHaveCSS('opacity', '1');
	await page.emulateMedia({ reducedMotion: 'no-preference' });
	await expect(target).toHaveCSS('opacity', '0');
	await target.evaluate((node) => {
		if (node instanceof HTMLElement) {
			node.tabIndex = 0;
			node.focus({ preventScroll: true });
		}
	});
	await expect(target).toHaveCSS('opacity', '1');
	await target.evaluate((node) => {
		if (node instanceof HTMLElement) node.blur();
	});
	await expect(target).toHaveCSS('opacity', '0');
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await expect(target).toHaveCSS('opacity', '1');
});
