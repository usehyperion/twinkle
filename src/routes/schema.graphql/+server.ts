import { getModel } from "#lib/server/schema.ts";

export function GET() {
	return new Response(getModel().sdl, {
		headers: {
			"content-type": "text/plain; charset=utf-8",
			"access-control-allow-origin": "*",
		},
	});
}
