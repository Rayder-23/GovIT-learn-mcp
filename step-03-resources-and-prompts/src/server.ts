import { McpServer } from "@modelcontextprotocol/server";
import { registerSummarizeNotes } from "./prompts/summarize-notes.ts";
import { registerNoteResources } from "./resources/notes.ts";
import { registerCreateNote } from "./tools/create-note.ts";
import { registerDeleteNote } from "./tools/delete-note.ts";
import { registerGetNote } from "./tools/get-note.ts";
import { registerListNotes } from "./tools/list-notes.ts";

// A new server per request, so concurrent requests never share state.
export function createServer(onNotesChanged: () => void): McpServer {
	// Lists change when notes do, so clients may keep one only briefly, and privately.
	const server = new McpServer(
		{ name: "learn-mcp-step-03", version: "1.0.0" },
		{ cacheHints: { "resources/list": { ttlMs: 5000, cacheScope: "private" } } },
	);

	registerListNotes(server);
	registerGetNote(server);
	registerCreateNote(server, onNotesChanged);
	registerDeleteNote(server, onNotesChanged);
	registerNoteResources(server);
	registerSummarizeNotes(server);

	return server;
}
