import type { ArgInfo, FieldInfo, RenderedArg, RenderedField } from "#lib/types.ts";

import { renderDescription } from "./description.ts";

function renderArg({ description, ...arg }: ArgInfo): RenderedArg {
	return {
		...arg,
		html: renderDescription(description),
	};
}

export function renderField({ description, args, ...field }: FieldInfo): RenderedField {
	return {
		...field,
		html: renderDescription(description),
		args: args.map(renderArg),
	};
}
