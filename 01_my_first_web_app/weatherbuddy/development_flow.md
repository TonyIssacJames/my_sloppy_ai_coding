# Weather Buddy — Development Flow

How Weather Buddy was built with Claude, compared with a full **spec-driven development (SDD)** path.
Use it as a checklist for the next app.

## Legend

| Mark | Colour in diagrams | Meaning |
|---|---|---|
| ✅ | 🟩 green | **Followed**: done, and done the SDD way |
| ⚠️ | 🟨 yellow | **Partly followed**: done, but not in the SDD order or without your approval |
| ➕ | 🟧 orange | **Missing**: not done; SDD says add it |

> The diagrams use Mermaid. They show in colour on GitHub, in VS Code (Markdown Preview Mermaid Support extension), and in most Markdown viewers. If yours shows plain code, the ✅ ⚠️ ➕ marks still tell you the status.

---

## 1. The path I followed

```mermaid
flowchart TD
    S1["✅ Step 1<br/>Write PRD.md<br/>(no code yet)"]
    S11["✅ Step 1.1<br/>Review PRD<br/>+ OUTFIT_RULES.md"]
    S2["✅ Step 2<br/>Create CLAUDE.md"]
    S3["✅ Step 3<br/>Review CLAUDE.md"]
    S31["✅ Step 3.1<br/>Sync check:<br/>contradictions, duplicates, gaps"]
    S4["✅ Step 4<br/>Build V1 + test report"]
    S5["✅ Step 5<br/>Build V2 + test report"]
    S6["✅ Step 6<br/>New feature: City, Country<br/>(plan reviewed before build)"]
    S7["⚠️ Step 7<br/>Build V3<br/>(decisions written after build)"]
    S8["⚠️ Step 8<br/>Bug + new features:<br/>did-you-mean, flags<br/>(spec not approved before build)"]

    S1 --> S11 --> S2 --> S3 --> S31 --> S4 --> S5 --> S6 --> S7 --> S8

    classDef followed fill:#d4edda,stroke:#28a745,color:#155724
    classDef partial fill:#fff3cd,stroke:#e0a800,color:#856404
    class S1,S11,S2,S3,S31,S4,S5,S6 followed
    class S7,S8 partial
```

---

## 2. The full spec-driven path (what SDD recommends)

```mermaid
flowchart TD
    A["✅ 1. Write the spec<br/>PRD.md: what + Done-when tests"]
    B["✅ 2. Review the spec<br/>+ list open decisions"]
    C["✅ 3. Move exact rules to their own file<br/>OUTFIT_RULES.md"]
    D["✅ 4. Write agent instructions<br/>CLAUDE.md: how to build"]
    E["✅ 5. Review CLAUDE.md"]
    F["✅ 6. Sync check of all docs"]

    subgraph LOOP ["Repeat for every version / feature / bug"]
        G["✅ 7. Pre-version sync check"]
        H["⚠️ 8. Update the spec FIRST<br/>+ 'Decisions needed' list"]
        I["⚠️ 9. YOU approve the spec<br/>(stop: no code before approval)"]
        J["✅ 10. Build one version only"]
        K["➕ 11. Automated tests<br/>tests.html runs the rules"]
        L["✅ 12. Agent tests Done-when<br/>+ test report CSV"]
        M["➕ 13. YOU test by hand<br/>double-click, real location"]
        N["⚠️ 14. Spec fix for anything<br/>learned while testing"]
        O["✅ 15. Commit with a clear message"]
        G --> H --> I --> J --> K --> L --> M --> N --> O
    end

    P["➕ 16. Changelog in the PRD<br/>what changed in each version"]

    A --> B --> C --> D --> E --> F --> G
    O -->|next version or change| G
    O --> P

    classDef followed fill:#d4edda,stroke:#28a745,color:#155724
    classDef partial fill:#fff3cd,stroke:#e0a800,color:#856404
    classDef missing fill:#ffe5cc,stroke:#fd7e14,color:#7a3e00
    class A,B,C,D,E,F,G,J,L,O followed
    class H,I,N partial
    class K,M,P missing
```

---

## 3. Side by side

| # | SDD step | What I did | Status |
|---|---|---|---|
| 1 | Write the spec before any code | PRD.md with "Don't write any code yet" | ✅ |
| 2 | Review the spec and list open decisions | Asked how "feels like" and the outfit are decided; outfit rules added | ✅ |
| 3 | Move exact rules into their own file | OUTFIT_RULES.md | ✅ |
| 4 | Agent instructions | CLAUDE.md | ✅ |
| 5 | Review the agent instructions | Review found 6 gaps, which were fixed | ✅ |
| 6 | Sync check of all docs | Removed duplicates; README rule | ✅ |
| 7 | Sync check before each version | Done before V2, V3 and V4 | ✅ |
| 8 | Update the spec **first** for each change | V2.1 and V4: yes. V3: decisions written into the PRD after the build | ⚠️ |
| 9 | **You approve** the spec before the build | V2.1: yes ("don't change yet, how will you fix it?"). V3 and V4: built without approval | ⚠️ |
| 10 | Build one version at a time | V1 → V2 → V3 → V4 | ✅ |
| 11 | Automated tests | None; tests were run by the agent each time | ➕ |
| 12 | Agent tests against "Done when" + report | test_report_v1 … v4 | ✅ |
| 13 | **You** test by hand | Test 1 (double-click) and a real location prompt never checked | ➕ |
| 14 | Fix the spec for what testing taught you | Done, but quietly (e.g. test 13 SanJose wording) | ⚠️ |
| 15 | Commit after each version | Yes, with clear messages | ✅ |
| 16 | Changelog | None; history only in git | ➕ |

**Score:** 10 ✅, 3 ⚠️, 3 ➕. A strong first SDD project.

---

## 4. Copy-paste prompts

Each step of the full path has a ready prompt. Replace the parts in `<angle brackets>`.

### Step 1: Write the spec (PRD)
*Tip: tell Claude what to do, what **not** to do, and the structure you want. The more detail, the better. Use the highest effort setting for the PRD.*

```text
I want to build my first web app. Before any code, help me write a short PRD (product requirements document) and save it as PRD.md.

Idea: "Weather Buddy" tells me what to wear today, and whether to carry an umbrella or a raincoat, for any city.
I type a city and see the current weather, temperature, feels-like temperature, humidity, wind and today's chance of rain.

- Also show a 7-day forecast with each day's low and high.
- Outfit advice based on the weather (I am a man), with matching icons for each item, not just names.
- A °F/°C switch. I am more familiar with °C.
- A friendly message when something goes wrong.
- Get weather data from the free Open-Meteo API, which needs no key.
- Simple tech: plain HTML, CSS and JavaScript that opens by double-clicking index.html. You choose whether a server or Python script is needed; I want the website to be interactive.

Structure of the PRD. Use these sections: Problem, Who it's for, What it does (one sentence), Features (numbered F1, F2, ... in Version 1, Version 2 and Version 3, with Version 1 as small as possible), Data, Look and feel, Tech rules, Out of scope, and Done when (5-8 tests I can do by hand or ask the agent to run).

Keep it to one page, in plain English.
Don't write any code yet.
```

### Step 2: Review the spec and list open decisions
```text
Review PRD.md. Don't change anything yet.
List: (1) anything vague that a developer would have to guess, (2) decisions I still need to make, (3) tests in "Done when" that can't be checked exactly.
For each, give your recommendation.
```

### Step 3: Move exact rules to their own file
```text
The <outfit> logic needs exact numbers. Put the full rules (bands, thresholds, items) in <OUTFIT_RULES.md>, keep only a 3-4 line summary in PRD.md that points to it, and make the related "Done when" test check exact values.
```

### Step 4: Write the agent instructions
```text
Build a CLAUDE.md file for this application. It should say HOW to build (tech rules, API details, code style, errors, testing, how we work), point to PRD.md and <OUTFIT_RULES.md> instead of repeating them, and say that the documents win if code disagrees.
```
*Tip: CLAUDE.md is loaded at the start of every session, so Claude starts with the project's rules and context. It greatly reduces guessing, but it doesn't remove it completely. Reviews and tests are still needed.*

### Step 5: Review the agent instructions
```text
Review CLAUDE.md against PRD.md and <OUTFIT_RULES.md>. Don't make changes. List gaps, technical traps, and anything ambiguous, with a recommended fix for each.
```
*Tip: after Claude writes an important file (a PRD, CLAUDE.md, or a chunk of code), ask it to review it before moving on. It's a cheap step that catches most issues.*

### Step 6 and 7: Sync check (before every version)
```text
Check PRD.md, CLAUDE.md and <OUTFIT_RULES.md> for contradictions, duplicates and gaps before we build. Each fact should live in one file only. Don't change anything; list what you found and what you'd change.
```

### Step 8 and 9: Update the spec first, then stop for approval ⭐ *the step I skipped*
```text
I want <Version 3 / new feature / bug fix: describe it>.
First update PRD.md (features + new "Done when" tests) and CLAUDE.md (how to build it).
End with a "Decisions needed" list of anything you had to assume.
Then STOP. Don't write any code until I approve the spec.
```
Then, after reading it:
```text
Approved. <Answers to the decisions.> Now build it.
```

### Step 10: Build one version
```text
Build Version <N> only, following PRD.md and CLAUDE.md. Don't add anything from later versions.
```

### Step 11: Automated tests ➕ *missing step*
```text
Create tests.html that, when opened by double-click, runs the app's rule functions (outfit, rain advice, hourly summary, city ranking) with fixed made-up inputs and shows PASS/FAIL for each "Done when" check that doesn't need the internet. No libraries, no server.
```

### Step 12: Agent tests and report
```text
Test Version <N> against every "Done when" test in PRD.md, plus the earlier versions' tests to catch anything that broke. Save the results as test_report_v<N>.csv with columns: version, test_date, test_id, test, method, result, details. Mark anything you couldn't run as NOT TESTED.
```

### Step 13: Hand test ➕ *missing step* (you do this)
- Double-click `index.html` in File Explorer → it opens in Chrome or Edge and a search works (test 1).
- Click **Use my location** and allow it in the real browser prompt.
- Try a few searches of your own and note anything odd for the next step.

### Step 14: Fix the spec for what testing taught you
```text
Testing showed <what happened>. Should the spec change, or the code? Propose the PRD/CLAUDE.md wording first and wait for my approval.
```

### Step 15: Commit
```text
Commit the files with a proper commit message and sufficient description.
```

### Step 16: Changelog ➕ *missing step*
```text
Add a short "Changelog" section at the end of PRD.md: one line per version or change (V1, V2, V2.1 City/Country, V3, V4), saying what was added or changed and why.
```

---

## 5. My notes and tips (with corrections)

**Why build in versions?**
- That's how most software is built: a basic version first, then improvements.
- It forces you to decide which features matter most.
- You get feedback early and change course cheaply.
- You can keep adding features after you "finish".
- If something breaks, the cause is in the small change you just made, not somewhere in a huge build.

**"Building in stages saves tokens": partly right.** Building in stages doesn't always use fewer tokens in total. What it saves is **rework**: a mistake found after V1 costs a small fix, while the same mistake found after building everything can mean rewriting a lot. Each stage also keeps Claude's context smaller and more focused, so it makes fewer mistakes.

**"Build the final version, then modify?"** It's usually worse. More code means more places for bugs to hide, longer debugging, and a bigger, harder-to-review change. That is why we don't build everything in one go.

**"20-30 minutes of building at a stretch is optimal."** This was the tutors' advice. The idea behind it, small, reviewable chunks with a check after each, is sound, whatever the exact number.

**"If I ask for a new feature, Claude updates PRD.md and CLAUDE.md itself."** True, because CLAUDE.md tells it to. But for strict SDD, make Claude **stop after updating the spec** so you can approve it first (Step 8 and 9 prompt).

---

## 6. Next time, in one line

**Spec → review → approve → build one version → automated + agent + hand tests → fix the spec → commit → repeat.**
