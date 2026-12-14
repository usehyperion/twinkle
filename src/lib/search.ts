// Tuples keep the index small over the wire.
export type SearchEntry = [label: string, href: string, kind: SearchKind, domain: string];

export type SearchKind =
	| "object"
	| "input"
	| "enum"
	| "interface"
	| "union"
	| "scalar"
	| "query"
	| "mutation"
	| "field"
	| "value"
	| "doc"
	| "domain";

const KIND_WEIGHT: Record<SearchKind, number> = {
	domain: 70,
	doc: 60,
	query: 50,
	mutation: 45,
	object: 40,
	interface: 40,
	union: 35,
	enum: 30,
	input: 20,
	scalar: 20,
	field: 0,
	value: -5,
};

function scoreText(q: string, raw: string): number {
	// Queries are matched without spaces, so "channel points" finds "Channel points" and
	// "ChannelPoints".
	const text = raw.replace(/\s+/g, "");
	const t = text.toLowerCase();

	if (t === q) {
		return 1000;
	}

	if (t.startsWith(q)) {
		return 600 - t.length;
	}

	const at = t.indexOf(q);

	if (at >= 0) {
		// Matches that start a camelCase word ("Message" in "ChatMessage") beat mid-word ones.
		const boundary = text[at] !== t[at] || /[^a-z0-9]/i.test(text[at - 1] ?? " ");
		return (boundary ? 400 : 250) - at - t.length * 0.5;
	}

	let i = 0;
	let gaps = 0;
	let last = -1;

	for (let j = 0; j < t.length && i < q.length; j++) {
		if (t[j] === q[i]) {
			if (last >= 0) {
				gaps += j - last - 1;
			}

			last = j;
			i++;
		}
	}

	return i === q.length ? Math.max(1, 120 - gaps * 4 - t.length * 0.5) : 0;
}

export function search(entries: SearchEntry[], query: string, limit = 60): SearchEntry[] {
	const q = query.trim().toLowerCase().replace(/\s+/g, "");

	if (!q) {
		return [];
	}

	const scored: [number, SearchEntry][] = [];

	for (const entry of entries) {
		const [label, , kind] = entry;
		const dot = label.lastIndexOf(".");
		let score = scoreText(q, label);

		// "Type.field": let the member name match on its own too, below a type or operation of
		// that name.
		if (dot > 0) {
			score = Math.max(score, scoreText(q, label.slice(dot + 1)) * 0.55);
		}

		if (score > 0) {
			scored.push([score + KIND_WEIGHT[kind], entry]);
		}
	}

	scored.sort((a, b) => b[0] - a[0] || a[1][0].length - b[1][0].length);

	return scored.slice(0, limit).map(([, e]) => e);
}
