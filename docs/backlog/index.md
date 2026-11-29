# Indice del Backlog Desktop y Ciclo de Versiones — c4atlas

> **Instruccion para el Agente de IA:**
> Consulta este tablero antes de iniciar cualquier trabajo nuevo en el monolito modular desktop.
> - Busca en [`pending.md`](./pending.md) la tarea de mayor prioridad (`P1`) del milestone en curso.
> - Para cambios `MAJOR` o `MINOR`, verifica la frontera dual funcional (`UF-*` / `UC-*`) según `scope` y las referencias técnicas antes de editar código.
> - Para fixes `PATCH` (*Fast-Track*), sigue el protocolo `/diagnose` y verifica el test de regresión en [`pending.md`](./pending.md).
> - Nunca implementes deuda de [`audit-proposals.md`](./audit-proposals.md) directamente sin promoverla antes a [`pending.md`](./pending.md).

---

## Estado Operativo del Proyecto

- **Version Actual:** `v1.0.0`
- **Milestone Activo:** `v1.1.0`
- **Esquema de Versionamiento Activo:** `SemVer 2.0.0` (ver [`versioning-strategy.md`](./versioning-strategy.md))

---

## Accesos Rapidos

| Documento | Descripcion |
| :--- | :--- |
| [pending.md](./pending.md) | **Requerimientos Pendientes:** Lista priorizada de tareas `REQ-DESK-*` delimitadas por módulos, artefactos y criterios de aceptación. |
| [audit-proposals.md](./audit-proposals.md) | **Auditoria y Mejoras (Solo Lectura):** Buzón de deuda técnica, fugas de frontera modular, *doc drift* y hallazgos Brownfield. |
| [changelog.md](./changelog.md) | **Historial de Releases:** Registro cronológico e inmutable de requerimientos resueltos por versión. |
| [versioning-strategy.md](./versioning-strategy.md) | **Gobernanza:** Protocolo de Dos Velocidades (`MAJOR`/`MINOR` vs. `PATCH` Fast-Track) y sincronización de manifiesto. |

---

## Resumen del Milestone Activo (`v1.1.0`)

<!-- SYNC:BACKLOG_TABLE:START -->
| ID Requerimiento | Titulo | Impacto | Prioridad | Estado | Ref. Funcional | Ref. Tecnica |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [`REQ-DESK-CORE-001`](pending.md#req-desk-core-001-inicializacion-de-monorepo-y-esquema-c4-base) | Inicializacion de Monorepo y Esquema C4 Base | `MINOR` | `P1` | Pendiente | `docs/functional/user-flows/UF-DESKTOP-01-edicion-hibrida.md`, `docs/functional/use-cases/UC-CORE-01-modelo-c4-y-validacion.md` | `docs/technical/tech-stack.md`, `docs/technical/modular-architecture.md`, `docs/technical/local-persistence.md` |
| [`REQ-DESK-CORE-002`](pending.md#req-desk-core-002-validacion-de-integridad-c4-y-vistas-dinamicas) | Validacion de Integridad C4 y Vistas Dinamicas | `MINOR` | `P1` | Pendiente | `docs/functional/use-cases/UC-CORE-01-modelo-c4-y-validacion.md`, `docs/functional/use-cases/UC-CORE-02-vistas-dinamicas.md` | `docs/technical/modular-architecture.md`, `docs/technical/local-persistence.md` |
| [`REQ-DESK-INDEX-001`](pending.md#req-desk-index-001-indexacion-embebida-en-ladybugdb-y-consultas-cypher) | Indexacion Embebida en LadybugDB y Consultas Cypher | `MINOR` | `P1` | Pendiente | `docs/functional/use-cases/UC-INDEX-01-indexacion-ladybugdb.md`, `docs/functional/use-cases/UC-INDEX-02-consultas-grafo-e-impacto.md` | `docs/technical/tech-stack.md`, `docs/technical/local-persistence.md` |
| [`REQ-DESK-CLI-001`](pending.md#req-desk-cli-001-cli-base-para-validacion-en-terminal-y-cicd) | CLI Base para Validacion en Terminal y CI/CD | `MINOR` | `P1` | Pendiente | `docs/functional/use-cases/UC-CORE-01-modelo-c4-y-validacion.md`, `docs/functional/use-cases/UC-EXPORT-01-motor-exportacion.md` | `docs/technical/tech-stack.md`, `docs/technical/modular-architecture.md` |
| [`REQ-DESK-EXPORT-001`](pending.md#req-desk-export-001-motor-de-exportacion-headless-svg-png-y-mermaid-c4) | Motor de Exportacion Headless (SVG, PNG y Mermaid C4) | `MINOR` | `P1` | Pendiente | `docs/functional/use-cases/UC-EXPORT-01-motor-exportacion.md` | `docs/technical/modular-architecture.md`, `docs/technical/tech-stack.md` |
| [`REQ-DESK-MCP-001`](pending.md#req-desk-mcp-001-politicas-de-privacidad-redaccion-y-exportacion-rag) | Politicas de Privacidad, Redaccion y Exportacion RAG | `MINOR` | `P1` | Pendiente | `docs/functional/use-cases/UC-MCP-01-integracion-mcp-y-rag.md` | `docs/technical/tech-stack.md`, `docs/technical/modular-architecture.md` |
| [`REQ-DESK-MCP-002`](pending.md#req-desk-mcp-002-servidor-mcp-local-de-solo-lectura-sobre-ladybugdb) | Servidor MCP Local de Solo Lectura sobre LadybugDB | `MINOR` | `P1` | Pendiente | `docs/functional/use-cases/UC-MCP-01-integracion-mcp-y-rag.md`, `docs/functional/use-cases/UC-INDEX-02-consultas-grafo-e-impacto.md` | `docs/technical/tech-stack.md`, `docs/technical/modular-architecture.md` |
| [`REQ-DESK-DESKTOP-001`](pending.md#req-desk-desktop-001-shell-electron-ipc-seguro-y-sistema-de-temas-c4) | Shell Electron, IPC Seguro y Sistema de Temas C4 | `MINOR` | `P1` | Pendiente | `docs/functional/user-flows/UF-DESKTOP-01-edicion-hibrida.md` | `docs/technical/windowing-and-os-contracts.md`, `docs/design/tokens-and-themes.md` |
| [`REQ-DESK-DESKTOP-002`](pending.md#req-desk-desktop-002-visor-interactivo-c4-react-flow-elkjs-drill-down-y-filtros) | Visor Interactivo C4 (React Flow + ELK.js, Drill-down y Filtros) | `MINOR` | `P1` | Pendiente | `docs/functional/user-flows/UF-DESKTOP-02-exploracion-interactiva.md`, `docs/functional/use-cases/UC-INDEX-02-consultas-grafo-e-impacto.md` | `docs/technical/tech-stack.md`, `docs/design/tokens-and-themes.md` |
| [`REQ-DESK-DESKTOP-003`](pending.md#req-desk-desktop-003-reproductor-de-flujos-dinamicos-y-analisis-visual-de-impacto) | Reproductor de Flujos Dinamicos y Analisis Visual de Impacto | `MINOR` | `P2` | Pendiente | `docs/functional/user-flows/UF-DESKTOP-02-exploracion-interactiva.md`, `docs/functional/use-cases/UC-CORE-02-vistas-dinamicas.md`, `docs/functional/use-cases/UC-INDEX-02-consultas-grafo-e-impacto.md` | `docs/technical/modular-architecture.md` |
| [`REQ-DESK-DESKTOP-004`](pending.md#req-desk-desktop-004-edicion-hibrida-bidireccional-lienzo-panel-monaco-jsonyaml) | Edicion Hibrida Bidireccional (Lienzo + Panel Monaco JSON/YAML) | `MINOR` | `P1` | Pendiente | `docs/functional/user-flows/UF-DESKTOP-01-edicion-hibrida.md`, `docs/functional/use-cases/UC-CORE-01-modelo-c4-y-validacion.md`, `docs/functional/use-cases/UC-INDEX-01-indexacion-ladybugdb.md` | `docs/technical/windowing-and-os-contracts.md`, `docs/technical/local-persistence.md` |
| [`REQ-DESK-DESKTOP-005`](pending.md#req-desk-desktop-005-dialogo-ui-de-exportacion-privacidad-y-control-mcp) | Dialogo UI de Exportacion, Privacidad y Control MCP | `MINOR` | `P2` | Pendiente | `docs/functional/user-flows/UF-DESKTOP-03-exportacion-y-privacidad-ui.md`, `docs/functional/use-cases/UC-EXPORT-01-motor-exportacion.md`, `docs/functional/use-cases/UC-MCP-01-integracion-mcp-y-rag.md` | `docs/technical/windowing-and-os-contracts.md` |
| [`REQ-DESK-EXPORT-002`](pending.md#req-desk-export-002-compilador-a-sitio-web-estatico-interactivo-pages) | Compilador a Sitio Web Estatico Interactivo (Pages) | `MINOR` | `P2` | Pendiente | `docs/functional/user-flows/UF-DESKTOP-03-exportacion-y-privacidad-ui.md`, `docs/functional/use-cases/UC-EXPORT-01-motor-exportacion.md` | `docs/technical/tech-stack.md` |
| [`REQ-DESK-RELEASE-001`](pending.md#req-desk-release-001-empaquetado-nativo-multi-so-firma-y-auto-updater) | Empaquetado Nativo Multi-SO, Firma y Auto-Updater | `MINOR` | `P2` | Pendiente | `N/A` | `docs/technical/packaging-and-release.md` |
<!-- SYNC:BACKLOG_TABLE:END -->
