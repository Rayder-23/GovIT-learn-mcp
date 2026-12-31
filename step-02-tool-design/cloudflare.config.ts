import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
	worker: {
		name: "learn-mcp-step-02",
		compatibilityDate: "2026-12-30",
		entrypoint,
		env: {
			NOTES: bindings.kv({ id: "2f268f00eac8446b9f435fafe32e655a" }),
		},
		observability: {
			enabled: true,
			logs: { enabled: true },
		},
	},
});
