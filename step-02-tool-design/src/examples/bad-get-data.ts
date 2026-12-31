// Deliberately badly designed, for comparison with ../tools/get-note.ts.
// server.ts never registers it, so no model can see or call it.
import type { McpServer } from "@modelcontextprotocol/server";
import { env } from "cloudflare:workers";
import { z } from "zod";

export function registerBadGetData(server: McpServer): void {
	server.registerTool(
		"get_data",
		{ inputSchema: z.object({ input: z.string() }) },
		async ({ input }) => {
			const data = await env.NOTES.get(input);

			return { content: [{ type: "text", text: data ?? "error" }] };
		},
	);
}
