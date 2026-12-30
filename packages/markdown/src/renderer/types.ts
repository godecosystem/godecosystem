import type { Element } from 'hast';
import type { Component, Snippet } from 'svelte';

import type { HeadingOptions } from '../components/headings/types.js';

export type { HeadingOptions };

export type ElementComponentProps = Record<string, unknown> & { children?: Snippet };

export type MarkdownComponentProps = {
	node: Element;
	parentElement?: string;
	headingOptions?: HeadingOptions;
	children?: Snippet;
	renderers?: RendererMap;
};

export type NodeContext = Omit<MarkdownComponentProps, 'children'> & { parentNode?: Element };

export type RendererDecision =
	| { kind: 'native' | 'omit' }
	| {
			kind: 'component';
			component: Component<ElementComponentProps>;
			props?: Record<string, unknown>;
	  }
	| { kind: 'node-component'; component: Component<MarkdownComponentProps> };

export type NodeResolver = { resolve: (context: NodeContext) => RendererDecision };
export type RendererMap = Record<string, Component<ElementComponentProps> | NodeResolver>;

export function defineNodeResolver(resolve: NodeResolver['resolve']): NodeResolver {
	return { resolve };
}
