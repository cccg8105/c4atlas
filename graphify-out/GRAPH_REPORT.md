# Graph Report - c4atlas  (2026-11-29)

## Corpus Check
- 109 files · ~49,192 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 14 file(s) not represented in the graph (top: .map 8, (none) 5, .css 1)

## Summary
- 1036 nodes · 2720 edges · 57 communities (42 shown, 15 thin omitted)
- Extraction: 90% EXTRACTED · 10% INFERRED · 0% AMBIGUOUS · INFERRED: 261 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `cc949ee4`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- CLI Export Command
- persistence.ts
- u
- UC-CORE-001: C4 Model Management, Deterministic Serialization & Validation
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
- ds
- r
- desktop/package.json
- r
- core/src/index.ts
- Vl
- server.ts
- wi
- Ol
- l
- compilerOptions
- export.ts
- persistence.ts
- ts
- tsconfig.main.json
- Fl
- p0
- jy
- bs
- Reglas Operativas del Proyecto — C4Atlas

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
- `LoadedRepositoryDTO` --references--> `C4Model`  [EXTRACTED]
  apps/desktop/dist-main/shared/ipc.d.ts → packages/core/src/schema.ts
- `createMcpSampleModel()` --calls--> `parseC4ModelSchema()`  [EXTRACTED]
  tests/mcp-server.spec.ts → packages/core/src/schema.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **C4Atlas Modular Monolith Modules** — spec_config_mod_core, spec_config_mod_index, spec_config_mod_export, spec_config_mod_mcp, spec_config_mod_desktop, spec_config_mod_cli [EXTRACTED 1.00]
- **Desktop UI Flows Delegating to Domain Use Cases** — docs_functional_index_functional_boundary, docs_functional_user_flows_uf_desktop_01_edicion_hibrida_uf_desktop_001, docs_functional_user_flows_uf_desktop_02_exploracion_interactiva_uf_desktop_002, docs_functional_user_flows_uf_desktop_03_exportacion_y_privacidad_ui_uf_desktop_003 [EXTRACTED 1.00]
- **Hybrid Git-First + LadybugDB Indexing & Query Pipeline** — docs_functional_use_cases_uc_core_01_modelo_c4_y_validacion_uc_core_001, docs_functional_use_cases_uc_index_01_indexacion_ladybugdb_uc_index_001, docs_functional_use_cases_uc_index_02_consultas_grafo_e_impacto_uc_index_002, docs_technical_local_persistence_hybrid_git_ladybug_model [EXTRACTED 1.00]
- **Standard ocl-ui Verifiable Invariants** — spec_templates_ui_contracts_guidelines_nodoublesubmit, spec_templates_ui_contracts_guidelines_preservedraftonerror, spec_templates_ui_contracts_guidelines_focusrestoration, spec_templates_ui_contracts_guidelines_rollbackonoptimisticfailure, spec_templates_ui_contracts_guidelines_nomainthreadblock, spec_templates_ui_contracts_guidelines_guardunsavedchangesonclose [EXTRACTED 1.00]
- **v1.2.0 Milestone Requirements (Export & MCP)** — docs_backlog_pending_req_desk_export_001, docs_backlog_pending_req_desk_mcp_001, docs_backlog_pending_req_desk_mcp_002 [EXTRACTED 1.00]
- **desktop-spec Spec-Driven Governance Loop** — gemini_rules_desktop_spec_two_speed_gatekeeper, gemini_skills_desktop_spec_skill_orchestrator, gemini_skills_desktop_testing_verification_pyramid, github_workflows_desktop_spec_check_ci_workflow, spec_templates_functional_boundary_guidelines_uf_uc_boundary [INFERRED 0.95]

## Communities (57 total, 15 thin omitted)

### Community 0 - "CLI Export Command"
Cohesion: 0.15
Nodes (22): C4Element, C4Relation, C4View, ExportResultDTO, exportViews(), ExportViewsOptions, writeAtomicFile(), exportViewToMermaid() (+14 more)

### Community 1 - "persistence.ts"
Cohesion: 0.16
Nodes (18): defaultIO, resolveDefaultModelFile(), runValidateCommand(), ValidateCommandOptions, ValidateIO, loadAndIndexRepository(), resolveDefaultModelFile(), loadC4Model() (+10 more)

### Community 2 - "u"
Cohesion: 0.08
Nodes (84): a1(), av(), b1(), bc(), $c(), cu(), dn(), E1() (+76 more)

### Community 3 - "UC-CORE-001: C4 Model Management, Deterministic Serialization & Validation"
Cohesion: 0.08
Nodes (31): REQ-DESK-CLI-001: Base CLI for Terminal & CI/CD Validation, REQ-DESK-CORE-001: Monorepo Initialization & Base C4 Schema, REQ-DESK-CORE-002: C4 Integrity Validation & Dynamic Views, REQ-DESK-INDEX-001: Embedded LadybugDB Indexing & Cypher Queries, REQ-DESK-DESKTOP-001: Electron Shell, Secure IPC & C4 Theme System, REQ-DESK-DESKTOP-002: Interactive C4 Viewer (React Flow + ELK.js), REQ-DESK-DESKTOP-003: Dynamic Flow Player & Visual Impact Analysis, REQ-DESK-DESKTOP-004: Bidirectional Hybrid Editing (Canvas + Monaco) (+23 more)

### Community 4 - "index/src/index.ts"
Cohesion: 0.06
Nodes (45): createMainWindow(), __dirname, gotSingleInstanceLock, graphIndex, registerIpcHandlers(), resolveOsTheme(), getMainWindowOptions(), api (+37 more)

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
Cohesion: 0.06
Nodes (30): Audit Proposals Registry (c4atlas), Desktop Backlog & Versioning Index (v1.1.0 -> v1.2.0), desktop-release Multi-OS CI/CD & Signing Skill, desktop-spec-bootstrap 4-Phase Brownfield Skill, desktop-spec Skill Orchestrator, 4-Level Native Verification Pyramid, desktop-spec Governance Check CI Workflow, C4 Export (SVG, PNG, Mermaid, Static Site, AI/RAG) (+22 more)

### Community 9 - "Export Package Manifest"
Cohesion: 0.11
Nodes (17): dependencies, @c4atlas/core, elkjs, @resvg/resvg-js, exports, @c4atlas/core, elkjs, main (+9 more)

### Community 10 - "rag-exporter.ts"
Cohesion: 0.19
Nodes (22): C4ElementType, DependencyDirection, exportRagFiles(), ExportRagFilesOptions, ExportRagFilesResult, exportToLlmJson(), exportToLlmMarkdown(), LEVEL_ORDER (+14 more)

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
Cohesion: 0.06
Nodes (42): yh(), _1(), af(), Am(), An(), B0(), bo(), bv() (+34 more)

### Community 34 - "index-sMetyHUh.js"
Cohesion: 0.06
Nodes (57): A0(), Ah, bh, ch(), B(), Cl(), Ct(), et() (+49 more)

### Community 35 - "ds"
Cohesion: 0.16
Nodes (24): bi(), Co(), df(), ds(), Ei(), eu(), g1(), hs() (+16 more)

### Community 36 - "r"
Cohesion: 0.05
Nodes (89): ai(), as(), Au(), ba(), Bd(), bf(), c0(), ci() (+81 more)

### Community 37 - "desktop/package.json"
Cohesion: 0.06
Nodes (35): dependencies, @c4atlas/core, @c4atlas/index, elkjs, lucide-react, react, react-dom, @xyflow/react (+27 more)

### Community 38 - "r"
Cohesion: 0.19
Nodes (21): fs(), Gd(), Ge(), hl(), Ho(), jc(), mu(), ns() (+13 more)

### Community 39 - "core/src/index.ts"
Cohesion: 0.12
Nodes (24): DynamicSequenceDTO, FlowStepDTO, InvalidFlowStepError, resolveDynamicView(), ViewNotFoundError, C4ElementSchema, C4ElementTypeSchema, C4ModelSchema (+16 more)

### Community 40 - "Vl"
Cohesion: 0.21
Nodes (21): J(), bt(), dy(), ee(), gy(), Ie(), Jf(), K1() (+13 more)

### Community 41 - "server.ts"
Cohesion: 0.19
Nodes (6): createC4McpServer(), jsonToolResponse(), READ_ONLY_ANNOTATIONS, StartedMcpStdioServer, C4McpToolService, createMcpSampleModel()

### Community 42 - "wi"
Cohesion: 0.15
Nodes (18): bn(), cd(), ed(), ef(), H0(), If(), je(), lc() (+10 more)

### Community 43 - "Ol"
Cohesion: 0.13
Nodes (17): Aa(), dv(), _e(), Fi(), gn(), gv(), I0(), _o() (+9 more)

### Community 44 - "l"
Cohesion: 0.29
Nodes (8): cv(), t(), ll(), M0(), om(), Su(), l(), Zf()

### Community 45 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, jsx, lib, module, moduleResolution, noEmit, extends, include (+1 more)

### Community 46 - "export.ts"
Cohesion: 0.17
Nodes (13): defaultIO, ExportCommandOptions, ExportIO, RAG_FORMATS, resolveDefaultModelFile(), runExportCommand(), VISUAL_FORMATS, McpCommandOptions (+5 more)

### Community 47 - "persistence.ts"
Cohesion: 0.16
Nodes (11): computeModelChecksum(), coreEventBus, detectFormat(), LoadedModelResult, ModelFileFormat, ModelSavedEvent, normalizeModelForDeterminism(), SaveModelResult (+3 more)

### Community 48 - "ts"
Cohesion: 0.20
Nodes (11): cs(), Fo(), Ft(), ga(), gt(), hy(), Kt(), ri() (+3 more)

### Community 49 - "tsconfig.main.json"
Cohesion: 0.29
Nodes (6): compilerOptions, outDir, rootDir, extends, include, ../../tsconfig.base.json

### Community 50 - "Fl"
Cohesion: 0.16
Nodes (14): by(), c1(), di(), Fl(), hi(), N1(), nf(), os() (+6 more)

### Community 51 - "p0"
Cohesion: 0.19
Nodes (13): $0(), ay(), ey(), F0(), Fe(), Ff(), iy(), kf() (+5 more)

### Community 52 - "jy"
Cohesion: 0.24
Nodes (10): da(), Fu(), jy(), ke(), Kl(), Oy(), R0(), Tl() (+2 more)

### Community 53 - "bs"
Cohesion: 0.29
Nodes (6): bs(), n0(), ny(), o0(), rn(), y1()

### Community 56 - "Reglas Operativas del Proyecto — C4Atlas"
Cohesion: 0.50
Nodes (3): 1. Sincronizacion Obligatoria de Documentacion Tecnica en cada `/plan`, 2. Definicion de Hecho (DoD) por Requerimiento (`REQ-DESK-*`), Reglas Operativas del Proyecto — C4Atlas

## Knowledge Gaps
- **70 isolated node(s):** `@c4atlas/core`, `@c4atlas/export`, `@c4atlas/index`, `@c4atlas/mcp`, `../../tsconfig.base.json` (+65 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 316 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `yh()` connect `yh` to `u`, `index-sMetyHUh.js`, `r`, `ds`, `r`, `Vl`, `wi`, `Ol`, `l`, `ts`, `Fl`, `p0`, `jy`, `bs`?**
  _High betweenness centrality (0.180) - this node is a cross-community bridge._
- **Are the 21 inferred relationships involving `yh()` (e.g. with `_1()` and `a0()`) actually correct?**
  _`yh()` has 21 INFERRED edges - model-reasoned connections that need verification._
- **What connects `@c4atlas/core`, `@c4atlas/export`, `@c4atlas/index` to the rest of the system?**
  _70 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `u` be split into smaller, more focused modules?**
  _Cohesion score 0.07787114845938375 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `persistence.ts` to `server.ts`, `index/src/index.ts`, `Root Package Configuration`, `core/src/index.ts`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Are the 25 inferred relationships involving `u()` (e.g. with `a1()` and `b1()`) actually correct?**
  _`u()` has 25 INFERRED edges - model-reasoned connections that need verification._
- **Should `UC-CORE-001: C4 Model Management, Deterministic Serialization & Validation` be split into smaller, more focused modules?**
  _Cohesion score 0.0784313725490196 - nodes in this community are weakly interconnected._