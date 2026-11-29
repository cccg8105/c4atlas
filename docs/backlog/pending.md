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
- [ ] Esquema Zod C4 validado con pruebas unitarias en Vitest para elementos, relaciones y niveles de sensibilidad.
- [ ] `dspec check` y `dspec check --security` finalizan sin errores.
