<script lang="ts" module>
	import type { Popover as PopoverPrimitive } from 'bits-ui';

	type SelectionProps =
		| {
				type: 'single';
				value?: string;
				onValueChange?: (value: string) => void;
				allowDeselect?: boolean;
		  }
		| {
				type: 'multiple';
				value?: string[];
				onValueChange?: (value: string[]) => void;
				allowDeselect?: never;
		  };

	export type ComboboxProps = PopoverPrimitive.RootProps & SelectionProps;
</script>

<script lang="ts">
	import { Root as PopoverRoot } from '../popover';
	import { setComboboxContext } from './combobox-context.svelte';

	let { value = $bindable(), open = $bindable(false), ...props }: ComboboxProps = $props();

	function isSelected(item: string): boolean {
		if (props.type === 'single') {
			if (value !== undefined && typeof value !== 'string') {
				throw new TypeError('A single combobox requires a string value');
			}
			return value === item;
		}
		if (value !== undefined && !Array.isArray(value)) {
			throw new TypeError('A multiple combobox requires an array value');
		}
		return value?.includes(item) ?? false;
	}

	setComboboxContext({
		get type() {
			return props.type;
		},
		isSelected,
		select(item, closeOnSelect) {
			const selected = isSelected(item);
			if (props.type === 'single') {
				if (!selected || props.allowDeselect) {
					const next = selected ? '' : item;
					value = next;
					props.onValueChange?.(next);
				}
			} else {
				const current = value === undefined ? [] : value;
				if (!Array.isArray(current)) {
					throw new TypeError('A multiple combobox requires an array value');
				}
				const next = selected
					? current.filter((entry) => entry !== item)
					: [...current, item];
				value = next;
				props.onValueChange?.(next);
			}
			if (closeOnSelect && open) {
				open = false;
				props.onOpenChange?.(false);
			}
		}
	});
</script>

<PopoverRoot
	bind:open
	onOpenChange={props.onOpenChange}
	onOpenChangeComplete={props.onOpenChangeComplete}
>
	{@render props.children?.()}
</PopoverRoot>
