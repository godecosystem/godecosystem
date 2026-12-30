export type DownloadHeader = {
	id: string;
	label: string;
};

export type DownloadRow = Record<string, unknown>;

export type DownloadData = {
	headers: DownloadHeader[];
	rows: DownloadRow[];
};

export type DownloadColumnOptions = {
	label?: string;
	exclude?: boolean;
};

export type DownloadFormat = {
	label: string;
	icon: 'braces' | 'file-spreadsheet' | 'table-properties';
	extension: string;
	mimeType: string;
	getBlob: (data: DownloadData) => Promise<Blob>;
};

export type DownloadFormatRegistry = {
	readonly excel: Readonly<DownloadFormat>;
	readonly json: Readonly<DownloadFormat>;
	readonly csv: Readonly<DownloadFormat>;
};

function serializeValue(value: unknown): string | number | boolean | Date | null {
	if (value === null || value === undefined) return null;
	if (value instanceof Date || ['string', 'number', 'boolean'].includes(typeof value)) {
		return value as string | number | boolean | Date;
	}

	return JSON.stringify(value);
}

function serializeCsvValue(value: unknown): string {
	const serialized = serializeValue(value);
	if (serialized === null) return '';

	const text = serialized instanceof Date ? serialized.toISOString() : String(serialized);
	const safeText = typeof serialized === 'string' && /^\s*[=+\-@]/.test(text) ? `'${text}` : text;
	return /[",\r\n]/.test(safeText) ? `"${safeText.replaceAll('"', '""')}"` : safeText;
}

async function getExcelBlob(data: DownloadData): Promise<Blob> {
	const ExcelJS = await import('exceljs');
	const workbook = new ExcelJS.Workbook();
	const worksheet = workbook.addWorksheet('Data');

	worksheet.columns = data.headers.map((header) => ({
		header: header.label,
		key: header.id,
		width: Math.max(12, Math.min(40, header.label.length + 2))
	}));

	for (const row of data.rows) {
		worksheet.addRow(
			Object.fromEntries(
				data.headers.map((header) => [header.id, serializeValue(row[header.id])])
			)
		);
	}

	worksheet.getRow(1).font = { bold: true };

	const buffer = await workbook.xlsx.writeBuffer();
	return new Blob([new Uint8Array(buffer)], {
		type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
	});
}

async function getJsonBlob(data: DownloadData): Promise<Blob> {
	return new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
}

async function getCsvBlob(data: DownloadData): Promise<Blob> {
	const header = data.headers.map(({ label }) => serializeCsvValue(label)).join(',');
	const rows = data.rows.map((row) =>
		data.headers.map(({ id }) => serializeCsvValue(row[id])).join(',')
	);
	const csv = `\uFEFF${[header, ...rows].join('\r\n')}`;

	return new Blob([csv], { type: 'text/csv;charset=utf-8' });
}

export const downloadFormats: DownloadFormatRegistry = {
	excel: {
		label: 'Excel',
		icon: 'file-spreadsheet',
		extension: 'xlsx',
		mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
		getBlob: getExcelBlob
	},
	json: {
		label: 'JSON',
		icon: 'braces',
		extension: 'json',
		mimeType: 'application/json',
		getBlob: getJsonBlob
	},
	csv: {
		label: 'CSV',
		icon: 'table-properties',
		extension: 'csv',
		mimeType: 'text/csv;charset=utf-8',
		getBlob: getCsvBlob
	}
};

export type DownloadFormatKey = keyof typeof downloadFormats;

function formatTimestamp(date: Date): string {
	const parts = [
		date.getFullYear(),
		String(date.getMonth() + 1).padStart(2, '0'),
		String(date.getDate()).padStart(2, '0'),
		'_',
		String(date.getHours()).padStart(2, '0'),
		String(date.getMinutes()).padStart(2, '0'),
		String(date.getSeconds()).padStart(2, '0')
	];

	return parts.join('');
}

export function buildDownloadFilename(
	filename: string,
	extension: string,
	filteredOnly: boolean,
	date = new Date()
): string {
	const base =
		filename
			.trim()
			.replace(/\.[^/.]+$/, '')
			.replace(/[^a-zA-Z0-9_-]+/g, '_')
			.split('_')
			.filter(Boolean)
			.join('_') || 'table';
	const filteredSuffix = filteredOnly ? '_filtered' : '';

	return `${base}${filteredSuffix}_${formatTimestamp(date)}.${extension}`;
}
