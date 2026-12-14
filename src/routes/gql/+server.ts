import type { RequestHandler } from "@sveltejs/kit";
import type { DocumentNode } from "graphql";
import { error, redirect } from "@sveltejs/kit";
import { execute, GraphQLError, parse, validate } from "graphql";

import { getSchema } from "#lib/server/schema.ts";

export const prerender = false;

const CORS = {
	"access-control-allow-origin": "*",
	"access-control-allow-methods": "GET, POST, OPTIONS",
	"access-control-allow-headers": "content-type, accept",
	"access-control-max-age": "86400",
};

const MAX_QUERY_BYTES = 100_000;

// The schema never changes within a deploy, so neither does the response to a given request.
// Results live in this isolate's memory and in the colo's cache, so the schema is built rarely.
const memory = new Map<string, string>();
const MEMORY_LIMIT = 64;

interface Params {
	query?: unknown;
	variables?: unknown;
	operationName?: unknown;
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function hash(text: string) {
	const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
	return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function respond(body: string, status = 200, extra: Record<string, string> = {}) {
	return new Response(body, {
		status,
		headers: {
			"content-type": "application/graphql-response+json; charset=utf-8",
			...CORS,
			...extra,
		},
	});
}

function fail(message: string, status = 400) {
	return {
		body: JSON.stringify({ errors: [{ message }] }),
		status,
	};
}

function run({ query, variables, operationName }: Params): { body: string; status: number } {
	if (typeof query !== "string" || !query.trim()) {
		return fail("Send a GraphQL document in the `query` parameter.");
	}

	if (query.length > MAX_QUERY_BYTES) {
		return fail("The query is larger than 100 KB.", 413);
	}

	if (variables != null && !isRecord(variables)) {
		return fail("`variables` must be a JSON object.");
	}

	if (operationName != null && typeof operationName !== "string") {
		return fail("`operationName` must be a string.");
	}

	const schema = getSchema();
	let document: DocumentNode;

	try {
		document = parse(query);
	} catch (e) {
		return {
			body: JSON.stringify({
				errors: [e instanceof GraphQLError ? e.toJSON() : { message: String(e) }],
			}),
			status: 400,
		};
	}

	const errors = validate(schema, document);

	if (errors.length) {
		return {
			body: JSON.stringify({ errors: errors.map((e) => e.toJSON()) }),
			status: 400,
		};
	}

	// No resolvers: introspection answers in full, and every data field resolves to null.
	const result = execute({
		schema,
		document,
		variableValues: variables,
		operationName: operationName,
	});

	if (result instanceof Promise) {
		return fail("Unexpected asynchronous execution.", 500);
	}

	return {
		body: JSON.stringify(result),
		status: 200,
	};
}

async function handle(params: Params, _request: Request, origin: string) {
	const key = await hash(
		JSON.stringify([params.query, params.variables ?? null, params.operationName ?? null]),
	);

	const cached = memory.get(key);

	if (cached) {
		return respond(cached, 200, { "x-twinkle-cache": "memory" });
	}

	const cache = typeof caches === "undefined" ? undefined : caches.default;
	const cacheKey = new Request(`${origin}/gql/__cache/${key}`);
	const hit = await cache?.match(cacheKey);

	if (hit) {
		const body = await hit.text();
		remember(key, body);

		return respond(body, 200, { "x-twinkle-cache": "colo" });
	}

	const { body, status } = run(params);

	if (status === 200) {
		remember(key, body);

		await cache?.put(
			cacheKey,
			new Response(body, {
				headers: {
					"cache-control": "public, max-age=604800",
				},
			}),
		);
	}

	return respond(body, status, { "x-twinkle-cache": "miss" });
}

function remember(key: string, body: string) {
	if (memory.size >= MEMORY_LIMIT) {
		memory.delete(memory.keys().next().value!);
	}

	memory.set(key, body);
}

export const OPTIONS: RequestHandler = () => new Response(null, { status: 204, headers: CORS });

export const GET: RequestHandler = async ({ url, request }) => {
	const query = url.searchParams.get("query");

	if (query == null && request.headers.get("accept")?.includes("text/html")) {
		redirect(307, "/playground");
	}

	let variables: unknown;
	try {
		const raw = url.searchParams.get("variables");
		variables = raw ? JSON.parse(raw) : undefined;
	} catch {
		return respond(
			JSON.stringify({ errors: [{ message: "`variables` is not valid JSON." }] }),
			400,
		);
	}
	return handle(
		{ query, variables, operationName: url.searchParams.get("operationName") },
		request,
		url.origin,
	);
};

export const POST: RequestHandler = async ({ request, url }) => {
	let params: unknown;

	try {
		params = await request.json();
	} catch {
		error(400, 'Send a JSON body like {"query": "{ __typename }"}.');
	}

	if (Array.isArray(params)) {
		return respond(
			JSON.stringify({ errors: [{ message: "Batched requests aren't supported." }] }),
			400,
		);
	}

	if (!isRecord(params)) {
		error(400, 'Send a JSON body like {"query": "{ __typename }"}.');
	}

	return handle(params, request, url.origin);
};
