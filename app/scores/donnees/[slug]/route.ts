import { getScore, SCORES } from "@/lib/scores/catalogue";

/* Définition d'un instrument au format JSON, générée au build : le moteur de recherche du hub
   la charge à la demande quand on déplie un résultat (rien n'alourdit le chargement initial). */

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return SCORES.map((s) => ({ slug: s.slug }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = getScore(slug);
  if (!d) return new Response("Instrument inconnu", { status: 404 });
  return Response.json(d, { headers: { "Cache-Control": "public, max-age=3600" } });
}
