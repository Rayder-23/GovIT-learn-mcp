# Step 02 screenshots: does the model pick the right tool?

Five prompts, worded as a sales rep would say them, with no tool or server named. Tested on 2026-12-31. The details of each failure are under "Failed tests" in [NOTES.md](NOTES.md).

| Prompt | ChatGPT | Claude |
|---|---|---|
| 1. Keep a record of a call | used its own memory at first, then `create_note` | `create_note` |
| 2. Jot down a question | saved to the account notes | `create_note` |
| 3. What is on file? | answered from the account notes | `list_notes`, then `get_note` |
| 4. What did Lahore Traders ask? | answered correctly | answered correctly |
| 5. Get rid of a reminder | checked its own reminders first | `delete_note` three times, without asking first |

## Prompt 1: keep a record

**ChatGPT, first try: saved to its own memory, not our tool**

![ChatGPT saying "Memory updated" instead of calling the tool](screenshots/chatgpt-before.png)

Before the second try, two things changed: the `create_note` description was reworded, and this ChatGPT setting was turned on.

![ChatGPT "Connector search" setting turned on](screenshots/chatgpt-connector-setting.png)

**ChatGPT, second try**

![ChatGPT recording the Karachi Foods call in the account notes](chatgpt.png)

**Claude**

![Claude searching the tools, then using "Save an account note"](claude.png)

## Prompt 2: jot down a question

**ChatGPT**

![ChatGPT saving the Lahore Traders note](screenshots/chatgpt2.png)

**Claude**

![Claude calling "Save an account note" for Lahore Traders, with its request and response](screenshots/claude2.png)

## Prompts 3 and 4: find a note

**ChatGPT, prompt 3**

![ChatGPT listing the customer notes and pointing out duplicates](screenshots/chatgpt3.png)

**Claude, prompts 3 and 4**

![Claude listing and reading notes, then answering about Lahore Traders](screenshots/claude3.png)

## Prompt 5: get rid of a reminder

**ChatGPT, prompts 4 and 5**

![ChatGPT answering about Lahore Traders, then checking its own scheduled tasks](screenshots/chatgpt4.png)

**Claude**

![Claude deleting all three Karachi Foods notes](screenshots/claude4.png)

The `delete_note` description was reworded after this run. That change has not been retested.
