<script lang="ts">
	// oxlint-disable-next-line import/no-unassigned-import
	import "../app.css";
	import { createAgent, registerTools } from "@ui-sdk/svelte/agent";
	import { DialogTrigger } from "@ui-sdk/svelte/dialog";
	import {
		Drawer,
		DrawerBackdrop,
		DrawerContent,
		DrawerTitle,
		DrawerTrigger,
	} from "@ui-sdk/svelte/drawer";
	import { useShortcut } from "@ui-sdk/svelte/shortcuts";
	import { onMount } from "svelte";

	import { afterNavigate } from "$app/navigation";

	import DitherMark from "#lib/components/DitherMark.svelte";
	import Hint from "#lib/components/Hint.svelte";
	import Icon from "#lib/components/Icon.svelte";
	import IconButton from "#lib/components/IconButton.svelte";
	import SearchDialog from "#lib/components/SearchDialog.svelte";
	import SidebarBody from "#lib/components/SidebarBody.svelte";
	import { toggleSidebar } from "#lib/site.ts";
	import { setUi, Ui } from "#lib/ui.svelte.ts";

	let { children } = $props();

	const ui = setUi(new Ui());
	let aside = $state<HTMLElement>();

	useShortcut("mod+k", () => void ui.search.open(), { description: "Search" });
	useShortcut("/", () => void ui.search.open(), { description: "Search" });

	// Nothing on the site changes data, so no agent step needs a person to approve it.
	onMount(() => registerTools(createAgent(), { allow: () => true }));

	afterNavigate(() => {
		ui.navOpen = false;

		requestAnimationFrame(() => {
			aside?.querySelector("[aria-current='page']")?.scrollIntoView({
				block: "nearest",
			});
		});
	});

	const sidebar = "flex flex-col gap-5 pt-6 pr-5 pb-4 pl-7 *:shrink-0";
</script>

<div
	class="grid min-h-dvh grid-cols-1 md:grid-cols-[var(--spacing-sidebar)_minmax(0,1fr)] md:sidebar-closed:grid-cols-[0_minmax(0,1fr)]"
>
	<aside
		class="{sidebar} sticky top-0 h-dvh scrollbar-thin overflow-y-auto overscroll-contain border-r border-rule max-md:hidden sidebar-closed:invisible"
		aria-label="Site"
		bind:this={aside}
	>
		<SidebarBody />
	</aside>

	<Drawer bind:open={ui.navOpen} side="start">
		<header
			class="sticky top-0 z-30 flex h-topbar items-center justify-between border-b border-rule bg-paper/92 px-2.5 backdrop-blur md:hidden"
		>
			<Hint label="Open menu">
				{#snippet trigger(props)}
					<DrawerTrigger {...props} class="icon-btn"><Icon name="menu" /></DrawerTrigger>
				{/snippet}
			</Hint>

			<a href="/" class="flex items-center gap-2 font-medium">
				<DitherMark size={22} /> twinkle
			</a>

			<Hint label="Search">
				{#snippet trigger(props)}
					<DialogTrigger {...props} controller={ui.search} class="icon-btn"
						><Icon name="search" /></DialogTrigger
					>
				{/snippet}
			</Hint>
		</header>

		<DrawerBackdrop class="fixed inset-0 bg-scrim" />

		<DrawerContent
			class="{sidebar} h-dvh w-[min(var(--spacing-sidebar),88vw)] overflow-y-auto overscroll-contain bg-paper shadow-popup"
		>
			<DrawerTitle class="sr-only">Menu</DrawerTitle>
			<SidebarBody inDrawer />
		</DrawerContent>
	</Drawer>

	<div class="fixed top-5 left-4 z-10 hidden md:sidebar-closed:block">
		<IconButton label="Show sidebar" icon="sidebar" onclick={toggleSidebar} class="bg-paper" />
	</div>

	<main id="content" class="min-w-0">
		{@render children()}
	</main>
</div>

<SearchDialog />
