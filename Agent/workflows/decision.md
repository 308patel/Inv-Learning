---
description:
---

# Architectural Decisions & Constraints Log (ADR)

> **AGENT NOTICE:** This file documents the structural "Why" behind the project workspace.

---

## 1. Framework Migration: Strapi v5

### Why this way?

- Out-of-the-box support for content serialization, headless configurations, and high performance powered by Node v22.
- Relies on unified content-type schemas, structured lifecycles, and a clear entity-service approach for queries.

---

## 2. Modular API Architecture

### Why this way?

- Maintains feature independence by bundling controllers, routes, content-types, and services cleanly inside isolated module directories under `src/api/`.
- Follows `src/api/homepage` as the core reference template for all incoming custom route requirements.

---

## 3. Database Layer: PostgreSQL

### Why this way?

- Robust operational capabilities for transactional relational integrity required by enterprise Strapi backends.

---

## 4. Code Quality and Pipeline Compliance

### Why this way?

- Strictly tracking code safety protocols via automated linting (`yarn run lint`) and build compilations (`yarn run build`) to stop code degradation early.
