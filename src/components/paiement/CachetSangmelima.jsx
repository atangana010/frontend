// components/paiement/CachetSangmelima.jsx
// Cachet circulaire « Gestionnaire des Finances — Sangmélima » (SVG inline).
// Aucune dépendance externe : rendu fiable aussi dans le PDF (html2canvas).
import React, { useState } from 'react';

export default function CachetSangmelima({ className = '' }) {
  const [imageIndisponible, setImageIndisponible] = useState(false);

  // Image réelle du cachet (scan détouré) placée dans frontend/public/.
  // Repli automatique sur le tracé vectoriel tant que le fichier est absent.
  if (!imageIndisponible) {
    return (
      <img
        src="/cachet-sangmelima.png"
        alt="Cachet du Gestionnaire des Finances — Sangmélima"
        className={className}
        style={{ objectFit: 'contain' }}
        onError={() => setImageIndisponible(true)}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 200 200"
      className={className}
      role="img"
      aria-label="Cachet du Gestionnaire des Finances — Sangmélima"
    >
      <defs>
        <path id="cachet-arc-haut" d="M 24,100 A 76,76 0 0 1 176,100" fill="none" />
        <path id="cachet-arc-milieu" d="M 42,100 A 58,58 0 0 1 158,100" fill="none" />
      </defs>

      {/* Cercles concentriques */}
      <g fill="none" stroke="#9f1d20" strokeOpacity="0.92">
        <circle cx="100" cy="100" r="95" strokeWidth="4.5" />
        <circle cx="100" cy="100" r="87" strokeWidth="1.6" />
        <circle cx="100" cy="100" r="58" strokeWidth="1.3" />
      </g>

      {/* Texte courbe haut */}
      <text
        fill="#9f1d20"
        fontFamily="Georgia, 'Times New Roman', serif"
        fontSize="13.5"
        fontWeight="700"
        letterSpacing="1.4"
      >
        <textPath href="#cachet-arc-haut" startOffset="50%" textAnchor="middle">
          UNIVERSITÉ INTER-ÉTATS CONGO-CAMEROUN
        </textPath>
      </text>

      {/* Texte courbe intérieur */}
      <text
        fill="#9f1d20"
        fontFamily="Georgia, 'Times New Roman', serif"
        fontSize="9"
        fontWeight="700"
        letterSpacing="0.5"
      >
        <textPath href="#cachet-arc-milieu" startOffset="50%" textAnchor="middle">
          Formation Administrative et Académique DIPLOMANT
        </textPath>
      </text>

      {/* Étoiles latérales */}
      <g fill="#9f1d20">
        <circle cx="20" cy="100" r="3" />
        <circle cx="180" cy="100" r="3" />
      </g>

      {/* Emblème central : étoile + libellé */}
      <polygon
        fill="#9f1d20"
        points="100,64 104,78 118,78 107,87 111,101 100,92 89,101 93,87 82,78 96,78"
      />
      <text
        x="100"
        y="120"
        textAnchor="middle"
        fill="#9f1d20"
        fontFamily="Georgia, 'Times New Roman', serif"
        fontSize="11"
        fontWeight="700"
      >
        Le Régisseur
      </text>

      {/* Libellé bas */}
      <text
        x="100"
        y="152"
        textAnchor="middle"
        fill="#9f1d20"
        fontFamily="Georgia, 'Times New Roman', serif"
        fontSize="13"
        fontWeight="700"
        letterSpacing="2"
      >
        SANGMELIMA
      </text>
      <g fill="#9f1d20">
        <circle cx="58" cy="148" r="2.2" />
        <circle cx="142" cy="148" r="2.2" />
      </g>

      {/* Signatures (style stylo bleu) */}
      <g
        fill="none"
        stroke="#1d4ed8"
        strokeOpacity="0.85"
        strokeWidth="1.6"
        strokeLinecap="round"
      >
        <path d="M 44,132 C 70,116 92,150 120,118 C 140,98 160,134 176,120" />
        <path d="M 54,118 C 80,140 108,110 134,140 C 150,156 166,132 180,146" />
        <path d="M 40,150 C 62,144 78,158 96,146" />
      </g>
    </svg>
  );
}
