---
description:
---

# Strapi v5 Custom API Architecture & Layer Rules

The repository strictly enforces Strapi v5 architectural boundaries. Custom APIs must replicate the lean pattern established in `src/api/homepage`.

---

## 1. Execution Flow

The allowed execution direction for custom API requests bypasses custom services entirely:

## follow `src/api/homepage`.

## 2. Layer Responsibilities & Constraints

### 🔹 Routes (`src/api/<module>/routes/`)

- Handles endpoint definitions, policies, and middlewares.
- Must cleanly route traffic to its designated controller handler.

### 🔹 Controllers (`src/api/<module>/controllers/`)

- **Role:** Act as the entry point from the router and the execution engine for the API.
- **Rules:**
  - Parse incoming context (`ctx`).
  - Perform validation and run business logic directly within the handler.
  - Interact directly with the Strapi Entity Service or Query Engine for PostgreSQL transactions (matching the implementation in `src/api/homepage`).
  - Return clean HTTP payloads wrapped in appropriate status contexts.

---

## 3. Library Installation & Dependency Guardrails

### Approved Environment

- **Core Engine:** Node v22
- **Framework:** Strapi v5
- **Package Manager:** Yarn
- **Database:** PostgreSQL

### Constraints

- Do NOT introduce custom standalone service layers unless explicitly specified—rely on controller-to-entity execution mappings.
- Do NOT use `eslint-disable` comments without explicit permission.
- Always implement logic in isolated, modular directories under `src/api/<module>/`.
