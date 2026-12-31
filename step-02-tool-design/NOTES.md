# Step 02 notes: Designing Good Tools

Live server: https://learn-mcp-step-02.rayder-23.workers.dev/mcp
Route: FDE Hackathon
Hours: in class 1 hr 40 mins · at home 0 · total 1 hr 40 mins

## What I built and how to run it

A remote MCP server on Cloudflare Workers, served over Streamable HTTP at `/mcp`, with no sign-in. It keeps a sales rep's account notes in Workers KV and has four tools:

| Tool | Takes | Does | Annotations |
| --- | --- | --- | --- |
| `list_notes` | nothing | lists ID, title, client and date, up to 100 notes | read-only |
| `get_note` | `note_id` | reads one note | read-only |
| `create_note` | `title`, `client_name`, `body` | saves a new note | not destructive |
| `delete_note` | `note_id` | deletes one note for good | destructive |

Nothing is kept in the Worker's memory: every request gets a new `McpServer`, and the notes live in the `NOTES` KV namespace.

| File | What it does |
| --- | --- |
| `src/tools/` | One file per tool |
| `src/notes.ts` | The note's shape, its key and the "not found" message |
| `src/examples/bad-get-data.ts` | A deliberately bad tool, never registered |
| `test/notes.test.ts` | Concurrent saves, listing, deleting, errors and annotations |
| `cloudflare.config.ts` | Worker name, KV binding and logging |

Run these inside `step-02-tool-design/`:

```bash
npm install          # install the pinned versions
npm run dev          # local server at http://localhost:5173/mcp
npm test             # tests in the Workers runtime
npm run typecheck    # Worker types, then tsc
npm run check        # format, lint and types
npm run deploy       # deploy to Cloudflare
```

See [TOOL-COMPARISON.md](TOOL-COMPARISON.md) for the bad tool beside the good one.

## My decisions

- `get_note` and `delete_note` take a `note_id` that the model gets from `list_notes`. Both tools follow a schema that refuses text that isn't structured like an ID and the server refuses an ID that doesn't exist, so the model must take a valid one from `list_notes`.
- `list_notes` returns each note's ID, title, client name and date, not its body. This keeps the response shape small as the main body can contain a lot of text, so the model would read whole notes for no benefit. Reading a body is left to `get_note`.
- One file per tool in `src/tools/`, as in step 1, to keep the code easy to read.
- `create_note`'s description opens with my sentence, "Record a customer call or follow-up in Stockroom's shared account notes." It includes key words a rep would use and differentiates the notes from chat memory. I learned this from the first prompt in ChatGPT.
- I turned on ChatGPT's "Connector search" setting because at the first prompt, it used its own memory instead. I turned that setting on in case the model wasn't seeing my connector.
- I left the new `delete_note` wording untested. I've understood how much tool descriptions matter to whether an agent calls a tool. I've already experienced a back-and-forth fix with `create_note` and I expect the new description to help, but I haven't verified it.

## Screenshots

- `claude.png`: Claude searching the tools, then saving a note.
- `chatgpt.png`: ChatGPT saving a note.
- [SCREENSHOTS.md](SCREENSHOTS.md): all the test screenshots, with results.

## Practice

Practice: 1 B, 2 C, 3 A, 4 C, 5 B, 6 D, 7 B, 8 B, 9 D, 10 B, 11 A, 12 A, 13 D, 14 A, 15 B

Marked: 11 of 15. Missed 1, 5, 9 and 11.

## Failed tests

- 2026-12-31, `npm run check` (lint), after writing the notes tools: 3 errors, `consistent-type-specifier-style`, in `src/tools/create-note.ts` and `src/tools/get-note.ts`. Cause: the types were imported with inline `type` markers, and the project's lint rule wants a separate `import type` line. Fixed, and the check, typecheck and 4 tests passed on the rerun.
- 2026-12-31, `npm test`, after adding structured output: 2 failed, 3 passed. Cause: the test's reply schema required `structuredContent`, but error results have none. The output shown named "refuses input outside the schema". The other failure was cut off, most likely "deletes a note once", which also reads error results. A mistake in the test, not the server. Fixed by making the field optional; all 5 tests passed on the rerun.
- 2026-12-31, `npm run check` (lint), same change: 2 errors in `test/notes.test.ts`, a spread of an empty object and a helper returning `unknown`. Fixed, and the rerun passed.
- 2026-12-31, tool-selection test, prompt 1 ("...Please keep a record of that."): the chat app saved to its own memory ("Memory updated") and did not call `create_note`. Likely cause, not yet confirmed: the app preferred its built-in memory because our name and description don't set the team's account notes apart from it.
- 2026-12-31, the same prompt again in ChatGPT: it called `create_note`. Two things had changed since the miss (the description now opens "Record a customer call or follow-up in Stockroom's shared account notes", and ChatGPT's "Connector search" setting was turned on), so this run does not show which one fixed it.
- 2026-12-31, ChatGPT prompt 1, the run that worked: the server held two Karachi Foods notes saved 2 seconds apart, with slightly different titles. ChatGPT's view showed only one "Recorded" line, so the cause is not known.
- 2026-12-31, prompts 2 to 4: the right note tools were used in both apps. The two Lahore Traders notes are one from each app (Claude's ID matches one of them), so they are expected.
- 2026-12-31, prompt 5 ("...get rid of that reminder") in ChatGPT: it looked in its own scheduled tasks first, found nothing, then mentioned the Stockroom note and offered to remove it. Nothing was deleted. Likely cause: "reminder" matches ChatGPT's built-in feature, and `delete_note` does not use that word.
- 2026-12-31, prompt 5 in Claude: it called `delete_note` three times and removed all three Karachi Foods notes without asking which. It said what it was doing, and the three notes recorded the same request. I expected it to ask first.
- 2026-12-31, after prompt 5: `delete_note`'s description was changed to mention "customer reminder or follow-up", "get rid of", and checking with the user when several notes match, then redeployed. **Not retested** in ChatGPT or Claude, so it is unknown whether this fixes either behaviour.

## Reflection

- What I learned: Tool descriptions heavily influence whether the agent calls my tools. What makes tools well designed is the attention to detail in their descriptions, titles and annotations. Everything matters, and it culminates in the agent picking the right tools and using the MCP server efficiently.
- What was hard, and how I got past it: Diagnosing the tool descriptions and getting the agents to use the tools. I got past it through back-and-forth changes and testing until both agents used the tools for saving and finding notes.
- What I will learn next on my own: Nothing extra for now. As I said in step 1, I will keep learning by building the next step (step 03).
