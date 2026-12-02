import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { ActionsCode } from "@/components/preconia/ActionsCode";
import { CarteNavy, CodageGuideFooter, CodageHeader } from "@/components/preconia/CodageSeoChrome";
import { CopieCodes } from "@/components/preconia/CopieCodes";
import { BoutonCode, FilLpp, LigneCode, filLpp, lppJsonLd } from "@/components/preconia/LppChrome";
import { deviceIndicationsByCode, evaluators, ficheTechniqueByCode, modes, papRegions, prescribers } from "@/lib/data";
import { aSaPage, eur, famillePubliee, hrefCode, hrefFamille, hrefTitre, marqueFabricant, tarifTexte, type CodeLpp } from "@/lib/lppArbre";
import { contexteVph, dateFr, detailT4, getLpp, nomVph, type ContexteVph } from "@/lib/lppData";

/* Une page par code de référence du Titre IV de la LPP (véhicules pour handicapés physiques) :
   données officielles (tarif, date d'effet, arrêté, accord préalable, codes fabricant,
   historique) et, quand le code relève de la nomenclature VPH 2025, les données de préconisation
   de PRECONIA (catégorie, prescripteur habilité, évaluation, indications, spécifications
   techniques, forfaits associés). Les autres codes LPP renvoient (308) vers la page qui les
   présente : générique, famille ou titre. */

export const dynamicParams = true;
export function generateStaticParams() {
  return getLpp()
    .codes.filter(aSaPage)
    .map((c) => ({ code: c.code }));
}
export const viewport: Viewport = { themeColor: "#16324f" };

function trouve(code: string): CodeLpp | undefined {
  return getLpp().parCode.get(code);
}

function resume(c: CodeLpp, nom: string): string {
  const d = detailT4(c.code);
  const nb = getLpp().fabricants.get(c.code)?.length ?? 0;
  const parts = [
    `Code LPP ${c.code} : ${nom}.`,
    c.devis ? "Prise en charge sur devis" : `Tarif ${tarifTexte(c)}`,
    c.ap ? "accord préalable requis" : "sans accord préalable",
  ];
  let t = `${parts[0]} ${parts[1]}, ${parts[2]}${d?.debut ? `, en vigueur depuis le ${dateFr(d.debut)}` : ""}.`;
  if (nb) t += ` ${nb} code${nb > 1 ? "s" : ""} fabricant.`;
  if (contexteVph(c.code)?.type === "categorie") t += " Prescripteur habilité, indications et forfaits associés.";
  return t;
}

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }): Promise<Metadata> {
  const { code } = await params;
  const c = trouve(code);
  if (!c || !aSaPage(c)) return {};
  const nom = nomVph(c.code, c.label);
  const court = nom.length > 72 ? nom.slice(0, 70).trimEnd() + "…" : nom;
  const title = `${court} : code LPP ${c.code}`;
  const description = resume(c, nom).slice(0, 300);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/aide-codage/lpp/${c.code}` },
    keywords: [c.code, `code LPP ${c.code}`, `LPP ${c.code}`, "code LPP fauteuil roulant", "VPH"],
    openGraph: { title, description, url: `https://preconia.fr/aide-codage/lpp/${c.code}`, siteName: "PRECONIA", type: "article", locale: "fr_FR" },
  };
}

function Case({ titre, children, accent = false }: { titre: string; children: React.ReactNode; accent?: boolean }) {
  return (
    <div className="rounded-xl border border-line bg-white/80 px-4 py-3">
      <dt className="text-[11px] font-semibold uppercase tracking-wide text-ink-soft">{titre}</dt>
      <dd className={`mt-1 text-[15px] font-semibold ${accent ? "text-amber" : "text-[#0c2740]"}`}>{children}</dd>
    </div>
  );
}

/** Lien vers la fiche d'un autre code du Titre IV (code + libellé lisible). */
function LienCode({ code }: { code: string }) {
  const c = trouve(code);
  if (!c) return <span className="font-mono">{code}</span>;
  return (
    <Link href={hrefCode(getLpp(), c)} className="group inline-flex items-baseline gap-1.5 text-[#0c2740]">
      <span className="font-mono text-[12.5px] font-semibold">{c.code}</span>
      <span className="underline-offset-2 group-hover:underline">{nomVph(c.code, c.label)}</span>
      <span className="font-mono text-[12px] text-ink-soft">· {tarifTexte(c)}</span>
    </Link>
  );
}

function BlocVph({ ctx, code }: { ctx: ContexteVph; code: string }) {
  if (ctx.type === "categorie") {
    const d = ctx.device;
    const indication = deviceIndicationsByCode[d.code]?.[ctx.mode === "lld" ? "LLD" : "ACHAT"];
    const fiche = ficheTechniqueByCode[d.code]?.rows ?? [];
    const lies: { label: string; code?: string }[] = [
      { label: "Achat neuf", code: ctx.achat },
      { label: "Remis en bon état d'usage (RBEU)", code: ctx.rbeu },
      { label: "Location longue durée (forfait trimestriel)", code: ctx.lld },
      { label: "Première mise à disposition (MAD1)", code: ctx.mad?.premiere },
      { label: "Mise à disposition en renouvellement (MAD2)", code: ctx.mad?.renouvellement },
    ].filter((l) => l.code && l.code !== code);
    return (
      <>
        <dl className="mt-3 grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-ink-soft">Catégorie</dt>
            <dd className="mt-0.5 text-[14px] text-ink">
              <span className="font-mono font-semibold">{ctx.jeton}</span> — {d.name}
              <span className="text-ink-soft"> · famille {d.family.toLowerCase()}</span>
              {ctx.classe && (
                <span className="mt-1 block text-[13px] text-ink-soft">
                  <b className="text-ink">{ctx.classe.label}</b> : {ctx.classe.desc}
                  {ctx.classe.route && <span className="ml-1 font-semibold text-amber">Soumis au code de la route.</span>}
                </span>
              )}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-ink-soft">Prescripteur habilité</dt>
            <dd className="mt-0.5 text-[13px] leading-relaxed text-ink">{prescribers[d.presc]}</dd>
          </div>
          <div>
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-ink-soft">Évaluation et préconisation</dt>
            <dd className="mt-0.5 text-[13px] leading-relaxed text-ink">{evaluators[d.eval]}</dd>
          </div>
          <div>
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-ink-soft">Modes de prise en charge</dt>
            <dd className="mt-0.5 text-[13px] text-ink">{d.modes.map((m) => modes[m]?.label ?? m).join(" · ")}</dd>
          </div>
          {indication && (
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-ink-soft">
                Indication {ctx.mode === "lld" ? "(location longue durée)" : "(achat)"}
              </dt>
              <dd className="mt-0.5 text-[13px] leading-relaxed text-ink">{indication}</dd>
            </div>
          )}
        </dl>
        {lies.length > 0 && (
          <div className="mt-4">
            <h3 className="text-[11px] font-semibold uppercase tracking-wide text-ink-soft">Codes associés à la catégorie</h3>
            <ul className="mt-1.5 space-y-1 text-[13px]">
              {lies.map((l) => (
                <li key={l.label} className="flex flex-wrap items-baseline gap-x-2">
                  <span className="text-ink-soft">{l.label} :</span>
                  <LienCode code={l.code!} />
                </li>
              ))}
            </ul>
          </div>
        )}
        {fiche.length > 0 && (
          <details className="group mt-4 rounded-xl border border-line-soft bg-white/60 px-4 py-2.5">
            <summary className="cursor-pointer list-none text-[13px] font-semibold text-[#0c2740]">
              <span className="mr-1.5 inline-block text-[#0ea5e9] transition-transform group-open:rotate-90">›</span>
              Spécifications techniques minimales ({d.code}, arrêté du 6 février 2025)
            </summary>
            <dl className="mt-2 divide-y divide-line-soft text-[12.5px]">
              {fiche.map((r) => (
                <div key={r.k} className="grid gap-1 py-1.5 sm:grid-cols-[180px_1fr]">
                  <dt className="font-semibold text-ink">{r.k}</dt>
                  <dd className="leading-relaxed text-ink-soft">{r.v}</dd>
                </div>
              ))}
            </dl>
          </details>
        )}
      </>
    );
  }
  if (ctx.type === "mad")
    return (
      <p className="mt-2 text-[13.5px] leading-relaxed text-ink">
        Forfait de {ctx.premiere ? "première mise à disposition (MAD1)" : "mise à disposition en renouvellement à l'identique (MAD2)"},
        niveau {ctx.niveau} : il s&apos;applique aux catégories{" "}
        {ctx.devices.map((d, i) => (
          <span key={d.code}>
            {i > 0 && ", "}
            <span className="font-mono font-semibold">{d.code}</span> ({d.name.toLowerCase()})
          </span>
        ))}
        . PRECONIA l&apos;ajoute automatiquement à la synthèse selon la catégorie préconisée.
      </p>
    );
  if (ctx.type === "sav")
    return (
      <p className="mt-2 text-[13.5px] leading-relaxed text-ink">
        Prestation de réparation (service après-vente) des VPH, reprise dans la synthèse PRECONIA avec les forfaits de la catégorie
        préconisée.
      </p>
    );
  if (ctx.type === "adjonction")
    return (
      <div className="mt-2 text-[13.5px] leading-relaxed text-ink">
        <p>
          Adjonction proposée par PRECONIA dans le groupe « {ctx.groupe} ».{" "}
          {ctx.adj.exclusiveGroup === "aap" && (
            <b className="text-amber">Les deux codes d&apos;aide à la propulsion ne sont pas cumulables entre eux ni avec un fauteuil électrique. </b>
          )}
          Compatible avec :
        </p>
        <ul className="mt-1.5 flex flex-wrap gap-1.5">
          {ctx.compat.map((d) => (
            <li key={d.code} className="rounded-lg bg-[#f0f9ff] px-2 py-0.5 text-[12.5px]">
              <span className="font-mono font-semibold">{d.code}</span> · {d.name}
            </li>
          ))}
        </ul>
      </div>
    );
  const regions = papRegions.filter((r) => r.forfait === ctx.forfait).map((r) => r.name.toLowerCase());
  return (
    <p className="mt-2 text-[13.5px] leading-relaxed text-ink">
      {ctx.label}. PRECONIA le déduit automatiquement : il est facturé dès que la préconisation comporte au moins un produit d&apos;aide
      au positionnement (PAP) des régions {regions.join(", ")}, et jamais sans PAP correspondant.
    </p>
  );
}

export default async function CodeLppPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const arbre = getLpp();
  const c = trouve(code);
  if (!c) notFound();
  if (!aSaPage(c)) permanentRedirect(hrefCode(arbre, c));
  const d = detailT4(c.code);
  const nom = nomVph(c.code, c.label);
  const ctx = contexteVph(c.code);
  const variantes = arbre.fabricants.get(c.code) ?? [];
  const fam = famillePubliee(arbre, c.fam);
  const voisins = arbre.codes.filter((x) => aSaPage(x) && x.code !== c.code && x.fam === c.fam).slice(0, 14);
  const etapes = filLpp(arbre, c.fam, 4);
  const url = `https://preconia.fr/aide-codage/lpp/${c.code}`;
  const historique = (d?.historique ?? []).slice().reverse();

  return (
    <div className="cc-page">
      <CodageHeader current="lpp" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            lppJsonLd({ url, name: `${c.code} — ${nom}`, description: resume(c, nom), etapes, courant: c.code, terme: { code: c.code, name: c.label } }),
          ),
        }}
      />
      <main className="relative z-10 mx-auto max-w-[880px] px-5 pb-20 pt-8">
        <FilLpp etapes={etapes} courant={c.code} />
        <div className="cc-panel overflow-hidden">
          <div className="h-[3px] bg-gradient-to-r from-[#0c2740] via-[#1d4e7c] to-[#38bdf8]" />
          <div className="px-5 py-6 sm:px-7">
            <div className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#0ea5e9]">
              Code LPP · Titre IV · {arbre.version.replace("LPP — base ", "")}
            </div>
            <h1 className="mt-2 text-[24px] font-bold leading-tight tracking-tight text-[#0c2740] sm:text-[30px]">
              <span className="mr-3 font-mono">{c.code}</span>
              <span className="text-[19px] font-semibold sm:text-[22px]">{nom}</span>
            </h1>
            {nom !== c.label && (
              <p className="mt-2 text-[12.5px] text-ink-soft">
                Désignation officielle : <span className="uppercase tracking-wide">{c.label}</span>
              </p>
            )}
            <ActionsCode base="lpp" code={c.code} label={c.label} className="mt-4" />

            <dl className="mt-6 grid gap-3 sm:grid-cols-2">
              <Case titre="Tarif de responsabilité">
                <span className="font-mono text-[18px]">{tarifTexte(c)}</span>
              </Case>
              <Case titre="Accord préalable" accent={c.ap}>
                {c.ap ? "Requis (entente préalable)" : "Non requis"}
              </Case>
              {d?.debut && (
                <Case titre="En vigueur depuis le">
                  {dateFr(d.debut)}
                  {d.arrete && (
                    <span className="mt-0.5 block text-[12px] font-normal text-ink-soft">
                      Arrêté du {dateFr(d.arrete)}
                      {d.jo ? `, JO du ${dateFr(d.jo)}` : ""}
                    </span>
                  )}
                </Case>
              )}
              {d?.plv ? (
                <Case titre="Prix limite de vente">
                  <span className="font-mono">{eur(d.plv)}</span>
                </Case>
              ) : (
                <Case titre="Codes fabricant">{variantes.length ? `${variantes.length} (détail ci-dessous)` : "Aucun"}</Case>
              )}
              {d?.ageMax ? <Case titre="Âge maximal (base LPP)">{d.ageMax} ans</Case> : null}
              {d?.suivant && (
                <Case titre={`Nouveau tarif au ${dateFr(d.suivant.debut)}`}>
                  <span className="font-mono">{eur(d.suivant.tarif)}</span>
                </Case>
              )}
              {d?.finPrevue && <Case titre="Fin de prise en charge prévue">{dateFr(d.finPrevue)}</Case>}
            </dl>
          </div>
        </div>

        {ctx && (
          <CarteNavy>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-[15px] font-semibold text-[#0c2740]">Dans la préconisation VPH</h2>
              <span className="text-[11.5px] text-ink-soft">Nomenclature VPH, arrêté du 6 février 2025</span>
            </div>
            <BlocVph ctx={ctx} code={c.code} />
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link href="/preconia" className="cc-btn rounded-xl px-4 py-2.5 text-[13.5px] font-semibold text-white">
                Préconiser un VPH avec PRECONIA →
              </Link>
              <Link href="/prescription-fauteuil-roulant" className="text-[13px] font-semibold text-[#1d4e7c] underline-offset-2 hover:underline">
                Qui prescrit quoi : le guide de prescription
              </Link>
            </div>
          </CarteNavy>
        )}

        {variantes.length > 0 && (
          <section id="fabricants" className="scroll-mt-28">
            <CarteNavy>
              <h2 className="text-[15px] font-semibold text-[#0c2740]">
                Codes fabricant ({variantes.length})
              </h2>
              <p className="mt-1 text-[12.5px] leading-relaxed text-ink-soft">
                Chaque fabricant a reçu un code individuel pour ce produit : c&apos;est ce code qui est porté sur la facture. Cliquez un code
                pour le copier.
              </p>
              <CopieCodes>
                <ul className="mt-3 grid gap-x-6 sm:grid-cols-2">
                  {variantes.map((v) => (
                    <li
                      key={v.code}
                      id={`c${v.code}`}
                      className="flex scroll-mt-32 items-center gap-2.5 border-b border-line-soft py-1.5 text-[13px] target:bg-[#e0f2fe]/70"
                    >
                      <BoutonCode code={v.code} />
                      <span className="min-w-0 flex-1 truncate text-ink" title={v.label}>
                        {marqueFabricant(v, c)}
                      </span>
                      {v.tarif !== c.tarif && <span className="font-mono text-[12px] text-ink-soft">{tarifTexte(v)}</span>}
                    </li>
                  ))}
                </ul>
              </CopieCodes>
            </CarteNavy>
          </section>
        )}

        {historique.length > 1 && (
          <CarteNavy>
            <h2 className="text-[15px] font-semibold text-[#0c2740]">Historique des tarifs</h2>
            <table className="mt-3 w-full text-left text-[13px]">
              <thead className="text-[11px] uppercase tracking-wide text-ink-soft">
                <tr>
                  <th className="py-1 font-semibold">Du</th>
                  <th className="py-1 font-semibold">Au</th>
                  <th className="py-1 text-right font-semibold">Tarif</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {historique.map(([du, au, t]) => (
                  <tr key={du}>
                    <td className="py-1.5">{dateFr(du)}</td>
                    <td className="py-1.5 text-ink-soft">{au ? dateFr(au) : "en vigueur"}</td>
                    <td className="py-1.5 text-right font-mono">{t == null ? "Sur devis" : eur(t)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CarteNavy>
        )}

        {(d?.incompatibles.length ?? 0) > 0 && (
          <CarteNavy>
            <h2 className="text-[15px] font-semibold text-[#0c2740]">Codes incompatibles (réglementairement)</h2>
            <CopieCodes>
              <ul className="mt-2 divide-y divide-line-soft">
                {d!.incompatibles.map((k) => trouve(k)).filter((x): x is CodeLpp => !!x).map((x) => (
                  <LigneCode key={x.code} c={x} arbre={arbre} />
                ))}
              </ul>
            </CopieCodes>
          </CarteNavy>
        )}

        {voisins.length > 0 && (
          <CarteNavy>
            <h2 className="text-[15px] font-semibold text-[#0c2740]">Dans la même famille</h2>
            <ul className="mt-2 divide-y divide-line-soft">
              {voisins.map((v) => (
                <li key={v.code}>
                  <Link href={`/aide-codage/lpp/${v.code}`} className="flex items-start gap-3 py-2 hover:bg-[#e0f2fe]/40">
                    <span className="shrink-0 rounded bg-[#e0f2fe] px-1.5 py-0.5 font-mono text-[12px] font-semibold text-[#0c4a6e]">{v.code}</span>
                    <span className="min-w-0 flex-1 text-[13.5px] leading-snug text-ink">{nomVph(v.code, v.label)}</span>
                    <span className="shrink-0 font-mono text-[12.5px] text-ink-soft">{tarifTexte(v)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </CarteNavy>
        )}

        <div className="mt-6 flex flex-wrap justify-between gap-3 text-[13px]">
          <Link href={fam ? hrefFamille(fam) : hrefTitre(4)} className="font-semibold text-[#1d4e7c] hover:underline">
            ← {fam ? fam.titre : "Titre IV de la LPP"}
          </Link>
          <Link href="/aide-codage/lpp" className="cc-btn rounded-xl px-4 py-2 font-semibold text-white">
            Rechercher un autre code LPP
          </Link>
        </div>
        <CodageGuideFooter source={`${arbre.version}, Assurance maladie ; tarifs indicatifs`} />
      </main>
    </div>
  );
}
