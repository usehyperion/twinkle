<script lang="ts">
	import { Button } from "@ui-sdk/svelte/button";
	import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@ui-sdk/svelte/collapsible";
	import { compile } from "mdsvex/compile";
	import { create_highlight, language_loaders } from "mdsvex/highlight";

	import DeprecatedToggle from "#lib/components/DeprecatedToggle.svelte";
	import FieldRow from "#lib/components/FieldRow.svelte";
	import Icon from "#lib/components/Icon.svelte";
	import MetaRow from "#lib/components/MetaRow.svelte";
	import Page from "#lib/components/Page.svelte";
	import PageHeader from "#lib/components/PageHeader.svelte";
	import Pager from "#lib/components/Pager.svelte";
	import RailSection from "#lib/components/RailSection.svelte";
	import { DOMAIN_BY_SLUG, DOMAINS } from "#lib/domains.ts";
	import { KIND_GLYPH, KIND_LABEL } from "#lib/types.ts";

	let { data } = $props();

	const highlighter = create_highlight({
		languages: {
			graphql: await language_loaders.graphql!(),
		},
	});

	const type = $derived(data.type);
	const domain = $derived(DOMAIN_BY_SLUG.get(type.domain)!);
	const members = $derived(type.fields ?? type.values ?? []);
	const countLabel = $derived.by(() => {
		if (type.values) {
			return "Values";
		}

		if (type.members) {
			return "Members";
		}

		return type.kind === "input" ? "Input fields" : "Fields";
	});

	// Root types are long; group their fields under the domain that owns each one.
	const rootGroups = $derived(
		data.isRoot
			? DOMAINS.map((d) => ({
					domain: d,
					fields: (type.fields ?? []).filter((f) => f.domain === d.slug),
				})).filter((g) => g.fields.length)
			: [],
	);

	const sdl = $derived.by(() => {
		const compiled = compile(`\`\`\`graphql\n${data.sdl}\n\`\`\``, {
			highlight: highlighter,
		});

		return compiled.code;
	});

	function opAnchor(slug: string, operation: string) {
		const [root = "", field = ""] = operation.split(".");
		return `/domains/${slug}#${root.toLowerCase()}-${field}`;
	}

	let showAllUses = $state(false);
	const USE_LIMIT = 24;
	const uses = $derived(showAllUses ? type.usedBy : type.usedBy.slice(0, USE_LIMIT));
	const VIA_NOTE = {
		field: undefined,
		argument: "arg",
		member: "union",
		implements: "interface",
	} as const;

	const metaItems = $derived([
		{ label: "Kind", value: KIND_LABEL[type.kind] },
		{ label: "Domain", value: domain.title, href: `/domains/${domain.slug}` },
		{ label: countLabel, value: String(type.members?.length ?? members.length) },
		type.operation
			? {
					label: "Belongs to",
					value: type.operation,
					href: opAnchor(type.domain, type.operation),
				}
			: {
					label: "Used by",
					value: `${type.usedBy.length} ${type.usedBy.length === 1 ? "place" : "places"}`,
				},
	]);

	const sectionLabel = "label-caps mb-1.5";
	const chip =
		"inline-block rounded-control border border-rule bg-raised px-2.5 py-1 font-mono text-ui transition-colors hover:border-rule-strong";
	const indexLink =
		"block truncate py-0.75 font-mono text-detail text-ink-muted transition-colors hover:text-ink";
</script>

<svelte:head>
	<title>{type.name} · twinkle</title>
	<meta
		name="description"
		content="{KIND_LABEL[type.kind]} {type.name} in Twitch's GraphQL API ({domain.title})."
	/>
</svelte:head>

<Page>
	<PageHeader title={type.name}>
		{#snippet eyebrow()}
			<a class="text-ink-muted transition-colors hover:text-ink" href="/domains/{domain.slug}"
				>{domain.title}</a
			>
			<span aria-hidden="true">/</span>
			<span
				class="inline-grid size-4.5 place-items-center rounded-tag border border-rule font-mono text-[0.6875rem] leading-none"
				>{KIND_GLYPH[type.kind]}</span
			>{KIND_LABEL[type.kind]}
		{/snippet}
		{#snippet lede()}
			{#if type.html}
				{@html type.html}
			{:else}
				<p class="text-ink-faint">
					The schema has no description for this {KIND_LABEL[type.kind].toLowerCase()}.
				</p>
			{/if}
		{/snippet}
	</PageHeader>

	{#if data.canTry || type.deprecatedCount}
		<div class="mt-6 flex flex-wrap items-center gap-4">
			{#if data.canTry}
				<a class="btn btn-primary" href="/playground?type={type.name}">
					Open in playground <Icon name="arrowUpRight" size={16} />
				</a>
			{/if}
			{#if type.deprecatedCount}
				<DeprecatedToggle count={type.deprecatedCount} />
			{/if}
		</div>
	{/if}

	<MetaRow items={metaItems} />

	{#if data.isRoot}
		{#each rootGroups as group (group.domain.slug)}
			<section class="mt-10">
				<h2 id="group-{group.domain.slug}" class={sectionLabel}>
					<a class="hover:text-ink" href="/domains/{group.domain.slug}"
						>{group.domain.title}</a
					>
				</h2>

				{#each group.fields as field (field.name)}
					<FieldRow {field} playground="/playground?op={type.name}.{field.name}" />
				{/each}
			</section>
		{/each}
	{:else if type.fields}
		<section class="mt-10">
			<h2 class={sectionLabel}>{countLabel}</h2>

			{#each type.fields as field (field.name)}
				<FieldRow {field} />
			{/each}
		</section>
	{:else if type.values}
		<section class="mt-10">
			<h2 class={sectionLabel}>Values</h2>

			{#each type.values as value (value.name)}
				<div
					id={value.name}
					class={[
						"scroll-mt-4 border-t border-rule py-3 target:-mx-4 target:bg-accent-wash target:px-4",
						value.deprecated && "is-deprecated",
					]}
				>
					<a class="font-mono text-body font-medium" href="#{value.name}">{value.name}</a>

					{#if value.deprecated}
						<p class="mt-1 text-ui text-warn">
							Deprecated: {value.deprecated}
						</p>
					{/if}

					{#if value.html}
						<div class="rich mt-1 text-body text-ink-muted">
							{@html value.html}
						</div>
					{/if}
				</div>
			{/each}
		</section>
	{:else if type.members}
		<section class="mt-10">
			<h2 class={sectionLabel}>Members</h2>
			<p class="text-ink-faint">A field of this type returns one of these:</p>

			<ul class="mt-3 flex flex-wrap gap-2">
				{#each type.members as member (member)}
					<li><a class={chip} href="/reference/{member}">{member}</a></li>
				{/each}
			</ul>
		</section>
	{:else if type.kind === "scalar"}
		<section class="mt-10">
			<h2 class={sectionLabel}>Serialization</h2>

			<p class="text-ink-faint">
				Sent and received as a JSON value. The schema doesn't specify a format beyond its
				description.
			</p>
		</section>
	{/if}

	{#if type.implementations?.length}
		<section class="mt-10">
			<h2 class={sectionLabel}>Implemented by</h2>

			<ul class="mt-3 flex flex-wrap gap-2">
				{#each type.implementations as impl (impl)}
					<li><a class={chip} href="/reference/{impl}">{impl}</a></li>
				{/each}
			</ul>
		</section>
	{/if}

	<Collapsible class="mt-12 border-t border-rule pt-4">
		<CollapsibleTrigger
			class="group flex items-center gap-1.5 text-body text-ink-muted transition-colors hover:text-ink"
		>
			<Icon
				name="arrowRight"
				size={14}
				class="transition-transform group-data-open:rotate-90"
			/>
			View SDL
		</CollapsibleTrigger>

		<CollapsiblePanel class="prose [&>pre]:mt-2.5 [&>pre]:mb-0 [&>pre]:max-h-120">
			{@html sdl}
		</CollapsiblePanel>
	</Collapsible>

	<Pager
		label="Neighboring types in {domain.title}"
		mono
		prev={data.prev && { href: `/reference/${data.prev.name}`, label: data.prev.name }}
		next={data.next && { href: `/reference/${data.next.name}`, label: data.next.name }}
	/>

	{#snippet rail()}
		{#if data.isRoot}
			<RailSection title="Domains">
				<ul>
					{#each rootGroups as group (group.domain.slug)}
						<li>
							<a
								class="flex justify-between py-0.75 text-body text-ink-muted transition-colors hover:text-ink"
								href="#group-{group.domain.slug}"
								>{group.domain.title}
								<span class="font-mono text-detail text-ink-faint"
									>{group.fields.length}</span
								></a
							>
						</li>
					{/each}
				</ul>
			</RailSection>
		{:else}
			{#if members.length}
				<RailSection title="On this page">
					<ul>
						{#each members as m (m.name)}
							<li class={m.deprecated && "is-deprecated"}>
								<a class={indexLink} href="#{m.name}">{m.name}</a>
							</li>
						{/each}
					</ul>
				</RailSection>
			{/if}

			{#if type.interfaces?.length}
				<RailSection title="Implements">
					<ul>
						{#each type.interfaces as iface (iface)}
							<li><a class={indexLink} href="/reference/{iface}">{iface}</a></li>
						{/each}
					</ul>
				</RailSection>
			{/if}

			<RailSection title="Used by" count={type.usedBy.length}>
				{#if type.usedBy.length}
					<ul>
						{#each uses as use (`${use.type}.${use.field}.${use.via}`)}
							<li class="flex items-baseline gap-1.5">
								<a
									class={["min-w-0", indexLink]}
									href="/reference/{use.type}{use.field ? `#${use.field}` : ''}"
								>
									{use.type}{#if use.field}<span class="text-ink-faint"
											>.{use.field}</span
										>{/if}
								</a>
								{#if VIA_NOTE[use.via]}<span
										class="shrink-0 text-caption text-ink-faint"
										>{VIA_NOTE[use.via]}</span
									>{/if}
							</li>
						{/each}
					</ul>
					{#if type.usedBy.length > USE_LIMIT}
						<Button
							class="mt-2.5 btn btn-sm"
							onclick={() => (showAllUses = !showAllUses)}
						>
							{showAllUses ? "Show fewer" : `Show all ${type.usedBy.length}`}
						</Button>
					{/if}
				{:else}
					<p class="text-ui text-ink-faint">Nothing in the schema refers to this type.</p>
				{/if}
			</RailSection>
		{/if}
	{/snippet}
</Page>
