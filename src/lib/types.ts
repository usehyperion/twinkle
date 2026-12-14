export type TypeKind = "object" | "input" | "enum" | "interface" | "union" | "scalar";

export const KIND_LABEL: Record<TypeKind, string> = {
	object: "Type",
	input: "Input",
	enum: "Enum",
	interface: "Interface",
	union: "Union",
	scalar: "Scalar",
};

export const KIND_GLYPH: Record<TypeKind, string> = {
	object: "T",
	input: "I",
	enum: "E",
	interface: "F",
	union: "U",
	scalar: "S",
};

export const KIND_TONE: Record<TypeKind, string> = {
	object: "bg-blue-wash text-blue",
	input: "bg-teal-wash text-teal",
	enum: "bg-warn-wash text-warn",
	interface: "bg-red-wash text-red",
	union: "bg-green-wash text-green",
	scalar: "bg-sunk text-ink-faint",
};

export interface ArgInfo {
	name: string;
	type: string;
	named: string;
	description?: string;
	defaultValue?: string;
	deprecated?: string;
}

export interface FieldInfo extends ArgInfo {
	args: ArgInfo[];
	domain?: string;
}

export interface RenderedArg extends Omit<ArgInfo, "description"> {
	html?: string;
}

export interface RenderedField extends Omit<FieldInfo, "description" | "args"> {
	html?: string;
	args: RenderedArg[];
}

export interface EnumValueInfo {
	name: string;
	description?: string;
	deprecated?: string;
}

export interface UsageRef {
	type: string;
	field?: string;
	via: "field" | "argument" | "member" | "implements";
}

export interface TypeSummary {
	name: string;
	kind: TypeKind;
}

export interface TypeInfo extends TypeSummary {
	domain: string;
	description?: string;
	fields?: FieldInfo[];
	values?: EnumValueInfo[];
	members?: string[];
	interfaces?: string[];
	implementations?: string[];
	usedBy: UsageRef[];
	operation?: string;
	deprecatedCount: number;
}

export interface NavDomain {
	slug: string;
	types: TypeSummary[];
	queries: number;
	mutations: number;
}
