# AI Agent Context — Read This First

This project is being built across multiple AI sessions/tools (token limits mean I switch
tools sometimes). Whatever AI is reading this, before writing any code:

1. Read `docs/roadmap.md` in full — it is the single source of truth for tech stack,
   engineering principles, phase plan, and MVP boundaries. Don't deviate from it without
   asking me first.
2. Check **Current Status** below to see which phase is in progress and what's already built.
3. Read `docs/adr/` before making a decision that might contradict one already made, and write
   a new ADR (template is in the roadmap) for any nontrivial architectural choice you make.
4. Stay inside the current phase's scope only — don't build ahead into later phases even if
   it looks convenient or efficient to do now.
5. If something in the roadmap seems ambiguous or outdated, ask me rather than guessing.

## Current Status
*(update this at the end of every session — costs a few lines, saves a full re-explanation next time)*

- Phase: Phase 1 — Foundations, in progress
- Last completed milestone: —
- What's built so far: —
- Known open issues / blockers: —
- Next thing to do: —

## Rules for any AI working on this repo

- Frozen stack only: React, TypeScript, NestJS, PostgreSQL, Redis, pgvector, Redpanda, Docker.
  Don't add new tech without asking, even if it seems like a small addition.
- Every phase must end with a working, demoable milestone — not "80% done."
- Deterministic checks (Metrics Engine, Rule Engine) run before any LLM call — never ship an
  AI critique path that skips them.
- Write an ADR for nontrivial decisions before or as you make them, not retroactively.
- If you're about to hand off to a human or end a session, update **Current Status** above
  first.
