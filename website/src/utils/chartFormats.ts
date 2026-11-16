const compactFormat = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });
const sizeFormat = new Intl.NumberFormat('en', { maximumFractionDigits: 1 });
const byteUnits = ['B', 'KB', 'MB', 'GB', 'TB'];

export function formatChartNumber(value: unknown): string {
	return typeof value === 'number' ? compactFormat.format(value) : '';
}

export function formatBytes(value: unknown): string {
	if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) return '';
	const exponent = value === 0 ? 0 : Math.max(0, Math.min(Math.floor(Math.log10(value) / 3), byteUnits.length - 1));
	return `${sizeFormat.format(value / 1000 ** exponent)} ${byteUnits[exponent]}`;
}
