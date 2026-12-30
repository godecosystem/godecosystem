type Listener = (entry: IntersectionObserverEntry) => void;

type ObserverGroup = {
	observer: IntersectionObserver;
	targets: Map<Element, Set<Listener>>;
	entries: Map<Element, IntersectionObserverEntry>;
};

const groups = new Map<string, ObserverGroup>();
function marginKey(margin: string): string {
	const parts = margin.trim().split(/\s+/);
	if (parts.length > 4) return `raw:${margin}`;
	const normalized: string[] = [];
	for (const part of parts) {
		const match = /^([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(px|%)$/i.exec(part);
		if (!match) return `raw:${margin}`;
		const amount = Number(match[1]);
		normalized.push(amount === 0 ? '0px' : `${amount}${match[2].toLowerCase()}`);
	}
	const [top, right = top, bottom = top, left = right] = normalized;
	return `normalized:${[top, right, bottom, left].join(' ')}`;
}

export function observeView(
	node: Element,
	rootMargin: string,
	threshold: number,
	callback: Listener
): () => void {
	const key = JSON.stringify([marginKey(rootMargin), threshold]);
	let group = groups.get(key);
	if (!group) {
		const targets = new Map<Element, Set<Listener>>();
		const entries = new Map<Element, IntersectionObserverEntry>();
		const observer = new IntersectionObserver(
			(changes) => {
				for (const entry of changes) {
					const listeners = targets.get(entry.target);
					if (!listeners) continue;
					entries.set(entry.target, entry);
					for (const listener of [...listeners]) {
						if (listeners.has(listener)) listener(entry);
					}
				}
			},
			{ rootMargin, threshold }
		);
		group = { observer, targets, entries };
		groups.set(key, group);
	}

	const { observer, targets, entries } = group;
	let listeners = targets.get(node);
	const first = !listeners;
	if (!listeners) {
		listeners = new Set();
		targets.set(node, listeners);
	}
	const listener: Listener = (entry) => callback(entry);
	listeners.add(listener);
	let active = true;

	if (first) {
		try {
			observer.observe(node);
		} catch (error) {
			listeners.delete(listener);
			targets.delete(node);
			if (targets.size === 0) {
				observer.disconnect();
				groups.delete(key);
			}
			throw error;
		}
	} else {
		const latest = entries.get(node);
		if (latest) {
			// Existing observations do not produce a new initial entry for each listener.
			queueMicrotask(() => {
				if (active && entries.get(node) === latest) listener(latest);
			});
		}
	}

	return () => {
		if (!active) return;
		active = false;
		listeners.delete(listener);
		if (listeners.size === 0) {
			targets.delete(node);
			entries.delete(node);
			observer.unobserve(node);
		}
		if (targets.size === 0) {
			observer.disconnect();
			groups.delete(key);
		}
	};
}
