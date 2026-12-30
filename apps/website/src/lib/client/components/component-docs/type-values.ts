import { alertVariants } from '@repo/ui/alert';
import { badgeVariants } from '@repo/ui/badge';
import { buttonVariants } from '@repo/ui/button';
import type { CaptionLayout } from '@repo/ui/calendar';
import type { CodeBlockLineVariant } from '@repo/ui/code-block';
import { dialogContentVariants } from '@repo/ui/dialog';
import { inputVariants } from '@repo/ui/input';
import { textareaVariants } from '@repo/ui/textarea';

const captionLayouts = {
	label: true,
	dropdown: true,
	'dropdown-months': true,
	'dropdown-years': true
} satisfies Record<CaptionLayout, true>;

const codeBlockLineVariants = {
	default: true,
	added: true,
	removed: true,
	highlighted: true
} satisfies Record<NonNullable<CodeBlockLineVariant>, true>;

const typeValues: Record<string, readonly string[]> = {
	AlertVariant: Object.keys(alertVariants.variants.variant),
	BadgeVariant: Object.keys(badgeVariants.variants.variant),
	BadgeSize: Object.keys(badgeVariants.variants.size),
	ButtonVariant: Object.keys(buttonVariants.variants.variant),
	ButtonSize: Object.keys(buttonVariants.variants.size),
	CaptionLayout: Object.keys(captionLayouts),
	CodeBlockLineVariant: Object.keys(codeBlockLineVariants),
	DialogContentSize: Object.keys(dialogContentVariants.variants.size),
	InputSize: Object.keys(inputVariants.variants.size),
	TextareaVariant: Object.keys(textareaVariants.variants.variant)
};

export function getTypeValues(type: string): readonly string[] | undefined {
	return Object.hasOwn(typeValues, type) ? typeValues[type] : undefined;
}
