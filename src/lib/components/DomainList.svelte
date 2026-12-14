<script lang="ts">
	import { DOMAIN_BY_SLUG } from "#lib/domains.ts";

	interface Props {
		domains: { slug: string; queries: number; mutations: number; definitions: number }[];
	}

	let { domains }: Props = $props();
</script>

<ul class="grid grid-cols-[repeat(auto-fill,minmax(16.25rem,1fr))] border-t border-l border-rule">
	{#each domains as d (d.slug)}
		{const meta = $derived(DOMAIN_BY_SLUG.get(d.slug)!)}
		<li class="border-r border-b border-rule">
			<a
				href="/domains/{d.slug}"
				class="flex h-full flex-col gap-1.5 px-5 pt-4.5 pb-4 transition-colors hover:bg-raised"
			>
				<span class="text-lede">{meta.title}</span>
				<span class="flex-1 text-body text-ink-muted">{meta.blurb}</span>
				<span class="mt-1.5 font-mono text-caption text-ink-faint">
					{d.queries}&thinsp;q · {d.mutations}&thinsp;m · {d.definitions}&thinsp;defs
				</span>
			</a>
		</li>
	{/each}
</ul>
