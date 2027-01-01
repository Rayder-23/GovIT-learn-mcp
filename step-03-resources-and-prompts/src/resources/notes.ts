import { ResourceNotFoundError, ResourceTemplate } from "@modelcontextprotocol/server";
import type { McpServer } from "@modelcontextprotocol/server";
import { env } from "cloudflare:workers";
import { listNotes, noteKey, noteText } from "../notes.ts";
import type { Note } from "../notes.ts";

// The same notes the tools reach, for a person to attach to a chat.
export function registerNoteResources(server: McpServer): void {
	const template = new ResourceTemplate("note://{id}", {
		list: async () => {
			const { notes } = await listNotes();

			return {
				resources: notes.map((note) => ({
					uri: `note://${note.note_id}`,
					name: note.title,
					// Without this, every entry inherits the template's "Account note" title.
					title: note.title,
					description: `${note.client_name}, ${note.created_at.slice(0, 10)}${note.tag ? `, tag: ${note.tag}` : ""}`,
					mimeType: "text/plain",
				})),
			};
		},
	});

	server.registerResource(
		"note",
		template,
		{
			title: "Account note",
			description: "One of Stockroom's account notes about a customer",
			mimeType: "text/plain",
			cacheHint: { ttlMs: 5000, cacheScope: "private" },
		},
		async (uri, { id }) => {
			const note = await env.NOTES.get<Note>(noteKey(String(id)), "json");

			if (!note) {
				throw new ResourceNotFoundError(uri.href);
			}

			return { contents: [{ uri: uri.href, mimeType: "text/plain", text: noteText(note) }] };
		},
	);
}
