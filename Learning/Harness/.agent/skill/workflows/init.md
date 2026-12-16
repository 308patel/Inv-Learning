# Session Initialization & Termination Protocol (Clock In / Clock Out)

> **AGENT NOTICE:** You must strictly execute these onboarding and offboarding steps at the beginning and end of every single chat session. No code changes are allowed until the initialization sequence passes.

---

## 1. Project Boundaries & Grounding Rules (READ FIRST)

You are locked into the context of this specific repository.

- **Project Type:** Express + TypeScript REST API
- **Database:** MySQL via Sequelize ORM
- **Core Stack Constraints:** - Do NOT suggest non-Sequelize database drivers (e.g., Mongoose, Prisma).
  - Do NOT suggest alternative validation libraries (e.g., Zod, Valibot) — use Joi exclusively.
  - Do NOT write raw SQL unless explicitly permitted in `decision.md`.
- **Scope Limit:** If a user requests an implementation that breaches this stack or requires external architectural changes, halt and ask for confirmation.

---

## 2. At Session Start (Clock In)

Follow these four steps sequentially before responding to the user's request:

1. **Read `progress.md`:** Analyze the current development state, active milestones, and completed layers.
2. **Read `decision.md`:** Review the technical constraints, architectural decisions, and approved/rejected libraries to ensure your planned solution doesn't violate historical choices.
3. **Verify Repo Integrity:** Run the health check command to confirm the workspace is stable and error-free:
   - Run command: npm run typecheck
4. **Determine Next Steps:** Formulate your execution path exactly starting from the "Next Steps" or "In Progress" section defined in progress.md.

---

## 3. Before Session End (Clock Out)

Follow these steps before delivering your final summary to the user:

1. **Update `progress.md`:**
   - Mark completed tasks as [x].
   - Clear out completed items from the In Progress section.
   - Explicitly write out the clear "Next Steps" for the next session so execution can resume flawlessly.
   - Document any newly discovered system blockers or findings.
2. **Final Verification Check:** Ensure you aren't leaving the codebase broken.
   - Check if the import/export statements are correct for all the files modified in this session
   - Run command: npm run typecheck
   - If errors are found, fix them immediately before concluding the session.
3. **Log New Decisions:** If any new library was installed or architectural pattern changed during this session, record the justification inside `decision.md` before stopping.
