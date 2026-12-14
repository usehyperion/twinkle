import { getSchema } from "./schema.ts";

function escape(s: string) {
	return s
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;");
}

function inline(text: string): string {
	const schema = getSchema();

	return escape(text)
		.replace(/`([^`]+)`/g, (_, code: string) => {
			const bare = code.replace(/[[\]!]/g, "");

			return schema.getType(bare) && !bare.startsWith("__")
				? `<a class="type-link" href="/reference/${bare}"><code>${code}</code></a>`
				: `<code>${code}</code>`;
		})
		.replace(
			/\bhttps?:\/\/[^\s<)]+[^\s<.,;:)]/g,
			(url) => `<a href="${url}" rel="noreferrer">${url}</a>`,
		);
}

// SDL descriptions hard-wrap, so single newlines inside a paragraph are joined.
export function renderDescription(text: string | undefined): string | undefined {
	if (!text?.trim()) {
		return undefined;
	}

	return text
		.trim()
		.split(/\n\s*\n/)
		.map((block) => {
			const lines = block.split("\n").map((l) => l.trim());

			if (lines.every((l) => /^[-*] /.test(l))) {
				return `<ul>${lines.map((l) => `<li>${inline(l.slice(2))}</li>`).join("")}</ul>`;
			}

			return `<p>${inline(lines.join(" "))}</p>`;
		})
		.join("");
}
