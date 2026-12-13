<script lang="ts">
	import type { Snippet } from "svelte";

	interface Props {
		title: string;
		count?: number;
		children: Snippet;
	}

	let { title, count, children }: Props = $props();
</script>

<section class="not-first:mt-8">
	<h2 class="mb-2.5 flex items-baseline gap-2 text-reading">
		{title}

		{#if count !== undefined}
			<span class="font-mono text-detail text-ink-faint">{count}</span>
		{/if}
	</h2>
	{@render children()}
</section>
