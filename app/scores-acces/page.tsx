import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { BarreModules } from "@/components/preconia/BarreModules";
import { Logo } from "@/components/preconia/Logo";
import { suiteSure } from "@/lib/scores/acces";

/* Écran « en construction » de PRECONIA Scores, servi par le proxy à la place des pages du
   module tant que l'accès n'est pas ouvert. Formulaire sans JavaScript (POST vers /verifier). */

export const metadata: Metadata = {
  title: { absolute: "PRECONIA Scores — en construction" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#5c2a06" };

export default async function ScoresAcces({ searchParams }: { searchParams: Promise<{ suite?: string; erreur?: string }> }) {
  const { suite, erreur } = await searchParams;
  return (
    <div className="sc-page">
      <BarreModules />
      <main className="relative z-10 mx-auto flex min-h-[78vh] max-w-[520px] flex-col justify-center px-5 py-12">
        <div className="sc-panel overflow-hidden">
          <div className="h-[3px] bg-gradient-to-r from-[#3b1a05] via-[#92400e] to-[#d97706]" />
          <div className="px-6 py-8 text-center sm:px-8">
            <Logo variant="ambre" className="mx-auto h-16 w-16 drop-shadow-sm" />
            <div className="mt-4 text-[20px] font-bold tracking-tight text-[#3b1a05]">
              PRECONIA{" "}<span className="text-[#b45309]">Scores</span>
            </div>
            <span className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#fef3c7] px-3 py-1 text-[12px] font-semibold text-[#92400e] ring-1 ring-[#d97706]/40">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#d97706]" aria-hidden />
              En construction
            </span>
            <h1 className="mt-4 text-[22px] font-bold leading-tight tracking-tight text-[#3b1a05]">Module en cours de préparation</h1>
            <p className="mx-auto mt-2 max-w-[42ch] text-[14px] leading-relaxed text-ink-soft">
              Les échelles, scores et tests cliniques de PRECONIA ne sont pas encore ouverts au public. L&apos;accès est réservé
              pendant leur relecture.
            </p>

            <form method="post" action="/scores-acces/verifier" className="mx-auto mt-6 grid max-w-[320px] gap-2.5 text-left">
              <input type="hidden" name="suite" value={suiteSure(suite)} />
              <label htmlFor="mdp" className="text-[12.5px] font-semibold text-[#3b1a05]">
                Mot de passe
              </label>
              <input
                id="mdp"
                name="mdp"
                type="password"
                required
                autoComplete="current-password"
                autoFocus
                aria-invalid={erreur ? true : undefined}
                aria-describedby={erreur ? "mdp-erreur" : undefined}
                className={`sc-search px-4 py-3 text-[15px] ${erreur ? "!border-rose-500" : ""}`}
              />
              {erreur && (
                <p id="mdp-erreur" className="text-[12.5px] text-rose-700">
                  Mot de passe incorrect.
                </p>
              )}
              <button type="submit" className="sc-btn mt-1 rounded-xl px-4 py-3 text-[14px] font-semibold text-white">
                Accéder au module
              </button>
            </form>
          </div>
        </div>
        <p className="mt-6 text-center text-[13px] text-ink-soft">
          En attendant :{" "}
          <Link href="/preconia" className="font-semibold text-[#92400e] underline-offset-2 hover:underline">
            préconisation VPH
          </Link>
          {" "}·{" "}
          <Link href="/aide-codage" className="font-semibold text-[#92400e] underline-offset-2 hover:underline">
            aide au codage
          </Link>
          {" "}·{" "}
          <Link href="/aide-codage-csar" className="font-semibold text-[#92400e] underline-offset-2 hover:underline">
            CSAR
          </Link>
        </p>
      </main>
    </div>
  );
}
