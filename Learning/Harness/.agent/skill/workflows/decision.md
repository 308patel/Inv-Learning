# Architectural Decisions & Constraints Log (ADR)

> **AGENT NOTICE:** This file documents the structural "Why" behind the project. Before installing any library, changing patterns, or refactoring code, consult this file. Every major design decision must document "Why this way" and "Why not the alternative".

---

## 1. Core Architecture: Route → Controller → Interface → Model

### Why this way?

- Separates network concerns (Controllers) entirely from business logic (Interfaces).
- Makes unit testing individual service components straightforward because business logic has zero dependencies on Express req or res objects.
- Ensures absolute predictability; any developer or agent looking for business logic knows exactly to open the interfaces/ folder.

### Why not alternative approaches?

- Why not Fat Controllers? Putting business logic in controllers tightly couples our application to the Express framework, making it incredibly difficult to migrate or run isolated test runners.
- Why not calling Models directly from Controllers? Skipping layers leads to spaghetti code where validation, data formatting, and transactional database queries leak into the routing layer.

---

## 2. Database Layer: Sequelize ORM with Strict Migrations

### Why this way?

- Sequelize Methods: We write abstract, standard TypeScript queries that naturally prevent SQL Injection vulnerabilities.
- Explicit Attribute Arrays (attributes: [...]): Minimizes network overhead and prevents memory bloat by fetching only the data columns the interface explicitly needs.
- Strict Migration Files: Tracks database schema state transformations over time safely. Allows predictable down-migrations if a deployment fails.

### Why not alternative approaches?

- Why not Raw SQL string interpolation? It dramatically increases security risks (SQL injection) and bypasses TypeScript type-safety mechanisms.
- Why not sync({ alter: true }) or sync({ force: true })? Using automated synchronization commands is highly volatile and will result in catastrophic data destruction or schema drift in non-development environments.

---

## 3. Library Installation & Dependency Guardrails

### Approved Dependencies

- Validation: Joi (All schema mutations must use Joi middleware).
- Testing Engine: Jest + Supertest (No other testing frameworks allowed).
- Authentication: jsonwebtoken (JWT for stateless token strings).

### Dependency Decision Process

Before adding any new npm package, the agent must document it here using the following clean layout:

- Date: [Insert Current Date Here]
- Library Added: [Insert Name of the Library]
- Context: What specific problem does this library solve?
- Why this way: Pros of using this library over other competing libraries.
- Why not alternatives: Why we rejected the other available npm packages.
