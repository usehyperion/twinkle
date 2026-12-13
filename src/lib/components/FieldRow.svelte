<script lang="ts" module>
	import type { ArgInfo, FieldInfo } from "#lib/types.ts";

	export type RenderedArg = Omit<ArgInfo, "description"> & { html?: string };
	export type RenderedField = Omit<FieldInfo, "description" | "args"> & {
		html?: string;
		args: RenderedArg[];
	};
</script>

<script lang="ts">
	import Icon from "./Icon.svelte";
	import TypeRef from "./TypeRef.svelte";

	interface Props {
		field: RenderedField;
		id?: string;
		playground?: string;
	}

	let { field, id = field.name, playground }: Props = $props();
</script>

<div
	{id}
	class={[
		"group scroll-mt-4 border-t border-rule py-4.5 target:-mx-4 target:bg-accent-wash target:px-4",
		field.deprecated && "is-deprecated",
	]}
>
	<div class="flex items-baseline gap-4 font-mono text-body">
		<span class="min-w-0 wrap-anywhere"
			><a class="font-medium hover:underline" href="#{id}">{field.name}</a
			>{#if field.args.length}<span class="text-ink-faint">(</span><span
					class="text-detail text-ink-faint"
					>{field.args.length === 1
						? field.args[0]!.name
						: `${field.args.length} args`}</span
				><span class="text-ink-faint">)</span>{/if}<span class="text-ink-faint">:</span>
			<TypeRef type={field.type} named={field.named} />{#if field.defaultValue}
				<span class="text-ink-faint">=</span>
				<code class="text-ink-muted">{field.defaultValue}</code>{/if}</span
		>
		{#if playground}
			<a
				href={playground}
				class="ml-auto inline-flex shrink-0 items-center gap-1 font-sans text-detail text-ink-faint transition-opacity hover:text-ink pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100 pointer-fine:focus-visible:opacity-100"
			>
				Open in playground <Icon name="arrowUpRight" size={14} />
			</a>
		{/if}
	</div>

	{#if field.deprecated}
		<p class="mt-2 text-ui text-warn">
			<span class="mr-1 tag bg-warn-wash">Deprecated</span>
			{field.deprecated}
		</p>
	{/if}

	{#if field.html}
		<div class="rich mt-2 text-body text-ink-muted">{@html field.html}</div>
	{/if}

	{#if field.args.length}
		<dl class="mt-3 space-y-2 border-l border-rule pl-3.5">
			{#each field.args as arg (arg.name)}
				<div class={arg.deprecated && "is-deprecated"}>
					<dt class="font-mono text-ui">
						{arg.name}<span class="text-ink-faint">:</span>
						<TypeRef type={arg.type} named={arg.named} />
						{#if arg.defaultValue}<span class="text-ink-faint">=</span>
							<code class="text-ink-muted">{arg.defaultValue}</code>{/if}
					</dt>
					{#if arg.html || arg.deprecated}
						<dd class="rich mt-0.5 text-ui text-ink-muted">
							{#if arg.deprecated}<p class="text-warn">
									<span class="mr-1 tag bg-warn-wash">Deprecated</span>
									{arg.deprecated}
								</p>{/if}
							{#if arg.html}{@html arg.html}{/if}
						</dd>
					{/if}
				</div>
			{/each}
		</dl>
	{/if}
</div>
