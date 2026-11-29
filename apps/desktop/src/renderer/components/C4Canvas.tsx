import {
  Background,
  Controls,
  Handle,
  MiniMap,
  Position,
  ReactFlow,
  type Edge,
  type Node,
  type NodeProps
} from "@xyflow/react";
import type { C4Element } from "@c4atlas/core";
import type { C4NodeData } from "../layout/elk-layout.js";

export interface C4CanvasProps {
  nodes: Node<C4NodeData>[];
  edges: Edge[];
  selectedElementId: string | null;
  hasActiveFilters: boolean;
  onSelectElement: (element: C4Element | null) => void;
  onDrillDown: (element: C4Element) => void;
  onClearFilters: () => void;
}

function getNodeClassName(element: C4Element, isSelected: boolean): string {
  const base = element.external
    ? "c4-node c4-node-external"
    : `c4-node c4-node-${element.type.toLowerCase()}`;
  return isSelected ? `${base} c4-node-selected` : base;
}

function C4NodeRenderer({ data, selected }: NodeProps<Node<C4NodeData>>) {
  const { element, hasChildren } = data;
  return (
    <div
      className={getNodeClassName(element, Boolean(selected))}
      data-testid={`c4-node-${element.id}`}
    >
      <Handle type="target" position={Position.Top} />
      <div className="c4-node-title">{element.name}</div>
      <div className="c4-node-meta">
        [{element.type}
        {element.technology ? `: ${element.technology}` : ""}]
      </div>
      {element.description ? (
        <div className="c4-node-desc">{element.description}</div>
      ) : null}
      {hasChildren ? (
        <div className="c4-node-drill-hint">Doble clic para explorar</div>
      ) : null}
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}

const nodeTypes = { c4Node: C4NodeRenderer };

/**
 * Lienzo interactivo C4 basado en React Flow con drill-down y estado vacio para filtros.
 */
export function C4Canvas({
  nodes,
  edges,
  selectedElementId,
  hasActiveFilters,
  onSelectElement,
  onDrillDown,
  onClearFilters
}: C4CanvasProps) {
  if (nodes.length === 0) {
    return (
      <div className="c4-empty-card">
        <h2 style={{ marginTop: 0, fontSize: 16 }}>
          {hasActiveFilters
            ? "Sin coincidencias para los filtros activos"
            : "Sin elementos en este nivel"}
        </h2>
        <p style={{ color: "var(--text-muted)" }}>
          {hasActiveFilters
            ? "Ajusta los criterios de busqueda o limpia los filtros para ver el modelo."
            : "Este contenedor aun no tiene componentes hijos definidos."}
        </p>
        {hasActiveFilters ? (
          <button type="button" className="c4-btn c4-btn-primary" onClick={onClearFilters}>
            Limpiar filtros
          </button>
        ) : null}
      </div>
    );
  }

  const styledNodes = nodes.map((node) => ({
    ...node,
    selected: node.id === selectedElementId
  }));

  return (
    <div style={{ width: "100%", height: "100%" }} data-testid="c4-react-flow-wrapper">
      <ReactFlow
        nodes={styledNodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
        onPaneClick={() => onSelectElement(null)}
        onNodeClick={(_event, node) => onSelectElement(node.data.element)}
        onNodeDoubleClick={(_event, node) => {
          if (node.data.hasChildren) {
            onDrillDown(node.data.element);
          }
        }}
      >
        <Background />
        <Controls />
        <MiniMap />
      </ReactFlow>
    </div>
  );
}
