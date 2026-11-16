<script lang="ts">
	import DistributionChart from '../DistributionChart.svelte';

	interface Props {
		dataPoints: number[];
	}

	const { dataPoints }: Props = $props();
</script>

<DistributionChart {dataPoints} xLabel="Days Since Last Update" xType="linear" interval={90} />
