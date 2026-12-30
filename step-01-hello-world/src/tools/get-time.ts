import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

const inputSchema = z.object({
	timezone: z
		.string()
		.max(64)
		.optional()
		.describe('IANA time zone name, for example "Asia/Karachi". Defaults to "UTC".'),
});

const outputSchema = z.object({
	timezone: z.string().describe("The time zone used"),
	iso: z.string().describe("The current moment in ISO 8601, in UTC"),
	formatted: z.string().describe("The current wall-clock time in that time zone"),
});

export function registerGetTime(server: McpServer): void {
	server.registerTool(
		"get_time",
		{
			title: "Get the current time",
			description:
				"Return the current date and time, optionally in a given IANA timezone (UTC if omitted). Use it whenever the user asks what time or date it is, including in a particular city or country.",
			inputSchema,
			outputSchema,
			annotations: { readOnlyHint: true, openWorldHint: false },
		},
		({ timezone = "UTC" }) => {
			const now = new Date();
			let formatter: Intl.DateTimeFormat;

			try {
				formatter = new Intl.DateTimeFormat("en-GB", {
					timeZone: timezone,
					dateStyle: "full",
					timeStyle: "long",
				});
			} catch {
				// An error result, not a throw, tells the model how to try again.
				return {
					isError: true,
					content: [
						{
							type: "text",
							text: `Unknown time zone "${timezone}". Use an IANA name such as "Asia/Karachi" or "Europe/London".`,
						},
					],
				};
			}

			const result = { timezone, iso: now.toISOString(), formatted: formatter.format(now) };

			return {
				content: [{ type: "text", text: `${result.formatted} (${timezone})` }],
				structuredContent: result,
			};
		},
	);
}
