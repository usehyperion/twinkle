<script lang="ts">
	import CopyField from "#lib/components/CopyField.svelte";
	import DitherMark from "#lib/components/DitherMark.svelte";
	import DitherStar from "#lib/components/DitherStar.svelte";
	import DomainList from "#lib/components/DomainList.svelte";
	import Icon from "#lib/components/Icon.svelte";
	import MetaRow from "#lib/components/MetaRow.svelte";
	import Page from "#lib/components/Page.svelte";
	import RailSection from "#lib/components/RailSection.svelte";
	import { REPO, SITE } from "#lib/site.ts";

	let { data } = $props();

	function n(v: number) {
		return v.toLocaleString("en-US");
	}
</script>

<svelte:head>
	<title>twinkle · Twitch's GraphQL API, written down</title>
	<meta
		name="description"
		content="An unofficial, browsable reference for Twitch's GraphQL API, with an introspection endpoint for your tooling."
	/>
</svelte:head>

<Page>
	<div class="-mx-6 -mt-4 mb-12 h-[clamp(16.25rem,42vw,28.75rem)]">
		<DitherStar cell={3} />
	</div>

	<p class="mb-3 flex items-center gap-2 text-ink-muted">
		<DitherMark size={16} label="" /> twinkle
	</p>
	<h1 class="max-w-[18ch] text-hero tracking-display text-balance">
		Twitch's GraphQL API, written&nbsp;down.
	</h1>

	<div class="mt-7 flex flex-wrap gap-2.5">
		<a class="btn btn-primary" href="/reference"
			>Browse the reference <Icon name="arrowRight" size={16} /></a
		>
		<a class="btn" href="/playground">Open playground</a>
		<a class="btn" href={REPO}><Icon name="github" size={16} /> GitHub</a>
	</div>

	<MetaRow
		items={[
			{ label: "Definitions", value: n(data.stats.definitions) },
			{ label: "Queries", value: n(data.stats.queries) },
			{ label: "Mutations", value: n(data.stats.mutations) },
			{ label: "Domains", value: String(data.stats.domains) },
		]}
	/>

	<div class="rich grid gap-x-10 text-reading sm:grid-cols-2 [&_p]:mt-0 [&_p]:mb-4">
		<div>
			<p>
				Twitch's website and apps talk to <code>gql.twitch.tv</code>, a GraphQL API that
				Twitch doesn't document. twinkle is a hand-kept copy of its schema: the types,
				fields, and operations that have been seen working, sorted into domains like chat,
				moderation, and channel points.
			</p>
			<p>
				Point your GraphQL tooling at <code>/gql</code> to get types and autocomplete for the
				requests you send to Twitch. twinkle only describes the API. It doesn't proxy requests
				or run queries against Twitch.
			</p>
		</div>
		<div>
			<p>
				The name comes from Twitch GQL, shortened to <em>twgql</em>. Drop the g and you get
				<em>twql</em>, and if the q sounds like a k, that's twinkle.
			</p>
			<p>
				It started as the schema behind <a href="https://github.com/usehyperion/hyperion"
					>Hyperion</a
				>, a chat client for Twitch, and it's open to anyone building on Twitch. If a field
				is missing or wrong,
				<a href="/docs/contributing">add it</a>.
			</p>
		</div>
	</div>

	<h2 class="mt-14 mb-4 text-title tracking-snug">Domains</h2>
	<DomainList domains={data.domains} />

	{#snippet rail()}
		<RailSection title="Endpoints">
			<div class="grid grid-cols-[minmax(0,1fr)] gap-3.5">
				<CopyField label="Introspection" value="{SITE}/gql" />
				<CopyField label="Schema file (SDL)" value="{SITE}/schema.graphql" />
			</div>
		</RailSection>

		<RailSection title="With gql.tada">
			<pre class="code-block"><code
					>{`"plugins": [{
  "name": "gql.tada/ts-plugin",
  "schema": "${SITE}/gql",
  "tadaOutputLocation":
    "./src/graphql-env.d.ts"
}]`}</code
				></pre>
			<a
				class="mt-3 inline-flex items-center gap-1.5 text-ui text-ink-muted transition-colors hover:text-ink"
				href="/docs/getting-started"
				>More setups in Getting started <Icon name="arrowRight" size={14} /></a
			>
		</RailSection>
	{/snippet}
</Page>
