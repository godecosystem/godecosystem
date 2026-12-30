import type { Root } from 'mdast';
import type { MdxJsxFlowElement, MdxJsxTextElement } from 'mdast-util-mdx-jsx';

import {
	type ComponentReference,
	getComponent,
	type MarkdownComponentDefinition,
	type MarkdownComponents,
	validateComponentProps
} from '../component-registry.js';
import { MarkdownValidationError } from '../types.js';

export type ComponentImports = Map<
	string,
	{ source: string; name: string; definition: MarkdownComponentDefinition }
>;

export function collectComponentImports(
	tree: Root,
	components: MarkdownComponents | undefined
): ComponentImports {
	const imports: ComponentImports = new Map();
	for (const node of tree.children) {
		if (node.type !== 'mdxjsEsm') continue;
		const reject = (): never => {
			throw new MarkdownValidationError([
				{
					code: 'mdx-import',
					message: 'Only named imports of registered Markdown components are allowed',
					line: node.position?.start.line,
					column: node.position?.start.column
				}
			]);
		};
		const program = node.data?.estree;
		if (!components || !program || !program.body.length) return reject();
		for (const declaration of program.body) {
			if (
				declaration.type !== 'ImportDeclaration' ||
				typeof declaration.source.value !== 'string' ||
				!declaration.specifiers.length ||
				('attributes' in declaration &&
					Array.isArray(declaration.attributes) &&
					declaration.attributes.length)
			)
				return reject();
			const source = declaration.source.value;
			for (const specifier of declaration.specifiers) {
				if (
					specifier.type !== 'ImportSpecifier' ||
					specifier.imported.type !== 'Identifier'
				)
					return reject();
				const name = specifier.imported.name;
				const local = specifier.local.name;
				const definition = getComponent(components, source, name);
				if (
					!definition ||
					!/^[A-Z][\w]*$/.test(local) ||
					['CodeGroup', 'Steps', 'Step', 'FileReader'].includes(local) ||
					/^H[1-6]$/.test(local) ||
					imports.has(local)
				)
					return reject();
				imports.set(local, { source, name, definition });
			}
		}
	}
	return imports;
}

export function componentReference(
	node: MdxJsxFlowElement | MdxJsxTextElement,
	imports: ComponentImports
): ComponentReference | undefined {
	const entry = node.name ? imports.get(node.name) : undefined;
	if (!entry) return undefined;
	const entries: [string, string | number | boolean][] = [];
	const names = new Set<string>();
	for (const attribute of node.attributes) {
		if (attribute.type !== 'mdxJsxAttribute' || names.has(attribute.name)) return undefined;
		names.add(attribute.name);
		const rule = Object.hasOwn(entry.definition.props ?? {}, attribute.name)
			? entry.definition.props?.[attribute.name]
			: undefined;
		if (!rule || (attribute.value !== null && typeof attribute.value !== 'string'))
			return undefined;
		let value: string | number | boolean;
		if (rule.type === 'boolean') {
			if (
				attribute.value !== null &&
				attribute.value !== 'true' &&
				attribute.value !== 'false'
			)
				return undefined;
			value = attribute.value !== 'false';
		} else if (rule.type === 'number') {
			if (typeof attribute.value !== 'string' || !attribute.value.trim()) return undefined;
			value = Number(attribute.value);
		} else {
			if (typeof attribute.value !== 'string') return undefined;
			value = attribute.value;
		}
		entries.push([attribute.name, value]);
	}
	const props = Object.fromEntries(entries);
	if (!validateComponentProps(entry.definition, props)) return undefined;
	return { source: entry.source, name: entry.name, props };
}
