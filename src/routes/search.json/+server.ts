import { json } from "@sveltejs/kit";
import { isEnumType, isInputObjectType, isInterfaceType, isObjectType } from "graphql";

import type { SearchEntry } from "#lib/search.ts";
import { DOMAINS } from "#lib/domains.ts";
import { getModel, kindOf, userTypes } from "#lib/server/schema.ts";

const DOCS: SearchEntry[] = [
	["Getting started", "/docs/getting-started", "doc", ""],
	["Calling Twitch GQL", "/docs/calling-twitch-gql", "doc", ""],
	["Contributing", "/docs/contributing", "doc", ""],
	["Playground", "/playground", "doc", ""],
];

export function GET() {
	const { schema, domainOf, rootDomain } = getModel();
	const entries: SearchEntry[] = [
		...DOCS,
		...DOMAINS.map((d): SearchEntry => [d.title, `/domains/${d.slug}`, "domain", d.slug]),
	];

	for (const [key, domain] of rootDomain) {
		const [root, field] = key.split(".") as [string, string];
		entries.push([
			field,
			`/domains/${domain}#${root.toLowerCase()}-${field}`,
			root === "Query" ? "query" : "mutation",
			domain,
		]);
	}

	for (const type of userTypes(schema)) {
		const domain = domainOf.get(type.name) ?? "core";
		const href = `/reference/${type.name}`;
		entries.push([type.name, href, kindOf(type), domain]);

		if (type.name === "Query" || type.name === "Mutation") {
			continue;
		}
		if (isObjectType(type) || isInterfaceType(type) || isInputObjectType(type)) {
			for (const f of Object.keys(type.getFields())) {
				entries.push([`${type.name}.${f}`, `${href}#${f}`, "field", domain]);
			}
		}

		if (isEnumType(type)) {
			for (const v of type.getValues()) {
				entries.push([`${type.name}.${v.name}`, `${href}#${v.name}`, "value", domain]);
			}
		}
	}
	return json(entries);
}
