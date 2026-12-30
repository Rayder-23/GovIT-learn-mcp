import { exports } from "cloudflare:workers";
import { describe, expect, it } from "vite-plus/test";
import { z } from "zod";

const reply = z.object({
	result: z.object({
		isError: z.boolean().optional(),
		content: z.array(z.object({ type: z.string(), text: z.string() })),
		structuredContent: z.record(z.string(), z.string()).optional(),
	}),
});

// A 2026-07-28 request: no handshake, so it carries its own version and capabilities.
async function callTool(
	name: string,
	args: Record<string, string>,
): Promise<z.infer<typeof reply>["result"]> {
	const response = await exports.default.fetch("http://localhost/mcp", {
		method: "POST",
		headers: {
			host: "localhost",
			"content-type": "application/json",
			accept: "application/json, text/event-stream",
			"mcp-protocol-version": "2026-07-28",
			"mcp-method": "tools/call",
			"mcp-name": name,
		},
		body: JSON.stringify({
			jsonrpc: "2.0",
			id: 1,
			method: "tools/call",
			params: {
				name,
				arguments: args,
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
	return reply.parse(JSON.parse(json)).result;
}

describe("greet", () => {
	it("gives each of 20 concurrent calls its own name", async () => {
		const names = Array.from({ length: 20 }, (_, i) => `User ${i}`);
		const results = await Promise.all(names.map((name) => callTool("greet", { name })));

		expect(results.map((result) => result.structuredContent?.greeting)).toEqual(
			names.map((name) => `Hello, ${name}! Welcome to Stockroom.`),
		);
	});
});

describe("get_time", () => {
	it("defaults to UTC", async () => {
		const result = await callTool("get_time", {});

		expect(result.structuredContent?.timezone).toBe("UTC");
		expect(result.structuredContent?.iso).toMatch(/Z$/);
	});

	it("uses the zone it is given", async () => {
		const result = await callTool("get_time", { timezone: "Asia/Karachi" });

		expect(result.structuredContent?.formatted).toContain("GMT+5");
	});

	it("explains how to recover from an unknown zone", async () => {
		const result = await callTool("get_time", { timezone: "Mars/Olympus" });

		expect(result.isError).toBe(true);
		expect(result.content[0]?.text).toContain("Asia/Karachi");
	});
});
