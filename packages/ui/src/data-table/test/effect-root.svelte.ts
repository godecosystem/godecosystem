export function withEffectRoot<T>(create: () => T): { value: T; dispose: () => void } {
	let value: T | undefined;
	const dispose = $effect.root(() => {
		value = create();
	});
	if (value === undefined) {
		dispose();
		throw new Error('Failed to create test value.');
	}
	return { value, dispose };
}
