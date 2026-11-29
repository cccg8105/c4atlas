---
id: UC-CORE-001
title: "Gestion, Serializacion Determinista y Validacion del Modelo C4"
module: "core"
actor: "Arquitecto / Desarrollador | Pipeline CI/CD"
status: Activo
ocl_applied: true
trigger: "Comando saveModel o validateModel en la fachada de core"
---

# UC-CORE-01: Gestion, Serializacion Determinista y Validacion del Modelo C4

## 1. Contexto, Actores y Precondiciones
- **Modulo:** `core`
- **Actor Principal:** `Arquitecto / Desarrollador | Pipeline CI/CD`
- **Disparador (Trigger):** `Comando de aplicacion en fachada de core (desde UI o CLI)`
- **Precondiciones:**
  - Existe una ruta de proyecto valida y canonicalizada dentro del workspace permitido.

---

## 2. Diagrama del Proceso de Negocio (Mermaid)
```mermaid
flowchart TD
    Start(["Inicio: Modelo C4 Recibido"]) --> ValidateSchema{"Cumple esquema Zod y reglas BR-01/BR-02?"}
    ValidateSchema -- No --> RejectRule["Retornar DomainValidationError [EX-01]"] --> End(["Fin"])
    ValidateSchema -- Si --> SortDeterministic["Ordenar claves y colecciones de forma determinista"]
    SortDeterministic --> WriteAtomic["Escribir JSON/YAML atomicamente (temp + rename)"]
    WriteAtomic --> EmitEvent["Publicar evento Core.ModelSaved en Event Bus"]
    EmitEvent --> ReturnDTO(["Fin: Retornar ValidationAndSaveResultDTO"])
```

---

## 3. Contrato de Entrada y Salida (Agnostico de UI)

### Inputs Requeridos:
| Campo | Tipo | Obligatorio | Validaciones / Restricciones |
| :--- | :--- | :--- | :--- |
| `projectRoot` | String (Path) | Si | Ruta canonicalizada, sin secuencias de Path Traversal |
| `modelPayload` | Object (C4Model) | Si | Conforme a esquema Zod v1 de elementos, relaciones y vistas |
| `format` | Enum (`json` \| `yaml`) | Si | Formato de serializacion determinista |

### Output Esperado:
| Campo | Tipo | Descripcion |
| :--- | :--- | :--- |
| `isValid` | Boolean | Resultado de la validacion estructural |
| `writtenFiles` | Array&lt;String&gt; | Rutas relativas de archivos actualizados |
| `checksumSha256` | String | Hash determinista del modelo guardado |

---

## 4. Reglas de Negocio Asociadas

- **[BR-01] Integridad Referencial y Jerarquia C4:**
  - **Descripcion:** Toda relacion debe apuntar a identificadores de origen y destino existentes, y ningun elemento puede contener un nivel C4 superior a si mismo.
  - **Contrato Formal OCL:**
    ```ocl
    context C4Model
    inv ValidRelations:
        self.relations->forAll(r |
            self.elements->exists(e | e.id = r.sourceId) and
            self.elements->exists(e | e.id = r.targetId)
        )
    ```

- **[BR-02] Clasificacion de Sensibilidad Valida:**
  - **Descripcion:** Todo metadato o elemento con clasificacion de privacidad debe pertenecer al dominio `public`, `internal` o `restricted`.
  - **Contrato Formal OCL:**
    ```ocl
    context C4Element
    inv ValidSensitivity:
        Set{'public', 'internal', 'restricted'}->includes(self.sensitivity)
    ```

---

## 5. Efectos Secundarios Locales
- **Base de Datos Local (`local_database`):** `N/A` (delegado al evento capturado por `UC-INDEX-01`).
- **Archivos Locales (`local_files`):** Escritura atomica (archivo temporal + rename) en los archivos `JSON`/`YAML` del repositorio Git.
- **OS Keyring (`os_keyring`):** `N/A`.
- **Bus de Eventos Interno (`internal_domain_events`):** Publica `Core.ModelSaved(projectRoot, checksumSha256)`.

---

## 6. Flujos Alternativos y Excepciones de Dominio
- **[EX-01] `DomainValidationError`:** Si falla el esquema o `[BR-01]`/`[BR-02]`, abortar antes de escribir en disco devolviendo ubicacion del error.
- **[EX-02] `PathSecurityError`:** Si `projectRoot` intenta escapar del directorio permitido, abortar inmediatamente.

---

## Historial de Revisiones (Ultimos Cambios)

| Version | Fecha | Requerimiento | Resumen del Cambio |
| :--- | :--- | :--- | :--- |
| `v0.1.0` | 2026-11-28 | `REQ-DESK-CORE-001` | Creacion inicial migrada desde CU-01, CU-02 y CU-03. |

> *Nota: Esta tabla mantiene una ventana deslizante de los ultimos 3 cambios. Para el historial completo, consultar [`docs/backlog/changelog.md`](../../backlog/changelog.md).*
