<script lang="ts">
	import { Button } from "@ui-sdk/svelte/button";

	import { copyText } from "#lib/site.ts";

	import Icon from "./Icon.svelte";

	interface Props {
		label: string;
		value: string;
	}

	let { label, value }: Props = $props();
	let copied = $state(false);

	async function copy() {
		copied = await copyText(value);
		setTimeout(() => (copied = false), 1600);
	}
</script>

<div class="flex min-w-0 flex-col gap-1.5">
	<span class="text-ui text-ink-faint">{label}</span>

	<Button
		onclick={copy}
		aria-label="Copy {label}: {value}"
		class="flex w-full min-w-0 items-center justify-between gap-2.5 rounded-control border border-rule bg-raised px-2.5 py-2 text-left transition-colors hover:border-rule-strong"
	>
		<code class="min-w-0 truncate text-detail">{value.replace(/^https:\/\//, "")}</code>
		<Icon name={copied ? "check" : "copy"} size={15} class="text-ink-faint" />
	</Button>
</div>
