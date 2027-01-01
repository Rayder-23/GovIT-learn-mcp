import type { McpServer } from "@modelcontextprotocol/server";
import { env } from "cloudflare:workers";
import { z } from "zod";
import { noteKey } from "../notes.ts";
import type { Note, NoteSummary } from "../notes.ts";

// The short limits also keep the summary inside KV's 1,024-byte metadata limit.
const inputSchema = z.object({
	title: z.string().trim().min(1).max(80).describe("A short title saying what the note is about"),
	client_name: z
		.string()
		.trim()
		.min(1)
		.max(80)
		.describe('The customer company the note is about, for example "Karachi Foods"'),
	body: z.string().trim().min(1).max(2000).describe("The note itself, in the user's words"),
	tag: z
		.string()
		.trim()
		.min(1)
		.max(30)
		.optional()
		.describe(
			'A short label such as "follow-up". Set it only when the user gives one; never make one up.',
		),
});

const outputSchema = z.object({
	note_id: z.string().describe("The new note's ID, to pass to get_note or delete_note"),
});

export function registerCreateNote(server: McpServer, onNotesChanged: () => void): void {
	server.registerTool(
		"create_note",
		{
			title: "Save an account note",
			description:
				"Record a customer call or follow-up in Stockroom's shared account notes. Use it when the user asks to note, save, record or remember something about a client. It always adds a new note and never changes an existing one.",
			inputSchema,
			outputSchema,
			// destructiveHint defaults to true, so a tool that only adds must say it is false.
			annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
		},
		async ({ title, client_name, body, tag }) => {
			const summary: NoteSummary = {
				title,
				client_name,
				created_at: new Date().toISOString(),
				...(tag ? { tag } : null),
			};
			const note: Note = { note_id: crypto.randomUUID(), ...summary, body };

			await env.NOTES.put(noteKey(note.note_id), JSON.stringify(note), { metadata: summary });
			onNotesChanged();

			return {
				content: [
					{ type: "text", text: `Saved "${title}" for ${client_name}. ID ${note.note_id}` },
				],
				structuredContent: { note_id: note.note_id },
			};
		},
	);
}
