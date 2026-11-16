<script lang="ts">
	import type { DownloadRelationVersionCountDataPoint } from '../../../../utils/dataUrlTypes';
	import ChartWrapper from '../../ChartWrapper.svelte';
	import DownloadRelationHeatmap from './DownloadRelationHeatmap.svelte';
</script>

<ChartWrapper dataUrl="/obsidian-stats/data/plugins/stats/downloads-relation-version-count.json">
	{#snippet children(data: DownloadRelationVersionCountDataPoint[] | undefined)}
		<DownloadRelationHeatmap dataPoints={data ?? []} xValue={point => point.version_count} xLabel="Releases" />
	{/snippet}
</ChartWrapper>
