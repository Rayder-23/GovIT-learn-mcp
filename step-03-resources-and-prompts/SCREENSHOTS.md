# Step 03 screenshots: resources and prompts in each app

Tested on 2027-01-01 with made-up notes. How each app handled resources and prompts is summed up in [NOTES.md](NOTES.md).

| Test | ChatGPT | Claude |
|---|---|---|
| 1. Save two notes | `create_note`, tag only where asked | not run |
| 2. Attach a note as a resource | not offered | answered from the attachment, no tool call |
| 3. `summarize_notes`, no tag | not offered | both notes, by customer, with follow-ups |
| 4. `summarize_notes`, tag `follow-up` | not offered | only Karachi Foods |
| 5. Read a note saved in the other app | `list_notes`, then a note read, answered "Mondays" | saved the note |

## Save two notes

**ChatGPT**

![ChatGPT saving both notes, with the follow-up tag only on Karachi Foods](chatgpt.png)

## Attach a note as a resource

**Claude**

![Claude answering from the attached Price list note, shown beside the chat](claude.png)

## Run the summarize_notes prompt

**Claude, without a tag**

Claude received the prompt as an attached file, paused to decide whether it was a real request, then ran `list_notes` and read the notes.

![Claude running the prompt and summarizing both notes by customer](screenshots/claude2.png)

**Claude, with the tag `follow-up`**

![The prompt text beside Claude's summary of the one tagged note](screenshots/claude3.png)

## Read the shared notes

**ChatGPT**

The first answer, about the price list, followed the chat where the notes were saved. The delivery day was saved only from claude.ai, so that answer had to come from the server.

![ChatGPT listing and reading the account notes, then answering Mondays](screenshots/chatgpt2.png)

## MCP Inspector

ChatGPT showed no resources or prompt, so the MCP Inspector shows both from the deployed server.

**A note read as a resource**

![MCP Inspector reading the Price list note from its note:// address](screenshots/inspector-resource.png)

**The summarize_notes prompt, with the tag `follow-up`**

![MCP Inspector showing the message the summarize_notes prompt returns](screenshots/inspector-prompt.png)
