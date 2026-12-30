import { createContext, untrack } from 'svelte';
import { SvelteMap } from 'svelte/reactivity';

export type TreeSelection = 'none' | 'single' | 'multiple';
export type TreeExpandedState = Partial<Record<string, boolean>>;

type SelectionEvent = {
	ctrlKey: boolean;
	metaKey: boolean;
	shiftKey: boolean;
};

function labelText(node: Node): string {
	if (node instanceof Element) {
		if (
			node.getAttribute('aria-hidden') === 'true' ||
			node.hasAttribute('hidden') ||
			node.hasAttribute('data-tree-control')
		)
			return '';
		const label = node.getAttribute('aria-label');
		if (label) return label;
	}
	if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? '';
	return [...node.childNodes].map(labelText).join('');
}

type TreeOptions = {
	getElement: () => HTMLUListElement | null;
	getSelection: () => TreeSelection;
	getSelected: () => string[];
	setSelected: (selected: string[]) => void;
	getExpanded: () => TreeExpandedState;
	setExpanded: (expanded: TreeExpandedState) => void;
};

type NodeOptions = {
	id: string;
	parent: TreeNode | null;
	getValue: () => string;
	getDisabled: () => boolean;
	getOpen?: () => boolean;
	setOpen?: (open: boolean) => void;
};

export class TreeNode {
	readonly #options: NodeOptions;
	element = $state<HTMLElement | null>(null);
	action = $state<HTMLElement | null>(null);
	actionDisabled = $state(false);

	constructor(options: NodeOptions) {
		this.#options = options;
	}

	get id() {
		return this.#options.id;
	}

	get parent() {
		return this.#options.parent;
	}

	get labelId() {
		return `${this.id}-label`;
	}

	get contentId() {
		return `${this.id}-content`;
	}

	get value() {
		return this.#options.getValue();
	}

	get disabled(): boolean {
		return (
			this.#options.getDisabled() || this.actionDisabled || (this.parent?.disabled ?? false)
		);
	}

	get level(): number {
		return this.parent ? this.parent.level + 1 : 0;
	}

	get branch() {
		return this.#options.getOpen !== undefined;
	}

	get open() {
		return this.#options.getOpen?.() ?? false;
	}

	setOpen(open: boolean) {
		this.#options.setOpen?.(open);
	}

	get visible(): boolean {
		const parent = this.parent;
		return !parent || (parent.open && parent.visible);
	}

	get controls(): HTMLElement[] {
		const action = this.action;
		if (!action) return [];
		return [...action.querySelectorAll<HTMLElement>('[data-tree-control]')].filter(
			(control) =>
				control.closest('[data-tree-row]') === action &&
				!control.matches(':disabled, [aria-disabled="true"]')
		);
	}

	get text() {
		const action = this.action;
		const labelledBy = action?.getAttribute('aria-labelledby');
		const label = labelledBy
			?.split(/\s+/)
			.map((id) => {
				const element = action?.ownerDocument.getElementById(id);
				return element ? labelText(element) : '';
			})
			.join(' ');
		return (label || (action ? labelText(action) : '')).trim().toLocaleLowerCase();
	}
}

export class Tree {
	readonly #options: TreeOptions;
	readonly nodes = new SvelteMap<string, TreeNode>();
	active = $state<string | null>(null);
	#anchor: string | null = null;
	#search = '';
	#searchedAt = 0;
	#previous: TreeNode[] = [];
	#focused = false;

	constructor(options: TreeOptions) {
		this.#options = options;
	}

	get selection() {
		return this.#options.getSelection();
	}

	get selected() {
		return this.#options.getSelected();
	}

	getExpanded(id: string) {
		const expanded = this.#options.getExpanded();
		return Object.hasOwn(expanded, id) ? expanded[id] : undefined;
	}

	setExpanded(id: string, open: boolean) {
		if (this.getExpanded(id) === open) return;
		this.#options.setExpanded({ ...this.#options.getExpanded(), [id]: open });
	}

	get visible() {
		const nodes = [...this.nodes.values()].filter(
			(node) => node.element && node.action && node.visible && !node.disabled
		);
		return nodes.sort((a, b) => {
			if (!a.element || !b.element) return 0;
			return a.element.compareDocumentPosition(b.element) & 4 ? -1 : 1;
		});
	}

	isSelected(node: TreeNode) {
		return this.selection !== 'none' && !node.branch && this.selected.includes(node.value);
	}

	register(node: TreeNode) {
		const existing = untrack(() => this.nodes.get(node.id));
		if (existing && existing !== node) {
			throw new Error(`Tree node IDs must be unique: "${node.id}".`);
		}
		this.nodes.set(node.id, node);
		return () => {
			this.nodes.delete(node.id);
		};
	}

	focusin(target: EventTarget | null) {
		const node = this.nodeFromTarget(target);
		if (node && !node.disabled) {
			this.#focused = true;
			this.active = node.id;
		}
	}

	focusout(target: EventTarget | null) {
		const element = this.#options.getElement();
		if (target instanceof Node && !element?.contains(target)) {
			this.#focused = false;
		} else {
			queueMicrotask(() => {
				if (!element?.isConnected) return;
				this.reconcile();
				this.#focused = element.contains(element.ownerDocument.activeElement);
			});
		}
	}

	reconcile() {
		// eslint-disable-next-line svelte/prefer-svelte-reactivity -- Temporary validation, not reactive state.
		const values = new Set<string>();
		for (const node of this.nodes.values()) {
			if (values.has(node.value)) {
				throw new Error(`Tree node values must be unique: "${node.value}".`);
			}
			values.add(node.value);
		}

		const visible = this.visible;
		if (!visible.some((node) => node.id === this.active)) {
			const previous = this.#previous.find((node) => node.id === this.active);
			let parent = previous?.parent;
			while (parent && !visible.includes(parent)) parent = parent.parent;
			const index = this.#previous.findIndex((node) => node.id === this.active);
			const next = parent ?? visible[Math.max(0, Math.min(index, visible.length - 1))];
			const element = this.#options.getElement();
			const focused = element?.ownerDocument.activeElement;
			const hadFocus =
				this.#focused &&
				(focused === element?.ownerDocument.body ||
					(focused && element?.contains(focused)));
			this.active = next?.id ?? null;
			if (hadFocus && next) this.focus(next);
		}
		this.#previous = visible;

		if (this.selection === 'single' && this.selected.length > 1) {
			this.#options.setSelected(this.selected.slice(0, 1));
		}
	}

	focus(node: TreeNode) {
		if (node.disabled || !node.visible) return;
		this.active = node.id;
		node.action?.focus();
	}

	nodeFromTarget(target: EventTarget | null) {
		if (!(target instanceof Element)) return;
		const element = target.closest<HTMLElement>('[data-tree-node]');
		if (element?.closest('[data-slot="tree"]') !== this.#options.getElement()) return;
		return [...this.nodes.values()].find((node) => node.element === element);
	}

	controlFromTarget(node: TreeNode, target: EventTarget | null) {
		if (!(target instanceof Element)) return;
		const control = target.closest<HTMLElement>('[data-tree-control]');
		return control && node.action?.contains(control) ? control : undefined;
	}

	click(node: TreeNode, event: MouseEvent) {
		// Controls inside a row keep their own behavior and never activate the row.
		if (this.controlFromTarget(node, event.target)) return false;
		this.focus(node);
		if (node.disabled) {
			event.preventDefault();
			return false;
		}
		if (node.branch || this.selection === 'none') return true;
		this.select(node, event);
		if (event.ctrlKey || event.metaKey || event.shiftKey) {
			event.preventDefault();
			return false;
		}
		return true;
	}

	select(node: TreeNode, event: SelectionEvent) {
		if (this.selection === 'none' || node.branch || node.disabled) return;
		const modified = event.ctrlKey || event.metaKey;
		if (this.selection === 'single') {
			this.#options.setSelected([node.value]);
		} else if (event.shiftKey) {
			const leaves = this.visible.filter((item) => !item.branch);
			const anchor = leaves.findIndex((item) => item.id === this.#anchor);
			const end = leaves.indexOf(node);
			const start = anchor === -1 ? end : anchor;
			const range = leaves
				.slice(Math.min(start, end), Math.max(start, end) + 1)
				.map((item) => item.value);
			// eslint-disable-next-line svelte/prefer-svelte-reactivity -- Temporary deduplication, not reactive state.
			this.#options.setSelected([...new Set([...(modified ? this.selected : []), ...range])]);
			if (anchor === -1) this.#anchor = node.id;
		} else {
			this.#options.setSelected(
				modified
					? this.selected.includes(node.value)
						? this.selected.filter((value) => value !== node.value)
						: [...this.selected, node.value]
					: [node.value]
			);
		}
		if (!event.shiftKey) this.#anchor = node.id;
	}

	keydown(event: KeyboardEvent) {
		if (event.isComposing || event.altKey) return;
		const node = this.nodeFromTarget(event.target);
		if (!node || node.disabled) return;
		const visible = this.visible;
		const index = visible.indexOf(node);
		const modified = event.ctrlKey || event.metaKey;
		let next: TreeNode | undefined;
		const element = this.#options.getElement();
		const rtl = element ? getComputedStyle(element).direction === 'rtl' : false;
		const expandKey = rtl ? 'ArrowLeft' : 'ArrowRight';
		const collapseKey = rtl ? 'ArrowRight' : 'ArrowLeft';
		const control = this.controlFromTarget(node, event.target);
		if (control) {
			this.controlKeydown(event, node, control, visible, expandKey, collapseKey);
			return;
		}
		const controls = node.controls;

		switch (event.key) {
			case 'ArrowDown':
				next = visible[Math.min(index + 1, visible.length - 1)];
				break;
			case 'ArrowUp':
				next = visible[Math.max(index - 1, 0)];
				break;
			case 'Home':
				next = visible[0];
				break;
			case 'End':
				next = visible[visible.length - 1];
				break;
			// Horizontal keys only move through row controls; Enter, Space, or a click toggles groups.
			case expandKey:
				controls[0]?.focus();
				break;
			case collapseKey:
				break;
			case 'Enter':
				node.action?.click();
				break;
			case ' ':
				if (node.branch || this.selection === 'none') node.action?.click();
				else {
					this.select(node, {
						ctrlKey: this.selection === 'multiple',
						metaKey: false,
						shiftKey: event.shiftKey
					});
				}
				break;
			default:
				if (modified && event.key.toLowerCase() === 'a' && this.selection === 'multiple') {
					this.#options.setSelected(
						visible.filter((item) => !item.branch).map((item) => item.value)
					);
				} else if (!modified && event.key.length === 1) {
					const now = Date.now();
					this.#search =
						now - this.#searchedAt > 700 ? event.key : this.#search + event.key;
					this.#searchedAt = now;
					const search = this.#search.toLocaleLowerCase();
					const query = [...search].every((letter) => letter === search[0])
						? search[0]!
						: search;
					next = [...visible.slice(index + 1), ...visible.slice(0, index + 1)].find(
						(item) => item.text.startsWith(query)
					);
				} else return;
		}

		event.preventDefault();
		if (next) {
			if (event.shiftKey && this.selection === 'multiple' && !next.branch) {
				this.#anchor ??= node.id;
				this.select(next, event);
			}
			this.focus(next);
		}
	}

	// Follows the treegrid pattern: row controls act like cells in the row.
	controlKeydown(
		event: KeyboardEvent,
		node: TreeNode,
		control: HTMLElement,
		visible: TreeNode[],
		expandKey: string,
		collapseKey: string
	) {
		if (event.ctrlKey || event.metaKey || event.shiftKey) return;
		const controls = node.controls;
		const column = controls.indexOf(control);
		switch (event.key) {
			case expandKey:
				controls[column + 1]?.focus();
				break;
			case collapseKey:
				if (column > 0) controls[column - 1]?.focus();
				else this.focus(node);
				break;
			case 'Home':
				controls[0]?.focus();
				break;
			case 'End':
				controls[controls.length - 1]?.focus();
				break;
			case 'ArrowDown':
			case 'ArrowUp': {
				const next = visible[visible.indexOf(node) + (event.key === 'ArrowDown' ? 1 : -1)];
				if (!next) break;
				const target = next.controls[column];
				if (target) {
					this.active = next.id;
					target.focus();
				} else this.focus(next);
				break;
			}
			default:
				return;
		}
		event.preventDefault();
	}
}

export const [getTree, setTree] = createContext<Tree>();
export const [getTreeNode, setTreeNode] = createContext<TreeNode | null>();
export const [getTreeRow, setTreeRow, hasTreeRow] = createContext<TreeNode>();
