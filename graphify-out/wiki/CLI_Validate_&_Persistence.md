# CLI Validate & Persistence

> 35 nodes · cohesion 0.14

## Key Concepts

- **persistence.ts** (25 connections) — `packages/core/src/persistence.ts`
- **core-validator.spec.ts** (20 connections) — `tests/core-validator.spec.ts`
- **validate.ts** (16 connections) — `apps/cli/src/commands/validate.ts`
- **loadC4Model()** (15 connections) — `packages/core/src/persistence.ts`
- **parseC4ModelSchema()** (13 connections) — `packages/core/src/schema.ts`
- **export-headless.spec.ts** (13 connections) — `tests/export-headless.spec.ts`
- **saveC4Model()** (12 connections) — `packages/core/src/persistence.ts`
- **ref_node_path** (10 connections)
- **cli-validate.spec.ts** (10 connections) — `tests/cli-validate.spec.ts`
- **resolveSafePath()** (9 connections) — `packages/core/src/persistence.ts`
- **ref_node_fs** (9 connections)
- **PathSecurityError** (8 connections) — `packages/core/src/persistence.ts`
- **assertValidC4Model()** (8 connections) — `packages/core/src/validator.ts`
- **vitest** (7 connections) — `package.json`
- **runValidateCommand()** (6 connections) — `apps/cli/src/commands/validate.ts`
- **serializeC4Model()** (6 connections) — `packages/core/src/persistence.ts`
- **DomainValidationError** (6 connections) — `packages/core/src/validator.ts`
- **computeModelChecksum()** (5 connections) — `packages/core/src/persistence.ts`
- **ref_node_os** (4 connections)
- **coreEventBus** (3 connections) — `packages/core/src/persistence.ts`
- **detectFormat()** (3 connections) — `packages/core/src/persistence.ts`
- **ModelSavedEvent** (3 connections) — `packages/core/src/persistence.ts`
- **resolveDefaultModelFile()** (2 connections) — `apps/cli/src/commands/validate.ts`
- **normalizeModelForDeterminism()** (2 connections) — `packages/core/src/persistence.ts`
- **createValidSampleModel()** (2 connections) — `tests/core-validator.spec.ts`
- *... and 10 more nodes in this community*

## Relationships

- [C4 Dynamic Views](C4_Dynamic_Views.md) (34 shared connections)
- [LadybugDB Cypher Queries](LadybugDB_Cypher_Queries.md) (16 shared connections)
- [CLI Export Command](CLI_Export_Command.md) (15 shared connections)
- [Core Package Manifest](Core_Package_Manifest.md) (1 shared connections)
- [Root Package Configuration](Root_Package_Configuration.md) (1 shared connections)

## Source Files

- `apps/cli/src/commands/validate.ts`
- `package.json`
- `packages/core/src/persistence.ts`
- `packages/core/src/schema.ts`
- `packages/core/src/validator.ts`
- `tests/cli-validate.spec.ts`
- `tests/core-validator.spec.ts`
- `tests/export-headless.spec.ts`
- `vitest.config.ts`

## Audit Trail

- EXTRACTED: 148 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*