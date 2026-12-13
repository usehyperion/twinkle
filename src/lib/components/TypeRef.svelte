<script lang="ts">
	interface Props {
		type: string;
		named: string;
	}

	let { type, named }: Props = $props();

	const at = $derived(type.indexOf(named));
</script>

<span class="font-mono whitespace-nowrap text-ink-faint">
	{type.slice(0, at)}<a href="/reference/{named}" class="text-accent hover:underline">{named}</a
	>{type.slice(at + named.length)}
</span>
