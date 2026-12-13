import type { RenderedArg, RenderedField } from "#lib/components/FieldRow.svelte";
import type { ArgInfo, FieldInfo } from "#lib/types.ts";

import { renderDescription } from "./description.ts";

const renderArg = ({ description, ...arg }: ArgInfo): RenderedArg => ({
	...arg,
	html: renderDescription(description),
});

export const renderField = ({ description, args, ...field }: FieldInfo): RenderedField => ({
	...field,
	html: renderDescription(description),
	args: args.map(renderArg),
});
