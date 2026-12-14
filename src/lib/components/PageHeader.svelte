<script lang="ts">
	import type { Snippet } from "svelte";

	interface Props {
		title: string;
		eyebrow?: Snippet;
		lede?: Snippet;
		class?: string;
	}

	let { title, eyebrow, lede, class: className }: Props = $props();
</script>

<header class={className}>
	{#if eyebrow}
		<p class="mb-3.5 flex items-center gap-2 text-body text-ink-faint">{@render eyebrow()}</p>
	{/if}

	<h1 class="text-display tracking-display wrap-anywhere">{title}</h1>

	{#if lede}
		<div class="rich mt-4 max-w-measure text-lede text-ink-muted">{@render lede()}</div>
	{/if}
</header>
