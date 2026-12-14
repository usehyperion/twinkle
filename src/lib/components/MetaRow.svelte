<script lang="ts">
	import type { Snippet } from "svelte";

	interface RowItem {
		label: string;
		value: string | Snippet;
		href?: string;
	}

	interface Props {
		items: RowItem[];
	}

	let { items }: Props = $props();
</script>

<dl
	class="my-8 grid grid-cols-2 gap-y-3 border-y border-rule py-3.5 sm:grid-cols-[repeat(auto-fit,minmax(8.75rem,1fr))] sm:gap-y-0"
>
	{#each items as item (item.label)}
		<div
			class="border-rule px-5 max-sm:odd:pl-0 max-sm:even:border-l sm:not-first:border-l sm:first:pl-0"
		>
			<dt class="text-ui text-ink-faint">{item.label}</dt>

			<dd class="mt-0.5 text-reading tabular-nums">
				{#if typeof item.value === "string"}
					{#if item.href}
						<a class="link" href={item.href}>{item.value}</a>
					{:else}
						{item.value}
					{/if}
				{:else}
					{@render item.value()}
				{/if}
			</dd>
		</div>
	{/each}
</dl>
