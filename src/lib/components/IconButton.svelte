<script lang="ts">
	import { Button } from "@ui-sdk/svelte/button";

	import type { IconName } from "./Icon.svelte";
	import Hint from "./Hint.svelte";
	import Icon from "./Icon.svelte";

	interface Props {
		label: string;
		icon: IconName;
		onclick: () => void;
		shortcut?: string;
		class?: string;
	}

	let { label, icon, onclick, shortcut, class: className }: Props = $props();
</script>

<Hint {label} {shortcut}>
	{#snippet trigger(props)}
		<Button {...props} {onclick} class={["icon-btn", className]}><Icon name={icon} /></Button>
	{/snippet}
</Hint>
