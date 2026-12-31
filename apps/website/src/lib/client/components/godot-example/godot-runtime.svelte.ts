import * as v from 'valibot';

import { exportUrl, findScene } from './godot-export.js';
import { layoutPreviews } from './godot-layout.js';

type Engine = {
	init(basePath: string): Promise<void>;
	preloadFile(file: string, path: string): Promise<void>;
	start(config: object): Promise<void>;
};

declare global {
	interface Window {
		Engine?: new (config: object) => Engine;
		// Called by the host project (apps/godot/host/host.gd).
		godecoOnReady?: () => void;
		godecoFrame?: () => void;
		godecoOnError?: (id: number, message: string) => void;
		// Provided by the host project.
		godecoAdd(id: number, path: string): void;
		godecoRemove(id: number): void;
		godecoPlace(
			id: number,
			cssWidth: number,
			cssHeight: number,
			y: number,
			width: number,
			height: number
		): void;
		godecoVisible(id: number, visible: boolean): void;
		godecoPointer(
			id: number,
			type: 'move' | 'down' | 'up',
			x: number,
			y: number,
			button: number,
			mask: number,
			factor: number,
			doubleClick: boolean
		): void;
		godecoHover(id: number, entered: boolean): void;
		godecoFocus(id: number, fromKeyboard: boolean): void;
		godecoBlur(id: number): void;
		godecoTheme(dark: boolean): void;
	}
}

type Preview = {
	id: number;
	element: HTMLCanvasElement;
	path?: string;
	/** Whether the host has a viewport for this preview. */
	added: boolean;
	visible: boolean;
	slot?: { y: number; width: number; height: number };
	onError: (message: string) => void;
};

const configSchema = v.object({ wasm: v.number(), pck: v.number() });

// DOM buttons (left, middle, right) to Godot's MouseButton.
const mouseButtons = [1, 3, 2];
const WHEEL_UP = 4;
const WHEEL_DOWN = 5;

function loadScript(src: string) {
	return new Promise<void>((resolve, reject) => {
		const script = document.createElement('script');
		script.src = src;
		script.onload = () => resolve();
		script.onerror = () => {
			script.remove();
			reject(new Error('Preview unavailable'));
		};
		document.head.append(script);
	});
}

/**
 * One Godot engine for the whole tab. It draws every preview into a hidden canvas, and each
 * preview's canvas is a copy of its part.
 */
class GodotRuntime {
	status = $state<'loading' | 'ready' | 'error'>('loading');
	progress = $state(0);
	error = $state('');

	#previews = new Map<HTMLCanvasElement, Preview>();
	#nextId = 0;
	#canvas: HTMLCanvasElement | undefined;
	#boot: Promise<void> | undefined;
	#ready = false;
	#dark = true;
	#resize: ResizeObserver | undefined;
	#intersection: IntersectionObserver | undefined;
	#layoutPending = false;

	/** Shows a scene in a preview canvas. Returns the function that removes it again. */
	attach(element: HTMLCanvasElement, scene: string, onError: (message: string) => void) {
		const preview: Preview = {
			id: this.#nextId++,
			element,
			added: false,
			visible: false,
			onError
		};
		const listeners = new AbortController();
		this.#previews.set(element, preview);
		this.#listen(preview, listeners.signal);
		this.#observe(element);

		findScene(scene).then(
			({ path }) => {
				preview.path = path;
				this.#add(preview);
			},
			(error: unknown) => {
				if (this.#previews.get(element) === preview)
					onError(error instanceof Error ? error.message : String(error));
			}
		);

		return () => {
			listeners.abort();
			this.#resize?.unobserve(element);
			this.#intersection?.unobserve(element);
			this.#previews.delete(element);
			if (preview.added) {
				window.godecoRemove(preview.id);
				this.#layoutPending = true;
			}
		};
	}

	/** Switches every preview between the Godot editor's dark and light themes. */
	setDark(dark: boolean) {
		this.#dark = dark;
		if (this.#ready) window.godecoTheme(dark);
	}

	#observe(element: HTMLCanvasElement) {
		this.#resize ??= new ResizeObserver(() => (this.#layoutPending = true));
		this.#intersection ??= new IntersectionObserver(
			(entries) => {
				for (const { target, isIntersecting } of entries) {
					const preview = this.#previews.get(target as HTMLCanvasElement);
					if (!preview) continue;
					preview.visible = isIntersecting;
					if (isIntersecting) {
						this.#start();
						this.#add(preview);
					}
					if (preview.added) window.godecoVisible(preview.id, isIntersecting);
					this.#layoutPending = true;
				}
			},
			// Draw just before a preview scrolls in, so it never appears blank.
			{ rootMargin: '200px' }
		);
		this.#resize.observe(element);
		this.#intersection.observe(element);
	}

	#add(preview: Preview) {
		if (
			!this.#ready ||
			!preview.visible ||
			preview.added ||
			!preview.path ||
			this.#previews.get(preview.element) !== preview
		)
			return;
		preview.added = true;
		window.godecoAdd(preview.id, preview.path);
		window.godecoVisible(preview.id, preview.visible);
		this.#layoutPending = true;
	}

	#layout() {
		const canvas = this.#canvas;
		if (!canvas) return;
		const previews = [...this.#previews.values()].filter(
			(preview) => preview.added && preview.visible
		);

		const sizes = previews.map(({ element }) => ({
			width: element.clientWidth,
			height: element.clientHeight
		}));
		const layout = layoutPreviews(sizes, window.devicePixelRatio);
		// Assigning a canvas size clears it, even when the size is the same.
		if (canvas.width !== layout.width || canvas.height !== layout.height) {
			canvas.width = layout.width;
			canvas.height = layout.height;
			canvas.style.width = `${layout.width / window.devicePixelRatio}px`;
			canvas.style.height = `${layout.height / window.devicePixelRatio}px`;
		}
		previews.forEach((preview, index) => {
			const slot = layout.slots[index];
			const { width, height } = sizes[index];
			preview.slot = slot;
			window.godecoPlace(preview.id, width, height, slot.y, slot.width, slot.height);
		});
	}

	#draw() {
		const source = this.#canvas;
		if (!source) return;
		if (this.#layoutPending) {
			this.#layoutPending = false;
			this.#layout();
			// Keep the last preview image until Godot has rendered the new sizes and slots.
			return;
		}
		for (const { element, slot, visible } of this.#previews.values()) {
			const context = slot && visible ? element.getContext('2d') : null;
			if (!slot || !context) continue;
			const { y, width, height } = slot;
			if (element.width !== width) element.width = width;
			if (element.height !== height) element.height = height;
			context.clearRect(0, 0, width, height);
			context.drawImage(source, 0, y, width, height, 0, 0, width, height);
		}
	}

	#listen(preview: Preview, signal: AbortSignal) {
		const { element, id } = preview;
		let lastDown = { time: 0, x: 0, y: 0, button: -1 };
		let pointerFocus = false;

		const send = (
			type: 'move' | 'down' | 'up',
			event: MouseEvent,
			button = 0,
			factor = 1,
			doubleClick = false
		) => {
			if (!preview.added) return;
			// The DOM and Godot use the same bits for the left, right and middle buttons.
			window.godecoPointer(
				id,
				type,
				event.offsetX,
				event.offsetY,
				button,
				event.buttons & 7,
				factor,
				doubleClick
			);
		};
		const hover = (entered: boolean) => {
			if (preview.added) window.godecoHover(id, entered);
		};
		const options = { signal };

		element.addEventListener('pointerenter', () => hover(true), options);
		element.addEventListener(
			'pointerleave',
			(event) => {
				// A finger "leaves" as soon as it lifts, which would close a tapped tooltip.
				if (event.pointerType !== 'touch') hover(false);
			},
			options
		);
		element.addEventListener(
			'pointermove',
			(event) => {
				send('move', event);
				element.style.cursor = this.#canvas?.style.cursor ?? '';
			},
			options
		);
		element.addEventListener(
			'pointerdown',
			(event) => {
				const button = mouseButtons[event.button];
				if (button === undefined) return;
				pointerFocus = true;
				element.focus({ preventScroll: true });
				pointerFocus = false;
				element.setPointerCapture(event.pointerId);
				const doubleClick =
					button === lastDown.button &&
					event.timeStamp - lastDown.time < 400 &&
					Math.hypot(event.offsetX - lastDown.x, event.offsetY - lastDown.y) < 5;
				lastDown = {
					time: doubleClick ? 0 : event.timeStamp,
					x: event.offsetX,
					y: event.offsetY,
					button
				};
				hover(true);
				send('move', event);
				send('down', event, button, 1, doubleClick);
			},
			options
		);
		element.addEventListener(
			'pointerup',
			(event) => {
				const button = mouseButtons[event.button];
				if (button !== undefined) send('up', event, button);
			},
			options
		);
		element.addEventListener(
			'pointercancel',
			() => {
				// The browser took the gesture to scroll. Release outside the example.
				if (preview.added) window.godecoPointer(id, 'up', -1, -1, 1, 0, 1, false);
				hover(false);
			},
			options
		);
		element.addEventListener('contextmenu', (event) => event.preventDefault(), options);
		element.addEventListener(
			'wheel',
			(event) => {
				// The page keeps the wheel until the visitor clicks into the example.
				if (document.activeElement !== element) return;
				event.preventDefault();
				const button = event.deltaY < 0 ? WHEEL_UP : WHEEL_DOWN;
				const factor = Math.min(Math.abs(event.deltaY) / 100, 1);
				send('down', event, button, factor);
				send('up', event, button, factor);
			},
			{ signal, passive: false }
		);
		element.addEventListener(
			'focus',
			() => {
				if (preview.added) window.godecoFocus(id, !pointerFocus);
			},
			options
		);
		element.addEventListener(
			'blur',
			() => {
				hover(false);
				if (preview.added) window.godecoBlur(id);
			},
			options
		);
		for (const type of ['keydown', 'keyup'] as const) {
			element.addEventListener(
				type,
				(event) => {
					// Browser shortcuts keep working.
					if (!event.ctrlKey && !event.metaKey) event.preventDefault();
					this.#canvas?.dispatchEvent(new KeyboardEvent(type, event));
					// Escape is the way out for keyboard users.
					if (type === 'keyup' && event.key === 'Escape') element.blur();
				},
				options
			);
		}
	}

	#start() {
		if (this.#boot) return;
		this.status = 'loading';
		this.progress = 0;
		this.error = '';
		this.#boot = this.#load().catch((error: unknown) => {
			this.status = 'error';
			this.error = error instanceof Error ? error.message : String(error);
			this.#boot = undefined;
			this.#canvas?.parentElement?.remove();
			this.#canvas = undefined;
		});
	}

	async #load() {
		const response = await fetch(exportUrl('config.json'));
		if (!response.ok) throw new Error('Preview unavailable');
		const sizes = v.parse(configSchema, await response.json());
		if (!window.Engine) await loadScript(exportUrl('index.js').href);
		if (!window.Engine) throw new Error('Preview unavailable');

		const base = exportUrl('index').href;
		const canvas = document.createElement('canvas');
		// Godot looks its canvas up by id.
		canvas.id = 'godot-canvas';
		canvas.width = canvas.height = 1;
		canvas.tabIndex = -1;
		canvas.setAttribute('aria-hidden', 'true');
		// Off screen but still laid out, because Godot stops drawing a hidden canvas.
		canvas.style.cssText = 'position: fixed; left: -100000px; top: 0; width: 1px; height: 1px';
		// Godot focuses its canvas, and a text input it adds beside it, which would blur the
		// preview being typed in. Nothing inside an inert element can take focus.
		const host = document.createElement('div');
		host.inert = true;
		host.append(canvas);
		document.body.append(host);
		this.#canvas = canvas;

		const ready = new Promise<void>((resolve) => (window.godecoOnReady = resolve));
		window.godecoFrame = () => this.#draw();
		window.godecoOnError = (id, message) => {
			for (const preview of this.#previews.values()) {
				if (preview.id === id) preview.onError(message);
			}
		};

		const engine = new window.Engine({
			fileSizes: { [`${base}.wasm`]: sizes.wasm, [`${base}.pck`]: sizes.pck },
			onProgress: (current: number, total: number) => {
				if (total > 0) this.progress = Math.min(current / total, 1);
			}
		});
		await Promise.all([engine.init(base), engine.preloadFile(`${base}.pck`, 'index.pck')]);
		// Godot renames the tab after the project.
		const title = document.title;
		await engine.start({
			canvas,
			executable: base,
			args: ['--main-pack', 'index.pck'],
			canvasResizePolicy: 0,
			focusCanvas: false
		});
		await ready;
		document.title = title;

		this.#ready = true;
		this.status = 'ready';
		window.godecoTheme(this.#dark);
		for (const preview of this.#previews.values()) this.#add(preview);
	}
}

export const godotRuntime = new GodotRuntime();
