import { error } from "@sveltejs/kit";
import { printType } from "graphql";

import { renderDescription } from "#lib/server/description.ts";
import { renderField } from "#lib/server/render.ts";
import { getModel, getSchema, getTypeInfo, userTypes } from "#lib/server/schema.ts";
import { starterForType } from "#lib/starter.ts";

import type { EntryGenerator, PageServerLoad } from "./$types";

export const entries: EntryGenerator = () => userTypes(getSchema()).map((t) => ({ name: t.name }));

export const load: PageServerLoad = ({ params }) => {
	const info = getTypeInfo(params.name);

	if (!info) {
		error(404, `There's no type named ${params.name} in the schema.`);
	}

	const { nav } = getModel();
	const domainNav = nav.find((n) => n.slug === info.domain)!;
	const index = domainNav.types.findIndex((t) => t.name === info.name);
	const isRoot = info.name === "Query" || info.name === "Mutation";

	const { description, fields, values, ...rest } = info;
	return {
		type: {
			...rest,
			html: renderDescription(description),
			fields: fields?.map(renderField),
			values: values?.map((v) => ({
				name: v.name,
				deprecated: v.deprecated,
				html: renderDescription(v.description),
			})),
		},
		sdl: printType(getSchema().getType(info.name)!),
		nav: domainNav,
		prev: index > 0 ? domainNav.types[index - 1] : undefined,
		next: index >= 0 ? domainNav.types[index + 1] : undefined,
		isRoot,
		// Only offer the playground when a starter operation can actually reach this type.
		canTry: !isRoot && !!starterForType(getSchema(), info.name),
	};
};
