<script lang="ts">
	import type { Snippet } from "svelte";
	import {
		Tooltip,
		TooltipContent,
		TooltipShortcut,
		TooltipTrigger,
	} from "@ui-sdk/svelte/tooltip";

	interface Props {
		label: string;
		shortcut?: string;
		side?: "top" | "bottom" | "left" | "right";
		trigger: Snippet<[Record<string, unknown>]>;
	}

	let { label, shortcut, side = "bottom", trigger }: Props = $props();
</script>

<Tooltip delay={400} type="label" {shortcut}>
	<TooltipTrigger>
		{#snippet render({ props })}
			{@render trigger(props)}
		{/snippet}
	</TooltipTrigger>

	<TooltipContent
		{side}
		sideOffset={6}
		class="flex origin-(--transform-origin) items-center gap-2 rounded-control bg-ink px-2 py-1 text-detail text-paper transition-[opacity,scale] duration-100 data-ending-style:opacity-0 data-instant:transition-none data-starting-style:scale-95 data-starting-style:opacity-0"
	>
		{label}
		{#if shortcut}<TooltipShortcut class="font-mono text-caption opacity-70" />{/if}
	</TooltipContent>
</Tooltip>
