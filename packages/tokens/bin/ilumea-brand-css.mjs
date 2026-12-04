#!/usr/bin/env node
/**
 * Copia o template de marca Ilumea para o app.
 * Uso (na raiz do app Vite):
 *   pnpm exec ilumea-brand-css
 *   pnpm exec ilumea-brand-css ./src/styles/brand.css
 *   pnpm exec ilumea-brand-css --force
 */
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const templatePath = join(__dirname, "..", "src", "brand.template.css");
const DEFAULT_OUT = "src/styles/brand.css";

const args = process.argv.slice(2);
const force = args.includes("--force") || args.includes("-f");
const pathArg = args.find((a) => !a.startsWith("-"));

const outRel = pathArg ?? DEFAULT_OUT;
const outPath = isAbsolute(outRel) ? outRel : resolve(process.cwd(), outRel);

if (!existsSync(templatePath)) {
  console.error(`Template não encontrado: ${templatePath}`);
  process.exit(1);
}

if (existsSync(outPath) && !force) {
  console.error(
    `Já existe: ${outPath}\nUse --force para sobrescrever, ou passe outro caminho.`,
  );
  process.exit(1);
}

mkdirSync(dirname(outPath), { recursive: true });
copyFileSync(templatePath, outPath);

const importHint =
  outRel === DEFAULT_OUT || outRel.endsWith("styles/brand.css")
    ? '@import "./styles/brand.css";'
    : `@import "${outRel.startsWith(".") ? outRel : "./" + outRel}";`;

console.log(`Escrito: ${outPath}`);
console.log(`
No index.css, DEPOIS de @import "@cristian-israel/ilumea_tokens/tailwind":
  ${importHint}
`);
