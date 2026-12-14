<script lang="ts">
	import type { Snippet } from "svelte";
	import { Button } from "@ui-sdk/svelte/button";
	import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@ui-sdk/svelte/collapsible";
	import { DialogTrigger } from "@ui-sdk/svelte/dialog";
	import { DrawerClose } from "@ui-sdk/svelte/drawer";

	import { page } from "$app/state";

	import type { NavDomain } from "#lib/types.ts";
	import { DOMAINS } from "#lib/domains.ts";
	import { copyText, REPO, SITE, toggleSidebar } from "#lib/site.ts";
	import { KIND_GLYPH, KIND_LABEL, KIND_TONE } from "#lib/types.ts";
	import { getUi } from "#lib/ui.svelte.ts";

	import DitherMark from "./DitherMark.svelte";
	import Hint from "./Hint.svelte";
	import Icon from "./Icon.svelte";
	import IconButton from "./IconButton.svelte";
	import ThemeToggle from "./ThemeToggle.svelte";

	interface Props {
		inDrawer?: boolean;
	}

	let { inDrawer = false }: Props = $props();

	const ui = getUi();

	const DOCS = [
		{ href: "/docs/getting-started", title: "Getting started" },
		{ href: "/docs/calling-twitch-gql", title: "Calling Twitch GQL" },
		{ href: "/docs/contributing", title: "Contributing" },
	];
	const GROUPS = ["docs", ...DOMAINS.map((d) => d.slug)];

	const current = $derived((page.data as { nav?: NavDomain }).nav);
	const path = $derived(page.url.pathname);
	let copied = $state(false);

	function typesFor(slug: string) {
		if (current?.slug === slug) {
			return current.types;
		}
		return ui.domains?.find((d) => d.slug === slug)?.types;
	}

	async function copyEndpoint() {
		copied = await copyText(`${SITE}/gql`);
		setTimeout(() => (copied = false), 1600);
	}

	const item =
		"flex min-h-8.5 w-full items-center gap-2 rounded-control px-2 py-1 text-left text-body transition-colors hover:bg-sunk aria-[current=page]:bg-sunk aria-[current=page]:shadow-marker";
	const child = `${item} min-h-7.5`;
	const groupPanel =
		"relative ml-3.75 pl-2 before:absolute before:top-0 before:bottom-3.5 before:left-0 before:border-l before:border-rule";

	function ariaCurrent(href: string) {
		return path === href ? "page" : undefined;
	}
</script>

{#snippet group(id: string, title: string, panel: Snippet)}
	<li>
		<Collapsible bind:open={() => ui.isOpen(id, current?.slug), (open) => ui.setOpen(id, open)}>
			<CollapsibleTrigger class="{item} group text-ink-muted">
				<span
					aria-hidden="true"
					class="inline-grid size-3.5 place-items-center rounded-tag border border-ink-faint font-mono text-[0.6875rem] leading-none text-ink-faint"
					><span class="group-data-open:hidden">+</span><span
						class="hidden group-data-open:inline">−</span
					></span
				>{title}
			</CollapsibleTrigger>

			<CollapsiblePanel>
				<ul class={groupPanel}>{@render panel()}</ul>
			</CollapsiblePanel>
		</Collapsible>
	</li>
{/snippet}

{#snippet docsPanel()}
	{#each DOCS as doc (doc.href)}
		<li>
			<a class={child} href={doc.href} aria-current={ariaCurrent(doc.href)}>
				<Icon name="doc" size={15} class="text-ink-muted" />{doc.title}
			</a>
		</li>
	{/each}
{/snippet}

<div class="mb-1 flex items-center gap-1">
	<a class="mr-auto" href="/" aria-label="twinkle home"><DitherMark size={30} /></a>
	<ThemeToggle />

	{#if inDrawer}
		<Hint label="Close menu">
			{#snippet trigger(props)}
				<DrawerClose {...props} class="icon-btn"><Icon name="close" /></DrawerClose>
			{/snippet}
		</Hint>
	{:else}
		<IconButton label="Hide sidebar" icon="sidebar" onclick={toggleSidebar} />
	{/if}
</div>

<p class="text-reading leading-[1.45] text-pretty text-ink-muted">
	<strong class="font-medium text-ink">twinkle</strong> is an unofficial, browsable reference for Twitch's
	GraphQL API, grouped by what each part of it does.
</p>

<Button class="btn self-start" onclick={copyEndpoint}>
	{copied ? "Copied endpoint" : "Copy endpoint"}
	<Icon name={copied ? "check" : "copy"} size={16} />
</Button>

<div class="-mb-2.5 -ml-1.75 flex gap-0.5 pt-2">
	<IconButton label="Expand all groups" icon="expand" onclick={() => ui.setAll(GROUPS, true)} />
	<IconButton
		label="Collapse all groups"
		icon="collapse"
		onclick={() => ui.setAll(GROUPS, false)}
	/>

	<Hint label="Search" shortcut="mod+k">
		{#snippet trigger(props)}
			<DialogTrigger {...props} controller={ui.search} class="icon-btn">
				<Icon name="search" />
			</DialogTrigger>
		{/snippet}
	</Hint>
</div>

<nav aria-label="Contents" data-tree>
	<ul>
		<li>
			<a class={item} href="/" aria-current={ariaCurrent("/")}>
				<Icon name="home" size={16} class="text-ink-muted" /> Home
			</a>
		</li>

		<li>
			<a class={item} href="/playground" aria-current={ariaCurrent("/playground")}>
				<Icon name="play" size={16} class="text-ink-muted" /> Playground
			</a>
		</li>

		{@render group("docs", "Docs", docsPanel)}
	</ul>

	<a
		class="mt-3.5 flex min-h-7 items-center rounded-control px-2 label-caps transition-colors hover:text-ink aria-[current=page]:text-ink"
		href="/reference"
		aria-current={ariaCurrent("/reference")}
	>
		Reference
	</a>

	<ul>
		{#each DOMAINS as domain (domain.slug)}
			{#snippet domainPanel()}
				<li>
					<a
						class={child}
						href="/domains/{domain.slug}"
						aria-current={ariaCurrent(`/domains/${domain.slug}`)}
					>
						<Icon name="layers" size={15} class="text-ink-muted" />Operations
					</a>
				</li>

				{const types = $derived(typesFor(domain.slug))}

				{#if types}
					{#each types as type (type.name)}
						<li>
							<a
								class="{child} gap-2.25"
								href="/reference/{type.name}"
								aria-current={ariaCurrent(`/reference/${type.name}`)}
							>
								<span
									class={[
										"inline-grid size-4 shrink-0 place-items-center rounded-tag font-mono text-[0.625rem] leading-none font-medium",
										KIND_TONE[type.kind],
									]}
									title={KIND_LABEL[type.kind]}
								>
									{KIND_GLYPH[type.kind]}
								</span>
								<span class="truncate font-mono text-detail">{type.name}</span>
							</a>
						</li>
					{/each}
				{:else}
					<li class="px-2 py-1.5 text-ui text-ink-faint">Loading types…</li>
				{/if}
			{/snippet}

			{@render group(domain.slug, domain.title, domainPanel)}
		{/each}
	</ul>
</nav>

<footer class="mt-auto flex items-center gap-2 pt-6 text-detail text-ink-faint">
	<Hint label="Source on GitHub" side="top">
		{#snippet trigger(props)}
			<a {...props} href={REPO} class="-ml-1.75 icon-btn"><Icon name="github" /></a>
		{/snippet}
	</Hint>

	<span>Not affiliated with Twitch.</span>
</footer>
