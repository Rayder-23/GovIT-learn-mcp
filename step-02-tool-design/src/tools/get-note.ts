import type { McpServer } from "@modelcontextprotocol/server";
import { env } from "cloudflare:workers";
import { z } from "zod";
import { noteId, noteKey, noteNotFound, summaryShape } from "../notes.ts";
import type { Note } from "../notes.ts";

const outputSchema = z.object({ ...summaryShape, body: z.string().describe("The note itself") });

export function registerGetNote(server: McpServer): void {
	server.registerTool(
		"get_note",
		{
			title: "Read an account note",
			description:
				"Read the full text of one account note. Use it when the user asks what a note says or what was written about a client. It needs the note's ID: if you don't have it, call list_notes first.",
			inputSchema: z.object({ note_id: noteId }),
			outputSchema,
			annotations: { readOnlyHint: true, openWorldHint: false },
		},
		async ({ note_id }) => {
			const note = await env.NOTES.get<Note>(noteKey(note_id), "json");

			if (!note) {
				return noteNotFound(note_id);
			}

			const text = `${note.title} (${note.client_name}, ${note.created_at.slice(0, 10)})\n\n${note.body}`;

			return { content: [{ type: "text", text }], structuredContent: note };
		},
	);
}
