import { createContext } from 'svelte';

type ComboboxContext = {
	readonly type: 'single' | 'multiple';
	isSelected: (value: string) => boolean;
	select: (value: string, closeOnSelect: boolean) => void;
};

export const [getComboboxContext, setComboboxContext] = createContext<ComboboxContext>();
