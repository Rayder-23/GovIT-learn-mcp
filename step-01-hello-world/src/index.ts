import { createMcpHandler } from "agents/mcp/server";
import { createServer } from "./server.ts";

// Built once per isolate. It holds no request data: it calls createServer
// for every request.
const handler = createMcpHandler(createServer);

export default {
	fetch(request, env, ctx) {
		return handler(request, env, ctx);
	},
} satisfies ExportedHandler;
