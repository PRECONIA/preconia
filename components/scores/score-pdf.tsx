/* Document PDF d'un instrument PRECONIA Scores. Architecture reprise de la fiche récapitulative
   VPH (components/preconia/fiche-pdf.tsx) : bandeau pleine largeur aux couleurs du module, logo
   sur tuile blanche, sections à bandeau de titre, pied de page fixe avec l'avertissement.
   Importé dynamiquement au clic : @react-pdf/renderer ne pèse pas sur le chargement de la page.
   Reçoit un objet purement sérialisable, sans identité patient. */

import { Circle, Document, Font, Line, Page, Rect, StyleSheet, Svg, Text, View, pdf } from "@react-pdf/renderer";
import type { LigneResultat, Niveau } from "@/lib/scores/types";

Font.register({
  family: "Hanken Grotesk",
  fonts: [
    { src: "/fonts/HankenGrotesk_400Regular.ttf", fontWeight: 400 },
    { src: "/fonts/HankenGrotesk_600SemiBold.ttf", fontWeight: 600 },
    { src: "/fonts/HankenGrotesk_700Bold.ttf", fontWeight: 700 },
  ],
});
Font.register({
  family: "JetBrains Mono",
  fonts: [
    { src: "/fonts/JetBrainsMono_400Regular.ttf", fontWeight: 400 },
    { src: "/fonts/JetBrainsMono_600SemiBold.ttf", fontWeight: 600 },
  ],
});
Font.registerHyphenationCallback((w) => [w]);

export type ScorePdfData = {
  titre: string;
  sigle?: string;
  source: string;
  date: string;
  reponses: { section?: string; label: string; reponse: string }[];
  resultatLabel: string;
  resultat?: string;
  bande?: { label: string; niveau: Niveau };
  details: LigneResultat[];
  alertes: string[];
  interpretation: string[];
  references: string[];
  licence: string;
  complet: boolean;
};

const C = {
  ink: "#2a1404",
  inkSoft: "#5b4a3b",
  line: "#e5d9c6",
  zebra: "#fdf8ee",
  ambre: "#92400e",
  ambreDeep: "#3b1a05",
  ambreMid: "#b45309",
  or: "#fcd34d",
  voile: "#fef3c7",
  white: "#ffffff",
};

const NIVEAU: Record<Niveau, { bg: string; fg: string }> = {
  normal: { bg: "#ecfdf5", fg: "#065f46" },
  leger: { bg: "#f7fee7", fg: "#3f6212" },
  modere: { bg: "#fffbeb", fg: "#92400e" },
  severe: { bg: "#fff1f2", fg: "#9f1239" },
  info: { bg: "#f0f9ff", fg: "#075985" },
};

const s = StyleSheet.create({
  page: { paddingTop: 100, paddingBottom: 76, paddingHorizontal: 40, fontFamily: "Hanken Grotesk", fontSize: 9.5, color: C.ink, lineHeight: 1.45 },
  header: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: C.ambre,
    borderBottomWidth: 3,
    borderBottomColor: C.ambreDeep,
    paddingVertical: 13,
    paddingHorizontal: 40,
  },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 11 },
  logoTile: { backgroundColor: C.white, borderRadius: 10, padding: 4 },
  wordmark: { fontSize: 22, fontWeight: 700, letterSpacing: -0.4, lineHeight: 1, color: C.white },
  wordmarkAccent: { color: C.or },
  eyebrow: { fontSize: 7, fontWeight: 700, letterSpacing: 1.1, textTransform: "uppercase", color: "#fde68a", marginTop: 5 },
  headerRight: { textAlign: "right" },
  headerTitle: { fontSize: 10, fontWeight: 600, color: C.white },
  headerMeta: { fontSize: 8, color: "#fde68a", marginTop: 2 },
  titreBar: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 4 },
  sigle: {
    fontFamily: "JetBrains Mono",
    fontWeight: 600,
    fontSize: 12,
    lineHeight: 1,
    color: C.voile,
    backgroundColor: C.ambreDeep,
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderRadius: 5,
  },
  titre: { fontSize: 15, fontWeight: 700, color: C.ambreDeep, flex: 1 },
  source: { fontSize: 8.5, color: C.inkSoft },
  section: { marginTop: 14 },
  sectionHead: { backgroundColor: C.ambreMid, borderRadius: 5, paddingVertical: 4.5, paddingHorizontal: 8, marginBottom: 7 },
  sectionTitle: { fontSize: 8, fontWeight: 700, letterSpacing: 0.8, textTransform: "uppercase", color: C.white },
  resultBox: { flexDirection: "row", alignItems: "stretch", gap: 10 },
  resultMain: { backgroundColor: C.ambreDeep, borderRadius: 8, paddingVertical: 10, paddingHorizontal: 14, minWidth: 150 },
  resultLabel: { fontSize: 7, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", color: "#fde68a" },
  resultValue: { fontFamily: "JetBrains Mono", fontWeight: 600, fontSize: 18, color: C.white, marginTop: 3 },
  bande: { flex: 1, borderRadius: 8, paddingVertical: 10, paddingHorizontal: 12, justifyContent: "center" },
  bandeText: { fontSize: 10.5, fontWeight: 700 },
  row: { flexDirection: "row", borderBottomWidth: 0.6, borderBottomColor: C.line, paddingVertical: 4, paddingHorizontal: 6 },
  rowLabel: { flex: 1.5, paddingRight: 8 },
  rowValue: { flex: 1, fontWeight: 600, color: C.ambreDeep },
  sousSection: { fontSize: 7.5, fontWeight: 700, letterSpacing: 0.8, textTransform: "uppercase", color: C.ambreMid, marginTop: 6, marginBottom: 2 },
  detail: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 3, borderBottomWidth: 0.6, borderBottomColor: C.line },
  detailValue: { fontFamily: "JetBrains Mono", fontWeight: 600, color: C.ambreDeep },
  alerte: { marginTop: 5, padding: 6, borderRadius: 5, backgroundColor: "#fff1f2", color: "#9f1239" },
  para: { marginBottom: 3 },
  small: { fontSize: 8, color: C.inkSoft, marginBottom: 2.5 },
  footer: { position: "absolute", bottom: 24, left: 40, right: 40, borderTopWidth: 1, borderTopColor: C.line, paddingTop: 6, fontSize: 7, color: C.inkSoft },
});

/** Logo PRECONIA (roue et rayon préconisé) aux couleurs du module, dessiné en primitives. */
function LogoAmbre() {
  const rayons = [0, 90, 135, 180, 225, 270, 315];
  const pt = (deg: number, r: number) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return { x: 32 + r * Math.cos(a), y: 32 + r * Math.sin(a) };
  };
  const acc = pt(45, 19);
  const tete = pt(45, 20.5);
  return (
    <Svg viewBox="0 0 64 64" style={{ width: 40, height: 40 }}>
      <Rect x={2} y={2} width={60} height={60} rx={16} ry={16} fill="#92400E" />
      <Circle cx={32} cy={32} r={20} stroke="#FEF3C7" strokeWidth={3.4} fill="none" />
      {rayons.map((d) => {
        const p = pt(d, 18);
        return <Line key={d} x1={32} y1={32} x2={p.x} y2={p.y} stroke="#FEF3C7" strokeWidth={2.1} />;
      })}
      <Line x1={32} y1={32} x2={acc.x} y2={acc.y} stroke="#FCD34D" strokeWidth={3.2} />
      <Circle cx={tete.x} cy={tete.y} r={3.4} fill="#FCD34D" />
    </Svg>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={s.section}>
      <View style={s.sectionHead} wrap={false}>
        <Text style={s.sectionTitle}>{title}</Text>
      </View>
      {children}
    </View>
  );
}

function ScoreDocument({ d }: { d: ScorePdfData }) {
  let section: string | undefined;
  return (
    <Document title={d.titre} author="PRECONIA" subject="PRECONIA Scores">
      <Page size="A4" style={s.page}>
        <View style={s.header} fixed>
          <View style={s.headerLeft}>
            <View style={s.logoTile}>
              <LogoAmbre />
            </View>
            <View>
              <Text style={s.wordmark}>
                PRECONIA <Text style={s.wordmarkAccent}>Scores</Text>
              </Text>
              <Text style={s.eyebrow}>Échelles, scores et tests cliniques · Médecine physique &amp; réadaptation</Text>
            </View>
          </View>
          <View style={s.headerRight}>
            <Text style={s.headerTitle}>Fiche de cotation</Text>
            <Text style={s.headerMeta}>Établie le {d.date}</Text>
          </View>
        </View>

        <View style={s.titreBar}>
          {d.sigle ? <Text style={s.sigle}>{d.sigle}</Text> : null}
          <Text style={s.titre}>{d.titre}</Text>
        </View>
        <Text style={s.source}>Référence : {d.source}</Text>

        <Section title={d.resultatLabel}>
          <View style={s.resultBox} wrap={false}>
            <View style={s.resultMain}>
              <Text style={s.resultLabel}>{d.complet ? "Résultat" : "Résultat partiel"}</Text>
              <Text style={s.resultValue}>{d.resultat ?? "—"}</Text>
            </View>
            {d.bande ? (
              <View style={[s.bande, { backgroundColor: NIVEAU[d.bande.niveau].bg }]}>
                <Text style={[s.bandeText, { color: NIVEAU[d.bande.niveau].fg }]}>{d.bande.label}</Text>
              </View>
            ) : null}
          </View>
          {d.details.map((x, i) => (
            <View key={i} style={s.detail} wrap={false}>
              <Text>{x.label}</Text>
              <Text style={s.detailValue}>{x.texte}</Text>
            </View>
          ))}
          {d.alertes.map((a, i) => (
            <Text key={i} style={s.alerte}>
              {a}
            </Text>
          ))}
        </Section>

        <Section title="Réponses">
          {d.reponses.map((x, i) => {
            const titre = x.section && x.section !== section ? x.section : undefined;
            if (titre) section = titre;
            return (
              <View key={i} wrap={false}>
                {titre ? <Text style={s.sousSection}>{titre}</Text> : null}
                <View style={[s.row, i % 2 ? {} : { backgroundColor: C.zebra }]}>
                  <Text style={s.rowLabel}>{x.label}</Text>
                  <Text style={s.rowValue}>{x.reponse}</Text>
                </View>
              </View>
            );
          })}
        </Section>

        {d.interpretation.length ? (
          <Section title="Repères d'interprétation">
            {d.interpretation.map((t, i) => (
              <Text key={i} style={s.para}>
                {t}
              </Text>
            ))}
          </Section>
        ) : null}

        <Section title="Références et licence">
          {d.references.map((t, i) => (
            <Text key={i} style={s.small}>
              {t}
            </Text>
          ))}
          <Text style={[s.small, { marginTop: 4 }]}>{d.licence}</Text>
        </Section>

        <View style={s.footer} fixed>
          <Text>
            PRECONIA Scores (preconia.fr/scores) — aide au calcul indicative et non opposable ; seule la version officielle de
            l&apos;instrument fait foi. Aucune donnée patient n&apos;est enregistrée par PRECONIA.
          </Text>
        </View>
      </Page>
    </Document>
  );
}

/** Construit le PDF et renvoie une URL blob (l'appelant l'ouvre puis la révoque). */
export async function renderScorePdfUrl(data: ScorePdfData): Promise<string> {
  const blob = await pdf(<ScoreDocument d={data} />).toBlob();
  return URL.createObjectURL(blob);
}
