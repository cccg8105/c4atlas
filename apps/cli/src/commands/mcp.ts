import fs from "node:fs";
import path from "node:path";
import { DEFAULT_MODEL_FILENAME, PathSecurityError } from "@c4atlas/core";
import { startC4McpStdioServer } from "@c4atlas/mcp";

export interface McpCommandOptions {
  dir?: string;
  file?: string;
}

function resolveDefaultModelFile(projectRoot: string, explicitFile?: string): string {
  if (explicitFile) {
    return explicitFile;
  }
  if (fs.existsSync(path.join(projectRoot, DEFAULT_MODEL_FILENAME))) {
    return DEFAULT_MODEL_FILENAME;
  }
  if (fs.existsSync(path.join(projectRoot, "c4atlas.json"))) {
    return "c4atlas.json";
  }
  return DEFAULT_MODEL_FILENAME;
}

/**
 * Inicia el servidor MCP local de solo lectura sobre transporte stdio (UC-MCP-001).
 * Toda bitacora diagnostica se envia a stderr para mantener limpio el canal JSON-RPC en stdout.
 */
export async function runMcpCommand(options: McpCommandOptions): Promise<number> {
  const projectRoot = path.resolve(options.dir ?? process.cwd());
  const filePath = resolveDefaultModelFile(projectRoot, options.file);

  try {
    const started = await startC4McpStdioServer(projectRoot, { filePath });
    console.error(`[c4atlas-mcp] Servidor MCP de solo lectura listo sobre stdio (${filePath})`);

    const shutdown = async () => {
      await started.close();
      process.exit(0);
    };

    process.once("SIGINT", () => {
      void shutdown();
    });
    process.once("SIGTERM", () => {
      void shutdown();
    });

    return 0;
  } catch (error) {
    if (error instanceof PathSecurityError) {
      console.error(`[ERROR] ${error.message}`);
      return 1;
    }
    const message = error instanceof Error ? error.message : String(error);
    console.error(`[ERROR] No se pudo iniciar servidor MCP: ${message}`);
    return 1;
  }
}
