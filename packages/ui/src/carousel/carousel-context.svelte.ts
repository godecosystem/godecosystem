import type {
	default as emblaCarouselSvelte,
	EmblaCarouselSvelteType
} from 'embla-carousel-svelte';
import { createContext, onDestroy } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

export type CarouselProps = {
	options?: CarouselOptions;
	plugins?: CarouselPlugins;
	setCtx?: (ctx: EmblaContext | undefined) => void;
	orientation?: 'horizontal' | 'vertical';
} & HTMLAttributes<HTMLDivElement>;

export type CarouselAPI =
	NonNullable<NonNullable<EmblaCarouselSvelteType['$$_attributes']>['on:emblaInit']> extends (
		evt: CustomEvent<infer CarouselAPI>
	) => void
		? CarouselAPI
		: never;
type EmblaCarouselConfig = NonNullable<Parameters<typeof emblaCarouselSvelte>[1]>;
export type CarouselOptions = EmblaCarouselConfig['options'];
export type CarouselPlugins = EmblaCarouselConfig['plugins'];

type ContextProps = {
	orientation: () => NonNullable<CarouselProps['orientation']>;
	options: () => CarouselOptions;
	plugins: () => CarouselPlugins;
};

export class EmblaContext {
	api: CarouselAPI | undefined = $state.raw<CarouselAPI>();
	readonly #props: ContextProps;
	ready = $derived(this.api !== undefined);
	canScrollNext = $state(false);
	canScrollPrev = $state(false);
	selectedIndex: number = $state(0);

	constructor(props: ContextProps) {
		this.#props = props;
		onDestroy(this.reset);
	}

	get orientation(): NonNullable<CarouselProps['orientation']> {
		return this.#props.orientation();
	}

	get options(): CarouselOptions {
		return this.#props.options();
	}

	get plugins(): CarouselPlugins {
		return this.#props.plugins();
	}

	onInit = (e: CustomEvent<CarouselAPI>) => {
		this.reset();
		this.api = e.detail;
		this.api.on('select', this.onSelect).on('reInit', this.onSelect).on('destroy', this.reset);
		this.onSelect();
	};

	onSelect = () => {
		if (!this.api) return;
		this.selectedIndex = this.api.selectedScrollSnap();
		this.canScrollNext = this.api.canScrollNext();
		this.canScrollPrev = this.api.canScrollPrev();
	};

	reset = () => {
		this.api
			?.off('select', this.onSelect)
			.off('reInit', this.onSelect)
			.off('destroy', this.reset);
		this.api = undefined;
		this.selectedIndex = 0;
		this.canScrollNext = false;
		this.canScrollPrev = false;
	};

	scrollNext = () => this.api?.scrollNext();
	scrollPrev = () => this.api?.scrollPrev();

	onKeydown = (event: KeyboardEvent) => {
		if (
			event.defaultPrevented ||
			event.altKey ||
			event.ctrlKey ||
			event.metaKey ||
			event.shiftKey
		)
			return;
		if (event.key === 'ArrowLeft') {
			event.preventDefault();
			this.scrollPrev();
		} else if (event.key === 'ArrowRight') {
			event.preventDefault();
			this.scrollNext();
		}
	};
}

const [getEmbla, set, hasEmbla] = createContext<EmblaContext>();

export { getEmbla, hasEmbla };

export function setEmbla(props: ContextProps) {
	const embla = new EmblaContext(props);
	return set(embla);
}
