import type { Metadata } from "next";
import Link from "next/link";
import { OppositionMesure } from "@/components/preconia/OppositionMesure";
import { Fiche, PageLegale, Section, lienTexte } from "@/components/preconia/PageLegale";
import { CONSERVATION, EDITEUR, HEBERGEUR, MESSAGERIE, NOM_EDITEUR } from "@/lib/editeur";

/* Politique de protection des données personnelles — RGPD (règlement (UE) 2016/679), art. 12 à 14
   et 21 ; loi n° 78-17 du 6 janvier 1978 (Informatique et Libertés), art. 82 (traceurs) et 85
   (directives post mortem) ; lignes directrices et recommandation « cookies et autres traceurs » de
   la CNIL (délibérations n° 2020-091 et 2020-092) et conditions d'exemption de consentement de la
   mesure d'audience. Inventaire exhaustif tenu à jour avec docs/rgpd/registre-des-traitements.md :
   tout nouveau traitement (comptes, newsletter, service tiers…) doit d'abord y être décrit. */

export const metadata: Metadata = {
  title: "Données personnelles et cookies (RGPD) — PRECONIA",
  description:
    "Comment PRECONIA protège vos données : aucune donnée patient, aucun cookie, mesure d'audience anonyme hébergée en France et refusable en un clic, journaux techniques effacés automatiquement. Vos droits et comment les exercer.",
  alternates: { canonical: "/donnees-personnelles" },
};

const Essentiel = ({ titre, children }: { titre: string; children: React.ReactNode }) => (
  <li className="rounded-xl border border-line-soft bg-white/60 px-4 py-3">
    <div className="text-[13.5px] font-semibold text-ink">{titre}</div>
    <div className="mt-0.5 text-[13px] leading-relaxed text-ink-soft">{children}</div>
  </li>
);

const contact = (
  <>
    <Link href="/contact" className={lienTexte}>
      formulaire de contact
    </Link>{" "}
    ou{" "}
    <a href={`mailto:${EDITEUR.email}`} className={lienTexte}>
      {EDITEUR.email}
    </a>
  </>
);

export default function DonneesPersonnellesPage() {
  return (
    <PageLegale
      surtitre="PRECONIA · Protection des données (RGPD)"
      titre="Données personnelles et cookies"
      chapo={
        <>
          PRECONIA est conçu pour collecter <b>le moins de données possible</b> : pas de compte, pas de
          cookie, pas de publicité, aucune donnée patient. Cette page décrit, de façon exhaustive, les
          seules données personnelles traitées lorsque vous utilisez le site, pourquoi, combien de
          temps, et comment exercer vos droits, conformément au règlement général sur la protection des
          données (RGPD) et à la loi Informatique et Libertés.
        </>
      }
    >
      {/* Premier niveau d'information (approche « par niveaux » recommandée par la CNIL) */}
      <section aria-labelledby="essentiel-titre" className="mt-6">
        <h2 id="essentiel-titre" className="text-[11px] font-semibold uppercase tracking-[0.16em] text-petrol">
          L&apos;essentiel
        </h2>
        <ul className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
          <Essentiel titre="Aucune donnée patient">
            Parcours VPH, fiches, scores et recherches de codes sont traités dans votre navigateur ; rien
            de ce que vous saisissez n&apos;est envoyé à nos serveurs.
          </Essentiel>
          <Essentiel titre="Aucun cookie, aucun service tiers">
            Ni publicité, ni réseau social intégré, ni police ou vidéo chargée depuis un autre site :
            tout est servi par preconia.fr.
          </Essentiel>
          <Essentiel titre="Une mesure d'audience anonyme, en France">
            Sans cookie, sans adresse IP conservée, réservée à l&apos;éditeur, refusable en un clic{" "}
            <a href="#mesure-audience" className={lienTexte}>
              ci-dessous
            </a>
            .
          </Essentiel>
          <Essentiel titre="Des journaux techniques effacés automatiquement">
            Comme tout serveur web, le nôtre note les connexions, pour la sécurité : {CONSERVATION.journaux}{" "}
            au plus pour le journal d&apos;accès, {CONSERVATION.systeme} pour les journaux système.
          </Essentiel>
        </ul>
      </section>

      <Section id="responsable" titre="1. Responsable du traitement">
        <Fiche
          lignes={[
            ["Responsable", <>{NOM_EDITEUR}, éditeur de PRECONIA</>],
            ["Contact", contact],
          ]}
        />
        <p>
          Aucun délégué à la protection des données n&apos;a été désigné, cette désignation
          n&apos;étant pas obligatoire pour PRECONIA (RGPD, art. 37) : toute question relative à vos
          données est traitée directement par le responsable, aux coordonnées ci-dessus.
        </p>
      </Section>

      <Section id="sans-donnees" titre="2. Ce que PRECONIA ne collecte pas">
        <p>
          Les informations que vous saisissez dans les outils — profil fonctionnel et choix du parcours
          de préconisation, réponses aux échelles et scores, recherches dans les nomenclatures, contenu
          des fiches — sont traitées <b className="text-ink">uniquement dans votre navigateur</b>. Elles ne
          sont ni transmises à nos serveurs, ni enregistrées, et disparaissent à la fermeture de la
          page. Les fiches PDF sont générées sur votre appareil. Les bases de codes sont téléchargées
          puis interrogées localement : vos recherches ne nous parviennent pas.
        </p>
        <p>
          PRECONIA ne propose pas de compte utilisateur, ne vend, ne loue ni ne cède aucune donnée,
          n&apos;affiche pas de publicité et n&apos;intègre aucun contenu de réseau social : le lien
          vers Instagram est un simple lien, qui ne transmet rien tant que vous ne cliquez pas dessus.
          Aucune donnée n&apos;est obligatoire pour utiliser le site.
        </p>
      </Section>

      <Section id="traitements" titre="3. Les traitements mis en œuvre">
        <p>
          Seuls les quatre traitements suivants concernent des données personnelles. Aucun ne donne lieu
          à une décision automatisée ni à un profilage (RGPD, art. 22).
        </p>

        <h3 id="journaux" className="scroll-mt-6 pt-2 text-left text-[15px] font-semibold text-ink">
          3.1 Journaux techniques du serveur
        </h3>
        <Fiche
          lignes={[
            ["Finalité", "Faire fonctionner le site, en assurer la sécurité et la disponibilité (détection des erreurs, des abus et des attaques)."],
            [
              "Données",
              <>
                Journal d&apos;accès : adresse IP, date et heure, page ou fichier demandé, code de
                réponse, volume transféré, navigateur et système (« user-agent »), page de provenance.
                Journaux système du serveur (erreurs de connexion chiffrée, accès d&apos;administration,
                pare-feu) : adresse IP, date et heure, nature de l&apos;événement.
              </>,
            ],
            ["Base légale", "Intérêt légitime de l'éditeur à sécuriser son service (RGPD, art. 6.1.f)."],
            [
              "Durée",
              `Journal d'accès : ${CONSERVATION.journaux} au plus ; journaux système : ${CONSERVATION.systeme} au plus ; puis effacement automatique.`,
            ],
            ["Destinataires", <>L&apos;éditeur seul ; l&apos;hébergeur {HEBERGEUR.nom}, en qualité de sous-traitant.</>],
          ]}
        />

        <h3 id="mesure-audience" className="scroll-mt-6 pt-3 text-left text-[15px] font-semibold text-ink">
          3.2 Mesure d&apos;audience
        </h3>
        <p>
          PRECONIA mesure sa fréquentation avec <b className="text-ink">Umami</b>, un logiciel libre
          installé sur son propre serveur en France : aucune donnée n&apos;est confiée à un éditeur de
          solution d&apos;analyse. La mesure ne dépose <b className="text-ink">aucun cookie</b>, ne
          conserve <b className="text-ink">pas votre adresse IP</b> et ne produit que des statistiques
          (pages les plus consultées, provenance des visites, types d&apos;appareils…), réservées à
          l&apos;éditeur.
        </p>
        <Fiche
          lignes={[
            [
              "Finalité",
              "Mesurer l'audience du site pour le seul compte de l'éditeur : contenus consultés, provenance des visites, détection des problèmes de navigation, amélioration de l'ergonomie et des performances.",
            ],
            [
              "Données",
              <>
                Page consultée (sans les paramètres d&apos;adresse « ?… » ni les ancres « #… ») et son
                titre ; page de provenance ; type de navigateur, système, type d&apos;appareil, taille
                d&apos;écran et langue ; pays, région et ville estimés à partir de l&apos;adresse IP au
                moment de la visite, adresse ensuite écartée ; date et heure. Les pages d&apos;une même
                visite sont regroupées par un identifiant calculé sur le serveur (empreinte chiffrée de
                l&apos;adresse IP et du navigateur, avec une clé renouvelée chaque mois) : il
                n&apos;est pas stocké sur votre appareil, ne permet pas de vous reconnaître d&apos;un
                mois sur l&apos;autre ni de vous suivre sur d&apos;autres sites.
              </>,
            ],
            [
              "Base légale",
              <>
                Intérêt légitime de l&apos;éditeur à connaître la fréquentation de son site pour
                l&apos;améliorer (RGPD, art. 6.1.f). Cette mesure respecte les conditions dans
                lesquelles la CNIL l&apos;exempte de consentement (loi Informatique et Libertés, art.
                82) : finalité strictement limitée, statistiques anonymes, aucun recoupement avec
                d&apos;autres traitements, aucune transmission à des tiers, aucun suivi d&apos;un site à
                l&apos;autre. C&apos;est pourquoi aucun bandeau ne vous la demande.
              </>,
            ],
            ["Durée", `${CONSERVATION.audience} au plus, puis suppression automatique.`],
            ["Destinataires", <>L&apos;éditeur seul ; l&apos;hébergeur {HEBERGEUR.nom}, en qualité de sous-traitant.</>],
            ["Opposition", "À tout moment, sans justification, avec le bouton ci-dessous ; le signal « Do Not Track » de votre navigateur est également respecté."],
          ]}
        />
        <OppositionMesure />

        <h3 id="contact" className="scroll-mt-6 pt-3 text-left text-[15px] font-semibold text-ink">
          3.3 Messages de contact
        </h3>
        <p>
          Le formulaire de contact n&apos;envoie rien lui-même : il prépare un courriel que vous envoyez
          depuis votre propre messagerie. Merci de n&apos;y mentionner aucune donnée de santé
          permettant d&apos;identifier un patient.
        </p>
        <Fiche
          lignes={[
            ["Finalité", "Répondre à vos questions, suggestions et signalements."],
            ["Données", "Nom, adresse e-mail, sujet et contenu de votre message, et les données que vous choisissez d'y ajouter."],
            ["Base légale", "Intérêt légitime de l'éditeur à répondre aux messages qui lui sont adressés (RGPD, art. 6.1.f)."],
            ["Durée", `Le temps de traiter votre demande, puis ${CONSERVATION.contact} au plus.`],
            [
              "Destinataires",
              <>
                L&apos;éditeur seul ; les messages sont reçus dans une boîte {MESSAGERIE.service}{" "}
                fournie par {MESSAGERIE.societe} (voir § 5).
              </>,
            ],
          ]}
        />

        <h3 id="stockage-local" className="scroll-mt-6 pt-3 text-left text-[15px] font-semibold text-ink">
          3.4 Réglages conservés dans votre navigateur
        </h3>
        <p>
          Deux réglages peuvent être enregistrés dans le stockage local de votre navigateur. Ils y
          restent, ne sont <b className="text-ink">jamais transmis</b> à PRECONIA ni à quiconque, et
          ne servent qu&apos;à vous rendre le service que vous avez demandé :
        </p>
        <ul className="list-disc space-y-1.5 pl-5 text-left">
          <li>
            <b className="text-ink">vos codes favoris</b> de l&apos;aide au codage (clé{" "}
            <code className="font-mono text-[12.5px]">preconia-codage-favoris</code>), seulement si
            vous en ajoutez ; supprimés quand vous les retirez ou effacez les données du site ;
          </li>
          <li>
            <b className="text-ink">votre refus de la mesure d&apos;audience</b> (clé{" "}
            <code className="font-mono text-[12.5px]">umami.disabled</code>), seulement si vous
            l&apos;exprimez ; supprimé si vous acceptez de nouveau la mesure.
          </li>
        </ul>
      </Section>

      <Section id="cookies" titre="4. Cookies et autres traceurs">
        <p>
          PRECONIA <b className="text-ink">ne dépose aucun cookie</b>. Les seuls traceurs au sens de
          l&apos;article 82 de la loi Informatique et Libertés sont la mesure d&apos;audience (§ 3.2) et
          les deux réglages conservés dans votre navigateur (§ 3.4). Tous sont exemptés de
          consentement, conformément aux lignes directrices et à la recommandation de la CNIL du 17
          septembre 2020 : la mesure d&apos;audience en respecte les conditions d&apos;exemption, et les
          réglages locaux sont strictement nécessaires au service que vous demandez ou conservent le
          choix que vous avez exprimé. Aucun bandeau de consentement n&apos;est donc nécessaire ; vous
          restez libre de refuser la mesure d&apos;audience à tout moment.
        </p>
      </Section>

      <Section id="transferts" titre="5. Hébergement, sous-traitants et transferts">
        <p>
          Le site, ses journaux et sa mesure d&apos;audience sont hébergés par {HEBERGEUR.nom} (
          {HEBERGEUR.adresse}) sur un serveur situé à {HEBERGEUR.centre}, qui agit en qualité de
          sous-traitant et ne les exploite pas pour son propre compte. Ces données{" "}
          <b className="text-ink">ne quittent pas la France</b>.
        </p>
        <p>
          Seuls les messages de contact, reçus dans une messagerie {MESSAGERIE.service} fournie par{" "}
          {MESSAGERIE.societe} ({MESSAGERIE.adresse}), peuvent être traités par Microsoft hors de
          l&apos;Union européenne, notamment aux États-Unis. Ces transferts sont encadrés par la
          décision d&apos;adéquation de la Commission européenne du 10 juillet 2023 relative au cadre de
          protection des données UE–États-Unis, auquel Microsoft adhère (voir sa{" "}
          <a href={MESSAGERIE.confidentialite} className={lienTexte} rel="noopener noreferrer">
            déclaration de confidentialité
          </a>
          ).
        </p>
      </Section>

      <Section id="securite" titre="6. Sécurité">
        <p>
          Les échanges avec preconia.fr sont chiffrés (HTTPS imposé). L&apos;accès au serveur est
          restreint et authentifié par clé, ses mises à jour de sécurité sont appliquées
          automatiquement, la base de la mesure d&apos;audience n&apos;est pas exposée à Internet et son
          tableau de bord est protégé par mot de passe. Les durées de conservation annoncées sur cette
          page sont appliquées par des suppressions automatiques.
        </p>
      </Section>

      <Section id="droits" titre="7. Vos droits">
        <p>
          Vous disposez d&apos;un droit d&apos;accès, de rectification, d&apos;effacement et de
          limitation du traitement de vos données, ainsi que d&apos;un{" "}
          <b className="text-ink">droit d&apos;opposition</b>, notamment à la mesure d&apos;audience
          (RGPD, art. 15 à 18 et 21). Le droit à la portabilité ne s&apos;applique pas ici, aucun
          traitement ne reposant sur votre consentement ou sur un contrat (art. 20). Vous pouvez aussi
          définir des directives relatives au sort de vos données après votre décès (loi Informatique
          et Libertés, art. 85).
        </p>
        <p>
          Pour exercer ces droits, écrivez au responsable du traitement par le {contact}. Une réponse
          vous est apportée dans un délai d&apos;un mois, qui peut être prolongé de deux mois pour une
          demande complexe ; vous en êtes alors informé (RGPD, art. 12). Des informations
          complémentaires ne vous seront demandées qu&apos;en cas de doute raisonnable sur votre
          identité.
        </p>
        <p>
          PRECONIA ne conservant aucune donnée permettant de vous identifier directement, il peut être
          impossible de retrouver les données vous concernant (RGPD, art. 11) ; pour les journaux
          techniques, indiquez si possible votre adresse IP ainsi que la date et l&apos;heure de votre
          visite.
        </p>
        <p>
          Si vous estimez, après nous avoir contactés, que vos droits ne sont pas respectés, vous pouvez
          adresser une réclamation à la <b className="text-ink">CNIL</b> (Commission nationale de
          l&apos;informatique et des libertés, 3 place de Fontenoy, TSA 80715, 75334 Paris Cedex 07) ou
          en ligne sur{" "}
          <a href="https://www.cnil.fr/fr/plaintes" className={lienTexte} rel="noopener noreferrer">
            cnil.fr/fr/plaintes
          </a>
          .
        </p>
      </Section>

      <Section id="evolutions" titre="8. Évolution de cette page">
        <p>
          Cette page est mise à jour à chaque évolution des traitements (par exemple la création de
          comptes utilisateurs) ; la date de dernière mise à jour figure en haut de page. Les{" "}
          <Link href="/mentions-legales" className={lienTexte}>
            mentions légales
          </Link>{" "}
          précisent l&apos;identité de l&apos;éditeur et de l&apos;hébergeur.
        </p>
      </Section>
    </PageLegale>
  );
}
