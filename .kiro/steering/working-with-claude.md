---
inclusion: always
---

# Working Alongside Claude

Sam also works on this repository with Claude, which runs in the cloud and sees only what is on GitHub. Kiro can't see Claude's chats, and Claude can't see Kiro's sessions, its memory, or files that were never pushed.

Follow "Working alongside another tool" in [AGENTS.md](../../AGENTS.md#working-alongside-another-tool) at the start and end of every piece of work. That section is the only copy of the rules.

When several Kiro agents work at once, one of them pulls before the others start, and one of them commits and pushes after all have finished. The others leave Git alone. Give every agent that section of `AGENTS.md`, because custom agents may not load steering files by themselves.
