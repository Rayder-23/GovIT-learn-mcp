import type { McpServer } from "@modelcontextprotocol/server";
import { env } from "cloudflare:workers";
import { z } from "zod";
import { noteId, noteKey, noteNotFound } from "../notes.ts";

const outputSchema = z.object({
	deleted_note_id: z.string().describe("The ID of the deleted note"),
});

export function registerDeleteNote(server: McpServer, onNotesChanged: () => void): void {
	server.registerTool(
		"delete_note",
		{
			title: "Delete an account note",
			description:
				"Permanently delete one account note, such as a finished customer reminder or follow-up. Use it only when the user asks to delete, remove or get rid of one. If more than one note could match, check with the user which to delete. It needs the note's ID: if you don't have it, call list_notes first.",
			inputSchema: z.object({ note_id: noteId }),
			outputSchema,
			annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: false },
		},
		async ({ note_id }) => {
			// KV deletes a missing key without complaint, so look first.
			if ((await env.NOTES.get(noteKey(note_id))) === null) {
				return noteNotFound(note_id);
			}

			await env.NOTES.delete(noteKey(note_id));
			onNotesChanged();

			return {
				content: [{ type: "text", text: `Deleted note ${note_id}.` }],
				structuredContent: { deleted_note_id: note_id },
			};
		},
	);
}
