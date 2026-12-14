import { getModel } from "#lib/server/schema.ts";

import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = () => {
	const { nav, domainOf } = getModel();
	const totals = new Map<string, number>();

	for (const domain of domainOf.values()) {
		totals.set(domain, (totals.get(domain) ?? 0) + 1);
	}
	return {
		domains: nav.map((n) => ({
			slug: n.slug,
			queries: n.queries,
			mutations: n.mutations,
			definitions: totals.get(n.slug) ?? 0,
		})),
	};
};
