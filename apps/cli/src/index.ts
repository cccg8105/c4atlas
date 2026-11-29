#!/usr/bin/env node
import { Command } from "commander";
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

await program.parseAsync(process.argv);
