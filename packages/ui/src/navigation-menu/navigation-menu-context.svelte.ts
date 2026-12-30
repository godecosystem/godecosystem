import { createContext } from 'svelte';

export type NavigationMenuSide = 'top' | 'right' | 'bottom' | 'left';
export type NavigationMenuAlign = 'start' | 'center' | 'end';
export type NavigationMenuAnchor = 'trigger' | 'list';

export type NavigationMenuPositionProps = {
	/**
	 * Element the popup is positioned against. `trigger` follows the active trigger; `list` keeps
	 * the popup fixed relative to the whole trigger list so only the arrow moves between triggers.
	 */
	anchor?: NavigationMenuAnchor;
	/** Side of the anchor the popup is placed on. */
	side?: NavigationMenuSide;
	/** Distance in px between the anchor and the popup edge. */
	sideOffset?: number;
	/** Alignment of the popup relative to the anchor. */
	align?: NavigationMenuAlign;
	/** Additional px offset along the alignment axis. */
	alignOffset?: number;
	/** Minimum px distance kept between the popup and the window edges. */
	collisionPadding?: number;
	/** Minimum px distance kept between the arrow and the popup corners. */
	arrowPadding?: number;
	/** Whether to render an arrow pointing at the active trigger. */
	showArrow?: boolean;
	/** Extra classes for the arrow element. */
	arrowClasses?: string;
};

export type NavigationMenuContext = {
	readonly root: HTMLElement | null;
	readonly value: string;
};

const [getContext, setContext, hasContext] = createContext<NavigationMenuContext>();

export const setNavigationMenuContext = setContext;

export function getNavigationMenuContext(): NavigationMenuContext | undefined {
	return hasContext() ? getContext() : undefined;
}
