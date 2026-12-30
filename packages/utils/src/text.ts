export function getPlatformShortcutLabel(): 'Ctrl' | '⌘' {
	if (typeof navigator === 'undefined') return 'Ctrl';
	return /Macintosh|MacIntel/i.test(navigator.userAgent) ? '⌘' : 'Ctrl';
}

/**
 * Escapes special characters in a string for use in a regular expression.
 * @param input The string to escape.
 * @returns The escaped string.
 */
export function escapeRegex(input: string): string {
	return input.replaceAll(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);
}

/**
 * Options for {@link stripContent}.
 */
export type StripContentOptions = {
	/**
	 * First case-insensitive substring to center within the returned snippet.
	 */
	match?: string;
	/**
	 * Maximum number of characters the returned text should use before suffixes are added.
	 */
	totalCharacters?: number;
	/**
	 * Text appended when content is trimmed from the start or end.
	 */
	trailingCharacters?: string;
};

/**
 * Strips content and adds ellipses if over the character limit.
 * @param text The text to strip.
 * @param options The match, character budget, and truncation suffix.
 * @returns The stripped content.
 */
export function stripContent(text: string, options: StripContentOptions = {}) {
	const { match = '', totalCharacters = 80, trailingCharacters = '...' } = options;

	if (text.length <= totalCharacters) return text;

	let matchPosition = -1;

	if (match) {
		const regex = new RegExp(`(${escapeRegex(match)})`, 'gi');
		matchPosition = text.search(regex);
	}

	const frontCharacters = Math.max(0, Math.floor((totalCharacters - match.length) / 2));
	const startIndex =
		matchPosition >= 0
			? Math.min(
					Math.max(0, matchPosition - frontCharacters),
					Math.max(0, text.length - totalCharacters)
				)
			: 0;

	const endIndex = startIndex + totalCharacters;

	let strippedContent = startIndex > 0 ? trailingCharacters : '';
	strippedContent += text.substring(startIndex, endIndex);

	if (text.length > endIndex) {
		strippedContent += trailingCharacters;
	}

	return strippedContent;
}
