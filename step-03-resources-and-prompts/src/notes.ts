import { env } from "cloudflare:workers";
import { z } from "zod";

// What list_notes needs. It is stored as KV metadata, so listing never reads a body.
export type NoteSummary = {
	title: string;
	client_name: string;
	created_at: string;
	tag?: string;
};

export type Note = NoteSummary & { note_id: string; body: string };

export const noteId = z
	.uuid({ error: "Not a note ID. Call list_notes and pass an ID exactly as it shows it." })
	.describe("The note's ID, exactly as list_notes or create_note returned it");

export const summaryShape = {
	note_id: z.string().describe("The note's ID, to pass to get_note or delete_note"),
	title: z.string().describe("The note's title"),
	client_name: z.string().describe("The customer company the note is about"),
	created_at: z.string().describe("When the note was saved, in ISO 8601 UTC"),
	tag: z.string().optional().describe("The label the user gave the note, if they gave one"),
};

export const noteKey = (id: string): string => `note:${id}`;

// Keeps replies small enough for a model's context.
const MAX_NOTES = 100;

// Shared by list_notes and resources/list, so both show the same notes.
export async function listNotes() {
	const page = await env.NOTES.list<NoteSummary>({ prefix: "note:", limit: MAX_NOTES });
	const notes = page.keys
		.flatMap((key) =>
			key.metadata ? [{ note_id: key.name.slice("note:".length), ...key.metadata }] : [],
		)
		.sort((a, b) => b.created_at.localeCompare(a.created_at));

	return { notes, more: !page.list_complete };
}

export const noteText = (note: Note): string => {
	const tag = note.tag ? `, tag: ${note.tag}` : "";
	return `${note.title} (${note.client_name}, ${note.created_at.slice(0, 10)}${tag})\n\n${note.body}`;
};

// Says what went wrong and what to do next, so the model can recover on its own.
export const noteNotFound = (id: string) => ({
	isError: true,
	content: [
		{
			type: "text" as const,
			text: `No note has the ID ${id}. It may have been deleted. Call list_notes to get the current IDs.`,
		},
	],
});
