import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('./godot-export.js', () => ({
	exportUrl: (file: string) => new URL(file, 'http://localhost/godot/'),
	findScene: async (path: string) => ({ path })
}));

describe('Godot preview lifecycle', () => {
	let intersect: (entries: { target: Element; isIntersecting: boolean }[]) => void;
	let resize: () => void;
	const drawImage = vi.fn();

	beforeEach(() => {
		vi.resetModules();
		vi.stubGlobal(
			'ResizeObserver',
			class {
				constructor(callback: () => void) {
					resize = callback;
				}
				observe() {}
				unobserve() {}
			}
		);
		vi.stubGlobal(
			'IntersectionObserver',
			class {
				constructor(callback: typeof intersect) {
					intersect = callback;
				}
				observe() {}
				unobserve() {}
			}
		);
		vi.stubGlobal(
			'fetch',
			vi.fn().mockResolvedValue({ ok: true, json: async () => ({ wasm: 1, pck: 1 }) })
		);
		window.Engine = class {
			async init() {}
			async preloadFile() {}
			async start() {
				window.godecoOnReady?.();
			}
		};
		window.godecoAdd = vi.fn();
		window.godecoRemove = vi.fn();
		window.godecoPlace = vi.fn();
		window.godecoVisible = vi.fn();
		window.godecoTheme = vi.fn();
		drawImage.mockClear();
	});

	afterEach(() => {
		document.body.replaceChildren();
		delete window.Engine;
		delete window.godecoFrame;
		delete window.godecoOnReady;
		delete window.godecoOnError;
		vi.unstubAllGlobals();
	});

	function preview() {
		const element = document.createElement('canvas');
		Object.defineProperties(element, {
			clientWidth: { configurable: true, value: 400 },
			clientHeight: { configurable: true, value: 200 },
			getContext: { value: () => ({ clearRect: vi.fn(), drawImage }) }
		});
		document.body.append(element);
		return element;
	}

	it('defers startup and scenes until visible, and frees scenes on detach', async () => {
		const { godotRuntime } = await import('./godot-runtime.svelte.js');
		const element = preview();
		const detach = godotRuntime.attach(element, 'example.tscn', vi.fn());
		await Promise.resolve();
		expect(fetch).not.toHaveBeenCalled();
		expect(window.godecoAdd).not.toHaveBeenCalled();

		intersect([{ target: element, isIntersecting: true }]);
		await vi.waitFor(() => expect(godotRuntime.status).toBe('ready'));
		expect(window.godecoAdd).toHaveBeenCalledExactlyOnceWith(0, 'example.tscn');
		const offscreen = preview();
		const detachOffscreen = godotRuntime.attach(offscreen, 'offscreen.tscn', vi.fn());
		await Promise.resolve();
		expect(window.godecoAdd).toHaveBeenCalledTimes(1);
		window.godecoFrame?.();
		window.godecoFrame?.();
		const source = document.getElementById('godot-canvas');
		expect(source?.getAttribute('width')).not.toBe('1');

		intersect([{ target: element, isIntersecting: false }]);
		window.godecoFrame?.();
		expect(source?.getAttribute('width')).toBe('1');
		expect(source?.getAttribute('height')).toBe('1');
		expect(window.godecoRemove).not.toHaveBeenCalled();

		intersect([{ target: element, isIntersecting: true }]);
		expect(window.godecoAdd).toHaveBeenCalledTimes(1);
		detach();
		window.godecoFrame?.();
		expect(window.godecoRemove).toHaveBeenCalledExactlyOnceWith(0);
		expect(source?.getAttribute('width')).toBe('1');
		detachOffscreen();
	});

	it('keeps the old bitmap until a frame is rendered at the new resolution', async () => {
		const { godotRuntime } = await import('./godot-runtime.svelte.js');
		const element = preview();
		const detach = godotRuntime.attach(element, 'example.tscn', vi.fn());
		intersect([{ target: element, isIntersecting: true }]);
		await vi.waitFor(() => expect(godotRuntime.status).toBe('ready'));
		window.godecoFrame?.();
		window.godecoFrame?.();
		const oldWidth = element.width;
		drawImage.mockClear();

		Object.defineProperty(element, 'clientWidth', { value: 600 });
		resize();
		resize();
		window.godecoFrame?.();
		expect(element.width).toBe(oldWidth);
		expect(drawImage).not.toHaveBeenCalled();

		window.godecoFrame?.();
		expect(element.width).toBeGreaterThan(oldWidth);
		expect(drawImage).toHaveBeenCalledTimes(1);
		detach();
	});

	it('does not create a scene when detached during startup', async () => {
		const { godotRuntime } = await import('./godot-runtime.svelte.js');
		const element = preview();
		const detach = godotRuntime.attach(element, 'example.tscn', vi.fn());
		intersect([{ target: element, isIntersecting: true }]);
		detach();
		await vi.waitFor(() => expect(godotRuntime.status).toBe('ready'));
		expect(window.godecoAdd).not.toHaveBeenCalled();
		expect(window.godecoRemove).not.toHaveBeenCalled();
	});
});
