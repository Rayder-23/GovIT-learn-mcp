# Step 00: Readiness check notes

Checked on 30 November 2026, on Windows 11.

## Tool versions

| Tool | Version |
| --- | --- |
| Node.js | v26.13.1 |
| npm | 12.2.3 |
| Git | 2.56.1.windows.1 |
| Wrangler (`npx wrangler`) | 4.169.1 |

## Results

| Check | Passed? | What I read |
| --- | --- | --- |
| 1. Git and GitHub | Yes | Nothing |
| 2. The terminal | Yes, on the second try | Nothing |
| 3. Reading TypeScript | Yes, on the second try (see below) | Nothing |
| 4. HTTP, JSON and APIs | Yes | Nothing |
| 5. SQL basics | Yes | Nothing |
| 6. Keeping secrets safe | Yes | Nothing |
| 7. Working with Claude in a Claude project | Yes, in VS Code instead of a Claude project (see below) | Nothing |

## Things I corrected

- **Environment variables** belong to a terminal session, not a folder. A new terminal doesn't have `$env:STOCKROOM_ENV`, even in the same folder.
- **`await`:** without it, `res` is not empty. It is the pending promise itself, which has no `ok` or `status`. In `checkStock`, `!res.ok` would then be true and the function would report `Stock service answered undefined` (TypeScript's type check would flag this first).

## How I work

I use Claude Code in VS Code instead of a Claude project or Claude Desktop. I still review, commit, tag and push myself in GitHub Desktop.

For check 7, I used plan mode in a new conversation. The `build-mcp-server` skill answered "a remote MCP server over Streamable HTTP", and no commit was made. At the time of this check I had no permission rules, sandbox settings or hooks in my user or project Claude settings, so "never commit or push" was only an instruction, backed by my approving each command. Since then (updated 23 December 2026) I have added project rules in `.claude/settings.local.json` that deny `git commit` and `git push`.
