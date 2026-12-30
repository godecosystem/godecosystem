import { tv, type VariantProps } from 'tailwind-variants';

export const sidebarSectionVariants = tv({
	slots: {
		surface:
			'pointer-events-auto flex flex-col gap-2 p-4 transition-[padding] group-data-[open=false]/sidebar:p-2',
		fade: 'h-4 shrink-0 group-data-[open=false]/sidebar:h-2'
	},
	variants: {
		variant: {
			background: {
				surface: 'bg-background',
				fade: 'from-background'
			},
			card: {
				surface: 'bg-card',
				fade: 'from-card'
			}
		}
	},
	defaultVariants: {
		variant: 'background'
	}
});

export type SidebarSectionVariant = VariantProps<typeof sidebarSectionVariants>['variant'];
