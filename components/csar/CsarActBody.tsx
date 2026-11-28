/* Contenu d'un acte CSAR (définition, description, CIF, exclusions, modalités, modulateurs,
   règles du guide, anciens codes CSARR). Composant de présentation sans état : rendu serveur
   sur la fiche de l'acte, rendu client dans le volet déplié du moteur. */

import type { CsarAct, CsarBase } from "@/lib/csar";
import { modulateursParType, reglesActe } from "@/lib/csar";

type BaseLite = Pick<CsarBase, "modulateurs" | "byCode">;

function Puces({ texte }: { texte: string }) {
  const lignes = texte.split("\n").filter(Boolean);
  if (lignes.length === 1 && !/^[-–•]\s/.test(lignes[0])) return <p className="text-[13.5px] leading-relaxed text-ink">{lignes[0]}</p>;
  return (
    <ul className="space-y-1 text-[13.5px] leading-relaxed text-ink">
      {lignes.map((l, i) => (
        <li key={i} className="flex gap-2">
          <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-[#7c3aed]" />
          <span>{l.replace(/^[-–•]\s*/, "")}</span>
        </li>
      ))}
    </ul>
  );
}

function Bloc({ titre, children }: { titre: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5b21b6]">{titre}</h3>
      {children}
    </div>
  );
}

export function CsarActBody({
  act,
  base,
  codeLink,
  titreNiveau = "h3",
}: {
  act: CsarAct;
  base: BaseLite;
  /** rendu d'un code cliquable (lien vers la fiche ou bouton de recherche) */
  codeLink: (code: string, label?: string) => React.ReactNode;
  titreNiveau?: "h2" | "h3";
}) {
  const mods = modulateursParType(act, base);
  const regles = reglesActe(act);
  const H = titreNiveau;
  return (
    <div className="grid gap-5">
      {act.definition && (
        <Bloc titre="Définition">
          <Puces texte={act.definition} />
        </Bloc>
      )}
      {act.description && (
        <Bloc titre="Description (contenu de l'acte)">
          <Puces texte={act.description} />
        </Bloc>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        {act.cif && (
          <Bloc titre={act.chapitre === "11" || act.chapitre === "09" ? "Composante CIF" : "Fonction CIF"}>
            <p className="text-[13px] leading-relaxed text-ink">{act.cif}</p>
          </Bloc>
        )}
        {act.exclusions.length > 0 && (
          <Bloc titre="À l'exclusion de">
            <ul className="space-y-1">
              {act.exclusions.map((x) => (
                <li key={x} className="flex items-start gap-2 text-[13px] leading-snug">
                  {codeLink(x)}
                  <span className="text-ink-soft">{base.byCode.get(x)?.label}</span>
                </li>
              ))}
            </ul>
          </Bloc>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Bloc titre="Modalités de réalisation">
          <ul className="space-y-1 text-[13px] text-ink">
            <li>
              Collective :{" "}
              {act.collective ? (
                <b className="text-[#047857]">autorisée</b>
              ) : (
                <span className="text-ink-soft">non prévue pour cet acte</span>
              )}
            </li>
            <li>
              Pluriprofessionnelle : <b className="text-[#047857]">autorisée</b>{" "}
              <span className="text-ink-soft">(tous les actes)</span>
            </li>
          </ul>
        </Bloc>
        <Bloc titre="Modulateurs autorisés">
          {mods.length === 0 ? (
            <p className="text-[13px] text-ink-soft">Aucun modulateur pour cet acte.</p>
          ) : (
            <ul className="space-y-1.5">
              {mods.map((g) => (
                <li key={g.type} className="text-[13px] leading-snug text-ink">
                  <span className="mr-1.5 text-ink-soft">{g.type} :</span>
                  {g.items.map((m) => (
                    <span
                      key={m.code}
                      title={m.label}
                      className="mr-1 inline-block rounded bg-[#f3e8ff] px-1.5 py-0.5 font-mono text-[11.5px] font-semibold text-[#6b21a8]"
                    >
                      {m.code}
                    </span>
                  ))}
                </li>
              ))}
            </ul>
          )}
        </Bloc>
      </div>

      {regles.length > 0 && (
        <Bloc titre="Règles de codage (guide ATIH)">
          <ul className="space-y-1 text-[13px] leading-relaxed text-ink">
            {regles.map((r) => (
              <li key={r} className="flex gap-2">
                <span className="text-amber">▸</span>
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </Bloc>
      )}

      <div>
        <H className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5b21b6]">
          {act.csarr.length > 0
            ? `Anciens codes CSARR remplacés (${act.csarr.length})`
            : "Anciens codes CSARR"}
        </H>
        {act.csarr.length === 0 ? (
          <p className="text-[13px] text-ink-soft">Acte créé par le CSAR, sans équivalent dans le CSARR.</p>
        ) : (
          <ul className="max-h-[260px] space-y-1 overflow-y-auto pr-1">
            {act.csarr.map((c) => (
              <li key={c.code} className="flex items-start gap-2 text-[12.5px] leading-snug">
                <span className="mt-px shrink-0 rounded bg-[#f1f5f9] px-1.5 py-0.5 font-mono text-[11.5px] font-semibold text-[#334155]">
                  {c.code}
                </span>
                <span className="text-ink-soft">{c.label}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
