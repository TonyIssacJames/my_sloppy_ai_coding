# Weather Buddy

## Maintaining sync between PRD.md and CLAUDE.md

Some drift between the two files is fine and even expected. What matters is that they never **contradict** each other. They do different jobs, so they shouldn't be copies of each other.

### What each file is for

| | **PRD.md** | **CLAUDE.md** |
|---|---|---|
| Answers | **What** to build and **why** | **How** to build it and how to behave while doing it |
| Written for | Me, or anyone judging the product | The AI agent writing the code |
| Contains | Problem, features, versions, what's out of scope, "Done when" tests | Coding rules, technical traps, API details, working habits, current status |
| Changes when | I change my mind about the product | I learn something about building it |
| Read | When I plan or check the work | Automatically, at the start of every Claude session |

A good comparison is building a house. The PRD is the client's brief: three bedrooms and a garden view. CLAUDE.md is the site handbook for the builders: which tools to use, which pipe is fragile, and where to log progress. The builders need both, but the handbook shouldn't re-describe the house.

`OUTFIT_RULES.md` is a third file. It holds the exact outfit numbers, so they can be adjusted without touching either of the other two.

### Where drift becomes a problem

Drift only causes trouble when **the same fact is written in two places**, because then one copy gets edited and the other doesn't. "How" details that the PRD never mentions, such as encoding city names or rounding rules, are not drift. They are what CLAUDE.md is for.

### The rule that keeps them in sync

1. **Each fact lives in one place.** Product decisions go in `PRD.md`. Outfit numbers go in `OUTFIT_RULES.md`. Building know-how goes in `CLAUDE.md`.
2. **CLAUDE.md points rather than copies.** Write "follow F4 in PRD.md" instead of repeating F4.
3. **Change the PRD first, then check CLAUDE.md.** When a feature changes, update `PRD.md`, then ask whether `CLAUDE.md` still agrees with it.
