<script lang="ts">
	import Icon from "./Icon.svelte";

	interface Link {
		href: string;
		label: string;
	}

	interface Props {
		label: string;
		prev?: Link;
		next?: Link;
		mono?: boolean;
	}

	let { label, prev, next, mono = false }: Props = $props();

	const text = $derived([
		"flex items-center gap-1.5 truncate transition-colors group-hover:text-accent",
		mono ? "font-mono text-body" : "text-reading",
	]);
</script>

{#if prev || next}
	<nav aria-label={label} class="mt-14 flex justify-between gap-4 border-t border-rule pt-5">
		{#if prev}
			<a href={prev.href} class="group flex min-w-0 flex-col gap-0.5">
				<span class="text-ui text-ink-faint">Previous</span>
				<span class={text}><Icon name="arrowLeft" size={16} />{prev.label}</span>
			</a>
		{/if}

		{#if next}
			<a href={next.href} class="group ml-auto flex min-w-0 flex-col items-end gap-0.5">
				<span class="text-ui text-ink-faint">Next</span>
				<span class={text}>{next.label}<Icon name="arrowRight" size={16} /></span>
			</a>
		{/if}
	</nav>
{/if}
