<script lang="ts">
	import type { DownloadRelationReleaseDateDataPoint } from '../../../../utils/dataUrlTypes';
	import ChartWrapper from '../../ChartWrapper.svelte';
	import DownloadRelationHeatmap from './DownloadRelationHeatmap.svelte';
</script>

<ChartWrapper dataUrl="/obsidian-stats/data/plugins/stats/downloads-relation-release-date.json">
	{#snippet children(data: DownloadRelationReleaseDateDataPoint[] | undefined)}
		<DownloadRelationHeatmap dataPoints={data ?? []} xValue={point => new Date(point.date).getTime()} xLabel="Release Date" xType="utc" />
	{/snippet}
</ChartWrapper>
