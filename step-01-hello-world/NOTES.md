# Step 01 notes: Hello World: A Minimal Remote MCP Server on Cloudflare

Live server: https://learn-mcp-step-01.rayder-23.workers.dev/mcp
Route: FDE Hackathon
Hours: in class 1 hr, 20 mins · at home 0  · total 1 hr, 20 mins

## What I built and how to run it

A remote MCP server on Cloudflare Workers, served over Streamable HTTP at `/mcp`, with no sign-in. It has two read-only tools:

- `greet`: takes a required `name` (1 to 100 characters) and returns a greeting.
- `get_time`: takes an optional IANA `timezone` (default `UTC`). `iso` is the moment in UTC and `formatted` is the wall-clock time in that zone. An unknown zone returns an error that suggests a valid one.

The server keeps nothing between requests: one handler is created when the Worker starts, and it builds a new `McpServer` for every request.

| File | What it does |
| --- | --- |
| `src/index.ts` | The Worker entry point and the handler |
| `src/server.ts` | Builds the server and registers the tools |
| `src/tools/` | One file per tool |
| `test/stateless.test.ts` | 20 concurrent `greet` calls, and the `get_time` cases |
| `cloudflare.config.ts` | Worker name, compatibility date and logging |

Run these inside `step-01-hello-world/`:

```bash
npm install          # install the pinned versions
npm run dev          # local server at http://localhost:5173/mcp
npm test             # tests in the Workers runtime
npm run typecheck    # Worker types, then tsc
npm run check        # format, lint and types
npx cf auth login    # sign in once per computer (approve in the browser)
npm run deploy       # deploy to Cloudflare
```

To inspect a running server, local or deployed:

```bash
npx @modelcontextprotocol/inspector
```

## My decisions

- One file per tool in `src/tools/`, instead of both tools in `src/server.ts` for more readable code.
- `iso` stays in UTC (ending in `Z`) following one consistent zone, not Karachi time with `+05:00`. `formatted` already shows the local time.

## Screenshots

- `claude.png`: Claude calling both tools + Recoverable error.
- `chatgpt.png`: ChatGPT calling both tools.

## Practice

Practice: 1 B, 2 D, 3 A, 4 C, 5 A, 6 C, 7 B, 8 D, 9 D, 10 C, 11 D, 12 C, 13 A, 14 A, 15 D

## Failed tests

My rule: every failed test is reported here, with the reason, even when the fault is not in my code.

Checked on 2026-12-30 on Windows 11 (Python 3.14, Node 26.13.1).

**My project:** `npm run typecheck` passes and `npm test` passes (4 of 4).

**The bootcamp's work-checker, unchanged:** still failing on rerun.

- Its self-test passes 35 of 38 and says not to trust its report until that is fixed.
- Its step check lists 4 exceptions for this step.

| What failed | Why (reproduced by running code) |
| --- | --- |
| Self-test `--run reports a passing typecheck`; step check says `npm typecheck` and `npm test` exit with code 127 | On Windows, npm is `npm.CMD`. The checker starts plain `npm` without a shell, which gives `WinError 2` (file not found). The full path from `shutil.which("npm")` works. |
| Self-tests `a saved report carries a valid seal` and `a review below the seal doesn't count as an edit` | The report is saved as UTF-8, but the self-test reads it back with the Windows default (`cp1252`), which garbles non-ASCII characters, so the seal no longer matches. Read as UTF-8, it matches. |
| Step check says the live server answered HTTP 403 (Cloudflare error 1010) | Not Windows-specific. The checker sends no `User-Agent`, so Python sends its default, which Cloudflare's [Browser Integrity Check](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/#browser-integrity-check-on-workersdev) blocks. It can't be turned off on `workers.dev`. Another learner reported it on macOS in [issue 51](https://github.com/panaversity/learn-mcp/issues/51). The same request with `User-Agent: work-checker/1` returned 200 and listed `greet` and `get_time`. |
| Step check says no `package-lock.json` is committed | Correct at the time: nothing in this step was committed yet. The file exists and goes in the step's commit. |

To confirm these causes, I fixed these three problems in a temporary copy of `check.py`, outside the repo. The copy passed 38 of 38 self-tests, and the only step check exception left was the uncommitted lockfile. The bootcamp's own skill is unchanged.

## Reflection

- What I learned: How to create a stateless MCP server with multiple tools, properly formatted outputs and recoverable errors. I understood the benefits of stateless over module level in regards to system design and engineering. How Cloudflare deployment makes it easy to connect with any online AI Chat/Agent.
- What was hard, and how I got past it: How under load a module level mcp server could fail under concurrent load. I asked my coding agent to explain it using examples and refer to material in the Agent Factory Book, which helped a lot.
- What I will learn next on my own: I'm done with this step and will keep learning by building the next ones, starting with how tool design affects which tool the model picks (step 02).
