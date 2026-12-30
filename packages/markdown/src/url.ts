export function isSafeUrl(value: string, image = false): boolean {
	const normalized = Array.from(value)
		.filter((character) => {
			const code = character.charCodeAt(0);
			return code > 0x20 && (code < 0x7f || code > 0x9f);
		})
		.join('');
	const scheme = /^[a-z][a-z\d+.-]*:/i.exec(normalized)?.[0].toLowerCase();
	return (
		!scheme ||
		(image ? ['http:', 'https:'] : ['http:', 'https:', 'mailto:', 'tel:']).includes(scheme)
	);
}
