<script lang="ts">
	import { ditherStar } from "#lib/dither.ts";

	let {
		size = 28,
		grid = 28,
		label = "twinkle",
	}: { size?: number; grid?: number; label?: string } = $props();

	const runs = $derived(ditherStar(grid, { spike: 0.07, reach: 0.42 }));
</script>

<svg
	width={size}
	height={size}
	viewBox="0 0 {grid} {grid}"
	shape-rendering="crispEdges"
	role="img"
	aria-label={label}
	class="block fill-current"
>
	{#each runs as [x, y, w] (`${x},${y}`)}
		<rect {x} {y} width={w} height="1" />
	{/each}
</svg>
