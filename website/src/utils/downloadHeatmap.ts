export const DOWNLOAD_DOMAIN: [number, number] = [1, 10_000_000];

export type DownloadHeatmapBin = {
	x1: number;
	x2: number;
	y1: number;
	y2: number;
	count: number;
};

// Equal intervals in log space make bins equally wide on logarithmic axes.
// Dates use equal intervals in elapsed time instead.
export function binDownloads(points: { x: number; downloads: number }[], xType: 'log' | 'utc') {
	const columns = 40;
	const rows = 28;
	const validPoints = points.filter(
		point => Number.isFinite(point.x) && (xType !== 'log' || point.x > 0) && Number.isFinite(point.downloads) && point.downloads > 0,
	);
	const forward = xType === 'log' ? Math.log10 : (value: number) => value;
	const inverse = xType === 'log' ? (value: number) => 10 ** value : (value: number) => value;

	let xMin = Infinity;
	let xMax = -Infinity;
	for (const point of validPoints) {
		xMin = Math.min(xMin, point.x);
		xMax = Math.max(xMax, point.x);
	}
	if (!validPoints.length) {
		return { bins: [] as DownloadHeatmapBin[], xDomain: undefined };
	}
	if (xMin === xMax) {
		// Keep a nonzero extent for a dataset with a single distinct x value.
		if (xType === 'log') {
			xMin /= Math.sqrt(10);
			xMax *= Math.sqrt(10);
		} else {
			xMin -= 43_200_000;
			xMax += 43_200_000;
		}
	}

	const xStart = forward(xMin);
	const xStep = (forward(xMax) - xStart) / columns;
	const yStart = Math.log10(DOWNLOAD_DOMAIN[0]);
	const yStep = (Math.log10(DOWNLOAD_DOMAIN[1]) - yStart) / rows;
	const xEdges = Array.from({ length: columns + 1 }, (_, index) => (index === 0 ? xMin : index === columns ? xMax : inverse(xStart + index * xStep)));
	const yEdges = Array.from({ length: rows + 1 }, (_, index) => 10 ** (yStart + index * yStep));
	const bins = new Map<number, DownloadHeatmapBin>();

	for (const point of validPoints) {
		// Match the scatterplots' visible download domain; do not fold outliers into edge bins.
		if (point.downloads < DOWNLOAD_DOMAIN[0] || point.downloads > DOWNLOAD_DOMAIN[1]) continue;
		// The final bin includes the maximum; other bins are [lower, upper).
		const column = Math.min(columns - 1, Math.max(0, Math.floor((forward(point.x) - xStart) / xStep)));
		const row = Math.min(rows - 1, Math.max(0, Math.floor((Math.log10(point.downloads) - yStart) / yStep)));
		const key = row * columns + column;
		const existing = bins.get(key);
		if (existing) {
			existing.count++;
		} else {
			bins.set(key, { x1: xEdges[column], x2: xEdges[column + 1], y1: yEdges[row], y2: yEdges[row + 1], count: 1 });
		}
	}

	return { bins: [...bins.values()], xDomain: [xMin, xMax] as [number, number] };
}
