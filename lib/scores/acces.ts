/* Accès réservé au module PRECONIA Scores pendant sa construction.
   Le mot de passe n'est pas stocké : la vérification dérive un jeton du mot de passe saisi
   (SHA-256 salé), le dépose dans un cookie httpOnly, et seule l'empreinte de ce jeton figure
   ici. Le proxy (proxy.ts) recalcule l'empreinte du cookie à chaque requête vers /scores.
   Pour ouvrir le module au public : retirer l'entrée « /scores » du matcher de proxy.ts. */

export const COOKIE_ACCES = "preconia_scores";
export const DUREE_ACCES = 60 * 60 * 24 * 30; // 30 jours

/** Empreinte SHA-256 du jeton attendu (jeton = SHA-256("preconia-scores-acces:" + mot de passe)). */
const EMPREINTE_JETON = "b976563e8c4a198c314607beae2ace4285a32fa04e012beec3eb2970b8b0e86d";

async function sha256(texte: string): Promise<string> {
  const octets = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texte));
  return Array.from(new Uint8Array(octets), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Jeton à déposer dans le cookie si le mot de passe est correct, sinon null. */
export async function jetonPour(motDePasse: string): Promise<string | null> {
  const jeton = await sha256(`preconia-scores-acces:${motDePasse.trim()}`);
  return (await sha256(jeton)) === EMPREINTE_JETON ? jeton : null;
}

/** Le cookie présenté ouvre-t-il l'accès ? */
export async function jetonValide(jeton: string | undefined): Promise<boolean> {
  return !!jeton && /^[0-9a-f]{64}$/.test(jeton) && (await sha256(jeton)) === EMPREINTE_JETON;
}

/** Destination après connexion : uniquement une page du module (pas de redirection ouverte). */
export const suiteSure = (suite: string | null | undefined) =>
  suite && /^\/scores(\/[a-z0-9-]+)?(\?[^#]*)?(#[a-z0-9-]*)?$/i.test(suite) ? suite : "/scores";
