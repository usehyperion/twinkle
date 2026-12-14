import { compile } from "mdsvex/compile";
import { create_highlight, language_loaders } from "mdsvex/highlight";

const highlighter = create_highlight({
	languages: {
		gql: await language_loaders.graphql!(),
		ts: await language_loaders.typescript!(),
		sh: await language_loaders.bash!(),
	},
});

export function highlight(language: string, source: string) {
	const compiled = compile(`\`\`\`${language}\n${source}\n\`\`\``, {
		highlight: highlighter,
	});

	return compiled.code;
}
