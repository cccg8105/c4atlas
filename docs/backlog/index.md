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
<!-- SYNC:BACKLOG_TABLE:END -->
