/** Test-only resolve hook: lets node load src/lib/*.ts that use extensionless or "@/" imports (as Next/tsconfig allow). */
import { existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";
const src = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "src");
export async function resolve(specifier, context, next) {
  let target = specifier;
  if (specifier.startsWith("@/")) target = pathToFileURL(path.join(src, specifier.slice(2))).href;
  else if ((specifier.startsWith("./") || specifier.startsWith("../")) && context.parentURL) target = new URL(specifier, context.parentURL).href;
  else return next(specifier, context);
  if (!/\.[cm]?[jt]sx?$|\.json$/.test(target)) {
    for (const ext of [".ts", "/index.ts"]) {
      if (existsSync(fileURLToPath(target + ext))) return next(target + ext, context);
    }
  }
  return next(target, context);
}
