import type { HTMLAttributes } from 'svelte/elements';

export type CodeBlockAttributes<T extends HTMLElement> = HTMLAttributes<T> & {
	'data-slot'?: string;
	'data-language'?: string;
	'data-filename'?: string;
};

export type CodeBlockElementProps<T extends HTMLElement> = CodeBlockAttributes<T> & {
	ref?: T | null;
};

export type CodeBlockFigureProps = CodeBlockElementProps<HTMLElement>;
export type CodeBlockHeaderProps = CodeBlockElementProps<HTMLDivElement>;
export type CodeBlockPreProps = CodeBlockElementProps<HTMLPreElement>;
export type CodeBlockCodeProps = CodeBlockElementProps<HTMLElement>;
export type CodeBlockCaptionProps = CodeBlockElementProps<HTMLElement>;
