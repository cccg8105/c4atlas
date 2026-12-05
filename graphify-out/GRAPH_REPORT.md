# Graph Report - c4atlas  (2026-12-05)

## Corpus Check
- 124 files · ~59,506 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 5)

## Summary
- 747 nodes · 1537 edges · 47 communities (33 shown, 14 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 53 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f91de8da`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- export/src/index.ts
- index/src/index.ts
- desktop-flows-impact.spec.tsx
- UC-CORE-001: C4 Model Management, Deterministic Serialization & Validation
- C4Canvas.tsx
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
- UF-DESKTOP-04: Creacion Manual de Diagramas, Elementos y Niveles C4
- ElementInspector.tsx
- desktop-hybrid-editor.spec.tsx
- CodeSidePanel.tsx
- desktop/package.json
- ref_react
- core/src/index.ts
- ExportAndPrivacyDialog.tsx
- compilerOptions
- main.tsx
- compilerOptions
- App.tsx
- tsconfig.main.json
- Reglas Operativas del Proyecto — C4Atlas

## God Nodes (most connected - your core abstractions)
1. `C4Model` - 44 edges
2. `parseC4ModelSchema()` - 34 edges
3. `App()` - 27 edges
4. `C4Element` - 23 edges
5. `loadC4Model()` - 20 edges
6. `saveC4Model()` - 18 edges
7. `C4GraphIndex` - 18 edges
8. `vitest` - 17 edges
9. `C4McpToolService` - 15 edges
10. `C4AtlasDesktopApi` - 14 edges

## Surprising Connections (you probably didn't know these)
- `6. Accesibilidad Nativa y Geometria` --references--> `CodeSidePanel()`  [INFERRED]
  docs/functional/user-flows/UF-DESKTOP-04-creacion-manual-diagramas.md → apps/desktop/src/renderer/components/CodeSidePanel.tsx
- `Salidas Visuales y Efectos:` --references--> `CodeSidePanel()`  [INFERRED]
  docs/functional/user-flows/UF-DESKTOP-04-creacion-manual-diagramas.md → apps/desktop/src/renderer/components/CodeSidePanel.tsx
- `Eventos / Entradas del Usuario:` --references--> `ElementInspector()`  [INFERRED]
  docs/functional/user-flows/UF-DESKTOP-04-creacion-manual-diagramas.md → apps/desktop/src/renderer/components/ElementInspector.tsx
- `5. Efectos Secundarios Locales` --references--> `initRepositoryModel()`  [INFERRED]
  docs/functional/use-cases/UC-CORE-03-creacion-manual-modelo-y-vistas.md → packages/core/src/manual-model.ts
- `6. Accesibilidad Nativa y Geometria` --references--> `ElementInspector()`  [INFERRED]
  docs/functional/user-flows/UF-DESKTOP-04-creacion-manual-diagramas.md → apps/desktop/src/renderer/components/ElementInspector.tsx

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **C4Atlas Modular Monolith Modules** — spec_config_mod_core, spec_config_mod_index, spec_config_mod_export, spec_config_mod_mcp, spec_config_mod_desktop, spec_config_mod_cli [EXTRACTED 1.00]
- **Desktop UI Flows Delegating to Domain Use Cases** — docs_functional_index_functional_boundary, docs_functional_user_flows_uf_desktop_01_edicion_hibrida_uf_desktop_001, docs_functional_user_flows_uf_desktop_02_exploracion_interactiva_uf_desktop_002, docs_functional_user_flows_uf_desktop_03_exportacion_y_privacidad_ui_uf_desktop_003 [EXTRACTED 1.00]
- **Hybrid Git-First + LadybugDB Indexing & Query Pipeline** — docs_functional_use_cases_uc_core_01_modelo_c4_y_validacion_uc_core_001, docs_functional_use_cases_uc_index_01_indexacion_ladybugdb_uc_index_001, docs_functional_use_cases_uc_index_02_consultas_grafo_e_impacto_uc_index_002, docs_technical_local_persistence_hybrid_git_ladybug_model [EXTRACTED 1.00]
- **Standard ocl-ui Verifiable Invariants** — spec_templates_ui_contracts_guidelines_nodoublesubmit, spec_templates_ui_contracts_guidelines_preservedraftonerror, spec_templates_ui_contracts_guidelines_focusrestoration, spec_templates_ui_contracts_guidelines_rollbackonoptimisticfailure, spec_templates_ui_contracts_guidelines_nomainthreadblock, spec_templates_ui_contracts_guidelines_guardunsavedchangesonclose [EXTRACTED 1.00]
- **v1.2.0 Milestone Requirements (Export & MCP)** — docs_backlog_pending_req_desk_export_001, docs_backlog_pending_req_desk_mcp_001, docs_backlog_pending_req_desk_mcp_002 [EXTRACTED 1.00]
- **desktop-spec Spec-Driven Governance Loop** — gemini_rules_desktop_spec_two_speed_gatekeeper, gemini_skills_desktop_spec_skill_orchestrator, gemini_skills_desktop_testing_verification_pyramid, github_workflows_desktop_spec_check_ci_workflow, spec_templates_functional_boundary_guidelines_uf_uc_boundary [INFERRED 0.95]

## Communities (47 total, 14 thin omitted)

### Community 0 - "export/src/index.ts"
Cohesion: 0.08
Nodes (34): defaultIO, ExportCommandOptions, ExportIO, RAG_FORMATS, resolveDefaultModelFile(), runExportCommand(), VISUAL_FORMATS, ExportFormat (+26 more)

### Community 1 - "index/src/index.ts"
Cohesion: 0.05
Nodes (49): defaultIO, resolveDefaultModelFile(), runValidateCommand(), ValidateCommandOptions, ValidateIO, __dirname, NodeIndexClient, PendingCall (+41 more)

### Community 2 - "desktop-flows-impact.spec.tsx"
Cohesion: 0.09
Nodes (7): @testing-library/react, createExportUiModel(), createFlowAndImpactModel(), setupMockApi(), createBaseModel(), createViewerModel(), setupMockApi()

### Community 3 - "UC-CORE-001: C4 Model Management, Deterministic Serialization & Validation"
Cohesion: 0.08
Nodes (31): REQ-DESK-CLI-001: Base CLI for Terminal & CI/CD Validation, REQ-DESK-CORE-001: Monorepo Initialization & Base C4 Schema, REQ-DESK-CORE-002: C4 Integrity Validation & Dynamic Views, REQ-DESK-INDEX-001: Embedded LadybugDB Indexing & Cypher Queries, REQ-DESK-DESKTOP-001: Electron Shell, Secure IPC & C4 Theme System, REQ-DESK-DESKTOP-002: Interactive C4 Viewer (React Flow + ELK.js), REQ-DESK-DESKTOP-003: Dynamic Flow Player & Visual Impact Analysis, REQ-DESK-DESKTOP-004: Bidirectional Hybrid Editing (Canvas + Monaco) (+23 more)

### Community 4 - "C4Canvas.tsx"
Cohesion: 0.36
Nodes (7): C4Canvas(), C4CanvasProps, C4NodeRenderer(), ExtendedC4NodeData, getNodeClassName(), nodeTypes, C4NodeData

### Community 5 - "Root Package Configuration"
Cohesion: 0.05
Nodes (40): author, bugs, url, description, devDependencies, electron, jsdom, @modelcontextprotocol/sdk (+32 more)

### Community 6 - "CLI Package Manifest"
Cohesion: 0.10
Nodes (20): bin, c4atlas, dependencies, @c4atlas/core, @c4atlas/export, @c4atlas/index, @c4atlas/mcp, commander (+12 more)

### Community 7 - "Core Package Manifest"
Cohesion: 0.11
Nodes (18): dependencies, js-yaml, zod, devDependencies, @types/js-yaml, exports, js-yaml, @types/js-yaml (+10 more)

### Community 8 - "Two-Speed Gatekeeper (MAJOR/MINOR vs PATCH Fast-Track)"
Cohesion: 0.06
Nodes (30): Audit Proposals Registry (c4atlas), Desktop Backlog & Versioning Index (v1.1.0 -> v1.2.0), desktop-release Multi-OS CI/CD & Signing Skill, desktop-spec-bootstrap 4-Phase Brownfield Skill, desktop-spec Skill Orchestrator, 4-Level Native Verification Pyramid, desktop-spec Governance Check CI Workflow, C4 Export (SVG, PNG, Mermaid, Static Site, AI/RAG) (+22 more)

### Community 9 - "Export Package Manifest"
Cohesion: 0.12
Nodes (16): dependencies, @c4atlas/core, elkjs, @resvg/resvg-js, exports, @c4atlas/core, elkjs, main (+8 more)

### Community 10 - "rag-exporter.ts"
Cohesion: 0.09
Nodes (33): McpCommandOptions, resolveDefaultModelFile(), runMcpCommand(), program, C4ElementType, exportRagFiles(), ExportRagFilesOptions, exportToLlmJson() (+25 more)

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

### Community 33 - "UF-DESKTOP-04: Creacion Manual de Diagramas, Elementos y Niveles C4"
Cohesion: 0.18
Nodes (12): ElementInspector(), ImpactControls(), 1. Contexto, Ventana y Precondiciones, 2. Diagrama del Flujo de Interaccion y FSM (Mermaid), 3. Entradas de Usuario y Salidas Visuales, 4. Matriz de Estados de Interfaz y Casos Borde, 5. Invariantes de UI / Contratos (`ocl-ui`), 6. Accesibilidad Nativa y Geometria (+4 more)

### Community 34 - "ElementInspector.tsx"
Cohesion: 0.33
Nodes (8): ELEMENT_TYPES, ElementInspectorProps, SENSITIVITY_LEVELS, ImpactBanner(), ImpactBannerProps, ImpactControlsProps, ImpactState, DependencyDirection

### Community 35 - "desktop-hybrid-editor.spec.tsx"
Cohesion: 0.22
Nodes (6): EditorAction, editorReducer(), EditorState, EditorUIState, INITIAL_EDITOR_STATE, createEditableModel()

### Community 36 - "CodeSidePanel.tsx"
Cohesion: 0.38
Nodes (6): CodeSidePanel(), CodeSidePanelProps, mapMonacoTheme(), MonacoEditorProps, ResolvedTheme, @monaco-editor/react

### Community 37 - "desktop/package.json"
Cohesion: 0.05
Nodes (42): dependencies, @c4atlas/core, @c4atlas/export, @c4atlas/index, @c4atlas/mcp, elkjs, js-yaml, lucide-react (+34 more)

### Community 38 - "ref_react"
Cohesion: 0.24
Nodes (7): DynamicFlowPlayer(), DynamicFlowPlayerProps, ActiveFilters, FilterBar(), FilterBarProps, DynamicSequenceDTO, lucide-react

### Community 39 - "core/src/index.ts"
Cohesion: 0.06
Nodes (77): CascadeRemovalPreview, 1. Contexto, Actores y Precondiciones, 2. Diagrama del Proceso de Negocio (Mermaid), 3. Contrato de Entrada y Salida (Agnostico de UI), 4. Reglas de Negocio Asociadas, 5. Efectos Secundarios Locales, 6. Flujos Alternativos y Excepciones de Dominio, Historial de Revisiones (Ultimos Cambios) (+69 more)

### Community 40 - "ExportAndPrivacyDialog.tsx"
Cohesion: 0.47
Nodes (5): ALL_FORMATS, ExportAndPrivacyDialog(), ExportAndPrivacyDialogProps, DesktopExportFormat, McpStatusDTO

### Community 41 - "compilerOptions"
Cohesion: 0.22
Nodes (8): compilerOptions, module, moduleResolution, outDir, rootDir, extends, include, ../../tsconfig.base.json

### Community 45 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, jsx, lib, module, moduleResolution, noEmit, extends, include (+1 more)

### Community 47 - "App.tsx"
Cohesion: 0.21
Nodes (16): App(), collectCascadePreview(), EMPTY_FILTERS, localFallbackFilter(), nextUniqueId(), resolveEffectiveTheme(), serializeForEditor(), slugifyLocal() (+8 more)

### Community 49 - "tsconfig.main.json"
Cohesion: 0.29
Nodes (6): compilerOptions, outDir, rootDir, extends, include, ../../tsconfig.base.json

### Community 56 - "Reglas Operativas del Proyecto — C4Atlas"
Cohesion: 0.50
Nodes (3): 1. Sincronizacion Obligatoria de Documentacion Tecnica en cada `/plan`, 2. Definicion de Hecho (DoD) por Requerimiento (`REQ-DESK-*`), Reglas Operativas del Proyecto — C4Atlas

## Knowledge Gaps
- **75 isolated node(s):** `@c4atlas/core`, `@c4atlas/export`, `@c4atlas/index`, `@c4atlas/mcp`, `../../tsconfig.base.json` (+70 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 343 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `index/src/index.ts` to `export/src/index.ts`, `desktop-flows-impact.spec.tsx`, `desktop-hybrid-editor.spec.tsx`, `Root Package Configuration`, `core/src/index.ts`, `rag-exporter.ts`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `C4Model` (e.g. with `1. Contexto, Actores y Precondiciones` and `Inputs Requeridos:`) actually correct?**
  _`C4Model` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `@c4atlas/core`, `@c4atlas/export`, `@c4atlas/index` to the rest of the system?**
  _75 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `export/src/index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08013937282229965 - nodes in this community are weakly interconnected._
- **Why does `C4Model` connect `core/src/index.ts` to `export/src/index.ts`, `index/src/index.ts`, `desktop-hybrid-editor.spec.tsx`, `rag-exporter.ts`, `App.tsx`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **Should `index/src/index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05445665445665446 - nodes in this community are weakly interconnected._
- **Why does `commander` connect `rag-exporter.ts` to `CLI Package Manifest`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._