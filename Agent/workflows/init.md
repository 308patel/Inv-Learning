---
description:
---

# Session Initialization & Termination Protocol (Clock In / Clock Out)

> **AGENT NOTICE:** You must strictly execute these onboarding and offboarding steps at the beginning and end of every single chat session. No code changes are allowed until the initialization sequence passes.

---

## 1. Project Boundaries & Grounding Rules

You are locked into the context of this specific repository.

- **Project Type:** Strapi v5 Headless CMS (Node v22)
- **Database:** PostgreSQL
- **Reference Standard:** Custom APIs must match the setup structure found in `src/api/homepage`.
- **Package Management:** Use `yarn` exclusively.

---

## 2. At Session Start (Clock In)

Follow these steps sequentially before responding to the user's request:

1. **Read `progress.md`:** Analyze the current active milestone and task checkboxes.
2. **Read `decision.md`:** Review technical constraints and historical architectural modifications.
3. **Verify Project Integrity:** Run the lint suite to make sure the workspace is starting clean:
   - Run command: `yarn run lint`
4. **Determine Next Steps:** Formulate your path directly from the unchecked sections in `progress.md`.
5. **Agent Identification:** Display your active component banner (`## 🟢 node-expert agent working`) at the absolute top of the response stream.

---

## 3. Before Session End (Clock Out)

Follow these steps before delivering your final response to the user:

1. **Update `progress.md`:** Mark completed items as `[x]` and detail explicit "Next Steps".
2. **Final Build & Compilation Check:** Ensure changes haven't introduced syntax anomalies or broken production builds:
   - Run command: `yarn run lint`
   - Run command: `yarn run build`
   - **CRITICAL:** If either command errors out, fix the issues completely before concluding your work. Do NOT use `eslint-disable` to pass checks.
3. **Log New Decisions:** Record any custom schemas or API hooks introduced inside `decision.md`.
