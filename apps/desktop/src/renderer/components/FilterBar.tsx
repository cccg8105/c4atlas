import { useEffect, useRef } from "react";
import { Search, X } from "lucide-react";

export interface ActiveFilters {
  query: string;
  tag: string;
  technology: string;
  ownerTeam: string;
}

export interface FilterBarProps {
  filters: ActiveFilters;
  availableTags: string[];
  availableTechnologies: string[];
  availableTeams: string[];
  onChange: (next: ActiveFilters) => void;
  onClear: () => void;
}

/**
 * Barra de busqueda (Ctrl+F / Cmd+F) y filtros por etiqueta, tecnologia y equipo.
 */
export function FilterBar({
  filters,
  availableTags,
  availableTechnologies,
  availableTeams,
  onChange,
  onClear
}: FilterBarProps) {
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "f") {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const hasActiveFilter =
    Boolean(filters.query) ||
    Boolean(filters.tag) ||
    Boolean(filters.technology) ||
    Boolean(filters.ownerTeam);

  return (
    <div className="c4-filterbar" role="search" aria-label="Filtros del modelo">
      <div className="c4-search-box">
        <Search size={13} aria-hidden="true" />
        <input
          ref={searchRef}
          type="text"
          aria-label="Buscar elementos"
          placeholder="Buscar (Ctrl+F)..."
          className="c4-input"
          value={filters.query}
          onChange={(e) => onChange({ ...filters, query: e.target.value })}
        />
      </div>

      <select
        aria-label="Filtrar por etiqueta"
        className="c4-select"
        value={filters.tag}
        onChange={(e) => onChange({ ...filters, tag: e.target.value })}
      >
        <option value="">Etiqueta: Todas</option>
        {availableTags.map((tag) => (
          <option key={tag} value={tag}>
            {tag}
          </option>
        ))}
      </select>

      <select
        aria-label="Filtrar por tecnologia"
        className="c4-select"
        value={filters.technology}
        onChange={(e) => onChange({ ...filters, technology: e.target.value })}
      >
        <option value="">Tecnologia: Todas</option>
        {availableTechnologies.map((tech) => (
          <option key={tech} value={tech}>
            {tech}
          </option>
        ))}
      </select>

      <select
        aria-label="Filtrar por equipo"
        className="c4-select"
        value={filters.ownerTeam}
        onChange={(e) => onChange({ ...filters, ownerTeam: e.target.value })}
      >
        <option value="">Equipo: Todos</option>
        {availableTeams.map((team) => (
          <option key={team} value={team}>
            {team}
          </option>
        ))}
      </select>

      {hasActiveFilter ? (
        <button
          type="button"
          className="c4-btn"
          aria-label="Limpiar filtros"
          onClick={onClear}
        >
          <X size={13} />
          <span>Limpiar</span>
        </button>
      ) : null}
    </div>
  );
}
