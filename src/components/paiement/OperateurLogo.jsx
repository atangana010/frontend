// components/paiement/OperateurLogo.jsx
// Logos Mobile Money en SVG inline (aucune dépendance externe, compatible CSP).
import React from 'react';

const LOGOS = {
  MTN: { label: 'MTN Mobile Money' },
  ORANGE: { label: 'Orange Money' },
};

// Ellipse jaune emblématique MTN + libellé « Mobile Money ».
function LogoMTN() {
  return (
    <>
      <ellipse cx="32" cy="18" rx="30" ry="14" fill="#FFCC00" />
      <text
        x="32"
        y="25"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="16"
        fontWeight="900"
        fill="#111111"
        letterSpacing="1"
      >
        MTN
      </text>
      <text
        x="32"
        y="43"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="9"
        fontWeight="800"
        fill="#111111"
      >
        Mobile Money
      </text>
    </>
  );
}

// Carré orange emblématique + libellé « Money ».
function LogoOrange() {
  return (
    <>
      <rect x="12" y="2" width="40" height="30" rx="5" fill="#FF7900" />
      <text
        x="32"
        y="23"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="12"
        fontWeight="800"
        fill="#FFFFFF"
        letterSpacing="-0.6"
      >
        orange
      </text>
      <text
        x="32"
        y="44"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="9"
        fontWeight="800"
        fill="#FF7900"
      >
        Money
      </text>
    </>
  );
}

const RENDUS = { MTN: LogoMTN, ORANGE: LogoOrange };

export default function OperateurLogo({ code, className = '' }) {
  const cle = String(code || '').toUpperCase();
  const config = LOGOS[cle];
  const Rendu = RENDUS[cle];
  if (!config || !Rendu) return null;

  return (
    <svg
      viewBox="0 0 64 48"
      className={className}
      role="img"
      aria-label={config.label}
    >
      <title>{config.label}</title>
      <Rendu />
    </svg>
  );
}
