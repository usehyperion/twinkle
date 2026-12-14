import type {
	GraphQLArgument,
	GraphQLField,
	GraphQLInputType,
	GraphQLNamedType,
	GraphQLObjectType,
	GraphQLInterfaceType,
	GraphQLSchema,
} from "graphql";
import {
	getNamedType,
	getNullableType,
	isAbstractType,
	isEnumType,
	isInputObjectType,
	isInterfaceType,
	isLeafType,
	isListType,
	isNonNullType,
	isObjectType,
	isUnionType,
} from "graphql";

export interface Starter {
	query: string;
	variables: string;
}

type Composite = GraphQLObjectType | GraphQLInterfaceType;
const INDENT = "  ";
const MAX_LEAVES = 8;
const PREFERRED = ["id", "login", "name", "displayName", "title", "createdAt", "type", "status"];

function pascal(s: string) {
	return s[0]!.toUpperCase() + s.slice(1);
}

// `seen` holds names selected in sibling fragments: GraphQL rejects one name with two different
// types there.
function leafSelection(
	type: GraphQLNamedType,
	depth: number,
	seen = new Map<string, string>(),
): string[] {
	const pad = INDENT.repeat(depth);

	if (isUnionType(type)) {
		const lines = [`${pad}__typename`];
		const shared = new Map<string, string>();

		for (const member of type.getTypes().slice(0, 3)) {
			const inner = leafSelection(member, depth + 1, shared).filter(
				(l) => !l.trim().startsWith("__typename"),
			);

			if (inner.length) {
				lines.push(`${pad}... on ${member.name} {`, ...inner, `${pad}}`);
			}
		}

		return lines;
	}

	if (!isObjectType(type) && !isInterfaceType(type)) {
		return [];
	}

	const leaves = Object.values(type.getFields()).filter(
		(f) =>
			isLeafType(getNamedType(f.type)) &&
			!f.args.some((a) => isNonNullType(a.type)) &&
			!f.deprecationReason &&
			(seen.get(f.name) ?? String(f.type)) === String(f.type),
	);

	leaves.sort((a, b) => rank(a.name) - rank(b.name));
	const picked = leaves.slice(0, MAX_LEAVES);

	for (const f of picked) {
		seen.set(f.name, String(f.type));
	}

	return picked.length ? picked.map((f) => `${pad}${f.name}`) : [`${pad}__typename`];
}

function rank(name: string) {
	const i = PREFERRED.indexOf(name);
	return i < 0 ? PREFERRED.length : i;
}

function placeholder(type: GraphQLInputType, depth = 0): unknown {
	const inner = getNullableType(type);

	if (isListType(inner)) {
		return [];
	}

	const named = getNamedType(inner);

	if (isEnumType(named)) {
		return named.getValues()[0]?.name ?? null;
	}

	if (isInputObjectType(named)) {
		if (depth > 3) {
			return {};
		}

		const out: Record<string, unknown> = {};

		for (const field of Object.values(named.getFields())) {
			if (isNonNullType(field.type) && field.defaultValue === undefined) {
				out[field.name] = placeholder(field.type, depth + 1);
			}
		}

		return out;
	}

	switch (named.name) {
		case "Int":
		case "Float":
			return 0;
		case "Boolean":
			return false;
		default:
			return "";
	}
}

class Builder {
	public vars = new Map<string, GraphQLArgument>();

	public call(field: GraphQLField<unknown, unknown>): string {
		const required = field.args.filter(
			(a) => isNonNullType(a.type) && a.defaultValue === undefined,
		);

		if (!required.length) {
			return field.name;
		}

		const parts = required.map((arg) => {
			let name = arg.name;

			for (let i = 2; this.vars.has(name) && this.vars.get(name) !== arg; i++) {
				name = `${arg.name}${i}`;
			}

			this.vars.set(name, arg);
			return `${arg.name}: $${name}`;
		});

		return `${field.name}(${parts.join(", ")})`;
	}

	public operation(kind: "query" | "mutation", name: string, body: string[]): Starter {
		const defs = [...this.vars].map(([v, arg]) => `$${v}: ${String(arg.type)}`);
		const head = `${kind} ${name}${defs.length ? `(${defs.join(", ")})` : ""} {`;
		const variables = Object.fromEntries(
			[...this.vars].map(([v, arg]) => [v, placeholder(arg.type)]),
		);

		return {
			query: [head, ...body, "}"].join("\n") + "\n",
			variables: this.vars.size ? JSON.stringify(variables, null, 2) : "{}",
		};
	}
}

function fieldBlock(
	b: Builder,
	field: GraphQLField<unknown, unknown>,
	depth: number,
	inner: string[],
): string[] {
	const pad = INDENT.repeat(depth);
	const call = b.call(field);

	return isLeafType(getNamedType(field.type))
		? [`${pad}${call}`]
		: [`${pad}${call} {`, ...inner, `${pad}}`];
}

export function starterForOperation(schema: GraphQLSchema, path: string): Starter | undefined {
	const [rootName, fieldName] = path.split(".");
	const root = rootName === "Mutation" ? schema.getMutationType() : schema.getQueryType();
	const field = root?.getFields()[fieldName ?? ""];

	if (!root || !field) {
		return undefined;
	}

	const b = new Builder();

	const target = getNamedType(field.type);
	const body = fieldBlock(b, field, 1, selectionWithPayload(target, 2));

	return b.operation(rootName === "Mutation" ? "mutation" : "query", pascal(field.name), body);
}

// Mutation payloads usually wrap the interesting object one level down, so select into it too.
function selectionWithPayload(type: GraphQLNamedType, depth: number): string[] {
	const lines = leafSelection(type, depth);

	if (!isObjectType(type) || !type.name.endsWith("Payload")) {
		return lines;
	}

	const pad = INDENT.repeat(depth);
	const extra: string[] = [];

	for (const field of Object.values(type.getFields())) {
		const named = getNamedType(field.type);

		if (isLeafType(named) || field.args.some((a) => isNonNullType(a.type))) {
			continue;
		}

		extra.push(`${pad}${field.name} {`, ...leafSelection(named, depth + 1), `${pad}}`);

		if (extra.length > 12) {
			break;
		}
	}

	return [...lines.filter((l) => !l.endsWith("__typename") || !extra.length), ...extra];
}

// Picks the path with the fewest required arguments, then the fewest hops.
// Types only reachable through a mutation's payload get a mutation.
export function starterForType(schema: GraphQLSchema, typeName: string): Starter | undefined {
	const target = schema.getType(typeName);

	if (!target || !(isObjectType(target) || isAbstractType(target) || isInterfaceType(target))) {
		return undefined;
	}

	for (const root of [schema.getQueryType(), schema.getMutationType()]) {
		if (!root) {
			continue;
		}

		const path = findPath(root, target);

		if (!path) {
			continue;
		}

		const b = new Builder();
		let body = leafSelection(target, path.length + 1);

		for (let i = path.length - 1; i >= 0; i--) {
			body = fieldBlock(b, path[i]!, i + 1, body);
		}

		return b.operation(
			root === schema.getMutationType() ? "mutation" : "query",
			typeName,
			body,
		);
	}
	return undefined;
}

interface Step {
	type: Composite;
	path: GraphQLField<unknown, unknown>[];
	cost: number;
}

function findPath(
	root: GraphQLObjectType,
	target: GraphQLNamedType,
): GraphQLField<unknown, unknown>[] | undefined {
	const best = new Map<string, number>([[root.name, 0]]);

	let frontier: Step[] = [{ type: root, path: [], cost: 0 }];
	let found: Step["path"] | undefined;
	let foundCost = Infinity;

	for (let depth = 0; depth < 6 && frontier.length && !found; depth++) {
		const next: Step[] = [];

		for (const step of frontier) {
			for (const field of Object.values(step.type.getFields())) {
				if (field.deprecationReason) {
					continue;
				}

				const named = getNamedType(field.type);
				const cost =
					step.cost + field.args.filter((a) => isNonNullType(a.type)).length * 2 + 1;

				if (named === target) {
					if (cost < foundCost) {
						found = [...step.path, field];
						foundCost = cost;
					}

					continue;
				}

				if (!isObjectType(named) && !isInterfaceType(named)) {
					continue;
				}

				if ((best.get(named.name) ?? Infinity) <= cost) {
					continue;
				}

				best.set(named.name, cost);
				next.push({ type: named, path: [...step.path, field], cost });
			}
		}

		frontier = next;
	}

	return found;
}

export const DEFAULT_QUERY = `# Write a query against Twitch's schema. Autocomplete with Ctrl+Space,
# and Ctrl+click a field to open its reference page.
query Channel($login: String!) {
  user(login: $login) {
    id
    displayName
    description
    stream {
      title
      viewersCount
    }
  }
}
`;

export const DEFAULT_VARIABLES = `{
  "login": "twitch"
}`;
