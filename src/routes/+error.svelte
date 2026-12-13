<script lang="ts">
	import { page } from "$app/state";

	import DitherMark from "#lib/components/DitherMark.svelte";
	import Page from "#lib/components/Page.svelte";
	import PageHeader from "#lib/components/PageHeader.svelte";
</script>

<svelte:head>
	<title>{page.status === 404 ? "Not found" : "Error"} · twinkle</title>
</svelte:head>

<Page>
	<div class="mt-10 mb-7 text-ink-faint">
		<DitherMark size={72} grid={36} label="" />
	</div>

	<PageHeader title={page.status === 404 ? "Nothing shines here." : "Something went wrong."}>
		{#snippet lede()}
			<p>
				{page.error?.message ?? "This page doesn't exist."}

				{#if page.status === 404}
					Press <kbd>/</kbd> to search the schema, or go to the
					<a href="/reference">reference</a>.
				{/if}
			</p>
		{/snippet}
	</PageHeader>
</Page>
