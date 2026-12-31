import type { McpServer } from "@modelcontextprotocol/server";
import { env } from "cloudflare:workers";
import { z } from "zod";
import { summaryShape } from "../notes.ts";
import type { NoteSummary } from "../notes.ts";

// Keeps the reply small enough for a model's context.
const MAX_NOTES = 100;

const outputSchema = z.object({
	notes: z.array(z.object(summaryShape)).describe("The notes, newest first"),
	more_notes_exist: z.boolean().describe("True if there are notes beyond the ones listed"),
});

export function registerListNotes(server: McpServer): void {
	server.registerTool(
		"list_notes",
		{
			title: "List account notes",
			description:
				"List the sales rep's account notes about customers: each note's ID, title, client name and creation date, without the body. Use it to find a note about a client or topic, or to see what notes exist. To read what one note says, pass its ID to get_note.",
			inputSchema: z.object({}),
			outputSchema,
			annotations: { readOnlyHint: true, openWorldHint: false },
		},
		async () => {
			const page = await env.NOTES.list<NoteSummary>({ prefix: "note:", limit: MAX_NOTES });
			const notes = page.keys
				.flatMap((key) =>
					key.metadata ? [{ note_id: key.name.slice("note:".length), ...key.metadata }] : [],
				)
				.sort((a, b) => b.created_at.localeCompare(a.created_at));

			// The IDs are in the text too, for hosts that don't read structured content.
			const lines = notes.map(
				(note) =>
					`- ${note.title} (${note.client_name}, ${note.created_at.slice(0, 10)}) ID ${note.note_id}`,
			);
			const more = page.list_complete ? "" : "\nMore notes exist than are listed here.";

			return {
				content: [
					{
						type: "text",
						text: notes.length
							? `${notes.length} note(s):\n${lines.join("\n")}${more}`
							: "There are no notes yet.",
					},
				],
				structuredContent: { notes, more_notes_exist: !page.list_complete },
			};
		},
	);
}
