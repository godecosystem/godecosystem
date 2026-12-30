import type { Component } from 'svelte';

import { isSafeUrl } from './url.js';

type PropRule =
	| { type?: 'string'; enum?: readonly string[]; required?: boolean }
	| { type: 'number'; required?: boolean }
	| { type: 'boolean'; required?: boolean };

export type MarkdownComponentDefinition = {
	component: Component<never>;
	props?: Record<string, PropRule>;
};

export type MarkdownComponents = Record<string, Record<string, MarkdownComponentDefinition>>;

type PropRuleFor<T> = [NonNullable<T>] extends [string]
	? string extends NonNullable<T>
		? { type?: 'string'; enum?: readonly string[]; required?: boolean }
		: { type?: 'string'; enum: readonly NonNullable<T>[]; required?: boolean }
	: [NonNullable<T>] extends [number]
		? { type: 'number'; required?: boolean }
		: [NonNullable<T>] extends [boolean]
			? { type: 'boolean'; required?: boolean }
			: never;

type AllowedProp<K> = K extends string
	? K extends
			| `on${string}`
			| 'children'
			| 'ref'
			| 'innerHTML'
			| 'outerHTML'
			| '__proto__'
			| 'prototype'
			| 'constructor'
		? never
		: K
	: never;

type ComponentRules<Props> = {
	[K in keyof Props as AllowedProp<K>]?: PropRuleFor<Props[K]>;
} & {
	[
		K in keyof Props as K extends AllowedProp<K>
			? Record<never, never> extends Pick<Props, K>
				? never
				: K
			: never
	]-?: PropRuleFor<Props[K]> & { required: true };
};

type CheckDefinition<D> = D extends { component: Component<infer Props> }
	? D &
			(Record<never, never> extends ComponentRules<Props>
				? { props?: ComponentRules<Props> }
				: { props: ComponentRules<Props> }) &
			(D extends { props: infer Rules }
				? {
						props: Rules &
							Record<Exclude<keyof Rules, keyof ComponentRules<Props>>, never>;
					}
				: unknown)
	: never;

type CheckComponents<T extends MarkdownComponents> = {
	[Source in keyof T]: {
		[Name in keyof T[Source]]: CheckDefinition<T[Source][Name]>;
	};
};

function forbiddenProp(name: string): boolean {
	return (
		/^on/i.test(name) ||
		[
			'children',
			'ref',
			'innerHTML',
			'outerHTML',
			'__proto__',
			'prototype',
			'constructor'
		].includes(name)
	);
}

export function defineMarkdownComponents<const T extends MarkdownComponents>(
	components: T & CheckComponents<T>
): T {
	for (const exports of Object.values(components)) {
		for (const definition of Object.values(exports)) {
			for (const name of Object.keys(definition.props ?? {})) {
				if (forbiddenProp(name))
					throw new TypeError(`Unsupported Markdown component prop: ${name}`);
			}
		}
	}
	return components;
}

export type ComponentReference = {
	source: string;
	name: string;
	props: Record<string, string | number | boolean>;
};

export function getComponent(
	components: MarkdownComponents | undefined,
	source: string,
	name: string
): MarkdownComponentDefinition | undefined {
	if (!components || !Object.hasOwn(components, source)) return undefined;
	const exports = components[source];
	return exports && Object.hasOwn(exports, name) ? exports[name] : undefined;
}

export function validateComponentProps(
	definition: MarkdownComponentDefinition,
	value: unknown
): value is ComponentReference['props'] {
	if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
	const rules = definition.props ?? {};
	for (const [name, prop] of Object.entries(value)) {
		if (!Object.hasOwn(rules, name) || forbiddenProp(name)) return false;
		const rule = rules[name];
		if (!rule) return false;
		if (rule.type === 'number') {
			if (typeof prop !== 'number' || !Number.isFinite(prop)) return false;
		} else if (rule.type === 'boolean') {
			if (typeof prop !== 'boolean') return false;
		} else if (
			typeof prop !== 'string' ||
			(rule.enum && !rule.enum.includes(prop)) ||
			((name === 'href' || name === 'src') && !isSafeUrl(prop, name === 'src'))
		)
			return false;
	}
	return Object.entries(rules).every(
		([name, rule]) => !rule.required || Object.hasOwn(value, name)
	);
}

export function readComponentReference(
	value: unknown,
	components: MarkdownComponents | undefined
): { definition: MarkdownComponentDefinition; reference: ComponentReference } | undefined {
	if (typeof value !== 'string') return undefined;
	let parsed: unknown;
	try {
		parsed = JSON.parse(value);
	} catch (error) {
		if (error instanceof SyntaxError) return undefined;
		throw error;
	}
	if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return undefined;
	if (
		!('source' in parsed) ||
		typeof parsed.source !== 'string' ||
		!('name' in parsed) ||
		typeof parsed.name !== 'string' ||
		!('props' in parsed) ||
		Object.keys(parsed).length !== 3
	)
		return undefined;
	const definition = getComponent(components, parsed.source, parsed.name);
	if (!definition || !validateComponentProps(definition, parsed.props)) return undefined;
	return {
		definition,
		reference: { source: parsed.source, name: parsed.name, props: parsed.props }
	};
}
