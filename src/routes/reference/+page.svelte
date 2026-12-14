<script lang="ts">
	import DomainList from "#lib/components/DomainList.svelte";
	import Page from "#lib/components/Page.svelte";
	import PageHeader from "#lib/components/PageHeader.svelte";

	let { data } = $props();
</script>

<svelte:head>
	<title>Reference · twinkle</title>
	<meta name="description" content="Every part of Twitch's GraphQL API, grouped into domains." />
</svelte:head>

<Page wide>
	<PageHeader title="Reference" class="mb-10">
		{#snippet lede()}
			<p>
				The schema is split into domains by what each part does. Start from a domain to see
				its queries and mutations, or press <kbd>/</kbd> to search for a type by name.
			</p>
		{/snippet}
	</PageHeader>
	<DomainList domains={data.domains} />
</Page>
