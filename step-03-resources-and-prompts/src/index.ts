import { createMcpHandler } from "agents/mcp/server";
import { createServer } from "./server.ts";

// Built once per isolate. It holds no request data: it calls createServer
// for every request.
// notify reaches the clients holding a subscriptions/listen stream open on this handler.
const handler = createMcpHandler(() => createServer(() => handler.notify.resourcesChanged()));

export default {
	fetch(request, env, ctx) {
		return handler(request, env, ctx);
	},
} satisfies ExportedHandler;
