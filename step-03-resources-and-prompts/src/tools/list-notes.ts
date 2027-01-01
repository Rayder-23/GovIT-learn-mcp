import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { listNotes, summaryShape } from "../notes.ts";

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
				"List the sales rep's account notes about customers: each note's ID, title, client name, creation date and tag, without the body. Use it to find a note about a client or topic, or to see what notes exist. To read what one note says, pass its ID to get_note.",
			inputSchema: z.object({}),
			outputSchema,
			annotations: { readOnlyHint: true, openWorldHint: false },
		},
		async () => {
			const { notes, more } = await listNotes();

			// The IDs are in the text too, for hosts that don't read structured content.
			const lines = notes.map(
				(note) =>
					`- ${note.title} (${note.client_name}, ${note.created_at.slice(0, 10)}${note.tag ? `, tag: ${note.tag}` : ""}) ID ${note.note_id}`,
			);
			const rest = more ? "\nMore notes exist than are listed here." : "";

			return {
				content: [
					{
						type: "text",
						text: notes.length
							? `${notes.length} note(s):\n${lines.join("\n")}${rest}`
							: "There are no notes yet.",
					},
				],
				structuredContent: { notes, more_notes_exist: more },
			};
		},
	);
}
