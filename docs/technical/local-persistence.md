---
artifact_type: local-persistence
storage_engine: sqlite-wal
---

# Persistencia Local, Rutas del SO y Migraciones — c4atlas

## 1. Rutas Estandar del Sistema Operativo (`os_data_paths`)

| Proposito | Windows | macOS | Linux (XDG) | Politica |
| :--- | :--- | :--- | :--- | :--- |
| **Datos Persistentes (`data_dir_policy`)** | `%APPDATA%\c4atlas\data` | `~/Library/Application Support/c4atlas/data` | `$XDG_DATA_HOME/c4atlas` | Aloja la base embebida (`SQLite (better-sqlite3 WAL)`), configuraciones de usuario y respaldos de migración. |
| **Cache Regenerable (`cache_dir_policy`)** | `%LOCALAPPDATA%\c4atlas\cache` | `~/Library/Caches/c4atlas` | `$XDG_CACHE_HOME/c4atlas` | Miniaturas, índices temporales y cachés descartables con límite de cuota. |
| **Logs Rotativos (`logs_dir_policy`)** | `%LOCALAPPDATA%\c4atlas\logs` | `~/Library/Logs/c4atlas` | `$XDG_STATE_HOME/c4atlas/logs` | Bitácora estructurada rotativa (máximo 5 archivos), sin secretos ni PII sensible. |

---

## 2. Diagrama Entidad-Relacion (Mermaid)

```mermaid
erDiagram
    SCHEMA_MIGRATIONS {
        integer version PK
        string app_version
        timestamp applied_at
        string checksum
    }

    APP_PREFERENCES {
        string key PK
        string value
        timestamp updated_at
    }
```

---

## 3. Diccionario de Datos Embebido (`SQLite (better-sqlite3 WAL)`)

### Tabla: `schema_migrations`
- **Modulo Propietario:** `core`
- **Descripcion:** Registra el historial inmutable de migraciones aplicadas en la base local para validar compatibilidad al arranque.

| Campo | Tipo | Nulo | Por Defecto | Clave | Descripcion |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `version` | `INTEGER` | NO | - | PK | Número secuencial incremental de la migración |
| `app_version` | `TEXT` | NO | - | - | Versión de la aplicación que ejecutó la migración |
| `applied_at` | `TEXT` | NO | `CURRENT_TIMESTAMP` | - | Marca de tiempo UTC ISO-8601 |
| `checksum` | `TEXT` | NO | - | - | Hash SHA-256 del script o definición de migración |

### Tabla: `app_preferences`
- **Modulo Propietario:** `core`
- **Descripcion:** Preferencias no sensibles del usuario (tema, densidad, geometría de ventana). Prohibido almacenar credenciales aquí.

| Campo | Tipo | Nulo | Por Defecto | Clave | Descripcion |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `key` | `TEXT` | NO | - | PK | Clave única de preferencia local |
| `value` | `TEXT` | NO | - | - | Valor serializado en formato plano o JSON validado |
| `updated_at` | `TEXT` | NO | `CURRENT_TIMESTAMP` | - | Última actualización UTC |

---

## 4. Modelo Hibrido C4Atlas: Fuente de Verdad en Git + Indice LadybugDB
- **Fuente de Verdad (`YAML` / `JSON`):** Los modelos C4 se almacenan como archivos de texto deterministas (`c4atlas.yaml` por defecto, o `c4atlas.json`) dentro del repositorio Git del usuario para garantizar `git diff` limpios y revisiones en Pull Requests.
- **Indice Derivado (`LadybugDB`):** Al abrir un repositorio o guardar cambios (`UC-INDEX-001`), `@ladybugdb/core` indexa nodos y aristas en memoria (`:memory:`) o bajo `.c4atlas/index.lbug` (excluido en `.gitignore`). Ante corrupcion del archivo derivado, `syncProjectIndex` lo elimina y reconstruye de forma determinista desde los archivos `YAML`/`JSON`.

### Esquema de Grafo Embebido en LadybugDB (`packages/index/src/ladybug-sync.ts`)
- **Tabla de Nodos `C4Element`:** `id` (PK), `type`, `name`, `description`, `technology`, `ownerTeam`, `tags` (`STRING[]`), `sensitivity`, `external` (`BOOLEAN`).
- **Tabla de Nodos `IndexMeta`:** `key` (PK), `value` (almacena `model_checksum` SHA-256 para sincronizacion idempotente).
- **Tabla de Aristas `RELATES_TO` (`C4Element -> C4Element`):** `id`, `description`, `protocol`, `technology`, `sensitivity`.
- **Tabla de Aristas `CONTAINS` (`C4Element -> C4Element`):** Jerarquia `parentId` entre niveles C4.

---

## 5. Formatos de Archivos de Proyecto (`project_file_formats`)

| Extension | Formato | Campo de Version | Escritura Atomica (`atomic_write`) | Descripcion |
| :--- | :--- | :--- | :--- | :--- |
| `.yaml` / `.yml` | YAML determinista (`c4atlas.yaml`, por defecto) | `schemaVersion` (`1.0.0`) | `true` (`temp + rename`) | Fuente de verdad principal legible en Git; claves y colecciones ordenadas deterministamente por `id`. |
| `.json` | JSON determinista (`c4atlas.json`) | `schemaVersion` (`1.0.0`) | `true` (`temp + rename`) | Formato alternativo compatible con pipelines y validacion Zod estricta. |

---

## 6. Estrategia de Migraciones On-Startup (`migration_strategy`)

- **Herramienta de Migracion (`tool`):** Migrador nativo del ecosistema para `SQLite (better-sqlite3 WAL)` (ej. EF Core Migrations, Alembic, Flyway/SQLDelight, `sqlx::migrate` o runner SQL transaccional versionado).
- **Disparador (`run_trigger`):** Ejecución síncrona controlada durante la fase de arranque (`AppStartup`) antes de habilitar escrituras en los módulos de dominio.
- **Respaldo Previo (`pre_migration_backup: true`):** Obligatorio copiar un snapshot verificado del archivo de base de datos (`*.db.bak-<version>`) antes de aplicar cualquier migración pendiente.
- **Verificacion de Version (`schema_version_check`):** Si el archivo local declara una `schema_version` superior a la soportada por el binario actual, abortar la apertura sin modificar datos y reportar error de compatibilidad.
- **Politica de Recuperacion (`recovery_policy`):** Si una migración falla, revertir la transacción y restaurar automáticamente el snapshot previo antes de mostrar el diagnóstico de recuperación al usuario.

---

## Historial de Revisiones (Últimos Cambios)

| Versión | Fecha | Requerimiento | Resumen del Cambio |
| :--- | :--- | :--- | :--- |
| `v1.3.0` | 2026-11-29 | `REQ-DESK-DESKTOP-001` | Documentados los formatos `c4atlas.yaml`/`c4atlas.json`, esquema de grafos LadybugDB (`C4Element`, `IndexMeta`, `RELATES_TO`, `CONTAINS`) y correccion de numeracion. |
| `v1.0.0` | 2026-11-28 | `INIT` | Configuración base de `SQLite (better-sqlite3 WAL)`, rutas por SO y migraciones *on-startup* con respaldo. |

> *Nota: Esta tabla mantiene una ventana deslizante de los últimos 3 cambios. Para el historial completo, consultar [`docs/backlog/changelog.md`](../backlog/changelog.md).*
