<script lang="ts">
	import type { TypeKind } from "#lib/types.ts";
	import FieldRow from "#lib/components/FieldRow.svelte";
	import MetaRow from "#lib/components/MetaRow.svelte";
	import Page from "#lib/components/Page.svelte";
	import PageHeader from "#lib/components/PageHeader.svelte";
	import Pager from "#lib/components/Pager.svelte";
	import RailSection from "#lib/components/RailSection.svelte";
	import { KIND_LABEL } from "#lib/types.ts";

	let { data } = $props();

	const KIND_ORDER: TypeKind[] = ["object", "interface", "union", "enum", "input", "scalar"];
	const PLURAL: Record<TypeKind, string> = {
		object: "Types",
		interface: "Interfaces",
		union: "Unions",
		enum: "Enums",
		input: "Inputs",
		scalar: "Scalars",
	};

	const groups = $derived(
		KIND_ORDER.map((kind) => ({
			kind,
			types: data.nav.types.filter((t) => t.kind === kind),
		})).filter((g) => g.types.length),
	);

	const sectionLabel = "label-caps mb-1.5";
	const indexLink =
		"block truncate py-0.5 font-mono text-detail text-ink-muted transition-colors hover:text-ink";
</script>

<svelte:head>
	<title>{data.domain.title} · twinkle</title>
	<meta
		name="description"
		content="{data.domain.title} in Twitch's GraphQL API: {data.domain.blurb}"
	/>
</svelte:head>

<Page>
	<PageHeader title={data.domain.title}>
		{#snippet eyebrow()}
			<a class="text-ink-muted transition-colors hover:text-ink" href="/reference">
				Reference
			</a>
			<span aria-hidden="true">/</span> Domain
		{/snippet}
		{#snippet lede()}<p>{data.domain.blurb}</p>{/snippet}
	</PageHeader>

	<MetaRow
		items={[
			{ label: "Queries", value: String(data.queries.length) },
			{ label: "Mutations", value: String(data.mutations.length) },
			{ label: "Types", value: String(data.nav.types.length) },
			{ label: "Inputs & payloads", value: String(data.ownedTypes) },
		]}
	/>

	{#if data.queries.length}
		<section class="mt-11">
			<h2 class={sectionLabel}>Queries</h2>

			{#each data.queries as field (field.name)}
				<FieldRow
					{field}
					id="query-{field.name}"
					playground="/playground?op=Query.{field.name}"
				/>
			{/each}
		</section>
	{/if}

	{#if data.mutations.length}
		<section class="mt-11">
			<h2 class={sectionLabel}>Mutations</h2>

			{#each data.mutations as field (field.name)}
				<FieldRow
					{field}
					id="mutation-{field.name}"
					playground="/playground?op=Mutation.{field.name}"
				/>
			{/each}
		</section>
	{/if}

	{#if !data.queries.length && !data.mutations.length}
		<p class="mt-11 text-ink-faint">
			No root fields live in this domain. Its types are reached through fields in other
			domains.
		</p>
	{/if}

	<section class="mt-11">
		<h2 class={sectionLabel}>Types</h2>

		<p class="mb-5 text-ui text-ink-faint">
			Inputs, payloads, and errors that belong to a single mutation are linked from that
			mutation instead of listed here.
		</p>

		<div
			class="grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-x-8 gap-y-7 border-t border-rule pt-5"
		>
			{#each groups as group (group.kind)}
				<div>
					<h3 class="mb-2 flex items-baseline gap-2 font-medium">
						{PLURAL[group.kind]}
						<span class="font-mono text-detail font-normal text-ink-faint"
							>{group.types.length}</span
						>
					</h3>

					<ul>
						{#each group.types as type (type.name)}
							<li>
								<a class={indexLink} href="/reference/{type.name}">{type.name}</a>
							</li>
						{/each}
					</ul>
				</div>
			{/each}
		</div>
	</section>

	<Pager
		label="Neighboring domains"
		prev={data.prev && { href: `/domains/${data.prev.slug}`, label: data.prev.title }}
		next={data.next && { href: `/domains/${data.next.slug}`, label: data.next.title }}
	/>

	{#snippet rail()}
		{#if data.queries.length}
			<RailSection title="Queries" count={data.queries.length}>
				<ul>
					{#each data.queries as q (q.name)}
						<li class={q.deprecated && "is-deprecated"}>
							<a class={indexLink} href="#query-{q.name}">{q.name}</a>
						</li>
					{/each}
				</ul>
			</RailSection>
		{/if}

		{#if data.mutations.length}
			<RailSection title="Mutations" count={data.mutations.length}>
				<ul>
					{#each data.mutations as m (m.name)}
						<li class={m.deprecated && "is-deprecated"}>
							<a class={indexLink} href="#mutation-{m.name}">{m.name}</a>
						</li>
					{/each}
				</ul>
			</RailSection>
		{/if}

		{#if !data.queries.length && !data.mutations.length}
			<RailSection title="Kinds">
				<ul class="text-body text-ink-muted">
					{#each groups as group (group.kind)}
						<li>{KIND_LABEL[group.kind]}: {group.types.length}</li>
					{/each}
				</ul>
			</RailSection>
		{/if}
	{/snippet}
</Page>
