// components/commun/SelecteurDate.jsx
//
// Sélecteur de date de naissance en trois listes (Jour / Mois / Année).
//
// Pourquoi ne pas utiliser `<input type="date">` : le widget natif a une largeur
// intrinsèque élevée (et un rendu propre à chaque navigateur) qui débordait de
// la carte sur mobile (Safari iOS, Chrome Android). Trois `<select>` donnent une
// largeur totalement maîtrisée et un rendu identique partout.
//
// La valeur échangée reste une date ISO `AAAA-MM-JJ` (format attendu par l'API) ;
// elle vaut `''` tant que les trois parties ne sont pas renseignées.
import React, { useEffect, useMemo, useState } from 'react';

const MOIS = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
  'novembre',
  'décembre',
];

const ANNEE_MIN = 1900;

/** Nombre de jours du mois (1 → 12). `annee` sert au mois de février. */
export function joursDansLeMois(mois, annee) {
  const m = Number(mois);
  if (!m || m < 1 || m > 12) return 31;
  // Année 2000 (bissextile) par défaut : permet le 29 février avant le choix
  // de l'année, sans bloquer la sélection.
  const a = Number(annee) || 2000;
  return new Date(a, m, 0).getDate();
}

/** Compose une date ISO ; renvoie `''` si une partie manque. */
export function composerDate(jour, mois, annee) {
  if (!jour || !mois || !annee) return '';
  return `${annee}-${String(mois).padStart(2, '0')}-${String(jour).padStart(2, '0')}`;
}

function decouperDate(valeur) {
  const correspondance = String(valeur || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!correspondance) return { jour: '', mois: '', annee: '' };
  return {
    jour: String(Number(correspondance[3])),
    mois: String(Number(correspondance[2])),
    annee: correspondance[1],
  };
}

export default function SelecteurDate({
  value = '',
  onChange = () => {},
  disabled = false,
  id = 'date-naissance',
  className = '',
}) {
  const [parties, setParties] = useState(() => decouperDate(value));

  // Resynchronise l'affichage quand la valeur change de l'extérieur
  // (réinitialisation du formulaire, pré-remplissage, etc.) sans écraser une
  // sélection partielle en cours de saisie.
  useEffect(() => {
    const compose = composerDate(parties.jour, parties.mois, parties.annee);
    if (compose !== String(value || '')) setParties(decouperDate(value));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const anneeCourante = new Date().getFullYear();
  const annees = useMemo(() => {
    const liste = [];
    for (let annee = anneeCourante; annee >= ANNEE_MIN; annee -= 1) liste.push(annee);
    return liste;
  }, [anneeCourante]);

  const nombreDeJours = joursDansLeMois(parties.mois, parties.annee);

  const modifier = (partie, nouvelleValeur) => {
    const suivantes = { ...parties, [partie]: nouvelleValeur };

    // Un 31 avril n'existe pas : on ramène le jour au dernier jour du mois.
    const maximum = joursDansLeMois(suivantes.mois, suivantes.annee);
    if (suivantes.jour && Number(suivantes.jour) > maximum) {
      suivantes.jour = String(maximum);
    }

    setParties(suivantes);
    onChange(composerDate(suivantes.jour, suivantes.mois, suivantes.annee));
  };

  return (
    <div className={`grid grid-cols-3 gap-2 ${className}`}>
      <select
        id={`${id}-jour`}
        aria-label="Jour"
        className="champ-select"
        value={parties.jour}
        onChange={(e) => modifier('jour', e.target.value)}
        disabled={disabled}
      >
        <option value="">Jour</option>
        {Array.from({ length: nombreDeJours }, (_, i) => i + 1).map((jour) => (
          <option key={jour} value={jour}>
            {String(jour).padStart(2, '0')}
          </option>
        ))}
      </select>

      <select
        id={`${id}-mois`}
        aria-label="Mois"
        className="champ-select"
        value={parties.mois}
        onChange={(e) => modifier('mois', e.target.value)}
        disabled={disabled}
      >
        <option value="">Mois</option>
        {MOIS.map((libelle, index) => (
          <option key={libelle} value={index + 1}>
            {libelle}
          </option>
        ))}
      </select>

      <select
        id={`${id}-annee`}
        aria-label="Année"
        className="champ-select"
        value={parties.annee}
        onChange={(e) => modifier('annee', e.target.value)}
        disabled={disabled}
      >
        <option value="">Année</option>
        {annees.map((annee) => (
          <option key={annee} value={annee}>
            {annee}
          </option>
        ))}
      </select>
    </div>
  );
}
