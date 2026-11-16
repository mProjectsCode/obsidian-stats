<script lang="ts">
	import { Plot, Rect } from 'svelteplot';
	import ChartWrapper from '../ChartWrapper.svelte';
	import { binDistribution } from '../../../utils/distribution';
	import { formatBytes, formatChartNumber } from '../../../utils/chartFormats';

	interface Props {
		dataPoints: number[];
		xLabel: string;
		xType?: 'log' | 'linear';
		interval?: number;
		valueFormat?: 'number' | 'bytes';
	}

	const { dataPoints, xLabel, xType = 'log', interval = 90, valueFormat = 'number' }: Props = $props();

	const distribution = $derived(binDistribution(dataPoints, xType, interval));
	let hoveredBin = $state<(typeof distribution.bins)[number]>();
	const formatValue = $derived(valueFormat === 'bytes' ? formatBytes : formatChartNumber);
	const percentFormat = new Intl.NumberFormat('en', { style: 'percent', maximumFractionDigits: 1 });
	const tickStep = $derived(valueFormat === 'bytes' ? 3 : 1);
	const ticks = $derived(
		xType === 'log' ? Array.from({ length: Math.floor(Math.log10(distribution.domain[1]) / tickStep) + 1 }, (_, index) => 10 ** (index * tickStep)) : undefined,
	);
	const formatRange = (bin: (typeof distribution.bins)[number]) => {
		const first = Math.ceil(bin.x1);
		const last = Math.ceil(bin.x2) - 1;
		return first === last ? formatValue(first) : `${formatValue(first)} – ${formatValue(last)}`;
	};
</script>

<ChartWrapper>
	<div class="distribution-chart">
		<Plot
			grid
			x={{ label: `${xLabel} →`, type: xType, domain: distribution.domain, ticks, tickFormat: formatValue }}
			y={{ label: '↑ Plugins', zero: true, tickFormat: formatChartNumber }}
		>
			<Rect
				data={distribution.bins}
				x1="x1"
				x2="x2"
				y1={0}
				y2="count"
				insetLeft={1}
				insetRight={1}
				fill="var(--sl-color-text-accent)"
				class="distribution-bars"
				onpointerenter={(_, bin) => (hoveredBin = bin)}
				onpointerleave={() => (hoveredBin = undefined)}
			/>
			<Rect
				data={hoveredBin ? [hoveredBin] : []}
				x1="x1"
				x2="x2"
				y1={0}
				y2="count"
				insetLeft={1}
				insetRight={1}
				fill="color-mix(in srgb, var(--sl-color-text-accent), var(--sl-color-white) 30%)"
				class="distribution-highlight"
			/>
		</Plot>
		<p class="distribution-details">
			{#if hoveredBin}
				<strong>{formatChartNumber(hoveredBin.count)} {hoveredBin.count === 1 ? 'plugin' : 'plugins'}</strong>
				({percentFormat.format(hoveredBin.count / (distribution.total || 1))}) · {xLabel}: {formatRange(hoveredBin)}
			{:else}
				Hover a bar to see its range, plugin count, and percentage.
			{/if}
		</p>
	</div>
</ChartWrapper>

<style>
	.distribution-details {
		min-height: 3em;
		font-size: var(--sl-text-sm);
		color: var(--sl-color-gray-2);
	}

	.distribution-chart :global(.distribution-highlight) {
		pointer-events: none;
	}
</style>
