export const alertTypes = ['alert', 'note', 'tip', 'important', 'warning', 'caution'] as const;
export type AlertType = (typeof alertTypes)[number];

export function isAlertType(value: unknown): value is AlertType {
	return typeof value === 'string' && alertTypes.some((type) => type === value);
}

export function matchAlertMarker(value: string): RegExpExecArray | null {
	const match =
		/^\[!(ALERT|NOTE|TIP|IMPORTANT|WARNING|CAUTION)\](?:\[([^\][\r\n]+)\])?[ \t]*(?:\r?\n|$)/i.exec(
			value
		);
	return match && (match[2] === undefined || match[2].trim()) ? match : null;
}
