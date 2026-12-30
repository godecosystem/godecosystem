import { createContext } from 'svelte';
import type { Attachment } from 'svelte/attachments';

class HeaderContext {
	#headerHeight: number = $state(0);

	get headerHeight() {
		return this.#headerHeight;
	}

	public readonly attachHeaderElement: Attachment<HTMLElement> = (element) => {
		const ro = new ResizeObserver((entries) => {
			for (const entry of entries) {
				// Safely extract height factoring in borders/padding
				this.#headerHeight = entry.borderBoxSize
					? entry.borderBoxSize[0].blockSize
					: element.offsetHeight;
			}
		});

		ro.observe(element);

		return () => {
			ro.disconnect();
			this.#headerHeight = 0; // Reset safely if header is removed/hidden
		};
	};
}

const [getHeaderContext, set] = createContext<HeaderContext>();

export { getHeaderContext };

export function setHeaderContext() {
	return set(new HeaderContext());
}
