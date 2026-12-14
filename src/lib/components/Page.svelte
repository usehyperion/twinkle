<script lang="ts">
	import type { Snippet } from "svelte";

	interface Props {
		children: Snippet;
		rail?: Snippet;
		wide?: boolean;
	}

	let { children, rail, wide = false }: Props = $props();
</script>

<div
	class={[
		"grid min-h-dvh grid-cols-1",
		rail && "lg:grid-cols-[minmax(0,1fr)_var(--spacing-rail)]",
	]}
>
	<article
		class={[
			"mx-auto w-full px-5 pt-8 pb-14 sm:px-12 sm:pt-14 sm:pb-20",
			wide ? "max-w-page-wide" : "max-w-page",
		]}
	>
		{@render children()}
	</article>

	{#if rail}
		<aside class="border-t border-rule lg:border-t-0 lg:border-l">
			<div
				class="mx-auto max-w-page px-5 pt-7 pb-12 sm:px-12 sm:pt-8 sm:pb-14 lg:sticky lg:top-0 lg:max-h-dvh lg:scrollbar-thin lg:overflow-y-auto lg:px-6 lg:pt-10 lg:pb-8"
			>
				{@render rail()}
			</div>
		</aside>
	{/if}
</div>
