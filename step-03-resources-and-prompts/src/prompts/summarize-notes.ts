import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

const argsSchema = z.object({
	tag: z.string().trim().max(30).optional().describe("Only summarize notes with this tag"),
});

// A prompt does no work itself: it returns the request, and the model carries it out.
export function registerSummarizeNotes(server: McpServer): void {
	server.registerPrompt(
		"summarize_notes",
		{
			title: "Summarize this week's notes",
			description: "Summarize the last seven days of account notes, optionally for one tag",
			argsSchema,
		},
		({ tag }) => {
			const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
			const filter = tag ? ` and whose tag is "${tag}"` : "";
			const text = `Summarize Stockroom's account notes created on or after ${since}${filter}. Find them with list_notes, then read each one with get_note or its note://{id} resource. Group the summary by customer and list any follow-ups. If no note matches, say so instead of summarizing other notes.`;

			return { messages: [{ role: "user", content: { type: "text", text } }] };
		},
	);
}
