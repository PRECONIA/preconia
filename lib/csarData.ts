/* Lecture serveur du CSAR (public/csar.json) pour les pages statiques (hub, fiches d'actes,
   table de correspondance) et le sitemap — même base que celle du moteur client, qui la
   charge par fetch. Ne pas importer côté client (node:fs). */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { buildCsarBase, type CsarBase, type CsarFile } from "@/lib/csar";

let cache: CsarBase | null = null;

export function getCsar(): CsarBase {
  if (!cache) {
    const f = JSON.parse(readFileSync(join(process.cwd(), "public", "csar.json"), "utf-8")) as CsarFile;
    cache = buildCsarBase(f);
  }
  return cache;
}
