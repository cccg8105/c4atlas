# Graph Report - c4atlas  (2026-11-29)

## Corpus Check
- 84 files · ~39,153 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 5)

## Summary
- 415 nodes · 708 edges · 33 communities (20 shown, 13 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 22 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1b369434`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- CLI Export Command
- CLI Validate & Persistence
- C4 Dynamic Views
- Backlog Requirements & Specs
- LadybugDB Cypher Queries
- Root Package Configuration
- CLI Package Manifest
- Core Package Manifest
- Two-Speed Gatekeeper (MAJOR/MINOR vs PATCH Fast-Track)
- Export Package Manifest
- rag-exporter.ts
- Index Package Manifest
- Base TypeScript Config
- Root TypeScript Config
- CLI TypeScript Config
- Core TypeScript Config
- Export TypeScript Config
- Index TypeScript Config
- mcp/package.json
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
- mcp/tsconfig.json

## God Nodes (most connected - your core abstractions)
1. `loadC4Model()` - 15 edges
2. `C4Model` - 15 edges
3. `parseC4ModelSchema()` - 15 edges
4. `saveC4Model()` - 13 edges
5. `C4GraphIndex` - 12 edges
6. `compilerOptions` - 12 edges
7. `resolveSafePath()` - 11 edges
8. `exportViews()` - 10 edges
9. `applyPrivacyPolicy()` - 10 edges
10. `PathSecurityError` - 9 edges

## Surprising Connections (you probably didn't know these)
- `Module: export` --semantically_similar_to--> `C4 Export (SVG, PNG, Mermaid, Static Site, AI/RAG)`  [INFERRED] [semantically similar]
  .spec/config.yaml → README.md
- `Module: cli` --semantically_similar_to--> `c4atlas CLI`  [INFERRED] [semantically similar]
  .spec/config.yaml → README.md
- `Module: mcp` --semantically_similar_to--> `MCP Read-Only Server with Sensitivity Redaction`  [INFERRED] [semantically similar]
  .spec/config.yaml → README.md
- `desktop-spec Skill Orchestrator` --references--> `Native Desktop Design Guidelines (Anti-AI Slop)`  [EXTRACTED]
  .gemini/skills/desktop-spec/SKILL.md → .spec/templates/design-guidelines.md
- `runExportCommand()` --calls--> `exportViews()`  [EXTRACTED]
  apps/cli/src/commands/export.ts → packages/export/src/index.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **C4Atlas Modular Monolith Modules** — spec_config_mod_core, spec_config_mod_index, spec_config_mod_export, spec_config_mod_mcp, spec_config_mod_desktop, spec_config_mod_cli [EXTRACTED 1.00]
- **Desktop UI Flows Delegating to Domain Use Cases** — docs_functional_index_functional_boundary, docs_functional_user_flows_uf_desktop_01_edicion_hibrida_uf_desktop_001, docs_functional_user_flows_uf_desktop_02_exploracion_interactiva_uf_desktop_002, docs_functional_user_flows_uf_desktop_03_exportacion_y_privacidad_ui_uf_desktop_003 [EXTRACTED 1.00]
- **Hybrid Git-First + LadybugDB Indexing & Query Pipeline** — docs_functional_use_cases_uc_core_01_modelo_c4_y_validacion_uc_core_001, docs_functional_use_cases_uc_index_01_indexacion_ladybugdb_uc_index_001, docs_functional_use_cases_uc_index_02_consultas_grafo_e_impacto_uc_index_002, docs_technical_local_persistence_hybrid_git_ladybug_model [EXTRACTED 1.00]
- **Standard ocl-ui Verifiable Invariants** — spec_templates_ui_contracts_guidelines_nodoublesubmit, spec_templates_ui_contracts_guidelines_preservedraftonerror, spec_templates_ui_contracts_guidelines_focusrestoration, spec_templates_ui_contracts_guidelines_rollbackonoptimisticfailure, spec_templates_ui_contracts_guidelines_nomainthreadblock, spec_templates_ui_contracts_guidelines_guardunsavedchangesonclose [EXTRACTED 1.00]
- **v1.2.0 Milestone Requirements (Export & MCP)** — docs_backlog_pending_req_desk_export_001, docs_backlog_pending_req_desk_mcp_001, docs_backlog_pending_req_desk_mcp_002 [EXTRACTED 1.00]
- **desktop-spec Spec-Driven Governance Loop** — gemini_rules_desktop_spec_two_speed_gatekeeper, gemini_skills_desktop_spec_skill_orchestrator, gemini_skills_desktop_testing_verification_pyramid, github_workflows_desktop_spec_check_ci_workflow, spec_templates_functional_boundary_guidelines_uf_uc_boundary [INFERRED 0.95]

## Communities (33 total, 13 thin omitted)

### Community 0 - "CLI Export Command"
Cohesion: 0.15
Nodes (19): ExportFormat, ExportResultDTO, exportViews(), ExportViewsOptions, writeAtomicFile(), exportViewToMermaid(), renderMermaidElement(), sanitizeText() (+11 more)

### Community 1 - "CLI Validate & Persistence"
Cohesion: 0.10
Nodes (32): defaultIO, ExportCommandOptions, ExportIO, RAG_FORMATS, resolveDefaultModelFile(), runExportCommand(), VISUAL_FORMATS, defaultIO (+24 more)

### Community 2 - "C4 Dynamic Views"
Cohesion: 0.11
Nodes (33): DynamicSequenceDTO, FlowStepDTO, InvalidFlowStepError, resolveDynamicView(), ViewNotFoundError, LoadedModelResult, C4Element, C4ElementSchema (+25 more)

### Community 3 - "Backlog Requirements & Specs"
Cohesion: 0.08
Nodes (31): REQ-DESK-CLI-001: Base CLI for Terminal & CI/CD Validation, REQ-DESK-CORE-001: Monorepo Initialization & Base C4 Schema, REQ-DESK-CORE-002: C4 Integrity Validation & Dynamic Views, REQ-DESK-INDEX-001: Embedded LadybugDB Indexing & Cypher Queries, REQ-DESK-DESKTOP-001: Electron Shell, Secure IPC & C4 Theme System, REQ-DESK-DESKTOP-002: Interactive C4 Viewer (React Flow + ELK.js), REQ-DESK-DESKTOP-003: Dynamic Flow Player & Visual Impact Analysis, REQ-DESK-DESKTOP-004: Bidirectional Hybrid Editing (Canvas + Monaco) (+23 more)

### Community 4 - "LadybugDB Cypher Queries"
Cohesion: 0.17
Nodes (13): C4ElementType, assertElementExists(), DependencyDirection, DependencyQueryInput, ElementNotFoundError, filterElements(), GraphFilterInput, GraphQueryResultDTO (+5 more)

### Community 5 - "Root Package Configuration"
Cohesion: 0.08
Nodes (25): author, bugs, url, description, devDependencies, electron, @types/node, typescript (+17 more)

### Community 6 - "CLI Package Manifest"
Cohesion: 0.09
Nodes (21): bin, c4atlas, dependencies, @c4atlas/core, @c4atlas/export, @c4atlas/index, @c4atlas/mcp, commander (+13 more)

### Community 7 - "Core Package Manifest"
Cohesion: 0.11
Nodes (18): dependencies, js-yaml, zod, devDependencies, @types/js-yaml, exports, main, name (+10 more)

### Community 8 - "Two-Speed Gatekeeper (MAJOR/MINOR vs PATCH Fast-Track)"
Cohesion: 0.06
Nodes (30): Audit Proposals Registry (c4atlas), Desktop Backlog & Versioning Index (v1.1.0 -> v1.2.0), desktop-release Multi-OS CI/CD & Signing Skill, desktop-spec-bootstrap 4-Phase Brownfield Skill, desktop-spec Skill Orchestrator, 4-Level Native Verification Pyramid, desktop-spec Governance Check CI Workflow, C4 Export (SVG, PNG, Mermaid, Static Site, AI/RAG) (+22 more)

### Community 9 - "Export Package Manifest"
Cohesion: 0.12
Nodes (16): dependencies, @c4atlas/core, elkjs, @resvg/resvg-js, exports, @c4atlas/core, main, name (+8 more)

### Community 10 - "rag-exporter.ts"
Cohesion: 0.25
Nodes (15): exportRagFiles(), ExportRagFilesOptions, ExportRagFilesResult, exportToLlmJson(), exportToLlmMarkdown(), LEVEL_ORDER, RagExportFormat, RagExportOutput (+7 more)

### Community 11 - "Index Package Manifest"
Cohesion: 0.12
Nodes (15): dependencies, @c4atlas/core, @ladybugdb/core, exports, @c4atlas/core, main, name, private (+7 more)

### Community 12 - "Base TypeScript Config"
Cohesion: 0.15
Nodes (12): compilerOptions, declaration, declarationMap, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, resolveJsonModule (+4 more)

### Community 13 - "Root TypeScript Config"
Cohesion: 0.17
Nodes (11): compilerOptions, baseUrl, noEmit, paths, extends, include, ./tsconfig.base.json, @c4atlas/core (+3 more)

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

### Community 18 - "mcp/package.json"
Cohesion: 0.14
Nodes (13): dependencies, @c4atlas/core, exports, @c4atlas/core, main, name, private, scripts (+5 more)

### Community 32 - "mcp/tsconfig.json"
Cohesion: 0.29
Nodes (6): compilerOptions, outDir, rootDir, extends, include, ../../tsconfig.base.json

## Knowledge Gaps
- **47 isolated node(s):** `@c4atlas/core`, `@c4atlas/export`, `@c4atlas/index`, `@c4atlas/mcp`, `../../tsconfig.base.json` (+42 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 200 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `CLI Validate & Persistence` to `C4 Dynamic Views`, `Root Package Configuration`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **What connects `@c4atlas/core`, `@c4atlas/export`, `@c4atlas/index` to the rest of the system?**
  _47 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `CLI Validate & Persistence` be split into smaller, more focused modules?**
  _Cohesion score 0.10122448979591837 - nodes in this community are weakly interconnected._
- **Why does `commander` connect `CLI Package Manifest` to `CLI Validate & Persistence`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **Should `C4 Dynamic Views` be split into smaller, more focused modules?**
  _Cohesion score 0.10676532769556026 - nodes in this community are weakly interconnected._
- **Why does `@ladybugdb/core` connect `Index Package Manifest` to `CLI Validate & Persistence`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **Should `Backlog Requirements & Specs` be split into smaller, more focused modules?**
  _Cohesion score 0.07563025210084033 - nodes in this community are weakly interconnected._