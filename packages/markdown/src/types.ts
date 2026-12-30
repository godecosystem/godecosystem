import type { Root } from 'hast';
import type { Options as BridgeOptions } from 'remark-rehype';
import type { Options as StringifyOptions } from 'remark-stringify';
import type { PluggableList } from 'unified';

import type { MarkdownComponents } from './component-registry.js';

export type MarkdownDiagnostic = {
	code: string;
	message: string;
	line?: number;
	column?: number;
};

export type ValidationResult =
	{ success: true; diagnostics: [] } | { success: false; diagnostics: MarkdownDiagnostic[] };

export type MarkdownLimits = {
	/** UTF-16 code units in the Markdown and any included files. */
	maxSourceLength: number;
	maxNodes: number;
	maxDepth: number;
};

export type MarkdownOptions = {
	/** Shiki tokenization with github-light/github-dark; defaults to true. */
	syntaxHighlighting?: boolean;
	/** Replaces the default list, which contains remark-gfm. */
	remarkPlugins?: PluggableList;
	/** Replaces default heading slug and alert plugins; ID safety remains mandatory. */
	rehypePlugins?: PluggableList;
	format?: StringifyOptions;
	bridge?: Omit<BridgeOptions, 'allowDangerousHtml' | 'passThrough'>;
	limits?: Partial<MarkdownLimits>;
	/** Explicitly permitted components for trusted Markdown. */
	components?: MarkdownComponents;
	/** Explicit file paths and contents available to FileReader. Configure on the server only. */
	fileReader?: { files: Readonly<Record<string, string>> };
};

export const DOCUMENT_VERSION = 3;

export type MarkdownMetadataValue =
	| string
	| number
	| boolean
	| null
	| MarkdownMetadataValue[]
	| { [key: string]: MarkdownMetadataValue };

export type MarkdownMetadata = Record<string, MarkdownMetadataValue>;

export type ProcessedMarkdown = {
	rawMarkdown: string;
	/** Original source with leading YAML frontmatter removed. */
	bodyMarkdown: string;
	/** JSON-compatible YAML metadata; never executed or included in the HAST. */
	metadata: MarkdownMetadata;
	cleanMarkdown: string;
	pureText: string;
	hast: Root;
	documentVersion: typeof DOCUMENT_VERSION;
};

export type MarkdownProcessor = {
	/** Parse and validate leading YAML frontmatter without running plugins or validating the body. */
	readMetadata(source: string): MarkdownMetadata;
	validate(source: string): Promise<ValidationResult>;
	normalize(source: string): Promise<string>;
	extractText(source: string): Promise<string>;
	toHast(source: string): Promise<Root>;
	process(source: string): Promise<ProcessedMarkdown>;
};

export class MarkdownValidationError extends Error {
	readonly diagnostics: MarkdownDiagnostic[];

	constructor(diagnostics: MarkdownDiagnostic[]) {
		super(diagnostics.map((diagnostic) => diagnostic.message).join('; '));
		this.name = 'MarkdownValidationError';
		this.diagnostics = diagnostics;
	}
}
