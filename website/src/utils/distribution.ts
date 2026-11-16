export function binDistribution(values: number[], type: 'log' | 'linear' = 'log', interval = 90) {
	const validValues = values.filter(value => Number.isFinite(value) && value >= (type === 'log' ? 1 : 0));
	let max = type === 'log' ? 1 : 0;
	for (const value of validValues) max = Math.max(max, value);
	// Logarithmic charts use two equal-width bins per decade. Linear charts
	// use fixed intervals and include zero (for plugins updated today).
	// Extend beyond the maximum so every value belongs to a [lower, upper) bin.
	const binIndex = type === 'log' ? (value: number) => Math.floor(Math.log10(value) * 2) : (value: number) => Math.floor(value / interval);
	const edge = type === 'log' ? (index: number) => 10 ** (index / 2) : (index: number) => index * interval;
	const binCount = binIndex(max) + 1;
	const bins = Array.from({ length: binCount }, (_, index) => ({
		x1: edge(index),
		x2: edge(index + 1),
		count: 0,
	}));
	for (const value of validValues) bins[binIndex(value)].count++;
	return { bins, total: validValues.length, domain: [edge(0), bins.at(-1)!.x2] as [number, number] };
}
