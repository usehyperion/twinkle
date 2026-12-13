<script lang="ts">
	import { Toggle } from "@ui-sdk/svelte/toggle";
	import { onMount } from "svelte";

	import { setTheme } from "#lib/site.ts";

	import Hint from "./Hint.svelte";
	import Icon from "./Icon.svelte";

	let dark = $state(false);

	onMount(() => {
		dark = document.documentElement.dataset.theme === "dark";
	});
</script>

<Hint label="Dark theme">
	{#snippet trigger(props)}
		<Toggle {...props} bind:pressed={dark} onPressedChange={setTheme} class="icon-btn">
			<Icon name="moon" class="dark:hidden" />
			<Icon name="sun" class="hidden dark:block" />
		</Toggle>
	{/snippet}
</Hint>
