// components/candidat/FicheCandidatA4.jsx
import React, { useEffect, useState } from 'react';

function formatDate(valeur) {
  if (!valeur) return '—';
  const m = String(valeur).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) {
    const d = new Date(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10));
    if (!Number.isNaN(d.getTime())) {
      return d.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
    }
  }
  return String(valeur);
}

function formatDateHeure(valeur) {
  if (!valeur) return '—';
  const d = new Date(valeur);
  if (Number.isNaN(d.getTime())) return formatDate(valeur);
  return d.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function libelleGenre(genre) {
  if (genre === 'M') return 'Masculin';
  if (genre === 'F') return 'Féminin';
  return genre;
}

function Champ({ label, valeur, strong = false, className = '', large = false }) {
  return (
    <div className={`min-w-0 ${className}`}>
      <p className={`${large ? 'text-[10px]' : 'text-[7.5px]'} uppercase tracking-wider text-gray-500`}>{label}</p>
      <p className={`${large ? 'text-[14px]' : 'text-[10.5px]'} ${strong ? 'font-bold' : 'font-medium'} text-gray-900 break-words`}>
        {valeur || '—'}
      </p>
    </div>
  );
}

function Section({ titre, children }) {
  return (
    <div className="mb-3">
      <h3 className="text-[10px] font-bold uppercase tracking-widest text-[#227838] border-b border-[#227838]/30 pb-1 mb-2">
        {titre}
      </h3>
      <div className="grid grid-cols-2 gap-x-4 gap-y-2">{children}</div>
    </div>
  );
}

export default function FicheCandidatA4({ candidat, recu }) {
  const [photoOk, setPhotoOk] = useState(true);

  useEffect(() => {
    setPhotoOk(true);
  }, [candidat?.photo]);

  if (!candidat) return null;

  const sessionBrute = candidat.session;
  const session = sessionBrute
    ? /esign/i.test(sessionBrute)
      ? sessionBrute
      : `ESIGN ${sessionBrute}`
    : 'ESIGN 2026';
  const initiales =
    candidat.nomComplet
      ?.split(' ')
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() || '??';

  return (
    <div className="a4-sheet mx-auto p-[14mm]">
      {/* En-tête */}
      <div className="flex items-start justify-between border-b-2 border-[#227838] pb-3 mb-4">
        <div className="flex items-center gap-3">
          <img
            src="https://www.esign.cm/images/uiecc_logo_old1.png"
            alt="ESIGN"
            className="h-14 w-auto object-contain"
            onError={(e) => { e.target.style.display = 'none'; }}
          />
          <div className="flex flex-col justify-center leading-tight">
            <span className="text-xs font-bold tracking-wide uppercase" style={{ color: '#181616' }}>
              ÉCOLE SUPÉRIEURE
            </span>
            <span className="text-xs font-bold tracking-wide uppercase" style={{ color: '#181616' }}>
              INTERNATIONALE DE GÉNIE
            </span>
            <span className="text-xs font-bold tracking-wide uppercase" style={{ color: '#181616' }}>
              NUMÉRIQUE DE SANGMELIMA
            </span>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[10px] uppercase tracking-wider text-gray-500">Session</p>
          <p className="text-[15px] font-bol">{session}</p>
        </div>
      </div>

      <div className="text-center mb-4">
        <h2 className="inline-block border px-6 py-1.5 text-[14px] font-extrabold uppercase tracking-widest">
          Fiche d'Étudiant
        </h2>
      </div>

      <div className="flex gap-6 mb-4">
        {/* Photo */}
        <div className="flex-shrink-0">
          <div className="w-[35mm] h-[45mm] border-2 border-[#227838] bg-gray-50 flex items-center justify-center overflow-hidden">
            {candidat.photo && photoOk ? (
              <img
                src={candidat.photo}
                alt="Candidat"
                className="w-full h-full object-cover"
                onError={() => setPhotoOk(false)}
              />
            ) : (
              <div className="text-center px-2">
                <div className="text-4xl font-bold text-[#227838]">{initiales}</div>
                <p className="text-[9px] text-gray-400 mt-2">Photo d'identité</p>
              </div>
            )}
          </div>
          <p className="text-center text-[8px] text-gray-500 mt-1">Photo</p>
        </div>

        {/* Identité */}
        <div className="flex-1 grid grid-cols-2 gap-x-4 gap-y-2">
          <Champ label="Matricule" valeur={candidat.numeroDossier} strong large />
          <Champ label="Nom et Prénom" valeur={candidat.nomComplet} strong large />
          <Champ label="Sexe" valeur={libelleGenre(candidat.genre)} large />
          <Champ label="Date de naissance" valeur={formatDate(candidat.dateNaissance)} large />
          <Champ label="Lieu de naissance" valeur={candidat.lieuNaissance} large />
          <Champ label="Nationalité" valeur={candidat.nationalite} large />
          <Champ label="Région" valeur={candidat.region} large />
          <Champ label="Département" valeur={candidat.departement} large />
          <Champ label="N° CNI" valeur={candidat.cni} large />
          <Champ label="Téléphone" valeur={candidat.telephone} large />
          <Champ label="Email" valeur={candidat.email} className="col-span-2" large />
        </div>
      </div>

      <Section titre="Scolarité">
        <Champ
          label="Établissement fréquenté"
          valeur={candidat.etablissement}
          className="col-span-2"
          large
        />
        <Champ label="Baccalauréat série" valeur={candidat.serie} large />
        <Champ label="Mention" valeur={candidat.mention} large />
        <Champ label="Année d'obtention BAC" valeur={candidat.anneeBac} large />
        <Champ label="Année d'obtention Probatoire" valeur={candidat.anneeProbatoire} large />
        <Champ label="Langue" valeur={candidat.langue} large />
        <Champ label="Specialité" valeur={candidat.filiere} large />
        <Champ label="Promotion ESIGN" valeur={session} large />
      </Section>

      {recu && (
        <Section titre="Paiement des frais d'inscription">
          <Champ label="Référence" valeur={recu.referenceExterne} />
          <Champ
            label="Montant"
            valeur={`${Number(recu.montant || 0).toLocaleString('fr-FR')} ${recu.devise || 'XAF'}`}
            strong
          />
          <Champ label="Date de paiement" valeur={formatDateHeure(recu.datePaiement)} />
          <Champ label="Opérateur" valeur={recu.operateur} />
          <Champ label="Statut" valeur="Payé" strong />
          <Champ label="Référence fournisseur" valeur={recu.referenceFournisseur} />
        </Section>
      )}

      <div className="mt-5 pt-3 border-t border-gray-300 flex items-end justify-between text-[8px] text-gray-600">
        <div>
          <p>Fait à Sangmélima, le {new Date().toLocaleDateString('fr-FR')}</p>
        </div>
        <div className="text-center">
          <p className="mt-1 text-gray-400">Direction de la Scolarité</p>
        </div>
      </div>

      <div className="mt-4 rounded  p-3 texte-centre">
        <p className="text-[9px] text-gray-700">
          Cette fiche atteste de l'admission de l'étudiant pour la session {session}.
          Elle doit être présentée lors des formalités académiques.
        </p>
      </div>
    </div>
  );
}
