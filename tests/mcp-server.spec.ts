import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { describe, expect, it } from "vitest";
import { parseC4ModelSchema } from "@c4atlas/core";
import { ElementNotFoundError, InvalidQueryBoundsError } from "@c4atlas/index";
import { C4McpToolService, createC4McpServer } from "@c4atlas/mcp";

function createMcpSampleModel() {
  return parseC4ModelSchema({
    projectName: "C4AtlasMcp",
    elements: [
      { id: "dev", type: "Person", name: "Desarrollador", sensitivity: "public" },
      {
        id: "atlas",
        type: "SoftwareSystem",
        name: "C4Atlas",
        ownerTeam: "architecture",
        sensitivity: "public"
      },
      {
        id: "desktop_ui",
        type: "Container",
        name: "Desktop UI",
        parentId: "atlas",
        technology: "Electron + React",
        ownerTeam: "frontend",
        tags: ["ui"],
        sensitivity: "internal"
      },
      {
        id: "graph_idx",
        type: "Container",
        name: "Graph Index",
        parentId: "atlas",
        technology: "LadybugDB",
        ownerTeam: "platform",
        tags: ["graph", "db"],
        sensitivity: "internal"
      },
      {
        id: "vault_secret",
        type: "Container",
        name: "Internal Keyring Vault",
        parentId: "atlas",
        technology: "HSM",
        ownerTeam: "security",
        tags: ["secret"],
        sensitivity: "restricted"
      }
    ],
    relations: [
      { id: "r1", sourceId: "dev", targetId: "atlas", description: "Modela arquitectura" },
      { id: "r2", sourceId: "desktop_ui", targetId: "graph_idx", description: "Consulta Cypher" },
      { id: "r3", sourceId: "graph_idx", targetId: "vault_secret", description: "Lee llave" }
    ]
  });
}

describe("MOD-MCP: Servidor MCP Local de Solo Lectura (REQ-DESK-MCP-002)", () => {
  it("expone las 4 herramientas via protocolo MCP con anotacion de solo lectura y sin fugas restricted", async () => {
    const service = await C4McpToolService.create(createMcpSampleModel());
    const server = createC4McpServer(service);
    const client = new Client({ name: "test-client", version: "0.1.0" });
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

    await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);

    try {
      const listed = await client.listTools();
      const toolNames = listed.tools.map((t) => t.name).sort();
      expect(toolNames).toEqual([
        "get_dependencies",
        "get_system_overview",
        "list_containers",
        "search_elements"
      ]);
      for (const tool of listed.tools) {
        expect(tool.annotations?.readOnlyHint).toBe(true);
        expect(tool.annotations?.destructiveHint).toBe(false);
      }

      const overviewRes = await client.callTool({ name: "get_system_overview", arguments: {} });
      const overviewText = (overviewRes.content as Array<{ text: string }>)[0]?.text ?? "";
      const overview = JSON.parse(overviewText) as {
        projectName: string;
        redactedCount: number;
        systems: Array<{ id: string }>;
      };
      expect(overview.projectName).toBe("C4AtlasMcp");
      expect(overview.redactedCount).toBe(2); // vault_secret + r3
      expect(overview.systems.map((s) => s.id)).toEqual(["atlas"]);

      const containersRes = await client.callTool({
        name: "list_containers",
        arguments: { systemId: "atlas" }
      });
      const containersText = (containersRes.content as Array<{ text: string }>)[0]?.text ?? "";
      expect(containersText).not.toContain("vault_secret");
      const containers = JSON.parse(containersText) as Array<{ id: string }>;
      expect(containers.map((c) => c.id)).toEqual(["desktop_ui", "graph_idx"]);

      const depsRes = await client.callTool({
        name: "get_dependencies",
        arguments: { elementId: "desktop_ui", direction: "outbound", maxDepth: 3 }
      });
      const depsText = (depsRes.content as Array<{ text: string }>)[0]?.text ?? "";
      expect(depsText).not.toContain("vault_secret");
      const deps = JSON.parse(depsText) as { elements: Array<{ id: string }> };
      expect(deps.elements.map((e) => e.id)).toEqual(["graph_idx"]);

      const searchRes = await client.callTool({
        name: "search_elements",
        arguments: { technology: "LadybugDB" }
      });
      const searchText = (searchRes.content as Array<{ text: string }>)[0]?.text ?? "";
      const searched = JSON.parse(searchText) as Array<{ id: string }>;
      expect(searched.map((e) => e.id)).toEqual(["graph_idx"]);
    } finally {
      await client.close();
      await server.close();
      await service.close();
    }
  });

  it("rechaza consultas de dependencias hacia elementos redactados o inexistentes y respeta maxDepth", async () => {
    const service = await C4McpToolService.create(createMcpSampleModel());
    try {
      await expect(service.getDependencies({ elementId: "vault_secret" })).rejects.toThrow(
        ElementNotFoundError
      );
      await expect(
        service.getDependencies({ elementId: "desktop_ui", maxDepth: 11 })
      ).rejects.toThrow(InvalidQueryBoundsError);
    } finally {
      await service.close();
    }
  });
});
