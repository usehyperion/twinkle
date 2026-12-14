import { getModel } from "#lib/server/schema.ts";

import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = () => {
	const { nav, domainOf, rootDomain } = getModel();
	const totals = new Map<string, number>();

	for (const domain of domainOf.values()) {
		totals.set(domain, (totals.get(domain) ?? 0) + 1);
	}

	const roots = [...rootDomain.keys()];

	return {
		stats: {
			definitions: domainOf.size,
			queries: roots.filter((k) => k.startsWith("Query.")).length,
			mutations: roots.filter((k) => k.startsWith("Mutation.")).length,
			domains: nav.length,
		},
		domains: nav.map((n) => ({
			slug: n.slug,
			queries: n.queries,
			mutations: n.mutations,
			definitions: totals.get(n.slug) ?? 0,
		})),
	};
};
