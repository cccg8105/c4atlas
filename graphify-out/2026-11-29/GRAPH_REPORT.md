# Graph Report - c4atlas  (2026-11-29)

## Corpus Check
- 108 files · ~48,502 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 14 file(s) not represented in the graph (top: .map 8, (none) 5, .css 1)

## Summary
- 1032 nodes · 2717 edges · 56 communities (41 shown, 15 thin omitted)
- Extraction: 90% EXTRACTED · 10% INFERRED · 0% AMBIGUOUS · INFERRED: 261 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `dee232d5`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- CLI Export Command
- persistence.ts
- u
- UC-INDEX-001: LadybugDB Synchronization & Indexing
- index/src/index.ts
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
- yh
- index-sMetyHUh.js
- Vl
- es
- desktop/package.json
- r
- core/src/index.ts
- jd
- server.ts
- S
- Ol
- _t
- compilerOptions
- UC-CORE-001: C4 Model Management, Deterministic Serialization & Validation
- C4Atlas
- ts
- tsconfig.main.json
- desktop-spec Skill Orchestrator
- Semantic Design Tokens & Multi-Theme System (light, dark, system, high-contrast)
- Technical Index & Standalone Modular Monolith Principles
- Audit Proposals Registry (c4atlas)

## God Nodes (most connected - your core abstractions)
1. `yh()` - 393 edges
2. `r()` - 63 edges
3. `u()` - 46 edges
4. `es()` - 41 edges
5. `t()` - 38 edges
6. `e()` - 37 edges
7. `xd()` - 33 edges
8. `a()` - 30 edges
9. `n()` - 27 edges
10. `jd()` - 27 edges

## Surprising Connections (you probably didn't know these)
- `Module: export` --semantically_similar_to--> `C4 Export (SVG, PNG, Mermaid, Static Site, AI/RAG)`  [INFERRED] [semantically similar]
  .spec/config.yaml → README.md
- `Module: cli` --semantically_similar_to--> `c4atlas CLI`  [INFERRED] [semantically similar]
  .spec/config.yaml → README.md
- `Module: mcp` --semantically_similar_to--> `MCP Read-Only Server with Sensitivity Redaction`  [INFERRED] [semantically similar]
  .spec/config.yaml → README.md
- `createMcpSampleModel()` --calls--> `parseC4ModelSchema()`  [EXTRACTED]
  tests/mcp-server.spec.ts → packages/core/src/schema.ts
- `runExportCommand()` --calls--> `loadC4Model()`  [EXTRACTED]
  apps/cli/src/commands/export.ts → packages/core/src/persistence.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **C4Atlas Modular Monolith Modules** — spec_config_mod_core, spec_config_mod_index, spec_config_mod_export, spec_config_mod_mcp, spec_config_mod_desktop, spec_config_mod_cli [EXTRACTED 1.00]
- **Desktop UI Flows Delegating to Domain Use Cases** — docs_functional_index_functional_boundary, docs_functional_user_flows_uf_desktop_01_edicion_hibrida_uf_desktop_001, docs_functional_user_flows_uf_desktop_02_exploracion_interactiva_uf_desktop_002, docs_functional_user_flows_uf_desktop_03_exportacion_y_privacidad_ui_uf_desktop_003 [EXTRACTED 1.00]
- **Hybrid Git-First + LadybugDB Indexing & Query Pipeline** — docs_functional_use_cases_uc_core_01_modelo_c4_y_validacion_uc_core_001, docs_functional_use_cases_uc_index_01_indexacion_ladybugdb_uc_index_001, docs_functional_use_cases_uc_index_02_consultas_grafo_e_impacto_uc_index_002, docs_technical_local_persistence_hybrid_git_ladybug_model [EXTRACTED 1.00]
- **Standard ocl-ui Verifiable Invariants** — spec_templates_ui_contracts_guidelines_nodoublesubmit, spec_templates_ui_contracts_guidelines_preservedraftonerror, spec_templates_ui_contracts_guidelines_focusrestoration, spec_templates_ui_contracts_guidelines_rollbackonoptimisticfailure, spec_templates_ui_contracts_guidelines_nomainthreadblock, spec_templates_ui_contracts_guidelines_guardunsavedchangesonclose [EXTRACTED 1.00]
- **v1.2.0 Milestone Requirements (Export & MCP)** — docs_backlog_pending_req_desk_export_001, docs_backlog_pending_req_desk_mcp_001, docs_backlog_pending_req_desk_mcp_002 [EXTRACTED 1.00]
- **desktop-spec Spec-Driven Governance Loop** — gemini_rules_desktop_spec_two_speed_gatekeeper, gemini_skills_desktop_spec_skill_orchestrator, gemini_skills_desktop_testing_verification_pyramid, github_workflows_desktop_spec_check_ci_workflow, spec_templates_functional_boundary_guidelines_uf_uc_boundary [INFERRED 0.95]

## Communities (56 total, 15 thin omitted)

### Community 0 - "CLI Export Command"
Cohesion: 0.11
Nodes (30): defaultIO, ExportCommandOptions, ExportIO, RAG_FORMATS, resolveDefaultModelFile(), runExportCommand(), VISUAL_FORMATS, C4Element (+22 more)

### Community 1 - "persistence.ts"
Cohesion: 0.12
Nodes (25): defaultIO, resolveDefaultModelFile(), runValidateCommand(), ValidateCommandOptions, ValidateIO, computeModelChecksum(), coreEventBus, detectFormat() (+17 more)

### Community 2 - "u"
Cohesion: 0.08
Nodes (78): _1(), a1(), af(), b1(), bc(), cu(), cv(), dn() (+70 more)

### Community 3 - "UC-INDEX-001: LadybugDB Synchronization & Indexing"
Cohesion: 0.23
Nodes (12): REQ-DESK-INDEX-001: Embedded LadybugDB Indexing & Cypher Queries, REQ-DESK-DESKTOP-001: Electron Shell, Secure IPC & C4 Theme System, REQ-DESK-DESKTOP-002: Interactive C4 Viewer (React Flow + ELK.js), REQ-DESK-DESKTOP-004: Bidirectional Hybrid Editing (Canvas + Monaco), REQ-DESK-MCP-001: Privacy Policies, Redaction & RAG Export, REQ-DESK-MCP-002: Local Read-Only MCP Server over LadybugDB, UC-INDEX-001: LadybugDB Synchronization & Indexing, UC-INDEX-002: Cypher Graph Queries, Filtering & Impact Analysis (+4 more)

### Community 4 - "index/src/index.ts"
Cohesion: 0.06
Nodes (48): createMainWindow(), __dirname, gotSingleInstanceLock, graphIndex, registerIpcHandlers(), resolveOsTheme(), getMainWindowOptions(), loadAndIndexRepository() (+40 more)

### Community 5 - "Root Package Configuration"
Cohesion: 0.05
Nodes (41): author, bugs, url, description, devDependencies, electron, jsdom, @modelcontextprotocol/sdk (+33 more)

### Community 6 - "CLI Package Manifest"
Cohesion: 0.09
Nodes (21): bin, c4atlas, dependencies, @c4atlas/core, @c4atlas/export, @c4atlas/index, @c4atlas/mcp, commander (+13 more)

### Community 7 - "Core Package Manifest"
Cohesion: 0.11
Nodes (18): dependencies, js-yaml, zod, devDependencies, @types/js-yaml, exports, zod, main (+10 more)

### Community 8 - "Two-Speed Gatekeeper (MAJOR/MINOR vs PATCH Fast-Track)"
Cohesion: 0.15
Nodes (10): desktop-release Multi-OS CI/CD & Signing Skill, 4-Level Native Verification Pyramid, desktop-spec Governance Check CI Workflow, Architecture Boundary Test Blueprint, Domain & Persistence Spec-First Test Blueprint, Local Persistence & On-Startup Migrations Blueprint, Modular Architecture Blueprint, Packaging & Multi-OS Release Blueprint (+2 more)

### Community 9 - "Export Package Manifest"
Cohesion: 0.11
Nodes (17): dependencies, @c4atlas/core, elkjs, @resvg/resvg-js, exports, @c4atlas/core, elkjs, main (+9 more)

### Community 10 - "rag-exporter.ts"
Cohesion: 0.18
Nodes (23): C4ElementType, DependencyDirection, exportRagFiles(), ExportRagFilesOptions, ExportRagFilesResult, exportToLlmJson(), exportToLlmMarkdown(), LEVEL_ORDER (+15 more)

### Community 11 - "Index Package Manifest"
Cohesion: 0.12
Nodes (15): dependencies, @c4atlas/core, @ladybugdb/core, exports, @c4atlas/core, main, name, private (+7 more)

### Community 12 - "Base TypeScript Config"
Cohesion: 0.15
Nodes (12): compilerOptions, declaration, declarationMap, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, resolveJsonModule (+4 more)

### Community 13 - "Root TypeScript Config"
Cohesion: 0.14
Nodes (13): compilerOptions, baseUrl, jsx, lib, noEmit, paths, extends, include (+5 more)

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
Cohesion: 0.10
Nodes (19): dependencies, @c4atlas/core, @c4atlas/index, @modelcontextprotocol/sdk, zod, exports, @c4atlas/core, @c4atlas/index (+11 more)

### Community 32 - "mcp/tsconfig.json"
Cohesion: 0.29
Nodes (6): compilerOptions, outDir, rootDir, extends, include, ../../tsconfig.base.json

### Community 33 - "yh"
Cohesion: 0.05
Nodes (66): yh(), An(), bn(), bo(), by(), c1(), cd(), _d() (+58 more)

### Community 34 - "index-sMetyHUh.js"
Cohesion: 0.06
Nodes (63): A0(), Ah, bh, ch(), B(), Cl(), Ct(), et() (+55 more)

### Community 35 - "Vl"
Cohesion: 0.06
Nodes (57): J(), $0(), bi(), bs(), bt(), Co(), df(), ds() (+49 more)

### Community 36 - "es"
Cohesion: 0.11
Nodes (40): as(), Au(), $c(), cn(), cy(), ea(), es(), Fe() (+32 more)

### Community 37 - "desktop/package.json"
Cohesion: 0.06
Nodes (35): dependencies, @c4atlas/core, @c4atlas/index, elkjs, lucide-react, react, react-dom, @xyflow/react (+27 more)

### Community 38 - "r"
Cohesion: 0.11
Nodes (35): ay(), ba(), da(), ey(), F0(), fs(), Gd(), Ge() (+27 more)

### Community 39 - "core/src/index.ts"
Cohesion: 0.12
Nodes (24): DynamicSequenceDTO, FlowStepDTO, InvalidFlowStepError, resolveDynamicView(), ViewNotFoundError, C4ElementSchema, C4ElementTypeSchema, C4ModelSchema (+16 more)

### Community 40 - "jd"
Cohesion: 0.13
Nodes (29): Am(), B0(), Bd(), bf(), c0(), ci(), Dt(), fv() (+21 more)

### Community 41 - "server.ts"
Cohesion: 0.13
Nodes (11): McpCommandOptions, resolveDefaultModelFile(), runMcpCommand(), program, createC4McpServer(), jsonToolResponse(), READ_ONLY_ANNOTATIONS, startC4McpStdioServer() (+3 more)

### Community 42 - "S"
Cohesion: 0.10
Nodes (24): ai(), d0(), Du(), $f(), ga(), gi(), gt(), hy() (+16 more)

### Community 43 - "Ol"
Cohesion: 0.12
Nodes (22): Aa(), av(), bv(), di(), dv(), ev(), Fi(), Fl() (+14 more)

### Community 44 - "_t"
Cohesion: 0.20
Nodes (12): ji(), Kd(), Ko(), M0(), om(), Pa(), Qs(), Su() (+4 more)

### Community 45 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, jsx, lib, module, moduleResolution, noEmit, extends, include (+1 more)

### Community 46 - "UC-CORE-001: C4 Model Management, Deterministic Serialization & Validation"
Cohesion: 0.24
Nodes (10): REQ-DESK-CLI-001: Base CLI for Terminal & CI/CD Validation, REQ-DESK-CORE-002: C4 Integrity Validation & Dynamic Views, REQ-DESK-DESKTOP-003: Dynamic Flow Player & Visual Impact Analysis, REQ-DESK-DESKTOP-005: Export, Privacy & MCP Control UI Dialog, REQ-DESK-EXPORT-001: Headless Export Engine (SVG, PNG, Mermaid C4), REQ-DESK-EXPORT-002: Static Interactive Website Compiler (Pages), UC-CORE-001: C4 Model Management, Deterministic Serialization & Validation, UC-CORE-002: Dynamic Views Resolution on C4 Model (+2 more)

### Community 47 - "C4Atlas"
Cohesion: 0.20
Nodes (10): C4 Export (SVG, PNG, Mermaid, Static Site, AI/RAG), C4Atlas, c4atlas CLI, Hybrid Visual and JSON/YAML Editing, MCP Read-Only Server with Sensitivity Redaction, C4Atlas Project Config (.spec/config.yaml), Electron Hybrid-Web Ecosystem Profile, Module: cli (+2 more)

### Community 48 - "ts"
Cohesion: 0.25
Nodes (9): cs(), Fo(), Ft(), Nc(), ri(), ss(), ts(), ya() (+1 more)

### Community 49 - "tsconfig.main.json"
Cohesion: 0.29
Nodes (6): compilerOptions, outDir, rootDir, extends, include, ../../tsconfig.base.json

### Community 50 - "desktop-spec Skill Orchestrator"
Cohesion: 0.33
Nodes (6): desktop-spec Skill Orchestrator, Domain OCL Standard (pre, post, inv, @pre), Use Case (UC-*) Blueprint, User Flow (UF-*) Blueprint, Windowing & OS Contracts Blueprint, FSM Heuristic Decision Matrix

### Community 51 - "Semantic Design Tokens & Multi-Theme System (light, dark, system, high-contrast)"
Cohesion: 0.33
Nodes (6): REQ-DESK-CORE-001: Monorepo Initialization & Base C4 Schema, Native Design System Index, Semantic Design Tokens & Multi-Theme System (light, dark, system, high-contrast), C4Atlas Native Tech Stack (Electron, React, React Flow, ELK.js, Monaco, LadybugDB, MCP SDK), pnpm Monorepo Workspaces (packages/*, apps/*), Design Tokens & Themes Blueprint

### Community 52 - "Technical Index & Standalone Modular Monolith Principles"
Cohesion: 0.33
Nodes (3): REQ-DESK-RELEASE-001: Multi-OS Native Packaging, Signing & Auto-Updater, Technical Index & Standalone Modular Monolith Principles, Multi-OS Packaging, Code Signing & Auto-Updater Policy

### Community 53 - "Audit Proposals Registry (c4atlas)"
Cohesion: 0.40
Nodes (4): Audit Proposals Registry (c4atlas), Desktop Backlog & Versioning Index (v1.1.0 -> v1.2.0), desktop-spec-bootstrap 4-Phase Brownfield Skill, Audit Proposals ([AUDIT-DESK-*]) Blueprint

## Knowledge Gaps
- **70 isolated node(s):** `@c4atlas/core`, `@c4atlas/export`, `@c4atlas/index`, `@c4atlas/mcp`, `../../tsconfig.base.json` (+65 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 313 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `yh()` connect `yh` to `u`, `index-sMetyHUh.js`, `Vl`, `es`, `r`, `jd`, `S`, `Ol`, `_t`, `ts`?**
  _High betweenness centrality (0.180) - this node is a cross-community bridge._
- **Are the 21 inferred relationships involving `yh()` (e.g. with `_1()` and `a0()`) actually correct?**
  _`yh()` has 21 INFERRED edges - model-reasoned connections that need verification._
- **What connects `@c4atlas/core`, `@c4atlas/export`, `@c4atlas/index` to the rest of the system?**
  _70 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `CLI Export Command` be split into smaller, more focused modules?**
  _Cohesion score 0.10510510510510511 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `persistence.ts` to `server.ts`, `index/src/index.ts`, `Root Package Configuration`, `core/src/index.ts`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Are the 25 inferred relationships involving `u()` (e.g. with `a1()` and `b1()`) actually correct?**
  _`u()` has 25 INFERRED edges - model-reasoned connections that need verification._
- **Should `persistence.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12195121951219512 - nodes in this community are weakly interconnected._