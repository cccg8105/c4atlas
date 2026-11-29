import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { C4ElementTypeSchema, loadC4Model } from "@c4atlas/core";
import { z } from "zod";
import type { PrivacyPolicy } from "./redaction.js";
import { C4McpToolService } from "./tools.js";

const READ_ONLY_ANNOTATIONS = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false
};

function jsonToolResponse(data: unknown) {
  return {
    content: [
      {
        type: "text" as const,
        text: JSON.stringify(data, null, 2)
      }
    ]
  };
}

/**
 * Crea una instancia McpServer con las 4 herramientas de solo lectura de C4Atlas.
 */
export function createC4McpServer(toolService: C4McpToolService): McpServer {
  const server = new McpServer({
    name: "c4atlas-mcp",
    version: "0.1.0"
  });

  server.registerTool(
    "get_system_overview",
    {
      title: "System Context Overview",
      description:
        "Obtiene el resumen del proyecto C4, actores, sistemas y relaciones de nivel Contexto (con redaccion de privacidad aplicada).",
      annotations: READ_ONLY_ANNOTATIONS
    },
    async () => {
      return jsonToolResponse(toolService.getSystemOverview());
    }
  );

  server.registerTool(
    "list_containers",
    {
      title: "List C4 Containers",
      description:
        "Lista los contenedores del modelo C4 (opcionalmente filtrados por systemId) con tecnologia y equipo responsable.",
      inputSchema: {
        systemId: z
          .string()
          .trim()
          .optional()
          .describe("Identificador opcional del SoftwareSystem padre")
      },
      annotations: READ_ONLY_ANNOTATIONS
    },
    async ({ systemId }) => {
      return jsonToolResponse(toolService.listContainers({ systemId }));
    }
  );

  server.registerTool(
    "get_dependencies",
    {
      title: "Analyze Element Dependencies",
      description:
        "Consulta dependencias entrantes y salientes en LadybugDB usando Cypher acotado (maxDepth entre 1 y 10).",
      inputSchema: {
        elementId: z.string().trim().min(1).describe("ID del elemento C4 a analizar"),
        direction: z
          .enum(["inbound", "outbound", "both"])
          .optional()
          .describe("Direccion del analisis de impacto"),
        maxDepth: z
          .number()
          .int()
          .min(1)
          .max(10)
          .optional()
          .describe("Profundidad maxima de saltos en el grafo (1-10)")
      },
      annotations: READ_ONLY_ANNOTATIONS
    },
    async ({ elementId, direction, maxDepth }) => {
      const result = await toolService.getDependencies({
        elementId,
        direction,
        maxDepth
      });
      return jsonToolResponse(result);
    }
  );

  server.registerTool(
    "search_elements",
    {
      title: "Search C4 Elements",
      description:
        "Busca elementos C4 por texto libre, tipo C4, tecnologia, equipo responsable o etiquetas.",
      inputSchema: {
        query: z.string().trim().optional().describe("Texto a buscar en ID, nombre o descripcion"),
        type: C4ElementTypeSchema.optional().describe("Tipo C4 del elemento"),
        technology: z.string().trim().optional().describe("Filtro parcial de tecnologia"),
        ownerTeam: z.string().trim().optional().describe("Equipo responsable exacto"),
        tags: z.array(z.string().trim().min(1)).optional().describe("Etiquetas requeridas")
      },
      annotations: READ_ONLY_ANNOTATIONS
    },
    async (args) => {
      const result = await toolService.searchElements(args);
      return jsonToolResponse(result);
    }
  );

  return server;
}

export interface StartedMcpStdioServer {
  server: McpServer;
  toolService: C4McpToolService;
  close: () => Promise<void>;
}

/**
 * Inicia el servidor MCP local sobre transporte stdio apuntando al modelo del proyecto.
 */
export async function startC4McpStdioServer(
  projectRoot: string,
  options?: { filePath?: string; policy?: Partial<PrivacyPolicy> }
): Promise<StartedMcpStdioServer> {
  const loaded = await loadC4Model(projectRoot, options?.filePath);
  const toolService = await C4McpToolService.create(loaded.model, options?.policy);
  const server = createC4McpServer(toolService);
  const transport = new StdioServerTransport();

  await server.connect(transport);

  return {
    server,
    toolService,
    close: async () => {
      await server.close();
      await toolService.close();
    }
  };
}
