<script lang="ts">
	import { Switch, SwitchThumb } from "@ui-sdk/svelte/switch";
	import { onMount } from "svelte";

	interface Props {
		count: number;
	}

	let { count }: Props = $props();
	let shown = $state(true);

	onMount(() => {
		shown = !document.documentElement.classList.contains("hide-deprecated");
	});

	function onCheckedChange(checked: boolean) {
		document.documentElement.classList.toggle("hide-deprecated", !checked);
		localStorage.hideDeprecated = checked ? "0" : "1";
	}
</script>

<label class="inline-flex h-control-sm items-center gap-2.5 text-detail text-ink-muted">
	<Switch
		bind:checked={shown}
		{onCheckedChange}
		class="relative h-4.5 w-8 shrink-0 rounded-pill border border-rule-strong bg-raised transition-colors data-checked:border-accent data-checked:bg-accent"
	>
		<SwitchThumb
			class="block size-3 translate-x-0.5 rounded-pill bg-rule-strong transition-[translate,background-color] data-checked:translate-x-3.75 data-checked:bg-paper"
		/>
	</Switch>

	Show {count} deprecated
</label>
