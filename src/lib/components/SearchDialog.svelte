<script lang="ts">
	import {
		Command,
		CommandEmpty,
		CommandInput,
		CommandItem,
		CommandList,
	} from "@ui-sdk/svelte/command";
	import { Dialog, DialogBackdrop, DialogContent, DialogTitle } from "@ui-sdk/svelte/dialog";

	import type { SearchEntry, SearchKind } from "#lib/search.ts";
	import { DOMAIN_BY_SLUG } from "#lib/domains.ts";
	import { search } from "#lib/search.ts";
	import { getUi } from "#lib/ui.svelte.ts";

	import Icon from "./Icon.svelte";

	const KIND_TAG: Record<SearchKind, string> = {
		object: "type",
		input: "input",
		enum: "enum",
		interface: "interface",
		union: "union",
		scalar: "scalar",
		query: "query",
		mutation: "mutation",
		field: "field",
		value: "value",
		doc: "doc",
		domain: "domain",
	};

	const ui = getUi();

	let query = $state("");
	let entries = $state<SearchEntry[] | null>(null);
	let failed = $state(false);

	const results = $derived(entries ? search(entries, query) : []);

	function onOpenChange(open: boolean) {
		if (!open) {
			return;
		}

		query = "";

		if (entries) {
			return;
		}

		failed = false;

		fetch("/search.json")
			.then((r) => r.json())
			.then((data: SearchEntry[]) => (entries = data))
			.catch(() => (failed = true));
	}
</script>

<Dialog controller={ui.search} {onOpenChange}>
	<DialogBackdrop
		class="fixed inset-0 bg-scrim transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0"
	/>

	<DialogContent
		class="fixed inset-x-0 top-[12vh] mx-auto flex max-h-[min(35rem,calc(100dvh-5rem))] w-[min(var(--container-dialog),calc(100vw-2rem))] flex-col overflow-hidden rounded-panel border border-rule bg-raised text-ink shadow-popup transition-[opacity,translate] duration-150 data-ending-style:opacity-0 data-starting-style:translate-y-1.5 data-starting-style:opacity-0"
		keepMounted
	>
		<DialogTitle class="sr-only">Search the schema</DialogTitle>

		<Command
			class="flex min-h-0 flex-col"
			filter={false}
			status={failed ? "error" : entries ? "idle" : "loading"}
			onQueryChange={(q: string) => (query = q)}
			onAction={() => ui.search.close()}
		>
			<div class="flex items-center gap-3 border-b border-rule px-4 py-3.5">
				<Icon name="search" class="text-ink-faint" />

				<CommandInput
					class="min-w-0 flex-1 bg-transparent text-lede outline-none placeholder:text-ink-faint"
					placeholder="Search types, fields, operations, and docs"
					spellcheck="false"
					aria-label="Search the schema"
				/>

				<kbd class="text-caption text-ink-faint">Esc</kbd>
			</div>

			<CommandEmpty class="px-4 py-3.5 text-body text-ink-muted not-data-empty:hidden">
				{#if failed}
					The search index didn't load. Check your connection and reopen search.
				{:else if !entries}
					Loading the index…
				{:else if !query}
					Type to search every type, field, enum value, and operation.
				{:else}
					Nothing matches “{query}”. Try part of a name, like <code>ChatMessage</code> or
					<code>ban</code>.
				{/if}
			</CommandEmpty>

			<CommandList class="min-h-0 overflow-y-auto p-1.5 empty:hidden">
				{#each results as entry (`${entry[2]}:${entry[1]}`)}
					<CommandItem value="{entry[2]}:{entry[1]}" label={entry[0]}>
						{#snippet render({ props, state, children })}
							<a
								{...props}
								class="grid grid-cols-[4.75rem_minmax(0,1fr)_auto] items-baseline gap-3 rounded-control px-2.5 py-2 data-highlighted:bg-sunk data-highlighted:shadow-marker"
								href={entry[1]}
							>
								{@render children?.(state)}
							</a>
						{/snippet}

						<span class="font-mono text-caption text-ink-faint">
							{KIND_TAG[entry[2]]}
						</span>
						<span class="truncate font-mono text-ui">{entry[0]}</span>
						<span class="text-detail text-ink-faint">
							{DOMAIN_BY_SLUG.get(entry[3])?.title ?? ""}
						</span>
					</CommandItem>
				{/each}
			</CommandList>
		</Command>
	</DialogContent>
</Dialog>
