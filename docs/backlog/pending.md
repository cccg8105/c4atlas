# Backlog de Requerimientos Pendientes — c4atlas

> **Instruccion para el Agente de IA:**
> Los requerimientos están organizados por milestones de versión y ordenados por prioridad (`P1` Alta, `P2` Media, `P3` Baja).
> 1. Modifica **unicamente** los módulos y archivos declarados en **Fronteras y Artefactos** (`[NEW]`, `[MODIFY]`, `[DELETE]`).
> 2. Respeta las restricciones de frontera (`UF-*` -> `UC-*` unidireccional, sin SQL en UI ni lógica UI en dominio) y verifica todos los criterios de aceptación (`[x]`) con `Vitest / Jest` y `Playwright (Electron)`.
> 3. Para bugs o ajustes internos sin cambio de contrato (`PATCH`), utiliza el carril compacto *Fast-Track* con `N/A (PATCH / Fast-Track)` en `Flujos UX` y `Casos de Uso`.
> 4. Formato estricto de cada entrada (parseado por `desktop-spec check` / `dspec check`):

```markdown
### [REQ-DESK-DOMINIO-001] Titulo
- **Prioridad:** P1 | P2 | P3
- **Tipo:** Feature (MAJOR|MINOR) | Hotfix / Fix (PATCH - Fast-Track)
- **Alcance (Scope):** ui-only | domain-only | full-module | packaging-infra
- **Versión Objetivo:** `v...`
- **Flujos UX (`UF-*`):** `ruta` (o `N/A`)
- **Casos de Uso (`UC-*`):** `ruta` (o `N/A`)
- **Referencias Técnicas:** `ruta1`, `ruta2`
#### Fronteras y Artefactos:
- **Módulos Afectados:** `core`
- **Artefactos a Modificar / Crear:**
  - `ruta/archivo` [NEW|MODIFY|DELETE]
- **Restricciones:**
#### Criterios de Aceptación:
- [ ] ...
```

---

## Milestone v1.1.0

### [REQ-DESK-CORE-001] Inicializacion de Monorepo y Esquema C4 Base
- **Prioridad:** P1
- **Tipo:** Feature (MINOR)
- **Alcance (Scope):** full-module
- **Versión Objetivo:** `v1.1.0`
- **Flujos UX (`UF-*`):** `docs/functional/user-flows/UF-DESKTOP-01-edicion-hibrida.md`
- **Casos de Uso (`UC-*`):** `docs/functional/use-cases/UC-CORE-01-modelo-c4-y-validacion.md`
- **Referencias Técnicas:** `docs/technical/tech-stack.md`, `docs/technical/modular-architecture.md`, `docs/technical/local-persistence.md`
#### Fronteras y Artefactos:
- **Módulos Afectados:** `core`, `index`, `export`, `mcp`, `desktop`, `cli`
- **Artefactos a Modificar / Crear:**
  - `pnpm-workspace.yaml` [NEW]
  - `packages/core/src/schema.ts` [NEW]
  - `packages/core/src/index.ts` [NEW]
  - `tests/core-schema.spec.ts` [NEW]
- **Restricciones:** Respetar aislamiento estricto de fachadas entre modulos `MOD-*` y serializacion determinista JSON/YAML.
#### Criterios de Aceptación:
- [x] Esquema Zod C4 validado con pruebas unitarias en Vitest para elementos, relaciones y niveles de sensibilidad.
- [x] `dspec check` y `dspec check --security` finalizan sin errores.

### [REQ-DESK-CORE-002] Validacion de Integridad C4 y Vistas Dinamicas
- **Prioridad:** P1
- **Tipo:** Feature (MINOR)
- **Alcance (Scope):** domain-only
- **Versión Objetivo:** `v1.1.0`
- **Flujos UX (`UF-*`):** `N/A`
- **Casos de Uso (`UC-*`):** `docs/functional/use-cases/UC-CORE-01-modelo-c4-y-validacion.md`, `docs/functional/use-cases/UC-CORE-02-vistas-dinamicas.md`
- **Referencias Técnicas:** `docs/technical/modular-architecture.md`, `docs/technical/local-persistence.md`
#### Fronteras y Artefactos:
- **Módulos Afectados:** `core`
- **Artefactos a Modificar / Crear:**
  - `packages/core/src/validator.ts` [NEW]
  - `packages/core/src/dynamic-views.ts` [NEW]
  - `packages/core/src/persistence.ts` [NEW]
  - `tests/core-validator.spec.ts` [NEW]
- **Restricciones:** Sin dependencias a Electron/React; escritura atomica (temp + rename) y orden determinista de claves.
#### Criterios de Aceptación:
- [x] Detecta relaciones hacia IDs inexistentes y jerarquias C4 invalidas (`[BR-01]`).
- [x] Resuelve vistas dinamicas ordenadas (`UC-CORE-002`) y pasa pruebas unitarias en Vitest.

### [REQ-DESK-INDEX-001] Indexacion Embebida en LadybugDB y Consultas Cypher
- **Prioridad:** P1
- **Tipo:** Feature (MINOR)
- **Alcance (Scope):** domain-only
- **Versión Objetivo:** `v1.1.0`
- **Flujos UX (`UF-*`):** `N/A`
- **Casos de Uso (`UC-*`):** `docs/functional/use-cases/UC-INDEX-01-indexacion-ladybugdb.md`, `docs/functional/use-cases/UC-INDEX-02-consultas-grafo-e-impacto.md`
- **Referencias Técnicas:** `docs/technical/tech-stack.md`, `docs/technical/local-persistence.md`
#### Fronteras y Artefactos:
- **Módulos Afectados:** `index`
- **Artefactos a Modificar / Crear:**
  - `packages/index/src/ladybug-sync.ts` [NEW]
  - `packages/index/src/cypher-queries.ts` [NEW]
  - `packages/index/src/index.ts` [NEW]
  - `tests/index-ladybug.spec.ts` [NEW]
- **Restricciones:** El indice LadybugDB es derivado y reconstruible desde JSON/YAML; consultas Cypher parametrizadas y acotadas (`maxDepth <= 10`).
#### Criterios de Aceptación:
- [x] Sincroniza nodos y relaciones de modelos medianos en menos de 1 segundo.
- [x] Ejecuta consultas de impacto entrante/saliente y filtros por etiquetas/tecnologia.

### [REQ-DESK-CLI-001] CLI Base para Validacion en Terminal y CI/CD
- **Prioridad:** P1
- **Tipo:** Feature (MINOR)
- **Alcance (Scope):** domain-only
- **Versión Objetivo:** `v1.1.0`
- **Flujos UX (`UF-*`):** `N/A`
- **Casos de Uso (`UC-*`):** `docs/functional/use-cases/UC-CORE-01-modelo-c4-y-validacion.md`, `docs/functional/use-cases/UC-EXPORT-01-motor-exportacion.md`
- **Referencias Técnicas:** `docs/technical/tech-stack.md`, `docs/technical/modular-architecture.md`
#### Fronteras y Artefactos:
- **Módulos Afectados:** `cli`, `core`, `index`
- **Artefactos a Modificar / Crear:**
  - `apps/cli/src/index.ts` [NEW]
  - `apps/cli/src/commands/validate.ts` [NEW]
  - `tests/cli-validate.spec.ts` [NEW]
- **Restricciones:** Ejecucion 100% headless; retorna codigo `0` en exito y distinto de `0` ante errores.
#### Criterios de Aceptación:
- [ ] `c4atlas validate` valida el modelo en disco y reporta errores con ubicacion clara.

---

## Milestone v1.2.0

### [REQ-DESK-EXPORT-001] Motor de Exportacion Headless (SVG, PNG y Mermaid C4)
- **Prioridad:** P1
- **Tipo:** Feature (MINOR)
- **Alcance (Scope):** domain-only
- **Versión Objetivo:** `v1.2.0`
- **Flujos UX (`UF-*`):** `N/A`
- **Casos de Uso (`UC-*`):** `docs/functional/use-cases/UC-EXPORT-01-motor-exportacion.md`
- **Referencias Técnicas:** `docs/technical/modular-architecture.md`, `docs/technical/tech-stack.md`
#### Fronteras y Artefactos:
- **Módulos Afectados:** `export`, `cli`
- **Artefactos a Modificar / Crear:**
  - `packages/export/src/svg-exporter.ts` [NEW]
  - `packages/export/src/mermaid-exporter.ts` [NEW]
  - `packages/export/src/png-exporter.ts` [NEW]
  - `apps/cli/src/commands/export.ts` [NEW]
  - `tests/export-headless.spec.ts` [NEW]
- **Restricciones:** Sin dependencia de servidor grafico X11/Wayland para `svg` y `mermaid`; validacion anti Path Traversal en `outputDir`.
#### Criterios de Aceptación:
- [ ] `c4atlas export --format svg,mermaid,png` genera artefactos validos y deterministas.

### [REQ-DESK-MCP-001] Politicas de Privacidad, Redaccion y Exportacion RAG
- **Prioridad:** P1
- **Tipo:** Feature (MINOR)
- **Alcance (Scope):** domain-only
- **Versión Objetivo:** `v1.2.0`
- **Flujos UX (`UF-*`):** `N/A`
- **Casos de Uso (`UC-*`):** `docs/functional/use-cases/UC-MCP-01-integracion-mcp-y-rag.md`
- **Referencias Técnicas:** `docs/technical/tech-stack.md`, `docs/technical/modular-architecture.md`
#### Fronteras y Artefactos:
- **Módulos Afectados:** `mcp`, `export`, `cli`
- **Artefactos a Modificar / Crear:**
  - `packages/mcp/src/redaction.ts` [NEW]
  - `packages/mcp/src/rag-exporter.ts` [NEW]
  - `tests/mcp-redaction.spec.ts` [NEW]
- **Restricciones:** Omitir o enmascarar todo elemento o atributo `restricted` antes de serializar salidas `llm-md` / `llm-json`.
#### Criterios de Aceptación:
- [ ] Pruebas automatizadas confirman cero fugas de campos `restricted` en exportaciones RAG.

### [REQ-DESK-MCP-002] Servidor MCP Local de Solo Lectura sobre LadybugDB
- **Prioridad:** P1
- **Tipo:** Feature (MINOR)
- **Alcance (Scope):** domain-only
- **Versión Objetivo:** `v1.2.0`
- **Flujos UX (`UF-*`):** `N/A`
- **Casos de Uso (`UC-*`):** `docs/functional/use-cases/UC-MCP-01-integracion-mcp-y-rag.md`, `docs/functional/use-cases/UC-INDEX-02-consultas-grafo-e-impacto.md`
- **Referencias Técnicas:** `docs/technical/tech-stack.md`, `docs/technical/modular-architecture.md`
#### Fronteras y Artefactos:
- **Módulos Afectados:** `mcp`, `index`, `cli`
- **Artefactos a Modificar / Crear:**
  - `packages/mcp/src/server.ts` [NEW]
  - `packages/mcp/src/tools.ts` [NEW]
  - `apps/cli/src/commands/mcp.ts` [NEW]
  - `tests/mcp-server.spec.ts` [NEW]
- **Restricciones:** Modo estrictamente solo lectura (`[BR-01]`); transporte `stdio` local sin envio de datos a terceros.
#### Criterios de Aceptación:
- [ ] Expone `get_system_overview`, `list_containers`, `get_dependencies` y `search_elements` con redaccion aplicada.

---

## Milestone v1.3.0

### [REQ-DESK-DESKTOP-001] Shell Electron, IPC Seguro y Sistema de Temas C4
- **Prioridad:** P1
- **Tipo:** Feature (MINOR)
- **Alcance (Scope):** ui-only
- **Versión Objetivo:** `v1.3.0`
- **Flujos UX (`UF-*`):** `docs/functional/user-flows/UF-DESKTOP-01-edicion-hibrida.md`
- **Casos de Uso (`UC-*`):** `N/A`
- **Referencias Técnicas:** `docs/technical/windowing-and-os-contracts.md`, `docs/design/tokens-and-themes.md`
#### Fronteras y Artefactos:
- **Módulos Afectados:** `desktop`
- **Artefactos a Modificar / Crear:**
  - `apps/desktop/src/main/index.ts` [NEW]
  - `apps/desktop/src/preload/index.ts` [NEW]
  - `apps/desktop/src/renderer/theme/tokens.css` [NEW]
  - `tests/desktop-shell.spec.ts` [NEW]
- **Restricciones:** `contextIsolation: true`, `nodeIntegration: false`, Single-Instance Lock activo y cero colores hexadecimales hardcodeados en UI.
#### Criterios de Aceptación:
- [ ] Ventana `WIN-MAIN-001` abre repositorios locales via dialogo nativo y soporta temas `light`, `dark` y `high-contrast`.

### [REQ-DESK-DESKTOP-002] Visor Interactivo C4 (React Flow + ELK.js, Drill-down y Filtros)
- **Prioridad:** P1
- **Tipo:** Feature (MINOR)
- **Alcance (Scope):** full-module
- **Versión Objetivo:** `v1.3.0`
- **Flujos UX (`UF-*`):** `docs/functional/user-flows/UF-DESKTOP-02-exploracion-interactiva.md`
- **Casos de Uso (`UC-*`):** `docs/functional/use-cases/UC-INDEX-02-consultas-grafo-e-impacto.md`
- **Referencias Técnicas:** `docs/technical/tech-stack.md`, `docs/design/tokens-and-themes.md`
#### Fronteras y Artefactos:
- **Módulos Afectados:** `desktop`, `index`
- **Artefactos a Modificar / Crear:**
  - `apps/desktop/src/renderer/components/C4Canvas.tsx` [NEW]
  - `apps/desktop/src/renderer/components/BreadcrumbNav.tsx` [NEW]
  - `apps/desktop/src/renderer/components/FilterBar.tsx` [NEW]
  - `tests/desktop-viewer.spec.ts` [NEW]
- **Restricciones:** Calculo de layout ELK.js y consultas fuera del hilo UI bloqueante (`NoMainThreadBlock`).
#### Criterios de Aceptación:
- [ ] Permite navegar Contexto -> Contenedor -> Componente con doble clic y filtrar por etiqueta/tecnologia/equipo.

### [REQ-DESK-DESKTOP-003] Reproductor de Flujos Dinamicos y Analisis Visual de Impacto
- **Prioridad:** P2
- **Tipo:** Feature (MINOR)
- **Alcance (Scope):** full-module
- **Versión Objetivo:** `v1.3.0`
- **Flujos UX (`UF-*`):** `docs/functional/user-flows/UF-DESKTOP-02-exploracion-interactiva.md`
- **Casos de Uso (`UC-*`):** `docs/functional/use-cases/UC-CORE-02-vistas-dinamicas.md`, `docs/functional/use-cases/UC-INDEX-02-consultas-grafo-e-impacto.md`
- **Referencias Técnicas:** `docs/technical/modular-architecture.md`
#### Fronteras y Artefactos:
- **Módulos Afectados:** `desktop`, `core`, `index`
- **Artefactos a Modificar / Crear:**
  - `apps/desktop/src/renderer/components/DynamicFlowPlayer.tsx` [NEW]
  - `apps/desktop/src/renderer/components/ImpactOverlay.tsx` [NEW]
  - `tests/desktop-flows-impact.spec.ts` [NEW]
- **Restricciones:** Atajos de teclado accesibles (flechas y `Escape`).
#### Criterios de Aceptación:
- [ ] Reproduce pasos numerados secuencialmente y resalta dependencias entrantes/salientes sobre el grafo.

---

## Milestone v1.4.0

### [REQ-DESK-DESKTOP-004] Edicion Hibrida Bidireccional (Lienzo + Panel Monaco JSON/YAML)
- **Prioridad:** P1
- **Tipo:** Feature (MINOR)
- **Alcance (Scope):** full-module
- **Versión Objetivo:** `v1.4.0`
- **Flujos UX (`UF-*`):** `docs/functional/user-flows/UF-DESKTOP-01-edicion-hibrida.md`
- **Casos de Uso (`UC-*`):** `docs/functional/use-cases/UC-CORE-01-modelo-c4-y-validacion.md`, `docs/functional/use-cases/UC-INDEX-01-indexacion-ladybugdb.md`
- **Referencias Técnicas:** `docs/technical/windowing-and-os-contracts.md`, `docs/technical/local-persistence.md`
#### Fronteras y Artefactos:
- **Módulos Afectados:** `desktop`, `core`, `index`
- **Artefactos a Modificar / Crear:**
  - `apps/desktop/src/renderer/components/CodeSidePanel.tsx` [NEW]
  - `apps/desktop/src/renderer/components/ElementInspector.tsx` [NEW]
  - `apps/desktop/src/renderer/state/editor-fsm.ts` [NEW]
  - `tests/desktop-hybrid-editor.spec.ts` [NEW]
- **Restricciones:** Cumplir invariantes `NoDoubleSubmit`, `PreserveDraftOnError` y `GuardUnsavedChangesOnClose`.
#### Criterios de Aceptación:
- [ ] Cambios en lienzo y en Monaco se sincronizan en tiempo real; `Ctrl+S`/`Cmd+S` guarda JSON/YAML determinista y actualiza LadybugDB.

### [REQ-DESK-DESKTOP-005] Dialogo UI de Exportacion, Privacidad y Control MCP
- **Prioridad:** P2
- **Tipo:** Feature (MINOR)
- **Alcance (Scope):** full-module
- **Versión Objetivo:** `v1.4.0`
- **Flujos UX (`UF-*`):** `docs/functional/user-flows/UF-DESKTOP-03-exportacion-y-privacidad-ui.md`
- **Casos de Uso (`UC-*`):** `docs/functional/use-cases/UC-EXPORT-01-motor-exportacion.md`, `docs/functional/use-cases/UC-MCP-01-integracion-mcp-y-rag.md`
- **Referencias Técnicas:** `docs/technical/windowing-and-os-contracts.md`
#### Fronteras y Artefactos:
- **Módulos Afectados:** `desktop`, `export`, `mcp`
- **Artefactos a Modificar / Crear:**
  - `apps/desktop/src/renderer/components/ExportAndPrivacyDialog.tsx` [NEW]
  - `tests/desktop-export-mcp-ui.spec.ts` [NEW]
- **Restricciones:** Validacion de rutas locales via dialogo nativo del SO.
#### Criterios de Aceptación:
- [ ] Permite exportar formatos visuales/RAG, configurar exclusion `restricted` y activar/detener el servidor MCP local desde UI.

---

## Milestone v1.5.0

### [REQ-DESK-EXPORT-002] Compilador a Sitio Web Estatico Interactivo (Pages)
- **Prioridad:** P2
- **Tipo:** Feature (MINOR)
- **Alcance (Scope):** domain-only
- **Versión Objetivo:** `v1.5.0`
- **Flujos UX (`UF-*`):** `docs/functional/user-flows/UF-DESKTOP-03-exportacion-y-privacidad-ui.md`
- **Casos de Uso (`UC-*`):** `docs/functional/use-cases/UC-EXPORT-01-motor-exportacion.md`
- **Referencias Técnicas:** `docs/technical/tech-stack.md`
#### Fronteras y Artefactos:
- **Módulos Afectados:** `export`, `cli`
- **Artefactos a Modificar / Crear:**
  - `packages/export/src/static-web-exporter.ts` [NEW]
  - `tests/export-static-web.spec.ts` [NEW]
- **Restricciones:** Bundle `HTML + JS + CSS` 100% autocontenido apto para GitHub Pages / GitLab Pages sin backend.
#### Criterios de Aceptación:
- [ ] El sitio estatico generado permite drill-down, filtros y flujos dinamicos en navegador sin servidor.

### [REQ-DESK-RELEASE-001] Empaquetado Nativo Multi-SO, Firma y Auto-Updater
- **Prioridad:** P2
- **Tipo:** Feature (MINOR)
- **Alcance (Scope):** packaging-infra
- **Versión Objetivo:** `v1.5.0`
- **Flujos UX (`UF-*`):** `N/A`
- **Casos de Uso (`UC-*`):** `N/A`
- **Referencias Técnicas:** `docs/technical/packaging-and-release.md`
#### Fronteras y Artefactos:
- **Módulos Afectados:** `desktop`, `cli`
- **Artefactos a Modificar / Crear:**
  - `.github/workflows/release-multi-os.yml` [NEW]
  - `apps/desktop/electron-builder.yml` [NEW]
- **Restricciones:** Secretos de firma unicamente via `github_secret`; verificacion SHA-256 obligatoria.
#### Criterios de Aceptación:
- [ ] Pipeline genera instaladores para `windows-latest`, `macos-latest` y `ubuntu-latest` con checksums SHA-256.
