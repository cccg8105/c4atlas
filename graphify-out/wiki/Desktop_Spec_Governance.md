# Desktop Spec Governance

> 16 nodes · cohesion 0.13

## Key Concepts

- **Two-Speed Gatekeeper (MAJOR/MINOR vs PATCH Fast-Track)** (6 connections) — `.gemini/rules/desktop-spec.md`
- **desktop-release Multi-OS CI/CD & Signing Skill** (4 connections) — `.gemini/skills/desktop-release/SKILL.md`
- **4-Level Native Verification Pyramid** (3 connections) — `.gemini/skills/desktop-testing/SKILL.md`
- **Modular Architecture Blueprint** (3 connections) — `.spec/templates/_template_modular_architecture.md`
- **Native UI, FSM & OS Accessibility Test Blueprint** (3 connections) — `.spec/templates/_template_ui_test.md`
- **desktop-spec-bootstrap 4-Phase Brownfield Skill** (2 connections) — `.gemini/skills/desktop-spec-bootstrap/SKILL.md`
- **Architecture Boundary Test Blueprint** (2 connections) — `.spec/templates/_template_arch_test.md`
- **Domain & Persistence Spec-First Test Blueprint** (2 connections) — `.spec/templates/_template_domain_test.md`
- **Modular Monolith Facade and Event Bus Boundaries** (1 connections) — `.gemini/rules/desktop-spec.md`
- **Code Signing & Secrets Isolation (vars.* vs secrets.*)** (1 connections) — `.gemini/skills/desktop-release/SKILL.md`
- **desktop-spec Governance Check CI Workflow** (1 connections) — `.github/workflows/desktop-spec-check.yml`
- **Unidirectional UF-* -> UC-* Functional Boundary** (1 connections) — `.spec/templates/functional-boundary-guidelines.md`
- **Audit Proposals ([AUDIT-DESK-*]) Blueprint** (1 connections) — `.spec/templates/_template_audit_proposals.md`
- **Local Persistence & On-Startup Migrations Blueprint** (1 connections) — `.spec/templates/_template_local_persistence.md`
- **Packaging & Multi-OS Release Blueprint** (1 connections) — `.spec/templates/_template_packaging_release.md`
- **ocl-ui Invariant: NoDoubleSubmit** (1 connections) — `.spec/templates/ui-contracts-guidelines.md`

## Relationships

- [C4Atlas Architecture & Skills](C4Atlas_Architecture_&_Skills.md) (1 shared connections)

## Source Files

- `.gemini/rules/desktop-spec.md`
- `.gemini/skills/desktop-release/SKILL.md`
- `.gemini/skills/desktop-spec-bootstrap/SKILL.md`
- `.gemini/skills/desktop-testing/SKILL.md`
- `.github/workflows/desktop-spec-check.yml`
- `.spec/templates/_template_arch_test.md`
- `.spec/templates/_template_audit_proposals.md`
- `.spec/templates/_template_domain_test.md`
- `.spec/templates/_template_local_persistence.md`
- `.spec/templates/_template_modular_architecture.md`
- `.spec/templates/_template_packaging_release.md`
- `.spec/templates/_template_ui_test.md`
- `.spec/templates/functional-boundary-guidelines.md`
- `.spec/templates/ui-contracts-guidelines.md`

## Audit Trail

- EXTRACTED: 12 (71%)
- INFERRED: 5 (29%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*