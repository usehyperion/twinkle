<script lang="ts">
	import type { Extension } from "@codemirror/state";
	import type { GraphQLSchema } from "graphql";
	import {
		autocompletion,
		closeBrackets,
		closeBracketsKeymap,
		completionKeymap,
	} from "@codemirror/autocomplete";
	import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
	import {
		bracketMatching,
		HighlightStyle,
		indentOnInput,
		syntaxHighlighting,
	} from "@codemirror/language";
	import { lintGutter, lintKeymap } from "@codemirror/lint";
	import { EditorState } from "@codemirror/state";
	import {
		drawSelection,
		EditorView,
		highlightActiveLine,
		keymap,
		lineNumbers,
		placeholder,
	} from "@codemirror/view";
	import { tags as t } from "@lezer/highlight";
	import { graphql, updateSchema } from "cm6-graphql";
	import { onMount } from "svelte";

	let {
		value = $bindable(),
		schema,
		language = "graphql",
		label,
	}: {
		value: string;
		schema?: GraphQLSchema;
		language?: "graphql" | "json";
		label: string;
	} = $props();

	let host: HTMLDivElement;
	let view: EditorView | undefined;

	const highlight = HighlightStyle.define([
		{ tag: [t.keyword, t.definitionKeyword, t.operatorKeyword], color: "var(--color-accent)" },
		{ tag: t.propertyName, color: "var(--color-ink)" },
		{ tag: t.attributeName, color: "var(--color-teal)" },
		{ tag: [t.variableName, t.special(t.variableName)], color: "var(--color-warn)" },
		{ tag: [t.typeName, t.className, t.atom], color: "var(--color-blue)" },
		{ tag: t.string, color: "var(--color-green)" },
		{ tag: [t.number, t.bool, t.null, t.special(t.name)], color: "var(--color-red)" },
		{ tag: t.comment, color: "var(--color-ink-faint)", fontStyle: "italic" },
		{ tag: [t.punctuation, t.bracket, t.separator], color: "var(--color-ink-faint)" },
	]);

	const theme = EditorView.theme({
		"&": {
			height: "100%",
			color: "var(--color-ink)",
			backgroundColor: "transparent",
			fontSize: "var(--text-ui)",
		},
		".cm-scroller": { fontFamily: "var(--font-mono)", lineHeight: "1.65" },
		".cm-content": { padding: "14px 0", caretColor: "var(--color-ink)" },
		".cm-gutters": {
			backgroundColor: "transparent",
			color: "var(--color-ink-faint)",
			border: "none",
		},
		".cm-lineNumbers .cm-gutterElement": { padding: "0 10px 0 14px", minWidth: "40px" },
		".cm-activeLine": {
			backgroundColor: "color-mix(in oklab, var(--color-sunk) 60%, transparent)",
		},
		".cm-cursor": { borderLeftColor: "var(--color-ink)" },
		"&.cm-focused .cm-selectionBackground, .cm-selectionBackground": {
			backgroundColor: "var(--color-accent-wash) !important",
		},
		".cm-tooltip": {
			border: "1px solid var(--color-rule)",
			borderRadius: "var(--radius-panel)",
			backgroundColor: "var(--color-raised)",
			color: "var(--color-ink)",
			boxShadow: "var(--shadow-popup)",
		},
		".cm-tooltip-autocomplete > ul": {
			fontFamily: "var(--font-mono)",
			fontSize: "var(--text-detail)",
		},
		".cm-tooltip-autocomplete > ul > li[aria-selected]": {
			backgroundColor: "var(--color-sunk)",
			color: "var(--color-ink)",
		},
		".cm-completionInfo": {
			padding: "8px 10px",
			maxWidth: "340px",
			fontFamily: "var(--font-sans)",
			fontSize: "var(--text-detail)",
		},
		".cm-diagnostic": { fontFamily: "var(--font-sans)", fontSize: "var(--text-detail)" },
		".cm-diagnostic-error": { borderLeftColor: "var(--color-warn)" },
		".cm-lintRange-error": {
			backgroundImage: "none",
			textDecoration: "underline wavy var(--color-warn)",
			textUnderlineOffset: "3px",
		},
		".cm-placeholder": { color: "var(--color-ink-faint)" },
		"&.cm-focused": { outline: "none" },
	});

	onMount(() => {
		const extensions: Extension[] = [
			lineNumbers(),
			history(),
			drawSelection(),
			indentOnInput(),
			bracketMatching(),
			closeBrackets(),
			highlightActiveLine(),
			syntaxHighlighting(highlight),
			keymap.of([
				...closeBracketsKeymap,
				...defaultKeymap,
				...historyKeymap,
				...completionKeymap,
				...lintKeymap,
				indentWithTab,
			]),
			theme,
			placeholder(language === "json" ? "{}" : "query { … }"),
			EditorView.contentAttributes.of({ "aria-label": label }),
			EditorView.updateListener.of((update) => {
				if (update.docChanged) {
					value = update.state.doc.toString();
				}
			}),
		];

		if (language === "graphql") {
			extensions.push(
				graphql(schema, {
					onShowInDocs(field, type, parentType) {
						const page = parentType ?? type;

						if (page) {
							window.open(
								`/reference/${page}${parentType && field ? `#${field}` : ""}`,
								"_blank",
							);
						}
					},
				}),
				autocompletion(),
				lintGutter(),
			);
		}

		view = new EditorView({
			parent: host,
			state: EditorState.create({ doc: value, extensions }),
		});

		return () => view?.destroy();
	});

	$effect(() => {
		if (view && schema) {
			updateSchema(view, schema);
		}
	});

	$effect(() => {
		if (view && value !== view.state.doc.toString()) {
			view.dispatch({
				changes: {
					from: 0,
					to: view.state.doc.length,
					insert: value,
				},
			});
		}
	});
</script>

<div class="h-full min-h-0" bind:this={host}></div>
