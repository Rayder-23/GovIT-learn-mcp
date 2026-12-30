import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

const inputSchema = z.object({
	name: z.string().trim().min(1).max(100).describe("The name of the person to greet"),
});

const outputSchema = z.object({
	greeting: z.string().describe("The friendly greeting"),
});

export function registerGreet(server: McpServer): void {
	server.registerTool(
		"greet",
		{
			title: "Greet a person",
			description:
				"Return a friendly greeting for a named person. Use it when the user asks you to greet or welcome someone. It does not tell the time.",
			inputSchema,
			outputSchema,
			annotations: { readOnlyHint: true, openWorldHint: false },
		},
		({ name }) => {
			const greeting = `Hello, ${name}! Welcome to Stockroom.`;

			return {
				content: [{ type: "text", text: greeting }],
				structuredContent: { greeting },
			};
		},
	);
}
