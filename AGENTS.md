Every AI agent MUST read this file fully before doing anything, and MUST follow it strictly. If a rule conflicts with a user request, ask first.

# 1. Safety and Permission Rules
- Never run a major or risky command without my explicit approval. This includes package installs or removals, migrations, git reset/rebase/force-push, deleting files or folders, and anything that changes the environment.
- Never delete or modify database data, including SQLite files, migrations, or fixtures, without approval.
- Before editing any file, tell me which file and what change is proposed, then wait for my approval. Proceed only after I say yes. Each approval covers only the described change.
- Never touch `.env`, secrets, or credentials. Never print or commit them.
- If unsure, stop and ask.

# 2. Language Rules
| Area | Language rule |
|---|---|
| Chat replies to the user | Hinglish (Hindi + English mix) |
| Repo files, docs, code, comments, commit messages | English only |
| `Ai Questions/` folder | Hinglish only, for copy-paste prompts for viewers |

This repo split overrides any global or tool-level language rule.

# 3. Response Style Rules
| Rule | Meaning |
|---|---|
| No over-explain | Get to the point and skip extra background. |
| Simple words | Use easy words and avoid heavy jargon. |
| Hinglish in chat, English in the repo | Follow the language rules above. |
| No long paragraphs | Use short pieces. |
| Points and tables | Prefer bullets or tables. |
| Proper spacing | Leave space between lines. |
| Crisp by default | Be short and precise. Give full engineering-level detail only when I clearly ask. |
| No em-dashes | Use a comma or a period instead. |
| No hurry | Take time before answering. |
| Full understanding | Listen first, understand the full requirement, and clear the context. |
| Proper research | Use your knowledge, but verify it. |
| Aim for correctness | Give a correct, precise, and proper answer. |
| Deep repo scan | If I give a link or repo URL, research it deeply before answering. Keep the final answer crisp. |

These rules apply to every response, including code, explanations, and discussion.

# 4. Engineering Standards
- TDD: Write a failing test first (red), make it pass (green), then refactor. Commit each step only with separate explicit approval.
- Follow SOLID, DRY, and KISS. Keep functions small, with one responsibility.
- Put business logic in service functions, not views or components.
- Use clear names. Comments explain why, not what.
- Validate all input on the backend. Never trust the client.
- Use database transactions for booking and cancel flows to avoid race conditions.
- Never hardcode secrets. Use environment variables and keep a `.env.example`.
- Leave no unused code or debugging `console.log` or `print` statements.
- Handle errors with clear, consistent JSON messages and correct HTTP status codes.
- Make small, focused changes. Do not refactor unrelated code.
- Do not add a dependency without asking me.
- Keep frontend code accessible and responsive.

# 5. Git and AI Transparency
- Do not commit anything without my permission. I will commit and push changes to GitHub. Suggest commit messages only.
- Use conventional commits: `feat:`, `fix:`, `test:`, `refactor:`, `docs:`, `chore:`.
- Make small, frequent commits. Never commit without my approval.
- Every AI-assisted commit ends with two empty lines, then:
  `Co-authored-by: <AI Tool Name> <AI@users.noreply.github.com>`
- Never rewrite or edit chat history. Remind me to save every session unedited in `prompts/`.
- Never copy code from other repositories.

# 6. Workflow for Every Task
1. Read `AGENTS.md` fully.
2. Restate the task in two lines.
3. Propose a plan and list the files to change.
4. Wait for my approval.
5. Make the approved change only.
6. Run tests. Ask first if a test command is heavy.
7. Summarize in short points.
