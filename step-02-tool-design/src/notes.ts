import { z } from "zod";

// What list_notes needs. It is stored as KV metadata, so listing never reads a body.
export type NoteSummary = {
	title: string;
	client_name: string;
	created_at: string;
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
};

export const noteKey = (id: string): string => `note:${id}`;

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
