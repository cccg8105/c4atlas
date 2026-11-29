#!/usr/bin/env node
import { Command } from "commander";
import { runExportCommand } from "./commands/export.js";
import { runMcpCommand } from "./commands/mcp.js";
import { runValidateCommand } from "./commands/validate.js";

const program = new Command();

program
  .name("c4atlas")
  .description("CLI headless para validacion, indexacion y exportacion de modelos C4Atlas")
  .version("0.1.0");

program
  .command("validate")
  .description("Valida el esquema y la integridad referencial del modelo C4 en disco")
  .option("-d, --dir <path>", "Directorio raiz del proyecto")
  .option("-f, --file <path>", "Ruta relativa al archivo del modelo (por defecto c4atlas.yaml)")
  .option("--index", "Sincroniza y verifica tambien el indice local en LadybugDB", false)
  .action(async (opts: { dir?: string; file?: string; index?: boolean }) => {
    const code = await runValidateCommand(opts);
    process.exitCode = code;
  });

program
  .command("export")
  .description("Exporta vistas del modelo C4 a SVG, PNG o Mermaid C4 de forma headless")
  .option("-d, --dir <path>", "Directorio raiz del proyecto")
  .option("-f, --file <path>", "Ruta relativa al archivo del modelo (por defecto c4atlas.yaml)")
  .option("-o, --out <dir>", "Directorio de salida relativo al proyecto", "docs/diagrams")
  .option(
    "--format <formats>",
    "Formatos separados por coma (svg,png,mermaid,llm-md,llm-json)",
    "svg,mermaid"
  )
  .option("--views <ids>", "IDs de vistas a exportar separados por coma")
  .action(
    async (opts: {
      dir?: string;
      file?: string;
      out?: string;
      format?: string;
      views?: string;
    }) => {
      const code = await runExportCommand(opts);
      process.exitCode = code;
    }
  );

program
  .command("mcp")
  .description("Inicia el servidor MCP local de solo lectura sobre transporte stdio")
  .option("-d, --dir <path>", "Directorio raiz del proyecto")
  .option("-f, --file <path>", "Ruta relativa al archivo del modelo (por defecto c4atlas.yaml)")
  .action(async (opts: { dir?: string; file?: string }) => {
    const code = await runMcpCommand(opts);
    if (code !== 0) {
      process.exitCode = code;
    }
  });

await program.parseAsync(process.argv);
