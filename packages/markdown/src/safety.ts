import type { Element, Properties, Root, Text } from 'hast';

import { isAlertType } from './alerts.js';
import { codeRangeConflict, parseCodeRanges } from './code-ranges.js';
import { type MarkdownComponents, readComponentReference } from './component-registry.js';
import { type MarkdownLimits, MarkdownValidationError } from './types.js';
import { isSafeUrl } from './url.js';

export { isSafeUrl } from './url.js';

export const defaultLimits: Readonly<MarkdownLimits> = Object.freeze({
	maxSourceLength: 100_000,
	maxNodes: 20_000,
	maxDepth: 64
});

export const allowedTags = [
	'a',
	'b',
	'blockquote',
	'br',
	'code',
	'del',
	'div',
	'em',
	'h1',
	'h2',
	'h3',
	'h4',
	'h5',
	'h6',
	'hr',
	'img',
	'input',
	'ins',
	'kbd',
	'li',
	'ol',
	'p',
	'pre',
	's',
	'section',
	'span',
	'strong',
	'sub',
	'sup',
	'u',
	'table',
	'tbody',
	'td',
	'th',
	'thead',
	'tr',
	'ul'
] as const;

export type MarkdownTag = (typeof allowedTags)[number];

const tagSet = new Set<string>(allowedTags);
export const voidElements = new Set(['br', 'hr', 'img', 'input']);
const globalProperties = ['id', 'className', 'title', 'ariaLabel', 'ariaHidden', 'ariaDescribedBy'];
const tagProperties: Record<string, readonly string[]> = {
	blockquote: ['dataAlertType', 'dataAlertTitle'],
	div: [
		'dataCodeGroup',
		'dataCodeGroupValue',
		'dataCodeGroupContext',
		'dataMarkdownComponent',
		'dataExample'
	],
	pre: [
		'dataCodeTitle',
		'dataCodeCaption',
		'dataCodeStartLine',
		'dataCodeHighlight',
		'dataCodeDiffAdd',
		'dataCodeDiffRemove'
	],
	span: ['dataCodeLight', 'dataCodeDark', 'dataCodeFontStyle', 'dataMarkdownComponent'],
	a: ['href', 'dataFootnoteRef', 'dataFootnoteBackref'],
	img: ['src', 'alt', 'width', 'height'],
	input: ['type', 'checked', 'disabled'],
	ol: ['start', 'dataSteps'],
	li: ['value', 'dataStepTitle'],
	td: ['align'],
	th: ['align'],
	section: ['dataFootnotes']
};

export function fail(code: string, message: string): never {
	throw new MarkdownValidationError([{ code, message }]);
}

export function resolveLimits(options: Partial<MarkdownLimits> = {}): MarkdownLimits {
	const limits = { ...defaultLimits, ...options };
	for (const [key, value] of Object.entries(limits)) {
		if (!Number.isSafeInteger(value) || value < 1) {
			throw new TypeError(`${key} must be a positive safe integer`);
		}
	}
	return limits;
}

export function checkTreeLimits(value: unknown, limits: MarkdownLimits): void {
	const pending = [{ value, depth: 0 }];
	let count = 0;
	while (pending.length) {
		const entry = pending.pop()!;
		if (++count > limits.maxNodes || entry.depth > limits.maxDepth)
			fail('tree-complexity', 'Tree exceeds the configured node or depth limit');
		if (isRecord(entry.value) && Array.isArray(entry.value.children)) {
			if (entry.value.children.length + count + pending.length > limits.maxNodes)
				fail('tree-complexity', 'Tree exceeds the configured node limit');
			for (const child of entry.value.children)
				pending.push({ value: child, depth: entry.depth + 1 });
		}
	}
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function validProperty(tag: string, key: string, value: unknown): boolean {
	if (!globalProperties.includes(key) && !tagProperties[tag]?.includes(key)) return false;
	if (key === 'dataAlertType') return isAlertType(value);
	if (key === 'dataCodeGroup') return value === true;
	if (key === 'dataExample')
		return (
			value === 'root' || value === 'preview' || value === 'controls' || value === 'source'
		);
	if (key === 'dataSteps') return value === true;
	if (key === 'dataStepTitle') return typeof value === 'string' && value.trim().length > 0;
	if (key === 'dataCodeGroupValue' || key === 'dataCodeGroupContext')
		return typeof value === 'string' && value.trim().length > 0;
	if (key === 'dataAlertTitle')
		return typeof value === 'string' && value.trim().length > 0 && !/[\r\n]/.test(value);
	if (['dataCodeHighlight', 'dataCodeDiffAdd', 'dataCodeDiffRemove'].includes(key))
		return parseCodeRanges(value) !== undefined;
	if (key === 'dataCodeLight' || key === 'dataCodeDark')
		return typeof value === 'string' && /^#[\da-f]{6}(?:[\da-f]{2})?$/i.test(value);
	if (key === 'dataCodeFontStyle')
		return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 7;
	if (key === 'dataCodeStartLine')
		return typeof value === 'number' && Number.isSafeInteger(value) && value >= 1;
	if (key === 'id') return typeof value === 'string' && /^md-[\p{L}\p{M}\p{N}_-]+$/u.test(value);
	if (key === 'className' || key === 'ariaDescribedBy') {
		return (
			typeof value === 'string' ||
			(Array.isArray(value) && value.every((part) => typeof part === 'string'))
		);
	}
	if (key === 'href' || key === 'src')
		return typeof value === 'string' && isSafeUrl(value, key === 'src');
	if (key === 'checked' || key === 'disabled' || key.startsWith('dataFootnote'))
		return typeof value === 'boolean' || value === '';
	if (key === 'type') return value === 'checkbox';
	if (key === 'align') return value === 'left' || value === 'right' || value === 'center';
	if (['start', 'value', 'width', 'height'].includes(key)) {
		return (
			typeof value === 'number' &&
			Number.isSafeInteger(value) &&
			(key === 'start' || key === 'value' || value >= 0)
		);
	}
	if (key === 'ariaHidden')
		return typeof value === 'boolean' || value === 'true' || value === 'false';
	return typeof value === 'string';
}

/** Validates unknown JSON and returns a fresh, metadata-free HAST tree. */
export function parseHast(
	value: unknown,
	options: Partial<MarkdownLimits> = {},
	components?: MarkdownComponents
): Root {
	const limits = resolveLimits(options);
	let count = 0;
	let contentLength = 0;
	const ids = new Set<string>();
	const account = (value: string) => {
		contentLength += value.length;
		if (contentLength > limits.maxSourceLength * 20)
			fail('hast-size', 'Rendered content exceeds the configured size limit');
	};

	const node = (
		value: unknown,
		depth: number,
		root = false,
		parent?: { tagName: string; properties: Properties }
	): Root | Element | Text => {
		if (++count > limits.maxNodes || depth > limits.maxDepth)
			fail('hast-complexity', 'HAST exceeds the configured node or depth limit');
		if (!isRecord(value)) fail('hast-node', 'Invalid HAST node');
		if (value.type === 'text' && !root) {
			if (typeof value.value !== 'string') fail('hast-text', 'Invalid HAST text');
			account(value.value);
			return { type: 'text', value: value.value };
		}
		if (root ? value.type !== 'root' : value.type !== 'element')
			fail('hast-node', 'Unsupported HAST node type');
		if (!Array.isArray(value.children)) fail('hast-children', 'HAST children must be an array');
		if (root)
			return {
				type: 'root',
				children: value.children.map((child) => childNode(child, depth + 1))
			};
		if (typeof value.tagName !== 'string' || !tagSet.has(value.tagName))
			fail('hast-tag', `Unsupported HAST element: ${String(value.tagName)}`);
		if (!isRecord(value.properties))
			fail('hast-properties', 'HAST properties must be an object');
		const properties: Properties = {};
		for (const [key, property] of Object.entries(value.properties)) {
			if (!validProperty(value.tagName, key, property))
				fail('hast-property', `Unsupported property ${key} on ${value.tagName}`);
			account(JSON.stringify(property));
			if ((key === 'className' || key === 'ariaDescribedBy') && typeof property === 'string')
				properties[key] = property.split(/\s+/).filter(Boolean);
			else if (
				typeof property === 'string' ||
				typeof property === 'boolean' ||
				typeof property === 'number'
			)
				properties[key] = property;
			else if (
				Array.isArray(property) &&
				property.every((part): part is string => typeof part === 'string')
			)
				properties[key] = [...property];
		}
		if (properties.dataMarkdownComponent !== undefined) {
			if (
				Object.keys(properties).length !== 1 ||
				!readComponentReference(properties.dataMarkdownComponent, components)
			)
				fail('hast-component', 'Invalid or unregistered Markdown component');
		}
		if (properties.dataExample !== undefined && Object.keys(properties).length !== 1)
			fail('hast-example', 'Example parts cannot have additional properties');
		if (properties.dataAlertTitle !== undefined && !isAlertType(properties.dataAlertType))
			fail('hast-property', 'Alert titles require a valid alert type');
		if (
			properties.dataStepTitle !== undefined &&
			(parent?.tagName !== 'ol' || parent.properties.dataSteps !== true)
		)
			fail('hast-steps', 'Steps must be direct children of a steps list');
		if (
			(properties.dataCodeGroupValue !== undefined ||
				properties.dataCodeGroupContext !== undefined) &&
			properties.dataCodeGroup !== true
		)
			fail('hast-property', 'Code group options require a code group');
		if (value.tagName === 'pre') {
			const conflict = codeRangeConflict({
				highlight:
					typeof properties.dataCodeHighlight === 'string'
						? properties.dataCodeHighlight
						: undefined,
				diffAdd:
					typeof properties.dataCodeDiffAdd === 'string'
						? properties.dataCodeDiffAdd
						: undefined,
				diffRemove:
					typeof properties.dataCodeDiffRemove === 'string'
						? properties.dataCodeDiffRemove
						: undefined
			});
			if (conflict) fail('code-meta', conflict);
		}
		if (typeof properties.id === 'string') {
			if (ids.has(properties.id)) fail('hast-id', `Duplicate HAST id: ${properties.id}`);
			ids.add(properties.id);
		}
		if (
			value.tagName === 'input' &&
			(properties.type !== 'checkbox' || properties.disabled !== true)
		)
			fail('hast-input', 'Only disabled task-list checkboxes are supported');
		if (voidElements.has(value.tagName) && value.children.length)
			fail('hast-void', 'Void elements cannot have children');
		const parentNode = { tagName: value.tagName, properties };
		const children = value.children.map((child) => childNode(child, depth + 1, parentNode));
		if (
			properties.dataSteps === true &&
			(!children.length ||
				children.some(
					(child) =>
						child.type !== 'element' ||
						child.tagName !== 'li' ||
						typeof child.properties.dataStepTitle !== 'string'
				))
		)
			fail('hast-steps', 'Steps lists must contain titled steps');
		if (properties.dataCodeGroup === true) {
			const titles = new Set<string>();
			for (const child of children) {
				if (child.type !== 'element' || child.tagName !== 'pre')
					fail('hast-code-group', 'Code groups may contain only code blocks');
				const title = child.properties.dataCodeTitle;
				if (typeof title !== 'string' || !title.trim() || titles.has(title))
					fail('hast-code-group', 'Code group titles must be nonempty and unique');
				titles.add(title);
			}
			if (
				!titles.size ||
				(typeof properties.dataCodeGroupValue === 'string' &&
					!titles.has(properties.dataCodeGroupValue))
			)
				fail('hast-code-group', 'Code group selection must match a code block title');
		}
		return {
			type: 'element',
			tagName: value.tagName,
			properties,
			children
		};
	};
	const childNode = (
		value: unknown,
		depth: number,
		parent?: { tagName: string; properties: Properties }
	): Element | Text => {
		const result = node(value, depth, false, parent);
		if (result.type === 'root') fail('hast-root', 'Nested HAST roots are not supported');
		return result;
	};
	const result = node(value, 0, true);
	if (result.type !== 'root') fail('hast-root', 'Expected a HAST root');
	return result;
}

const attributeNames: Record<string, string> = {
	dataAlertType: 'data-alert-type',
	dataAlertTitle: 'data-alert-title',
	className: 'class',
	ariaLabel: 'aria-label',
	ariaHidden: 'aria-hidden',
	ariaDescribedBy: 'aria-describedby',
	dataFootnoteRef: 'data-footnote-ref',
	dataFootnoteBackref: 'data-footnote-backref',
	dataFootnotes: 'data-footnotes',
	dataCodeTitle: 'data-code-title',
	dataCodeCaption: 'data-code-caption',
	dataCodeStartLine: 'data-code-start-line',
	dataCodeHighlight: 'data-code-highlight',
	dataCodeDiffAdd: 'data-code-diff-add',
	dataCodeDiffRemove: 'data-code-diff-remove',
	dataCodeLight: 'data-code-light',
	dataCodeDark: 'data-code-dark',
	dataCodeFontStyle: 'data-code-font-style'
};

export function elementAttributes(node: Element): Record<string, string | number | boolean> {
	const attributes: Record<string, string | number | boolean> = {};
	for (const [key, value] of Object.entries(node.properties)) {
		if (value === undefined || value === null) continue;
		attributes[attributeNames[key] ?? key] = Array.isArray(value) ? value.join(' ') : value;
	}
	return attributes;
}

export const sanitizeSchema = {
	tagNames: [...allowedTags],
	// IDs are prefixed and collision-checked before sanitizing, and checked again on read.
	clobber: [],
	attributes: { '*': globalProperties, ...tagProperties },
	protocols: { href: ['http', 'https', 'mailto', 'tel'], src: ['http', 'https'] }
};
