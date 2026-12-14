import { toc } from "@mdsvex/plugin-toc";
import { oxfmt } from "@olivermrose/config/oxfmt";
import { oxlint } from "@olivermrose/config/oxlint";
import adapter from "@sveltejs/adapter-cloudflare";
import { sveltekit } from "@sveltejs/kit/vite";
import tailwindcss from "@tailwindcss/vite";
import { mdsvex } from "mdsvex";
import { defineConfig, lazyPlugins } from "vite-plus";

export default defineConfig({
	staged: {
		"*": "vp check --fix",
	},
	fmt: oxfmt(
		{ svelte: true },
		{
			sortTailwindcss: {
				stylesheet: "./src/app.css",
			},
		},
	),
	lint: oxlint(
		{},
		{
			jsPlugins: [
				{
					name: "vite-plus",
					specifier: "vite-plus/oxlint-plugin",
				},
			],
			rules: { "vite-plus/prefer-vite-plus-imports": "error" },
			options: {
				typeAware: true,
				typeCheck: true,
			},
		},
	),
	plugins: lazyPlugins(() => [
		tailwindcss(),
		mdsvex({
			extensions: [".md"],
			heading_ids: true,
			smart_punctuation: true,
			plugins: [toc({ min_depth: 2, max_depth: 3 })],
			templates: {
				default: "#lib/docs/DocTemplate.svelte",
			},
		}),
		sveltekit({
			adapter: adapter(),
			compilerOptions: {
				experimental: {
					async: true,
				},
			},
			prerender: {
				entries: ["*"],
				concurrency: 8,
			},
		}),
	]),
	server: {
		fs: {
			allow: ["schema"],
		},
	},
});
