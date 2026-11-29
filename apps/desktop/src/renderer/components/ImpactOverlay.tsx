import { useEffect } from "react";
import { GitFork, X } from "lucide-react";
import type { DependencyDirection } from "@c4atlas/index";

export interface ImpactState {
  targetElementId: string;
  targetName: string;
  direction: DependencyDirection;
  matchingElementIds: string[];
  relationIds: string[];
}

export interface ImpactControlsProps {
  selectedElementId: string;
  selectedElementName: string;
  activeImpact: ImpactState | null;
  isLoading: boolean;
  onAnalyze: (elementId: string, elementName: string, direction: DependencyDirection) => void;
  onClear: () => void;
}

/**
 * Controles en el Inspector para disparar analisis de impacto Cypher en LadybugDB.
 */
export function ImpactControls({
  selectedElementId,
  selectedElementName,
  activeImpact,
  isLoading,
  onAnalyze,
  onClear
}: ImpactControlsProps) {
  return (
    <div className="c4-impact-controls">
      <div className="c4-impact-heading">
        <GitFork size={13} />
        <span>Analisis de impacto</span>
      </div>

      <div className="c4-impact-btn-row">
        <button
          type="button"
          className="c4-btn"
          disabled={isLoading}
          onClick={() => onAnalyze(selectedElementId, selectedElementName, "inbound")}
        >
          Entrante
        </button>
        <button
          type="button"
          className="c4-btn"
          disabled={isLoading}
          onClick={() => onAnalyze(selectedElementId, selectedElementName, "outbound")}
        >
          Saliente
        </button>
        <button
          type="button"
          className="c4-btn c4-btn-primary"
          disabled={isLoading}
          onClick={() => onAnalyze(selectedElementId, selectedElementName, "both")}
        >
          Ambos
        </button>
      </div>

      {activeImpact ? (
        <button
          type="button"
          className="c4-btn"
          aria-label="Limpiar impacto"
          onClick={onClear}
        >
          <X size={13} />
          <span>Limpiar impacto</span>
        </button>
      ) : null}
    </div>
  );
}

export interface ImpactBannerProps {
  impact: ImpactState;
  onClear: () => void;
}

/**
 * Banner compacto en el lienzo indicando la ruta de impacto activa (limpiable con Escape).
 */
export function ImpactBanner({ impact, onClear }: ImpactBannerProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClear();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClear]);

  return (
    <div className="c4-impact-banner" role="status" data-testid="impact-overlay-banner">
      <span>
        Impacto ({impact.direction}) sobre <strong>{impact.targetName}</strong>:{" "}
        {impact.matchingElementIds.length} elementos, {impact.relationIds.length} relaciones
      </span>
      <button
        type="button"
        className="c4-btn"
        aria-label="Cerrar analisis de impacto"
        onClick={onClear}
      >
        <X size={12} />
      </button>
    </div>
  );
}
