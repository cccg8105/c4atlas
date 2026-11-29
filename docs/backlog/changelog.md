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
