import {
  Background,
  ConnectionMode,
  Controls,
  Handle,
  MiniMap,
  Position,
  ReactFlow,
  type Connection,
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
  colorMode?: "light" | "dark";
  highlightedElementIds?: ReadonlySet<string> | null;
  highlightedEdgeIds?: ReadonlySet<string> | null;
  dimUnrelated?: boolean;
  onSelectElement: (element: C4Element | null) => void;
  onDrillDown: (element: C4Element) => void;
  onConnectNodes?: (sourceId: string, targetId: string) => void;
  onClearFilters: () => void;
}

interface ExtendedC4NodeData extends C4NodeData {
  isHighlighted?: boolean;
  isDimmed?: boolean;
}

function getNodeClassName(
  element: C4Element,
  isSelected: boolean,
  isHighlighted?: boolean,
  isDimmed?: boolean
): string {
  const base = element.external
    ? "c4-node c4-node-external"
    : `c4-node c4-node-${element.type.toLowerCase()}`;
  const classes = [base];
  if (isSelected) classes.push("c4-node-selected");
  if (isHighlighted) classes.push("c4-node-highlighted");
  if (isDimmed) classes.push("c4-node-dimmed");
  return classes.join(" ");
}

function C4NodeRenderer({ data, selected }: NodeProps<Node<ExtendedC4NodeData>>) {
  const { element, hasChildren, isHighlighted, isDimmed } = data;
  return (
    <div
      className={getNodeClassName(element, Boolean(selected), isHighlighted, isDimmed)}
      data-testid={`c4-node-${element.id}`}
      data-highlighted={isHighlighted ? "true" : "false"}
      data-dimmed={isDimmed ? "true" : "false"}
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
 * Lienzo interactivo C4 basado en React Flow con drill-down, resaltado de flujo/impacto y estado vacio.
 */
export function C4Canvas({
  nodes,
  edges,
  selectedElementId,
  hasActiveFilters,
  colorMode = "light",
  highlightedElementIds,
  highlightedEdgeIds,
  dimUnrelated = false,
  onSelectElement,
  onDrillDown,
  onConnectNodes,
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

  const styledNodes: Node<ExtendedC4NodeData>[] = nodes.map((node) => {
    const isHighlighted = highlightedElementIds ? highlightedElementIds.has(node.id) : false;
    const isDimmed = Boolean(dimUnrelated && highlightedElementIds && !isHighlighted);
    return {
      ...node,
      selected: node.id === selectedElementId,
      data: {
        ...node.data,
        isHighlighted,
        isDimmed
      }
    };
  });

  const styledEdges: Edge[] = edges.map((edge) => {
    if (!dimUnrelated || !highlightedEdgeIds) {
      return edge;
    }
    const isHighlighted = highlightedEdgeIds.has(edge.id);
    return {
      ...edge,
      animated: isHighlighted,
      style: {
        opacity: isHighlighted ? 1 : 0.2,
        strokeWidth: isHighlighted ? 2.5 : 1
      }
    };
  });

  return (
    <div style={{ width: "100%", height: "100%" }} data-testid="c4-react-flow-wrapper">
      <ReactFlow
        nodes={styledNodes}
        edges={styledEdges}
        nodeTypes={nodeTypes}
        colorMode={colorMode}
        connectionMode={ConnectionMode.Loose}
        fitView
        onPaneClick={() => onSelectElement(null)}
        onNodeClick={(_event, node) => onSelectElement(node.data.element)}
        onConnect={(connection: Connection) => {
          if (
            connection.source &&
            connection.target &&
            connection.source !== connection.target
          ) {
            onConnectNodes?.(connection.source, connection.target);
          }
        }}
        onNodeDoubleClick={(_event, node) => {
          if (
            node.data.hasChildren ||
            node.data.element.type === "SoftwareSystem" ||
            node.data.element.type === "Container"
          ) {
            onDrillDown(node.data.element);
          }
        }}
      >
        <Background />
        <Controls />
        <MiniMap
          bgColor="var(--surface)"
          maskColor="rgba(0, 0, 0, 0.35)"
          nodeColor="var(--primary)"
        />
      </ReactFlow>
    </div>
  );
}
