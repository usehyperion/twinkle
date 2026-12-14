import { error } from "@sveltejs/kit";

import { DOMAINS } from "#lib/domains.ts";
import { renderField } from "#lib/server/render.ts";
import { getModel, getOperations } from "#lib/server/schema.ts";

import type { EntryGenerator, PageServerLoad } from "./$types";

export const entries: EntryGenerator = () => DOMAINS.map((d) => ({ slug: d.slug }));

export const load: PageServerLoad = ({ params }) => {
	const index = DOMAINS.findIndex((d) => d.slug === params.slug);

	if (index < 0) {
		error(404, `There's no domain called ${params.slug}.`);
	}

	const { nav, domainOf, operationOf } = getModel();
	const { queries, mutations } = getOperations(params.slug);
	const owned = [...operationOf.keys()].filter(
		(name) => domainOf.get(name) === params.slug,
	).length;

	return {
		domain: DOMAINS[index]!,
		queries: queries.map(renderField),
		mutations: mutations.map(renderField),
		nav: nav.find((n) => n.slug === params.slug)!,
		ownedTypes: owned,
		prev: DOMAINS[index - 1],
		next: DOMAINS[index + 1],
	};
};
