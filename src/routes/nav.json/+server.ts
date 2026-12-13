import { getModel } from "#lib/server/schema.ts";

export function GET() {
	return Response.json(getModel().nav);
}
