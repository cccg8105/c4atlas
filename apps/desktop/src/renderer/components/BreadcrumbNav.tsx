import { useEffect } from "react";
import { ChevronRight, Home } from "lucide-react";
import type { ScopeEntry } from "../layout/elk-layout.js";

export interface BreadcrumbNavProps {
  scopeStack: readonly ScopeEntry[];
  onNavigateRoot: () => void;
  onNavigateToIndex: (index: number) => void;
  onNavigateUp: () => void;
}

/**
 * Navegacion jerarquica C4 (Contexto > Sistema > Contenedor) con atajos Alt+Left y Backspace.
 */
export function BreadcrumbNav({
  scopeStack,
  onNavigateRoot,
  onNavigateToIndex,
  onNavigateUp
}: BreadcrumbNavProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT";
      if (isTyping || scopeStack.length === 0) {
        return;
      }

      if ((event.altKey && event.key === "ArrowLeft") || event.key === "Backspace") {
        event.preventDefault();
        onNavigateUp();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [scopeStack.length, onNavigateUp]);

  return (
    <nav className="c4-breadcrumb" aria-label="Ruta de navegacion C4">
      <button
        type="button"
        className="c4-breadcrumb-item"
        onClick={onNavigateRoot}
      >
        <Home size={13} />
        <span>Contexto</span>
      </button>

      {scopeStack.map((entry, index) => (
        <span key={entry.elementId} className="c4-breadcrumb-segment">
          <ChevronRight size={13} aria-hidden="true" />
          <button
            type="button"
            className="c4-breadcrumb-item"
            onClick={() => onNavigateToIndex(index)}
          >
            {entry.label}
          </button>
        </span>
      ))}
    </nav>
  );
}
