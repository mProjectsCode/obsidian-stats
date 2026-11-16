<script lang="ts">
	import type { DownloadRelationLocDataPoint } from '../../../../utils/dataUrlTypes';
	import ChartWrapper from '../../ChartWrapper.svelte';
	import DownloadRelationHeatmap from './DownloadRelationHeatmap.svelte';
</script>

<ChartWrapper dataUrl="/obsidian-stats/data/plugins/stats/downloads-relation-loc.json">
	{#snippet children(data: DownloadRelationLocDataPoint[] | undefined)}
		<DownloadRelationHeatmap dataPoints={data ?? []} xValue={point => point.total_loc} xLabel="Total Lines of Code" />
	{/snippet}
</ChartWrapper>
