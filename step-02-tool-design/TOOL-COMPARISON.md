# A bad tool and a good one

Both read from the same store. The bad one is [src/examples/bad-get-data.ts](src/examples/bad-get-data.ts), which the server never registers. The good one is [src/tools/get-note.ts](src/tools/get-note.ts).

| | `get_data` (bad) | `get_note` (good) |
|---|---|---|
| Name | "data" could be anything | says "note", a word the user says |
| Description | none | what it does, when to use it, and to call `list_notes` for the ID |
| Input | `input`, any string | `note_id`, must be a UUID, described |
| What it reads | any key in the store | only keys that start with `note:` |
| Output | raw stored text | a readable sentence and structured content with a schema |
| Annotations | none, so a host must assume it may be destructive | read-only |
| Failure | the word "error" | what went wrong and what to do next |

Take the question "What did I write about Karachi Foods?".

With `get_data`, the model may not choose the tool at all, because nothing about it mentions notes. If it does, it can pass "Karachi Foods" as `input`. That is accepted, matches no key and returns "error", which gives it no next step.

With `get_note`, the schema shows that a company name is not an ID, and the description sends the model to `list_notes` first. The list shows each note's client name, so the model can pick the right ID and read the note.

These are expectations from the design. I have not measured them with a model: the bad tool is never offered to one.
