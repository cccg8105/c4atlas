# Graph Report - c4atlas  (2026-11-29)

## Corpus Check
- Corpus is ~37,419 words - fits in a single context window. You may not need a graph.

## Summary
- 368 nodes · 601 edges · 32 communities (18 shown, 14 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 21 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- CLI Export Command
- CLI Validate & Persistence
- C4 Dynamic Views
- Backlog Requirements & Specs
- LadybugDB Cypher Queries
- Root Package Configuration
- CLI Package Manifest
- Core Package Manifest
- C4Atlas Architecture & Skills
- Export Package Manifest
- Desktop Spec Governance
- Index Package Manifest
- Base TypeScript Config
- Root TypeScript Config
- CLI TypeScript Config
- Core TypeScript Config
- Export TypeScript Config
- Index TypeScript Config
- Versioning & Audit Registry
- Security & Tech Stack
- Auto-Updater & Rollback
- Core Module Boundary
- Desktop Module Boundary
- Index Module Boundary
- REQ-DESK Scope Rules
- Focus Restoration Invariant
- Unsaved Changes Close Guard
- No Main Thread Block
- Preserve Draft On Error
- Optimistic Failure Rollback

## God Nodes (most connected - your core abstractions)
1. `loadC4Model()` - 15 edges
2. `parseC4ModelSchema()` - 13 edges
3. `saveC4Model()` - 12 edges
4. `C4Model` - 12 edges
5. `C4GraphIndex` - 12 edges
6. `compilerOptions` - 12 edges
7. `exportViews()` - 10 edges
8. `resolveSafePath()` - 9 edges
9. `syncProjectIndex()` - 9 edges
10. `PathSecurityError` - 8 edges

## Surprising Connections (you probably didn't know these)
- `Module: export` --semantically_similar_to--> `C4 Export (SVG, PNG, Mermaid, Static Site, AI/RAG)`  [INFERRED] [semantically similar]
  .spec/config.yaml → README.md
- `Module: mcp` --semantically_similar_to--> `MCP Read-Only Server with Sensitivity Redaction`  [INFERRED] [semantically similar]
  .spec/config.yaml → README.md
- `Module: cli` --semantically_similar_to--> `c4atlas CLI`  [INFERRED] [semantically similar]
  .spec/config.yaml → README.md
- `createGraphModel()` --calls--> `parseC4ModelSchema()`  [EXTRACTED]
  tests/index-ladybug.spec.ts → packages/core/src/schema.ts
- `runExportCommand()` --calls--> `loadC4Model()`  [EXTRACTED]
  apps/cli/src/commands/export.ts → packages/core/src/persistence.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **C4Atlas Modular Monolith Modules** — spec_config_mod_core, spec_config_mod_index, spec_config_mod_export, spec_config_mod_mcp, spec_config_mod_desktop, spec_config_mod_cli [EXTRACTED 1.00]
- **Standard ocl-ui Verifiable Invariants** — spec_templates_ui_contracts_guidelines_nodoublesubmit, spec_templates_ui_contracts_guidelines_preservedraftonerror, spec_templates_ui_contracts_guidelines_focusrestoration, spec_templates_ui_contracts_guidelines_rollbackonoptimisticfailure, spec_templates_ui_contracts_guidelines_nomainthreadblock, spec_templates_ui_contracts_guidelines_guardunsavedchangesonclose [EXTRACTED 1.00]
- **desktop-spec Spec-Driven Governance Loop** — gemini_rules_desktop_spec_two_speed_gatekeeper, gemini_skills_desktop_spec_skill_orchestrator, gemini_skills_desktop_testing_verification_pyramid, github_workflows_desktop_spec_check_ci_workflow, spec_templates_functional_boundary_guidelines_uf_uc_boundary [INFERRED 0.95]
- **Hybrid Git-First + LadybugDB Indexing & Query Pipeline** — docs_functional_use_cases_uc_core_01_modelo_c4_y_validacion_uc_core_001, docs_functional_use_cases_uc_index_01_indexacion_ladybugdb_uc_index_001, docs_functional_use_cases_uc_index_02_consultas_grafo_e_impacto_uc_index_002, docs_technical_local_persistence_hybrid_git_ladybug_model [EXTRACTED 1.00]
- **Desktop UI Flows Delegating to Domain Use Cases** — docs_functional_index_functional_boundary, docs_functional_user_flows_uf_desktop_01_edicion_hibrida_uf_desktop_001, docs_functional_user_flows_uf_desktop_02_exploracion_interactiva_uf_desktop_002, docs_functional_user_flows_uf_desktop_03_exportacion_y_privacidad_ui_uf_desktop_003 [EXTRACTED 1.00]
- **v1.2.0 Milestone Requirements (Export & MCP)** — docs_backlog_pending_req_desk_export_001, docs_backlog_pending_req_desk_mcp_001, docs_backlog_pending_req_desk_mcp_002 [EXTRACTED 1.00]

## Communities (32 total, 14 thin omitted)

### Community 0 - "CLI Export Command"
Cohesion: 0.10
Nodes (31): defaultIO, ExportCommandOptions, ExportIO, resolveDefaultModelFile(), runExportCommand(), VALID_FORMATS, program, C4Element (+23 more)

### Community 1 - "CLI Validate & Persistence"
Cohesion: 0.14
Nodes (21): defaultIO, resolveDefaultModelFile(), runValidateCommand(), ValidateCommandOptions, ValidateIO, computeModelChecksum(), coreEventBus, detectFormat() (+13 more)

### Community 2 - "C4 Dynamic Views"
Cohesion: 0.12
Nodes (27): DynamicSequenceDTO, FlowStepDTO, InvalidFlowStepError, resolveDynamicView(), ViewNotFoundError, LoadedModelResult, ModelFileFormat, SaveModelResult (+19 more)

### Community 3 - "Backlog Requirements & Specs"
Cohesion: 0.08
Nodes (30): REQ-DESK-CLI-001: Base CLI for Terminal & CI/CD Validation, REQ-DESK-CORE-001: Monorepo Initialization & Base C4 Schema, REQ-DESK-CORE-002: C4 Integrity Validation & Dynamic Views, REQ-DESK-INDEX-001: Embedded LadybugDB Indexing & Cypher Queries, REQ-DESK-DESKTOP-001: Electron Shell, Secure IPC & C4 Theme System, REQ-DESK-DESKTOP-002: Interactive C4 Viewer (React Flow + ELK.js), REQ-DESK-DESKTOP-003: Dynamic Flow Player & Visual Impact Analysis, REQ-DESK-DESKTOP-004: Bidirectional Hybrid Editing (Canvas + Monaco) (+22 more)

### Community 4 - "LadybugDB Cypher Queries"
Cohesion: 0.18
Nodes (14): assertElementExists(), DependencyDirection, DependencyQueryInput, ElementNotFoundError, filterElements(), GraphFilterInput, GraphQueryResultDTO, InvalidQueryBoundsError (+6 more)

### Community 5 - "Root Package Configuration"
Cohesion: 0.08
Nodes (25): author, bugs, url, description, devDependencies, electron, @types/node, typescript (+17 more)

### Community 6 - "CLI Package Manifest"
Cohesion: 0.11
Nodes (18): bin, c4atlas, dependencies, @c4atlas/core, @c4atlas/export, @c4atlas/index, commander, @c4atlas/core (+10 more)

### Community 7 - "Core Package Manifest"
Cohesion: 0.11
Nodes (18): dependencies, js-yaml, zod, devDependencies, @types/js-yaml, exports, main, name (+10 more)

### Community 8 - "C4Atlas Architecture & Skills"
Cohesion: 0.12
Nodes (17): desktop-spec Skill Orchestrator, C4 Export (SVG, PNG, Mermaid, Static Site, AI/RAG), C4Atlas, c4atlas CLI, Hybrid Visual and JSON/YAML Editing, MCP Read-Only Server with Sensitivity Redaction, C4Atlas Project Config (.spec/config.yaml), Electron Hybrid-Web Ecosystem Profile (+9 more)

### Community 9 - "Export Package Manifest"
Cohesion: 0.11
Nodes (17): dependencies, @c4atlas/core, elkjs, @resvg/resvg-js, exports, @c4atlas/core, main, name (+9 more)

### Community 10 - "Desktop Spec Governance"
Cohesion: 0.13
Nodes (12): desktop-release Multi-OS CI/CD & Signing Skill, desktop-spec-bootstrap 4-Phase Brownfield Skill, 4-Level Native Verification Pyramid, desktop-spec Governance Check CI Workflow, Architecture Boundary Test Blueprint, Audit Proposals ([AUDIT-DESK-*]) Blueprint, Domain & Persistence Spec-First Test Blueprint, Local Persistence & On-Startup Migrations Blueprint (+4 more)

### Community 11 - "Index Package Manifest"
Cohesion: 0.12
Nodes (15): dependencies, @c4atlas/core, @ladybugdb/core, exports, @c4atlas/core, main, name, private (+7 more)

### Community 12 - "Base TypeScript Config"
Cohesion: 0.15
Nodes (12): compilerOptions, declaration, declarationMap, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, resolveJsonModule (+4 more)

### Community 13 - "Root TypeScript Config"
Cohesion: 0.18
Nodes (10): compilerOptions, baseUrl, noEmit, paths, extends, include, ./tsconfig.base.json, @c4atlas/core (+2 more)

### Community 14 - "CLI TypeScript Config"
Cohesion: 0.29
Nodes (6): compilerOptions, outDir, rootDir, extends, include, ../../tsconfig.base.json

### Community 15 - "Core TypeScript Config"
Cohesion: 0.29
Nodes (6): compilerOptions, outDir, rootDir, extends, include, ../../tsconfig.base.json

### Community 16 - "Export TypeScript Config"
Cohesion: 0.29
Nodes (6): compilerOptions, outDir, rootDir, extends, include, ../../tsconfig.base.json

### Community 17 - "Index TypeScript Config"
Cohesion: 0.29
Nodes (6): compilerOptions, outDir, rootDir, extends, include, ../../tsconfig.base.json

## Knowledge Gaps
- **48 isolated node(s):** `@c4atlas/core`, `@c4atlas/export`, `@c4atlas/index`, `../../tsconfig.base.json`, `@types/node` (+43 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 182 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `CLI Validate & Persistence` to `C4 Dynamic Views`, `LadybugDB Cypher Queries`, `Root Package Configuration`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **What connects `@c4atlas/core`, `@c4atlas/export`, `@c4atlas/index` to the rest of the system?**
  _48 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `CLI Export Command` be split into smaller, more focused modules?**
  _Cohesion score 0.10241820768136557 - nodes in this community are weakly interconnected._
- **Why does `commander` connect `CLI Export Command` to `CLI Package Manifest`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Should `CLI Validate & Persistence` be split into smaller, more focused modules?**
  _Cohesion score 0.1361344537815126 - nodes in this community are weakly interconnected._
- **Why does `@ladybugdb/core` connect `Index Package Manifest` to `LadybugDB Cypher Queries`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Should `C4 Dynamic Views` be split into smaller, more focused modules?**
  _Cohesion score 0.11764705882352941 - nodes in this community are weakly interconnected._