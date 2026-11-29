# Indice del Backlog Desktop y Ciclo de Versiones — c4atlas

> **Instruccion para el Agente de IA:**
> Consulta este tablero antes de iniciar cualquier trabajo nuevo en el monolito modular desktop.
> - Busca en [`pending.md`](./pending.md) la tarea de mayor prioridad (`P1`) del milestone en curso.
> - Para cambios `MAJOR` o `MINOR`, verifica la frontera dual funcional (`UF-*` / `UC-*`) según `scope` y las referencias técnicas antes de editar código.
> - Para fixes `PATCH` (*Fast-Track*), sigue el protocolo `/diagnose` y verifica el test de regresión en [`pending.md`](./pending.md).
> - Nunca implementes deuda de [`audit-proposals.md`](./audit-proposals.md) directamente sin promoverla antes a [`pending.md`](./pending.md).

---

## Estado Operativo del Proyecto

- **Version Actual:** `v1.3.0`
- **Milestone Activo:** `v1.4.0`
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

## Resumen del Milestone Activo (`v1.4.0`)

<!-- SYNC:BACKLOG_TABLE:START -->
| ID Requerimiento | Titulo | Impacto | Prioridad | Estado | Ref. Funcional | Ref. Tecnica |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [`REQ-DESK-DESKTOP-004`](pending.md#req-desk-desktop-004-edicion-hibrida-bidireccional-lienzo-panel-monaco-jsonyaml) | Edicion Hibrida Bidireccional (Lienzo + Panel Monaco JSON/YAML) | `MINOR` | `P1` | Pendiente | `docs/functional/user-flows/UF-DESKTOP-01-edicion-hibrida.md`, `docs/functional/use-cases/UC-CORE-01-modelo-c4-y-validacion.md`, `docs/functional/use-cases/UC-INDEX-01-indexacion-ladybugdb.md` | `docs/technical/windowing-and-os-contracts.md`, `docs/technical/local-persistence.md` |
| [`REQ-DESK-DESKTOP-005`](pending.md#req-desk-desktop-005-dialogo-ui-de-exportacion-privacidad-y-control-mcp) | Dialogo UI de Exportacion, Privacidad y Control MCP | `MINOR` | `P2` | Pendiente | `docs/functional/user-flows/UF-DESKTOP-03-exportacion-y-privacidad-ui.md`, `docs/functional/use-cases/UC-EXPORT-01-motor-exportacion.md`, `docs/functional/use-cases/UC-MCP-01-integracion-mcp-y-rag.md` | `docs/technical/windowing-and-os-contracts.md` |
| [`REQ-DESK-EXPORT-002`](pending.md#req-desk-export-002-compilador-a-sitio-web-estatico-interactivo-pages) | Compilador a Sitio Web Estatico Interactivo (Pages) | `MINOR` | `P2` | Pendiente | `docs/functional/user-flows/UF-DESKTOP-03-exportacion-y-privacidad-ui.md`, `docs/functional/use-cases/UC-EXPORT-01-motor-exportacion.md` | `docs/technical/tech-stack.md` |
| [`REQ-DESK-RELEASE-001`](pending.md#req-desk-release-001-empaquetado-nativo-multi-so-firma-y-auto-updater) | Empaquetado Nativo Multi-SO, Firma y Auto-Updater | `MINOR` | `P2` | Pendiente | `N/A` | `docs/technical/packaging-and-release.md` |
<!-- SYNC:BACKLOG_TABLE:END -->
