<script lang="ts" module>
	const PATHS = {
		moon: "M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z",
		sun: "M12 4V2.5M12 21.5V20M4 12H2.5M21.5 12H20M6.3 6.3 5.3 5.3M18.7 18.7l-1-1M6.3 17.7l-1 1M18.7 5.3l-1 1M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
		sidebar: "M4 5h16v14H4zM10 5v14",
		search: "m20 20-4.2-4.2M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z",
		expand: "M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4",
		collapse: "M12 3v6M12 15v6M8 5l4 4 4-4M8 19l4-4 4 4M5 12h14",
		home: "M4 10.5 12 4l8 6.5V20h-5.5v-5.5h-5V20H4z",
		play: "M7 5.5v13l11-6.5z",
		doc: "M6 3.5h8l4 4v13H6zM14 3.5v4h4M9 12h6M9 15.5h6",
		book: "M4 5.5C6.5 4.5 9.5 4.5 12 6c2.5-1.5 5.5-1.5 8-.5v13c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5zM12 6v13.5",
		arrowRight: "M5 12h14M13 6l6 6-6 6",
		arrowLeft: "M19 12H5M11 6l-6 6 6 6",
		arrowUpRight: "M7 17 17 7M8 7h9v9",
		copy: "M8.5 8.5h11v11h-11zM15.5 8.5v-4h-11v11h4",
		check: "m5 12.5 4.5 4.5L19 7.5",
		menu: "M4 7h16M4 12h16M4 17h16",
		close: "M6 6l12 12M18 6 6 18",
		github: "M9 19c-4 1.3-4-2-5.5-2.5M14.5 21v-3.4a3 3 0 0 0-.8-2.3c2.7-.3 5.6-1.3 5.6-6a4.6 4.6 0 0 0-1.3-3.2 4.3 4.3 0 0 0-.1-3.2s-1-.3-3.4 1.3a11.6 11.6 0 0 0-6 0C6.1 2.6 5.1 2.9 5.1 2.9a4.3 4.3 0 0 0-.1 3.2A4.6 4.6 0 0 0 3.7 9.3c0 4.7 2.9 5.7 5.6 6a3 3 0 0 0-.8 2.3V21",
		layers: "m12 4 8 4-8 4-8-4zM4 12l8 4 8-4M4 16l8 4 8-4",
	} as const;

	export type IconName = keyof typeof PATHS;
</script>

<script lang="ts">
	interface Props {
		name: IconName;
		size?: number;
		class?: string;
	}

	let { name, size = 18, class: className }: Props = $props();
</script>

<svg
	width={size}
	height={size}
	viewBox="0 0 24 24"
	fill="none"
	stroke="currentColor"
	stroke-width="1.5"
	stroke-linecap="round"
	stroke-linejoin="round"
	aria-hidden="true"
	class={["shrink-0", className]}
>
	<path d={PATHS[name]} />
</svg>
