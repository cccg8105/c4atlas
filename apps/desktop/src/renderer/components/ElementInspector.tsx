import { Plus, Trash2 } from "lucide-react";
import type { C4Element, C4ElementType, SensitivityLevel } from "@c4atlas/core";
import type { DependencyDirection } from "@c4atlas/index";
import { ImpactControls, type ImpactState } from "./ImpactOverlay.js";

export interface ElementInspectorProps {
  selectedElement: C4Element | null;
  availableParents?: C4Element[];
  activeImpact: ImpactState | null;
  isAnalyzingImpact: boolean;
  disabled?: boolean;
  onUpdateElement: (updated: C4Element) => void;
  onDeleteElement: (elementId: string) => void;
  onAddElement: () => void;
  onAnalyzeImpact: (elementId: string, elementName: string, direction: DependencyDirection) => void;
  onClearImpact: () => void;
}

const ELEMENT_TYPES: C4ElementType[] = [
  "Person",
  "SoftwareSystem",
  "Container",
  "Component",
  "DeploymentNode"
];

const SENSITIVITY_LEVELS: SensitivityLevel[] = ["public", "internal", "restricted"];

/**
 * Inspector editable para propiedades C4 y analisis de impacto (REQ-DESK-DESKTOP-004).
 */
export function ElementInspector({
  selectedElement,
  availableParents = [],
  activeImpact,
  isAnalyzingImpact,
  disabled = false,
  onUpdateElement,
  onDeleteElement,
  onAddElement,
  onAnalyzeImpact,
  onClearImpact
}: ElementInspectorProps) {
  return (
    <aside className="c4-inspector" aria-label="Inspector de elemento">
      <div className="c4-inspector-header">
        <span style={{ fontWeight: 600 }}>Inspector</span>
        <button
          type="button"
          className="c4-btn"
          aria-label="Nuevo elemento"
          disabled={disabled}
          onClick={onAddElement}
        >
          <Plus size={13} />
          <span>Nuevo</span>
        </button>
      </div>

      {!selectedElement ? (
        <p style={{ color: "var(--text-muted)", margin: 0 }}>
          Selecciona un elemento para editar sus metadatos o crea uno nuevo.
        </p>
      ) : (
        <div className="c4-inspector-form">
          <div className="c4-field">
            <label htmlFor="insp-name">Nombre</label>
            <input
              id="insp-name"
              type="text"
              className="c4-field-input"
              disabled={disabled}
              value={selectedElement.name}
              onChange={(e) =>
                onUpdateElement({ ...selectedElement, name: e.target.value })
              }
            />
          </div>

          <div className="c4-field">
            <label htmlFor="insp-type">Tipo C4</label>
            <select
              id="insp-type"
              className="c4-select"
              disabled={disabled}
              value={selectedElement.type}
              onChange={(e) =>
                onUpdateElement({
                  ...selectedElement,
                  type: e.target.value as C4ElementType
                })
              }
            >
              {ELEMENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          {availableParents.length > 0 || selectedElement.parentId ? (
            <div className="c4-field">
              <label htmlFor="insp-parent">Contenedor / Padre</label>
              <select
                id="insp-parent"
                className="c4-select"
                disabled={disabled}
                value={selectedElement.parentId ?? ""}
                onChange={(e) =>
                  onUpdateElement({
                    ...selectedElement,
                    parentId: e.target.value || undefined
                  })
                }
              >
                <option value="">Sin padre (raiz)</option>
                {availableParents
                  .filter((p) => p.id !== selectedElement.id)
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.type})
                    </option>
                  ))}
              </select>
            </div>
          ) : null}

          <div className="c4-field">
            <label htmlFor="insp-tech">Tecnologia</label>
            <input
              id="insp-tech"
              type="text"
              className="c4-field-input"
              disabled={disabled}
              value={selectedElement.technology ?? ""}
              onChange={(e) =>
                onUpdateElement({
                  ...selectedElement,
                  technology: e.target.value || undefined
                })
              }
            />
          </div>

          <div className="c4-field">
            <label htmlFor="insp-team">Equipo</label>
            <input
              id="insp-team"
              type="text"
              className="c4-field-input"
              disabled={disabled}
              value={selectedElement.ownerTeam ?? ""}
              onChange={(e) =>
                onUpdateElement({
                  ...selectedElement,
                  ownerTeam: e.target.value || undefined
                })
              }
            />
          </div>

          <div className="c4-field">
            <label htmlFor="insp-sensitivity">Sensibilidad</label>
            <select
              id="insp-sensitivity"
              className="c4-select"
              disabled={disabled}
              value={selectedElement.sensitivity}
              onChange={(e) =>
                onUpdateElement({
                  ...selectedElement,
                  sensitivity: e.target.value as SensitivityLevel
                })
              }
            >
              {SENSITIVITY_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div className="c4-field">
            <label htmlFor="insp-desc">Descripcion</label>
            <textarea
              id="insp-desc"
              rows={2}
              className="c4-field-textarea"
              disabled={disabled}
              value={selectedElement.description ?? ""}
              onChange={(e) =>
                onUpdateElement({
                  ...selectedElement,
                  description: e.target.value || undefined
                })
              }
            />
          </div>

          <button
            type="button"
            className="c4-btn c4-btn-danger"
            aria-label="Eliminar elemento"
            disabled={disabled}
            onClick={() => onDeleteElement(selectedElement.id)}
          >
            <Trash2 size={13} />
            <span>Eliminar elemento</span>
          </button>

          <ImpactControls
            selectedElementId={selectedElement.id}
            selectedElementName={selectedElement.name}
            activeImpact={activeImpact}
            isLoading={isAnalyzingImpact}
            onAnalyze={onAnalyzeImpact}
            onClear={onClearImpact}
          />
        </div>
      )}
    </aside>
  );
}
