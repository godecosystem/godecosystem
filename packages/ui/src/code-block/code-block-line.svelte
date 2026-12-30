<script lang="ts" module>
	import { tv, type VariantProps } from 'tailwind-variants';

	const base = [
		'relative px-4',
		'before:text-end before:text-muted-foreground before:min-w-6',
		'after:absolute after:start-1 after:top-0 after:select-none after:text-muted-foreground',
		'in-data-numbered:pl-0 in-data-numbered:col-span-2 in-data-numbered:grid in-data-numbered:grid-cols-subgrid in-data-numbered:gap-x-4 in-data-numbered:[counter-increment:line]',
		'in-data-numbered:before:sticky in-data-numbered:before:px-4 in-data-numbered:before:left-0 in-data-numbered:before:z-10 in-data-numbered:before:bg-card in-data-numbered:before:border-r in-data-numbered:before:select-none in-data-numbered:before:content-[counter(line)]',
		"in-data-numbered:supports-[content:counter(line)_/_'']:before:content-[counter(line)_/_'']"
	];

	export const codeBlockLineVariants = tv({
		base,
		variants: {
			variant: {
				default: '',
				added: "bg-success/10 after:text-success in-data-numbered:before:border-success/20 after:content-['+']",
				removed:
					"bg-destructive/10 after:text-destructive in-data-numbered:before:border-destructive/20 after:content-['−']",
				highlighted: 'bg-muted/50'
			},
			hoverable: {
				true: 'hover:before:text-foreground',
				false: ''
			}
		},
		compoundVariants: [
			{ variant: 'default', hoverable: true, class: 'hover:bg-muted/50' },
			{ variant: 'added', hoverable: true, class: 'hover:bg-success/20' },
			{ variant: 'removed', hoverable: true, class: 'hover:bg-destructive/20' },
			{ variant: 'highlighted', hoverable: true, class: 'hover:bg-muted' }
		],
		defaultVariants: {
			variant: 'default',
			hoverable: false
		}
	});

	export type CodeBlockLineVariant = VariantProps<typeof codeBlockLineVariants>['variant'];
	// One highlighted token, such as one returned by `useHighlightedCode`.
	export type CodeBlockLineToken = {
		content: string;
		style?: string;
		class?: string;
	};
</script>

<script lang="ts">
	import type { WithElementRef } from 'bits-ui';
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '..';

	let {
		ref = $bindable(null),
		class: className,
		variant = 'default',
		hoverable = false,
		code,
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLSpanElement>> & {
		variant?: CodeBlockLineVariant;
		hoverable?: VariantProps<typeof codeBlockLineVariants>['hoverable'];
		/** The line as plain text, or as highlighted tokens. When it is set, `children` is ignored. */
		code?: string | CodeBlockLineToken[];
	} = $props();

	const newline = '\n';
</script>

<!-- An empty line holds a newline so copying a selection keeps blank lines. -->
<span
	bind:this={ref}
	data-slot="code-block-line"
	data-variant={variant}
	class={cn(codeBlockLineVariants({ variant, hoverable }), className)}
	{...restProps}
>
	<span data-slot="code-block-line-content" class="min-w-0">
		{#if typeof code === 'string'}
			{code || newline}
		{:else if code?.length}
			{#each code as token, index (index)}
				<span style={token.style} class={token.class}>{token.content}</span>
			{/each}
		{:else if code}
			{newline}
		{:else if children}
			{@render children()}
		{:else}
			{newline}
		{/if}
	</span>
</span>
