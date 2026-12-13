import type {
	DefinitionNode,
	DocumentNode,
	GraphQLArgument,
	GraphQLField,
	GraphQLInputField,
	GraphQLNamedType,
	GraphQLSchema,
	GraphQLType,
} from "graphql";
import {
	buildASTSchema,
	getNamedType,
	isEnumType,
	isInputObjectType,
	isInterfaceType,
	isObjectType,
	isScalarType,
	isUnionType,
	Kind,
	lexicographicSortSchema,
	parse,
	print,
	printSchema,
} from "graphql";

import type { ArgInfo, FieldInfo, NavDomain, TypeInfo, TypeKind, UsageRef } from "#lib/types.ts";
import { DOMAINS } from "#lib/domains.ts";

// The domain of every definition is the folder it lives in: schema/<domain>/<kind>.graphql.
const sources = import.meta.glob<string>("/schema/**/*.graphql", {
	query: "?raw",
	import: "default",
	eager: true,
});

const ROOTS = new Set(["Query", "Mutation"]);
const OPERATION_SUFFIXES = [
	"Input",
	"Payload",
	"Error",
	"ErrorCode",
	"Errors",
	"Response",
	"Result",
];

interface Model {
	schema: GraphQLSchema;
	sdl: string;
	domainOf: Map<string, string>;
	rootDomain: Map<string, string>;
	operationOf: Map<string, string>;
	usedBy: Map<string, UsageRef[]>;
	nav: NavDomain[];
}

let model: Model | undefined;

export function getModel(): Model {
	return (model ??= buildModel());
}

export function getSchema(): GraphQLSchema {
	return getModel().schema;
}

function buildModel(): Model {
	const domainOf = new Map<string, string>();
	const rootDomain = new Map<string, string>();
	const definitions: DefinitionNode[] = [];

	for (const path of Object.keys(sources).toSorted()) {
		const domain = path.split("/")[2]!;
		const doc = parse(sources[path]!);

		for (const def of doc.definitions) {
			definitions.push(def);

			if (!("name" in def) || !def.name) {
				continue;
			}

			const name = def.name.value;

			if (
				ROOTS.has(name) &&
				(def.kind === Kind.OBJECT_TYPE_DEFINITION ||
					def.kind === Kind.OBJECT_TYPE_EXTENSION)
			) {
				for (const field of def.fields ?? []) {
					rootDomain.set(`${name}.${field.name.value}`, domain);
				}

				if (def.kind === Kind.OBJECT_TYPE_DEFINITION) {
					domainOf.set(name, domain);
				}

				continue;
			}

			if (def.kind.endsWith("Extension")) {
				continue;
			}

			domainOf.set(name, domain);
		}
	}

	const document: DocumentNode = { kind: Kind.DOCUMENT, definitions };
	const schema = buildASTSchema(document);
	const header =
		"# Twitch GraphQL schema, maintained at https://twinkle.usehyperion.app\n# Unofficial and reverse-engineered: fields can change or disappear without notice.\n\n";
	const sdl = header + printSchema(lexicographicSortSchema(schema));

	const operationOf = new Map<string, string>();

	for (const name of Object.keys(schema.getMutationType()?.getFields() ?? {})) {
		const base = name[0]!.toUpperCase() + name.slice(1);

		for (const suffix of OPERATION_SUFFIXES) {
			if (schema.getType(base + suffix)) {
				operationOf.set(base + suffix, `Mutation.${name}`);
			}
		}
	}

	const usedBy = new Map<string, UsageRef[]>();

	function addUse(target: GraphQLNamedType, ref: UsageRef) {
		if (target.name === ref.type) {
			return;
		}

		let list = usedBy.get(target.name);

		if (!list) {
			usedBy.set(target.name, (list = []));
		}

		if (!list.some((r) => r.type === ref.type && r.field === ref.field && r.via === ref.via)) {
			list.push(ref);
		}
	}

	for (const type of userTypes(schema)) {
		if (isObjectType(type) || isInterfaceType(type) || isInputObjectType(type)) {
			for (const field of Object.values(type.getFields())) {
				addUse(named(field.type), { type: type.name, field: field.name, via: "field" });

				for (const arg of "args" in field ? field.args : []) {
					addUse(named(arg.type), {
						type: type.name,
						field: field.name,
						via: "argument",
					});
				}
			}
		}

		if (isObjectType(type) || isInterfaceType(type)) {
			for (const iface of type.getInterfaces()) {
				addUse(type, { type: iface.name, via: "implements" });
			}
		}

		if (isUnionType(type)) {
			for (const member of type.getTypes()) {
				addUse(member, { type: type.name, via: "member" });
			}
		}
	}

	const nav: NavDomain[] = DOMAINS.map((d) => ({
		slug: d.slug,
		types: [],
		queries: 0,
		mutations: 0,
	}));

	const navBySlug = new Map(nav.map((n) => [n.slug, n]));

	for (const type of userTypes(schema)) {
		if (ROOTS.has(type.name) || operationOf.has(type.name)) {
			continue;
		}

		const domain = domainOf.get(type.name);

		if (!domain) {
			continue;
		}

		navBySlug.get(domain)?.types.push({ name: type.name, kind: kindOf(type) });
	}

	for (const [key, domain] of rootDomain) {
		const entry = navBySlug.get(domain);

		if (!entry) {
			continue;
		}

		if (key.startsWith("Query.")) {
			entry.queries++;
		} else {
			entry.mutations++;
		}
	}

	for (const n of nav) {
		n.types.sort((a, b) => a.name.localeCompare(b.name));
	}

	const unknown = [...new Set(domainOf.values())].filter((d) => !navBySlug.has(d));

	if (unknown.length) {
		throw new Error(
			`schema/ has folders with no entry in src/lib/domains.ts: ${unknown.join(", ")}`,
		);
	}

	return { schema, sdl, domainOf, rootDomain, operationOf, usedBy, nav };
}

// getNamedType's overloads can't resolve a union of input and output types.
function named(type: GraphQLType): GraphQLNamedType {
	return getNamedType(type);
}

export function userTypes(schema: GraphQLSchema): GraphQLNamedType[] {
	return Object.values(schema.getTypeMap()).filter((t) => !t.name.startsWith("__"));
}

export function kindOf(type: GraphQLNamedType): TypeKind {
	if (isObjectType(type)) {
		return "object";
	}

	if (isInputObjectType(type)) {
		return "input";
	}

	if (isEnumType(type)) {
		return "enum";
	}

	if (isInterfaceType(type)) {
		return "interface";
	}

	if (isUnionType(type)) {
		return "union";
	}

	if (isScalarType(type)) {
		return "scalar";
	}

	throw new Error(`Unknown kind for ${String(type)}`);
}

function argInfo(arg: GraphQLArgument | GraphQLInputField): ArgInfo {
	return {
		name: arg.name,
		type: String(arg.type),
		named: getNamedType(arg.type).name,
		description: arg.description ?? undefined,
		defaultValue: arg.astNode?.defaultValue ? print(arg.astNode.defaultValue) : undefined,
		deprecated: arg.deprecationReason ?? undefined,
	};
}

function fieldInfo(field: GraphQLField<unknown, unknown>, root?: string): FieldInfo {
	return {
		name: field.name,
		type: String(field.type),
		named: getNamedType(field.type).name,
		description: field.description ?? undefined,
		deprecated: field.deprecationReason ?? undefined,
		args: field.args.map(argInfo),
		domain: root ? getModel().rootDomain.get(`${root}.${field.name}`) : undefined,
	};
}

export function getTypeInfo(name: string): TypeInfo | undefined {
	const { schema, domainOf, usedBy, operationOf } = getModel();
	const type = schema.getType(name);

	if (!type || name.startsWith("__")) {
		return undefined;
	}

	const info: TypeInfo = {
		name,
		kind: kindOf(type),
		domain: domainOf.get(name) ?? "core",
		description: type.description ?? undefined,
		usedBy: usedBy.get(name) ?? [],
		operation: operationOf.get(name),
		deprecatedCount: 0,
	};

	if (isObjectType(type) || isInterfaceType(type)) {
		const root = ROOTS.has(name) ? name : undefined;

		info.fields = Object.values(type.getFields()).map((f) => fieldInfo(f, root));
		info.interfaces = type.getInterfaces().map((i) => i.name);
	}

	if (isInterfaceType(type)) {
		const { objects, interfaces } = schema.getImplementations(type);

		info.implementations = [...objects, ...interfaces].map((t) => t.name).toSorted();
	}

	if (isInputObjectType(type)) {
		info.fields = Object.values(type.getFields()).map((f) =>
			Object.assign(argInfo(f), { args: [] }),
		);
	}

	if (isEnumType(type)) {
		info.values = type.getValues().map((v) => ({
			name: v.name,
			description: v.description ?? undefined,
			deprecated: v.deprecationReason ?? undefined,
		}));
	}

	if (isUnionType(type)) {
		info.members = type.getTypes().map((t) => t.name);
	}

	info.deprecatedCount = [...(info.fields ?? []), ...(info.values ?? [])].filter(
		(f) => f.deprecated,
	).length;

	return info;
}

export function getOperations(domain: string): { queries: FieldInfo[]; mutations: FieldInfo[] } {
	const { schema, rootDomain } = getModel();

	function pick(root: "Query" | "Mutation") {
		const type = root === "Query" ? schema.getQueryType() : schema.getMutationType();

		return Object.values(type?.getFields() ?? {})
			.filter((f) => rootDomain.get(`${root}.${f.name}`) === domain)
			.map((f) => fieldInfo(f, root))
			.toSorted((a, b) => a.name.localeCompare(b.name));
	}

	return { queries: pick("Query"), mutations: pick("Mutation") };
}
