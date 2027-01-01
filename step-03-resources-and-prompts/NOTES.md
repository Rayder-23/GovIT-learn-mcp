# Step 03 notes: Resources and Prompts

Live server: https://learn-mcp-step-03.rayder-23.workers.dev/mcp
Route: FDE Hackathon
Hours: in class 1 hr · at home 0 · total 1 hr

## What I built and how to run it

The step 2 notes server on Cloudflare Workers, served over Streamable HTTP at `/mcp`, with no sign-in. The same account notes in Workers KV are now reachable three ways:

| Feature | Kind | Takes | Does |
| --- | --- | --- | --- |
| `list_notes` | tool | nothing | lists ID, title, client, date and tag, up to 100 notes |
| `get_note` | tool | `note_id` | reads one note |
| `create_note` | tool | `title`, `client_name`, `body`, optional `tag` | saves a new note |
| `delete_note` | tool | `note_id` | deletes one note for good |
| `note://{id}` | resource | | a note's text, for a person to attach to a chat |
| `summarize_notes` | prompt | optional `tag` | asks the model to summarize the last seven days of notes |

Creating or deleting a note also tells listening clients that the resource list changed.

| File | What it does |
| --- | --- |
| `src/tools/` | One file per tool |
| `src/resources/notes.ts` | The `note://{id}` resource template |
| `src/prompts/summarize-notes.ts` | The `summarize_notes` prompt |
| `src/notes.ts` | The note's shape, listing, text and the "not found" message |
| `src/index.ts` | The handler, which also sends the change notice |
| `test/notes.test.ts` | Tools, resources and the prompt |
| `cloudflare.config.ts` | Worker name, KV binding and logging |

Run these inside `step-03-resources-and-prompts/`:

```bash
npm install          # install the pinned versions
npm run dev          # local server at http://localhost:5173/mcp
npm test             # tests in the Workers runtime
npm run typecheck    # Worker types, then tsc
npm run check        # format, lint and types
npm run deploy       # deploy to Cloudflare
```

## My decisions

- I added an optional `tag` field to notes, because the tag should come from a person saving the note, not the model.
- Each resource entry shows the title, client name and date but not the text, because the rep does not need to read the whole note to pick the correct one to give to the model.
- I kept `get_note` beside the `note://{id}` resource, since the model needs a way to read data on its own if it finds the current data lacking.

## Tool, resource or prompt?

| Feature | Kind | Who chooses | Why |
|---|---|---|---|
| `list_notes` | Tool | Model | The model needs to find notes on its own |
| `get_note` | Tool | Model | Kept beside the resource: the model needs a way to read a note on its own when what it has is not enough |
| `create_note` | Tool | Model | It changes data |
| `delete_note` | Tool | Model | It changes data, and is marked destructive |
| `note://{id}` | Resource | Person or app | Lets a rep attach the exact note to a chat before the model does anything |
| `summarize_notes` | Prompt | Person | A ready-made request a manager picks. A candidate to become a skill in step 10 |

Nothing moves now. `get_note` and `note://{id}` return the same text on purpose, because they are for different choosers.

## Why MCP prompts are rarely used, and how a skill differs

A prompt only runs if a person finds it in their app's menu and picks it. Someone who just types "summarize this week's notes" never runs `summarize_notes`: the model does the work its own way with the tools, and may not stick to the last seven days, group by customer or list follow-ups. Apps also show prompts differently, and some not at all. MCP's maintainers say prompts have mostly fallen out of use.

| | MCP prompt | Skill served over MCP (step 10) |
|---|---|---|
| Who picks it | The person, from a menu | The model, when the request matches the skill's description |
| When it loads | When the person runs it | When the model decides it is needed |
| Across clients | Depends on the app showing a prompt menu | Works from an ordinary request, so nobody has to know a menu exists. Client support for skills over MCP is still rolling out |

## How the clients show resources and prompts (2027-01-01)

- **claude.ai:** a note could be attached from the resource list, and Claude answered from it without calling `get_note`. `summarize_notes` ran without a tag (both notes) and with `follow-up` (only Karachi Foods).
- **ChatGPT:** showed neither the resources nor the prompt. The tools worked: both test notes were saved with `create_note`. It then answered from a note saved only in claude.ai, by calling `list_notes` and `get_note`.

## Screenshots

- `claude.png`: a note attached as a resource, and Claude's answer.
- `chatgpt.png`: ChatGPT saving two notes.
- `screenshots/inspector-resource.png` and `screenshots/inspector-prompt.png`: the resource and the prompt in the MCP Inspector.
- [SCREENSHOTS.md](SCREENSHOTS.md): all the test screenshots, including the prompt being run.

## Practice

_Not done yet. The questions are optional and ungraded; to be done later._

## Failed tests

- 2027-01-01, first `npm test` after the copy: no tests ran (`ERR_RUNTIME_FAILURE`). The compatibility date was 2027-01-01, but the installed Workers runtime (`workerd` 1.20261217.1) accepts dates only up to 2026-12-31. Fixed by setting the date to 2026-12-31.
- 2027-01-01, `npm run check` after adding resources and the prompt: `test/notes.test.ts` was not formatted (long lines in the new tests). Fixed with `vp check --fix`.
- 2027-01-01, `npm run check` again: lint error, a test helper was defined inside `describe`. Fixed by moving it to the top level.
- 2027-01-01, checking the live server with Node just after the first deploy: failed twice with `UNABLE_TO_VERIFY_LEAF_SIGNATURE`, once even with `--use-system-ca`. A later run passed with no change, and the certificate chain then verified. Cause not known.
- 2027-01-01, found while testing in ChatGPT (no test caught it): every entry in `resources/list` had the title "Account note", inherited from the template, so notes looked identical in a title-first list. Fixed by setting each entry's `title`, and the test now checks it.
- 2027-01-01, `npm run check` and typecheck while adding that test: an edit added a second `title` field to another test schema. Fixed by removing it.

## Reflection

- What I learned: I learned what resources and prompts are and what separates them from tools and each other. I also understood who chooses from tools, resources and prompts. This allowed me to see that not everything must be a tool or resource, each has their advantage in a given situation and must be chosen with care and consideration.
- What was hard, and how I got past it: Understanding the connector menu to access my resources and prompts, as it is quite different between Claude and ChatGPT: ChatGPT gave no option at all for either, while Claude's menu is filled with many options that aren't from my MCP server. I got past it by looking up guides and image examples for the Claude menu. For ChatGPT, I looked into it and found it has no options for either resources or prompts, so I omitted testing those there.
- What I will learn next on my own: Nothing extra for now. I will keep learning by building step 04.
