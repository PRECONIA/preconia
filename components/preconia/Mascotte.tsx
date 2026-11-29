/* Mascotte PRECONIA : une petite roue de fauteuil tirée du logo (pneu, rayons, moyeu), avec un
   visage et le rayon orange « préconisé » du logo en guise de bras. Dessin original, SVG pur ;
   les animations (entrée en roulant, clignement, salut) sont portées par des classes CSS
   (app/globals.css, préfixe .pc-masc-) et coupées si l'utilisateur réduit les animations. */

export type MascotteTheme = "vph" | "codage" | "csar" | "scores";

/* couleurs de chaque module : pneu, rayons, bras (rayon « préconisé »), joues */
const THEMES: Record<MascotteTheme, { pneu: string; rayon: string; bras: string; joue: string }> = {
  vph: { pneu: "#073f3c", rayon: "#0c6b66", bras: "#f59e0b", joue: "#f97316" },
  codage: { pneu: "#0c2740", rayon: "#1d4e7c", bras: "#38bdf8", joue: "#38bdf8" },
  csar: { pneu: "#2e1065", rayon: "#6d28d9", bras: "#c084fc", joue: "#e879f9" },
  scores: { pneu: "#3b1a05", rayon: "#b45309", bras: "#fbbf24", joue: "#fcd34d" },
};

export function Mascotte({ className = "", theme = "vph" }: { className?: string; theme?: MascotteTheme }) {
  const c = THEMES[theme];
  return (
    <svg viewBox="0 0 84 84" className={className} aria-hidden xmlns="http://www.w3.org/2000/svg">
      {/* ombre au sol (fixe) */}
      <ellipse cx="40" cy="79" rx="20" ry="3" fill="#0b1623" opacity="0.12" className="pc-masc-ombre" />
      <g className="pc-masc-corps">
        {/* bras : le rayon orange du logo, qui salue */}
        <g className="pc-masc-bras">
          <line x1="58" y1="27" x2="70" y2="13" stroke={c.bras} strokeWidth="4" strokeLinecap="round" />
          <circle cx="71.5" cy="11" r="4.2" fill={c.bras} />
        </g>
        <g className="pc-masc-roue">
          {/* pneu et jante */}
          <circle cx="40" cy="42" r="29" fill="#ffffff" stroke={c.pneu} strokeWidth="6" />
          <circle cx="40" cy="42" r="20" fill="none" stroke={c.rayon} strokeWidth="1.6" opacity="0.3" />
          {/* rayons discrets */}
          {[0, 60, 120, 180, 240, 300].map((d) => (
            <line
              key={d}
              x1="40"
              y1="42"
              x2="40"
              y2="22"
              stroke={c.rayon}
              strokeWidth="1.4"
              opacity="0.16"
              transform={`rotate(${d} 40 42)`}
            />
          ))}
          {/* visage */}
          <g className="pc-masc-yeux">
            <ellipse cx="33" cy="39" rx="2.7" ry="3.5" fill="#0b1623" />
            <ellipse cx="47" cy="39" rx="2.7" ry="3.5" fill="#0b1623" />
            <circle cx="34" cy="37.8" r="0.9" fill="#ffffff" />
            <circle cx="48" cy="37.8" r="0.9" fill="#ffffff" />
          </g>
          <circle cx="28.5" cy="46" r="2.8" fill={c.joue} opacity="0.32" />
          <circle cx="51.5" cy="46" r="2.8" fill={c.joue} opacity="0.32" />
          <path d="M33.5 46.5 Q40 52.5 46.5 46.5" fill="none" stroke="#0b1623" strokeWidth="2.3" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}
