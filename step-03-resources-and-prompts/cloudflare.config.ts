import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
	worker: {
		name: "learn-mcp-step-03",
		compatibilityDate: "2026-12-31",
		entrypoint,
		env: {
			NOTES: bindings.kv({ id: "0d70d6ae2eee4f9da949d5b3dce5c803" }),
		},
		observability: {
			enabled: true,
			logs: { enabled: true },
		},
	},
});
