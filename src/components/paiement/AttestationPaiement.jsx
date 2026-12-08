// components/paiement/AttestationPaiement.jsx
// Attestation de paiement des droits universitaires (document A4 officiel).
// Rendu à l'écran ET capturé pour la génération PDF (voir services/pdfService).
import React, { forwardRef } from "react";
import CachetSangmelima from "./CachetSangmelima";

// ─── Helpers de formatage ─────────────────────────────────────────────────────

const UNITES = [
  "zéro",
  "un",
  "deux",
  "trois",
  "quatre",
  "cinq",
  "six",
  "sept",
  "huit",
  "neuf",
  "dix",
  "onze",
  "douze",
  "treize",
  "quatorze",
  "quinze",
  "seize",
  "dix-sept",
  "dix-huit",
  "dix-neuf",
];
const DIZAINES = [
  "",
  "",
  "vingt",
  "trente",
  "quarante",
  "cinquante",
  "soixante",
];

function sousCent(n) {
  if (n < 17) return UNITES[n];
  if (n < 20) return `dix-${UNITES[n - 10]}`;
  const d = Math.floor(n / 10);
  const u = n % 10;
  if (d === 7 || d === 9) {
    const base = d === 7 ? "soixante" : "quatre-vingt";
    const teen = 10 + u;
    if (teen === 10) return `${base}-dix`;
    if (teen === 11) return d === 7 ? `${base} et onze` : `${base}-onze`;
    return `${base}-${UNITES[teen]}`;
  }
  if (d === 8) {
    return u === 0 ? "quatre-vingts" : `quatre-vingt-${UNITES[u]}`;
  }
  const mot = DIZAINES[d];
  if (u === 0) return mot;
  if (u === 1) return `${mot} et un`;
  return `${mot}-${UNITES[u]}`;
}

function centainesEnLettres(n) {
  const c = Math.floor(n / 100);
  const reste = n % 100;
  let mot = "";
  if (c > 0) {
    if (c === 1) mot = "cent";
    else mot = `${UNITES[c]} cent`;
    if (c > 1 && reste === 0) mot += "s";
  }
  if (reste > 0) {
    mot += (mot ? " " : "") + sousCent(reste);
  }
  return mot;
}

function nombreEnLettres(n) {
  n = Math.floor(Math.abs(Number(n) || 0));
  if (n === 0) return "zéro";
  const millions = Math.floor(n / 1000000);
  const milliers = Math.floor((n % 1000000) / 1000);
  const reste = n % 1000;
  const parts = [];
  if (millions > 0) {
    parts.push(
      millions === 1
        ? "un million"
        : `${centainesEnLettres(millions)} millions`,
    );
  }
  if (milliers > 0) {
    parts.push(
      milliers === 1 ? "mille" : `${centainesEnLettres(milliers)} mille`,
    );
  }
  if (reste > 0) parts.push(centainesEnLettres(reste));
  return parts.join(" ");
}

function formatDateCourt(valeur) {
  if (!valeur) return "—";
  const s = String(valeur).trim();
  const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return `${iso[3]}/${iso[2]}/${iso[1]}`;
  const dmy = s.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  if (dmy) return `${dmy[1]}/${dmy[2]}/${dmy[3]}`;
  const d = new Date(s);
  if (!Number.isNaN(d.getTime())) {
    return d.toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  }
  return s;
}

function formatDateLongue(valeur) {
  if (!valeur) return "—";
  const s = String(valeur).trim();
  const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  const d = iso
    ? new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]))
    : new Date(s);
  if (Number.isNaN(d.getTime())) return formatDateCourt(valeur);
  return d.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function libelleOperateur(operateur) {
  if (!operateur) return "Mobile Money";
  const op = String(operateur).toUpperCase();
  if (op === "MTN") return "MTN Mobile Money";
  if (op === "ORANGE") return "Orange Money";
  if (op === "CAMTEL") return "Camtel Mobile Money";
  return `${operateur} Mobile Money`;
}

const AttestationPaiement = forwardRef(function AttestationPaiement(
  { candidat, transaction },
  ref,
) {
  if (!candidat) return null;

  const montant = Number(transaction?.montant || 100000);
  const montantFmt = montant.toLocaleString("fr-FR");
  const montantLettres = nombreEnLettres(montant);
  const devise = transaction?.devise || "FCFA";
  const reference = transaction?.referenceExterne || "—";
  const datePaiement =
    transaction?.datePaiement || transaction?.createdAt || null;
  const telephoneLocal = String(transaction?.telephone || "").replace(
    /^237/,
    "",
  );
  const filiere = candidat.filiere || transaction?.filiere || "—";
  const nettoyer = (v) => (v && String(v).trim() ? v : "—");

  // Code de quittance signé (HMAC côté serveur) : c'est la seule preuve
  // d'authenticité du document. Toute modification du montant ou du dossier
  // rend la vérification serveur négative.
  const codeQuittance = transaction?.quittanceCode || null;
  const apiUrl = String(process.env.REACT_APP_API_URL || "").replace(/\/$/, "");
  const urlVerification =
    codeQuittance && candidat?.numeroDossier
      ? `${apiUrl}/paiements/quittance/${encodeURIComponent(
          candidat.numeroDossier,
        )}?code=${encodeURIComponent(codeQuittance)}`
      : null;

  return (
    <div
      ref={ref}
      className="a4-sheet relative isolate overflow-hidden mx-auto p-[15mm]"
      style={{
        fontFamily: "Georgia, 'Times New Roman', serif",
        color: "#111111",
      }}
    >
      {/* Filigrane : logo répété (~30 fois) pour remplir le format, quasi transparent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          backgroundImage: "url(/uiecc_logos.png)",
          backgroundRepeat: "repeat",
          backgroundSize: "25mm auto",
          backgroundPosition: "center top",
          opacity: 0.08,
        }}
      />

      <div className="relative z-10">
        
        {/* En-tête : logo + drapeau + nom (FR vert / EN rouge) + slogans */}
        <div className="mb-4">
          <div
         className="flex items-center gap-3  pb-3"
            style={{ borderColor: "#1a7d3a"  }}   
          >
            <img
              src="/uiecc_logos.png"
              alt="Logo UIECC — Université Inter-États Congo-Cameroun"
              className="h-20 w-auto object-contain flex-shrink-0"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                
                <p
                  className="text-[13px] font-extrabold uppercase leading-tight"
                  style={{ color: "#1a7d3a" }}
                >
                  Université Inter-États Congo-Cameroun
                </p>
              </div>
              <p
                className="text-[10px] font-bold uppercase leading-tight"
                style={{ color: "#c1121f" }}
              >
                Congo-Cameroon Inter-State University
              </p>
              <p className="text-[7px] italic text-gray-600 mt-1 leading-snug">
                Un pôle d&apos;Excellence Scientifique et Technologique au Cœur de
                l&apos;Afrique Centrale
              </p>
              <p className="text-[7px] italic text-gray-600 leading-snug">
                A Center of Scientific and Technological Excellence in the Heart of
                Central Africa
              </p>
            </div>
          </div>
          <div className="text-[8.5px] leading-relaxed mt-1.5">
            <p>Service de Gestion Financière</p>
            <p>Département de la Comptabilité Générale</p>
            <p>B.P. 174 — Sangmélima Sud Cameroun</p>
          </div>
        </div>

        {/* Titre */}
        <div className="text-center my-6">
          <h1 className="text-[15px] font-extrabold uppercase tracking-wide leading-snug">
            Attestation de Paiement
            <br />
            des Droits Universitaires
          </h1>
        </div>

        {/* Corps */}
        <div className="text-[11px] leading-relaxed space-y-1.5 text-justify">
          <p>
            Le Service de Gestion Financière de l&apos;ÉCOLE SUPÉRIEURE
            INTERNATIONALE DE GÉNIE NUMÉRIQUE DE SANGMÉLIMA atteste que
          </p>
          <p className="text-center font-bold text-[13px] my-1">
            {nettoyer(candidat.nomComplet)}
          </p>
          <p>
            né(e) le {formatDateCourt(candidat.dateNaissance)} à{" "}
            {nettoyer(candidat.lieuNaissance)}, {nettoyer(candidat.nationalite)}
            ,
            <br />
            référencé(e) sous le matricule{" "}
            <span className="font-bold">
              {nettoyer(candidat.numeroDossier)}
            </span>
            .
          </p>
          <p>
            s&apos;est acquitté(e) à ce jour, au titre de son inscription
            administrative 2026-2027 en
          </p>
          <p className="text-center font-bold my-1">{nettoyer(filiere)}</p>
          <p>
            de la somme de{" "}
            <span className="font-bold">
              {montantFmt} {devise}
            </span>{" "}
            ({montantLettres} francs CFA).
          </p>
          <p>se décomposant comme suit :</p>
        </div>

        {/* Détail : table + mode de paiement */}
        <div className="mt-4 flex justify-between gap-6">
          <div className="flex-1">
            <p className="text-[9px] mb-1">
              Quittance n° {reference} — du {formatDateCourt(datePaiement)}
            </p>
            <table className="w-full text-[10px] border-collapse">
              <thead>
                <tr>
                  <th className="text-left font-normal border-b border-black pb-1">
                    Désignation
                  </th>
                  <th className="text-right font-normal border-b border-black pb-1">
                    Montant
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="py-1">Droits universitaires</td>
                  <td className="py-1 text-right">
                    {montantFmt} {devise}
                  </td>
                </tr>
                <tr className="font-bold">
                  <td className="border-t border-black pt-1">Total</td>
                  <td className="border-t border-black pt-1 text-right">
                    {montantFmt} {devise}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="w-[62mm] text-right text-[10px]">
            <p className="italic underline mb-1">Mode de paiement</p>
            <p className="font-bold">
              {libelleOperateur(transaction?.operateur)}
            </p>
            <p>
              {montantFmt} {devise}
            </p>
            <p className="text-[9px] mt-1">Réf. transaction : {reference}</p>
            <p className="text-[9px]">
              N° de paiement : +237 {nettoyer(telephoneLocal)}
            </p>
            <p className="text-[9px]">Motif : droits universitaires</p>
          </div>
        </div>

        {/* Authentification : code de quittance signé + URL de vérification */}
        {codeQuittance && (
          <div
            className="mt-4 border px-3 py-2"
            style={{ borderColor: "rgba(17,17,17,0.45)" }}
          >
            <p className="text-[8px] font-bold uppercase tracking-wider">
              Authentification de la quittance
            </p>
            <p className="font-mono text-[11px] font-bold tracking-wider mt-0.5">
              {codeQuittance}
            </p>
            {urlVerification && (
              <p className="text-[7px] text-gray-700 break-all mt-0.5">
                Vérification : {urlVerification}
              </p>
            )}
            <p className="text-[7px] text-gray-600 mt-0.5">
              Document non modifiable une fois délivré : toute rature ou surcharge
              l&apos;annule.
            </p>
          </div>
        )}

        {/* Pied : mentions + date + cachet du gestionnaire */}
        <div className="mt-8 flex justify-between items-start gap-6">
          <div className="text-[7.5px] text-gray-700 max-w-[92mm] leading-relaxed">
            <p>
              Cette attestation n&apos;a aucune valeur libératoire en ce qui
              concerne les règlements effectués en numéraire ; elle ne peut
              valoir que comme duplicata d&apos;une quittance préalablement
              délivrée.
            </p>
            <p className="mt-1">
              Référence de la transaction : {reference} — Matricule :{" "}
              {nettoyer(candidat.numeroDossier)}
            </p>
          </div>

          <div className="text-right">
            <p className="text-[10px]">
              Sangmélima, le {formatDateLongue(datePaiement)}
            </p>
            <p className="text-[10px] font-semibold mt-6">
              Le Gestionnaire des Finances
            </p>
            <div className="mt-1 flex justify-end">
              <CachetSangmelima className="w-[55mm] h-auto max-h-[72mm]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

export default AttestationPaiement;
