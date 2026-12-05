# Historial de Requerimientos y Releases (Changelog) — c4atlas

> Este documento contiene el registro inmutable de requerimientos `REQ-DESK-*` completados y liberados en cada versión del proyecto.
> Se actualiza automáticamente mediante `desktop-spec resolve <REQ-ID> [--bump]` (o `dspec resolve <REQ-ID> [--bump]`).

---

## Release v1.0.0 - Linea Base de Especificaciones
*Fecha de inicializacion: 2026-11-28*

- **`[INIT]` Adopción de `desktop-spec` v0.1.0**
  - Configuración inicial de contratos funcionales duales (`UF-*` / `UC-*`), sistema de diseño nativo, pilares técnicos del monolito modular (`Electron (Node.js + Chromium)`) y gobernanza de backlog (`SemVer 2.0.0`).

---

## Release v1.1.0 (Actualizado: 2026-11-29)

### [REQ-DESK-CLI-001] CLI Base para Validacion en Terminal y CI/CD
- **Fecha de Resolución:** `2026-11-29`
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
- [x] `c4atlas validate` valida el modelo en disco y reporta errores con ubicacion clara.


### [REQ-DESK-INDEX-001] Indexacion Embebida en LadybugDB y Consultas Cypher
- **Fecha de Resolución:** `2026-11-29`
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


### [REQ-DESK-CORE-002] Validacion de Integridad C4 y Vistas Dinamicas
- **Fecha de Resolución:** `2026-11-29`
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


### [REQ-DESK-CORE-001] Inicializacion de Monorepo y Esquema C4 Base
- **Fecha de Resolución:** `2026-11-29`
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

---

## Release v1.2.0 (Actualizado: 2026-11-29)

### [REQ-DESK-MCP-002] Servidor MCP Local de Solo Lectura sobre LadybugDB
- **Fecha de Resolución:** `2026-11-29`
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
  - `packages/mcp/src/index.ts` [MODIFY]
  - `apps/cli/src/commands/mcp.ts` [NEW]
  - `apps/cli/src/index.ts` [MODIFY]
  - `tests/mcp-server.spec.ts` [NEW]
- **Restricciones:** Modo estrictamente solo lectura (`[BR-01]`); transporte `stdio` local sin envio de datos a terceros.
#### Criterios de Aceptación:
- [x] Expone `get_system_overview`, `list_containers`, `get_dependencies` y `search_elements` con redaccion aplicada.


### [REQ-DESK-MCP-001] Politicas de Privacidad, Redaccion y Exportacion RAG
- **Fecha de Resolución:** `2026-11-29`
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
  - `packages/mcp/src/index.ts` [NEW]
  - `apps/cli/src/commands/export.ts` [MODIFY]
  - `apps/cli/src/index.ts` [MODIFY]
  - `tests/mcp-redaction.spec.ts` [NEW]
- **Restricciones:** Omitir o enmascarar todo elemento o atributo `restricted` antes de serializar salidas `llm-md` / `llm-json`.
#### Criterios de Aceptación:
- [x] Pruebas automatizadas confirman cero fugas de campos `restricted` en exportaciones RAG.


### [REQ-DESK-EXPORT-001] Motor de Exportacion Headless (SVG, PNG y Mermaid C4)
- **Fecha de Resolución:** `2026-11-29`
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
  - `packages/export/src/view-filter.ts` [NEW]
  - `packages/export/src/svg-exporter.ts` [NEW]
  - `packages/export/src/mermaid-exporter.ts` [NEW]
  - `packages/export/src/png-exporter.ts` [NEW]
  - `packages/export/src/index.ts` [NEW]
  - `apps/cli/src/commands/export.ts` [NEW]
  - `apps/cli/src/index.ts` [MODIFY]
  - `tests/export-headless.spec.ts` [NEW]
- **Restricciones:** Sin dependencia de servidor grafico X11/Wayland para `svg` y `mermaid`; validacion anti Path Traversal en `outputDir`.
#### Criterios de Aceptación:
- [x] `c4atlas export --format svg,mermaid,png` genera artefactos validos y deterministas.

---

## Release v1.3.0 (Actualizado: 2026-11-29)

### [REQ-DESK-DESKTOP-003] Reproductor de Flujos Dinamicos y Analisis Visual de Impacto
- **Fecha de Resolución:** `2026-11-29`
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
  - `apps/desktop/src/renderer/layout/elk-layout.ts` [MODIFY]
  - `apps/desktop/src/renderer/components/C4Canvas.tsx` [MODIFY]
  - `apps/desktop/src/renderer/App.tsx` [MODIFY]
  - `apps/desktop/src/renderer/theme/tokens.css` [MODIFY]
  - `docs/technical/windowing-and-os-contracts.md` [MODIFY]
  - `tests/desktop-flows-impact.spec.tsx` [NEW]
- **Restricciones:** Atajos de teclado accesibles (flechas y `Escape`).
#### Criterios de Aceptación:
- [x] Reproduce pasos numerados secuencialmente y resalta dependencias entrantes/salientes sobre el grafo.


### [REQ-DESK-DESKTOP-002] Visor Interactivo C4 (React Flow + ELK.js, Drill-down y Filtros)
- **Fecha de Resolución:** `2026-11-29`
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
  - `apps/desktop/src/renderer/layout/elk-layout.ts` [NEW]
  - `apps/desktop/src/renderer/components/C4Canvas.tsx` [NEW]
  - `apps/desktop/src/renderer/components/BreadcrumbNav.tsx` [NEW]
  - `apps/desktop/src/renderer/components/FilterBar.tsx` [NEW]
  - `apps/desktop/src/renderer/App.tsx` [MODIFY]
  - `apps/desktop/src/renderer/main.tsx` [MODIFY]
  - `apps/desktop/src/renderer/theme/tokens.css` [MODIFY]
  - `docs/technical/windowing-and-os-contracts.md` [MODIFY]
  - `tests/desktop-viewer.spec.tsx` [NEW]
- **Restricciones:** Calculo de layout ELK.js y consultas fuera del hilo UI bloqueante (`NoMainThreadBlock`).
#### Criterios de Aceptación:
- [x] Permite navegar Contexto -> Contenedor -> Componente con doble clic y filtrar por etiqueta/tecnologia/equipo.


### [REQ-DESK-DESKTOP-001] Shell Electron, IPC Seguro y Sistema de Temas C4
- **Fecha de Resolución:** `2026-11-29`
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
  - `apps/desktop/vite.config.ts` [NEW]
  - `apps/desktop/src/shared/ipc.ts` [NEW]
  - `apps/desktop/src/main/repo-service.ts` [NEW]
  - `apps/desktop/src/main/index.ts` [NEW]
  - `apps/desktop/src/preload/index.ts` [NEW]
  - `apps/desktop/src/renderer/theme/tokens.css` [NEW]
  - `apps/desktop/src/renderer/App.tsx` [NEW]
  - `apps/desktop/src/renderer/main.tsx` [NEW]
  - `apps/desktop/src/renderer/index.html` [NEW]
  - `tests/desktop-shell.spec.tsx` [NEW]
- **Restricciones:** `contextIsolation: true`, `nodeIntegration: false`, Single-Instance Lock activo y cero colores hexadecimales hardcodeados en UI.
#### Criterios de Aceptación:
- [x] Ventana `WIN-MAIN-001` abre repositorios locales via dialogo nativo y soporta temas `light`, `dark` y `high-contrast`.

---

## Release v1.4.0 (Actualizado: 2026-11-29)

### [REQ-DESK-DESKTOP-005] Dialogo UI de Exportacion, Privacidad y Control MCP
- **Fecha de Resolución:** `2026-11-29`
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
  - `apps/desktop/src/shared/ipc.ts` [MODIFY]
  - `apps/desktop/src/main/repo-service.ts` [MODIFY]
  - `apps/desktop/src/main/index.ts` [MODIFY]
  - `apps/desktop/src/preload/index.ts` [MODIFY]
  - `apps/desktop/src/renderer/components/ExportAndPrivacyDialog.tsx` [NEW]
  - `apps/desktop/src/renderer/App.tsx` [MODIFY]
  - `docs/technical/modular-architecture.md` [MODIFY]
  - `docs/technical/windowing-and-os-contracts.md` [MODIFY]
  - `tests/desktop-export-mcp-ui.spec.tsx` [NEW]
- **Restricciones:** Validacion de rutas locales via dialogo nativo del SO.
#### Criterios de Aceptación:
- [x] Permite exportar formatos visuales/RAG, configurar exclusion `restricted` y activar/detener el servidor MCP local desde UI.


### [REQ-DESK-DESKTOP-004] Edicion Hibrida Bidireccional (Lienzo + Panel Monaco JSON/YAML)
- **Fecha de Resolución:** `2026-11-29`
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
  - `apps/desktop/src/shared/ipc.ts` [MODIFY]
  - `apps/desktop/src/main/repo-service.ts` [MODIFY]
  - `apps/desktop/src/main/index.ts` [MODIFY]
  - `apps/desktop/src/preload/index.ts` [MODIFY]
  - `apps/desktop/src/renderer/components/CodeSidePanel.tsx` [NEW]
  - `apps/desktop/src/renderer/components/ElementInspector.tsx` [NEW]
  - `apps/desktop/src/renderer/state/editor-fsm.ts` [NEW]
  - `apps/desktop/src/renderer/App.tsx` [MODIFY]
  - `apps/desktop/src/renderer/theme/tokens.css` [MODIFY]
  - `docs/technical/windowing-and-os-contracts.md` [MODIFY]
  - `tests/desktop-hybrid-editor.spec.tsx` [NEW]
- **Restricciones:** Cumplir invariantes `NoDoubleSubmit`, `PreserveDraftOnError` y `GuardUnsavedChangesOnClose`.
#### Criterios de Aceptación:
- [x] Cambios en lienzo y en Monaco se sincronizan en tiempo real; `Ctrl+S`/`Cmd+S` guarda JSON/YAML determinista y actualiza LadybugDB.

---

## Release v1.5.0 (Actualizado: 2026-11-29)

### [REQ-DESK-RELEASE-001] Empaquetado Nativo Multi-SO, Firma y Auto-Updater
- **Fecha de Resolución:** `2026-11-29`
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
- [x] Pipeline genera instaladores para `windows-latest`, `macos-latest` y `ubuntu-latest` con checksums SHA-256.


### [REQ-DESK-EXPORT-002] Compilador a Sitio Web Estatico Interactivo (Pages)
- **Fecha de Resolución:** `2026-11-29`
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
- [x] El sitio estatico generado permite drill-down, filtros y flujos dinamicos en navegador sin servidor.

---

## Release v1.6.0 (Actualizado: 2026-11-29)

### [REQ-DESK-DESKTOP-006] Creador Manual de Diagramas, Barra Contextual C4 y Niveles
- **Fecha de Resolución:** `2026-11-29`
- **Prioridad:** P1
- **Tipo:** Feature (MINOR)
- **Alcance (Scope):** full-module
- **Versión Objetivo:** `v1.6.0`
- **Flujos UX (`UF-*`):** `docs/functional/user-flows/UF-DESKTOP-04-creacion-manual-diagramas.md`
- **Casos de Uso (`UC-*`):** `docs/functional/use-cases/UC-CORE-03-creacion-manual-modelo-y-vistas.md`, `docs/functional/use-cases/UC-CORE-01-modelo-c4-y-validacion.md`
- **Referencias Técnicas:** `docs/technical/windowing-and-os-contracts.md`, `docs/technical/modular-architecture.md`
#### Fronteras y Artefactos:
- **Módulos Afectados:** `desktop`, `core`
- **Artefactos a Modificar / Crear:**
  - `apps/desktop/src/shared/ipc.ts` [MODIFY]
  - `apps/desktop/src/main/repo-service.ts` [MODIFY]
  - `apps/desktop/src/main/index.ts` [MODIFY]
  - `apps/desktop/src/preload/index.ts` [MODIFY]
  - `apps/desktop/src/renderer/components/ElementInspector.tsx` [MODIFY]
  - `apps/desktop/src/renderer/App.tsx` [MODIFY]
  - `tests/desktop-manual-builder.spec.tsx` [NEW]
- **Restricciones:** Validacion de rutas locales via dialogo nativo del SO; guardado explicito con `Ctrl+S / Cmd+S` e indicador `IsDirty`; dialogo de confirmacion enumerando hijos afectados antes de eliminar un elemento padre.
#### Criterios de Aceptación:
- [x] Pantalla inicial ofrece **Nuevo Proyecto / Diagrama** que inicializa `c4atlas.yaml` via IPC y abre el lienzo listo para editar.
- [x] Barra contextual habilita botones de creacion de elementos y relaciones acordes al nivel C4 activo, mas boton `+ Nueva Vista` y auto-creacion de vista hija al hacer doble clic en un `SoftwareSystem` o `Container` sin vista asociada.
- [x] `ElementInspector` permite eliminar elementos mostrando confirmacion con el listado de elementos hijos afectados cuando existan, sincronizando `CodeSidePanel` y preservando guardado explicito con `Ctrl+S / Cmd+S`.


### [REQ-DESK-CORE-003] Inicializacion de Proyecto y Mutador Estructural Manual del Modelo C4
- **Fecha de Resolución:** `2026-11-29`
- **Prioridad:** P1
- **Tipo:** Feature (MINOR)
- **Alcance (Scope):** domain-only
- **Versión Objetivo:** `v1.6.0`
- **Flujos UX (`UF-*`):** `N/A`
- **Casos de Uso (`UC-*`):** `docs/functional/use-cases/UC-CORE-03-creacion-manual-modelo-y-vistas.md`
- **Referencias Técnicas:** `docs/technical/modular-architecture.md`, `docs/technical/local-persistence.md`
#### Fronteras y Artefactos:
- **Módulos Afectados:** `core`
- **Artefactos a Modificar / Crear:**
  - `packages/core/src/manual-model.ts` [NEW]
  - `packages/core/src/index.ts` [MODIFY]
  - `tests/core-manual-model.spec.ts` [NEW]
- **Restricciones:** Sin logica UI ni dependencia de Electron; inicializacion segura sin sobrescribir `c4atlas.yaml` existente (`RepositoryAlreadyInitializedError`) y limpieza determinista en cascada de descendientes, vistas hijas y relaciones huerfanas.
#### Criterios de Aceptación:
- [x] `initRepositoryModel` crea un `c4atlas.yaml` base valido con vista `context` inicial y rechaza carpetas ya inicializadas.
- [x] Mutadores puros permiten crear elementos segun jerarquia C4, relaciones, vistas por nivel (`context`, `container`, `component`, `dynamic`, `deployment`) y auto-creacion de vistas hijas (`ensureChildView`).
- [x] `previewElementRemoval` lista los descendientes y vistas afectadas antes de confirmar, y `removeElement` los elimina en cascada junto con relaciones huerfanas.

---

## Release v1.6.1 (Actualizado: 2026-12-05)

### [REQ-DESK-DESKTOP-007] Aislamiento Worker Node.js para LadybugDB y Preload CommonJS en Sandbox
- **Fecha de Resolución:** `2026-12-05`
- **Prioridad:** P1
- **Tipo:** Hotfix / Fix (PATCH - Fast-Track)
- **Alcance (Scope):** full-module
- **Versión Objetivo:** `v1.6.1`
- **Flujos UX (`UF-*`):** `N/A (PATCH / Fast-Track)`
- **Casos de Uso (`UC-*`):** `N/A (PATCH / Fast-Track)`
- **Referencias Técnicas:** `docs/technical/modular-architecture.md`, `docs/technical/windowing-and-os-contracts.md`
#### Fronteras y Artefactos:
- **Módulos Afectados:** `desktop`
- **Artefactos a Modificar / Crear:**
  - `.gitignore` [MODIFY]
  - `apps/desktop/package.json` [MODIFY]
  - `apps/desktop/tsconfig.main.json` [MODIFY]
  - `apps/desktop/tsconfig.preload.json` [NEW]
  - `apps/desktop/src/preload/index.ts` [MODIFY]
  - `apps/desktop/src/main/index-worker.ts` [NEW]
  - `apps/desktop/src/main/index-client.ts` [NEW]
  - `apps/desktop/src/main/repo-service.ts` [MODIFY]
  - `apps/desktop/src/main/index.ts` [MODIFY]
#### Criterios de Aceptación:
- [x] Electron Main delega LadybugDB y exportacion RAG a subproceso Node.js evitando error de inicializacion DLL de `lbugjs.node`.
- [x] Preload compilado en CommonJS autocontenido hacia `dist-preload` compatible con `sandbox: true`.
