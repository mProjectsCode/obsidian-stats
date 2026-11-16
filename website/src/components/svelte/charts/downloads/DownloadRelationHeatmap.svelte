<script lang="ts" generics="T extends { downloads: number }">
	import { Plot, Rect } from 'svelteplot';
	import { binDownloads, DOWNLOAD_DOMAIN, type DownloadHeatmapBin } from '../../../../utils/downloadHeatmap';

	interface Props {
		dataPoints: T[];
		xValue: (point: T) => number;
		xLabel: string;
		xType?: 'log' | 'utc';
	}

	const { dataPoints, xValue, xLabel, xType = 'log' }: Props = $props();
	const heatmap = $derived(
		binDownloads(
			dataPoints.map(point => ({ x: xValue(point), downloads: point.downloads })),
			xType,
		),
	);
	const colorBands = [
		{ min: 1, label: '1', color: '#440154' },
		{ min: 2, label: '2–4', color: '#482878' },
		{ min: 5, label: '5–9', color: '#3e4989' },
		{ min: 10, label: '10–24', color: '#31688e' },
		{ min: 25, label: '25–49', color: '#26828e' },
		{ min: 50, label: '50–99', color: '#1f9e89' },
		{ min: 100, label: '100–249', color: '#35b779' },
		{ min: 250, label: '250–499', color: '#6ece58' },
		{ min: 500, label: '500+', color: '#fde725' },
	];
	let hoveredBin = $state<DownloadHeatmapBin>();

	const countFormat = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });
	const dateFormat = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' });
	const formatIntegerTick = (value: unknown) => (typeof value === 'number' && Number.isInteger(value) ? countFormat.format(value) : '');
	const formatIntegerRange = (lower: number, upper: number, includesUpper: boolean) => {
		// Bins include their lower edge; only the final bin includes its upper edge.
		const first = Math.ceil(lower);
		const last = includesUpper ? Math.floor(upper) : Math.ceil(upper) - 1;
		return first === last ? countFormat.format(first) : `${countFormat.format(first)} – ${countFormat.format(last)}`;
	};
	const formatXRange = (bin: DownloadHeatmapBin) =>
		xType === 'utc'
			? `${dateFormat.format(new Date(bin.x1))} – ${dateFormat.format(new Date(bin.x2))}`
			: formatIntegerRange(bin.x1, bin.x2, bin.x2 === heatmap.xDomain?.[1]);
</script>

<div class="download-heatmap">
	<div class="heatmap-legend">
		<div>Plugins per cell</div>
		<div class="legend-bands">
			{#each colorBands as band}
				<div class="legend-band">
					<span class="legend-swatch" style:background-color={band.color}></span>
					<span>{band.label}</span>
				</div>
			{/each}
		</div>
	</div>
	<Plot
		grid
		x={{ label: `${xLabel} →`, type: xType, domain: heatmap.xDomain, ...(xType === 'log' ? { tickFormat: formatIntegerTick } : {}) }}
		y={{ label: '↑ Downloads', type: 'log', domain: DOWNLOAD_DOMAIN, tickFormat: formatIntegerTick }}
		color={{ type: 'threshold', domain: colorBands.slice(1).map(band => band.min), scheme: colorBands.map(band => band.color) }}
	>
		<Rect
			data={heatmap.bins}
			x1="x1"
			x2="x2"
			y1="y1"
			y2="y2"
			fill="count"
			class="heatmap-cells"
			onpointerenter={(_, bin) => (hoveredBin = bin)}
			onpointerleave={() => (hoveredBin = undefined)}
		/>
		<Rect
			data={hoveredBin ? [hoveredBin] : []}
			x1="x1"
			x2="x2"
			y1="y1"
			y2="y2"
			fill={{ value: 'none', scale: null }}
			stroke="var(--sl-color-text)"
			strokeWidth={1.5}
			class="bin-highlight"
		/>
	</Plot>
	<p class="bin-details">
		{#if hoveredBin}
			<strong>{countFormat.format(hoveredBin.count)} {hoveredBin.count === 1 ? 'plugin' : 'plugins'}</strong>
			· {xLabel}: {formatXRange(hoveredBin)}
			· Downloads: {formatIntegerRange(hoveredBin.y1, hoveredBin.y2, hoveredBin.y2 === DOWNLOAD_DOMAIN[1])}
		{:else}
			Hover a cell to see its values.
		{/if}
	</p>
</div>

<style>
	.download-heatmap {
		margin-block: 1.5rem 2rem;
	}

	.bin-details {
		font-size: var(--sl-text-sm);
	}

	.heatmap-legend {
		margin-block: 1rem;
		font-size: 0.7rem;
	}

	.legend-bands {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
		margin-top: 0.25rem;
	}

	.heatmap-legend .legend-band {
		display: flex;
		flex-direction: column;
		gap: 0.15rem;
		min-width: 3.25rem;
		margin: 0;
	}

	.legend-swatch {
		height: 0.75rem;
	}

	.bin-details {
		min-height: 3em;
		color: var(--sl-color-gray-2);
	}

	.download-heatmap :global(.bin-highlight) {
		pointer-events: none;
	}
</style>
