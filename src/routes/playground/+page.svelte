<script lang="ts">
	import type { GraphQLError, GraphQLSchema } from "graphql";
	import { Button } from "@ui-sdk/svelte/button";
	import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/svelte/tabs";
	import { buildSchema, parse, validate } from "graphql";
	import { onMount } from "svelte";

	import type { Starter } from "#lib/starter.ts";
	import Hint from "#lib/components/Hint.svelte";
	import Icon from "#lib/components/Icon.svelte";
	import QueryEditor from "#lib/components/QueryEditor.svelte";
	import { highlight } from "#lib/highlight.ts";
	import { copyText } from "#lib/site.ts";
	import {
		DEFAULT_QUERY,
		DEFAULT_VARIABLES,
		starterForOperation,
		starterForType,
	} from "#lib/starter.ts";

	let schema = $state<GraphQLSchema>();
	let loadError = $state(false);
	let query = $state(DEFAULT_QUERY);
	let variables = $state(DEFAULT_VARIABLES);
	let seededFrom = $state<string>();
	let seedFailed = $state<string>();
	let copied = $state<string>();
	let format = $state<string | null>("fetch");

	interface Problem {
		key: string;
		message: string;
		line?: number;
	}

	const problems = $derived.by((): Problem[] | undefined => {
		if (!schema) {
			return undefined;
		}

		const out: Problem[] = [];

		try {
			const doc = parse(query);
			out.push(...validate(schema, doc).map(toProblem));
		} catch (e) {
			out.push(toProblem(e as GraphQLError));
		}

		try {
			if (variables.trim()) {
				JSON.parse(variables);
			}
		} catch {
			out.push({ key: "variables", message: "Variables aren't valid JSON." });
		}

		return [...new Map(out.map((p) => [p.key, p])).values()];
	});

	function toProblem(e: GraphQLError): Problem {
		const at = e.locations?.[0];

		return {
			key: `${at?.line}:${at?.column}:${e.message}`,
			message: e.message,
			line: at?.line,
		};
	}

	const compactQuery = $derived(query.replace(/#[^\n]*/g, "").trim());

	const parsedVariables = $derived.by(() => {
		try {
			return variables.trim() ? JSON.parse(variables) : {};
		} catch {
			return {};
		}
	});

	const fetchSnippet = $derived(`await fetch("https://gql.twitch.tv/gql", {
  method: "POST",
  headers: {
    "Client-ID": "<client id>",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    query: \`${compactQuery.replace(/`/g, "\\`").replace(/\n/g, "\n      ")}\`,
    variables: ${JSON.stringify(parsedVariables, null, 2).replace(/\n/g, "\n    ")},
  }),
}).then((r) => r.json());`);

	const curlSnippet = $derived(
		`curl https://gql.twitch.tv/gql \\
  -H "Client-ID: <client id>" \\
  -H "Content-Type: application/json" \\
  -d '${JSON.stringify({ query: compactQuery, variables: parsedVariables }).replace(/'/g, "'\\''")}'`,
	);

	async function copy(what: string, text: string) {
		if (await copyText(text)) {
			copied = what;
			setTimeout(() => (copied = undefined), 1600);
		}
	}

	function reset() {
		query = DEFAULT_QUERY;
		variables = DEFAULT_VARIABLES;
		seededFrom = undefined;
		seedFailed = undefined;
		history.replaceState(history.state, "", "/playground");
	}

	onMount(() => {
		const params = new URL(location.href).searchParams;
		const op = params.get("op");
		const type = params.get("type");
		const saved = localStorage.getItem("playground");

		if (!op && !type && saved) {
			try {
				({ query, variables } = JSON.parse(saved));
			} catch {}
		}

		fetch("/schema.graphql")
			.then((r) => r.text())
			.then((sdl) => {
				schema = buildSchema(sdl);
				let starter: Starter | undefined;

				if (op) {
					starter = starterForOperation(schema, op);
				} else if (type) {
					starter = starterForType(schema, type);
				}

				if (starter) {
					query = starter.query;
					variables = starter.variables;
					seededFrom = op ?? type ?? undefined;
				} else if (op || type) {
					seedFailed = op ?? type ?? undefined;
				}
			})
			.catch(() => (loadError = true));
	});

	// Keep the reader's work across visits, but not until the schema load has had a chance to seed.
	$effect(() => {
		const state = JSON.stringify({ query, variables });

		if (schema) {
			localStorage.setItem("playground", state);
		}
	});
</script>

<svelte:head>
	<title>Playground · twinkle</title>
	<meta
		name="description"
		content="Write and check GraphQL queries against Twitch's schema, then copy them into your code."
	/>
</svelte:head>

<div class="flex flex-col lg:h-dvh">
	<header
		class="flex flex-wrap items-end justify-between gap-4 border-b border-rule px-5 pt-5 pb-5 sm:px-8 sm:pt-7"
	>
		<div>
			<h1 class="text-heading tracking-display">Playground</h1>

			<p class="mt-1.5 max-w-[70ch] text-body text-ink-muted">
				Checks queries against the schema as you type. Nothing is sent to Twitch: copy the
				request when it's ready.
				{#if seededFrom}<span class="text-ink">Started from <code>{seededFrom}</code>.</span
					>{/if}
				{#if seedFailed}<span class="text-ink"
						>No query reaches <code>{seedFailed}</code> without deprecated fields, so this
						is the example query.</span
					>{/if}
			</p>
		</div>

		<div class="flex items-center gap-2.5">
			<span
				class={[
					"inline-flex items-center gap-1.5 rounded-pill px-2.5 py-1 text-detail whitespace-nowrap",
					loadError || problems?.length
						? "bg-warn-wash text-warn"
						: problems
							? "bg-accent-wash text-accent"
							: "bg-sunk text-ink-muted",
				]}
			>
				{#if loadError}
					Schema didn't load
				{:else if !problems}
					Loading schema…
				{:else if problems.length}
					{problems.length} {problems.length === 1 ? "problem" : "problems"}
				{:else}
					<Icon name="check" size={15} /> Valid
				{/if}
			</span>

			<Button class="btn btn-sm" onclick={reset}>Reset</Button>
		</div>
	</header>

	<div
		class="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_var(--spacing-side-panel)]"
	>
		<section
			class="grid min-h-0 grid-rows-[auto_26.25rem_auto_10.625rem] lg:grid-rows-[auto_minmax(0,1fr)_auto_10.625rem]"
		>
			<h2 class="border-b border-rule px-4 py-2 label-caps">Query</h2>
			<div class="min-h-0 overflow-hidden bg-raised">
				<QueryEditor bind:value={query} {schema} label="GraphQL query" />
			</div>

			<h2 class="border-y border-rule px-4 py-2 label-caps">Variables</h2>
			<div class="min-h-0 overflow-hidden bg-raised">
				<QueryEditor
					bind:value={variables}
					language="json"
					label="Query variables as JSON"
				/>
			</div>
		</section>

		<aside class="overflow-y-auto border-t border-rule px-6 py-5 lg:border-t-0 lg:border-l">
			<h2 class="mb-2.5">Problems</h2>

			{#if loadError}
				<p class="text-ui text-ink-faint">
					The schema file didn't load, so the query can't be checked. Reload the page to
					try again.
				</p>
			{:else if !problems}
				<p class="text-ui text-ink-faint">Loading the schema…</p>
			{:else if problems.length}
				<ul>
					{#each problems as p (p.key)}
						<li class="border-t border-rule py-2 text-ui text-warn">
							{#if p.line}<span class="mr-2 font-mono text-caption text-ink-faint"
									>Line {p.line}</span
								>{/if}{p.message}
						</li>
					{/each}
				</ul>
			{:else}
				<p class="text-ui text-ink-faint">None. The query matches the schema.</p>
			{/if}

			<Tabs bind:value={format} class="mt-8">
				<div class="flex items-center gap-1.5">
					<h2 class="mr-auto">Send it to Twitch</h2>

					<TabsList
						aria-label="Snippet format"
						class="flex rounded-control border border-rule p-0.5"
					>
						{#each ["fetch", "curl"] as f (f)}
							<TabsTab
								value={f}
								class="rounded-tag px-2.5 py-0.5 font-mono text-detail text-ink-faint transition-colors hover:text-ink data-selected:bg-ink data-selected:text-paper"
							>
								{f}
							</TabsTab>
						{/each}
					</TabsList>

					<Hint label={copied === format ? "Copied" : `Copy ${format} snippet`}>
						{#snippet trigger(props)}
							<Button
								{...props}
								class="icon-btn"
								onclick={() =>
									copy(
										format ?? "fetch",
										format === "curl" ? curlSnippet : fetchSnippet,
									)}
							>
								<Icon name={copied === format ? "check" : "copy"} size={16} />
							</Button>
						{/snippet}
					</Hint>
				</div>

				<TabsPanel value="fetch" class="mt-2.5 [&>pre]:max-h-85 [&>pre]:code-block">
					{@html highlight("ts", fetchSnippet)}
				</TabsPanel>

				<TabsPanel value="curl" class="mt-2.5 [&>pre]:max-h-85 [&>pre]:code-block">
					{@html highlight("sh", curlSnippet)}
				</TabsPanel>
			</Tabs>

			<p class="mt-2.5 text-detail text-ink-faint">
				Replace <code>&lt;client id&gt;</code> and add a token if the query acts as a user.
				See
				<a class="link" href="/docs/calling-twitch-gql">Calling Twitch GQL</a>.
			</p>
		</aside>
	</div>
</div>
