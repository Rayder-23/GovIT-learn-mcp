import { exports } from "cloudflare:workers";
import { describe, expect, it } from "vite-plus/test";
import { z } from "zod";

const reply = z.object({
	result: z.object({
		isError: z.boolean().optional(),
		content: z.array(z.object({ type: z.string(), text: z.string() })),
		structuredContent: z.unknown().optional(),
	}),
});

// A 2026-07-28 request: no handshake, so it carries its own version and capabilities.
async function send<T>(
	schema: z.ZodType<T>,
	method: string,
	params: object,
	name?: string,
): Promise<T> {
	const response = await exports.default.fetch("http://localhost/mcp", {
		method: "POST",
		headers: {
			host: "localhost",
			"content-type": "application/json",
			accept: "application/json, text/event-stream",
			"mcp-protocol-version": "2026-07-28",
			"mcp-method": method,
			...(name ? { "mcp-name": name } : null),
		},
		body: JSON.stringify({
			jsonrpc: "2.0",
			id: 1,
			method,
			params: {
				...params,
				_meta: {
					"io.modelcontextprotocol/protocolVersion": "2026-07-28",
					"io.modelcontextprotocol/clientInfo": { name: "test", version: "1.0.0" },
					"io.modelcontextprotocol/clientCapabilities": {},
				},
			},
		}),
	});
	const text = await response.text();
	expect(response.status, text).toBe(200);

	// The reply is plain JSON or a single server-sent event.
	const json = text.startsWith("{") ? text : (/^data: (.*)$/m.exec(text)?.[1] ?? "");
	return schema.parse(JSON.parse(json));
}

async function callTool(name: string, args: Record<string, string>) {
	const { result } = await send(reply, "tools/call", { name, arguments: args }, name);
	return {
		isError: result.isError ?? false,
		text: result.content[0]?.text ?? "",
		data: result.structuredContent,
	};
}

const created = z.object({ note_id: z.uuid() });
const listed = z.object({
	notes: z.array(
		z.object({
			note_id: z.string(),
			title: z.string(),
			client_name: z.string(),
		}),
	),
});

async function createNote(title: string, body: string): Promise<string> {
	const result = await callTool("create_note", { title, client_name: "Karachi Foods", body });
	return created.parse(result.data).note_id;
}

describe("notes", () => {
	it("keeps 20 concurrent notes apart", async () => {
		const numbers = Array.from({ length: 20 }, (_, i) => i);
		const ids = await Promise.all(numbers.map((i) => createNote(`Title ${i}`, `Body ${i}`)));
		const notes = await Promise.all(ids.map((note_id) => callTool("get_note", { note_id })));

		expect(new Set(ids).size).toBe(20);
		expect(notes.map((note) => z.object({ body: z.string() }).parse(note.data).body)).toEqual(
			numbers.map((i) => `Body ${i}`),
		);
	});

	it("lists a note without its body", async () => {
		const id = await createNote("Price list", "Ali wants a price list on Friday");
		const result = await callTool("list_notes", {});

		expect(listed.parse(result.data).notes).toContainEqual({
			note_id: id,
			title: "Price list",
			client_name: "Karachi Foods",
		});
		expect(result.text).toContain(id);
		expect(JSON.stringify(result)).not.toContain("Ali wants");
	});

	it("deletes a note once", async () => {
		const note_id = await createNote("Old", "Delete me");

		expect((await callTool("delete_note", { note_id })).isError).toBe(false);
		expect((await callTool("get_note", { note_id })).isError).toBe(true);
		expect((await callTool("delete_note", { note_id })).isError).toBe(true);
	});

	it("says what to do next when an ID is wrong", async () => {
		const note_id = crypto.randomUUID();
		const replies = await Promise.all([
			callTool("get_note", { note_id }),
			callTool("delete_note", { note_id }),
			callTool("get_note", { note_id: "not-an-id" }),
		]);

		for (const result of replies) {
			expect(result.isError).toBe(true);
			expect(result.text).toContain("list_notes");
		}
	});

	it("tells the host which tools change data", async () => {
		const tools = z.object({
			result: z.object({
				tools: z.array(
					z.object({
						name: z.string(),
						annotations: z.object({
							readOnlyHint: z.boolean(),
							destructiveHint: z.boolean().optional(),
						}),
					}),
				),
			}),
		});
		const { result } = await send(tools, "tools/list", {});

		expect(Object.fromEntries(result.tools.map((tool) => [tool.name, tool.annotations]))).toEqual({
			list_notes: { readOnlyHint: true },
			get_note: { readOnlyHint: true },
			create_note: { readOnlyHint: false, destructiveHint: false },
			delete_note: { readOnlyHint: false, destructiveHint: true },
		});
	});

	it("refuses input outside the schema", async () => {
		const tooLong = await callTool("create_note", {
			title: "x".repeat(81),
			client_name: "Karachi Foods",
			body: "Hello",
		});

		expect(tooLong.isError).toBe(true);
		expect((await callTool("get_note", { note_id: "not-an-id" })).isError).toBe(true);
	});
});

const anyReply = <T extends z.ZodType>(result: T) => z.object({ result });

describe("resources and prompts", () => {
	it("offers each note as a resource", async () => {
		const note_id = await createNote("Renewal", "Ali renews in March");
		const uri = `note://${note_id}`;

		const list = await send(
			anyReply(
				z.object({
					resources: z.array(z.object({ uri: z.string(), name: z.string(), title: z.string() })),
					cacheScope: z.string(),
				}),
			),
			"resources/list",
			{},
		);
		const read = await send(
			anyReply(z.object({ contents: z.array(z.object({ text: z.string() })) })),
			"resources/read",
			{ uri },
			uri,
		);

		expect(list.result.resources).toContainEqual({ uri, name: "Renewal", title: "Renewal" });
		expect(list.result.cacheScope).toBe("private");
		expect(read.result.contents[0]?.text).toContain("Ali renews in March");
	});

	it("keeps a tag only when one is given", async () => {
		await callTool("create_note", {
			title: "Tagged",
			client_name: "Karachi Foods",
			body: "Call back",
			tag: "follow-up",
		});

		expect((await callTool("list_notes", {})).text).toContain("tag: follow-up");
	});

	it("builds the summary request for a tag", async () => {
		const { result } = await send(
			anyReply(
				z.object({ messages: z.array(z.object({ content: z.object({ text: z.string() }) })) }),
			),
			"prompts/get",
			{ name: "summarize_notes", arguments: { tag: "follow-up" } },
			"summarize_notes",
		);

		expect(result.messages[0]?.content.text).toContain('tag is "follow-up"');
	});
});
