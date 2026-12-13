<script lang="ts">
	import type { Snippet } from "svelte";

	import Page from "#lib/components/Page.svelte";
	import PageHeader from "#lib/components/PageHeader.svelte";
	import RailSection from "#lib/components/RailSection.svelte";

	interface Props {
		title: string;
		description: string;
		plugin_data?: { toc?: { headings: { depth: number; id: string; text: string }[] } };
		children: Snippet;
	}

	let { title, description, plugin_data, children }: Props = $props();

	const headings = $derived(plugin_data?.toc?.headings ?? []);
</script>

<svelte:head>
	<title>{title} · twinkle</title>
	<meta name="description" content={description} />
</svelte:head>

<Page>
	<PageHeader {title} class="mb-10 border-b border-rule pb-8">
		{#snippet eyebrow()}Docs{/snippet}
		{#snippet lede()}<p>{description}</p>{/snippet}
	</PageHeader>

	<div class="prose">
		{@render children()}
	</div>

	{#snippet rail()}
		{#if headings.length}
			<RailSection title="On this page">
				<ul>
					{#each headings as h (h.id)}
						<li class={[h.depth === 3 && "pl-3.5"]}>
							<a
								class="block py-0.75 text-body text-ink-muted transition-colors hover:text-ink"
								href="#{h.id}"
							>
								{h.text}
							</a>
						</li>
					{/each}
				</ul>
			</RailSection>
		{/if}
	{/snippet}
</Page>
