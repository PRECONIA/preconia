#!/usr/bin/env node
/* Vérifie que le site répond sur TOUTES ses adresses publiques — à lancer avant et après la bascule
   d'hébergement (et utilisable pour préchauffer le cache des pages générées à la demande).

     node scripts/verifier-urls.mjs [base] [--parallele=8] [--limite=N]

   base : https://preconia.fr par défaut ; sur le serveur, http://127.0.0.1:3000.
   Contrôles :
     1. chaque adresse du sitemap répond 200 (les adresses https://preconia.fr/… sont réécrites sur la base) ;
     2. chaque redirection de next.config.ts répond 308 vers sa destination ;
     3. une adresse inexistante répond 404 (et pas 500) ;
     4. sur https://preconia.fr seulement : http → https et www → preconia.fr, chemin conservé.
   Code de sortie 1 au moindre écart. */

const CANONIQUE = "https://preconia.fr";
const args = process.argv.slice(2);
const opt = (nom, defaut) => {
  const a = args.find((x) => x.startsWith(`--${nom}=`));
  return a ? Number(a.split("=")[1]) : defaut;
};
const base = (args.find((x) => !x.startsWith("--")) ?? CANONIQUE).replace(/\/$/, "");
const PARALLELE = opt("parallele", 8);
const LIMITE = opt("limite", Infinity);

const ecarts = [];
const ecart = (quoi) => {
  ecarts.push(quoi);
  if (ecarts.length <= 30) console.log(`  ✗ ${quoi}`);
};

async function obtenir(url, { lire = true } = {}) {
  const t0 = performance.now();
  for (let essai = 1; ; essai++) {
    try {
      const r = await fetch(url, { redirect: "manual", headers: { "user-agent": "preconia-verifier-urls" } });
      if (lire) await r.arrayBuffer();
      else await r.body?.cancel();
      return { statut: r.status, location: r.headers.get("location"), ms: performance.now() - t0 };
    } catch (e) {
      if (essai >= 3) return { statut: 0, erreur: e.cause?.code ?? e.message, ms: performance.now() - t0 };
      await new Promise((ok) => setTimeout(ok, 500 * essai));
    }
  }
}

const quantile = (tri, q) => (tri.length ? tri[Math.min(tri.length - 1, Math.floor(q * tri.length))] : 0);

/* 1. Sitemap -------------------------------------------------------------------------------- */
console.log(`Base : ${base}`);
const rs = await fetch(`${base}/sitemap.xml`);
if (!rs.ok) {
  console.log(`✗ sitemap.xml : ${rs.status}`);
  process.exit(1);
}
const xml = await rs.text();
const toutes = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
const adresses = toutes.slice(0, LIMITE);
console.log(`\n1. Sitemap : ${toutes.length} adresses${adresses.length < toutes.length ? ` (${adresses.length} testées)` : ""}, ${PARALLELE} en parallèle`);

const durees = [];
const lentes = [];
let faites = 0;
const debut = performance.now();
let suivante = 0;
await Promise.all(
  Array.from({ length: PARALLELE }, async () => {
    while (suivante < adresses.length) {
      const adresse = adresses[suivante++];
      const url = adresse.startsWith(CANONIQUE) ? base + adresse.slice(CANONIQUE.length) : adresse;
      const r = await obtenir(url);
      durees.push(r.ms);
      lentes.push([r.ms, url]);
      if (r.statut !== 200) ecart(`${r.statut || r.erreur} ${url}${r.location ? ` → ${r.location}` : ""}`);
      if (++faites % 1000 === 0) {
        const s = (performance.now() - debut) / 1000;
        console.log(`  … ${faites}/${adresses.length} (${Math.round(faites / s)}/s)`);
      }
    }
  }),
);
durees.sort((a, b) => a - b);
console.log(
  `  ${adresses.length - ecarts.length}/${adresses.length} en 200 · médiane ${Math.round(quantile(durees, 0.5))} ms · p95 ${Math.round(quantile(durees, 0.95))} ms · ${Math.round((performance.now() - debut) / 1000)} s au total`,
);
lentes.sort((a, b) => b[0] - a[0]);
for (const [ms, url] of lentes.slice(0, 3)) console.log(`  plus lente : ${Math.round(ms)} ms ${url}`);

/* 2. Redirections de next.config.ts ------------------------------------------------------------ */
const nbAvant = ecarts.length;
const { default: config } = await import(new URL("../next.config.ts", import.meta.url));
const redirections = (await config.redirects()).filter((r) => !r.has && !r.source.includes(":"));
console.log(`\n2. Redirections : ${redirections.length}`);
for (const r of redirections) {
  const res = await obtenir(base + r.source, { lire: false });
  const cible = res.location ? new URL(res.location, base).pathname : null;
  if (res.statut !== 308 || cible !== r.destination) ecart(`${res.statut} ${r.source} → ${res.location ?? "(aucune)"} (attendu 308 → ${r.destination})`);
}
console.log(`  ${redirections.length - (ecarts.length - nbAvant)}/${redirections.length} conformes`);

/* 3. Page inexistante ----------------------------------------------------------------------------- */
const inconnue = await obtenir(`${base}/aide-codage/cim-10/zz-page-inexistante-verification`);
console.log(`\n3. Page inexistante : ${inconnue.statut}`);
if (inconnue.statut !== 404) ecart(`page inexistante : ${inconnue.statut} (attendu 404)`);

/* 4. Domaine public : http → https, www → preconia.fr ------------------------------------------- */
if (base === CANONIQUE) {
  console.log("\n4. Domaine public");
  for (const [depuis, vers] of [
    ["http://preconia.fr/aide-codage", "https://preconia.fr/aide-codage"],
    ["https://www.preconia.fr/aide-codage/lpp", "https://preconia.fr/aide-codage/lpp"],
    ["http://www.preconia.fr/scores", "https://www.preconia.fr/scores"],
  ]) {
    const r = await obtenir(depuis, { lire: false });
    const ok = [301, 308].includes(r.statut) && r.location === vers;
    console.log(`  ${ok ? "✓" : "✗"} ${depuis} → ${r.statut} ${r.location ?? ""}`);
    if (!ok) ecart(`${depuis} → ${r.statut} ${r.location} (attendu → ${vers})`);
  }
}

console.log(ecarts.length ? `\n✗ ${ecarts.length} écart(s).` : "\n✓ Tout est conforme.");
process.exit(ecarts.length ? 1 : 0);
