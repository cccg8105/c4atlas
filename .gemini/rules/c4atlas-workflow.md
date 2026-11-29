---
trigger: always_on
description: "Reglas operativas especificas de C4Atlas: sincronizacion obligatoria de documentacion tecnica en /plan, DoD por REQ-DESK-*, Graphify y flujo de ramas por milestone."
---

# Reglas Operativas del Proyecto — C4Atlas

> Complementa a `.gemini/rules/desktop-spec.md` sin modificar sus marcadores gestionados (`DESKTOP-SPEC:START/END`).

## 1. Sincronizacion Obligatoria de Documentacion Tecnica en cada `/plan`
Antes de aprobar o cerrar cualquier requerimiento `REQ-DESK-*`, evalua y declara explicitamente en el plan si se deben actualizar los siguientes pilares en `docs/technical/`:
- **Nuevo modulo `MOD-*`, nueva fachada o cambio de dependencias:** actualizar `docs/technical/modular-architecture.md`.
- **Nueva dependencia/libreria o cambio de estructura de carpetas del monorepo:** actualizar `docs/technical/tech-stack.md`.
- **Nueva ventana `WIN-*`, dialogo modal, canal IPC (`contextBridge`) o atajo de teclado:** actualizar `docs/technical/windowing-and-os-contracts.md`.
- **Cambio en el esquema `c4atlas.yaml`/`JSON`, formato de archivo o tablas de LadybugDB:** actualizar `docs/technical/local-persistence.md`.
- **Cambio en CI multi-SO, instaladores, firma o auto-updater:** actualizar `docs/technical/packaging-and-release.md`.

## 2. Definicion de Hecho (DoD) por Requerimiento (`REQ-DESK-*`)
Ningun requerimiento se considera cerrado hasta cumplir los 4 puntos:
1. **Calidad y Fronteras:** `pnpm typecheck`, `pnpm test`, `pnpm build` y `dspec check --strict-tokens` finalizan con codigo `0`.
2. **Documentacion Viva:** Todos los documentos tecnicos impactados estan actualizados, manteniendo un maximo de **3 filas** en `## Historial de Revisiones`.
3. **Grafo de Conocimiento:** Ejecutar `graphify update .` tras finalizar los cambios de codigo o documentacion para mantener `graphify-out/` sincronizado.
4. **Flujo Git por Milestone:** Registrar commits individuales por cada `REQ-DESK-*` en la rama `feat/milestone-vX.Y.Z` y realizar el merge hacia `main` unicamente al completar y resolver el milestone completo.
